import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withCors, corsPreflight } from '@/lib/cors'

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get('origin'))
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const origin = req.headers.get('origin')
  const { id } = await params
  try {
    await db.query(`DELETE FROM collections WHERE id = $1`, [id])
    return withCors(NextResponse.json({ ok: true }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}
