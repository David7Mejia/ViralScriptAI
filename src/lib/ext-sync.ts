/**
 * Shared helpers for the Chrome-extension sync routes (`/api/ext/sync/*`).
 *
 * The extension sends `SavedAd` / `Collection` objects (see the extension's
 * `src/shared/types.ts`). These helpers translate that payload into the live
 * Supabase schema (`creators`, `posts`, `collections`, `collection_posts`).
 */

import { supabase } from "./supabase";

// ── Payload shapes (mirror of the extension's SavedAd / Collection) ──

export interface SavedAdPayload {
  id: string;
  platform: "meta" | "tiktok" | "instagram";
  sourceUrl?: string;

  advertiserName?: string;
  advertiserHandle?: string;
  libraryId?: string;
  adText?: string;
  headline?: string;

  mediaType?: "image" | "video" | "carousel";
  mediaUrl?: string;
  originalMediaUrl?: string;
  thumbnailUrl?: string;
  originalThumbnailUrl?: string;
  creativeCount?: number;
  platforms?: string[];

  likesCount?: number;
  commentsCount?: number;
  sharesCount?: number;
  videoPlays?: number;
  daysRunning?: number;
  startDate?: string;

  landingPageUrl?: string;
  landingPageDomain?: string;

  collectionIds?: string[];
  tags?: string[];

  postCode?: string;
  postType?: string;
  isVideo?: boolean;
  isSidecar?: boolean;
  videoUrl?: string;
  videoDuration?: number;
  caption?: string;
  ownerUsername?: string;
  ownerFullName?: string;
  ownerProfilePic?: string;
  ownerIsVerified?: boolean;
  sidecarUrls?: string[];
  extractedAt?: number;

  contentAnalysis?: unknown;
  funnelData?: unknown;
  funnelScan?: unknown;
  summaryStats?: unknown;

  rawData?: Record<string, unknown>;
  savedAt?: number;

  [key: string]: unknown;
}

export interface CollectionPayload {
  id: string;
  name: string;
  type?: string;
  color?: string;
  emoji?: string;
  createdAt?: number;
}

/**
 * The extension's string `Collection.id` is stored in `collections.icon`
 * behind this prefix (the live schema has no `external_id` on collections).
 */
export const EXT_COLLECTION_ID_PREFIX = "ext-collection:";

/**
 * Resolve the Supabase `collections.id` (UUID) for an extension collection id.
 * Returns null if the user has no such collection.
 */
export async function resolveCollectionUuid(
  userId: string,
  extCollectionId: string
): Promise<string | null> {
  // Accept either the extension's encoded id or a raw UUID (defensive).
  const { data: byExt } = await supabase
    .from("collections")
    .select("id")
    .eq("user_id", userId)
    .eq("icon", `${EXT_COLLECTION_ID_PREFIX}${extCollectionId}`)
    .maybeSingle();
  if (byExt?.id) return byExt.id as string;

  const { data: byUuid } = await supabase
    .from("collections")
    .select("id")
    .eq("user_id", userId)
    .eq("id", extCollectionId)
    .maybeSingle();
  return (byUuid?.id as string) ?? null;
}

/**
 * Resolve the Supabase `posts.id` (UUID) for an extension SavedAd id
 * (== posts.external_id). Returns null if not synced.
 */
export async function resolvePostUuid(
  externalId: string
): Promise<string | null> {
  const { data } = await supabase
    .from("posts")
    .select("id")
    .eq("external_id", externalId)
    .maybeSingle();
  return (data?.id as string) ?? null;
}

// ── Mapping helpers ──

/** Map a SavedAd's media type → the posts.post_type CHECK domain. */
function resolvePostType(ad: SavedAdPayload): string {
  if (ad.mediaType === "carousel" || ad.isSidecar) return "carousel";
  if (ad.mediaType === "image") return "image";
  if (ad.isVideo || ad.mediaType === "video" || ad.videoUrl) return "video";
  return "image";
}

/** Derive a stable creator handle/identity from a SavedAd. */
export function resolveCreatorIdentity(ad: SavedAdPayload): {
  platformId: string;
  username: string;
  displayName: string | null;
  avatarUrl: string | null;
  isVerified: boolean;
} {
  const username =
    ad.ownerUsername ||
    ad.advertiserHandle ||
    ad.advertiserName ||
    "unknown";
  const platformId =
    ad.ownerUsername ||
    ad.advertiserHandle ||
    ad.advertiserName ||
    ad.libraryId ||
    username;
  return {
    platformId: String(platformId),
    username: String(username),
    displayName: ad.ownerFullName || ad.advertiserName || null,
    avatarUrl: ad.ownerProfilePic || null,
    isVerified: Boolean(ad.ownerIsVerified),
  };
}

/**
 * Upsert a `creators` row keyed by (platform, platform_id).
 * Returns the creator UUID.
 */
export async function upsertCreator(
  ad: SavedAdPayload
): Promise<{ id: string } | { error: string }> {
  const identity = resolveCreatorIdentity(ad);

  const { data, error } = await supabase
    .from("creators")
    .upsert(
      {
        platform: ad.platform,
        platform_id: identity.platformId,
        username: identity.username,
        display_name: identity.displayName,
        avatar_url: identity.avatarUrl,
        is_verified: identity.isVerified,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "platform,platform_id" }
    )
    .select("id")
    .single();

  if (error || !data) {
    return { error: error?.message ?? "Failed to upsert creator" };
  }
  return { id: data.id as string };
}

/** Build the `posts` row for a SavedAd given its resolved creator id. */
export function buildPostRow(ad: SavedAdPayload, creatorId: string) {
  return {
    creator_id: creatorId,
    platform: ad.platform,
    platform_post_id: ad.postCode || ad.libraryId || ad.id,
    external_id: ad.id,
    post_type: resolvePostType(ad),
    source_url: ad.sourceUrl ?? null,
    caption: ad.caption ?? null,
    ad_text: ad.adText ?? null,
    landing_page_url: ad.landingPageUrl ?? null,
    landing_page_domain: ad.landingPageDomain ?? null,
    tags: ad.tags ?? null,
    is_ad: ad.platform === "meta" || Boolean(ad.libraryId),
    likes_count: ad.likesCount ?? 0,
    comments_count: ad.commentsCount ?? 0,
    shares_count: ad.sharesCount ?? 0,
    views_count: ad.videoPlays ?? 0,
    duration_seconds: ad.videoDuration ?? null,
    video_storage_url: ad.videoUrl ?? ad.mediaUrl ?? null,
    thumbnail_storage_url: ad.thumbnailUrl ?? ad.originalThumbnailUrl ?? null,
    content_analysis: ad.contentAnalysis ?? null,
    funnel_data: ad.funnelData ?? null,
    funnel_scan: ad.funnelScan ?? null,
    published_at: ad.startDate ?? null,
    raw_data: ad as Record<string, unknown>,
    updated_at: new Date().toISOString(),
  };
}

/**
 * Translate a stored `posts` row back into the SavedAd-ish shape the
 * extension expects. Prefers `raw_data` (the original SavedAd) and overlays
 * any fields the platform may have changed.
 */
export function postRowToSavedAd(row: Record<string, unknown>): SavedAdPayload {
  const raw = (row.raw_data as Record<string, unknown> | null) ?? {};
  return {
    ...(raw as SavedAdPayload),
    id: (row.external_id as string) ?? (raw.id as string) ?? (row.id as string),
    platform: (row.platform as SavedAdPayload["platform"]) ?? raw.platform,
    adText: (row.ad_text as string) ?? (raw.adText as string) ?? "",
    caption: (row.caption as string) ?? (raw.caption as string | undefined),
    landingPageUrl:
      (row.landing_page_url as string) ??
      (raw.landingPageUrl as string | undefined),
    landingPageDomain:
      (row.landing_page_domain as string) ??
      (raw.landingPageDomain as string | undefined),
    tags: (row.tags as string[]) ?? (raw.tags as string[]) ?? [],
    likesCount:
      (row.likes_count as number) ?? (raw.likesCount as number | undefined),
    commentsCount:
      (row.comments_count as number) ??
      (raw.commentsCount as number | undefined),
    sharesCount:
      (row.shares_count as number) ??
      (raw.sharesCount as number | undefined),
  };
}
