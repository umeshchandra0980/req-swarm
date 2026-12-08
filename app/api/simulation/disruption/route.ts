import { NextRequest, NextResponse } from 'next/server'
import { opsEngine } from '@/lib/server/operations-engine'

export async function POST(req: NextRequest) {
  const body = await req.json()
  return NextResponse.json(opsEngine.introduceDisruption(body.disruption_type || 'ROAD_BLOCKED', body.target_id))
}
