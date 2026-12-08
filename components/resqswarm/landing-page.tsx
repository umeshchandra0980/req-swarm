'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { useRouter } from 'next/navigation'
import { AnimatePresence, motion } from 'framer-motion'
import { API_BASE, resqApi } from '@/lib/resqswarm-api'
import type { HeroCityPin, OperationalState } from '@/types/resqswarm'

const HERO_CITIES: HeroCityPin[] = [
  { id: 'HYD', name: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867, tag: 'Live City Intel', color: '#1E40AF' },
  { id: 'VJA', name: 'Godavari Delta', state: 'Andhra Pradesh', lat: 16.5449, lng: 81.65, tag: 'Flood Sim Hub', color: '#D97706' },
  { id: 'MAA', name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707, tag: 'Coastal Watch', color: '#047857' },
  { id: 'BOM', name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777, tag: 'Monsoon Monitor', color: '#1E40AF' },
  { id: 'VTZ', name: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.6868, lng: 83.2185, tag: 'Cyclone Corridor', color: '#DC2626' },
]
import {
  Activity,
  ArrowRight,
  CloudRain,
  Compass,
  Cpu,
  Droplets,
  GitCompareArrows,
  Loader2,
  MapPin,
  Network,
  Play,
  Radio,
  Search,
  Thermometer,
  Wind,
  Zap,
} from 'lucide-react'

const HeroLiveMap = dynamic(() => import('./hero-live-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[320px] items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-xs text-slate-500">
      Loading Live Geospatial Map...
    </div>
  ),
})

const AGENT_DETAILS = [
  {
    name: 'City Intelligence Agent',
    role: 'Geocoding, boundaries & emergency facilities',
    tools: ['OSM Nominatim API', 'Overpass API (Hospitals, Fire, Police)'],
    engine: 'Deterministic Geospatial Resolver',
    sample: 'Resolved Hyderabad (17.3606, 78.4741) with nearby emergency facilities and administrative bounding box.',
  },
  {
    name: 'Weather Analysis Agent',
    role: 'Observed telemetry & 24h forecast trends',
    tools: ['Open-Meteo Live API', 'OpenWeatherMap Cross-Check'],
    engine: 'Groq (openai/gpt-oss-120b) + Schema Guard',
    sample: 'Observed 29.8°C, 45% humidity, 11.2 km/h wind. Zero precipitation anomalies in 12h window.',
  },
  {
    name: 'Disaster Risk Agent',
    role: 'Evidence-backed hazard scoring without hallucination',
    tools: ['WMO Threshold Matrix', 'NDMA SACHET CAP Feed'],
    engine: 'Groq (openai/gpt-oss-120b) + Deterministic Guardrails',
    sample: 'Rain alone does not confirm active flooding; classifies Flood Risk as LOW without gauge confirmation.',
  },
  {
    name: 'Emergency Priority Agent',
    role: 'Transparent urgency & population triage',
    tools: ['Weighted Urgency Formula (55% / 30% / 15%)'],
    engine: 'Deterministic Scoring Engine',
    sample: 'Ranked Narsapur Delta Ward #1 (93.1 pts) due to 0.96 urgency and 1,450 affected residents.',
  },
  {
    name: 'Supply Intelligence Agent',
    role: 'Depot stock audits & honest shortage flags',
    tools: ['Depot Inventory DB', 'Replenishment Threshold Monitor'],
    engine: 'Deterministic Stock & Deficit Auditor',
    sample: 'Audited 4 depots: 2,200 kg food, 3,800 L water, 550 med kits. Flags exact deficits without inventing stock.',
  },
  {
    name: 'Route Intelligence Agent',
    role: 'Dijkstra graph routing & flood-closure avoidance',
    tools: ['Road Network Graph', 'Dijkstra Shortest-Path'],
    engine: 'Deterministic Graph Router',
    sample: 'Detected R-BRIDGE-1 BLOCKED; computed bypass via Attili–Bhimavaram Trunk (+14 min).',
  },
  {
    name: 'Fleet Coordination Agent',
    role: 'Payload capacity & flood-capable vehicle matching',
    tools: ['Fleet Telemetry', 'Single-Assignment Constraint'],
    engine: 'Deterministic Fleet Matcher',
    sample: 'Cleared Amphibious 4x4 Charlie (750 kg) for RESTRICTED flood embankment corridor.',
  },
  {
    name: 'Master Orchestrator Agent',
    role: 'Conflict resolution, re-planning & HITL gating',
    tools: ['OR-Tools CBC MILP Solver', 'LangGraph StateGraph'],
    engine: 'Groq (openai/gpt-oss-120b) + OR-Tools + HITL Gate',
    sample: 'Generated PLAN-002 (92.7% coverage, 3 routes updated) and paused for Human Commander approval.',
  },
]

interface LiveWeatherMini {
  temp: number
  wind: number
  humidity: number
  rain: number
}

interface IndiaEvent {
  id: string
  category: string
  title: string
  source: string
}

export function LandingPage() {
  const router = useRouter()
  const [selectedCity, setSelectedCity] = useState<HeroCityPin>(HERO_CITIES[0])
  const [liveWeather, setLiveWeather] = useState<LiveWeatherMini | null>(null)
  const [weatherLoading, setWeatherLoading] = useState(false)

  const [selectedAgent, setSelectedAgent] = useState(AGENT_DETAILS[0])
  const [quickCity, setQuickCity] = useState('')
  const [indiaEvents, setIndiaEvents] = useState<IndiaEvent[]>([])
  const [feedMeta, setFeedMeta] = useState<{ seismic?: string; sachet?: string }>({})

  // Live 2-Click Autonomous Re-Planning Sandbox state
  const [simState, setSimState] = useState<OperationalState | null>(null)
  const [simBusy, setSimBusy] = useState(false)

  // Fetch real Open-Meteo weather whenever user clicks a city pin/pill on the hero map
  useEffect(() => {
    let active = true
    setWeatherLoading(true)
    fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${selectedCity.lat}&longitude=${selectedCity.lng}&current=temperature_2m,relative_humidity_2m,rain,wind_speed_10m`
    )
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (!active || !d?.current) return
        setLiveWeather({
          temp: Number(d.current.temperature_2m),
          humidity: Number(d.current.relative_humidity_2m),
          rain: Number(d.current.rain ?? 0),
          wind: Number(d.current.wind_speed_10m),
        })
      })
      .catch(() => {})
      .finally(() => {
        if (active) setWeatherLoading(false)
      })
    return () => {
      active = false
    }
  }, [selectedCity])

  // Fetch live India disaster telemetry
  useEffect(() => {
    let active = true
    fetch(`${API_BASE}/api/disasters/india`)
      .then((r) => (r.ok ? r.json() : null))
      .then((data) => {
        if (!active || !data) return
        setIndiaEvents((data.events || []).slice(0, 4))
        setFeedMeta({ seismic: data.seismic?.status, sachet: data.sachet?.status })
      })
      .catch(() => {})
    return () => {
      active = false
    }
  }, [])

  const handleQuickSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const clean = quickCity.trim()
    if (!clean) return
    router.push(`/city/${clean.toLowerCase().replace(/\s+/g, '-')}`)
  }

  const runSandboxInit = async () => {
    setSimBusy(true)
    try {
      const next = await resqApi.startSimulation('default')
      setSimState(next)
    } finally {
      setSimBusy(false)
    }
  }

  const runSandboxDisruption = async () => {
    setSimBusy(true)
    try {
      const next = await resqApi.introduceDisruption('ROAD_BLOCKED', 'R-BRIDGE-1')
      setSimState(next)
    } finally {
      setSimBusy(false)
    }
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1340px] px-5 py-3 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E40AF] text-white shadow-sm">
              <Cpu className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">ResQSwarm</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <Link href="/city" className="hover:text-[#1E40AF] transition">City Intelligence</Link>
            <Link href="/operations" className="hover:text-[#1E40AF] transition">AI Operations Centre</Link>
            <a href="#sandbox" className="hover:text-[#1E40AF] transition">Live Simulator</a>
            <a href="#architecture" className="hover:text-[#1E40AF] transition">8-Agent Swarm</a>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new Event('resq-open-cmd'))}
              className="hidden sm:inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-[#F8FAFC] px-3 py-1.5 text-xs text-slate-600 hover:border-[#1E40AF] hover:text-[#1E40AF] transition cursor-pointer"
            >
              <Search className="h-3.5 w-3.5" />
              <span>Quick Jump</span>
              <kbd className="rounded border border-slate-200 bg-white px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
                Ctrl+K
              </kbd>
            </button>
            <Link
              href="/city"
              className="rounded-lg bg-[#1E40AF] px-4 py-2 text-xs font-semibold text-white hover:bg-blue-800 transition shadow-sm"
            >
              Explore Your City
            </Link>
            <Link
              href="/operations"
              className="hidden sm:inline-flex rounded-lg border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:border-blue-300 hover:text-[#1E40AF] transition"
            >
              AI Operations
            </Link>
          </div>
        </div>
      </header>

      {/* Interactive Hero */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1340px] px-5 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-blue-200 bg-blue-50 px-3 py-1 text-xs font-semibold text-[#1E40AF]">
              <span className="h-2 w-2 rounded-full bg-[#047857] animate-pulse" />
              Live Groq AI + Open-Meteo + OR-Tools Platform
            </div>

            <h1 className="text-4xl sm:text-5xl lg:text-[3.25rem] font-bold tracking-tight text-slate-900 leading-[1.08]">
              Know the Risk. Predict the Impact. Coordinate the Response.
            </h1>

            <p className="max-w-xl text-base text-slate-600 leading-relaxed">
              Real-time disaster intelligence powered by collaborative AI agents. Understand your
              city&apos;s risks and coordinate smarter emergency responses.
            </p>

            <form onSubmit={handleQuickSearch} className="flex flex-wrap items-center gap-2 max-w-lg">
              <div className="relative flex-1 min-w-[220px]">
                <MapPin className="h-4 w-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={quickCity}
                  onChange={(e) => setQuickCity(e.target.value)}
                  placeholder="Enter any city (e.g. Hyderabad, Chennai)..."
                  className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] pl-10 pr-3 py-3 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:border-[#1E40AF]"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#047857] px-5 py-3 text-sm font-semibold text-white hover:bg-emerald-800 transition cursor-pointer shadow-xs"
              >
                Analyze City
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href="/city"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1E40AF] px-5 py-3 text-sm font-semibold text-white hover:bg-blue-800 transition shadow-sm"
              >
                <Compass className="h-4 w-4" />
                Explore Your City
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/operations"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-800 hover:border-[#1E40AF] hover:text-[#1E40AF] transition"
              >
                <Network className="h-4 w-4 text-[#1E40AF]" />
                Explore AI Operations
              </Link>
            </div>
          </motion.div>

          {/* Interactive Live Leaflet Map + Live Weather Card */}
          <motion.div
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="lg:col-span-6 rounded-2xl border border-slate-200 bg-[#F8FAFC] p-4 shadow-sm space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
                <Radio className="h-4 w-4 text-[#047857]" />
                Interactive Live City & Corridor Map
              </div>
              <div className="flex flex-wrap gap-1">
                {HERO_CITIES.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCity(c)}
                    className={`rounded-md px-2 py-1 text-[11px] font-medium transition cursor-pointer ${
                      selectedCity.id === c.id
                        ? 'bg-[#1E40AF] text-white'
                        : 'bg-white border border-slate-200 text-slate-600 hover:border-blue-300'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            <HeroLiveMap cities={HERO_CITIES} selected={selectedCity} onSelect={setSelectedCity} />

            {/* Live Open-Meteo Telemetry Strip */}
            <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-bold text-slate-900">
                  {selectedCity.name}, {selectedCity.state}
                </div>
                <div className="text-[11px] text-slate-500">{selectedCity.tag} · Live Open-Meteo</div>
              </div>

              {weatherLoading ? (
                <div className="flex items-center gap-1.5 text-xs text-slate-500">
                  <Loader2 className="h-3.5 w-3.5 animate-spin text-[#1E40AF]" /> Fetching live weather...
                </div>
              ) : liveWeather ? (
                <div className="flex flex-wrap items-center gap-4 text-xs font-mono tabular-nums">
                  <span className="flex items-center gap-1 text-slate-900 font-semibold">
                    <Thermometer className="h-3.5 w-3.5 text-[#D97706]" /> {liveWeather.temp}°C
                  </span>
                  <span className="flex items-center gap-1 text-slate-700">
                    <Droplets className="h-3.5 w-3.5 text-[#1E40AF]" /> {liveWeather.humidity}%
                  </span>
                  <span className="flex items-center gap-1 text-slate-700">
                    <Wind className="h-3.5 w-3.5 text-blue-600" /> {liveWeather.wind} km/h
                  </span>
                  <span className="flex items-center gap-1 text-slate-700">
                    <CloudRain className="h-3.5 w-3.5 text-[#047857]" /> {liveWeather.rain} mm
                  </span>
                </div>
              ) : null}

              <Link
                href={selectedCity.id === 'VJA' ? '/operations' : `/city/${selectedCity.name.toLowerCase().replace(/\s+/g, '-')}`}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#1E40AF] hover:underline"
              >
                {selectedCity.id === 'VJA' ? 'Open Sim' : 'Full AI Report'} <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Live 2-Click Autonomous Re-Planning Sandbox */}
      <section id="sandbox" className="mx-auto max-w-[1340px] px-5 py-12 border-b border-slate-200">
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-xl sm:text-2xl font-bold text-slate-900">
                Test Autonomous Self-Adapting Logistics Right Here
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 mt-1">
                Run the live backend swarm, then flood a critical bridge (`R-BRIDGE-1`) to watch
                Dijkstra + OR-Tools re-route convoys in real time.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={simBusy}
                onClick={runSandboxInit}
                className="inline-flex items-center gap-2 rounded-xl bg-[#1E40AF] px-4 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 transition cursor-pointer disabled:opacity-50"
              >
                {simBusy ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />}
                1. Run Initial Swarm Plan
              </button>
              <button
                type="button"
                disabled={simBusy || !simState}
                onClick={runSandboxDisruption}
                className="inline-flex items-center gap-2 rounded-xl bg-[#DC2626] px-4 py-2.5 text-xs font-semibold text-white hover:bg-red-700 transition cursor-pointer disabled:opacity-40"
              >
                <Zap className="h-3.5 w-3.5" />
                2. Flood Bridge R-BRIDGE-1
              </button>
              <Link
                href="/operations"
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-[#F8FAFC] px-4 py-2.5 text-xs font-semibold text-slate-800 hover:border-[#1E40AF]"
              >
                Full Operations View <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <AnimatePresence mode="wait">
            {simState?.current_plan ? (
              <motion.div
                key={simState.current_plan.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.25 }}
                className="space-y-4"
              >
                {simState.current_plan.diff_from_previous && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 p-4 space-y-1.5 text-xs">
                    <div className="flex items-center gap-2 font-bold text-[#B45309]">
                      <GitCompareArrows className="h-4 w-4" />
                      Autonomous Re-Plan Triggered · {simState.current_plan.diff_from_previous.summary}
                    </div>
                    <ul className="list-disc pl-5 text-slate-800 space-y-0.5">
                      {simState.current_plan.diff_from_previous.changes.map((c, idx) => (
                        <li key={idx}>{c}</li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {simState.current_plan.assignments.slice(0, 3).map((a) => (
                    <div key={a.id} className="rounded-xl border border-slate-200 bg-[#F8FAFC] p-3.5 text-xs space-y-1">
                      <div className="flex items-center justify-between font-mono">
                        <span className="font-bold text-[#1E40AF]">{a.id}</span>
                        <span className="text-[#047857] font-semibold">{a.total_distance_km} km · {a.estimated_time_min}m</span>
                      </div>
                      <div className="font-semibold text-slate-900">{a.supplier_name} → {a.village_name}</div>
                      <div className="text-slate-600">{a.vehicle_name} · Corridors: <span className="font-mono">{a.route_road_ids.join(' → ')}</span></div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ) : (
              <div className="rounded-xl border border-dashed border-slate-300 bg-[#F8FAFC] py-6 text-center text-xs text-slate-500">
                Click <span className="font-semibold text-[#1E40AF]">1. Run Initial Swarm Plan</span> above to execute a live dispatch plan, then click <span className="font-semibold text-[#DC2626]">2. Flood Bridge R-BRIDGE-1</span> to watch it adapt.
              </div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Live India Disaster & Seismic Monitor */}
      {indiaEvents.length > 0 && (
        <section className="mx-auto max-w-[1340px] px-5 py-10 border-b border-slate-200">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#DC2626]" />
              <h2 className="text-base font-bold text-slate-900">Live India Disaster & Seismic Telemetry</h2>
            </div>
            <div className="flex items-center gap-2 text-[11px] font-mono">
              <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[#047857]">
                Seismic: {feedMeta.seismic || 'CONNECTED'}
              </span>
              <span className="rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-slate-600">
                NDMA SACHET: {feedMeta.sachet || 'CHECKED'}
              </span>
            </div>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {indiaEvents.map((ev) => (
              <div key={ev.id} className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-1 shadow-xs">
                <div className="font-mono text-[10px] font-semibold text-[#1E40AF]">{ev.category}</div>
                <div className="font-semibold text-slate-900 line-clamp-2">{ev.title}</div>
                <div className="text-[11px] text-slate-500">{ev.source}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Interactive 8-Agent Architecture Explorer */}
      <section id="architecture" className="mx-auto max-w-[1340px] px-5 py-12">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Interactive 8-Agent LangGraph Swarm</h2>
            <p className="mt-1 text-sm text-slate-600">
              Select any specialised agent to inspect its live tools, Groq reasoning model, and output contract.
            </p>
          </div>
          <Link href="/operations" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E40AF] hover:underline">
            Launch Operations Centre <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
            {AGENT_DETAILS.map((ag) => {
              const active = selectedAgent.name === ag.name
              return (
                <button
                  key={ag.name}
                  type="button"
                  onClick={() => setSelectedAgent(ag)}
                  className={`text-left rounded-xl border p-4 space-y-1 transition cursor-pointer ${
                    active ? 'border-[#1E40AF] bg-blue-50/70 shadow-sm' : 'border-slate-200 bg-white hover:border-blue-300'
                  }`}
                >
                  <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                    <Zap className={`h-3.5 w-3.5 shrink-0 ${active ? 'text-[#1E40AF]' : 'text-slate-400'}`} />
                    {ag.name}
                  </div>
                  <p className="text-xs text-slate-600">{ag.role}</p>
                </button>
              )
            })}
          </div>

          <AnimatePresence mode="wait">
            <motion.div
              key={selectedAgent.name}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="lg:col-span-5 rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm"
            >
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <div>
                  <div className="text-sm font-bold text-slate-900">{selectedAgent.name}</div>
                  <div className="text-xs text-slate-500">{selectedAgent.role}</div>
                </div>
                <span className="rounded-full bg-blue-50 border border-blue-200 px-2.5 py-0.5 text-[10px] font-mono font-semibold text-[#1E40AF]">
                  ACTIVE NODE
                </span>
              </div>

              <div className="space-y-3 text-xs">
                <div>
                  <div className="font-semibold text-slate-700 mb-1">Reasoning & Execution Engine</div>
                  <div className="font-mono text-[#1E40AF] bg-[#F8FAFC] border border-slate-200 rounded-lg px-3 py-2">
                    {selectedAgent.engine}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-slate-700 mb-1">Connected Backend Tools</div>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedAgent.tools.map((t) => (
                      <span key={t} className="rounded-md border border-slate-200 bg-[#F8FAFC] px-2.5 py-1 font-mono text-[11px] text-slate-700">
                        {t}
                      </span>
                    ))}
                  </div>
                </div>
                <div>
                  <div className="font-semibold text-slate-700 mb-1">Example Verified Output</div>
                  <p className="rounded-lg border border-emerald-200 bg-emerald-50/70 p-3 text-slate-800 leading-relaxed">
                    {selectedAgent.sample}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6 px-5">
        <div className="mx-auto max-w-[1340px] flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>ResQSwarm 2.0 · Real-Time Disaster Intelligence & Autonomous Response Platform</span>
          <div className="flex items-center gap-4">
            <Link href="/city" className="hover:text-slate-900">City Search</Link>
            <Link href="/operations" className="hover:text-slate-900">Operations Centre</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
