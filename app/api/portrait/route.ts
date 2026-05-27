import { NextRequest, NextResponse } from 'next/server'

// Proxy Pollinations image requests server-side to avoid ERR_BLOCKED_BY_ORB
// in browsers that sandbox cross-origin opaque responses.
//
// Usage: GET /api/portrait?url=<encoded-pollinations-url>
//
// Returns the image with:
//   - correct Content-Type from upstream
//   - Cache-Control: public, max-age=86400 (24h) — portrait URLs are seed-stable
//   - Access-Control-Allow-Origin: * (for good measure)

export const runtime = 'nodejs'

// Vercel hobby tier: 10s default. Pro: 60s. We allow up to 55s for Pollinations
// to generate a large image before giving up and returning a 504.
export const maxDuration = 55

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url)
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'Missing url parameter' }, { status: 400 })
  }

  // Validate it's a Pollinations URL to prevent open proxy abuse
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
      headers: {
        // Identify ourselves politely
        'User-Agent': 'HelteneKronike/1.0 (+https://fantasy-rpg-generator.vercel.app)',
      },
      // Node fetch signal for timeout — abort if Pollinations takes > 50s
      signal: AbortSignal.timeout(50_000),
    })

    if (!upstream.ok) {
      return new NextResponse(null, { status: upstream.status })
    }

    const contentType = upstream.headers.get('content-type') ?? 'image/jpeg'
    const imageBuffer = await upstream.arrayBuffer()

    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': contentType,
        'Cache-Control': 'public, max-age=86400, immutable',
        'Access-Control-Allow-Origin': '*',
      },
    })
  } catch (err: unknown) {
    const isTimeout = err instanceof Error && err.name === 'TimeoutError'
    const status = isTimeout ? 504 : 502
    return new NextResponse(null, { status })
  }
}
