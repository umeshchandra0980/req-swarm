import type { CityIntelligenceBundle, CitySearchResult, DisruptionType, OperationalState } from '@/types/resqswarm'

export const API_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://127.0.0.1:8000'
export const WS_BASE = API_BASE.replace(/^http/, 'ws')

async function apiRequest<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options?.headers || {}),
    },
    cache: 'no-store',
  })
  if (!res.ok) {
    const text = await res.text()
    throw new Error(text || `API error ${res.status}`)
  }
  return res.json()
}

export const resqApi = {
  getState: () => apiRequest<OperationalState>('/api/state'),
  startSimulation: (preset: 'default' | 'cyclone' | 'scarcity' = 'default') =>
    apiRequest<OperationalState>(`/api/simulation/start?preset=${preset}`, { method: 'POST' }),
  advanceTick: (minutes = 15) =>
    apiRequest<OperationalState>(`/api/simulation/tick?minutes=${minutes}`, { method: 'POST' }),
  updateRoadStatus: (roadId: string, status: 'OPEN' | 'RESTRICTED' | 'BLOCKED') =>
    apiRequest<OperationalState>(`/api/roads/${roadId}?status=${status}`, { method: 'PATCH' }),
  introduceDisruption: (disruption_type: DisruptionType, target_id?: string, description?: string) =>
    apiRequest<OperationalState>('/api/simulation/disruption', {
      method: 'POST',
      body: JSON.stringify({ disruption_type, target_id, description }),
    }),
  approvePlan: (operator_name = 'EOC Commander') =>
    apiRequest<OperationalState>('/api/plan/approve', {
      method: 'POST',
      body: JSON.stringify({ operator_name }),
    }),
  rejectPlan: (reason: string, operator_name = 'EOC Commander') =>
    apiRequest<OperationalState>('/api/plan/reject', {
      method: 'POST',
      body: JSON.stringify({ operator_name, reason }),
    }),
  replan: () => apiRequest<OperationalState>('/api/plan/replan', { method: 'POST' }),
  addSupplier: (payload: {
    name: string
    location_name: string
    lat: number
    lng: number
    food_kg: number
    water_l: number
    medicine_kits: number
  }) => apiRequest<OperationalState>('/api/suppliers', { method: 'POST', body: JSON.stringify(payload) }),
  updateSupplier: (id: string, payload: { food_kg?: number; water_l?: number; medicine_kits?: number }) =>
    apiRequest<OperationalState>(`/api/suppliers/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  addVehicle: (payload: {
    name: string
    vehicle_type: string
    capacity_kg: number
    speed_kmh: number
    flood_capable: boolean
    current_location_id: string
  }) => apiRequest<OperationalState>('/api/vehicles', { method: 'POST', body: JSON.stringify(payload) }),
  updateVehicle: (id: string, payload: { capacity_kg?: number; status?: string }) =>
    apiRequest<OperationalState>(`/api/vehicles/${id}`, { method: 'PATCH', body: JSON.stringify(payload) }),
  createRequest: (payload: {
    village_id: string
    urgency: number
    food_kg: number
    water_l: number
    medicine_kits: number
  }) => apiRequest<OperationalState>('/api/requests', { method: 'POST', body: JSON.stringify(payload) }),
  searchCities: (q: string, country?: string) =>
    apiRequest<{ results: CitySearchResult[]; error?: string }>(
      `/api/cities/search?q=${encodeURIComponent(q)}${country ? `&country=${encodeURIComponent(country)}` : ''}`
    ),
  reverseGeocode: (lat: number, lng: number) =>
    apiRequest<{ found: boolean; city: string; state: string; country: string }>(
      `/api/cities/reverse?lat=${lat}&lng=${lng}`
    ),
  analyzeCity: (payload: { city: string; state?: string; country?: string }) =>
    apiRequest<CityIntelligenceBundle>('/api/agents/analyze-city', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),
  getCityReport: (slug: string) =>
    apiRequest<CityIntelligenceBundle>(`/api/cities/${encodeURIComponent(slug)}`),
  getAiHealth: (probe = false) =>
    apiRequest<{
      provider: string
      configured: boolean
      connected: boolean
      primary_model: string
      active_model?: string
      available_models: string[]
      latency_ms: number | null
      error: string | null
    }>(`/api/ai/health?probe=${probe}`),
  getIntegrationsHealth: () =>
    apiRequest<{
      providers: Array<{ name: string; category?: string; status: string; detail?: string; error?: string }>
      checked_at: string
    }>('/api/integrations/health'),
}
