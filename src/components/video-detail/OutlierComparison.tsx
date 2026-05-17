"use client";

import { TrendingUp } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/format";
import { formatOutlierScore, outlierTier } from "@/lib/outlier";
import type { OutlierScore } from "@/types/post";

interface OutlierComparisonProps {
  /** Views the post received. */
  views: number | null | undefined;
  /** Pre-computed outlier score from the API (post views / baseline median). */
  outlierScore: number | null | undefined;
  /** Creator's baseline median views, if a baseline exists. */
  baselineMedianViews: number | null | undefined;
}

/** Bar / badge colours keyed by outlier tier. */
const TIER_BAR: Record<OutlierScore["tier"], string> = {
  underperforming: "bg-zinc-500",
  normal: "bg-sky-500",
  outperforming: "bg-amber-500",
  viral: "bg-fuchsia-500",
};

const TIER_LABEL: Record<OutlierScore["tier"], string> = {
  underperforming: "Underperforming",
  normal: "On baseline",
  outperforming: "Outperforming",
  viral: "Viral outlier",
};

/**
 * An outlier-comparison gauge: "this video did N× the creator's median".
 * Renders a horizontal bar comparing the post's views to the creator
 * baseline. Degrades to a "—" placeholder when no baseline is available.
 */
export function OutlierComparison({
  views,
  outlierScore,
  baselineMedianViews,
}: OutlierComparisonProps) {
  const hasBaseline =
    baselineMedianViews != null &&
    baselineMedianViews > 0 &&
    outlierScore != null &&
    Number.isFinite(outlierScore);

  if (!hasBaseline) {
    return (
      <div className="rounded-xl border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Outlier score</h3>
        </div>
        <p className="mt-2 text-2xl font-bold text-muted-foreground">—</p>
        <p className="text-xs text-muted-foreground">
          No creator baseline yet — track more of this creator&apos;s posts to
          unlock outlier scoring.
        </p>
      </div>
    );
  }

  const score = outlierScore as number;
  const tier = outlierTier(score);
  // Bar fill: cap at 100% for the post; baseline marker sits at 1× of the
  // same scale (so a 4× post fills the whole bar and the marker is at 25%).
  const scaleMax = Math.max(score, 1);
  const postPct = Math.min((score / scaleMax) * 100, 100);
  const baselinePct = Math.min((1 / scaleMax) * 100, 100);

  return (
    <div className="rounded-xl border border-border bg-card p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">Outlier score</h3>
        </div>
        <span
          className={cn(
            "rounded-md px-2 py-0.5 text-xs font-semibold text-white",
            TIER_BAR[tier],
          )}
        >
          {TIER_LABEL[tier]}
        </span>
      </div>

      <p className="mt-2 text-3xl font-bold tracking-tight">
        {formatOutlierScore(score)}
      </p>
      <p className="text-sm text-muted-foreground">
        this video did{" "}
        <span className="font-medium text-foreground">
          {formatOutlierScore(score)}
        </span>{" "}
        the creator&apos;s median views
      </p>

      {/* Gauge */}
      <div className="mt-4">
        <div className="relative h-2.5 w-full overflow-hidden rounded-full bg-muted">
          <div
            className={cn("h-full rounded-full", TIER_BAR[tier])}
            style={{ width: `${postPct}%` }}
          />
          {/* Baseline (1×) marker */}
          <div
            className="absolute top-0 h-full w-0.5 bg-foreground/70"
            style={{ left: `${baselinePct}%` }}
            title="Creator baseline (1×)"
          />
        </div>
        <div className="mt-1.5 flex items-center justify-between text-[11px] text-muted-foreground">
          <span>
            Baseline median:{" "}
            <span className="font-medium text-foreground">
              {formatCount(baselineMedianViews)}
            </span>
          </span>
          <span>
            This video:{" "}
            <span className="font-medium text-foreground">
              {formatCount(views ?? 0)}
            </span>
          </span>
        </div>
      </div>
    </div>
  );
}
