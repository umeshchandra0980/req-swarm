'use client'

import React from 'react'
import type { RoadSegment } from '@/types/resqswarm'
import { Route, ShieldAlert } from 'lucide-react'

interface RoadCorridorMatrixProps {
  roads: RoadSegment[]
  busy: boolean
  onUpdateRoad: (roadId: string, status: 'OPEN' | 'RESTRICTED' | 'BLOCKED') => void
}

export function RoadCorridorMatrix({ roads, busy, onUpdateRoad }: RoadCorridorMatrixProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-3">
        <div className="flex items-center gap-2">
          <Route className="h-4 w-4 text-[#1E40AF]" />
          <h3 className="text-sm font-semibold text-slate-900">
            Road Network Corridor Matrix
          </h3>
        </div>
        <span className="inline-flex items-center gap-1.5 text-[11px] text-slate-500">
          <ShieldAlert className="h-3.5 w-3.5 text-[#D97706]" />
          Toggle any corridor to trigger live Dijkstra & fleet re-planning
        </span>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] text-slate-600">
            <tr>
              <th className="px-4 py-2.5 font-semibold">Corridor ID</th>
              <th className="px-4 py-2.5 font-semibold">Segment Name</th>
              <th className="px-4 py-2.5 font-semibold">Distance / Base ETA</th>
              <th className="px-4 py-2.5 font-semibold">Flood Risk</th>
              <th className="px-4 py-2.5 font-semibold">Status</th>
              <th className="px-4 py-2.5 font-semibold text-right">Operator Override</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {roads.map((r) => {
              const badge =
                r.status === 'BLOCKED'
                  ? 'border-red-200 bg-red-50 text-[#DC2626]'
                  : r.status === 'RESTRICTED'
                    ? 'border-amber-200 bg-amber-50 text-[#B45309]'
                    : 'border-emerald-200 bg-emerald-50 text-[#047857]'
              return (
                <tr key={r.id} className="hover:bg-blue-50/40 transition-colors">
                  <td className="px-4 py-2.5 font-mono font-semibold text-[#1E40AF]">{r.id}</td>
                  <td className="px-4 py-2.5">
                    <div className="font-medium text-slate-900">{r.name}</div>
                    {r.closure_reason && (
                      <div className="text-[11px] text-[#B45309] mt-0.5">{r.closure_reason}</div>
                    )}
                  </td>
                  <td className="px-4 py-2.5 font-mono text-slate-700 tabular-nums">
                    {r.distance_km} km · {r.base_time_min} min
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-700">{r.flood_risk}</td>
                  <td className="px-4 py-2.5">
                    <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${badge}`}>
                      {r.status}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <div className="inline-flex rounded-lg border border-slate-200 bg-[#F8FAFC] p-0.5 text-[11px]">
                      {(['OPEN', 'RESTRICTED', 'BLOCKED'] as const).map((st) => (
                        <button
                          key={st}
                          type="button"
                          disabled={busy || r.status === st}
                          onClick={() => onUpdateRoad(r.id, st)}
                          className={`rounded px-2 py-1 font-medium transition cursor-pointer disabled:opacity-60 ${
                            r.status === st
                              ? 'bg-[#1E40AF] text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {st}
                        </button>
                      ))}
                    </div>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
