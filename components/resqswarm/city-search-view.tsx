'use client'

import React, { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { resqApi } from '@/lib/resqswarm-api'
import type { CitySearchResult } from '@/types/resqswarm'
import { ArrowLeft, Compass, Cpu, Loader2, LocateFixed, MapPin, Search } from 'lucide-react'

const SUGGESTED_CITIES = [
  { city: 'Hyderabad', state: 'Telangana', country: 'India' },
  { city: 'Visakhapatnam', state: 'Andhra Pradesh', country: 'India' },
  { city: 'Chennai', state: 'Tamil Nadu', country: 'India' },
  { city: 'Mumbai', state: 'Maharashtra', country: 'India' },
  { city: 'Vijayawada', state: 'Andhra Pradesh', country: 'India' },
]

export function CitySearchView() {
  const router = useRouter()
  const [query, setQuery] = useState('')
  const [stateInput, setStateInput] = useState('')
  const [countryInput, setCountryInput] = useState('India')
  const [suggestions, setSuggestions] = useState<CitySearchResult[]>([])
  const [recent, setRecent] = useState<Array<{ city: string; state: string; country: string; slug: string }>>([])
  const [searching, setSearching] = useState(false)
  const [analyzing, setAnalyzing] = useState<string | null>(null)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('resqswarm_recent_cities')
      if (saved) setRecent(JSON.parse(saved))
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    const q = query.trim()
    if (q.length < 2) {
      setSuggestions([])
      return
    }
    const timer = setTimeout(async () => {
      setSearching(true)
      try {
        const res = await resqApi.searchCities(q, countryInput || undefined)
        setSuggestions(res.results || [])
      } catch {
        setSuggestions([])
      } finally {
        setSearching(false)
      }
    }, 350)
    return () => clearTimeout(timer)
  }, [query, countryInput])

  const launchAnalysis = async (city: string, state: string, country: string) => {
    setAnalyzing(city)
    setError(null)
    try {
      const bundle = await resqApi.analyzeCity({ city, state, country })
      try {
        sessionStorage.setItem(`resqswarm_city_${bundle.slug}`, JSON.stringify(bundle))
      } catch {
        // ignore
      }
      const entry = { city: bundle.city, state: bundle.state, country: bundle.country, slug: bundle.slug }
      const nextRecent = [entry, ...recent.filter((r) => r.slug !== entry.slug)].slice(0, 5)
      setRecent(nextRecent)
      try {
        localStorage.setItem('resqswarm_recent_cities', JSON.stringify(nextRecent))
      } catch {
        // ignore
      }
      router.push(`/city/${bundle.slug}`)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to analyze city')
      setAnalyzing(null)
    }
  }

  const handleCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser.')
      return
    }
    setAnalyzing('Current Location')
    setError(null)
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const rev = await resqApi.reverseGeocode(pos.coords.latitude, pos.coords.longitude)
          if (rev.found) {
            await launchAnalysis(rev.city, rev.state, rev.country)
          } else {
            setError('Could not resolve your city from coordinates.')
            setAnalyzing(null)
          }
        } catch (err) {
          setError(err instanceof Error ? err.message : 'Location lookup failed')
          setAnalyzing(null)
        }
      },
      (err) => {
        setError(`Location permission denied or unavailable: ${err.message}`)
        setAnalyzing(null)
      }
    )
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto max-w-[1100px] px-5 py-3.5 flex items-center justify-between">
          <Link href="/" className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900">
            <ArrowLeft className="h-4 w-4" />
            Back to ResQSwarm
          </Link>
          <Link
            href="/operations"
            className="rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-[#1E40AF] hover:border-blue-300"
          >
            AI Operations Centre
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[920px] px-5 py-12 space-y-8">
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-[#1E40AF] text-sm font-semibold">
            <Compass className="h-4 w-4" />
            Live City Intelligence
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-slate-900">
            Explore Your City&apos;s Risk & Preparedness
          </h1>
          <p className="text-sm text-slate-600">
            Search any city to retrieve real-time weather, official CAP warnings, nearby emergency
            facilities, and a LangGraph + Groq AI intelligence briefing.
          </p>
        </div>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700">
            {error}
          </div>
        )}

        {analyzing && (
          <div className="rounded-xl border border-blue-200 bg-blue-50 px-5 py-4 flex items-center gap-3 text-sm text-blue-900">
            <Loader2 className="h-5 w-5 animate-spin text-[#1E40AF] shrink-0" />
            <div>
              <div className="font-semibold">Analyzing {analyzing}...</div>
              <div className="text-xs text-blue-700">
                Geocoding via Nominatim → Fetching Open-Meteo & NDMA SACHET → Querying Overpass facilities → Running Groq LangGraph Agents
              </div>
            </div>
          </div>
        )}

        <form
          onSubmit={(e) => {
            e.preventDefault()
            if (!query.trim()) return
            launchAnalysis(query.trim(), stateInput.trim(), countryInput.trim())
          }}
          className="rounded-2xl border border-slate-200 bg-white p-5 space-y-4 shadow-sm"
        >
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            <div className="md:col-span-6 relative">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">City</label>
              <div className="relative">
                <Search className="h-4 w-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g. Hyderabad"
                  className="w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#1E40AF]"
                />
                {searching && (
                  <Loader2 className="h-4 w-4 animate-spin text-[#1E40AF] absolute right-3 top-1/2 -translate-y-1/2" />
                )}
              </div>

              {suggestions.length > 0 && (
                <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl border border-slate-200 bg-white shadow-lg divide-y divide-slate-100 max-h-60 overflow-y-auto">
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => {
                        setSuggestions([])
                        launchAnalysis(s.city, s.state, s.country)
                      }}
                      className="w-full text-left px-3.5 py-2.5 text-xs hover:bg-blue-50 flex items-center justify-between gap-2 cursor-pointer"
                    >
                      <div>
                        <div className="font-semibold text-slate-900">{s.city}</div>
                        <div className="text-slate-500 truncate max-w-[340px]">{s.display_name}</div>
                      </div>
                      <MapPin className="h-3.5 w-3.5 text-[#1E40AF] shrink-0" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">State (optional)</label>
              <input
                type="text"
                value={stateInput}
                onChange={(e) => setStateInput(e.target.value)}
                placeholder="e.g. Telangana"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>

            <div className="md:col-span-3">
              <label className="block text-xs font-medium text-slate-700 mb-1.5">Country</label>
              <input
                type="text"
                value={countryInput}
                onChange={(e) => setCountryInput(e.target.value)}
                placeholder="India"
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:outline-none focus:border-[#1E40AF]"
              />
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <button
              type="button"
              disabled={Boolean(analyzing)}
              onClick={handleCurrentLocation}
              className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-[#1E40AF] transition cursor-pointer disabled:opacity-50"
            >
              <LocateFixed className="h-3.5 w-3.5 text-[#1E40AF]" />
              Use Current Location
            </button>

            <button
              type="submit"
              disabled={Boolean(analyzing) || !query.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-[#1E40AF] px-5 py-2.5 text-xs font-semibold text-white hover:bg-blue-800 transition cursor-pointer disabled:opacity-50"
            >
              <Cpu className="h-3.5 w-3.5" />
              Generate City Intelligence
            </button>
          </div>
        </form>

        <div className="space-y-2.5">
          <h2 className="text-xs font-semibold text-slate-500">Popular Cities</h2>
          <div className="flex flex-wrap gap-2">
            {SUGGESTED_CITIES.map((c) => (
              <button
                key={c.city}
                type="button"
                disabled={Boolean(analyzing)}
                onClick={() => launchAnalysis(c.city, c.state, c.country)}
                className="rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs font-medium text-slate-700 hover:border-[#1E40AF] hover:text-[#1E40AF] transition cursor-pointer disabled:opacity-50"
              >
                {c.city}, {c.state}
              </button>
            ))}
          </div>
        </div>

        {recent.length > 0 && (
          <div className="space-y-2.5">
            <h2 className="text-xs font-semibold text-slate-500">Recent City Searches</h2>
            <div className="flex flex-wrap gap-2">
              {recent.map((r) => (
                <Link
                  key={r.slug}
                  href={`/city/${r.slug}`}
                  className="rounded-lg border border-blue-200 bg-blue-50 px-3.5 py-2 text-xs font-medium text-[#1E40AF] hover:bg-blue-100 transition"
                >
                  {r.city}{r.state ? `, ${r.state}` : ''}
                </Link>
              ))}
            </div>
          </div>
        )}
      </main>
    </div>
  )
}
