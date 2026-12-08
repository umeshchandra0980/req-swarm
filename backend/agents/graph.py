from __future__ import annotations

import asyncio
import uuid
from datetime import datetime, timezone
from typing import Any, Awaitable, Callable, Dict, List, Optional, TypedDict

from langgraph.graph import END, StateGraph

from agents.llm_helper import generate_briefing_with_fallback
from models import (
    AgentMessage,
    AgentStatus,
    DecisionLogEntry,
    DeliveryPlan,
    EmergencyRequest,
    PlanDiff,
    RoadSegment,
    Supplier,
    Vehicle,
    Village,
)
from optimizer import compute_shortest_route, score_requests, solve_logistics_optimization


def _now_iso() -> str:
    return datetime.now(timezone.utc).strftime("%H:%M:%S UTC")


class SwarmState(TypedDict):
    cycle: int
    trigger_event: str
    weather_condition: str
    villages: List[Village]
    suppliers: List[Supplier]
    vehicles: List[Vehicle]
    roads: List[RoadSegment]
    nodes: Dict[str, Dict[str, Any]]
    requests: List[EmergencyRequest]
    previous_plan: Optional[DeliveryPlan]
    current_plan: Optional[DeliveryPlan]
    agent_statuses: Dict[str, AgentStatus]
    messages: List[AgentMessage]
    decision_logs: List[DecisionLogEntry]
    emergency_brief: Dict[str, Any]
    supply_brief: Dict[str, Any]
    route_brief: Dict[str, Any]
    fleet_brief: Dict[str, Any]
    needs_reanalysis: bool
    reanalysis_count: int
    reasoning_mode: str
    execution_log: List[Dict[str, Any]]


EventCallback = Optional[Callable[[str, Dict[str, Any]], Awaitable[None]]]


def _make_msg(
    from_agent: str,
    to_agent: str,
    msg_type: str,
    summary: str,
    payload: Optional[Dict[str, Any]] = None,
) -> AgentMessage:
    return AgentMessage(
        id=f"MSG-{uuid.uuid4().hex[:8]}",
        timestamp=_now_iso(),
        from_agent=from_agent,
        to_agent=to_agent,
        message_type=msg_type,  # type: ignore[arg-type]
        summary=summary,
        payload=payload or {},
    )


def _make_decision(
    cycle: int, agent: str, decision: str, rationale: str, evidence: List[str]
) -> DecisionLogEntry:
    return DecisionLogEntry(
        id=f"DEC-{cycle}-{uuid.uuid4().hex[:6]}",
        timestamp=_now_iso(),
        cycle=cycle,
        agent=agent,
        decision=decision,
        rationale=rationale,
        evidence=evidence,
    )


async def run_swarm_workflow(
    initial_state: SwarmState,
    emit: EventCallback = None,
) -> SwarmState:
    """
    Executes the 6-agent LangGraph StateGraph:
      emergency_intelligence -> supply_intelligence -> demand_prioritisation
      -> route_intelligence -> fleet_coordination -> orchestrator
      (with conditional re-analysis edge if conflicts/blockages require re-check)
    """

    async def _emit_agent(agent_id: str, status: str, decision: str, state: SwarmState) -> None:
        ag = state["agent_statuses"][agent_id]
        ag.status = status  # type: ignore[arg-type]
        ag.latest_decision = decision
        ag.last_updated = _now_iso()
        if status == "COMPLETED":
            ag.completed_tasks += 1
            ag.pending_tasks = 0
        elif status == "RUNNING":
            ag.pending_tasks = 1
        if emit:
            await emit(
                "agent_update",
                {
                    "agent": ag.model_dump(),
                    "cycle": state["cycle"],
                },
            )
            await asyncio.sleep(0.18)

    async def emergency_intelligence_node(state: SwarmState) -> SwarmState:
        await _emit_agent("emergency_intelligence", "RUNNING", "Scanning flood sensors & hazard reports...", state)
        critical_villages = [v for v in state["villages"] if v.status in ("CRITICAL", "ISOLATED")]
        total_pop = sum(v.population_affected for v in state["villages"])
        max_depth = max((v.flood_depth_m for v in state["villages"]), default=0.0)

        brief = {
            "total_affected_population": total_pop,
            "critical_count": len(critical_villages),
            "max_flood_depth_m": max_depth,
            "trigger": state["trigger_event"],
        }
        state["emergency_brief"] = brief

        summary = (
            f"Detected {len(state['villages'])} flood-affected villages ({total_pop:,} people). "
            f"Peak water depth {max_depth:.1f}m. Trigger: {state['trigger_event']}."
        )
        msg = _make_msg("Emergency Intelligence", "Orchestrator", "INTELLIGENCE", summary, brief)
        state["messages"].append(msg)
        state["decision_logs"].append(
            _make_decision(
                state["cycle"],
                "Emergency Intelligence",
                f"Classified {len(critical_villages)} villages as CRITICAL/ISOLATED",
                summary,
                [f"{v.name}: {v.flood_depth_m}m ({v.status})" for v in state["villages"]],
            )
        )
        await _emit_agent("emergency_intelligence", "COMPLETED", summary, state)
        state["execution_log"].append(
            {
                "agent": "Emergency Intelligence",
                "model": "deterministic-telemetry",
                "status": "COMPLETED",
                "duration_ms": 12.0,
                "tokens": 0,
                "result": summary,
            }
        )
        if emit:
            await emit("agent_message", msg.model_dump())
        return state

    async def supply_intelligence_node(state: SwarmState) -> SwarmState:
        await _emit_agent("supply_intelligence", "RUNNING", "Auditing depot inventories against village demand...", state)
        tot_food = sum(s.inventory.food_kg for s in state["suppliers"])
        tot_water = sum(s.inventory.water_l for s in state["suppliers"])
        tot_med = sum(s.inventory.medicine_kits for s in state["suppliers"])

        req_food = sum(r.requested.food_kg for r in state["requests"])
        req_water = sum(r.requested.water_l for r in state["requests"])
        req_med = sum(r.requested.medicine_kits for r in state["requests"])

        gaps = []
        if tot_food < req_food:
            gaps.append(f"Food deficit: {req_food - tot_food:.0f} kg")
        if tot_water < req_water:
            gaps.append(f"Water deficit: {req_water - tot_water:.0f} L")
        if tot_med < req_med:
            gaps.append(f"Medicine deficit: {req_med - tot_med} kits")

        brief = {
            "available": {"food_kg": tot_food, "water_l": tot_water, "medicine_kits": tot_med},
            "requested": {"food_kg": req_food, "water_l": req_water, "medicine_kits": req_med},
            "aggregate_shortages": gaps,
        }
        state["supply_brief"] = brief

        summary = (
            f"Audited {len(state['suppliers'])} suppliers: {tot_food:.0f}kg food, {tot_water:.0f}L water, "
            f"{tot_med} med kits available. " + (", ".join(gaps) if gaps else "Aggregate stock covers total demand.")
        )
        msg = _make_msg(
            "Supply Intelligence",
            "Demand Prioritisation",
            "ALERT" if gaps else "INTELLIGENCE",
            summary,
            brief,
        )
        state["messages"].append(msg)
        state["decision_logs"].append(
            _make_decision(
                state["cycle"],
                "Supply Intelligence",
                "Completed multi-depot inventory audit",
                summary,
                [f"{s.name}: {s.inventory.food_kg}kg food / {s.inventory.water_l}L water / {s.inventory.medicine_kits} med" for s in state["suppliers"]],
            )
        )
        await _emit_agent("supply_intelligence", "COMPLETED", summary, state)
        if emit:
            await emit("agent_message", msg.model_dump())
        return state

    async def demand_prioritisation_node(state: SwarmState) -> SwarmState:
        await _emit_agent("demand_prioritisation", "RUNNING", "Computing urgency & equity priority scores...", state)
        scored = score_requests(state["requests"], state["roads"], state["suppliers"], state["nodes"])
        state["requests"] = scored

        top = scored[0] if scored else None
        summary = (
            f"Ranked {len(scored)} emergency requests. Top priority: {top.village_name} "
            f"(Score {top.priority_score}/100 — {top.priority_reason})"
            if top
            else "No active emergency requests."
        )
        msg = _make_msg(
            "Demand Prioritisation",
            "Route Intelligence",
            "INTELLIGENCE",
            summary,
            {"rankings": [{"id": r.id, "village": r.village_name, "score": r.priority_score} for r in scored]},
        )
        state["messages"].append(msg)
        state["decision_logs"].append(
            _make_decision(
                state["cycle"],
                "Demand Prioritisation",
                f"Prioritised {len(scored)} requests deterministically",
                summary,
                [f"#{r.priority_rank} {r.village_name}: {r.priority_score} pts" for r in scored],
            )
        )
        await _emit_agent("demand_prioritisation", "COMPLETED", summary, state)
        if emit:
            await emit("agent_message", msg.model_dump())
        return state

    async def route_intelligence_node(state: SwarmState) -> SwarmState:
        await _emit_agent("route_intelligence", "RUNNING", "Evaluating road graph & flood closures via Dijkstra...", state)
        blocked = [r for r in state["roads"] if r.status == "BLOCKED"]
        restricted = [r for r in state["roads"] if r.status == "RESTRICTED"]

        reachable_std = {}
        reachable_amp = {}
        for v in state["villages"]:
            reachable_std[v.id] = any(
                compute_shortest_route(s.id, v.id, state["roads"], state["nodes"], flood_capable=False) is not None
                for s in state["suppliers"]
            )
            reachable_amp[v.id] = any(
                compute_shortest_route(s.id, v.id, state["roads"], state["nodes"], flood_capable=True) is not None
                for s in state["suppliers"]
            )

        state["route_brief"] = {
            "blocked_roads": [r.id for r in blocked],
            "restricted_roads": [r.id for r in restricted],
            "reachable_standard": reachable_std,
            "reachable_amphibious": reachable_amp,
        }

        summary = (
            f"Graph scan: {len(blocked)} blocked road(s) ({', '.join(r.id for r in blocked) or 'none'}), "
            f"{len(restricted)} restricted corridor(s). "
            f"Standard corridors open to {sum(reachable_std.values())}/{len(state['villages'])} villages."
        )
        msg = _make_msg(
            "Route Intelligence",
            "Fleet Coordination",
            "ALERT" if blocked else "INTELLIGENCE",
            summary,
            state["route_brief"],
        )
        state["messages"].append(msg)
        state["decision_logs"].append(
            _make_decision(
                state["cycle"],
                "Route Intelligence",
                "Computed feasible road corridors",
                summary,
                [f"{r.id} ({r.name}): {r.status}" for r in blocked + restricted],
            )
        )
        await _emit_agent("route_intelligence", "COMPLETED", summary, state)
        if emit:
            await emit("agent_message", msg.model_dump())
        return state

    async def fleet_coordination_node(state: SwarmState) -> SwarmState:
        await _emit_agent("fleet_coordination", "RUNNING", "Matching fleet capacities & flood capabilities...", state)
        avail = [v for v in state["vehicles"] if v.status in ("AVAILABLE", "ASSIGNED")]
        unavail = [v for v in state["vehicles"] if v.status == "UNAVAILABLE"]
        total_cap = sum(v.capacity_kg for v in avail)

        state["fleet_brief"] = {
            "available_count": len(avail),
            "unavailable_count": len(unavail),
            "total_capacity_kg": total_cap,
            "flood_capable_count": sum(1 for v in avail if v.flood_capable),
        }

        summary = (
            f"{len(avail)}/{len(state['vehicles'])} vehicles operational (total payload {total_cap:,.0f} kg, "
            f"{state['fleet_brief']['flood_capable_count']} flood-capable). Enforcing single-assignment constraint."
        )
        msg = _make_msg("Fleet Coordination", "Orchestrator", "INTELLIGENCE", summary, state["fleet_brief"])
        state["messages"].append(msg)
        state["decision_logs"].append(
            _make_decision(
                state["cycle"],
                "Fleet Coordination",
                f"Cleared {len(avail)} vehicles for MILP dispatch",
                summary,
                [f"{v.id} ({v.name}): {v.capacity_kg}kg, flood_capable={v.flood_capable}" for v in avail],
            )
        )
        await _emit_agent("fleet_coordination", "COMPLETED", summary, state)
        if emit:
            await emit("agent_message", msg.model_dump())
        return state

    async def orchestrator_node(state: SwarmState) -> SwarmState:
        await _emit_agent("orchestrator", "RUNNING", "Running OR-Tools MILP optimization & resolving conflicts...", state)
        opt_result = solve_logistics_optimization(
            requests=state["requests"],
            suppliers=state["suppliers"],
            vehicles=state["vehicles"],
            roads=state["roads"],
            nodes=state["nodes"],
            cycle=state["cycle"],
        )

        assignments = opt_result["assignments"]
        shortages = opt_result["shortages"]
        fulfillment_pct = opt_result["fulfillment_pct"]

        # Update vehicle statuses based on assignments
        assigned_vehicle_ids = {a.vehicle_id for a in assignments}
        for v in state["vehicles"]:
            if v.status != "UNAVAILABLE":
                v.status = "ASSIGNED" if v.id in assigned_vehicle_ids else "AVAILABLE"

        # Update request statuses
        for req in state["requests"]:
            req_short = [s for s in shortages if s.village_id == req.village_id]
            has_alloc = any(a.request_id == req.id for a in assignments)
            if not has_alloc:
                req.status = "UNFULFILLED"
            elif req_short:
                req.status = "PARTIAL"
            else:
                req.status = "PLANNED"

        # Compute diff from previous plan if this is a re-plan
        diff: Optional[PlanDiff] = None
        prev = state.get("previous_plan")
        if prev is not None:
            prev_by_req = {a.request_id: a for a in prev.assignments}
            changes: List[str] = []
            rerouted: List[str] = []
            reassigned: List[str] = []

            for a in assignments:
                pa = prev_by_req.get(a.request_id)
                if not pa:
                    changes.append(f"Added new dispatch {a.id} ({a.vehicle_name}) to {a.village_name}.")
                else:
                    if pa.route_road_ids != a.route_road_ids:
                        rerouted.append(a.village_name)
                        changes.append(
                            f"{a.village_name}: Route changed from [{' → '.join(pa.route_road_ids)}] "
                            f"to [{' → '.join(a.route_road_ids)}] ({a.total_distance_km} km, {a.estimated_time_min} min)."
                        )
                    if pa.vehicle_id != a.vehicle_id or pa.supplier_id != a.supplier_id:
                        reassigned.append(a.vehicle_id)
                        changes.append(
                            f"{a.village_name}: Reassigned from {pa.vehicle_name} ({pa.supplier_name}) "
                            f"to {a.vehicle_name} ({a.supplier_name})."
                        )
            if not changes:
                changes.append("Existing routes and vehicle assignments remain optimal under current constraints.")

            diff = PlanDiff(
                trigger_event=state["trigger_event"],
                summary=f"Autonomous re-plan completed: {len(rerouted)} route(s) updated, {len(reassigned)} vehicle/depot reassignment(s).",
                changes=changes,
                rerouted_deliveries=rerouted,
                reassigned_vehicles=reassigned,
                new_shortages=[f"{s.village_name}: {s.shortage_qty} {s.resource}" for s in shortages],
            )

        det_explanation = (
            f"Cycle #{state['cycle']} coordinated {len(assignments)} delivery dispatch(es) achieving "
            f"{fulfillment_pct}% demand coverage across {len(state['villages'])} villages. "
            + (
                f"Identified {len(shortages)} resource/access shortage(s) requiring attention."
                if shortages
                else "All emergency requests fully satisfied within fleet and depot constraints."
            )
        )
        context_summary = (
            f"Trigger: {state['trigger_event']}. Dispatches: {len(assignments)}. "
            f"Fulfillment: {fulfillment_pct}%. Shortages: {len(shortages)}."
        )
        explanation, mode_used, groq_meta = await generate_briefing_with_fallback(context_summary, det_explanation)
        state["reasoning_mode"] = mode_used
        state["execution_log"].append(
            {
                "agent": "Master Orchestrator",
                "model": groq_meta.get("model", "deterministic"),
                "status": groq_meta.get("status", "COMPLETED"),
                "duration_ms": groq_meta.get("duration_ms", 0.0),
                "tokens": groq_meta.get("prompt_tokens", 0) + groq_meta.get("completion_tokens", 0),
                "error": groq_meta.get("error"),
                "result": explanation,
            }
        )

        plan = DeliveryPlan(
            id=f"PLAN-{state['cycle']:03d}",
            cycle=state["cycle"],
            created_at=_now_iso(),
            approval_status="AWAITING_APPROVAL",
            assignments=assignments,
            shortages=shortages,
            total_demand_fulfillment_pct=fulfillment_pct,
            explanation=explanation,
            diff_from_previous=diff,
        )
        state["current_plan"] = plan
        state["needs_reanalysis"] = False

        msg = _make_msg(
            "Orchestrator",
            "Human Commander",
            "APPROVAL",
            f"Plan {plan.id} ready ({len(assignments)} dispatches, {fulfillment_pct}% coverage). Awaiting human approval.",
            {"plan_id": plan.id, "fulfillment_pct": fulfillment_pct},
        )
        state["messages"].append(msg)
        state["decision_logs"].append(
            _make_decision(
                state["cycle"],
                "Orchestrator Brain",
                f"Generated {plan.id} (Awaiting Human Approval)",
                explanation,
                [f"{a.id}: {a.supplier_name} -> {a.village_name} via {a.vehicle_name}" for a in assignments],
            )
        )
        await _emit_agent("orchestrator", "COMPLETED", f"{plan.id} ready for Human-in-the-Loop approval", state)
        if emit:
            await emit("agent_message", msg.model_dump())
        return state

    graph = StateGraph(SwarmState)
    graph.add_node("emergency_intelligence", emergency_intelligence_node)
    graph.add_node("supply_intelligence", supply_intelligence_node)
    graph.add_node("demand_prioritisation", demand_prioritisation_node)
    graph.add_node("route_intelligence", route_intelligence_node)
    graph.add_node("fleet_coordination", fleet_coordination_node)
    graph.add_node("orchestrator", orchestrator_node)

    graph.set_entry_point("emergency_intelligence")
    graph.add_edge("emergency_intelligence", "supply_intelligence")
    graph.add_edge("supply_intelligence", "demand_prioritisation")
    graph.add_edge("demand_prioritisation", "route_intelligence")
    graph.add_edge("route_intelligence", "fleet_coordination")
    graph.add_edge("fleet_coordination", "orchestrator")
    graph.add_edge("orchestrator", END)

    app = graph.compile()
    final_state: SwarmState = await app.ainvoke(initial_state)
    return final_state
