import { NextRequest, NextResponse } from 'next/server'
import { searchCitiesServer } from '@/lib/server/city-service'

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get('q') || ''
  const country = req.nextUrl.searchParams.get('country') || undefined
  const results = q.trim().length >= 2 ? await searchCitiesServer(q, country) : []
  return NextResponse.json({ results })
}
