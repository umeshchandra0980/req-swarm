import { NextRequest, NextResponse } from 'next/server'
import { getCityReportServer } from '@/lib/server/city-service'

export async function GET(_req: NextRequest, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params
    const bundle = await getCityReportServer(slug)
    return NextResponse.json(bundle)
  } catch (err) {
    return NextResponse.json({ detail: err instanceof Error ? err.message : 'City lookup failed' }, { status: 404 })
  }
}
