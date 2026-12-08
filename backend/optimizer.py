from __future__ import annotations

import heapq
from typing import Any, Dict, List, Optional, Tuple
from ortools.linear_solver import pywraplp

from models import (
    DeliveryAssignment,
    EmergencyRequest,
    RoadSegment,
    ShortageReport,
    Supplier,
    SupplyBundle,
    Vehicle,
)


def compute_shortest_route(
    start_id: str,
    end_id: str,
    roads: List[RoadSegment],
    nodes: Dict[str, Dict[str, Any]],
    flood_capable: bool = False,
) -> Optional[Dict[str, Any]]:
    """
    Deterministic Dijkstra shortest path over the road network.
    - BLOCKED roads are strictly impassable.
    - RESTRICTED roads are passable only by flood_capable vehicles (with 1.25x time penalty)
      or standard vehicles only if no other path exists? No: strictly never assume unsafe
      roads are safe for non-flood-capable vehicles!
    """
    if start_id == end_id:
        node = nodes.get(start_id, {"name": start_id, "lat": 0.0, "lng": 0.0})
        return {
            "road_ids": [],
            "node_ids": [start_id],
            "node_names": [node["name"]],
            "coordinates": [[node["lat"], node["lng"]]],
            "distance_km": 0.0,
            "time_min": 0.0,
        }

    adj: Dict[str, List[Tuple[str, RoadSegment, float]]] = {}
    for r in roads:
        if r.status == "BLOCKED":
            continue
        if r.status == "RESTRICTED" and not flood_capable:
            continue
        penalty = 1.25 if r.status == "RESTRICTED" else 1.0
        weight = r.base_time_min * penalty
        adj.setdefault(r.from_id, []).append((r.to_id, r, weight))
        adj.setdefault(r.to_id, []).append((r.from_id, r, weight))

    pq: List[Tuple[float, str]] = [(0.0, start_id)]
    dist_time: Dict[str, float] = {start_id: 0.0}
    prev: Dict[str, Tuple[str, RoadSegment]] = {}

    while pq:
        curr_t, u = heapq.heappop(pq)
        if curr_t > dist_time.get(u, float("inf")):
            continue
        if u == end_id:
            break
        for v, road, w in adj.get(u, []):
            nt = curr_t + w
            if nt < dist_time.get(v, float("inf")):
                dist_time[v] = nt
                prev[v] = (u, road)
                heapq.heappush(pq, (nt, v))

    if end_id not in dist_time:
        return None

    # Reconstruct path
    path_roads: List[RoadSegment] = []
    path_nodes: List[str] = [end_id]
    curr = end_id
    while curr != start_id:
        p_node, road = prev[curr]
        path_roads.append(road)
        path_nodes.append(p_node)
        curr = p_node

    path_roads.reverse()
    path_nodes.reverse()

    coords: List[List[float]] = []
    total_dist = 0.0
    for i, road in enumerate(path_roads):
        total_dist += road.distance_km
        u_node = path_nodes[i]
        seg_coords = road.coordinates if road.from_id == u_node else list(reversed(road.coordinates))
        if not coords:
            coords.extend(seg_coords)
        else:
            coords.extend(seg_coords[1:])

    return {
        "road_ids": [r.id for r in path_roads],
        "node_ids": path_nodes,
        "node_names": [nodes.get(nid, {}).get("name", nid) for nid in path_nodes],
        "coordinates": coords,
        "distance_km": round(total_dist, 1),
        "time_min": round(dist_time[end_id], 1),
    }


def score_requests(
    requests: List[EmergencyRequest],
    roads: List[RoadSegment],
    suppliers: List[Supplier],
    nodes: Dict[str, Dict[str, Any]],
) -> List[EmergencyRequest]:
    """Deterministic priority scoring based on urgency, population, and route feasibility."""
    max_pop = max((r.population_affected for r in requests), default=1)
    scored: List[EmergencyRequest] = []

    for req in requests:
        # Check if any supplier can reach the village (even with flood-capable vehicle)
        feasible_standard = any(
            compute_shortest_route(s.id, req.village_id, roads, nodes, flood_capable=False) is not None
            for s in suppliers
        )
        feasible_amphib = any(
            compute_shortest_route(s.id, req.village_id, roads, nodes, flood_capable=True) is not None
            for s in suppliers
        )
        feasibility_factor = 1.0 if feasible_standard else (0.85 if feasible_amphib else 0.35)
        pop_norm = req.population_affected / max(max_pop, 1)

        # Deterministic composite score (0 - 100)
        score = round(
            (0.55 * req.urgency + 0.30 * pop_norm + 0.15 * feasibility_factor) * 100.0,
            1,
        )
        route_note = (
            "standard corridors open"
            if feasible_standard
            else ("amphibious/restricted corridor only" if feasible_amphib else "no open road corridor")
        )
        req_copy = req.model_copy(
            update={
                "priority_score": score,
                "priority_reason": (
                    f"Urgency {req.urgency:.2f} (55% wt), {req.population_affected:,} affected "
                    f"(30% wt), feasibility: {route_note} (15% wt)."
                ),
            }
        )
        scored.append(req_copy)

    scored.sort(key=lambda r: r.priority_score, reverse=True)
    for idx, req in enumerate(scored, start=1):
        req.priority_rank = idx
    return scored


def solve_logistics_optimization(
    requests: List[EmergencyRequest],
    suppliers: List[Supplier],
    vehicles: List[Vehicle],
    roads: List[RoadSegment],
    nodes: Dict[str, Dict[str, Any]],
    cycle: int,
) -> Dict[str, Any]:
    """
    OR-Tools MILP optimization engine.
    Assigns available vehicles from suppliers to emergency requests, respecting:
    - Supplier inventory limits (never invents inventory)
    - Vehicle payload capacity (kg)
    - Single-assignment per vehicle (no duplicate vehicle assignments)
    - Road network feasibility (Dijkstra shortest path)
    """
    solver = pywraplp.Solver.CreateSolver("CBC")
    if solver is None:
        raise RuntimeError("OR-Tools CBC solver unavailable")

    active_suppliers = [s for s in suppliers if s.status != "DEPLETED"]
    available_vehicles = [v for v in vehicles if v.status in ("AVAILABLE", "ASSIGNED")]

    # Build feasible (vehicle, supplier, request) dispatch options
    # A vehicle stationed at v.current_location_id travels to supplier s (if different), then to req.village_id
    options: List[Dict[str, Any]] = []
    for v in available_vehicles:
        for s in active_suppliers:
            deadhead = compute_shortest_route(
                v.current_location_id, s.id, roads, nodes, flood_capable=v.flood_capable
            )
            if deadhead is None:
                continue
            for req in requests:
                leg = compute_shortest_route(
                    s.id, req.village_id, roads, nodes, flood_capable=v.flood_capable
                )
                if leg is None:
                    continue
                total_time = round(deadhead["time_min"] + leg["time_min"], 1)
                total_dist = round(deadhead["distance_km"] + leg["distance_km"], 1)
                options.append(
                    {
                        "vehicle": v,
                        "supplier": s,
                        "request": req,
                        "deadhead": deadhead,
                        "leg": leg,
                        "total_time_min": total_time,
                        "total_dist_km": total_dist,
                    }
                )

    # Decision variables per option k
    y = [solver.BoolVar(f"use_{k}") for k in range(len(options))]
    f_var = [solver.NumVar(0.0, float(opt["request"].requested.food_kg), f"food_{k}") for k, opt in enumerate(options)]
    w_var = [solver.NumVar(0.0, float(opt["request"].requested.water_l), f"water_{k}") for k, opt in enumerate(options)]
    m_var = [solver.IntVar(0, int(opt["request"].requested.medicine_kits), f"med_{k}") for k, opt in enumerate(options)]

    # 1. Each vehicle can take at most 1 assignment
    for v in available_vehicles:
        v_indices = [k for k, opt in enumerate(options) if opt["vehicle"].id == v.id]
        if v_indices:
            solver.Add(sum(y[k] for k in v_indices) <= 1)

    # 2. Vehicle capacity & linking to y[k]
    for k, opt in enumerate(options):
        cap = float(opt["vehicle"].capacity_kg)
        solver.Add(f_var[k] + w_var[k] + 0.5 * m_var[k] <= cap * y[k])

    # 3. Supplier inventory limits
    for s in active_suppliers:
        s_indices = [k for k, opt in enumerate(options) if opt["supplier"].id == s.id]
        if s_indices:
            solver.Add(sum(f_var[k] for k in s_indices) <= float(s.inventory.food_kg))
            solver.Add(sum(w_var[k] for k in s_indices) <= float(s.inventory.water_l))
            solver.Add(sum(m_var[k] for k in s_indices) <= int(s.inventory.medicine_kits))

    # 4. Demand limits per request
    for req in requests:
        r_indices = [k for k, opt in enumerate(options) if opt["request"].id == req.id]
        if r_indices:
            solver.Add(sum(f_var[k] for k in r_indices) <= float(req.requested.food_kg))
            solver.Add(sum(w_var[k] for k in r_indices) <= float(req.requested.water_l))
            solver.Add(sum(m_var[k] for k in r_indices) <= int(req.requested.medicine_kits))

    # Objective: Maximize priority-weighted fulfillment minus small time/distance penalty
    objective = solver.Objective()
    for k, opt in enumerate(options):
        p = max(opt["request"].priority_score, 1.0)
        # Medicine kits are high-criticality per unit
        objective.SetCoefficient(f_var[k], p * 1.0)
        objective.SetCoefficient(w_var[k], p * 1.0)
        objective.SetCoefficient(m_var[k], p * 2.5)
        objective.SetCoefficient(y[k], -0.15 * opt["total_time_min"])
    objective.SetMaximization()

    status = solver.Solve()

    assignments: List[DeliveryAssignment] = []
    fulfilled_by_req: Dict[str, Dict[str, float]] = {
        req.id: {"food_kg": 0.0, "water_l": 0.0, "medicine_kits": 0} for req in requests
    }

    if status in (pywraplp.Solver.OPTIMAL, pywraplp.Solver.FEASIBLE):
        deliv_counter = 1
        for k, opt in enumerate(options):
            if y[k].solution_value() > 0.5:
                fq = round(f_var[k].solution_value(), 1)
                wq = round(w_var[k].solution_value(), 1)
                mq = int(round(m_var[k].solution_value()))
                if fq <= 0 and wq <= 0 and mq <= 0:
                    continue

                bundle = SupplyBundle(food_kg=fq, water_l=wq, medicine_kits=mq)
                req = opt["request"]
                s = opt["supplier"]
                v = opt["vehicle"]
                leg = opt["leg"]

                assignments.append(
                    DeliveryAssignment(
                        id=f"DLV-{cycle:02d}-{deliv_counter:02d}",
                        request_id=req.id,
                        village_id=req.village_id,
                        village_name=req.village_name,
                        supplier_id=s.id,
                        supplier_name=s.name,
                        vehicle_id=v.id,
                        vehicle_name=v.name,
                        supplies=bundle,
                        load_weight_kg=bundle.total_weight_kg(),
                        route_road_ids=leg["road_ids"],
                        route_node_names=leg["node_names"],
                        route_coordinates=leg["coordinates"],
                        total_distance_km=leg["distance_km"],
                        estimated_time_min=opt["total_time_min"],
                        priority_score=req.priority_score,
                        status="PROPOSED",
                    )
                )
                deliv_counter += 1
                fulfilled_by_req[req.id]["food_kg"] += fq
                fulfilled_by_req[req.id]["water_l"] += wq
                fulfilled_by_req[req.id]["medicine_kits"] += mq

    # Compute exact shortages honestly
    shortages: List[ShortageReport] = []
    total_req_units = 0.0
    total_alloc_units = 0.0

    for req in requests:
        alloc = fulfilled_by_req[req.id]
        has_any_route = any(opt["request"].id == req.id for opt in options)
        reason_base = (
            "No passable road corridor from any active supplier"
            if not has_any_route
            else "Constrained by supplier inventory or available fleet payload capacity"
        )

        for field, req_val in [
            ("food_kg", float(req.requested.food_kg)),
            ("water_l", float(req.requested.water_l)),
            ("medicine_kits", float(req.requested.medicine_kits)),
        ]:
            total_req_units += req_val
            alloc_val = float(alloc[field])
            total_alloc_units += min(alloc_val, req_val)
            gap = round(req_val - alloc_val, 1)
            if gap > 0.5:
                shortages.append(
                    ShortageReport(
                        village_id=req.village_id,
                        village_name=req.village_name,
                        resource=field,  # type: ignore[arg-type]
                        requested_qty=req_val,
                        allocated_qty=round(alloc_val, 1),
                        shortage_qty=gap,
                        reason=reason_base,
                    )
                )

    fulfillment_pct = round((total_alloc_units / total_req_units) * 100.0, 1) if total_req_units > 0 else 100.0

    return {
        "assignments": assignments,
        "shortages": shortages,
        "fulfillment_pct": fulfillment_pct,
        "feasible_options_count": len(options),
    }
