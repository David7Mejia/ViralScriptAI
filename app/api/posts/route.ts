import { NextRequest, NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { withCors, corsPreflight } from '@/lib/cors'
import { fromSavedAd, toSavedAd } from '@/lib/postRow'

export async function OPTIONS(req: NextRequest) {
  return corsPreflight(req.headers.get('origin'))
}

// GET /api/posts — list every post, newest first, with collection ids attached
export async function GET(req: NextRequest) {
  const origin = req.headers.get('origin')
  try {
    const { rows } = await db.query(`
      SELECT p.*,
             COALESCE(
               (SELECT array_agg(pc.collection_id)
                FROM post_collections pc WHERE pc.post_id = p.id),
               ARRAY[]::text[]
             ) AS collection_ids
      FROM posts p
      ORDER BY p.saved_at DESC
    `)
    return withCors(NextResponse.json({ posts: rows.map(toSavedAd) }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}

// POST /api/posts — upsert one post
export async function POST(req: NextRequest) {
  const origin = req.headers.get('origin')
  try {
    const body = await req.json()
    const ad = (body.post ?? body) as Record<string, unknown>
    if (!ad.id || !ad.platform) {
      return withCors(
        NextResponse.json({ error: 'id and platform required' }, { status: 400 }),
        origin
      )
    }
    const r = fromSavedAd(ad)
    await db.query(
      `INSERT INTO posts (
        id, platform, source_url, advertiser_name, advertiser_handle, library_id,
        ad_text, headline, caption, media_type, media_url, original_media_url,
        thumbnail_url, original_thumbnail_url, video_url, start_date, ad_status,
        platforms, landing_page_url, landing_page_domain, owner_username,
        owner_full_name, owner_profile_pic, raw, saved_at
      )
      VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21,$22,$23,$24,$25)
      ON CONFLICT (id) DO UPDATE SET
        platform = EXCLUDED.platform,
        source_url = EXCLUDED.source_url,
        advertiser_name = EXCLUDED.advertiser_name,
        advertiser_handle = EXCLUDED.advertiser_handle,
        library_id = EXCLUDED.library_id,
        ad_text = EXCLUDED.ad_text,
        headline = EXCLUDED.headline,
        caption = EXCLUDED.caption,
        media_type = EXCLUDED.media_type,
        media_url = EXCLUDED.media_url,
        original_media_url = EXCLUDED.original_media_url,
        thumbnail_url = EXCLUDED.thumbnail_url,
        original_thumbnail_url = EXCLUDED.original_thumbnail_url,
        video_url = EXCLUDED.video_url,
        start_date = EXCLUDED.start_date,
        ad_status = EXCLUDED.ad_status,
        platforms = EXCLUDED.platforms,
        landing_page_url = EXCLUDED.landing_page_url,
        landing_page_domain = EXCLUDED.landing_page_domain,
        owner_username = EXCLUDED.owner_username,
        owner_full_name = EXCLUDED.owner_full_name,
        owner_profile_pic = EXCLUDED.owner_profile_pic,
        raw = EXCLUDED.raw,
        saved_at = EXCLUDED.saved_at`,
      [
        r.id, r.platform, r.source_url, r.advertiser_name, r.advertiser_handle,
        r.library_id, r.ad_text, r.headline, r.caption, r.media_type, r.media_url,
        r.original_media_url, r.thumbnail_url, r.original_thumbnail_url,
        r.video_url, r.start_date, r.ad_status, r.platforms, r.landing_page_url,
        r.landing_page_domain, r.owner_username, r.owner_full_name,
        r.owner_profile_pic, r.raw, r.saved_at,
      ]
    )
    // Sync collection memberships if provided
    const collectionIds = (ad.collectionIds as string[] | undefined) ?? null
    if (collectionIds) {
      await db.query(`DELETE FROM post_collections WHERE post_id = $1`, [r.id])
      for (const cid of collectionIds) {
        await db.query(
          `INSERT INTO post_collections (post_id, collection_id)
           VALUES ($1, $2) ON CONFLICT DO NOTHING`,
          [r.id, cid]
        )
      }
    }
    return withCors(NextResponse.json({ ok: true, id: r.id }), origin)
  } catch (err) {
    return withCors(
      NextResponse.json({ error: String(err) }, { status: 500 }),
      origin
    )
  }
}
