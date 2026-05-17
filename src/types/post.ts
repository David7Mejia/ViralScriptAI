/**
 * Shared Post type — mirrors the `posts` table after migration 002.
 *
 * This is the canonical shape. Dashboard pages currently declare their own
 * inline `Post` types; do not refactor them yet — feature agents will migrate
 * call sites incrementally.
 */

export type Platform = "meta" | "instagram" | "tiktok";

export type PostType = "video" | "reel" | "carousel" | "image" | "story";

/**
 * Full row of the `posts` table including the columns added in
 * supabase/migrations/002_swarm_m1.sql. Columns that are nullable in the
 * database are typed `| null`.
 */
export interface Post {
  id: string;
  creator_id: string;
  platform: Platform;
  platform_post_id: string;
  post_type: PostType;
  source_url: string | null;
  caption: string | null;
  hashtags: string[] | null;
  duration_seconds: number | null;
  is_ad: boolean;
  published_at: string | null;

  // Engagement metrics
  likes_count: number;
  views_count: number;
  comments_count: number;
  shares_count: number;
  saves_count: number;

  // Stored media
  video_storage_url: string | null;
  thumbnail_storage_url: string | null;
  audio_storage_url: string | null;

  raw_data: Record<string, unknown> | null;
  scraped_at: string | null;
  created_at: string;
  updated_at: string;

  // ---- Added in migration 002 (all nullable) ----
  external_id: string | null;
  ad_text: string | null;
  landing_page_url: string | null;
  landing_page_domain: string | null;
  tags: string[] | null;
  content_analysis: Record<string, unknown> | null;
  funnel_data: Record<string, unknown> | null;
  funnel_scan: Record<string, unknown> | null;
  outlier_score: number | null;
  engagement_rate: number | null;
  niche: string | null;
  format: string | null;
}

/**
 * Result of an outlier-score computation for a single post: the raw ratio of
 * the post's views to its creator's baseline median views, plus a coarse
 * bucket for UI badges.
 */
export interface OutlierScore {
  /** post views / max(baseline median views, 1) — 1.0 means "on baseline". */
  score: number;
  /** Coarse classification derived from `score`. */
  tier: "underperforming" | "normal" | "outperforming" | "viral";
  /** Baseline median views the score was computed against, if known. */
  baselineMedianViews: number | null;
}

/**
 * A Post joined with a lightweight slice of its creator — the shape used by
 * the discover/feed views.
 */
export interface PostWithCreator extends Post {
  creator: {
    id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
}
