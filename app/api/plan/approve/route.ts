import { NextResponse } from 'next/server'
import { opsEngine } from '@/lib/server/operations-engine'

export async function POST() {
  return NextResponse.json(opsEngine.approvePlan())
}
