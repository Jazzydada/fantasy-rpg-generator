import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

// Vercel hobby: 10 s default. Pro: 60 s. Allow 55 s for generation.
export const maxDuration = 55

// ─── GET — Pollinations proxy ─────────────────────────────────────────────────
// Proxies a Pollinations URL server-side to avoid ERR_BLOCKED_BY_ORB.
// Usage: GET /api/portrait?url=<encoded-pollinations-url>
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const url = searchParams.get('url')
  const filename = searchParams.get('filename') ?? 'portrait.jpg'

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 })
  }

  let parsed: URL
  try {
    parsed = new URL(url)
  } catch {
    return NextResponse.json({ error: 'Invalid url' }, { status: 400 })
  }

  if (parsed.hostname !== 'image.pollinations.ai') {
    return NextResponse.json({ error: 'Only image.pollinations.ai is allowed' }, { status: 400 })
  }

  try {
    const upstream = await fetch(url, {
      headers: { 'User-Agent': 'HelteneKronike/1.0 (+https://fantasy-rpg-generator.vercel.app)' },
      signal: AbortSignal.timeout(50_000),
    })

    if (!upstream.ok) return new NextResponse(null, { status: upstream.status })

    const contentType = upstream.headers.get('content-type') ?? 'image/jpeg'
    const imageBuffer = await upstream.arrayBuffer()

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, immutable',
        'Access-Control-Allow-Origin': '*',
        'Content-Disposition': `inline; filename="${filename}"`,
      },
    })
  } catch (err: unknown) {
    const isTimeout = err instanceof Error && err.name === 'TimeoutError'
    return new NextResponse(null, { status: isTimeout ? 504 : 502 })
  }
}

// ─── POST — OpenAI DALL-E 3 generation ───────────────────────────────────────
// Body: { prompt: string, provider: 'openai' }
// Returns: { url: string }  — temporary CDN URL valid ~1 hour
export async function POST(req: NextRequest) {
  let body: { prompt?: string; provider?: string }
  try {
    body = await req.json()
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 })
  }

  const { prompt, provider } = body

  if (provider !== 'openai') {
    return NextResponse.json({ error: 'Only provider=openai is supported via POST' }, { status: 400 })
  }

  if (!prompt || typeof prompt !== 'string') {
    return NextResponse.json({ error: 'Missing prompt' }, { status: 400 })
  }

  const apiKey = process.env.OPENAI_API_KEY
  if (!apiKey) {
    return NextResponse.json(
      { error: 'OPENAI_API_KEY is not configured on this server' },
      { status: 503 },
    )
  }

  try {
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model:           'dall-e-3',
        prompt,
        n:               1,
        size:            '1024x1792',   // closest 2:3 DALL-E 3 supports
        quality:         'hd',
        style:           'vivid',
        response_format: 'url',
      }),
      signal: AbortSignal.timeout(50_000),
    })

    if (!response.ok) {
      const errText = await response.text()
      console.error('[portrait/openai] OpenAI error:', response.status, errText)
      return NextResponse.json(
        { error: `OpenAI returned ${response.status}` },
        { status: response.status },
      )
    }

    const data = await response.json() as { data: Array<{ url: string }> }
    const url = data.data[0]?.url

    if (!url) {
      return NextResponse.json({ error: 'No URL in OpenAI response' }, { status: 502 })
    }

    // Fetch the temporary OpenAI image and return it as a data URL.
    // This prevents html2canvas exports from silently failing because of CORS/tainted canvas.
    const img = await fetch(url, { signal: AbortSignal.timeout(50_000) })
    if (!img.ok) {
      return NextResponse.json({ error: `Could not fetch generated image (${img.status})` }, { status: 502 })
    }
    const contentType = img.headers.get('content-type') ?? 'image/png'
    const arrayBuffer = await img.arrayBuffer()
    const base64 = Buffer.from(arrayBuffer).toString('base64')

    return NextResponse.json({ url: `data:${contentType};base64,${base64}` })
  } catch (err: unknown) {
    const isTimeout = err instanceof Error && err.name === 'TimeoutError'
    return NextResponse.json(
      { error: isTimeout ? 'OpenAI timed out' : 'OpenAI request failed' },
      { status: isTimeout ? 504 : 502 },
    )
  }
}
