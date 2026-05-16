import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withCors, corsPreflight } from '@/lib/cors'

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get('origin'))
}

// POST /api/post-collections — add posts to a collection (idempotent)
// body: { postIds: string[]; collectionId: string }
export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin')
  try {
    const body = await req.json()
    const postIds = (body.postIds as string[]) ?? []
    const collectionId = body.collectionId as string | undefined
    if (!collectionId || postIds.length === 0) {
      return withCors(
        NextResponse.json(
          { error: 'collectionId and postIds[] required' },
          { status: 400 }
        ),
        origin
      )
    }
    for (const pid of postIds) {
      await db.query(
        `INSERT INTO post_collections (post_id, collection_id)
         VALUES ($1, $2) ON CONFLICT DO NOTHING`,
        [pid, collectionId]
      )
    }
    return withCors(NextResponse.json({ ok: true, count: postIds.length }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}

// DELETE /api/post-collections?postId=X&collectionId=Y — remove a post from a collection
export async function DELETE(req: NextRequest) {
  const origin = req.headers.get('origin')
  try {
    const { searchParams } = new URL(req.url)
    const postId = searchParams.get('postId')
    const collectionId = searchParams.get('collectionId')
    if (!postId || !collectionId) {
      return withCors(
        NextResponse.json(
          { error: 'postId and collectionId required' },
          { status: 400 }
        ),
        origin
      )
    }
    await db.query(
      `DELETE FROM post_collections WHERE post_id = $1 AND collection_id = $2`,
      [postId, collectionId]
    )
    return withCors(NextResponse.json({ ok: true }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}
