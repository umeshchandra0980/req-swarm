'use client'

import React from 'react'
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import type { OperationalState } from '@/types/resqswarm'
import { BarChart3 } from 'lucide-react'

export function SupplyAnalytics({ state }: { state: OperationalState }) {
  const totalSupplyFood = state.suppliers.reduce((sum, s) => sum + s.inventory.food_kg, 0)
  const totalSupplyWater = state.suppliers.reduce((sum, s) => sum + s.inventory.water_l, 0)
  const totalSupplyMed = state.suppliers.reduce((sum, s) => sum + s.inventory.medicine_kits, 0)

  const totalReqFood = state.requests.reduce((sum, r) => sum + r.requested.food_kg, 0)
  const totalReqWater = state.requests.reduce((sum, r) => sum + r.requested.water_l, 0)
  const totalReqMed = state.requests.reduce((sum, r) => sum + r.requested.medicine_kits, 0)

  const chartData = [
    { name: 'Food (kg)', Available: totalSupplyFood, Requested: totalReqFood },
    { name: 'Water (L)', Available: totalSupplyWater, Requested: totalReqWater },
    { name: 'Med Kits', Available: totalSupplyMed, Requested: totalReqMed },
  ]

  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3 shadow-xs">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-4 w-4 text-[#1E40AF]" />
          <h3 className="text-xs font-semibold text-slate-900">
            Supply vs Emergency Demand Balance
          </h3>
        </div>
        <span className="text-[11px] font-mono text-slate-500">Deterministic Audit</span>
      </div>
      <div className="h-[220px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 8, right: 12, left: 0, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
            <XAxis dataKey="name" stroke="#475569" fontSize={11} />
            <YAxis stroke="#475569" fontSize={11} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E2E8F0',
                color: '#0F172A',
                fontSize: '12px',
              }}
            />
            <Legend wrapperStyle={{ fontSize: '11px' }} />
            <Bar dataKey="Available" fill="#047857" radius={[4, 4, 0, 0]} />
            <Bar dataKey="Requested" fill="#D97706" radius={[4, 4, 0, 0]} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
