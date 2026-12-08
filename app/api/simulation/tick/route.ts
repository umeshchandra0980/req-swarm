import { NextRequest, NextResponse } from 'next/server'
import { opsEngine } from '@/lib/server/operations-engine'

export async function POST(req: NextRequest) {
  const minutes = Number(req.nextUrl.searchParams.get('minutes') || 15)
  return NextResponse.json(opsEngine.advanceTick(minutes))
}
