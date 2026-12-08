import { NextRequest, NextResponse } from 'next/server'
import { analyzeCityServer } from '@/lib/server/city-service'

export async function POST(req: NextRequest) {
  try {
    const body = await req.json()
    const bundle = await analyzeCityServer(body.city, body.state || '', body.country || 'India')
    return NextResponse.json(bundle)
  } catch (err) {
    return NextResponse.json({ detail: err instanceof Error ? err.message : 'Analysis failed' }, { status: 400 })
  }
}
