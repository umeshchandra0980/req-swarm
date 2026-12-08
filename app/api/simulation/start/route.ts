import { NextRequest, NextResponse } from 'next/server'
import { opsEngine } from '@/lib/server/operations-engine'

export async function POST(req: NextRequest) {
  const preset = req.nextUrl.searchParams.get('preset') || 'default'
  return NextResponse.json(opsEngine.startSimulation(preset))
}
