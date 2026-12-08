export interface SupplyBundle {
  food_kg: number
  water_l: number
  medicine_kits: number
}

export interface Village {
  id: string
  name: string
  lat: number
  lng: number
  population_affected: number
  flood_depth_m: number
  status: 'CRITICAL' | 'SEVERE' | 'ISOLATED' | 'STABILIZED'
  data_source: string
}

export interface Supplier {
  id: string
  name: string
  location_name: string
  lat: number
  lng: number
  inventory: SupplyBundle
  status: 'ACTIVE' | 'LOW_STOCK' | 'DEPLETED'
  data_source: string
}

export interface Vehicle {
  id: string
  name: string
  vehicle_type: 'HEAVY_TRUCK' | 'MED_VAN' | 'AMPHIBIOUS_4X4' | 'CARGO_TRUCK' | 'RAPID_PICKUP'
  capacity_kg: number
  speed_kmh: number
  flood_capable: boolean
  current_location_id: string
  lat: number
  lng: number
  status: 'AVAILABLE' | 'ASSIGNED' | 'IN_TRANSIT' | 'UNAVAILABLE'
  data_source: string
}

export interface RoadSegment {
  id: string
  name: string
  from_id: string
  to_id: string
  distance_km: number
  base_time_min: number
  flood_risk: 'LOW' | 'MEDIUM' | 'HIGH'
  status: 'OPEN' | 'RESTRICTED' | 'BLOCKED'
  coordinates: [number, number][]
  closure_reason?: string | null
  data_source: string
}

export interface EmergencyRequest {
  id: string
  village_id: string
  village_name: string
  urgency: number
  population_affected: number
  requested: SupplyBundle
  priority_score: number
  priority_rank: number
  priority_reason: string
  status: 'PENDING' | 'PLANNED' | 'PARTIAL' | 'UNFULFILLED' | 'DISPATCHED'
}

export interface DeliveryAssignment {
  id: string
  request_id: string
  village_id: string
  village_name: string
  supplier_id: string
  supplier_name: string
  vehicle_id: string
  vehicle_name: string
  supplies: SupplyBundle
  load_weight_kg: number
  route_road_ids: string[]
  route_node_names: string[]
  route_coordinates: [number, number][]
  total_distance_km: number
  estimated_time_min: number
  priority_score: number
  progress_pct?: number
  status: 'PROPOSED' | 'APPROVED' | 'IN_TRANSIT' | 'DELIVERED' | 'RE_ROUTED' | 'CANCELLED'
}

export interface ShortageReport {
  village_id: string
  village_name: string
  resource: 'food_kg' | 'water_l' | 'medicine_kits'
  requested_qty: number
  allocated_qty: number
  shortage_qty: number
  reason: string
}

export interface AgentStatus {
  agent_id: string
  name: string
  role: string
  status: 'IDLE' | 'RUNNING' | 'COMPLETED' | 'WARNING' | 'ERROR'
  latest_decision: string
  pending_tasks: number
  completed_tasks: number
  last_updated: string
}

export interface AgentMessage {
  id: string
  timestamp: string
  from_agent: string
  to_agent: string
  message_type: 'INTELLIGENCE' | 'REQUEST' | 'ALERT' | 'CONFLICT' | 'PLAN' | 'APPROVAL'
  summary: string
  payload: Record<string, unknown>
}

export interface DecisionLogEntry {
  id: string
  timestamp: string
  cycle: number
  agent: string
  decision: string
  rationale: string
  evidence: string[]
}

export interface PlanDiff {
  trigger_event: string
  summary: string
  changes: string[]
  rerouted_deliveries: string[]
  reassigned_vehicles: string[]
  new_shortages: string[]
}

export interface DeliveryPlan {
  id: string
  cycle: number
  created_at: string
  approval_status: 'NONE' | 'AWAITING_APPROVAL' | 'APPROVED' | 'REJECTED'
  approved_by?: string | null
  approved_at?: string | null
  rejection_reason?: string | null
  assignments: DeliveryAssignment[]
  shortages: ShortageReport[]
  total_demand_fulfillment_pct: number
  explanation: string
  diff_from_previous?: PlanDiff | null
}

export interface DisruptionHistoryItem {
  timestamp: string
  type: string
  description: string
}

export interface OperationalState {
  scenario_id: string
  scenario_name: string
  weather_condition: string
  simulation_active: boolean
  cycle: number
  reasoning_mode: string
  data_provenance: string
  villages: Village[]
  suppliers: Supplier[]
  vehicles: Vehicle[]
  nodes: Record<string, { name: string; lat: number; lng: number }>
  roads: RoadSegment[]
  requests: EmergencyRequest[]
  agents: AgentStatus[]
  messages: AgentMessage[]
  decision_logs: DecisionLogEntry[]
  current_plan: DeliveryPlan | null
  disruption_history: DisruptionHistoryItem[]
}

export type DisruptionType = 'ROAD_BLOCKED' | 'WEATHER_SURGE' | 'VEHICLE_BREAKDOWN' | 'SUPPLY_DEPLETION'

export interface HeroCityPin {
  id: string
  name: string
  state: string
  lat: number
  lng: number
  tag: string
  color: string
}

export interface CitySearchResult {
  display_name: string
  city: string
  state: string
  country: string
  country_code: string
  lat: number
  lng: number
}

export interface RiskAssessment {
  hazard_type: string
  risk_category: 'LOW' | 'MODERATE' | 'HIGH'
  geographic_relevance: string
  source: string
  assessment_type: string
  issued_at: string
  validity_period: string
  evidence: string
  ai_note?: string
}

export interface AgentExecutionTrace {
  agent: string
  model: string
  status: string
  duration_ms: number
  tokens: number
  error?: string | null
  result: string
}

export interface CityIntelligenceBundle {
  slug: string
  city: string
  state: string
  country: string
  display_name: string
  lat: number
  lng: number
  boundingbox: number[]
  weather: {
    current: {
      condition: string
      temperature_c: number
      apparent_temperature_c: number
      humidity_pct: number
      wind_speed_kmh: number
      wind_gusts_kmh: number
      precipitation_mm: number
      rain_mm: number
      pressure_hpa: number
      observed_at: string
      timezone: string
    }
    hourly_forecast: Array<{
      time: string
      temperature_c: number
      precip_prob_pct: number
      precipitation_mm: number
      wind_speed_kmh: number
    }>
    providers: Array<{ name: string; status: string; updated_at?: string; error?: string }>
    fetched_at: string
  }
  alerts: {
    official_alerts: Array<{
      title: string
      description: string
      source: string
      issued_at: string
      link: string
      severity: string
    }>
    providers: Array<{ name: string; status: string; error?: string }>
    checked_at: string
  }
  facilities: Array<{
    id: string
    name: string
    type: string
    lat: number
    lng: number
    source: string
  }>
  facilities_status?: string
  risk_assessments: RiskAssessment[]
  intelligence_report: {
    title: string
    current_environmental_conditions: string
    officially_reported_warnings: string
    potential_concerns: string[]
    areas_requiring_verification: string[]
    preparedness_recommendations: string[]
    information_gaps: string[]
    generated_at: string
    ai_provider: string
  }
  execution_log: AgentExecutionTrace[]
  analyzed_at: string
}
