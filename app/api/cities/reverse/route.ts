import { NextRequest, NextResponse } from 'next/server'
import { reverseGeocodeServer } from '@/lib/server/city-service'

export async function GET(req: NextRequest) {
  const lat = Number(req.nextUrl.searchParams.get('lat'))
  const lng = Number(req.nextUrl.searchParams.get('lng'))
  if (Number.isNaN(lat) || Number.isNaN(lng)) {
    return NextResponse.json({ found: false, city: '', state: '', country: '' }, { status: 400 })
  }
  const res = await reverseGeocodeServer(lat, lng)
  return NextResponse.json(res)
}
