import { NextResponse } from 'next/server'

export async function GET() {
  const groqOk = Boolean((process.env.GROQ_API_KEY || '').trim())
  const owmOk = Boolean((process.env.OPENWEATHER_API_KEY || '').trim())
  const imdOk = Boolean((process.env.IMD_API_KEY || '').trim())

  return NextResponse.json({
    providers: [
      {
        name: 'Groq AI Primary (openai/gpt-oss-120b)',
        category: 'AI Reasoning',
        status: groqOk ? 'CONNECTED' : 'REQUIRES_CREDENTIALS',
        detail: groqOk ? 'GROQ_API_KEY configured in serverless runtime' : 'Set GROQ_API_KEY in Vercel Environment Variables',
      },
      { name: 'Open-Meteo Forecast API', category: 'Weather', status: 'CONNECTED', detail: 'Live weather & 48h forecast' },
      { name: 'OpenStreetMap Nominatim & Overpass', category: 'Geospatial', status: 'CONNECTED', detail: 'City geocoding & emergency facilities' },
      { name: 'OpenWeatherMap API', category: 'Weather (Optional)', status: owmOk ? 'CONNECTED' : 'REQUIRES_CREDENTIALS', detail: owmOk ? 'Configured' : 'Set OPENWEATHER_API_KEY' },
      { name: 'IMD District Warnings & Nowcast', category: 'Official Alerts', status: imdOk ? 'CONNECTED' : 'REQUIRES_CREDENTIALS', detail: imdOk ? 'Configured' : 'Set IMD_API_KEY' },
    ],
    checked_at: new Date().toISOString(),
  })
}
