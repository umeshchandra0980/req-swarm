import type {
  DeliveryAssignment,
  DeliveryPlan,
  DisruptionType,
  OperationalState,
  RoadSegment,
  ShortageReport,
} from '@/types/resqswarm'

function nowTime() {
  return new Date().toISOString().slice(11, 19) + ' UTC'
}

function createInitialState(): OperationalState {
  return {
    scenario_id: 'godavari-flood-sim',
    scenario_name: 'Godavari Delta Severe Monsoon Flood (SIMULATED)',
    weather_condition: 'Heavy Monsoon Rain · Wind 48 km/h · Rising Water Levels (+0.3m/6h)',
    simulation_active: false,
    cycle: 0,
    reasoning_mode: process.env.GROQ_API_KEY ? 'GROQ_SERVERLESS' : 'DETERMINISTIC_FALLBACK',
    data_provenance: 'SIMULATED_ENVIRONMENT',
    villages: [
      { id: 'V1', name: 'Narsapur Delta Ward', lat: 16.4342, lng: 81.6967, population_affected: 1450, flood_depth_m: 1.8, status: 'CRITICAL', data_source: 'SIMULATED_SENSOR' },
      { id: 'V2', name: 'Palakol Lowlands', lat: 16.5167, lng: 81.7236, population_affected: 980, flood_depth_m: 1.2, status: 'SEVERE', data_source: 'SIMULATED_SENSOR' },
      { id: 'V3', name: 'Bhimavaram East', lat: 16.5449, lng: 81.5212, population_affected: 1120, flood_depth_m: 1.5, status: 'ISOLATED', data_source: 'SIMULATED_SENSOR' },
    ],
    suppliers: [
      { id: 'S1', name: 'Central Relief Depot', location_name: 'Tadepalligudem', lat: 16.8145, lng: 81.5271, inventory: { food_kg: 950, water_l: 1600, medicine_kits: 150 }, status: 'ACTIVE', data_source: 'SIMULATED_DEPOT' },
      { id: 'S2', name: 'Coastal Pharma Hub', location_name: 'Kakinada', lat: 16.9891, lng: 82.2475, inventory: { food_kg: 200, water_l: 400, medicine_kits: 260 }, status: 'ACTIVE', data_source: 'SIMULATED_DEPOT' },
      { id: 'S3', name: 'Agri-Coop Warehouse', location_name: 'Tanuku', lat: 16.7544, lng: 81.6815, inventory: { food_kg: 650, water_l: 1100, medicine_kits: 50 }, status: 'ACTIVE', data_source: 'SIMULATED_DEPOT' },
      { id: 'S4', name: 'District Emergency Reserve', location_name: 'Eluru', lat: 16.7107, lng: 81.0952, inventory: { food_kg: 400, water_l: 700, medicine_kits: 90 }, status: 'ACTIVE', data_source: 'SIMULATED_DEPOT' },
    ],
    vehicles: [
      { id: 'VEH-01', name: 'Heavy Relief Truck Alpha', vehicle_type: 'HEAVY_TRUCK', capacity_kg: 1400, speed_kmh: 46, flood_capable: false, current_location_id: 'S1', lat: 16.8145, lng: 81.5271, status: 'AVAILABLE', data_source: 'SIMULATED_GPS' },
      { id: 'VEH-02', name: 'Med-Express Van Bravo', vehicle_type: 'MED_VAN', capacity_kg: 500, speed_kmh: 62, flood_capable: false, current_location_id: 'S2', lat: 16.9891, lng: 82.2475, status: 'AVAILABLE', data_source: 'SIMULATED_GPS' },
      { id: 'VEH-03', name: 'Amphibious 4x4 Charlie', vehicle_type: 'AMPHIBIOUS_4X4', capacity_kg: 750, speed_kmh: 34, flood_capable: true, current_location_id: 'S3', lat: 16.7544, lng: 81.6815, status: 'AVAILABLE', data_source: 'SIMULATED_GPS' },
      { id: 'VEH-04', name: 'Utility Cargo Delta', vehicle_type: 'CARGO_TRUCK', capacity_kg: 950, speed_kmh: 50, flood_capable: false, current_location_id: 'S4', lat: 16.7107, lng: 81.0952, status: 'AVAILABLE', data_source: 'SIMULATED_GPS' },
      { id: 'VEH-05', name: 'Rapid Pickup Echo', vehicle_type: 'RAPID_PICKUP', capacity_kg: 420, speed_kmh: 66, flood_capable: false, current_location_id: 'S1', lat: 16.8145, lng: 81.5271, status: 'AVAILABLE', data_source: 'SIMULATED_GPS' },
    ],
    nodes: {
      S1: { name: 'Central Relief Depot (Tadepalligudem)', lat: 16.8145, lng: 81.5271 },
      S2: { name: 'Coastal Pharma Hub (Kakinada)', lat: 16.9891, lng: 82.2475 },
      S3: { name: 'Agri-Coop Warehouse (Tanuku)', lat: 16.7544, lng: 81.6815 },
      S4: { name: 'District Emergency Reserve (Eluru)', lat: 16.7107, lng: 81.0952 },
      V1: { name: 'Narsapur Delta Ward', lat: 16.4342, lng: 81.6967 },
      V2: { name: 'Palakol Lowlands', lat: 16.5167, lng: 81.7236 },
      V3: { name: 'Bhimavaram East', lat: 16.5449, lng: 81.5212 },
      J1: { name: 'Attili Junction', lat: 16.695, lng: 81.602 },
      J2: { name: 'Maruteru Bridgehead', lat: 16.618, lng: 81.738 },
      J3: { name: 'Undi Canal Crossing', lat: 16.588, lng: 81.462 },
      J4: { name: 'Amalapuram Corridor', lat: 16.578, lng: 82.006 },
    },
    roads: [
      { id: 'R-1', name: 'NH-216A Tadepalligudem-Tanuku', from_id: 'S1', to_id: 'S3', distance_km: 18, base_time_min: 22, flood_risk: 'LOW', status: 'OPEN', coordinates: [[16.8145, 81.5271], [16.785, 81.605], [16.7544, 81.6815]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-2', name: 'Tadepalligudem-Attili Arterial', from_id: 'S1', to_id: 'J1', distance_km: 16.5, base_time_min: 20, flood_risk: 'LOW', status: 'OPEN', coordinates: [[16.8145, 81.5271], [16.752, 81.564], [16.695, 81.602]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-3', name: 'Tanuku-Maruteru Highway', from_id: 'S3', to_id: 'J2', distance_km: 17, base_time_min: 21, flood_risk: 'MEDIUM', status: 'OPEN', coordinates: [[16.7544, 81.6815], [16.686, 81.71], [16.618, 81.738]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-BRIDGE-1', name: 'Maruteru-Palakol Causeway Bridge', from_id: 'J2', to_id: 'V2', distance_km: 11.5, base_time_min: 15, flood_risk: 'HIGH', status: 'OPEN', coordinates: [[16.618, 81.738], [16.567, 81.731], [16.5167, 81.7236]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-4', name: 'Palakol-Narsapur Delta Road', from_id: 'V2', to_id: 'V1', distance_km: 10.2, base_time_min: 16, flood_risk: 'HIGH', status: 'OPEN', coordinates: [[16.5167, 81.7236], [16.475, 81.71], [16.4342, 81.6967]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-5', name: 'Attili-Bhimavaram Trunk', from_id: 'J1', to_id: 'V3', distance_km: 19, base_time_min: 24, flood_risk: 'MEDIUM', status: 'OPEN', coordinates: [[16.695, 81.602], [16.62, 81.561], [16.5449, 81.5212]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-6', name: 'Bhimavaram-Palakol Link', from_id: 'V3', to_id: 'V2', distance_km: 22.5, base_time_min: 28, flood_risk: 'MEDIUM', status: 'OPEN', coordinates: [[16.5449, 81.5212], [16.53, 81.622], [16.5167, 81.7236]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-7', name: 'Eluru-Undi Western Bypass', from_id: 'S4', to_id: 'J3', distance_km: 42, base_time_min: 48, flood_risk: 'LOW', status: 'OPEN', coordinates: [[16.7107, 81.0952], [16.648, 81.28], [16.588, 81.462]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-8', name: 'Undi-Bhimavaram Canal Road', from_id: 'J3', to_id: 'V3', distance_km: 8.5, base_time_min: 12, flood_risk: 'MEDIUM', status: 'OPEN', coordinates: [[16.588, 81.462], [16.566, 81.491], [16.5449, 81.5212]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-9', name: 'Bhimavaram-Narsapur Flood Embankment', from_id: 'V3', to_id: 'V1', distance_km: 24, base_time_min: 36, flood_risk: 'HIGH', status: 'RESTRICTED', closure_reason: 'Partial waterlogging (0.4m) — flood-capable vehicles preferred', coordinates: [[16.5449, 81.5212], [16.489, 81.609], [16.4342, 81.6967]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-10', name: 'Kakinada-Amalapuram Coastal Highway', from_id: 'S2', to_id: 'J4', distance_km: 54, base_time_min: 62, flood_risk: 'LOW', status: 'OPEN', coordinates: [[16.9891, 82.2475], [16.783, 82.126], [16.578, 82.006]], data_source: 'SIMULATED_TRAFFIC' },
      { id: 'R-11', name: 'Amalapuram-Palakol Ferry/Bridge Link', from_id: 'J4', to_id: 'V2', distance_km: 32, base_time_min: 42, flood_risk: 'MEDIUM', status: 'OPEN', coordinates: [[16.578, 82.006], [16.547, 81.865], [16.5167, 81.7236]], data_source: 'SIMULATED_TRAFFIC' },
    ],
    requests: [
      { id: 'REQ-01', village_id: 'V1', village_name: 'Narsapur Delta Ward', urgency: 0.96, population_affected: 1450, requested: { food_kg: 550, water_l: 1100, medicine_kits: 110 }, priority_score: 0, priority_rank: 0, priority_reason: '', status: 'PENDING' },
      { id: 'REQ-02', village_id: 'V2', village_name: 'Palakol Lowlands', urgency: 0.92, population_affected: 980, requested: { food_kg: 350, water_l: 650, medicine_kits: 210 }, priority_score: 0, priority_rank: 0, priority_reason: '', status: 'PENDING' },
      { id: 'REQ-03', village_id: 'V3', village_name: 'Bhimavaram East', urgency: 0.84, population_affected: 1120, requested: { food_kg: 600, water_l: 900, medicine_kits: 80 }, priority_score: 0, priority_rank: 0, priority_reason: '', status: 'PENDING' },
    ],
    agents: [
      { agent_id: 'emergency_intelligence', name: 'Emergency Intelligence', role: 'Hazard & Severity Analysis', status: 'IDLE', latest_decision: 'Awaiting activation', pending_tasks: 0, completed_tasks: 0, last_updated: '' },
      { agent_id: 'supply_intelligence', name: 'Supply Intelligence', role: 'Inventory & Shortage Audit', status: 'IDLE', latest_decision: 'Awaiting activation', pending_tasks: 0, completed_tasks: 0, last_updated: '' },
      { agent_id: 'demand_prioritisation', name: 'Demand Prioritisation', role: 'Equity & Urgency Scoring', status: 'IDLE', latest_decision: 'Awaiting activation', pending_tasks: 0, completed_tasks: 0, last_updated: '' },
      { agent_id: 'route_intelligence', name: 'Route Intelligence', role: 'Graph & Flood Corridor Routing', status: 'IDLE', latest_decision: 'Awaiting activation', pending_tasks: 0, completed_tasks: 0, last_updated: '' },
      { agent_id: 'fleet_coordination', name: 'Fleet Coordination', role: 'Vehicle Capacity & Dispatch', status: 'IDLE', latest_decision: 'Awaiting activation', pending_tasks: 0, completed_tasks: 0, last_updated: '' },
      { agent_id: 'orchestrator', name: 'Orchestrator Brain', role: 'Conflict Resolution & HITL Gate', status: 'IDLE', latest_decision: 'Awaiting activation', pending_tasks: 0, completed_tasks: 0, last_updated: '' },
    ],
    messages: [],
    decision_logs: [],
    current_plan: null,
    disruption_history: [],
  }
}

const g = globalThis as unknown as { __resqStore?: OperationalState }
function getStore(): OperationalState {
  if (!g.__resqStore) g.__resqStore = createInitialState()
  return g.__resqStore
}

function shortestRoute(
  startId: string,
  endId: string,
  roads: RoadSegment[],
  nodes: OperationalState['nodes'],
  floodCapable: boolean
) {
  if (startId === endId) {
    const n = nodes[startId]
    return { roadIds: [] as string[], nodeNames: [n?.name || startId], coordinates: [[n?.lat || 0, n?.lng || 0]] as [number, number][], distanceKm: 0, timeMin: 0 }
  }
  const adj = new Map<string, Array<{ to: string; road: RoadSegment; w: number }>>()
  for (const r of roads) {
    if (r.status === 'BLOCKED') continue
    if (r.status === 'RESTRICTED' && !floodCapable) continue
    const w = r.base_time_min * (r.status === 'RESTRICTED' ? 1.25 : 1)
    if (!adj.has(r.from_id)) adj.set(r.from_id, [])
    if (!adj.has(r.to_id)) adj.set(r.to_id, [])
    adj.get(r.from_id)!.push({ to: r.to_id, road: r, w })
    adj.get(r.to_id)!.push({ to: r.from_id, road: r, w })
  }
  const dist = new Map<string, number>([[startId, 0]])
  const prev = new Map<string, { from: string; road: RoadSegment }>()
  const unvisited = new Set<string>(Object.keys(nodes))

  while (unvisited.size > 0) {
    let u: string | null = null
    let best = Infinity
    for (const id of unvisited) {
      const d = dist.get(id) ?? Infinity
      if (d < best) {
        best = d
        u = id
      }
    }
    if (!u || best === Infinity || u === endId) break
    unvisited.delete(u)
    for (const edge of adj.get(u) || []) {
      const nd = best + edge.w
      if (nd < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, nd)
        prev.set(edge.to, { from: u, road: edge.road })
      }
    }
  }

  if (!dist.has(endId)) return null
  const pathRoads: RoadSegment[] = []
  const pathNodes: string[] = [endId]
  let cur = endId
  while (cur !== startId) {
    const p = prev.get(cur)
    if (!p) break
    pathRoads.unshift(p.road)
    pathNodes.unshift(p.from)
    cur = p.from
  }
  const coords: [number, number][] = []
  let totalDist = 0
  pathRoads.forEach((rd, idx) => {
    totalDist += rd.distance_km
    const seg = rd.from_id === pathNodes[idx] ? rd.coordinates : [...rd.coordinates].reverse()
    coords.push(...(coords.length ? seg.slice(1) : seg))
  })
  return {
    roadIds: pathRoads.map((r) => r.id),
    nodeNames: pathNodes.map((id) => nodes[id]?.name || id),
    coordinates: coords,
    distanceKm: Number(totalDist.toFixed(1)),
    timeMin: Number((dist.get(endId) || 0).toFixed(1)),
  }
}

function runPlanningCycle(store: OperationalState, triggerEvent: string): OperationalState {
  store.cycle += 1
  store.simulation_active = true
  const ts = nowTime()
  const prevPlan = store.current_plan

  // Score requests deterministically
  const maxPop = Math.max(1, ...store.requests.map((r) => r.population_affected))
  store.requests.forEach((req) => {
    const std = store.suppliers.some((s) => shortestRoute(s.id, req.village_id, store.roads, store.nodes, false))
    const amp = store.suppliers.some((s) => shortestRoute(s.id, req.village_id, store.roads, store.nodes, true))
    const feas = std ? 1 : amp ? 0.85 : 0.35
    req.priority_score = Number(((0.55 * req.urgency + 0.3 * (req.population_affected / maxPop) + 0.15 * feas) * 100).toFixed(1))
    req.priority_reason = `Urgency ${req.urgency.toFixed(2)} (55%), ${req.population_affected.toLocaleString()} affected (30%), corridor ${std ? 'open' : amp ? 'amphibious-only' : 'blocked'} (15%).`
  })
  store.requests.sort((a, b) => b.priority_score - a.priority_score)
  store.requests.forEach((r, i) => (r.priority_rank = i + 1))

  // Deterministic greedy capacity-constrained assignment
  const remInv = new Map(store.suppliers.map((s) => [s.id, { ...s.inventory }]))
  const usedVeh = new Set<string>()
  const assignments: DeliveryAssignment[] = []
  const shortages: ShortageReport[] = []
  let reqTotalUnits = 0
  let allocTotalUnits = 0
  let dlvIdx = 1

  for (const req of store.requests) {
    let needF = req.requested.food_kg
    let needW = req.requested.water_l
    let needM = req.requested.medicine_kits
    reqTotalUnits += needF + needW + needM

    const candidates = store.vehicles
      .filter((v) => v.status !== 'UNAVAILABLE' && !usedVeh.has(v.id))
      .flatMap((v) =>
        store.suppliers.map((s) => {
          const leg = shortestRoute(s.id, req.village_id, store.roads, store.nodes, v.flood_capable)
          const inv = remInv.get(s.id)!
          const stockScore = inv.food_kg + inv.water_l + inv.medicine_kits * 5
          return leg && stockScore > 0 ? { v, s, leg } : null
        })
      )
      .filter((x): x is NonNullable<typeof x> => x !== null)
      .sort((a, b) => a.leg.timeMin - b.leg.timeMin)

    for (const cand of candidates) {
      if (needF <= 0 && needW <= 0 && needM <= 0) break
      if (usedVeh.has(cand.v.id)) continue
      const inv = remInv.get(cand.s.id)!
      let cap = cand.v.capacity_kg

      const allocM = Math.min(needM, inv.medicine_kits, Math.floor(cap / 0.5))
      cap -= allocM * 0.5
      const allocW = Math.min(needW, inv.water_l, Math.floor(cap))
      cap -= allocW
      const allocF = Math.min(needF, inv.food_kg, Math.floor(cap))

      if (allocF + allocW + allocM <= 0) continue

      inv.food_kg -= allocF
      inv.water_l -= allocW
      inv.medicine_kits -= allocM
      needF -= allocF
      needW -= allocW
      needM -= allocM
      allocTotalUnits += allocF + allocW + allocM
      usedVeh.add(cand.v.id)

      assignments.push({
        id: `DLV-${String(store.cycle).padStart(2, '0')}-${String(dlvIdx++).padStart(2, '0')}`,
        request_id: req.id,
        village_id: req.village_id,
        village_name: req.village_name,
        supplier_id: cand.s.id,
        supplier_name: cand.s.name,
        vehicle_id: cand.v.id,
        vehicle_name: cand.v.name,
        supplies: { food_kg: allocF, water_l: allocW, medicine_kits: allocM },
        load_weight_kg: Number((allocF + allocW + allocM * 0.5).toFixed(1)),
        route_road_ids: cand.leg.roadIds,
        route_node_names: cand.leg.nodeNames,
        route_coordinates: cand.leg.coordinates,
        total_distance_km: cand.leg.distanceKm,
        estimated_time_min: cand.leg.timeMin,
        priority_score: req.priority_score,
        progress_pct: 0,
        status: 'PROPOSED',
      })
    }

    if (needF > 0.5) shortages.push({ village_id: req.village_id, village_name: req.village_name, resource: 'food_kg', requested_qty: req.requested.food_kg, allocated_qty: req.requested.food_kg - needF, shortage_qty: needF, reason: 'Constrained by depot stock, fleet capacity, or blocked roads' })
    if (needW > 0.5) shortages.push({ village_id: req.village_id, village_name: req.village_name, resource: 'water_l', requested_qty: req.requested.water_l, allocated_qty: req.requested.water_l - needW, shortage_qty: needW, reason: 'Constrained by depot stock, fleet capacity, or blocked roads' })
    if (needM > 0) shortages.push({ village_id: req.village_id, village_name: req.village_name, resource: 'medicine_kits', requested_qty: req.requested.medicine_kits, allocated_qty: req.requested.medicine_kits - needM, shortage_qty: needM, reason: 'Constrained by depot stock, fleet capacity, or blocked roads' })
    req.status = needF + needW + needM <= 0 ? 'PLANNED' : assignments.some((a) => a.request_id === req.id) ? 'PARTIAL' : 'UNFULFILLED'
  }

  store.vehicles.forEach((v) => {
    if (v.status !== 'UNAVAILABLE') v.status = usedVeh.has(v.id) ? 'ASSIGNED' : 'AVAILABLE'
  })

  const pct = reqTotalUnits > 0 ? Number(((allocTotalUnits / reqTotalUnits) * 100).toFixed(1)) : 100
  let diff = null
  if (prevPlan) {
    const changes: string[] = []
    const rerouted: string[] = []
    const reassigned: string[] = []
    for (const a of assignments) {
      const pa = prevPlan.assignments.find((x) => x.request_id === a.request_id)
      if (!pa) changes.push(`Added dispatch ${a.id} (${a.vehicle_name}) to ${a.village_name}.`)
      else {
        if (pa.route_road_ids.join(',') !== a.route_road_ids.join(',')) {
          rerouted.push(a.village_name)
          changes.push(`${a.village_name}: Route rerouted from [${pa.route_road_ids.join(' → ')}] to [${a.route_road_ids.join(' → ')}] (${a.total_distance_km} km).`)
        }
        if (pa.vehicle_id !== a.vehicle_id) {
          reassigned.push(a.vehicle_id)
          changes.push(`${a.village_name}: Reassigned from ${pa.vehicle_name} to ${a.vehicle_name}.`)
        }
      }
    }
    diff = {
      trigger_event: triggerEvent,
      summary: `Autonomous re-plan completed: ${rerouted.length} route(s) updated, ${reassigned.length} vehicle reassignment(s).`,
      changes: changes.length ? changes : ['Existing assignments remain optimal under current constraints.'],
      rerouted_deliveries: rerouted,
      reassigned_vehicles: reassigned,
      new_shortages: shortages.map((s) => `${s.village_name}: -${s.shortage_qty} ${s.resource}`),
    }
  }

  const plan: DeliveryPlan = {
    id: `PLAN-${String(store.cycle).padStart(3, '0')}`,
    cycle: store.cycle,
    created_at: ts,
    approval_status: 'AWAITING_APPROVAL',
    assignments,
    shortages,
    total_demand_fulfillment_pct: pct,
    explanation: `Cycle #${store.cycle} coordinated ${assignments.length} dispatch(es) with ${pct}% demand coverage (${shortages.length} shortage flag(s)).`,
    diff_from_previous: diff,
  }
  store.current_plan = plan

  store.agents.forEach((ag) => {
    ag.status = 'COMPLETED'
    ag.completed_tasks += 1
    ag.last_updated = ts
    ag.latest_decision = `${plan.id}: ${triggerEvent}`
  })

  store.messages.push({
    id: `MSG-${Date.now()}`,
    timestamp: ts,
    from_agent: 'Orchestrator',
    to_agent: 'Human Commander',
    message_type: 'APPROVAL',
    summary: `${plan.id} ready (${assignments.length} dispatches, ${pct}% coverage). Awaiting approval.`,
    payload: { plan_id: plan.id },
  })
  store.decision_logs.push({
    id: `DEC-${store.cycle}-${Date.now()}`,
    timestamp: ts,
    cycle: store.cycle,
    agent: 'Orchestrator Brain',
    decision: `Generated ${plan.id}`,
    rationale: plan.explanation,
    evidence: assignments.map((a) => `${a.id}: ${a.supplier_name} -> ${a.village_name}`),
  })

  return store
}

export const opsEngine = {
  getState: () => getStore(),
  startSimulation: (preset = 'default') => {
    g.__resqStore = createInitialState()
    const st = getStore()
    let trig = 'INITIAL_DISASTER_ACTIVATION: Godavari Delta Severe Flood'
    if (preset === 'cyclone') {
      st.scenario_name = 'Cyclone Flash-Flood & Medical Surge (SIMULATED)'
      st.roads.forEach((r) => {
        if (r.flood_risk === 'HIGH' && r.status === 'OPEN') {
          r.status = 'RESTRICTED'
          r.closure_reason = 'Cyclone surge — flood-capable vehicles only'
        }
      })
      st.requests.forEach((r) => (r.requested.medicine_kits = Math.round(r.requested.medicine_kits * 1.4)))
      trig = 'CYCLONE_MEDICAL_SURGE: High-risk corridors restricted'
    } else if (preset === 'scarcity') {
      st.scenario_name = 'Resource Scarcity & Triage Stress Test (SIMULATED)'
      st.suppliers.forEach((s) => {
        s.inventory.food_kg = Math.round(s.inventory.food_kg * 0.55)
        s.inventory.water_l = Math.round(s.inventory.water_l * 0.55)
        s.inventory.medicine_kits = Math.round(s.inventory.medicine_kits * 0.55)
        s.status = 'LOW_STOCK'
      })
      trig = 'SCARCITY_STRESS_TEST: Regional depot stocks at 55%'
    }
    return runPlanningCycle(st, trig)
  },
  introduceDisruption: (type: DisruptionType, targetId?: string) => {
    const st = getStore()
    if (!st.simulation_active) runPlanningCycle(st, 'INITIAL_DISASTER_ACTIVATION')
    let desc = ''
    if (type === 'ROAD_BLOCKED') {
      const r = st.roads.find((x) => x.id === (targetId || 'R-BRIDGE-1')) || st.roads.find((x) => x.status === 'OPEN')
      if (r) {
        r.status = 'BLOCKED'
        r.closure_reason = 'Flash flood submergence — bridge deck unsafe'
        desc = `ROAD_BLOCKED: ${r.id} (${r.name}) impassable`
      }
    } else if (type === 'WEATHER_SURGE') {
      st.roads.forEach((r) => {
        if (r.flood_risk === 'HIGH' && r.status === 'OPEN') r.status = 'RESTRICTED'
      })
      desc = 'WEATHER_SURGE: High-risk corridors restricted'
    } else if (type === 'VEHICLE_BREAKDOWN') {
      const v = st.vehicles.find((x) => x.status === 'ASSIGNED') || st.vehicles.find((x) => x.status === 'AVAILABLE')
      if (v) {
        v.status = 'UNAVAILABLE'
        desc = `VEHICLE_BREAKDOWN: ${v.id} disabled`
      }
    } else if (type === 'SUPPLY_DEPLETION') {
      const s = st.suppliers[0]
      s.inventory.food_kg = Math.round(s.inventory.food_kg * 0.35)
      s.inventory.water_l = Math.round(s.inventory.water_l * 0.35)
      s.status = 'LOW_STOCK'
      desc = `SUPPLY_DEPLETION: ${s.name} stock reduced`
    }
    return runPlanningCycle(st, desc || type)
  },
  approvePlan: () => {
    const st = getStore()
    if (st.current_plan) {
      st.current_plan.approval_status = 'APPROVED'
      st.current_plan.assignments.forEach((a) => (a.status = 'IN_TRANSIT'))
      st.vehicles.forEach((v) => {
        if (v.status === 'ASSIGNED') v.status = 'IN_TRANSIT'
      })
    }
    return st
  },
  rejectPlan: (reason: string) => {
    const st = getStore()
    if (st.current_plan) {
      st.current_plan.approval_status = 'REJECTED'
      st.current_plan.rejection_reason = reason
    }
    return st
  },
  replan: () => runPlanningCycle(getStore(), 'MANUAL_REPLAN_REQUESTED'),
  advanceTick: (minutes = 15) => {
    const st = getStore()
    if (st.current_plan?.approval_status === 'APPROVED') {
      for (const a of st.current_plan.assignments) {
        if (a.status !== 'IN_TRANSIT') continue
        a.progress_pct = Math.min(100, Number(((a.progress_pct || 0) + (minutes / Math.max(a.estimated_time_min, 1)) * 100).toFixed(1)))
        const veh = st.vehicles.find((v) => v.id === a.vehicle_id)
        if (veh && a.route_coordinates.length >= 2) {
          const idxF = (a.progress_pct / 100) * (a.route_coordinates.length - 1)
          const i0 = Math.min(Math.floor(idxF), a.route_coordinates.length - 1)
          const i1 = Math.min(i0 + 1, a.route_coordinates.length - 1)
          const frac = idxF - i0
          veh.lat = Number((a.route_coordinates[i0][0] + (a.route_coordinates[i1][0] - a.route_coordinates[i0][0]) * frac).toFixed(5))
          veh.lng = Number((a.route_coordinates[i0][1] + (a.route_coordinates[i1][1] - a.route_coordinates[i0][1]) * frac).toFixed(5))
        }
        if (a.progress_pct >= 100) {
          a.status = 'DELIVERED'
          if (veh) {
            veh.status = 'AVAILABLE'
            veh.current_location_id = a.village_id
          }
          const vil = st.villages.find((v) => v.id === a.village_id)
          if (vil) vil.status = 'STABILIZED'
        }
      }
    }
    return st
  },
  updateRoad: (roadId: string, status: 'OPEN' | 'RESTRICTED' | 'BLOCKED') => {
    const st = getStore()
    const rd = st.roads.find((r) => r.id === roadId)
    if (rd) rd.status = status
    return st.simulation_active ? runPlanningCycle(st, `CORRIDOR_OVERRIDE: ${roadId} -> ${status}`) : st
  },
}
