'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import {
  Activity,
  ArrowRight,
  CloudRain,
  Compass,
  Cpu,
  Database,
  Globe2,
  MapPin,
  Network,
  Radio,
  ShieldCheck,
  Zap,
} from 'lucide-react'

const RADAR_NODES = [
  { id: 'HYD', name: 'Hyderabad', x: 38, y: 48, risk: 'Live Weather + CAP', color: '#1E40AF' },
  { id: 'VJA', name: 'Godavari Delta', x: 64, y: 54, risk: 'Active Sim Corridor', color: '#D97706' },
  { id: 'MAA', name: 'Chennai', x: 52, y: 78, risk: 'Coastal Monitor', color: '#047857' },
  { id: 'BOM', name: 'Mumbai', x: 20, y: 42, risk: 'Monsoon Watch', color: '#1E40AF' },
  { id: 'DEL', name: 'New Delhi', x: 36, y: 18, risk: 'Heat & AQ Telemetry', color: '#047857' },
]

export function LandingPage() {
  const [selectedNode, setSelectedNode] = useState(RADAR_NODES[0])

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      {/* Clean Daylight Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1320px] px-5 py-3.5 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E40AF] text-white shadow-sm">
              <Cpu className="h-5 w-5" />
            </div>
            <span className="text-lg font-bold tracking-tight text-slate-900">ResQSwarm</span>
          </Link>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <Link href="/city" className="hover:text-[#1E40AF] transition">
              City Intelligence
            </Link>
            <Link href="/operations" className="hover:text-[#1E40AF] transition">
              AI Operations Centre
            </Link>
            <a href="#architecture" className="hover:text-[#1E40AF] transition">
              Multi-Agent Architecture
            </a>
            <a href="#sources" className="hover:text-[#1E40AF] transition">
              Data Sources
            </a>
          </nav>

          <div className="flex items-center gap-2.5">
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

      {/* Hero Section */}
      <section className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1320px] px-5 py-14 lg:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="lg:col-span-7 space-y-6"
          >
            <h1 className="text-4xl sm:text-5xl lg:text-[3.35rem] font-bold tracking-tight text-slate-900 leading-[1.1]">
              Know the Risk. Predict the Impact. Coordinate the Response.
            </h1>

            <p className="max-w-2xl text-base sm:text-lg text-slate-600 leading-relaxed">
              Real-time disaster intelligence powered by collaborative AI agents. Understand your
              city&apos;s risks and coordinate smarter emergency responses.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href="/city"
                className="inline-flex items-center gap-2 rounded-xl bg-[#1E40AF] px-6 py-3.5 text-sm font-semibold text-white hover:bg-blue-800 transition shadow-sm"
              >
                <Compass className="h-4 w-4" />
                Explore Your City
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/operations"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-300 bg-white px-6 py-3.5 text-sm font-semibold text-slate-800 hover:border-[#1E40AF] hover:text-[#1E40AF] transition"
              >
                <Network className="h-4 w-4 text-[#1E40AF]" />
                Explore AI Operations
              </Link>
            </div>

            <div className="grid grid-cols-3 gap-6 pt-6 border-t border-slate-200 max-w-xl">
              <div>
                <div className="text-2xl font-bold text-slate-900 tabular-nums">8 Agents</div>
                <div className="text-xs text-slate-500">LangGraph + Groq</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#1E40AF] tabular-nums">OR-Tools</div>
                <div className="text-xs text-slate-500">Deterministic MILP</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-[#047857] tabular-nums">Live Feeds</div>
                <div className="text-xs text-slate-500">Weather, OSM & CAP</div>
              </div>
            </div>
          </motion.div>

          {/* Interactive Geospatial Visual (Crisp White + Cobalt) */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-[#F8FAFC] p-5 shadow-sm">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-800">
                  <Radio className="h-4 w-4 text-[#047857]" />
                  Geospatial Intelligence Grid
                </div>
                <span className="font-mono text-[11px] text-[#1E40AF] font-medium">
                  Groq · Open-Meteo · OSM
                </span>
              </div>

              <div className="relative h-[300px] w-full rounded-xl border border-slate-200 bg-white overflow-hidden">
                <svg viewBox="0 0 100 100" className="h-full w-full">
                  {[20, 40, 60, 80].map((v) => (
                    <React.Fragment key={v}>
                      <line x1={v} y1="0" x2={v} y2="100" stroke="#E2E8F0" strokeWidth="0.35" />
                      <line x1="0" y1={v} x2="100" y2={v} stroke="#E2E8F0" strokeWidth="0.35" />
                    </React.Fragment>
                  ))}
                  <circle cx="52" cy="54" r="24" fill="none" stroke="#93C5FD" strokeWidth="0.45" strokeDasharray="2 2" />
                  <circle cx="52" cy="54" r="38" fill="none" stroke="#CBD5E1" strokeWidth="0.35" strokeDasharray="1.5 2" />
                  <line x1="38" y1="48" x2="64" y2="54" stroke="#2563EB" strokeWidth="0.55" strokeDasharray="1.5 1" />
                  <line x1="38" y1="48" x2="20" y2="42" stroke="#94A3B8" strokeWidth="0.45" />
                  <line x1="38" y1="48" x2="52" y2="78" stroke="#047857" strokeWidth="0.5" />
                  <line x1="38" y1="48" x2="36" y2="18" stroke="#94A3B8" strokeWidth="0.45" />
                </svg>

                {RADAR_NODES.map((node) => {
                  const active = selectedNode.id === node.id
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNode(node)}
                      style={{ left: `${node.x}%`, top: `${node.y}%` }}
                      className="absolute -translate-x-1/2 -translate-y-1/2 group cursor-pointer focus:outline-none"
                    >
                      <span
                        className="absolute inset-0 -m-2 rounded-full animate-ping opacity-25"
                        style={{ backgroundColor: node.color }}
                      />
                      <span
                        className={`relative flex h-3.5 w-3.5 rounded-full border-2 border-white shadow transition-transform ${
                          active ? 'scale-125' : 'group-hover:scale-110'
                        }`}
                        style={{ backgroundColor: node.color }}
                      />
                      <span className="mt-1 block rounded bg-white/95 px-1.5 py-0.5 font-mono text-[10px] font-medium text-slate-800 whitespace-nowrap border border-slate-200 shadow-xs">
                        {node.name}
                      </span>
                    </button>
                  )
                })}
              </div>

              <div className="mt-3 flex items-center justify-between rounded-lg border border-slate-200 bg-white px-3.5 py-2.5 text-xs">
                <div>
                  <div className="font-semibold text-slate-900">{selectedNode.name}</div>
                  <div className="text-[11px] text-slate-500">{selectedNode.risk}</div>
                </div>
                <Link
                  href={`/city/${selectedNode.name.toLowerCase().replace(/\s+/g, '-')}`}
                  className="inline-flex items-center gap-1 font-semibold text-[#1E40AF] hover:underline"
                >
                  Inspect City <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How ResQSwarm Works */}
      <section className="mx-auto max-w-[1320px] px-5 py-14 border-b border-slate-200">
        <div className="max-w-2xl mb-8">
          <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
            From Public City Awareness to Autonomous Fleet Dispatch
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            ResQSwarm separates verified public intelligence from human-gated emergency logistics,
            ensuring transparent evidence at every step.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
          {[
            {
              icon: <MapPin className="h-5 w-5 text-[#1E40AF]" />,
              title: '1. Geocode & Map City',
              desc: 'Resolves coordinates, boundaries, and nearby hospitals, fire stations, and police posts via Nominatim & Overpass.',
            },
            {
              icon: <CloudRain className="h-5 w-5 text-blue-600" />,
              title: '2. Live Weather & CAP Alerts',
              desc: 'Fetches real-time Open-Meteo observations, 48h forecasts, and NDMA SACHET official CAP warnings.',
            },
            {
              icon: <Cpu className="h-5 w-5 text-[#047857]" />,
              title: '3. 8-Agent LangGraph Swarm',
              desc: 'Specialised Groq-powered agents evaluate hazards, prioritise demand, and compute OR-Tools MILP allocations.',
            },
            {
              icon: <ShieldCheck className="h-5 w-5 text-[#D97706]" />,
              title: '4. Self-Adapting & HITL Gate',
              desc: 'When roads flood or vehicles fail, the swarm autonomously re-plans and awaits human commander approval.',
            },
          ].map((item) => (
            <div key={item.title} className="rounded-xl border border-slate-200 bg-white p-5 space-y-2.5 shadow-xs">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-[#F8FAFC]">
                {item.icon}
              </div>
              <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
              <p className="text-xs text-slate-600 leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Multi-Agent Architecture */}
      <section id="architecture" className="mx-auto max-w-[1320px] px-5 py-14 border-b border-slate-200">
        <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
          <div className="max-w-2xl">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
              Collaborative 8-Agent LangGraph Architecture
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Every agent operates over a shared typed state with structured JSON outputs, tool
              calling, execution latency tracing, and deterministic fallback.
            </p>
          </div>
          <Link
            href="/operations"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E40AF] hover:underline"
          >
            Launch Operations Centre <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { name: 'City Intelligence Agent', role: 'Geocoding, boundaries & emergency facilities' },
            { name: 'Weather Analysis Agent', role: 'Observed telemetry & 24h forecast trends' },
            { name: 'Disaster Risk Agent', role: 'Evidence-backed hazard scoring without hallucination' },
            { name: 'Emergency Priority Agent', role: 'Transparent urgency & population triage' },
            { name: 'Supply Intelligence Agent', role: 'Depot stock audits & honest shortage flags' },
            { name: 'Route Intelligence Agent', role: 'Dijkstra graph routing & flood-closure avoidance' },
            { name: 'Fleet Coordination Agent', role: 'Payload capacity & flood-capable vehicle matching' },
            { name: 'Master Orchestrator Agent', role: 'Conflict resolution, re-planning & HITL gating' },
          ].map((ag) => (
            <div key={ag.name} className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5 shadow-xs">
              <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
                <Zap className="h-3.5 w-3.5 text-[#1E40AF] shrink-0" />
                {ag.name}
              </div>
              <p className="text-xs text-slate-600">{ag.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Supported Data Sources */}
      <section id="sources" className="mx-auto max-w-[1320px] px-5 py-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-5 space-y-3">
            <h2 className="text-2xl font-bold text-slate-900">
              Verified Data Sources & Honest Provenance
            </h2>
            <p className="text-sm text-slate-600 leading-relaxed">
              ResQSwarm never fabricates live weather, river gauges, or supplier stock. Simulated
              disaster scenarios are explicitly badged as simulated, while city intelligence uses
              live open APIs and reports missing agency credentials transparently.
            </p>
            <Link
              href="/operations"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E40AF] hover:underline pt-1"
            >
              View Live Integration Health <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
            {[
              { icon: <Globe2 className="h-4 w-4 text-[#1E40AF]" />, title: 'Open-Meteo & OpenWeather', desc: 'Live temperature, humidity, wind, precipitation & 48h hourly forecasts.' },
              { icon: <MapPin className="h-4 w-4 text-[#047857]" />, title: 'OSM Nominatim & Overpass', desc: 'Geocoding, administrative metadata, and nearby hospitals & fire stations.' },
              { icon: <Activity className="h-4 w-4 text-[#D97706]" />, title: 'NDMA SACHET CAP & Seismic', desc: 'Official CAP RSS alerts, India seismic feed, and honest IMD credential status.' },
              { icon: <Database className="h-4 w-4 text-blue-700" />, title: 'Groq AI + OR-Tools MILP', desc: 'openai/gpt-oss-120b reasoning paired with deterministic CBC optimization.' },
            ].map((src) => (
              <div key={src.title} className="rounded-xl border border-slate-200 bg-white p-4 space-y-1.5 shadow-xs">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  {src.icon}
                  {src.title}
                </div>
                <p className="text-slate-600 leading-relaxed">{src.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 bg-white py-6 px-5">
        <div className="mx-auto max-w-[1320px] flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <span>ResQSwarm 2.0 · Autonomous Emergency Intelligence & Logistics Platform</span>
          <div className="flex items-center gap-4">
            <Link href="/city" className="hover:text-slate-900">City Search</Link>
            <Link href="/operations" className="hover:text-slate-900">Operations Centre</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
