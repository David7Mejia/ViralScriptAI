import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";
import { median } from "@/lib/outlier";

/**
 * POST /api/creators/[id]/baseline
 *
 * Recompute the `creator_baselines` row for a creator: the median views and
 * median engagement rate over that creator's posts. Upserts the result.
 *
 * Degrades gracefully: if `creator_baselines` does not exist yet (migration
 * 002 not applied to the live DB), the computed values are still returned
 * with `persisted: false`.
 */
export async function POST(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;

  // Fetch the creator to learn its platform.
  const { data: creator, error: creatorError } = await supabase
    .from("creators")
    .select("id, platform")
    .eq("id", id)
    .single();

  if (creatorError || !creator) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }

  // Pull every post's views + engagement for this creator.
  const { data: posts, error: postsError } = await supabase
    .from("posts")
    .select("views_count, engagement_rate")
    .eq("creator_id", id);

  if (postsError) {
    console.error("Failed to fetch posts for baseline:", postsError);
    return NextResponse.json(
      { error: "Failed to fetch posts" },
      { status: 500 },
    );
  }

  type Row = { views_count: number | null; engagement_rate: number | null };
  const rows = (posts ?? []) as Row[];

  const views = rows
    .map((p) => p.views_count)
    .filter((v): v is number => typeof v === "number" && v > 0);
  const engagements = rows
    .map((p) => p.engagement_rate)
    .filter((v): v is number => typeof v === "number" && v >= 0);

  const medianViews = views.length > 0 ? Math.round(median(views)) : null;
  const medianEngagementRate =
    engagements.length > 0 ? median(engagements) : null;
  const sampleSize = rows.length;

  const baseline = {
    creator_id: id,
    platform: creator.platform,
    median_views: medianViews,
    median_engagement_rate: medianEngagementRate,
    sample_size: sampleSize,
    computed_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };

  const { data: upserted, error: upsertError } = await supabase
    .from("creator_baselines")
    .upsert(baseline, { onConflict: "creator_id,platform" })
    .select()
    .single();

  if (upsertError) {
    // The table may not exist yet — return the computed values anyway.
    console.error("Failed to upsert creator baseline:", upsertError);
    return NextResponse.json({ baseline, persisted: false });
  }

  return NextResponse.json({ baseline: upserted, persisted: true });
}
