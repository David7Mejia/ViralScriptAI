import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withCors, corsPreflight } from '@/lib/cors'

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get('origin'))
}

// GET /api/thumbnails/:postId — serve the bytes
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  const origin = req.headers.get('origin')
  const { postId } = await params
  try {
    const { rows } = await db.query(
      `SELECT bytes, content_type FROM thumbnails WHERE post_id = $1`,
      [postId]
    )
    if (rows.length === 0) {
      return withCors(
        NextResponse.json({ error: 'not found' }, { status: 404 }),
        origin
      )
    }
    const res = new NextResponse(rows[0].bytes, {
      status: 200,
      headers: {
        'Content-Type': rows[0].content_type,
        'Cache-Control': 'private, max-age=86400',
      },
    })
    return withCors(res, origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}

// PUT /api/thumbnails/:postId — store bytes (raw body OR JSON {base64,contentType})
export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  const origin = req.headers.get('origin')
  const { postId } = await params
  try {
    const ct = req.headers.get('content-type') ?? ''
    let bytes: Buffer
    let contentType: string
    let sourceUrl: string | null = null

    if (ct.startsWith('application/json')) {
      const body = await req.json()
      const base64 = body.base64 as string | undefined
      contentType = (body.contentType as string) ?? 'image/jpeg'
      sourceUrl = (body.sourceUrl as string) ?? null
      if (!base64) {
        return withCors(
          NextResponse.json({ error: 'base64 required' }, { status: 400 }),
          origin
        )
      }
      bytes = Buffer.from(base64, 'base64')
    } else {
      const buf = await req.arrayBuffer()
      bytes = Buffer.from(buf)
      contentType = ct || 'image/jpeg'
      sourceUrl = req.headers.get('x-oraion-source-url')
    }

    await db.query(
      `INSERT INTO thumbnails (post_id, content_type, bytes, byte_size, source_url)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (post_id) DO UPDATE SET
         content_type = EXCLUDED.content_type,
         bytes = EXCLUDED.bytes,
         byte_size = EXCLUDED.byte_size,
         source_url = EXCLUDED.source_url`,
      [postId, contentType, bytes, bytes.length, sourceUrl]
    )
    return withCors(NextResponse.json({ ok: true, byteSize: bytes.length }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ postId: string }> }
) {
  const origin = req.headers.get('origin')
  const { postId } = await params
  try {
    await db.query(`DELETE FROM thumbnails WHERE post_id = $1`, [postId])
    return withCors(NextResponse.json({ ok: true }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}
