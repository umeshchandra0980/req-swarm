'use client'

import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'
import type { CityIntelligenceBundle } from '@/types/resqswarm'
import { MapPin } from 'lucide-react'

export default function CityMap({ bundle }: { bundle: CityIntelligenceBundle }) {
  const ref = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)

  useEffect(() => {
    if (!ref.current || mapRef.current) return
    const map = L.map(ref.current, {
      center: [bundle.lat, bundle.lng],
      zoom: 12,
      zoomControl: true,
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 18,
    }).addTo(map)
    mapRef.current = map

    return () => {
      map.remove()
      mapRef.current = null
    }
  }, [bundle.lat, bundle.lng])

  useEffect(() => {
    const map = mapRef.current
    if (!map) return
    map.setView([bundle.lat, bundle.lng], 12)

    const layer = L.layerGroup().addTo(map)

    if (bundle.boundingbox && bundle.boundingbox.length === 4) {
      const [s, n, w, e] = bundle.boundingbox
      L.rectangle(
        [
          [s, w],
          [n, e],
        ],
        { color: '#1E40AF', weight: 1.5, fillColor: '#1E40AF', fillOpacity: 0.05, dashArray: '5,5' }
      ).addTo(layer)
    }

    const hasHigh = bundle.risk_assessments.some((r) => r.risk_category === 'HIGH')
    const hasMod = bundle.risk_assessments.some((r) => r.risk_category === 'MODERATE')
    const ringColor = hasHigh ? '#DC2626' : hasMod ? '#D97706' : '#047857'

    L.circle([bundle.lat, bundle.lng], {
      radius: 4500,
      color: ringColor,
      weight: 1.5,
      fillColor: ringColor,
      fillOpacity: 0.09,
    })
      .bindPopup(
        `<div style="font-family:monospace;font-size:12px;"><strong>${bundle.city} Weather Zone</strong><br/>${bundle.weather.current.condition} · ${bundle.weather.current.temperature_c}°C</div>`
      )
      .addTo(layer)

    L.circleMarker([bundle.lat, bundle.lng], {
      radius: 8,
      color: '#ffffff',
      weight: 2,
      fillColor: '#1E40AF',
      fillOpacity: 1,
    })
      .bindTooltip(`${bundle.city} Center`, { direction: 'top' })
      .addTo(layer)

    for (const f of bundle.facilities) {
      const color =
        f.type === 'hospital' ? '#DC2626' : f.type === 'fire_station' ? '#D97706' : '#1E40AF'
      L.circleMarker([f.lat, f.lng], {
        radius: 5.5,
        color: '#ffffff',
        weight: 1.5,
        fillColor: color,
        fillOpacity: 0.95,
      })
        .bindPopup(
          `<div style="font-family:monospace;font-size:12px;"><strong>${f.name}</strong><br/>Type: ${f.type.replace('_', ' ')}<br/>Source: ${f.source}</div>`
        )
        .addTo(layer)
    }

    return () => {
      layer.remove()
    }
  }, [bundle])

  return (
    <div className="rounded-xl border border-slate-200 bg-white overflow-hidden shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-4 py-2.5">
        <div className="flex items-center gap-2">
          <MapPin className="h-4 w-4 text-[#1E40AF]" />
          <h3 className="text-sm font-semibold text-slate-900">
            Interactive City Map & Emergency Facilities
          </h3>
        </div>
        <span className="font-mono text-[11px] text-slate-500">
          {bundle.facilities.length} OSM facilities · {bundle.lat.toFixed(4)}, {bundle.lng.toFixed(4)}
        </span>
      </div>
      <div className="relative h-[380px] w-full resq-light-map">
        <div ref={ref} className="h-full w-full" />
        <div className="pointer-events-none absolute bottom-3 left-3 z-[400] flex flex-wrap gap-3 rounded-lg border border-slate-200 bg-white/95 px-3 py-1.5 text-[11px] text-slate-700 shadow-sm">
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#DC2626]" /> Hospital
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#D97706]" /> Fire Station
          </span>
          <span className="flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-[#1E40AF]" /> Police / Center
          </span>
        </div>
      </div>
    </div>
  )
}
