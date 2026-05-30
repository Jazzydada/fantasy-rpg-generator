import { NextRequest, NextResponse } from 'next/server'

export const runtime = 'nodejs'

// Vercel hobby: 10 s default. Pro: 60 s. Allow 55 s for generation.
export const maxDuration = 55

// ─── START: gpt-image-1 size validation ──────────────────────────────────────
// OpenAI retired dall-e-3 and replaced it with gpt-image-1 (released 2025).
// gpt-image-1 uses different size tokens from dall-e-3 (1536 not 1792).
// https://platform.openai.com/docs/api-reference/images/create
const ALLOWED_OPENAI_SIZES = ['1024x1024', '1024x1536', '1536x1024', 'auto'] as const
type OpenAISize = (typeof ALLOWED_OPENAI_SIZES)[number]
const DEFAULT_OPENAI_SIZE: OpenAISize = '1024x1536' // portrait — closest to our 4:5 card

function resolveOpenAISize(requested: unknown): OpenAISize {
  if (
    typeof requested === 'string' &&
    (ALLOWED_OPENAI_SIZES as readonly string[]).includes(requested)
  ) {
    return requested as OpenAISize
  }
  if (requested !== undefined) {
    console.warn(
      `[portrait/openai] Unsupported size "${requested}" — falling back to ${DEFAULT_OPENAI_SIZE}`,
    )
  }
  return DEFAULT_OPENAI_SIZE
}
// ─── END: gpt-image-1 size validation ────────────────────────────────────────

// ─── GET — Pollinations proxy ─────────────────────────────────────────────────
// Proxies a Pollinations URL server-side to avoid ERR_BLOCKED_BY_ORB.
// Usage: GET /api/portrait?url=<encoded-pollinations-url>
// NOTE: Pollinations path is intentionally unchanged per requirements.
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
// Body: { prompt: string, provider: 'openai', size?: string }
// Returns: { url: string }  — base64 data-URL (avoids CORS/tainted-canvas issues)
//
// Model:   dall-e-3   (only model that supports quality:'hd' and style params)
// Sizes:   validated against ALLOWED_OPENAI_SIZES; falls back to 1024x1792
// Format:  response_format:'url' then re-fetched as base64 (html2canvas safe)
export async function POST(req: NextRequest) {
  let body: { prompt?: string; provider?: string; size?: string }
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

  // ─── START: size validation before the OpenAI request ──────────────────────
  const size = resolveOpenAISize(body.size)
  console.info(`[portrait/openai] Requesting DALL-E 3 image — size: ${size}, promptLength: ${prompt.length}`)
  // ─── END: size validation before the OpenAI request ────────────────────────

  try {
    // ─── START: OpenAI API request ────────────────────────────────────────────
    // Model:   gpt-image-1 — OpenAI's current image model (replaces dall-e-3).
    // Quality: 'high'  — gpt-image-1 uses low/medium/high, not standard/hd.
    // Size:    validated above against gpt-image-1's allowed tokens.
    // Omitted: response_format, style — both removed from current API.
    // Response: returns b64_json by default (no URL to re-fetch).
    const response = await fetch('https://api.openai.com/v1/images/generations', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model:   'gpt-image-1',
        prompt,
        n:       1,
        size,
        quality: 'high',
      }),
      signal: AbortSignal.timeout(50_000),
    })
    // ─── END: OpenAI API request ──────────────────────────────────────────────

    // ─── START: detailed error logging + full message forwarding ─────────────
    if (!response.ok) {
      const errText = await response.text()

      // Parse the OpenAI error envelope so we can surface the human-readable message
      let openaiMessage = `OpenAI returned ${response.status}`
      try {
        const errJson = JSON.parse(errText) as {
          error?: { message?: string; type?: string; code?: string }
        }
        if (errJson.error?.message) {
          openaiMessage = errJson.error.message
        }
        console.error('[portrait/openai] OpenAI error response:', {
          status:  response.status,
          type:    errJson.error?.type,
          code:    errJson.error?.code,
          message: errJson.error?.message,
        })
      } catch {
        // Non-JSON error body — log raw text
        console.error('[portrait/openai] OpenAI error (non-JSON):', response.status, errText)
      }

      return NextResponse.json({ error: openaiMessage }, { status: response.status })
    }
    // ─── END: detailed error logging + full message forwarding ───────────────

    // ─── START: response parsing (handles url or b64_json) ───────────────────
    const data = await response.json() as {
      data: Array<{ url?: string; b64_json?: string; revised_prompt?: string }>
    }
    const item = data.data?.[0]

    if (!item) {
      console.error('[portrait/openai] Empty data array in OpenAI response:', JSON.stringify(data))
      return NextResponse.json({ error: 'No image in OpenAI response' }, { status: 502 })
    }

    // Prefer b64_json (no extra fetch needed) — fall back to url
    if (item.b64_json) {
      console.info(`[portrait/openai] Image generated (b64_json) — ${size}`)
      return NextResponse.json({ url: `data:image/png;base64,${item.b64_json}` })
    }

    if (!item.url) {
      console.error('[portrait/openai] No url or b64_json in response item:', JSON.stringify(item))
      return NextResponse.json({ error: 'No URL in OpenAI response' }, { status: 502 })
    }

    // Re-fetch the temporary CDN URL and return as base64 data-URL.
    // This ensures html2canvas can export without a tainted canvas (CORS).
    const img = await fetch(item.url, { signal: AbortSignal.timeout(50_000) })
    if (!img.ok) {
      return NextResponse.json(
        { error: `Could not fetch generated image (${img.status})` },
        { status: 502 },
      )
    }
    const contentType = img.headers.get('content-type') ?? 'image/png'
    const arrayBuffer  = await img.arrayBuffer()
    const base64       = Buffer.from(arrayBuffer).toString('base64')

    console.info(`[portrait/openai] Image generated (url→base64) — ${size}`)
    return NextResponse.json({ url: `data:${contentType};base64,${base64}` })
    // ─── END: response parsing ────────────────────────────────────────────────

  } catch (err: unknown) {
    const isTimeout = err instanceof Error && err.name === 'TimeoutError'
    console.error('[portrait/openai] Unexpected error:', err)
    return NextResponse.json(
      { error: isTimeout ? 'OpenAI timed out after 50 s' : 'OpenAI request failed' },
      { status: isTimeout ? 504 : 502 },
    )
  }
}
