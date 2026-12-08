'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from 'next/navigation'
import { Command } from 'cmdk'
import { Compass, Cpu, Home, MapPin, Search, ShieldCheck, Activity } from 'lucide-react'

const QUICK_CITIES = [
  { label: 'Hyderabad, Telangana', slug: 'hyderabad' },
  { label: 'Chennai, Tamil Nadu', slug: 'chennai' },
  { label: 'Visakhapatnam, Andhra Pradesh', slug: 'visakhapatnam' },
  { label: 'Mumbai, Maharashtra', slug: 'mumbai' },
  { label: 'Vijayawada, Andhra Pradesh', slug: 'vijayawada' },
]

export function CommandPalette() {
  const [open, setOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    const down = (e: KeyboardEvent) => {
      if ((e.key === 'k' || e.key === 'K') && (e.metaKey || e.ctrlKey)) {
        e.preventDefault()
        setOpen((o) => !o)
      }
      if (e.key === 'Escape') setOpen(false)
    }
    const openCustom = () => setOpen(true)
    document.addEventListener('keydown', down)
    window.addEventListener('resq-open-cmd', openCustom)
    return () => {
      document.removeEventListener('keydown', down)
      window.removeEventListener('resq-open-cmd', openCustom)
    }
  }, [])

  if (!open) return null

  const go = (path: string) => {
    setOpen(false)
    router.push(path)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-slate-900/35 backdrop-blur-[2px] pt-[14vh] px-4"
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-lg overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <Command label="ResQSwarm Command Palette" className="w-full">
          <div className="flex items-center border-b border-slate-200 px-3.5">
            <Search className="h-4 w-4 text-slate-400 mr-2.5 shrink-0" />
            <Command.Input
              autoFocus
              placeholder="Jump to a city, AI Operations, or Integration Health..."
              className="w-full py-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none bg-transparent"
            />
            <kbd className="rounded border border-slate-200 bg-slate-50 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">
              ESC
            </kbd>
          </div>

          <Command.List className="max-h-72 overflow-y-auto p-2 text-xs">
            <Command.Empty className="py-6 text-center text-slate-500">
              No matching command or city.
            </Command.Empty>

            <Command.Group heading="Navigation" className="px-2 py-1 text-[11px] font-semibold text-slate-500">
              <Command.Item
                onSelect={() => go('/')}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-slate-800 aria-selected:bg-blue-50 aria-selected:text-[#1E40AF] cursor-pointer"
              >
                <Home className="h-4 w-4" /> Public Landing Page
              </Command.Item>
              <Command.Item
                onSelect={() => go('/city')}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-slate-800 aria-selected:bg-blue-50 aria-selected:text-[#1E40AF] cursor-pointer"
              >
                <Compass className="h-4 w-4" /> Search Any City
              </Command.Item>
              <Command.Item
                onSelect={() => go('/operations')}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-slate-800 aria-selected:bg-blue-50 aria-selected:text-[#1E40AF] cursor-pointer"
              >
                <Cpu className="h-4 w-4" /> AI Operations & Logistics Centre
              </Command.Item>
            </Command.Group>

            <Command.Group heading="Live City Intelligence" className="mt-1 px-2 py-1 text-[11px] font-semibold text-slate-500">
              {QUICK_CITIES.map((c) => (
                <Command.Item
                  key={c.slug}
                  onSelect={() => go(`/city/${c.slug}`)}
                  className="flex items-center justify-between rounded-lg px-2.5 py-2 text-slate-800 aria-selected:bg-blue-50 aria-selected:text-[#1E40AF] cursor-pointer"
                >
                  <span className="flex items-center gap-2.5">
                    <MapPin className="h-3.5 w-3.5 text-[#1E40AF]" />
                    {c.label}
                  </span>
                  <span className="font-mono text-[10px] text-slate-400">/city/{c.slug}</span>
                </Command.Item>
              ))}
            </Command.Group>

            <Command.Group heading="System" className="mt-1 px-2 py-1 text-[11px] font-semibold text-slate-500">
              <Command.Item
                onSelect={() => go('/operations')}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-slate-800 aria-selected:bg-blue-50 aria-selected:text-[#1E40AF] cursor-pointer"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-[#047857]" /> Human-in-the-Loop Dispatch Gate
              </Command.Item>
              <Command.Item
                onSelect={() => go('/operations')}
                className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-slate-800 aria-selected:bg-blue-50 aria-selected:text-[#1E40AF] cursor-pointer"
              >
                <Activity className="h-3.5 w-3.5 text-[#D97706]" /> Live Disruption & Re-planning
              </Command.Item>
            </Command.Group>
          </Command.List>
        </Command>
      </div>
    </div>
  )
}
