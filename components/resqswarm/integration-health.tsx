'use client'

import React, { useEffect, useState } from 'react'
import { resqApi } from '@/lib/resqswarm-api'
import { CheckCircle2, Cpu, RefreshCw, ShieldAlert, XCircle } from 'lucide-react'

export function IntegrationHealth() {
  const [providers, setProviders] = useState<
    Array<{ name: string; category?: string; status: string; detail?: string; error?: string }>
  >([])
  const [groqProbe, setGroqProbe] = useState<{
    connected: boolean
    primary_model: string
    active_model?: string
    latency_ms: number | null
    error: string | null
  } | null>(null)
  const [loading, setLoading] = useState(false)

  const refresh = async (runProbe = false) => {
    setLoading(true)
    try {
      const [intRes, aiRes] = await Promise.all([
        resqApi.getIntegrationsHealth(),
        resqApi.getAiHealth(runProbe),
      ])
      setProviders(intRes.providers || [])
      setGroqProbe(aiRes)
    } catch {
      // ignore
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    refresh(false)
  }, [])

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-4 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2.5">
          <Cpu className="h-5 w-5 text-[#1E40AF]" />
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Provider & AI Integration Health
            </h3>
            <p className="text-xs text-slate-600">
              Honest live connectivity status. Secrets remain strictly on the FastAPI backend.
            </p>
          </div>
        </div>
        <button
          type="button"
          disabled={loading}
          onClick={() => refresh(true)}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1E40AF] px-3.5 py-2 text-xs font-semibold text-white hover:bg-blue-800 cursor-pointer disabled:opacity-50"
        >
          <RefreshCw className={`h-3.5 w-3.5 ${loading ? 'animate-spin' : ''}`} />
          Run Live Groq Probe
        </button>
      </div>

      {groqProbe && (
        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs flex flex-wrap items-center justify-between gap-3 shadow-xs">
          <div>
            <div className="font-semibold text-slate-900">
              Groq SDK Live Probe · Primary: <span className="font-mono text-[#1E40AF]">{groqProbe.primary_model}</span>
            </div>
            <div className="text-slate-600 mt-0.5">
              {groqProbe.connected
                ? `Connected (active: ${groqProbe.active_model || groqProbe.primary_model}, latency: ${groqProbe.latency_ms} ms)`
                : groqProbe.error}
            </div>
          </div>
          <span
            className={`rounded-full border px-2.5 py-0.5 font-mono text-[11px] font-semibold ${
              groqProbe.connected
                ? 'border-emerald-200 bg-emerald-50 text-[#047857]'
                : 'border-red-200 bg-red-50 text-[#DC2626]'
            }`}
          >
            {groqProbe.connected ? 'CONNECTED' : 'DISCONNECTED'}
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {providers.map((p, idx) => {
          const ok = p.status === 'CONNECTED'
          const reqCreds = p.status === 'REQUIRES_CREDENTIALS'
          return (
            <div key={idx} className="rounded-xl border border-slate-200 bg-white p-4 flex items-start justify-between gap-3 text-xs shadow-xs">
              <div className="space-y-1">
                <div className="font-semibold text-slate-900">{p.name}</div>
                <div className="text-slate-600">{p.detail || p.error || p.status}</div>
              </div>
              <span
                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-mono font-semibold shrink-0 ${
                  ok
                    ? 'border-emerald-200 bg-emerald-50 text-[#047857]'
                    : reqCreds
                      ? 'border-amber-200 bg-amber-50 text-[#B45309]'
                      : 'border-red-200 bg-red-50 text-[#DC2626]'
                }`}
              >
                {ok ? <CheckCircle2 className="h-3 w-3" /> : reqCreds ? <ShieldAlert className="h-3 w-3" /> : <XCircle className="h-3 w-3" />}
                {p.status}
              </span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
