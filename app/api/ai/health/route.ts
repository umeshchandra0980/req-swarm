import { NextRequest, NextResponse } from 'next/server'

export async function GET(req: NextRequest) {
  const probe = req.nextUrl.searchParams.get('probe') === 'true'
  const key = (process.env.GROQ_API_KEY || '').trim()
  const primary = process.env.GROQ_PRIMARY_MODEL || 'openai/gpt-oss-120b'
  if (!key) {
    return NextResponse.json({
      provider: 'groq',
      configured: false,
      connected: false,
      primary_model: primary,
      available_models: [],
      latency_ms: null,
      error: 'GROQ_API_KEY not configured on Vercel environment',
    })
  }
  const t0 = Date.now()
  try {
    const r = await fetch('https://api.groq.com/openai/v1/models', {
      headers: { Authorization: `Bearer ${key}` },
      cache: 'no-store',
    })
    const json = await r.json()
    const models = Array.isArray(json.data) ? json.data.map((m: { id: string }) => m.id) : []
    if (probe) {
      await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
        body: JSON.stringify({ model: primary, messages: [{ role: 'user', content: 'OK' }], max_tokens: 4 }),
      })
    }
    return NextResponse.json({
      provider: 'groq',
      configured: true,
      connected: r.ok,
      primary_model: primary,
      active_model: models.includes(primary) ? primary : models[0],
      available_models: models,
      latency_ms: Date.now() - t0,
      error: r.ok ? null : 'Groq API returned error',
    })
  } catch (err) {
    return NextResponse.json({
      provider: 'groq',
      configured: true,
      connected: false,
      primary_model: primary,
      available_models: [],
      latency_ms: Date.now() - t0,
      error: err instanceof Error ? err.message : 'Groq probe failed',
    })
  }
}
