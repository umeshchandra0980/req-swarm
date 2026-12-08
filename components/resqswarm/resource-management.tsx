'use client'

import React, { useState } from 'react'
import type { OperationalState } from '@/types/resqswarm'
import { PackagePlus, PlusCircle, Truck, AlertCircle } from 'lucide-react'

interface ResourceManagementProps {
  state: OperationalState
  busy: boolean
  onAddSupplier: (payload: {
    name: string
    location_name: string
    lat: number
    lng: number
    food_kg: number
    water_l: number
    medicine_kits: number
  }) => void
  onUpdateSupplier: (id: string, payload: { food_kg?: number; water_l?: number; medicine_kits?: number }) => void
  onAddVehicle: (payload: {
    name: string
    vehicle_type: string
    capacity_kg: number
    speed_kmh: number
    flood_capable: boolean
    current_location_id: string
  }) => void
  onToggleVehicleStatus: (id: string, nextStatus: string) => void
  onCreateRequest: (payload: {
    village_id: string
    urgency: number
    food_kg: number
    water_l: number
    medicine_kits: number
  }) => void
}

export function ResourceManagement({
  state,
  busy,
  onAddSupplier,
  onUpdateSupplier,
  onAddVehicle,
  onToggleVehicleStatus,
  onCreateRequest,
}: ResourceManagementProps) {
  const [supName, setSupName] = useState('')
  const [supLoc, setSupLoc] = useState('')
  const [supFood, setSupFood] = useState(400)
  const [supWater, setSupWater] = useState(600)
  const [supMed, setSupMed] = useState(80)

  const [vehName, setVehName] = useState('')
  const [vehCap, setVehCap] = useState(700)
  const [vehFlood, setVehFlood] = useState(true)

  const [reqVillage, setReqVillage] = useState(state.villages[0]?.id || 'V1')
  const [reqUrgency, setReqUrgency] = useState(0.9)
  const [reqFood, setReqFood] = useState(200)
  const [reqWater, setReqWater] = useState(300)
  const [reqMed, setReqMed] = useState(40)

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
      {/* Suppliers */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
          <PackagePlus className="h-4 w-4 text-[#047857]" />
          <h3 className="text-xs font-semibold text-slate-900">
            Suppliers & Inventory ({state.suppliers.length})
          </h3>
        </div>

        <div className="space-y-2 max-h-[260px] overflow-y-auto">
          {state.suppliers.map((s) => (
            <div key={s.id} className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-2.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">
                  {s.id} · {s.name}
                </span>
                <span className="text-[10px] font-mono font-semibold text-[#047857]">{s.status}</span>
              </div>
              <div className="font-mono text-[11px] text-slate-600">
                Food: {s.inventory.food_kg}kg · Water: {s.inventory.water_l}L · Med: {s.inventory.medicine_kits}
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() =>
                  onUpdateSupplier(s.id, {
                    food_kg: s.inventory.food_kg + 250,
                    water_l: s.inventory.water_l + 400,
                    medicine_kits: s.inventory.medicine_kits + 40,
                  })
                }
                className="rounded border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-medium text-[#047857] hover:bg-emerald-100 cursor-pointer disabled:opacity-50"
              >
                + Restock Depot (+250kg / +400L / +40 med)
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!supName.trim()) return
            onAddSupplier({
              name: supName.trim(),
              location_name: supLoc.trim() || 'Regional Hub',
              lat: 16.78,
              lng: 81.62,
              food_kg: supFood,
              water_l: supWater,
              medicine_kits: supMed,
            })
            setSupName('')
            setSupLoc('')
          }}
          className="space-y-2 border-t border-slate-200 pt-3 text-xs"
        >
          <div className="font-semibold text-slate-900">Add New Supplier</div>
          <input
            type="text"
            placeholder="Supplier Name (e.g. Red Cross Depot)"
            value={supName}
            onChange={(e) => setSupName(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900"
          />
          <input
            type="text"
            placeholder="Location (e.g. Rajahmundry)"
            value={supLoc}
            onChange={(e) => setSupLoc(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900"
          />
          <div className="grid grid-cols-3 gap-2">
            <input type="number" value={supFood} onChange={(e) => setSupFood(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-900" title="Food kg" />
            <input type="number" value={supWater} onChange={(e) => setSupWater(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-900" title="Water L" />
            <input type="number" value={supMed} onChange={(e) => setSupMed(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-900" title="Med kits" />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#047857] px-3 py-1.5 font-semibold text-white hover:bg-emerald-800 cursor-pointer disabled:opacity-50"
          >
            <PlusCircle className="h-3.5 w-3.5" /> Add Supplier
          </button>
        </form>
      </div>

      {/* Fleet */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
          <Truck className="h-4 w-4 text-[#1E40AF]" />
          <h3 className="text-xs font-semibold text-slate-900">
            Vehicle Fleet ({state.vehicles.length})
          </h3>
        </div>

        <div className="space-y-2 max-h-[260px] overflow-y-auto">
          {state.vehicles.map((v) => (
            <div key={v.id} className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-2.5 text-xs space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">
                  {v.id} · {v.name}
                </span>
                <span className={`text-[10px] font-mono font-semibold ${v.status === 'UNAVAILABLE' ? 'text-[#DC2626]' : 'text-[#1E40AF]'}`}>
                  {v.status}
                </span>
              </div>
              <div className="font-mono text-[11px] text-slate-600">
                Cap: {v.capacity_kg} kg · Speed: {v.speed_kmh} km/h · Flood: {v.flood_capable ? 'YES' : 'NO'}
              </div>
              <button
                type="button"
                disabled={busy}
                onClick={() => onToggleVehicleStatus(v.id, v.status === 'UNAVAILABLE' ? 'AVAILABLE' : 'UNAVAILABLE')}
                className="rounded border border-blue-200 bg-blue-50 px-2 py-1 text-[11px] font-medium text-[#1E40AF] hover:bg-blue-100 cursor-pointer disabled:opacity-50"
              >
                {v.status === 'UNAVAILABLE' ? 'Restore to AVAILABLE' : 'Mark UNAVAILABLE'}
              </button>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!vehName.trim()) return
            onAddVehicle({
              name: vehName.trim(),
              vehicle_type: vehFlood ? 'AMPHIBIOUS_4X4' : 'CARGO_TRUCK',
              capacity_kg: vehCap,
              speed_kmh: 45,
              flood_capable: vehFlood,
              current_location_id: state.suppliers[0]?.id || 'S1',
            })
            setVehName('')
          }}
          className="space-y-2 border-t border-slate-200 pt-3 text-xs"
        >
          <div className="font-semibold text-slate-900">Register Vehicle</div>
          <input
            type="text"
            placeholder="Vehicle Name (e.g. Rescue Hovercraft)"
            value={vehName}
            onChange={(e) => setVehName(e.target.value)}
            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900"
          />
          <div className="flex items-center gap-2">
            <input type="number" value={vehCap} onChange={(e) => setVehCap(Number(e.target.value))} className="w-28 rounded border border-slate-300 bg-white px-2 py-1 text-slate-900" title="Capacity kg" />
            <label className="flex items-center gap-1.5 text-slate-700">
              <input type="checkbox" checked={vehFlood} onChange={(e) => setVehFlood(e.target.checked)} />
              Flood-Capable
            </label>
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#1E40AF] px-3 py-1.5 font-semibold text-white hover:bg-blue-800 cursor-pointer disabled:opacity-50"
          >
            <PlusCircle className="h-3.5 w-3.5" /> Register Vehicle
          </button>
        </form>
      </div>

      {/* Emergency Requests */}
      <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-4 shadow-xs">
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2.5">
          <AlertCircle className="h-4 w-4 text-[#D97706]" />
          <h3 className="text-xs font-semibold text-slate-900">
            Emergency Requests ({state.requests.length})
          </h3>
        </div>

        <div className="space-y-2 max-h-[260px] overflow-y-auto">
          {state.requests.map((r) => (
            <div key={r.id} className="rounded-lg border border-slate-200 bg-[#F8FAFC] p-2.5 text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-900">
                  {r.id} · {r.village_name}
                </span>
                <span className="text-[10px] font-mono font-semibold text-[#B45309]">{r.status}</span>
              </div>
              <div className="font-mono text-[11px] text-slate-600">
                Urgency: {r.urgency.toFixed(2)} · Food: {r.requested.food_kg}kg · Water: {r.requested.water_l}L · Med: {r.requested.medicine_kits}
              </div>
            </div>
          ))}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            onCreateRequest({
              village_id: reqVillage,
              urgency: reqUrgency,
              food_kg: reqFood,
              water_l: reqWater,
              medicine_kits: reqMed,
            })
          }}
          className="space-y-2 border-t border-slate-200 pt-3 text-xs"
        >
          <div className="font-semibold text-slate-900">Create Emergency Request</div>
          <select value={reqVillage} onChange={(e) => setReqVillage(e.target.value)} className="w-full rounded border border-slate-300 bg-white px-2.5 py-1.5 text-slate-900">
            {state.villages.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.status})
              </option>
            ))}
          </select>
          <div className="flex items-center justify-between gap-2">
            <span className="text-slate-600">Urgency: {reqUrgency.toFixed(2)}</span>
            <input type="range" min="0.2" max="1.0" step="0.05" value={reqUrgency} onChange={(e) => setReqUrgency(Number(e.target.value))} className="flex-1" />
          </div>
          <div className="grid grid-cols-3 gap-2">
            <input type="number" value={reqFood} onChange={(e) => setReqFood(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-900" title="Food kg" />
            <input type="number" value={reqWater} onChange={(e) => setReqWater(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-900" title="Water L" />
            <input type="number" value={reqMed} onChange={(e) => setReqMed(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1 text-slate-900" title="Med kits" />
          </div>
          <button
            type="submit"
            disabled={busy}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-[#D97706] px-3 py-1.5 font-semibold text-white hover:bg-amber-700 cursor-pointer disabled:opacity-50"
          >
            <PlusCircle className="h-3.5 w-3.5" /> Submit Request & Trigger Swarm
          </button>
        </form>
      </div>
    </div>
  )
}
