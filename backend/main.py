from __future__ import annotations

import uuid
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional, Set

from dotenv import load_dotenv
from fastapi import FastAPI, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

from agents.city_graph import CityAnalysisState, run_city_intelligence_graph
from agents.graph import SwarmState, run_swarm_workflow
from database import init_db, persist_decision_log, save_snapshot
from services.alerts import fetch_official_alerts
from services.geocoding import geocode_city, reverse_geocode, search_cities
from services.groq_client import check_groq_health
from services.india_disaster import ingest_india_disasters
from services.overpass import fetch_emergency_facilities
from services.replenishment import compute_replenishment_actions
from services.weather import fetch_city_weather
from models import (
    AgentMessage,
    AgentStatus,
    ApprovalAction,
    DecisionLogEntry,
    DeliveryPlan,
    DisruptionRequest,
    EmergencyRequest,
    EmergencyRequestCreate,
    RoadSegment,
    Supplier,
    SupplierCreate,
    SupplierUpdate,
    SupplyBundle,
    Vehicle,
    VehicleCreate,
    VehicleUpdate,
    Village,
)
from simulation import get_initial_scenario

load_dotenv()
init_db()

app = FastAPI(title="ResQSwarm Command Centre API", version="1.0.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ConnectionManager:
    def __init__(self) -> None:
        self.active: Set[WebSocket] = set()

    async def connect(self, ws: WebSocket) -> None:
        await ws.accept()
        self.active.add(ws)

    def disconnect(self, ws: WebSocket) -> None:
        self.active.discard(ws)

    async def broadcast(self, event_type: str, data: Dict[str, Any]) -> None:
        dead: List[WebSocket] = []
        payload = {"type": event_type, "data": data}
        for ws in list(self.active):
            try:
                await ws.send_json(payload)
            except Exception:
                dead.append(ws)
        for ws in dead:
            self.disconnect(ws)


ws_manager = ConnectionManager()


class RuntimeStore:
    def __init__(self) -> None:
        self.reset_to_idle()

    def reset_to_idle(self) -> None:
        base = get_initial_scenario()
        self.scenario_id: str = base["scenario_id"]
        self.scenario_name: str = base["scenario_name"]
        self.weather_condition: str = base["weather_condition"]
        self.simulation_active: bool = False
        self.cycle: int = 0
        self.reasoning_mode: str = "DETERMINISTIC_FALLBACK"
        self.villages: List[Village] = base["villages"]
        self.suppliers: List[Supplier] = base["suppliers"]
        self.vehicles: List[Vehicle] = base["vehicles"]
        self.nodes: Dict[str, Dict[str, Any]] = base["nodes"]
        self.roads: List[RoadSegment] = base["roads"]
        self.requests: List[EmergencyRequest] = base["requests"]
        self.agent_statuses: Dict[str, AgentStatus] = {a.agent_id: a for a in base["agents"]}
        self.messages: List[AgentMessage] = []
        self.decision_logs: List[DecisionLogEntry] = []
        self.current_plan: Optional[DeliveryPlan] = None
        self.disruption_history: List[Dict[str, Any]] = []
        self.execution_log: List[Dict[str, Any]] = []
        self.city_reports: Dict[str, Dict[str, Any]] = {}

    def to_dict(self) -> Dict[str, Any]:
        return {
            "scenario_id": self.scenario_id,
            "scenario_name": self.scenario_name,
            "weather_condition": self.weather_condition,
            "simulation_active": self.simulation_active,
            "cycle": self.cycle,
            "reasoning_mode": self.reasoning_mode,
            "data_provenance": "SIMULATED_ENVIRONMENT",
            "villages": [v.model_dump() for v in self.villages],
            "suppliers": [s.model_dump() for s in self.suppliers],
            "vehicles": [v.model_dump() for v in self.vehicles],
            "nodes": self.nodes,
            "roads": [r.model_dump() for r in self.roads],
            "requests": [r.model_dump() for r in self.requests],
            "agents": [a.model_dump() for a in self.agent_statuses.values()],
            "messages": [m.model_dump() for m in self.messages[-60:]],
            "decision_logs": [d.model_dump() for d in self.decision_logs[-60:]],
            "current_plan": self.current_plan.model_dump() if self.current_plan else None,
            "disruption_history": self.disruption_history,
            "execution_log": self.execution_log[-50:],
            "replenishment_actions": compute_replenishment_actions(self.suppliers, self.current_plan),
        }


store = RuntimeStore()


async def _execute_swarm(trigger_event: str) -> Dict[str, Any]:
    store.cycle += 1
    store.simulation_active = True

    initial: SwarmState = {
        "cycle": store.cycle,
        "trigger_event": trigger_event,
        "weather_condition": store.weather_condition,
        "villages": store.villages,
        "suppliers": store.suppliers,
        "vehicles": store.vehicles,
        "roads": store.roads,
        "nodes": store.nodes,
        "requests": store.requests,
        "previous_plan": store.current_plan,
        "current_plan": None,
        "agent_statuses": store.agent_statuses,
        "messages": store.messages,
        "decision_logs": store.decision_logs,
        "emergency_brief": {},
        "supply_brief": {},
        "route_brief": {},
        "fleet_brief": {},
        "needs_reanalysis": False,
        "reanalysis_count": 0,
        "reasoning_mode": store.reasoning_mode,
        "execution_log": store.execution_log,
    }

    final_state = await run_swarm_workflow(initial, emit=ws_manager.broadcast)

    store.villages = final_state["villages"]
    store.suppliers = final_state["suppliers"]
    store.vehicles = final_state["vehicles"]
    store.roads = final_state["roads"]
    store.requests = final_state["requests"]
    store.agent_statuses = final_state["agent_statuses"]
    store.messages = final_state["messages"]
    store.decision_logs = final_state["decision_logs"]
    store.current_plan = final_state["current_plan"]
    store.reasoning_mode = final_state["reasoning_mode"]
    store.execution_log = final_state["execution_log"]

    for dec in store.decision_logs:
        persist_decision_log(dec.id, dec.cycle, dec.agent, dec.decision, dec.rationale, dec.evidence)

    snapshot = store.to_dict()
    save_snapshot(store.scenario_id, store.cycle, snapshot)
    await ws_manager.broadcast("state_sync", snapshot)
    return snapshot


@app.get("/api/health")
def health() -> Dict[str, str]:
    return {"status": "ok", "service": "resqswarm-backend"}


@app.get("/api/state")
def get_state() -> Dict[str, Any]:
    return store.to_dict()


@app.post("/api/simulation/start")
async def start_simulation(preset: str = "default") -> Dict[str, Any]:
    store.reset_to_idle()
    trigger = "INITIAL_DISASTER_ACTIVATION: Godavari Delta Severe Flood"
    if preset == "cyclone":
        store.scenario_name = "Cyclone Flash-Flood & Medical Surge (SIMULATED)"
        store.weather_condition = "Severe Cyclonic Storm · Wind 78 km/h · Coastal Surge (+0.7m)"
        for r in store.roads:
            if r.flood_risk == "HIGH" and r.status == "OPEN":
                r.status = "RESTRICTED"
                r.closure_reason = "Cyclone surge waterlogging — flood-capable vehicles only"
        for req in store.requests:
            req.requested.medicine_kits = int(round(req.requested.medicine_kits * 1.4))
        trigger = "CYCLONE_MEDICAL_SURGE: High-risk corridors restricted & medical demand +40%"
    elif preset == "scarcity":
        store.scenario_name = "Resource Scarcity & Triage Stress Test (SIMULATED)"
        for s in store.suppliers:
            s.inventory.food_kg = round(s.inventory.food_kg * 0.55, 0)
            s.inventory.water_l = round(s.inventory.water_l * 0.55, 0)
            s.inventory.medicine_kits = int(round(s.inventory.medicine_kits * 0.55))
            s.status = "LOW_STOCK"
        trigger = "SCARCITY_STRESS_TEST: Regional depot stocks at 55% — priority triage active"
    return await _execute_swarm(trigger)


@app.post("/api/simulation/tick")
async def advance_fleet_tick(minutes: float = 15.0) -> Dict[str, Any]:
    if not store.current_plan or store.current_plan.approval_status != "APPROVED":
        raise HTTPException(status_code=400, detail="Approve a delivery plan before advancing fleet transit")

    ts = datetime.now(timezone.utc).strftime("%H:%M:%S UTC")
    delivered_now: List[str] = []

    for a in store.current_plan.assignments:
        if a.status != "IN_TRANSIT":
            continue
        eta = max(a.estimated_time_min, 1.0)
        delta_pct = (minutes / eta) * 100.0
        a.progress_pct = min(100.0, round(a.progress_pct + delta_pct, 1))

        # Interpolate vehicle position along route_coordinates
        veh = next((v for v in store.vehicles if v.id == a.vehicle_id), None)
        if veh and len(a.route_coordinates) >= 2:
            ratio = a.progress_pct / 100.0
            idx_float = ratio * (len(a.route_coordinates) - 1)
            idx0 = min(int(idx_float), len(a.route_coordinates) - 1)
            idx1 = min(idx0 + 1, len(a.route_coordinates) - 1)
            frac = idx_float - idx0
            lat = a.route_coordinates[idx0][0] + (a.route_coordinates[idx1][0] - a.route_coordinates[idx0][0]) * frac
            lng = a.route_coordinates[idx0][1] + (a.route_coordinates[idx1][1] - a.route_coordinates[idx0][1]) * frac
            veh.lat = round(lat, 5)
            veh.lng = round(lng, 5)

        if a.progress_pct >= 100.0:
            a.status = "DELIVERED"
            delivered_now.append(a.id)
            if veh:
                veh.status = "AVAILABLE"
                veh.current_location_id = a.village_id
            village = next((v for v in store.villages if v.id == a.village_id), None)
            if village and village.status in ("CRITICAL", "SEVERE", "ISOLATED"):
                village.status = "STABILIZED"

    if delivered_now:
        store.messages.append(
            AgentMessage(
                id=f"MSG-{uuid.uuid4().hex[:8]}",
                timestamp=ts,
                from_agent="Fleet Telemetry",
                to_agent="Orchestrator",
                message_type="APPROVAL",
                summary=f"Delivered {len(delivered_now)} convoy(s): {', '.join(delivered_now)}. Villages stabilized.",
            )
        )

    snapshot = store.to_dict()
    save_snapshot(store.scenario_id, store.cycle, snapshot)
    await ws_manager.broadcast("state_sync", snapshot)
    return snapshot


@app.patch("/api/roads/{road_id}")
async def update_road_status(road_id: str, status: str) -> Dict[str, Any]:
    road = next((r for r in store.roads if r.id == road_id), None)
    if not road:
        raise HTTPException(status_code=404, detail="Road segment not found")
    if status not in ("OPEN", "RESTRICTED", "BLOCKED"):
        raise HTTPException(status_code=400, detail="Invalid road status")
    road.status = status  # type: ignore[assignment]
    road.closure_reason = (
        "Operator manual corridor block"
        if status == "BLOCKED"
        else ("Operator flood restriction" if status == "RESTRICTED" else None)
    )
    if store.simulation_active:
        return await _execute_swarm(f"CORRIDOR_OVERRIDE: {road.id} ({road.name}) set to {status}")
    snapshot = store.to_dict()
    await ws_manager.broadcast("state_sync", snapshot)
    return snapshot


@app.post("/api/simulation/disruption")
async def introduce_disruption(req: DisruptionRequest) -> Dict[str, Any]:
    if not store.simulation_active:
        await _execute_swarm("INITIAL_DISASTER_ACTIVATION: Godavari Delta Severe Flood")

    ts = datetime.now(timezone.utc).strftime("%H:%M:%S UTC")
    event_desc = ""

    if req.disruption_type == "ROAD_BLOCKED":
        target_id = req.target_id or "R-BRIDGE-1"
        road = next((r for r in store.roads if r.id == target_id), None)
        if not road:
            # Fallback to first open road
            road = next((r for r in store.roads if r.status == "OPEN"), None)
        if not road:
            raise HTTPException(status_code=400, detail="No open road available to block")
        road.status = "BLOCKED"
        road.closure_reason = req.description or "Flash flood submergence — bridge deck unsafe"
        event_desc = f"ROAD_BLOCKED: {road.id} ({road.name}) became impassable due to flooding"

    elif req.disruption_type == "WEATHER_SURGE":
        store.weather_condition = "EXTREME CYCLONIC SQUALL · Wind 74 km/h · Flash Flood Warning (+0.6m)"
        for r in store.roads:
            if r.flood_risk == "HIGH" and r.status == "OPEN":
                r.status = "RESTRICTED"
                r.closure_reason = "Weather surge: 0.5m waterlogging (flood-capable vehicles only)"
        for v in store.villages:
            v.flood_depth_m = round(v.flood_depth_m + 0.4, 1)
            if v.status == "SEVERE":
                v.status = "CRITICAL"
        event_desc = "WEATHER_SURGE: High-risk corridors restricted to flood-capable vehicles"

    elif req.disruption_type == "VEHICLE_BREAKDOWN":
        assigned_v = next((v for v in store.vehicles if v.id == req.target_id), None)
        if not assigned_v:
            assigned_v = next((v for v in store.vehicles if v.status == "ASSIGNED"), None)
        if not assigned_v:
            assigned_v = next((v for v in store.vehicles if v.status == "AVAILABLE"), None)
        if not assigned_v:
            raise HTTPException(status_code=400, detail="No operational vehicle to disable")
        assigned_v.status = "UNAVAILABLE"
        event_desc = f"VEHICLE_BREAKDOWN: {assigned_v.id} ({assigned_v.name}) disabled mid-staging"

    elif req.disruption_type == "SUPPLY_DEPLETION":
        target_s = next((s for s in store.suppliers if s.id == req.target_id), store.suppliers[0])
        target_s.inventory.food_kg = round(target_s.inventory.food_kg * 0.35, 0)
        target_s.inventory.water_l = round(target_s.inventory.water_l * 0.35, 0)
        target_s.status = "LOW_STOCK"
        event_desc = f"SUPPLY_DEPLETION: {target_s.name} lost 65% food/water stock to warehouse flooding"

    store.disruption_history.append({"timestamp": ts, "type": req.disruption_type, "description": event_desc})
    store.messages.append(
        AgentMessage(
            id=f"MSG-{uuid.uuid4().hex[:8]}",
            timestamp=ts,
            from_agent="Disaster Telemetry",
            to_agent="Orchestrator",
            message_type="ALERT",
            summary=event_desc,
            payload={"disruption_type": req.disruption_type},
        )
    )
    await ws_manager.broadcast("disruption_alert", {"description": event_desc, "timestamp": ts})

    return await _execute_swarm(event_desc)


@app.post("/api/plan/approve")
async def approve_plan(action: ApprovalAction) -> Dict[str, Any]:
    if not store.current_plan:
        raise HTTPException(status_code=400, detail="No active delivery plan to approve")
    ts = datetime.now(timezone.utc).strftime("%H:%M:%S UTC")
    store.current_plan.approval_status = "APPROVED"
    store.current_plan.approved_by = action.operator_name
    store.current_plan.approved_at = ts

    for a in store.current_plan.assignments:
        a.status = "IN_TRANSIT"
    for v in store.vehicles:
        if v.status == "ASSIGNED":
            v.status = "IN_TRANSIT"
    for req in store.requests:
        if req.status in ("PLANNED", "PARTIAL"):
            req.status = "DISPATCHED"

    msg = AgentMessage(
        id=f"MSG-{uuid.uuid4().hex[:8]}",
        timestamp=ts,
        from_agent="Human Commander",
        to_agent="Orchestrator",
        message_type="APPROVAL",
        summary=f"APPROVED {store.current_plan.id} by {action.operator_name}. Fleet dispatches authorized.",
    )
    store.messages.append(msg)
    store.decision_logs.append(
        DecisionLogEntry(
            id=f"DEC-{store.cycle}-{uuid.uuid4().hex[:6]}",
            timestamp=ts,
            cycle=store.cycle,
            agent="Human-in-the-Loop Gate",
            decision=f"Approved {store.current_plan.id}",
            rationale=f"Authorized by {action.operator_name}. {len(store.current_plan.assignments)} vehicles dispatched.",
            evidence=[a.id for a in store.current_plan.assignments],
        )
    )
    snapshot = store.to_dict()
    save_snapshot(store.scenario_id, store.cycle, snapshot)
    await ws_manager.broadcast("state_sync", snapshot)
    return snapshot


@app.post("/api/plan/reject")
async def reject_plan(action: ApprovalAction) -> Dict[str, Any]:
    if not store.current_plan:
        raise HTTPException(status_code=400, detail="No active delivery plan to reject")
    ts = datetime.now(timezone.utc).strftime("%H:%M:%S UTC")
    store.current_plan.approval_status = "REJECTED"
    store.current_plan.rejection_reason = action.reason or "Rejected by EOC Commander — manual review requested"

    msg = AgentMessage(
        id=f"MSG-{uuid.uuid4().hex[:8]}",
        timestamp=ts,
        from_agent="Human Commander",
        to_agent="Orchestrator",
        message_type="CONFLICT",
        summary=f"REJECTED {store.current_plan.id}: {store.current_plan.rejection_reason}",
    )
    store.messages.append(msg)
    snapshot = store.to_dict()
    await ws_manager.broadcast("state_sync", snapshot)
    return snapshot


@app.post("/api/plan/replan")
async def request_replan() -> Dict[str, Any]:
    return await _execute_swarm("MANUAL_REPLAN_REQUESTED by Human Commander")


@app.post("/api/suppliers")
async def add_supplier(payload: SupplierCreate) -> Dict[str, Any]:
    new_id = f"S{len(store.suppliers) + 1}"
    sup = Supplier(
        id=new_id,
        name=payload.name,
        location_name=payload.location_name,
        lat=payload.lat,
        lng=payload.lng,
        inventory=SupplyBundle(
            food_kg=payload.food_kg,
            water_l=payload.water_l,
            medicine_kits=payload.medicine_kits,
        ),
    )
    store.suppliers.append(sup)
    store.nodes[new_id] = {"name": f"{payload.name} ({payload.location_name})", "lat": payload.lat, "lng": payload.lng}
    # Connect new supplier to nearest existing node
    store.roads.append(
        RoadSegment(
            id=f"R-SUP-{new_id}",
            name=f"{payload.location_name}-Central Link",
            from_id=new_id,
            to_id="S1",
            distance_km=25.0,
            base_time_min=30.0,
            flood_risk="LOW",
            status="OPEN",
            coordinates=[[payload.lat, payload.lng], [store.suppliers[0].lat, store.suppliers[0].lng]],
        )
    )
    snapshot = store.to_dict()
    await ws_manager.broadcast("state_sync", snapshot)
    return snapshot


@app.patch("/api/suppliers/{supplier_id}")
async def update_supplier(supplier_id: str, payload: SupplierUpdate) -> Dict[str, Any]:
    sup = next((s for s in store.suppliers if s.id == supplier_id), None)
    if not sup:
        raise HTTPException(status_code=404, detail="Supplier not found")
    if payload.food_kg is not None:
        sup.inventory.food_kg = payload.food_kg
    if payload.water_l is not None:
        sup.inventory.water_l = payload.water_l
    if payload.medicine_kits is not None:
        sup.inventory.medicine_kits = payload.medicine_kits
    total = sup.inventory.food_kg + sup.inventory.water_l + sup.inventory.medicine_kits
    sup.status = "DEPLETED" if total <= 0 else ("LOW_STOCK" if total < 400 else "ACTIVE")
    snapshot = store.to_dict()
    await ws_manager.broadcast("state_sync", snapshot)
    return snapshot


@app.post("/api/vehicles")
async def add_vehicle(payload: VehicleCreate) -> Dict[str, Any]:
    loc = store.nodes.get(payload.current_location_id, {"lat": 16.8145, "lng": 81.5271})
    new_id = f"VEH-{len(store.vehicles) + 1:02d}"
    veh = Vehicle(
        id=new_id,
        name=payload.name,
        vehicle_type=payload.vehicle_type,
        capacity_kg=payload.capacity_kg,
        speed_kmh=payload.speed_kmh,
        flood_capable=payload.flood_capable,
        current_location_id=payload.current_location_id,
        lat=loc["lat"],
        lng=loc["lng"],
    )
    store.vehicles.append(veh)
    snapshot = store.to_dict()
    await ws_manager.broadcast("state_sync", snapshot)
    return snapshot


@app.patch("/api/vehicles/{vehicle_id}")
async def update_vehicle(vehicle_id: str, payload: VehicleUpdate) -> Dict[str, Any]:
    veh = next((v for v in store.vehicles if v.id == vehicle_id), None)
    if not veh:
        raise HTTPException(status_code=404, detail="Vehicle not found")
    if payload.capacity_kg is not None:
        veh.capacity_kg = payload.capacity_kg
    if payload.status is not None:
        veh.status = payload.status
    snapshot = store.to_dict()
    await ws_manager.broadcast("state_sync", snapshot)
    return snapshot


@app.post("/api/requests")
async def create_request(payload: EmergencyRequestCreate) -> Dict[str, Any]:
    village = next((v for v in store.villages if v.id == payload.village_id), None)
    if not village:
        raise HTTPException(status_code=404, detail="Village not found")
    new_id = f"REQ-{len(store.requests) + 1:02d}"
    req = EmergencyRequest(
        id=new_id,
        village_id=village.id,
        village_name=village.name,
        urgency=payload.urgency,
        population_affected=village.population_affected,
        requested=SupplyBundle(
            food_kg=payload.food_kg,
            water_l=payload.water_l,
            medicine_kits=payload.medicine_kits,
        ),
    )
    store.requests.append(req)
    if store.simulation_active:
        return await _execute_swarm(f"NEW_EMERGENCY_REQUEST: {new_id} for {village.name}")
    snapshot = store.to_dict()
    await ws_manager.broadcast("state_sync", snapshot)
    return snapshot


class CityAnalyzeRequest(BaseModel):
    city: str
    state: Optional[str] = ""
    country: Optional[str] = "India"


@app.get("/api/disasters/india")
async def api_india_disasters() -> Dict[str, Any]:
    return await ingest_india_disasters()


@app.get("/api/replenishment")
def api_replenishment() -> Dict[str, Any]:
    return {
        "actions": compute_replenishment_actions(store.suppliers, store.current_plan),
        "cycle": store.cycle,
    }


@app.get("/api/ai/health")
def ai_health(probe: bool = False) -> Dict[str, Any]:
    return check_groq_health(run_live_probe=probe)


@app.get("/api/integrations/health")
async def integrations_health() -> Dict[str, Any]:
    import os
    groq = check_groq_health(run_live_probe=False)
    sample_alerts = await fetch_official_alerts("Hyderabad", "Telangana", "India")
    owm_key = bool(os.getenv("OPENWEATHER_API_KEY", "").strip())
    imd_key = bool(os.getenv("IMD_API_KEY", "").strip())
    db_url = os.getenv("DATABASE_URL", "").strip()

    providers = [
        {
            "name": "Groq AI Primary (openai/gpt-oss-120b)",
            "category": "AI Reasoning",
            "status": "CONNECTED" if groq["connected"] else ("ERROR" if groq["configured"] else "REQUIRES_CREDENTIALS"),
            "detail": f"Latency {groq['latency_ms']} ms · {len(groq['available_models'])} models" if groq["connected"] else groq["error"],
        },
        {
            "name": "Open-Meteo Forecast API",
            "category": "Weather",
            "status": "CONNECTED",
            "detail": "Real-time observations & 48h forecast (no key required)",
        },
        {
            "name": "OpenStreetMap Nominatim & Overpass",
            "category": "Geospatial",
            "status": "CONNECTED",
            "detail": "City geocoding, boundaries & emergency facilities (cached + throttled)",
        },
        {
            "name": "OpenWeatherMap API",
            "category": "Weather (Optional)",
            "status": "CONNECTED" if owm_key else "REQUIRES_CREDENTIALS",
            "detail": "API key configured" if owm_key else "Set OPENWEATHER_API_KEY in backend environment",
        },
        {
            "name": "IMD District Warnings & Nowcast",
            "category": "Official Alerts",
            "status": "CONNECTED" if imd_key else "REQUIRES_CREDENTIALS",
            "detail": "API key configured" if imd_key else "Set IMD_API_KEY (official agency key required)",
        },
        *sample_alerts["providers"][:1],
        {
            "name": "Persistence Database",
            "category": "Storage",
            "status": "CONNECTED",
            "detail": "PostgreSQL" if db_url.startswith("postgresql") else "SQLite local fallback (resqswarm.db)",
        },
    ]
    return {"providers": providers, "checked_at": datetime.now(timezone.utc).isoformat()}


@app.get("/api/agents/status")
def get_agents_status() -> Dict[str, Any]:
    return {
        "agents": [a.model_dump() for a in store.agent_statuses.values()],
        "execution_log": store.execution_log[-50:],
        "reasoning_mode": store.reasoning_mode,
        "cycle": store.cycle,
    }


@app.get("/api/cities/search")
async def api_city_search(q: str, country: Optional[str] = None) -> Dict[str, Any]:
    return await search_cities(q, country=country)


@app.get("/api/cities/reverse")
async def api_city_reverse(lat: float, lng: float) -> Dict[str, Any]:
    return await reverse_geocode(lat, lng)


@app.post("/api/agents/analyze-city")
async def api_analyze_city(payload: CityAnalyzeRequest) -> Dict[str, Any]:
    geo = await geocode_city(payload.city, state=payload.state, country=payload.country)
    if not geo.get("found"):
        raise HTTPException(status_code=404, detail=geo.get("error", "City could not be geocoded"))

    lat = float(geo["lat"])
    lng = float(geo["lng"])
    city_name = str(geo["city"])
    state_name = str(geo.get("state") or payload.state or "")
    country_name = str(geo.get("country") or payload.country or "")

    weather = await fetch_city_weather(lat, lng)
    alerts = await fetch_official_alerts(city_name, state=state_name, country=country_name)
    fac_resp = await fetch_emergency_facilities(lat, lng)

    initial: CityAnalysisState = {
        "city": city_name,
        "state": state_name,
        "country": country_name,
        "lat": lat,
        "lng": lng,
        "display_name": str(geo.get("display_name", city_name)),
        "boundingbox": geo.get("boundingbox", []),
        "weather": weather,
        "alerts": alerts,
        "facilities": fac_resp.get("facilities", []),
        "city_context": {},
        "weather_analysis": {},
        "risk_assessments": [],
        "intelligence_report": {},
        "execution_log": [],
    }
    final = await run_city_intelligence_graph(initial)
    store.execution_log.extend(final["execution_log"])

    slug = city_name.lower().replace(" ", "-")
    bundle = {
        "slug": slug,
        "city": city_name,
        "state": state_name,
        "country": country_name,
        "display_name": final["display_name"],
        "lat": lat,
        "lng": lng,
        "boundingbox": final["boundingbox"],
        "weather": weather,
        "alerts": alerts,
        "facilities": fac_resp.get("facilities", []),
        "facilities_status": fac_resp.get("status"),
        "city_context": final["city_context"],
        "weather_analysis": final["weather_analysis"],
        "risk_assessments": final["risk_assessments"],
        "intelligence_report": final["intelligence_report"],
        "execution_log": final["execution_log"],
        "analyzed_at": datetime.now(timezone.utc).isoformat(),
    }
    store.city_reports[slug] = bundle
    return bundle


@app.get("/api/cities/{slug}")
async def get_cached_city_report(slug: str) -> Dict[str, Any]:
    key = slug.lower().strip()
    if key in store.city_reports:
        return store.city_reports[key]
    # Auto-analyze if navigated directly to /city/hyderabad
    city_guess = slug.replace("-", " ").title()
    return await api_analyze_city(CityAnalyzeRequest(city=city_guess, state="", country="India"))


@app.post("/api/agents/emergency-response")
async def api_emergency_response(preset: str = "default") -> Dict[str, Any]:
    return await start_simulation(preset=preset)


@app.post("/api/agents/replan")
async def api_agents_replan(req: Optional[DisruptionRequest] = None) -> Dict[str, Any]:
    if req is None:
        req = DisruptionRequest(disruption_type="ROAD_BLOCKED", target_id="R-BRIDGE-1")
    return await introduce_disruption(req)


@app.websocket("/ws/live")
async def websocket_endpoint(ws: WebSocket) -> None:
    await ws_manager.connect(ws)
    try:
        await ws.send_json({"type": "state_sync", "data": store.to_dict()})
        while True:
            await ws.receive_text()
    except WebSocketDisconnect:
        ws_manager.disconnect(ws)
