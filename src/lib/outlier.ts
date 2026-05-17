/**
 * Outlier scoring — quantifies how a post performs relative to its creator's
 * baseline.
 *
 * The score is the ratio of a post's views to its creator's baseline median
 * views (from the `creator_baselines` table). A score of 1.0 means the post
 * performed exactly at baseline; >1 is over-performance, <1 is
 * under-performance.
 */

import type { OutlierScore } from "@/types/post";

export type { OutlierScore };

/** Inputs needed to compute an outlier score for a post. */
export interface OutlierInputs {
  /** Views the post actually received. */
  postViews: number;
  /** Creator's baseline median views (from `creator_baselines`). */
  baselineMedianViews: number;
  /** Optional: post engagement rate, for future weighting. */
  engagementRate?: number;
  /** Optional: creator's baseline engagement rate, for future weighting. */
  baselineEngagementRate?: number;
}

/**
 * Compute a raw outlier score: the ratio of post views to baseline median
 * views. A score of 1.0 means the post performed exactly at baseline; >1 is
 * over-performance, <1 is under-performance.
 *
 * The denominator is floored at 1 to avoid division by zero.
 */
export function computeOutlierScore(
  postViews: number,
  baselineMedianViews: number,
): number {
  return postViews / Math.max(baselineMedianViews, 1);
}

/**
 * Classify a raw outlier score into a coarse tier used for UI badges.
 *
 * - `< 0.75`  → underperforming
 * - `< 1.5`   → normal
 * - `< 3`     → outperforming
 * - `>= 3`    → viral
 */
export function outlierTier(score: number): OutlierScore["tier"] {
  if (score < 0.75) return "underperforming";
  if (score < 1.5) return "normal";
  if (score < 3) return "outperforming";
  return "viral";
}

/**
 * Compute a full {@link OutlierScore} from post views and a (possibly
 * missing) baseline. When no baseline is available the function returns
 * `null` — callers should render this as "—".
 */
export function getOutlierScore(
  postViews: number | null | undefined,
  baselineMedianViews: number | null | undefined,
): OutlierScore | null {
  if (
    baselineMedianViews == null ||
    baselineMedianViews <= 0 ||
    postViews == null
  ) {
    return null;
  }
  const score = computeOutlierScore(postViews, baselineMedianViews);
  return {
    score,
    tier: outlierTier(score),
    baselineMedianViews,
  };
}

/**
 * Compute the median of a numeric list. Returns 0 for an empty list.
 * Used when (re)computing creator baselines.
 */
export function median(values: number[]): number {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0
    ? sorted[mid]
    : (sorted[mid - 1] + sorted[mid]) / 2;
}

/**
 * Format an outlier score for compact display, e.g. `2.4x`. Returns "—" for
 * a missing score.
 */
export function formatOutlierScore(score: number | null | undefined): string {
  if (score == null || !Number.isFinite(score)) return "—";
  if (score >= 10) return `${Math.round(score)}x`;
  return `${score.toFixed(1)}x`;
}
