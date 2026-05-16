import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withCors, corsPreflight } from '@/lib/cors'

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get('origin'))
}

export async function GET(req: NextRequest) {
  const origin = req.headers.get('origin')
  try {
    const { rows } = await db.query(
      `SELECT * FROM collections WHERE type = 'manual' ORDER BY created_at DESC`
    )
    return withCors(NextResponse.json({ collections: rows }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}

export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin')
  try {
    const body = await req.json()
    const c = (body.collection ?? body) as Record<string, unknown>
    if (!c.id || !c.name) {
      return withCors(
        NextResponse.json({ error: 'id and name required' }, { status: 400 }),
        origin
      )
    }
    await db.query(
      `INSERT INTO collections (id, name, type, emoji, color, created_at)
       VALUES ($1,$2,$3,$4,$5,$6)
       ON CONFLICT (id) DO UPDATE SET
         name = EXCLUDED.name, emoji = EXCLUDED.emoji, color = EXCLUDED.color`,
      [
        c.id,
        c.name,
        (c.type as string) ?? 'manual',
        (c.emoji as string) ?? null,
        (c.color as string) ?? null,
        typeof c.createdAt === 'number' ? c.createdAt : Date.now(),
      ]
    )
    return withCors(NextResponse.json({ ok: true, id: c.id }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}
