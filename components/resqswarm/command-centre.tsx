'use client'

import React, { useCallback, useEffect, useRef, useState } from 'react'
import dynamic from 'next/dynamic'
import Link from 'next/link'
import { resqApi, WS_BASE } from '@/lib/resqswarm-api'
import type { AgentMessage, AgentStatus, DisruptionType, OperationalState } from '@/types/resqswarm'
import { HitlApprovalPanel } from './hitl-approval-panel'
import { AgentCommandCentre } from './agent-command-centre'
import { DeliveryManagement } from './delivery-management'
import { ResourceManagement } from './resource-management'
import { SupplyAnalytics } from './supply-analytics'
import { SwarmPipeline } from './swarm-pipeline'
import { RoadCorridorMatrix } from './road-corridor-matrix'
import { IntegrationHealth } from './integration-health'
import { toast } from 'sonner'
import {
  Activity,
  AlertTriangle,
  CloudRain,
  Cpu,
  Download,
  FastForward,
  Pause,
  Play,
  Radio,
  ShieldAlert,
  Zap,
} from 'lucide-react'

const OperationsMap = dynamic(() => import('./operations-map'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[480px] items-center justify-center rounded-xl border border-slate-200 bg-white text-xs text-slate-500">
      Initializing Geospatial Engine...
    </div>
  ),
})

type TabKey = 'operations' | 'agents' | 'deliveries' | 'corridors' | 'resources' | 'health'
type ScenarioPreset = 'default' | 'cyclone' | 'scarcity'

export function CommandCentre() {
  const [state, setState] = useState<OperationalState | null>(null)
  const [activeTab, setActiveTab] = useState<TabKey>('operations')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [wsConnected, setWsConnected] = useState(false)
  const [selectedPreset, setSelectedPreset] = useState<ScenarioPreset>('default')
  const [selectedDisruption, setSelectedDisruption] = useState<DisruptionType>('ROAD_BLOCKED')
  const [autoTransit, setAutoTransit] = useState(false)
  const wsRef = useRef<WebSocket | null>(null)

  const fetchInitial = useCallback(async () => {
    try {
      const data = await resqApi.getState()
      setState(data)
      setError(null)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to reach ResQSwarm backend (port 8000)')
    }
  }, [])

  useEffect(() => {
    fetchInitial()
  }, [fetchInitial])

  useEffect(() => {
    if (!WS_BASE) return
    let timer: ReturnType<typeof setTimeout> | null = null
    let closed = false

    const connect = () => {
      try {
        const ws = new WebSocket(`${WS_BASE}/ws/live`)
        wsRef.current = ws

        ws.onopen = () => setWsConnected(true)
        ws.onclose = () => {
          setWsConnected(false)
          if (!closed) timer = setTimeout(connect, 2500)
        }
        ws.onerror = () => setWsConnected(false)
        ws.onmessage = (ev) => {
          try {
            const payload = JSON.parse(ev.data)
            if (payload.type === 'state_sync') {
              setState(payload.data as OperationalState)
            } else if (payload.type === 'agent_update') {
              const updated = payload.data.agent as AgentStatus
              setState((prev) =>
                prev
                  ? {
                      ...prev,
                      agents: prev.agents.map((a) => (a.agent_id === updated.agent_id ? updated : a)),
                    }
                  : prev
              )
            } else if (payload.type === 'agent_message') {
              const msg = payload.data as AgentMessage
              setState((prev) =>
                prev ? { ...prev, messages: [...prev.messages.slice(-59), msg] } : prev
              )
            }
          } catch {
            // ignore
          }
        }
      } catch {
        setWsConnected(false)
      }
    }

    connect()
    return () => {
      closed = true
      if (timer) clearTimeout(timer)
      wsRef.current?.close()
    }
  }, [])

  useEffect(() => {
    if (!autoTransit || state?.current_plan?.approval_status !== 'APPROVED') return
    const hasInTransit = state.current_plan.assignments.some((a) => a.status === 'IN_TRANSIT')
    if (!hasInTransit) {
      setAutoTransit(false)
      return
    }
    const id = setInterval(async () => {
      try {
        const next = await resqApi.advanceTick(10)
        setState(next)
      } catch {
        setAutoTransit(false)
      }
    }, 1500)
    return () => clearInterval(id)
  }, [autoTransit, state?.current_plan?.approval_status, state?.current_plan?.assignments])

  const runAction = async (fn: () => Promise<OperationalState>, successMsg?: string) => {
    setBusy(true)
    setError(null)
    try {
      const next = await fn()
      setState(next)
      if (successMsg) toast.success(successMsg)
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Operation failed'
      setError(msg)
      toast.error(msg)
    } finally {
      setBusy(false)
    }
  }

  const exportAuditReport = () => {
    if (!state) return
    const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `resqswarm-audit-cycle-${state.cycle}.json`
    a.click()
    URL.revokeObjectURL(url)
    toast.success(`Exported Cycle #${state.cycle} audit report`)
  }

  if (!state) {
    return (
      <div className="min-h-screen bg-[#F8FAFC] text-slate-900 flex flex-col items-center justify-center p-6 space-y-4">
        <div className="flex items-center gap-2.5 text-[#1E40AF] font-mono text-sm">
          <Cpu className="h-5 w-5 animate-pulse" />
          Connecting to ResQSwarm Backend...
        </div>
        {error && (
          <div className="max-w-md rounded-xl border border-red-200 bg-red-50 p-4 text-xs text-red-700 text-center space-y-2.5">
            <p>{error}</p>
            <button
              type="button"
              onClick={fetchInitial}
              className="rounded-lg bg-[#DC2626] px-3.5 py-1.5 font-semibold text-white hover:bg-red-700 cursor-pointer"
            >
              Retry Connection
            </button>
          </div>
        )}
      </div>
    )
  }

  const availableFleet = state.vehicles.filter((v) => v.status !== 'UNAVAILABLE').length
  const blockedRoads = state.roads.filter((r) => r.status === 'BLOCKED').length
  const activeDeliveries = state.current_plan?.assignments.length || 0
  const inTransitCount =
    state.current_plan?.assignments.filter((a) => a.status === 'IN_TRANSIT').length || 0
  const deliveredCount =
    state.current_plan?.assignments.filter((a) => a.status === 'DELIVERED').length || 0
  const shortagesCount = state.current_plan?.shortages.length || 0
  const fulfillmentPct = state.current_plan?.total_demand_fulfillment_pct ?? 0
  const isApproved = state.current_plan?.approval_status === 'APPROVED'

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur-md">
        <div className="mx-auto max-w-[1520px] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#1E40AF] text-white shadow-xs hover:bg-blue-800 transition"
              title="Back to Public Landing"
            >
              <Cpu className="h-5 w-5" />
            </Link>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Link href="/" className="text-lg font-bold tracking-tight text-slate-900 hover:text-[#1E40AF]">
                  ResQSwarm
                </Link>
                <Link
                  href="/city"
                  className="rounded bg-[#F8FAFC] border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-700 hover:border-[#1E40AF]"
                >
                  City Intelligence
                </Link>
                <span className="rounded bg-blue-50 border border-blue-200 px-2 py-0.5 text-[11px] font-mono font-semibold text-[#1E40AF] tabular-nums">
                  Cycle #{state.cycle}
                </span>
                <span className="inline-flex items-center gap-1 rounded bg-amber-50 border border-amber-200 px-2 py-0.5 text-[11px] font-medium text-[#B45309]">
                  <ShieldAlert className="h-3 w-3" /> Simulated Environment
                </span>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-[11px] font-mono font-medium ${
                    wsConnected
                      ? 'border-emerald-200 bg-emerald-50 text-[#047857]'
                      : 'border-amber-200 bg-amber-50 text-[#B45309]'
                  }`}
                >
                  <Radio className="h-3 w-3" />
                  {wsConnected ? 'Live WS' : 'Polling'}
                </span>
              </div>
              <p className="text-xs text-slate-500">{state.scenario_name}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-lg border border-blue-200 bg-blue-50/70 p-0.5">
              <select
                value={selectedPreset}
                onChange={(e) => setSelectedPreset(e.target.value as ScenarioPreset)}
                className="bg-transparent px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none"
                aria-label="Disaster Scenario Preset"
              >
                <option value="default">Godavari Monsoon Flood</option>
                <option value="cyclone">Cyclone + Medical Surge</option>
                <option value="scarcity">Resource Scarcity Stress Test</option>
              </select>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setAutoTransit(false)
                  runAction(() => resqApi.startSimulation(selectedPreset), 'Swarm simulation activated')
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#1E40AF] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-800 transition cursor-pointer disabled:opacity-50"
              >
                <Play className="h-3.5 w-3.5" />
                START DISASTER SIMULATION
              </button>
            </div>

            <div className="flex items-center rounded-lg border border-red-200 bg-red-50/70 p-0.5">
              <select
                value={selectedDisruption}
                onChange={(e) => setSelectedDisruption(e.target.value as DisruptionType)}
                className="bg-transparent px-2.5 py-1.5 text-xs font-medium text-red-900 focus:outline-none"
                aria-label="Disruption Type"
              >
                <option value="ROAD_BLOCKED">Road Flooded (R-BRIDGE-1)</option>
                <option value="WEATHER_SURGE">Cyclonic Weather Surge</option>
                <option value="VEHICLE_BREAKDOWN">Vehicle Breakdown</option>
                <option value="SUPPLY_DEPLETION">Depot Flood / Depletion</option>
              </select>
              <button
                type="button"
                disabled={busy}
                onClick={() => {
                  setAutoTransit(false)
                  runAction(
                    () =>
                      resqApi.introduceDisruption(
                        selectedDisruption,
                        selectedDisruption === 'ROAD_BLOCKED' ? 'R-BRIDGE-1' : undefined
                      ),
                    `Disruption injected (${selectedDisruption}) — swarm re-planned`
                  )
                }}
                className="inline-flex items-center gap-1.5 rounded-md bg-[#DC2626] px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-700 transition cursor-pointer disabled:opacity-50"
              >
                <Zap className="h-3.5 w-3.5" />
                INTRODUCE NEW DISRUPTION
              </button>
            </div>

            <button
              type="button"
              onClick={exportAuditReport}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-[#1E40AF] transition cursor-pointer"
              title="Export full operational state and decision audit JSON"
            >
              <Download className="h-3.5 w-3.5 text-[#1E40AF]" />
              Export Audit
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1520px] px-4 py-4 space-y-4">
        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-700 flex items-center justify-between">
            <span>{error}</span>
            <button type="button" onClick={() => setError(null)} className="underline cursor-pointer">
              Dismiss
            </button>
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-xs shadow-xs">
          <div className="flex items-center gap-2 text-slate-700">
            <CloudRain className="h-4 w-4 text-[#1E40AF] shrink-0" />
            <span className="font-semibold text-slate-900">Simulated Weather:</span>
            <span>{state.weather_condition}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {blockedRoads > 0 && (
              <div className="flex items-center gap-1.5 font-semibold text-[#DC2626]">
                <AlertTriangle className="h-4 w-4" />
                {blockedRoads} Blocked Corridor(s)
              </div>
            )}

            {isApproved && (
              <div className="flex items-center gap-2 border-l border-slate-200 pl-3">
                <button
                  type="button"
                  disabled={busy || inTransitCount === 0}
                  onClick={() => runAction(() => resqApi.advanceTick(15))}
                  className="inline-flex items-center gap-1.5 rounded-md border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-[#047857] hover:bg-emerald-100 cursor-pointer disabled:opacity-40"
                >
                  <FastForward className="h-3.5 w-3.5" />
                  Advance Fleet +15m
                </button>
                <button
                  type="button"
                  disabled={inTransitCount === 0}
                  onClick={() => setAutoTransit((v) => !v)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium transition cursor-pointer disabled:opacity-40 ${
                    autoTransit
                      ? 'border-amber-300 bg-amber-50 text-[#B45309]'
                      : 'border-slate-200 bg-white text-slate-700 hover:border-[#1E40AF]'
                  }`}
                >
                  {autoTransit ? <Pause className="h-3.5 w-3.5" /> : <Activity className="h-3.5 w-3.5" />}
                  {autoTransit ? 'Pause Transit' : 'Auto-Simulate Transit'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Unified Operational Telemetry Ribbon */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 divide-y md:divide-y-0 md:divide-x divide-slate-200 rounded-xl border border-slate-200 bg-white shadow-xs">
          <TelemetryCell
            label="Affected Villages"
            value={String(state.villages.length)}
            detail={`${state.villages.reduce((s, v) => s + v.population_affected, 0).toLocaleString()} people`}
            tone="text-[#DC2626]"
          />
          <TelemetryCell
            label="Emergency Requests"
            value={String(state.requests.length)}
            detail={state.simulation_active ? 'Priority ranked' : 'Standby'}
          />
          <TelemetryCell
            label="Demand Coverage"
            value={`${fulfillmentPct}%`}
            detail={state.current_plan ? state.current_plan.id : 'No active plan'}
            tone="text-[#047857]"
          />
          <TelemetryCell
            label="Operational Fleet"
            value={`${availableFleet}/${state.vehicles.length}`}
            detail="Vehicles available"
            tone="text-[#1E40AF]"
          />
          <TelemetryCell
            label="Convoy Status"
            value={`${deliveredCount}/${activeDeliveries}`}
            detail={inTransitCount > 0 ? `${inTransitCount} in transit` : state.current_plan?.approval_status || 'Idle'}
          />
          <TelemetryCell
            label="Resource Shortages"
            value={String(shortagesCount)}
            detail={shortagesCount > 0 ? 'Explicit deficits' : 'All demand covered'}
            tone={shortagesCount > 0 ? 'text-[#DC2626]' : 'text-[#047857]'}
          />
        </div>

        <SwarmPipeline agents={state.agents} cycle={state.cycle} />

        <HitlApprovalPanel
          plan={state.current_plan}
          reasoningMode={state.reasoning_mode}
          busy={busy}
          onApprove={() => runAction(() => resqApi.approvePlan(), 'Plan approved — fleet dispatched')}
          onReject={(reason) => {
            setAutoTransit(false)
            runAction(() => resqApi.rejectPlan(reason))
          }}
          onReplan={() => {
            setAutoTransit(false)
            runAction(() => resqApi.replan())
          }}
        />

        <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-2.5">
          {(
            [
              { id: 'operations', label: 'Live Operations & Map' },
              { id: 'agents', label: 'Agent Command Centre' },
              { id: 'deliveries', label: `Deliveries & Shortages (${activeDeliveries})` },
              { id: 'corridors', label: `Road Corridors (${state.roads.length})` },
              { id: 'resources', label: 'Resource Management' },
              { id: 'health', label: 'Integration Health' },
            ] as { id: TabKey; label: string }[]
          ).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id)}
              className={`rounded-lg px-3.5 py-2 text-xs font-semibold transition cursor-pointer ${
                activeTab === t.id
                  ? 'bg-[#1E40AF] text-white shadow-xs'
                  : 'bg-white text-slate-700 border border-slate-200 hover:border-[#1E40AF]'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {activeTab === 'operations' && (
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-4">
            <div className="xl:col-span-8 space-y-4">
              <OperationsMap state={state} />
            </div>
            <div className="xl:col-span-4 space-y-4">
              <SupplyAnalytics state={state} />
              <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-2.5 shadow-xs">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-slate-900">
                    Latest Swarm Events
                  </h3>
                  <button
                    type="button"
                    onClick={() => setActiveTab('agents')}
                    className="text-[11px] font-semibold text-[#1E40AF] hover:underline cursor-pointer"
                  >
                    Open Command Centre
                  </button>
                </div>
                <div className="max-h-[210px] overflow-y-auto space-y-2">
                  {state.messages.length === 0 ? (
                    <p className="text-xs text-slate-500">
                      Click START DISASTER SIMULATION to activate the LangGraph agents.
                    </p>
                  ) : (
                    [...state.messages]
                      .reverse()
                      .slice(0, 6)
                      .map((m) => (
                        <div key={m.id} className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-2.5 text-[11px]">
                          <div className="flex justify-between text-[#1E40AF] font-semibold">
                            <span>
                              {m.from_agent} → {m.to_agent}
                            </span>
                            <span className="font-mono text-slate-500">{m.timestamp}</span>
                          </div>
                          <p className="text-slate-700 mt-0.5 leading-relaxed">{m.summary}</p>
                        </div>
                      ))
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'agents' && (
          <AgentCommandCentre
            agents={state.agents}
            messages={state.messages}
            decisionLogs={state.decision_logs}
          />
        )}

        {activeTab === 'deliveries' && (
          <DeliveryManagement plan={state.current_plan} requests={state.requests} />
        )}

        {activeTab === 'corridors' && (
          <RoadCorridorMatrix
            roads={state.roads}
            busy={busy}
            onUpdateRoad={(roadId, status) => {
              setAutoTransit(false)
              runAction(() => resqApi.updateRoadStatus(roadId, status))
            }}
          />
        )}

        {activeTab === 'resources' && (
          <ResourceManagement
            state={state}
            busy={busy}
            onAddSupplier={(p) => runAction(() => resqApi.addSupplier(p))}
            onUpdateSupplier={(id, p) => runAction(() => resqApi.updateSupplier(id, p))}
            onAddVehicle={(p) => runAction(() => resqApi.addVehicle(p))}
            onToggleVehicleStatus={(id, status) => runAction(() => resqApi.updateVehicle(id, { status }))}
            onCreateRequest={(p) => runAction(() => resqApi.createRequest(p))}
          />
        )}

        {activeTab === 'health' && <IntegrationHealth />}
      </main>
    </div>
  )
}

function TelemetryCell({
  label,
  value,
  detail,
  tone = 'text-slate-900',
}: {
  label: string
  value: string
  detail: string
  tone?: string
}) {
  return (
    <div className="px-4 py-3 space-y-0.5">
      <div className="text-[11px] font-medium text-slate-500">{label}</div>
      <div className={`text-2xl font-bold tabular-nums ${tone}`}>{value}</div>
      <div className="text-[11px] font-mono text-slate-500 truncate">{detail}</div>
    </div>
  )
}
