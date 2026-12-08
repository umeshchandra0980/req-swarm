'use client'

import React, { useEffect, useRef, useState } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { OperationalState } from '@/types/resqswarm'
import { Layers, ShieldAlert } from 'lucide-react'

interface OperationsMapProps {
  state: OperationalState
}

export default function OperationsMap({ state }: OperationsMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerGroupRef = useRef<L.LayerGroup | null>(null)

  const [showRoads, setShowRoads] = useState(true)
  const [showRoutes, setShowRoutes] = useState(true)
  const [showVehicles, setShowVehicles] = useState(true)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return

    const map = L.map(containerRef.current, {
      center: [16.65, 81.65],
      zoom: 10,
      zoomControl: true,
    })

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors | Simulated Disaster Overlay',
      maxZoom: 18,
    }).addTo(map)

    const group = L.layerGroup().addTo(map)
    mapRef.current = map
    layerGroupRef.current = group

    return () => {
      map.remove()
      mapRef.current = null
      layerGroupRef.current = null
    }
  }, [])

  useEffect(() => {
    const group = layerGroupRef.current
    if (!group) return
    group.clearLayers()

    if (showRoads) {
      for (const road of state.roads) {
        const isBlocked = road.status === 'BLOCKED'
        const isRestricted = road.status === 'RESTRICTED'
        const color = isBlocked ? '#DC2626' : isRestricted ? '#D97706' : '#64748B'
        const poly = L.polyline(road.coordinates, {
          color,
          weight: isBlocked ? 4 : isRestricted ? 3 : 2,
          opacity: isBlocked ? 0.95 : 0.55,
          dashArray: isBlocked ? '8, 6' : isRestricted ? '5, 5' : undefined,
        })
        poly.bindPopup(
          `<div style="font-family:monospace;font-size:12px;">
            <strong>${road.id}: ${road.name}</strong><br/>
            Status: <span style="color:${color};font-weight:700">${road.status}</span><br/>
            Distance: ${road.distance_km} km | Base Time: ${road.base_time_min} min<br/>
            Flood Risk: ${road.flood_risk}<br/>
            ${road.closure_reason ? `<em>${road.closure_reason}</em>` : ''}
          </div>`
        )
        poly.addTo(group)
      }
    }

    if (showRoutes && state.current_plan) {
      for (const a of state.current_plan.assignments) {
        if (!a.route_coordinates || a.route_coordinates.length < 2) continue
        const routeColor = a.status === 'IN_TRANSIT' || a.status === 'DELIVERED' ? '#047857' : '#1E40AF'
        const routeLine = L.polyline(a.route_coordinates, {
          color: routeColor,
          weight: 5,
          opacity: 0.9,
        })
        routeLine.bindPopup(
          `<div style="font-family:monospace;font-size:12px;">
            <strong>${a.id} (${a.status})</strong><br/>
            ${a.supplier_name} &rarr; ${a.village_name}<br/>
            Vehicle: ${a.vehicle_name}<br/>
            Distance: ${a.total_distance_km} km | ETA: ${a.estimated_time_min} min<br/>
            Corridors: ${a.route_road_ids.join(' → ')}
          </div>`
        )
        routeLine.addTo(group)
      }
    }

    for (const s of state.suppliers) {
      const supColor = s.status === 'ACTIVE' ? '#047857' : s.status === 'LOW_STOCK' ? '#D97706' : '#DC2626'
      const marker = L.circleMarker([s.lat, s.lng], {
        radius: 8,
        color: '#ffffff',
        weight: 2,
        fillColor: supColor,
        fillOpacity: 0.95,
      })
      marker.bindTooltip(`${s.id} · ${s.name}`, { direction: 'top', offset: [0, -6] })
      marker.bindPopup(
        `<div style="font-family:monospace;font-size:12px;">
          <strong>${s.name} (${s.location_name})</strong><br/>
          Status: ${s.status} [SIMULATED]<br/>
          Food: ${s.inventory.food_kg} kg | Water: ${s.inventory.water_l} L | Med: ${s.inventory.medicine_kits} kits
        </div>`
      )
      marker.addTo(group)
    }

    for (const v of state.villages) {
      const vColor =
        v.status === 'CRITICAL'
          ? '#DC2626'
          : v.status === 'ISOLATED'
            ? '#EA580C'
            : v.status === 'SEVERE'
              ? '#D97706'
              : '#047857'

      L.circleMarker([v.lat, v.lng], {
        radius: 18,
        color: vColor,
        weight: 1.5,
        fillColor: vColor,
        fillOpacity: 0.16,
      }).addTo(group)

      const marker = L.circleMarker([v.lat, v.lng], {
        radius: 9,
        color: '#ffffff',
        weight: 2,
        fillColor: vColor,
        fillOpacity: 0.95,
      })
      marker.bindTooltip(`${v.id} · ${v.name} (${v.status})`, { direction: 'bottom', offset: [0, 8] })
      marker.bindPopup(
        `<div style="font-family:monospace;font-size:12px;">
          <strong>${v.name}</strong><br/>
          Severity: <span style="color:${vColor};font-weight:700">${v.status}</span><br/>
          Population Affected: ${v.population_affected.toLocaleString()}<br/>
          Flood Depth: ${v.flood_depth_m} m [SIMULATED]
        </div>`
      )
      marker.addTo(group)
    }

    if (showVehicles) {
      for (const veh of state.vehicles) {
        const bg =
          veh.status === 'UNAVAILABLE'
            ? '#DC2626'
            : veh.status === 'IN_TRANSIT'
              ? '#047857'
              : veh.status === 'ASSIGNED'
                ? '#1E40AF'
                : '#475569'
        const icon = L.divIcon({
          className: 'resq-vehicle-pin',
          html: `<div style="background:${bg};color:#ffffff;font-weight:700;font-size:10px;padding:2px 6px;border-radius:4px;border:1.5px solid #fff;white-space:nowrap;box-shadow:0 2px 6px rgba(15,23,42,0.35);">${veh.id}</div>`,
          iconSize: [52, 20],
          iconAnchor: [26, 10],
        })
        const m = L.marker([veh.lat, veh.lng], { icon })
        m.bindPopup(
          `<div style="font-family:monospace;font-size:12px;">
            <strong>${veh.id}: ${veh.name}</strong><br/>
            Status: ${veh.status}<br/>
            Capacity: ${veh.capacity_kg} kg | Flood-Capable: ${veh.flood_capable ? 'YES' : 'NO'}<br/>
            Source: ${veh.data_source}
          </div>`
        )
        m.addTo(group)
      }
    }
  }, [state, showRoads, showRoutes, showVehicles])

  return (
    <div className="relative flex flex-col rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <Layers className="h-4 w-4 text-[#1E40AF]" />
          <h2 className="text-sm font-semibold text-slate-900">
            Live Operations Geospatial Map
          </h2>
          <span className="inline-flex items-center gap-1 rounded bg-amber-50 px-2 py-0.5 text-[10px] font-semibold text-[#B45309] border border-amber-200">
            <ShieldAlert className="h-3 w-3" />
            SIMULATED TELEMETRY · OSM
          </span>
        </div>

        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setShowRoads((v) => !v)}
            className={`rounded px-2.5 py-1 border transition cursor-pointer ${
              showRoads
                ? 'border-blue-300 bg-blue-50 text-[#1E40AF] font-medium'
                : 'border-slate-200 bg-white text-slate-500'
            }`}
          >
            Roads
          </button>
          <button
            type="button"
            onClick={() => setShowRoutes((v) => !v)}
            className={`rounded px-2.5 py-1 border transition cursor-pointer ${
              showRoutes
                ? 'border-blue-300 bg-blue-50 text-[#1E40AF] font-medium'
                : 'border-slate-200 bg-white text-slate-500'
            }`}
          >
            Planned Routes
          </button>
          <button
            type="button"
            onClick={() => setShowVehicles((v) => !v)}
            className={`rounded px-2.5 py-1 border transition cursor-pointer ${
              showVehicles
                ? 'border-emerald-300 bg-emerald-50 text-[#047857] font-medium'
                : 'border-slate-200 bg-white text-slate-500'
            }`}
          >
            Fleet
          </button>
        </div>
      </div>

      <div className="relative h-[430px] w-full resq-light-map">
        <div ref={containerRef} className="h-full w-full" />
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-white/95 px-3 py-1.5 text-[11px] text-slate-700 shadow-sm">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" /> Critical Village
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#047857]" /> Supplier Depot
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 bg-[#1E40AF]" /> Planned Route
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-[#DC2626]" /> Blocked Road
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-[#D97706]" /> Restricted
          </span>
        </div>
      </div>
    </div>
  )
}
