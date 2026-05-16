// Maps between the extension's SavedAd shape (camelCase) and the Postgres
// `posts` row (snake_case). Single source of truth for the column names so
// API routes stay terse.

type AnyRecord = Record<string, unknown>

export function fromSavedAd(ad: AnyRecord) {
  return {
    id: ad.id as string,
    platform: ad.platform as string,
    source_url: (ad.sourceUrl as string) ?? null,
    advertiser_name: (ad.advertiserName as string) ?? null,
    advertiser_handle: (ad.advertiserHandle as string) ?? null,
    library_id: (ad.libraryId as string) ?? null,
    ad_text: (ad.adText as string) ?? null,
    headline: (ad.headline as string) ?? null,
    caption: (ad.caption as string) ?? null,
    media_type: (ad.mediaType as string) ?? null,
    media_url: (ad.mediaUrl as string) ?? null,
    original_media_url: (ad.originalMediaUrl as string) ?? null,
    thumbnail_url: (ad.thumbnailUrl as string) ?? null,
    original_thumbnail_url: (ad.originalThumbnailUrl as string) ?? null,
    video_url: (ad.videoUrl as string) ?? null,
    start_date: (ad.startDate as string) ?? null,
    ad_status: (ad.adStatus as string) ?? null,
    platforms: (ad.platforms as string[]) ?? null,
    landing_page_url: (ad.landingPageUrl as string) ?? null,
    landing_page_domain: (ad.landingPageDomain as string) ?? null,
    owner_username: (ad.ownerUsername as string) ?? null,
    owner_full_name: (ad.ownerFullName as string) ?? null,
    owner_profile_pic: (ad.ownerProfilePic as string) ?? null,
    raw: ad as object,
    saved_at: typeof ad.savedAt === 'number' ? ad.savedAt : Date.now(),
  }
}

export function toSavedAd(row: AnyRecord): AnyRecord {
  // The full SavedAd lives in `raw`. Overlay any normalized columns on top so
  // they always reflect the latest stored values.
  const raw = (row.raw as AnyRecord) ?? {}
  return {
    ...raw,
    id: row.id,
    platform: row.platform,
    sourceUrl: row.source_url,
    advertiserName: row.advertiser_name,
    advertiserHandle: row.advertiser_handle,
    libraryId: row.library_id,
    adText: row.ad_text,
    headline: row.headline,
    caption: row.caption,
    mediaType: row.media_type,
    mediaUrl: row.media_url,
    originalMediaUrl: row.original_media_url,
    thumbnailUrl: row.thumbnail_url,
    originalThumbnailUrl: row.original_thumbnail_url,
    videoUrl: row.video_url,
    startDate: row.start_date,
    adStatus: row.ad_status,
    platforms: row.platforms,
    landingPageUrl: row.landing_page_url,
    landingPageDomain: row.landing_page_domain,
    ownerUsername: row.owner_username,
    ownerFullName: row.owner_full_name,
    ownerProfilePic: row.owner_profile_pic,
    savedAt: typeof row.saved_at === 'string' ? Number(row.saved_at) : row.saved_at,
    collectionIds: (row.collection_ids as string[] | undefined) ?? [],
  }
}
