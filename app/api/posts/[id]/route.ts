import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withCors, corsPreflight } from '@/lib/cors'
import { toSavedAd } from '@/lib/postRow'

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get('origin'))
}

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const origin = req.headers.get('origin')
  const { id } = await params
  try {
    const { rows } = await db.query(
      `SELECT p.*,
              COALESCE(
                (SELECT array_agg(pc.collection_id)
                 FROM post_collections pc WHERE pc.post_id = p.id),
                ARRAY[]::text[]
              ) AS collection_ids
       FROM posts p WHERE p.id = $1`,
      [id]
    )
    if (rows.length === 0) {
      return withCors(
        NextResponse.json({ error: 'not found' }, { status: 404 }),
        origin
      )
    }
    return withCors(NextResponse.json({ post: toSavedAd(rows[0]) }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const origin = req.headers.get('origin')
  const { id } = await params
  try {
    await db.query(`DELETE FROM posts WHERE id = $1`, [id])
    return withCors(NextResponse.json({ ok: true }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}
