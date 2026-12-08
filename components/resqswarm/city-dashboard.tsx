'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import dynamic from 'next/dynamic'
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { resqApi } from '@/lib/resqswarm-api'
import type { CityIntelligenceBundle } from '@/types/resqswarm'
import {
  ArrowLeft,
  CheckCircle2,
  CloudRain,
  Cpu,
  Download,
  Droplets,
  Info,
  Loader2,
  PhoneCall,
  RefreshCw,
  ShieldAlert,
  Thermometer,
  Wind,
} from 'lucide-react'
import { toast } from 'sonner'

const CityMap = dynamic(() => import('./city-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[380px] items-center justify-center rounded-xl border border-slate-200 bg-white text-xs text-slate-500">
      Loading City Map...
    </div>
  ),
})

export function CityDashboard({ slug }: { slug: string }) {
  const [bundle, setBundle] = useState<CityIntelligenceBundle | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({})

  useEffect(() => {
    try {
      const saved = localStorage.getItem(`resqswarm_prep_${slug}`)
      if (saved) setCheckedItems(JSON.parse(saved))
    } catch {
      // ignore
    }
  }, [slug])

  const togglePrepItem = (key: string) => {
    setCheckedItems((prev) => {
      const next = { ...prev, [key]: !prev[key] }
      try {
        localStorage.setItem(`resqswarm_prep_${slug}`, JSON.stringify(next))
      } catch {
        // ignore
      }
      return next
    })
  }

  const downloadBriefing = () => {
    if (!bundle) return
    const rep = bundle.intelligence_report
    const md = [
      `# ${rep.title}`,
      `Generated: ${bundle.analyzed_at} | Provider: ${rep.ai_provider}`,
      `Coordinates: ${bundle.lat}, ${bundle.lng}`,
      '',
      '## Current Environmental Conditions',
      rep.current_environmental_conditions,
      '',
      '## Official Warnings',
      rep.officially_reported_warnings,
      '',
      '## Hazard Risk Matrix',
      ...bundle.risk_assessments.map((r) => `- **${r.hazard_type}** [${r.risk_category}]: ${r.evidence}`),
      '',
      '## Preparedness Recommendations',
      ...rep.preparedness_recommendations.map((p) => `- ${p}`),
    ].join('\n')
    const blob = new Blob([md], { type: 'text/markdown' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${bundle.slug}-intelligence-brief.md`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Downloaded ${bundle.city} intelligence brief`)
  }

  const load = async (forceRefresh = false) => {
    if (!forceRefresh) {
      try {
        const cached = sessionStorage.getItem(`resqswarm_city_${slug}`)
        if (cached) {
          setBundle(JSON.parse(cached))
          setLoading(false)
          return
        }
      } catch {
        // ignore
      }
    }
    setLoading(true)
    setError(null)
    try {
      const data =
        forceRefresh && bundle
          ? await resqApi.analyzeCity({ city: bundle.city, state: bundle.state, country: bundle.country })
          : await resqApi.getCityReport(slug)
      setBundle(data)
      try {
        sessionStorage.setItem(`resqswarm_city_${slug}`, JSON.stringify(data))
      } catch {
        // ignore
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load city intelligence')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slug])

  if (loading && !bundle) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col items-center justify-center p-6 gap-3">
        <Loader2 className="h-6 w-6 animate-spin text-[#1E40AF]" />
        <div className="font-mono text-xs text-slate-600">
          Running LangGraph City Intelligence Agents for {slug}...
        </div>
      </div>
    )
  }

  if (error || !bundle) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col items-center justify-center p-6 gap-4">
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 max-w-md text-center">
          {error || 'City data unavailable'}
        </div>
        <Link href="/city" className="text-xs font-semibold text-[#1E40AF] hover:underline">
          ← Return to City Search
        </Link>
      </div>
    )
  }

  const curr = bundle.weather.current
  const forecastData = bundle.weather.hourly_forecast.slice(0, 16).map((h) => ({
    hour: h.time.slice(11, 16),
    temp: h.temperature_c,
    rainProb: h.precip_prob_pct,
  }))
  const report = bundle.intelligence_report

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1400px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/city"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:border-[#1E40AF]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Search Cities
            </Link>
            <div>
              <h1 className="text-lg font-bold text-slate-900">
                {bundle.city}
                {bundle.state ? `, ${bundle.state}` : ''} · {bundle.country}
              </h1>
              <p className="font-mono text-[11px] text-slate-500">
                Updated {new Date(bundle.analyzed_at).toLocaleString()} · {report.ai_provider}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={downloadBriefing}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#1E40AF] cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 text-[#1E40AF]" />
              Export Brief
            </button>
            <button
              type="button"
              disabled={loading}
              onClick={() => load(true)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:border-[#1E40AF] cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`h-3.5 w-3.5 text-[#1E40AF] ${loading ? 'animate-spin' : ''}`} />
              Refresh Live Data
            </button>
            <Link
              href="/operations"
              className="rounded-lg bg-[#1E40AF] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-blue-800"
            >
              AI Operations Centre
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-4 py-5 space-y-5">
        {/* A. City Overview */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-4 space-y-4 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">City Weather Overview</h2>
              <span className="rounded bg-emerald-50 border border-emerald-200 px-2 py-0.5 text-[10px] font-mono font-semibold text-[#047857]">
                LIVE OBSERVATION
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <MetricBox icon={<Thermometer className="h-4 w-4 text-[#D97706]" />} label="Temperature" value={`${curr.temperature_c ?? '—'}°C`} sub={curr.condition} />
              <MetricBox icon={<Droplets className="h-4 w-4 text-[#1E40AF]" />} label="Humidity" value={`${curr.humidity_pct ?? '—'}%`} sub={`Pressure ${curr.pressure_hpa ?? '—'} hPa`} />
              <MetricBox icon={<Wind className="h-4 w-4 text-blue-600" />} label="Wind Speed" value={`${curr.wind_speed_kmh ?? '—'} km/h`} sub={`Gusts ${curr.wind_gusts_kmh ?? '—'} km/h`} />
              <MetricBox icon={<CloudRain className="h-4 w-4 text-[#047857]" />} label="Observed Rain" value={`${curr.rain_mm ?? 0} mm`} sub={`Precip ${curr.precipitation_mm ?? 0} mm`} />
            </div>

            <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 text-xs space-y-1">
              <div className="font-semibold text-slate-900 flex items-center gap-1.5">
                <ShieldAlert className="h-3.5 w-3.5 text-[#D97706]" />
                Official Warning Status
              </div>
              <p className="text-slate-600">{report.officially_reported_warnings}</p>
            </div>
          </div>

          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-4 space-y-2 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">16-Hour Temperature & Rain Probability Forecast</h2>
              <span className="font-mono text-[11px] text-slate-500">Open-Meteo</span>
            </div>
            <div className="h-[220px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={forecastData} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                  <XAxis dataKey="hour" stroke="#64748B" fontSize={11} />
                  <YAxis stroke="#64748B" fontSize={11} />
                  <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E2E8F0', color: '#0F172A', fontSize: '12px' }} />
                  <Area type="monotone" dataKey="temp" name="Temp (°C)" stroke="#D97706" fill="#D97706" fillOpacity={0.12} />
                  <Area type="monotone" dataKey="rainProb" name="Rain Prob (%)" stroke="#1E40AF" fill="#1E40AF" fillOpacity={0.12} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        </section>

        {/* B. City Risk Intelligence */}
        <section className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold text-slate-900">City Risk Intelligence Matrix</h2>
            <span className="text-[11px] text-slate-500">
              Distinguishes official government warnings, observed weather, and forecast assessments
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {bundle.risk_assessments.map((r) => {
              const badge =
                r.risk_category === 'HIGH'
                  ? 'border-red-200 bg-red-50 text-[#DC2626]'
                  : r.risk_category === 'MODERATE'
                    ? 'border-amber-200 bg-amber-50 text-[#B45309]'
                    : 'border-emerald-200 bg-emerald-50 text-[#047857]'
              return (
                <div key={r.hazard_type} className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-slate-900">{r.hazard_type}</span>
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge}`}>
                      {r.risk_category}
                    </span>
                  </div>
                  <div className="font-mono text-[10px] text-[#1E40AF] font-medium">{r.assessment_type}</div>
                  <p className="text-slate-700 leading-relaxed">{r.evidence}</p>
                  {r.ai_note && <p className="text-slate-500 italic">{r.ai_note}</p>}
                  <div className="border-t border-slate-200 pt-2 text-[10px] text-slate-500 flex justify-between">
                    <span>{r.source}</span>
                    <span>{r.validity_period}</span>
                  </div>
                </div>
              )
            })}
          </div>
        </section>

        {/* C. Interactive City Map & D. AI City Intelligence Report */}
        <section className="grid grid-cols-1 xl:grid-cols-12 gap-4">
          <div className="xl:col-span-6">
            <CityMap bundle={bundle} />
          </div>

          <div className="xl:col-span-6 rounded-xl border border-slate-200 bg-white p-5 space-y-4 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
              <div className="flex items-center gap-2">
                <Cpu className="h-4 w-4 text-[#1E40AF]" />
                <h2 className="text-sm font-semibold text-slate-900">{report.title}</h2>
              </div>
              <span className="font-mono text-[11px] font-medium text-[#1E40AF]">{report.ai_provider}</span>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <div className="font-semibold text-slate-900 mb-1">Current Environmental Conditions</div>
                <p className="text-slate-700 leading-relaxed">{report.current_environmental_conditions}</p>
              </div>

              <div>
                <div className="font-semibold text-slate-900 mb-1">Potential Concerns</div>
                <ul className="list-disc pl-4 space-y-1 text-slate-700">
                  {report.potential_concerns.map((c, i) => <li key={i}>{c}</li>)}
                </ul>
              </div>

              <div>
                <div className="font-semibold text-slate-900 mb-1">Preparedness Recommendations</div>
                <ul className="space-y-1 text-slate-700">
                  {report.preparedness_recommendations.map((p, i) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#047857] shrink-0 mt-0.5" />
                      <span>{p}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {report.information_gaps.length > 0 && (
                <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 space-y-1">
                  <div className="font-semibold text-[#B45309] flex items-center gap-1.5">
                    <Info className="h-3.5 w-3.5" /> Available Information Gaps & Provider Status
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 text-amber-900">
                    {report.information_gaps.map((g, i) => <li key={i}>{g}</li>)}
                  </ul>
                </div>
              )}
            </div>

            <div className="border-t border-slate-200 pt-3 space-y-2">
              <div className="text-[11px] font-semibold text-slate-600">LangGraph Execution Trace</div>
              <div className="space-y-1.5">
                {bundle.execution_log.map((tr, i) => (
                  <div key={i} className="flex flex-wrap items-center justify-between gap-2 rounded bg-[#F8FAFC] border border-slate-200 px-2.5 py-1.5 text-[11px] font-mono">
                    <span className="text-slate-800">{tr.agent}</span>
                    <span className="text-[#1E40AF]">{tr.model}</span>
                    <span className={tr.status === 'SUCCESS' || tr.status === 'COMPLETED' ? 'text-[#047857]' : 'text-[#B45309]'}>
                      {tr.status} · {tr.duration_ms}ms · {tr.tokens} tok
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        {/* E. Interactive Preparedness Checklist & Emergency Helplines */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-4">
          <div className="lg:col-span-7 rounded-xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-semibold text-slate-900">
                Household & Ward Preparedness Checklist
              </h2>
              <span className="font-mono text-[11px] text-[#047857] font-semibold">
                {Object.values(checkedItems).filter(Boolean).length} / 5 Ready
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
              {[
                { id: 'water', label: '72-hour drinking water & dry rations stored' },
                { id: 'meds', label: 'First-aid kit & essential prescription medicines' },
                { id: 'power', label: 'Power bank charged & waterproof document pouch' },
                { id: 'route', label: 'Identified nearest hospital & high-ground shelter' },
                { id: 'alerts', label: 'Subscribed to official NDMA SACHET / IMD alerts' },
              ].map((item) => (
                <label
                  key={item.id}
                  className={`flex items-start gap-2.5 rounded-lg border p-3 cursor-pointer transition ${
                    checkedItems[item.id]
                      ? 'border-emerald-200 bg-emerald-50/60 text-slate-900'
                      : 'border-slate-200 bg-[#F8FAFC] text-slate-700 hover:border-blue-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={Boolean(checkedItems[item.id])}
                    onChange={() => togglePrepItem(item.id)}
                    className="mt-0.5 accent-[#047857]"
                  />
                  <span>{item.label}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 rounded-xl border border-slate-200 bg-white p-5 space-y-3 shadow-xs">
            <div className="flex items-center gap-2">
              <PhoneCall className="h-4 w-4 text-[#DC2626]" />
              <h2 className="text-sm font-semibold text-slate-900">Verified Emergency Helplines (India)</h2>
            </div>
            <div className="grid grid-cols-2 gap-2.5 text-xs">
              {[
                { label: 'National Emergency', num: '112' },
                { label: 'Ambulance / Medical', num: '108' },
                { label: 'Fire & Rescue', num: '101' },
                { label: 'NDMA / Disaster', num: '1078' },
              ].map((h) => (
                <div key={h.num} className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 flex items-center justify-between">
                  <span className="text-slate-600">{h.label}</span>
                  <span className="font-mono font-bold text-[#DC2626] text-sm">{h.num}</span>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  )
}

function MetricBox({ icon, label, value, sub }: { icon: React.ReactNode; label: string; value: string; sub: string }) {
  return (
    <div className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-3 space-y-1">
      <div className="flex items-center justify-between text-[11px] text-slate-500">
        <span>{label}</span>
        {icon}
      </div>
      <div className="text-xl font-bold text-slate-900 tabular-nums">{value}</div>
      <div className="text-[11px] text-slate-600 truncate">{sub}</div>
    </div>
  )
}
