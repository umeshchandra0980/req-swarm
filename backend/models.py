from __future__ import annotations

from datetime import datetime
from typing import Any, Dict, List, Literal, Optional
from pydantic import BaseModel, Field


class SupplyBundle(BaseModel):
    food_kg: float = 0.0
    water_l: float = 0.0
    medicine_kits: int = 0

    def total_weight_kg(self) -> float:
        return round(self.food_kg + self.water_l * 1.0 + self.medicine_kits * 0.5, 2)


class Village(BaseModel):
    id: str
    name: str
    lat: float
    lng: float
    population_affected: int
    flood_depth_m: float
    status: Literal["CRITICAL", "SEVERE", "ISOLATED", "STABILIZED"]
    data_source: str = "SIMULATED_SENSOR"


class Supplier(BaseModel):
    id: str
    name: str
    location_name: str
    lat: float
    lng: float
    inventory: SupplyBundle
    status: Literal["ACTIVE", "LOW_STOCK", "DEPLETED"] = "ACTIVE"
    data_source: str = "SIMULATED_DEPOT"


class Vehicle(BaseModel):
    id: str
    name: str
    vehicle_type: Literal["HEAVY_TRUCK", "MED_VAN", "AMPHIBIOUS_4X4", "CARGO_TRUCK", "RAPID_PICKUP"]
    capacity_kg: float
    speed_kmh: float
    flood_capable: bool = False
    current_location_id: str
    lat: float
    lng: float
    status: Literal["AVAILABLE", "ASSIGNED", "IN_TRANSIT", "UNAVAILABLE"] = "AVAILABLE"
    data_source: str = "SIMULATED_GPS"


class RoadSegment(BaseModel):
    id: str
    name: str
    from_id: str
    to_id: str
    distance_km: float
    base_time_min: float
    flood_risk: Literal["LOW", "MEDIUM", "HIGH"]
    status: Literal["OPEN", "RESTRICTED", "BLOCKED"] = "OPEN"
    coordinates: List[List[float]]
    closure_reason: Optional[str] = None
    data_source: str = "SIMULATED_TRAFFIC"


class EmergencyRequest(BaseModel):
    id: str
    village_id: str
    village_name: str
    urgency: float = Field(ge=0.0, le=1.0)
    population_affected: int
    requested: SupplyBundle
    priority_score: float = 0.0
    priority_rank: int = 0
    priority_reason: str = ""
    status: Literal["PENDING", "PLANNED", "PARTIAL", "UNFULFILLED", "DISPATCHED"] = "PENDING"


class DeliveryAssignment(BaseModel):
    id: str
    request_id: str
    village_id: str
    village_name: str
    supplier_id: str
    supplier_name: str
    vehicle_id: str
    vehicle_name: str
    supplies: SupplyBundle
    load_weight_kg: float
    route_road_ids: List[str]
    route_node_names: List[str]
    route_coordinates: List[List[float]]
    total_distance_km: float
    estimated_time_min: float
    priority_score: float
    progress_pct: float = 0.0
    status: Literal["PROPOSED", "APPROVED", "IN_TRANSIT", "DELIVERED", "RE_ROUTED", "CANCELLED"] = "PROPOSED"


class ShortageReport(BaseModel):
    village_id: str
    village_name: str
    resource: Literal["food_kg", "water_l", "medicine_kits"]
    requested_qty: float
    allocated_qty: float
    shortage_qty: float
    reason: str


class AgentStatus(BaseModel):
    agent_id: str
    name: str
    role: str
    status: Literal["IDLE", "RUNNING", "COMPLETED", "WARNING", "ERROR"] = "IDLE"
    latest_decision: str = "Awaiting activation"
    pending_tasks: int = 0
    completed_tasks: int = 0
    last_updated: str = ""


class AgentMessage(BaseModel):
    id: str
    timestamp: str
    from_agent: str
    to_agent: str
    message_type: Literal["INTELLIGENCE", "REQUEST", "ALERT", "CONFLICT", "PLAN", "APPROVAL"]
    summary: str
    payload: Dict[str, Any] = Field(default_factory=dict)


class DecisionLogEntry(BaseModel):
    id: str
    timestamp: str
    cycle: int
    agent: str
    decision: str
    rationale: str
    evidence: List[str] = Field(default_factory=list)


class PlanDiff(BaseModel):
    trigger_event: str
    summary: str
    changes: List[str]
    rerouted_deliveries: List[str] = Field(default_factory=list)
    reassigned_vehicles: List[str] = Field(default_factory=list)
    new_shortages: List[str] = Field(default_factory=list)


class DeliveryPlan(BaseModel):
    id: str
    cycle: int
    created_at: str
    approval_status: Literal["NONE", "AWAITING_APPROVAL", "APPROVED", "REJECTED"] = "NONE"
    approved_by: Optional[str] = None
    approved_at: Optional[str] = None
    rejection_reason: Optional[str] = None
    assignments: List[DeliveryAssignment] = Field(default_factory=list)
    shortages: List[ShortageReport] = Field(default_factory=list)
    total_demand_fulfillment_pct: float = 0.0
    explanation: str = ""
    diff_from_previous: Optional[PlanDiff] = None


class DisruptionRequest(BaseModel):
    disruption_type: Literal["ROAD_BLOCKED", "WEATHER_SURGE", "VEHICLE_BREAKDOWN", "SUPPLY_DEPLETION"] = "ROAD_BLOCKED"
    target_id: Optional[str] = None
    description: Optional[str] = None


class SupplierCreate(BaseModel):
    name: str
    location_name: str
    lat: float
    lng: float
    food_kg: float = 0.0
    water_l: float = 0.0
    medicine_kits: int = 0


class SupplierUpdate(BaseModel):
    food_kg: Optional[float] = None
    water_l: Optional[float] = None
    medicine_kits: Optional[int] = None


class VehicleCreate(BaseModel):
    name: str
    vehicle_type: Literal["HEAVY_TRUCK", "MED_VAN", "AMPHIBIOUS_4X4", "CARGO_TRUCK", "RAPID_PICKUP"]
    capacity_kg: float
    speed_kmh: float
    flood_capable: bool = False
    current_location_id: str


class VehicleUpdate(BaseModel):
    capacity_kg: Optional[float] = None
    status: Optional[Literal["AVAILABLE", "ASSIGNED", "IN_TRANSIT", "UNAVAILABLE"]] = None


class EmergencyRequestCreate(BaseModel):
    village_id: str
    urgency: float = Field(ge=0.1, le=1.0)
    food_kg: float = 0.0
    water_l: float = 0.0
    medicine_kits: int = 0


class ApprovalAction(BaseModel):
    operator_name: str = "EOC Commander"
    reason: Optional[str] = None
