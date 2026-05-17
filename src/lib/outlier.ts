/**
 * Outlier scoring — quantifies how a post performs relative to its creator's
 * baseline. Stub implementation: feature agents own the full model.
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
