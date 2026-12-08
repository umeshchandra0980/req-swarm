'use client'

import React, { useEffect, useRef } from 'react'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

export interface HeroCityPin {
  id: string
  name: string
  state: string
  lat: number
  lng: number
  tag: string
  color: string
}

export const HERO_CITIES: HeroCityPin[] = [
  { id: 'HYD', name: 'Hyderabad', state: 'Telangana', lat: 17.385, lng: 78.4867, tag: 'Live City Intel', color: '#1E40AF' },
  { id: 'VJA', name: 'Godavari Delta', state: 'Andhra Pradesh', lat: 16.5449, lng: 81.65, tag: 'Flood Sim Hub', color: '#D97706' },
  { id: 'MAA', name: 'Chennai', state: 'Tamil Nadu', lat: 13.0827, lng: 80.2707, tag: 'Coastal Watch', color: '#047857' },
  { id: 'BOM', name: 'Mumbai', state: 'Maharashtra', lat: 19.076, lng: 72.8777, tag: 'Monsoon Monitor', color: '#1E40AF' },
  { id: 'VTZ', name: 'Visakhapatnam', state: 'Andhra Pradesh', lat: 17.6868, lng: 83.2185, tag: 'Cyclone Corridor', color: '#DC2626' },
]

interface HeroLiveMapProps {
  selected: HeroCityPin
  onSelect: (city: HeroCityPin) => void
}

export default function HeroLiveMap({ selected, onSelect }: HeroLiveMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null)
  const mapRef = useRef<L.Map | null>(null)
  const layerRef = useRef<L.LayerGroup | null>(null)

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return
    const map = L.map(containerRef.current, {
      center: [17.2, 79.2],
      zoom: 5,
      zoomControl: false,
      attributionControl: false,
    })
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 18,
    }).addTo(map)
    const group = L.layerGroup().addTo(map)
    mapRef.current = map
    layerRef.current = group

    return () => {
      map.remove()
      mapRef.current = null
      layerRef.current = null
    }
  }, [])

  useEffect(() => {
    const map = mapRef.current
    const group = layerRef.current
    if (!map || !group) return

    group.clearLayers()
    map.flyTo([selected.lat, selected.lng], 6, { duration: 0.75 })

    // Draw subtle corridor arcs between Hyderabad & coastal hubs
    const hyd = HERO_CITIES[0]
    for (const c of HERO_CITIES.slice(1)) {
      L.polyline(
        [
          [hyd.lat, hyd.lng],
          [c.lat, c.lng],
        ],
        {
          color: c.id === selected.id ? '#1E40AF' : '#94A3B8',
          weight: c.id === selected.id ? 2.5 : 1.2,
          dashArray: '5, 5',
          opacity: c.id === selected.id ? 0.9 : 0.45,
        }
      ).addTo(group)
    }

    for (const c of HERO_CITIES) {
      const isSel = c.id === selected.id
      if (isSel) {
        L.circle([c.lat, c.lng], {
          radius: 95000,
          color: c.color,
          weight: 1.5,
          fillColor: c.color,
          fillOpacity: 0.12,
        }).addTo(group)
      }

      const marker = L.circleMarker([c.lat, c.lng], {
        radius: isSel ? 9 : 6,
        color: '#ffffff',
        weight: 2,
        fillColor: c.color,
        fillOpacity: 0.95,
      })
      marker.bindTooltip(`${c.name} · ${c.tag}`, {
        permanent: isSel,
        direction: 'top',
        offset: [0, -8],
      })
      marker.on('click', () => onSelect(c))
      marker.addTo(group)
    }
  }, [selected, onSelect])

  return (
    <div className="relative h-[320px] w-full rounded-xl overflow-hidden border border-slate-200 resq-light-map">
      <div ref={containerRef} className="h-full w-full" />
    </div>
  )
}
