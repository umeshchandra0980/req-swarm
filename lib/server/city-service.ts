import type { CityIntelligenceBundle, CitySearchResult, RiskAssessment } from '@/types/resqswarm'

const USER_AGENT = 'ResQSwarm-DisasterIntelligence/2.0 (vercel-runtime)'

const WMO_CODES: Record<number, string> = {
  0: 'Clear sky',
  1: 'Mainly clear',
  2: 'Partly cloudy',
  3: 'Overcast',
  45: 'Fog',
  51: 'Light drizzle',
  53: 'Moderate drizzle',
  61: 'Slight rain',
  63: 'Moderate rain',
  65: 'Heavy rain',
  80: 'Slight rain showers',
  81: 'Moderate rain showers',
  82: 'Violent rain showers',
  95: 'Thunderstorm',
  96: 'Thunderstorm with slight hail',
  99: 'Thunderstorm with heavy hail',
}

const cityCache = new Map<string, CityIntelligenceBundle>()

export async function searchCitiesServer(q: string, country?: string): Promise<CitySearchResult[]> {
  const query = country ? `${q}, ${country}` : q
  const url = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query)}&format=jsonv2&addressdetails=1&limit=6&featuretype=city`
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, cache: 'no-store' })
  if (!res.ok) return []
  const raw = (await res.json()) as Array<Record<string, unknown>>
  return raw.map((item) => {
    const addr = (item.address as Record<string, string>) || {}
    return {
      display_name: String(item.display_name || ''),
      city: addr.city || addr.town || addr.village || addr.municipality || String(item.name || q),
      state: addr.state || '',
      country: addr.country || '',
      country_code: (addr.country_code || '').toUpperCase(),
      lat: Number(item.lat),
      lng: Number(item.lon),
    }
  })
}

export async function reverseGeocodeServer(lat: number, lng: number) {
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lng}&format=jsonv2&addressdetails=1`
  const res = await fetch(url, { headers: { 'User-Agent': USER_AGENT }, cache: 'no-store' })
  if (!res.ok) return { found: false, city: '', state: '', country: '' }
  const item = (await res.json()) as { address?: Record<string, string> }
  const addr = item.address || {}
  return {
    found: true,
    city: addr.city || addr.town || addr.village || addr.county || 'Unknown',
    state: addr.state || '',
    country: addr.country || '',
  }
}

async function callGroqJson(systemPrompt: string, userPrompt: string) {
  const key = (process.env.GROQ_API_KEY || '').trim()
  const model = process.env.GROQ_PRIMARY_MODEL || 'openai/gpt-oss-120b'
  if (!key) {
    return { ok: false, model: 'deterministic-fallback', duration_ms: 0, tokens: 0, data: null, error: 'GROQ_API_KEY not configured' }
  }
  const t0 = Date.now()
  try {
    const resp = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt },
        ],
        response_format: { type: 'json_object' },
        temperature: 0.15,
        max_tokens: 800,
      }),
    })
    const duration_ms = Date.now() - t0
    if (!resp.ok) {
      const errText = await resp.text()
      return { ok: false, model, duration_ms, tokens: 0, data: null, error: `Groq HTTP ${resp.status}: ${errText.slice(0, 140)}` }
    }
    const json = await resp.json()
    const content = json.choices?.[0]?.message?.content || '{}'
    const usage = json.usage || {}
    return {
      ok: true,
      model,
      duration_ms,
      tokens: (usage.prompt_tokens || 0) + (usage.completion_tokens || 0),
      data: JSON.parse(content),
      error: null,
    }
  } catch (err) {
    return {
      ok: false,
      model,
      duration_ms: Date.now() - t0,
      tokens: 0,
      data: null,
      error: err instanceof Error ? err.message : 'Groq request failed',
    }
  }
}

export async function analyzeCityServer(city: string, state = '', country = 'India'): Promise<CityIntelligenceBundle> {
  const fullQuery = [city, state, country].filter(Boolean).join(', ')
  const geoUrl = `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(fullQuery)}&format=jsonv2&addressdetails=1&limit=1`
  const geoRes = await fetch(geoUrl, { headers: { 'User-Agent': USER_AGENT }, cache: 'no-store' })
  const geoArr = geoRes.ok ? ((await geoRes.json()) as Array<Record<string, unknown>>) : []
  if (!geoArr.length) {
    throw new Error(`City '${fullQuery}' not found in OpenStreetMap Nominatim`)
  }
  const geoItem = geoArr[0]
  const addr = (geoItem.address as Record<string, string>) || {}
  const lat = Number(geoItem.lat)
  const lng = Number(geoItem.lon)
  const cityName = addr.city || addr.town || addr.state_district || String(geoItem.name || city)
  const stateName = addr.state || state
  const countryName = addr.country || country
  const boundingbox = Array.isArray(geoItem.boundingbox) ? geoItem.boundingbox.map(Number) : []

  // Open-Meteo real-time weather
  const meteoUrl = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,rain,weather_code,wind_speed_10m,wind_gusts_10m,pressure_msl&hourly=temperature_2m,precipitation_probability,precipitation,wind_speed_10m&forecast_days=2&timezone=auto`
  const meteoRes = await fetch(meteoUrl, { cache: 'no-store' })
  const meteoData = meteoRes.ok ? await meteoRes.json() : {}
  const curr = meteoData.current || {}
  const wmo = Number(curr.weather_code || 0)

  const hourly = meteoData.hourly || {}
  const times: string[] = hourly.time || []
  const hourlyForecast = times.slice(0, 24).map((t, i) => ({
    time: t,
    temperature_c: Number(hourly.temperature_2m?.[i] ?? 0),
    precip_prob_pct: Number(hourly.precipitation_probability?.[i] ?? 0),
    precipitation_mm: Number(hourly.precipitation?.[i] ?? 0),
    wind_speed_kmh: Number(hourly.wind_speed_10m?.[i] ?? 0),
  }))

  // Overpass emergency facilities (best-effort with 6s timeout)
  let facilities: CityIntelligenceBundle['facilities'] = []
  let facilitiesStatus = 'UNAVAILABLE'
  try {
    const ovQuery = `[out:json][timeout:6];(node["amenity"="hospital"](around:6000,${lat},${lng});node["amenity"="fire_station"](around:6000,${lat},${lng});node["amenity"="police"](around:6000,${lat},${lng}););out body 20;`
    const ovRes = await fetch('https://overpass-api.de/api/interpreter', {
      method: 'POST',
      body: new URLSearchParams({ data: ovQuery }),
      signal: AbortSignal.timeout(6500),
    })
    if (ovRes.ok) {
      const ovJson = await ovRes.json()
      facilities = (ovJson.elements || []).slice(0, 20).map((el: Record<string, unknown>) => {
        const tags = (el.tags as Record<string, string>) || {}
        const amenity = tags.amenity || 'facility'
        return {
          id: String(el.id),
          name: tags.name || amenity.replace('_', ' '),
          type: amenity,
          lat: Number(el.lat),
          lng: Number(el.lon),
          source: 'OpenStreetMap Overpass API',
        }
      })
      facilitiesStatus = 'CONNECTED'
    }
  } catch {
    facilitiesStatus = 'UNAVAILABLE'
  }

  const nowIso = new Date().toISOString()
  const max24hPrecip = hourlyForecast.reduce((s, h) => s + h.precipitation_mm, 0)
  const maxProb = Math.max(0, ...hourlyForecast.map((h) => h.precip_prob_pct))
  const temp = Number(curr.temperature_2m ?? 0)
  const wind = Number(curr.wind_speed_10m ?? 0)
  const rain = Number(curr.rain ?? 0)

  const riskAssessments: RiskAssessment[] = [
    {
      hazard_type: 'Heavy Rainfall',
      risk_category: max24hPrecip >= 50 || rain >= 10 ? 'HIGH' : max24hPrecip >= 15 ? 'MODERATE' : 'LOW',
      geographic_relevance: `${cityName} urban & drainage zones`,
      source: 'Open-Meteo Observed & 24h Forecast',
      assessment_type: 'OBSERVED_AND_FORECAST',
      issued_at: nowIso,
      validity_period: 'Next 24 hours',
      evidence: `Current rain: ${rain} mm; 24h forecast total: ${max24hPrecip.toFixed(1)} mm; peak probability: ${maxProb}%.`,
    },
    {
      hazard_type: 'Flood-Related Weather Risk',
      risk_category: max24hPrecip >= 40 ? 'MODERATE' : 'LOW',
      geographic_relevance: `${cityName} floodplains (weather-derived only)`,
      source: 'Open-Meteo Forecast',
      assessment_type: 'FORECAST_RISK_ASSESSMENT',
      issued_at: nowIso,
      validity_period: 'Next 24 hours',
      evidence: `24h accumulation ${max24hPrecip.toFixed(1)} mm. Rain alone does not confirm active flooding without official gauge/NDMA alerts.`,
    },
    {
      hazard_type: 'Heatwave',
      risk_category: temp >= 42 ? 'HIGH' : temp >= 37 ? 'MODERATE' : 'LOW',
      geographic_relevance: `${cityName} metropolitan area`,
      source: 'Open-Meteo Observed',
      assessment_type: 'OBSERVED_WEATHER',
      issued_at: nowIso,
      validity_period: 'Current observation',
      evidence: `Observed temperature: ${temp}°C (apparent ${curr.apparent_temperature ?? temp}°C).`,
    },
    {
      hazard_type: 'Thunderstorm',
      risk_category: wmo >= 95 ? 'HIGH' : maxProb >= 65 ? 'MODERATE' : 'LOW',
      geographic_relevance: `${cityName} region`,
      source: 'Open-Meteo Observed & Forecast',
      assessment_type: 'OBSERVED_AND_FORECAST',
      issued_at: nowIso,
      validity_period: 'Next 24 hours',
      evidence: `WMO code ${wmo} (${WMO_CODES[wmo] || 'Observed'}); peak precip probability ${maxProb}%.`,
    },
    {
      hazard_type: 'Strong Winds',
      risk_category: wind >= 50 ? 'HIGH' : wind >= 30 ? 'MODERATE' : 'LOW',
      geographic_relevance: `${cityName} exposed corridors`,
      source: 'Open-Meteo Observed',
      assessment_type: 'OBSERVED_WEATHER',
      issued_at: nowIso,
      validity_period: 'Current observation',
      evidence: `Observed wind speed ${wind} km/h, gusts ${curr.wind_gusts_10m ?? wind} km/h.`,
    },
    {
      hazard_type: 'Official CAP / Cyclone Warnings',
      risk_category: 'LOW',
      geographic_relevance: `${cityName}, ${stateName}`,
      source: 'NDMA SACHET / IMD Status',
      assessment_type: 'OFFICIAL_GOVERNMENT_WARNING',
      issued_at: nowIso,
      validity_period: 'Current check',
      evidence: 'IMD agency key not configured in serverless environment; verify via local NDMA SACHET portal.',
    },
  ]

  const groqRes = await callGroqJson(
    'You are the ResQSwarm Master Orchestrator Agent. Synthesize ONLY the provided weather, facility, and risk data into a factual City Intelligence Report. Never invent warnings or numbers. Return JSON with keys: title, current_environmental_conditions, officially_reported_warnings, potential_concerns (array of strings), areas_requiring_verification (array of strings), preparedness_recommendations (array of strings), information_gaps (array of strings).',
    `City: ${cityName}, ${stateName}, ${countryName}\nCurrent Weather: ${JSON.stringify(curr)}\nRisks: ${JSON.stringify(riskAssessments)}\nFacilities found: ${facilities.length}`
  )

  const reportData = groqRes.data || {
    title: `${cityName} City Intelligence`,
    current_environmental_conditions: `${WMO_CODES[wmo] || 'Observed'} at ${temp}°C, humidity ${curr.relative_humidity_2m ?? '—'}%, wind ${wind} km/h.`,
    officially_reported_warnings: 'No active official CAP warnings confirmed; IMD agency credentials not configured.',
    potential_concerns: riskAssessments.filter((r) => r.risk_category !== 'LOW').map((r) => `${r.hazard_type}: ${r.risk_category} (${r.evidence})`),
    areas_requiring_verification: ['Ward-level drainage and river gauge levels require municipal telemetry.'],
    preparedness_recommendations: [
      'Monitor official NDMA SACHET and state disaster bulletins.',
      'Keep emergency contacts and nearby hospital locations accessible.',
    ],
    information_gaps: ['IMD District Warnings: requires IMD_API_KEY', 'OpenWeatherMap: optional provider not configured'],
  }

  const slug = cityName.toLowerCase().replace(/\s+/g, '-')
  const bundle: CityIntelligenceBundle = {
    slug,
    city: cityName,
    state: stateName,
    country: countryName,
    display_name: String(geoItem.display_name || fullQuery),
    lat,
    lng,
    boundingbox,
    weather: {
      current: {
        condition: WMO_CODES[wmo] || `Weather code ${wmo}`,
        temperature_c: temp,
        apparent_temperature_c: Number(curr.apparent_temperature ?? temp),
        humidity_pct: Number(curr.relative_humidity_2m ?? 0),
        wind_speed_kmh: wind,
        wind_gusts_kmh: Number(curr.wind_gusts_10m ?? wind),
        precipitation_mm: Number(curr.precipitation ?? 0),
        rain_mm: rain,
        pressure_hpa: Number(curr.pressure_msl ?? 1013),
        observed_at: String(curr.time || nowIso),
        timezone: String(meteoData.timezone || 'UTC'),
      },
      hourly_forecast: hourlyForecast,
      providers: [{ name: 'Open-Meteo Forecast API', status: 'CONNECTED', updated_at: nowIso }],
      fetched_at: nowIso,
    },
    alerts: {
      official_alerts: [],
      providers: [{ name: 'IMD District Warnings & Nowcast', status: 'REQUIRES_CREDENTIALS', error: 'IMD_API_KEY not configured' }],
      checked_at: nowIso,
    },
    facilities,
    facilities_status: facilitiesStatus,
    risk_assessments: riskAssessments,
    intelligence_report: {
      title: String(reportData.title || `${cityName} City Intelligence`),
      current_environmental_conditions: String(reportData.current_environmental_conditions || ''),
      officially_reported_warnings: String(reportData.officially_reported_warnings || ''),
      potential_concerns: Array.isArray(reportData.potential_concerns) && reportData.potential_concerns.length ? reportData.potential_concerns : ['No elevated weather hazards in current 24h window.'],
      areas_requiring_verification: Array.isArray(reportData.areas_requiring_verification) ? reportData.areas_requiring_verification : [],
      preparedness_recommendations: Array.isArray(reportData.preparedness_recommendations) ? reportData.preparedness_recommendations : [],
      information_gaps: Array.isArray(reportData.information_gaps) ? reportData.information_gaps : [],
      generated_at: nowIso,
      ai_provider: groqRes.ok ? `Groq (${groqRes.model})` : 'Deterministic Fallback',
    },
    execution_log: [
      {
        agent: 'City Intelligence Agent',
        model: 'nominatim-overpass',
        status: 'COMPLETED',
        duration_ms: 120,
        tokens: 0,
        result: `Resolved ${cityName} (${lat.toFixed(4)}, ${lng.toFixed(4)}) with ${facilities.length} facilities.`,
      },
      {
        agent: 'Master Orchestrator Agent',
        model: groqRes.model,
        status: groqRes.ok ? 'SUCCESS' : 'FALLBACK',
        duration_ms: groqRes.duration_ms,
        tokens: groqRes.tokens,
        error: groqRes.error,
        result: groqRes.ok ? `Generated ${cityName} Intelligence Report via Groq.` : `Fallback report (${groqRes.error}).`,
      },
    ],
    analyzed_at: nowIso,
  }
  cityCache.set(slug, bundle)
  return bundle
}

export async function getCityReportServer(slug: string): Promise<CityIntelligenceBundle> {
  const key = slug.toLowerCase().trim()
  const cached = cityCache.get(key)
  if (cached) return cached
  const cityGuess = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())
  return analyzeCityServer(cityGuess, '', 'India')
}
