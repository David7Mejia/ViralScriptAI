/**
 * Local view-model types for the Videos feed surface.
 *
 * `FeedPost` is the shape returned by `GET /api/posts` (the route surfaces a
 * computed `outlier_score` / `outlier_tier` joined from `creator_baselines`).
 */

import type { OutlierScore } from "@/types/post";

export interface FeedCreator {
  id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
}

export interface FeedPost {
  id: string;
  platform: string;
  post_type: string;
  caption: string | null;
  ad_text: string | null;
  thumbnail_storage_url: string | null;
  video_storage_url: string | null;
  source_url: string | null;
  likes_count: number;
  views_count: number;
  comments_count: number;
  shares_count: number;
  engagement_rate: number | null;
  outlier_score: number | null;
  outlier_tier: OutlierScore["tier"] | null;
  baseline_median_views: number | null;
  niche: string | null;
  format: string | null;
  published_at: string | null;
  creator: FeedCreator | null;
}

/** The full filter state for the feed rail. */
export interface FeedFilters {
  creatorIds: string[];
  minOutlier: number;
  maxOutlier: number;
  minViews: number;
  maxViews: number;
  minEngagement: number;
  maxEngagement: number;
  postedWithin: string; // "" | "24h" | "7d" | "30d" | "90d" | "6m" | "12m"
  platform: string; // "" | "meta" | "instagram" | "tiktok"
  keyword: string;
  sort: string;
}

/** Sensible defaults — wide-open filters. */
export const DEFAULT_FILTERS: FeedFilters = {
  creatorIds: [],
  minOutlier: 0,
  maxOutlier: 100,
  minViews: 0,
  maxViews: 10_000_000,
  minEngagement: 0,
  maxEngagement: 100,
  postedWithin: "",
  platform: "",
  keyword: "",
  sort: "views_count",
};

export interface SavedFilter {
  id: string;
  name: string;
  filter_json: Partial<FeedFilters>;
  created_at: string;
}
