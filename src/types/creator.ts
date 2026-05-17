/**
 * Shared Creator types — mirror the `creators` and `creator_baselines`
 * tables (the latter added in supabase/migrations/002_swarm_m1.sql).
 *
 * Dashboard pages currently declare inline `Creator` types; do not refactor
 * them yet — feature agents will migrate call sites incrementally.
 */

import type { Platform } from "./post";

/** Full row of the `creators` table. */
export interface Creator {
  id: string;
  platform: Platform;
  platform_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  followers_count: number | null;
  following_count: number | null;
  likes_count: number | null;
  posts_count: number | null;
  profile_url: string | null;
  is_verified: boolean;
  last_scraped_at: string | null;
  created_at: string;
  updated_at: string;
}

/**
 * A Creator with the per-user tracking label joined in (from
 * `tracked_creators`). Used by the creators list pages.
 */
export interface TrackedCreator extends Creator {
  label: string | null;
}

/**
 * Full row of the `creator_baselines` table — rolling performance baselines
 * used to compute outlier scores.
 */
export interface CreatorBaseline {
  id: string;
  creator_id: string;
  platform: Platform;
  median_views: number | null;
  median_engagement_rate: number | null;
  sample_size: number | null;
  computed_at: string | null;
  created_at: string;
  updated_at: string;
}
