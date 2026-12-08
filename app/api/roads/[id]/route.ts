import { NextRequest, NextResponse } from 'next/server'
import { opsEngine } from '@/lib/server/operations-engine'

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const status = (req.nextUrl.searchParams.get('status') || 'OPEN') as 'OPEN' | 'RESTRICTED' | 'BLOCKED'
  return NextResponse.json(opsEngine.updateRoad(id, status))
}
