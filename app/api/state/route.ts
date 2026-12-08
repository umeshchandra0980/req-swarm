import { NextResponse } from 'next/server'
import { opsEngine } from '@/lib/server/operations-engine'

export async function GET() {
  return NextResponse.json(opsEngine.getState())
}
