'use client'

import React from 'react'
import type { DeliveryPlan, EmergencyRequest } from '@/types/resqswarm'
import { AlertOctagon, PackageCheck, Route, Truck } from 'lucide-react'

interface DeliveryManagementProps {
  plan: DeliveryPlan | null
  requests: EmergencyRequest[]
}

export function DeliveryManagement({ plan, requests }: DeliveryManagementProps) {
  const assignments = plan?.assignments || []
  const shortages = plan?.shortages || []

  const statusPill = (status: string) => {
    switch (status) {
      case 'IN_TRANSIT':
      case 'APPROVED':
      case 'DELIVERED':
        return 'bg-emerald-50 text-[#047857] border-emerald-200'
      case 'PROPOSED':
        return 'bg-blue-50 text-[#1E40AF] border-blue-200'
      case 'RE_ROUTED':
        return 'bg-amber-50 text-[#B45309] border-amber-200'
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200'
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <div className="flex items-center gap-2">
            <Truck className="h-4 w-4 text-[#1E40AF]" />
            <h3 className="text-xs font-semibold text-slate-900">
              Delivery Assignments ({assignments.length})
            </h3>
          </div>
          {plan && (
            <span className="text-xs font-mono font-semibold text-[#047857]">
              Demand Fulfillment: {plan.total_demand_fulfillment_pct}%
            </span>
          )}
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-200 bg-[#F8FAFC] text-[11px] text-slate-600">
              <tr>
                <th className="px-4 py-2.5 font-semibold">Delivery ID</th>
                <th className="px-4 py-2.5 font-semibold">Destination</th>
                <th className="px-4 py-2.5 font-semibold">Supplier</th>
                <th className="px-4 py-2.5 font-semibold">Vehicle</th>
                <th className="px-4 py-2.5 font-semibold">Supplies</th>
                <th className="px-4 py-2.5 font-semibold">Route & ETA</th>
                <th className="px-4 py-2.5 font-semibold">Priority</th>
                <th className="px-4 py-2.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {assignments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-8 text-center text-slate-500">
                    No delivery assignments generated yet. Start the disaster simulation to optimize routes.
                  </td>
                </tr>
              ) : (
                assignments.map((a) => (
                  <tr key={a.id} className="hover:bg-blue-50/40 transition">
                    <td className="px-4 py-3 font-mono font-semibold text-[#1E40AF]">{a.id}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">{a.village_name}</td>
                    <td className="px-4 py-3 text-slate-700">{a.supplier_name}</td>
                    <td className="px-4 py-3 text-slate-700">
                      <div className="font-medium">{a.vehicle_name}</div>
                      <div className="text-[10px] font-mono text-slate-500">{a.load_weight_kg} kg load</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-slate-700">
                      {a.supplies.food_kg}kg food · {a.supplies.water_l}L water · {a.supplies.medicine_kits} med
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1 text-slate-800 font-mono text-[11px]">
                        <Route className="h-3 w-3 text-[#1E40AF] shrink-0" />
                        {a.route_road_ids.join(' → ')}
                      </div>
                      <div className="text-[10px] font-mono text-slate-500">
                        {a.total_distance_km} km · {a.estimated_time_min} min
                      </div>
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold text-[#B45309]">{a.priority_score}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold ${statusPill(a.status)}`}>
                        {a.status}
                      </span>
                      {(a.status === 'IN_TRANSIT' || a.status === 'DELIVERED') && (
                        <div className="mt-1.5 w-24">
                          <div className="h-1.5 w-full rounded-full bg-slate-100 overflow-hidden border border-slate-200">
                            <div
                              className={`h-full transition-all duration-300 ${
                                a.status === 'DELIVERED' ? 'bg-[#047857]' : 'bg-[#1E40AF]'
                              }`}
                              style={{ width: `${a.progress_pct ?? (a.status === 'DELIVERED' ? 100 : 0)}%` }}
                            />
                          </div>
                          <div className="text-[10px] font-mono text-slate-500 mt-0.5 tabular-nums">
                            {a.progress_pct ?? (a.status === 'DELIVERED' ? 100 : 0)}%
                          </div>
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
          <div className="flex items-center gap-2">
            <AlertOctagon className="h-4 w-4 text-[#DC2626]" />
            <h3 className="text-xs font-semibold text-slate-900">
              Honest Shortage & Deficit Report ({shortages.length})
            </h3>
          </div>
          {shortages.length === 0 ? (
            <p className="text-xs text-[#047857] font-medium">
              No unfulfilled demand detected in the active plan.
            </p>
          ) : (
            <div className="space-y-2 max-h-[260px] overflow-y-auto">
              {shortages.map((sh, i) => (
                <div key={i} className="rounded-lg border border-red-200 bg-red-50 p-2.5 text-xs space-y-1">
                  <div className="flex items-center justify-between font-semibold text-[#DC2626]">
                    <span>
                      {sh.village_name} · {sh.resource}
                    </span>
                    <span className="font-mono">-{sh.shortage_qty}</span>
                  </div>
                  <div className="text-[11px] text-slate-700 font-mono">
                    Requested: {sh.requested_qty} | Allocated: {sh.allocated_qty}
                  </div>
                  <div className="text-[11px] text-slate-600">{sh.reason}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
          <div className="flex items-center gap-2">
            <PackageCheck className="h-4 w-4 text-[#D97706]" />
            <h3 className="text-xs font-semibold text-slate-900">
              Demand Prioritisation Ranking
            </h3>
          </div>
          <div className="space-y-2 max-h-[260px] overflow-y-auto">
            {requests.map((r) => (
              <div key={r.id} className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-2.5 text-xs space-y-1">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-slate-900">
                    #{r.priority_rank || '-'} {r.village_name} ({r.id})
                  </span>
                  <span className="font-mono font-semibold text-[#1E40AF]">Score: {r.priority_score}</span>
                </div>
                <div className="text-[11px] text-slate-600">{r.priority_reason || 'Awaiting prioritisation agent'}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
