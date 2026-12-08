import { NextRequest, NextResponse } from 'next/server'
import { opsEngine } from '@/lib/server/operations-engine'

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => ({}))
  return NextResponse.json(opsEngine.rejectPlan(body.reason || 'Rejected by Commander'))
}
