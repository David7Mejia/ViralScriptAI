import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";
import { getOutlierScore } from "@/lib/outlier";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;

  // Fetch the post, joining the creator and (gracefully) the creator's
  // baseline snapshot. If the creator_baselines table / migration 002 is not
  // applied yet, retry without the JOIN so the page still renders.
  const baseSelect =
    "*, creator:creators(*), creator_baselines(median_views, median_engagement_rate, sample_size, computed_at)";

  let { data: post, error: postError } = await supabase
    .from("posts")
    .select(baseSelect)
    .eq("id", id)
    .single();

  if (postError) {
    const retry = await supabase
      .from("posts")
      .select("*, creator:creators(*)")
      .eq("id", id)
      .single();
    post = retry.data;
    postError = retry.error;
  }

  if (postError || !post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

  // Normalize: surface a computed `outlier_score` + the creator baseline
  // snapshot. Degrades gracefully to null ("—" in the UI) when no baseline
  // is available.
  type BaselineRow = {
    median_views?: number | null;
    median_engagement_rate?: number | null;
    sample_size?: number | null;
    computed_at?: string | null;
  };
  type RawPost = Record<string, unknown> & {
    views_count?: number | null;
    outlier_score?: number | null;
    creator_baselines?: BaselineRow[] | BaselineRow | null;
  };

  const raw = post as unknown as RawPost;
  const baselineRow = Array.isArray(raw.creator_baselines)
    ? raw.creator_baselines[0]
    : raw.creator_baselines;
  const baselineMedianViews = baselineRow?.median_views ?? null;
  const computed = getOutlierScore(
    raw.views_count ?? null,
    baselineMedianViews
  );

  const { creator_baselines, ...restPost } = raw;
  void creator_baselines;

  const normalizedPost = {
    ...restPost,
    outlier_score: computed?.score ?? raw.outlier_score ?? null,
    outlier_tier: computed?.tier ?? null,
  };

  const baseline = baselineRow
    ? {
        median_views: baselineRow.median_views ?? null,
        median_engagement_rate: baselineRow.median_engagement_rate ?? null,
        sample_size: baselineRow.sample_size ?? null,
        computed_at: baselineRow.computed_at ?? null,
      }
    : null;

  // Fetch analyses for this post by this user
  const { data: analyses } = await supabase
    .from("analyses")
    .select("*")
    .eq("post_id", id)
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  // Fetch collections this post belongs to
  const { data: collections } = await supabase
    .from("collection_posts")
    .select("collection_id, notes, added_at, collection:collections(id, name, color, icon)")
    .eq("post_id", id);

  return NextResponse.json({
    post: normalizedPost,
    baseline,
    analyses: analyses ?? [],
    collections: collections?.map((cp) => ({
      ...cp.collection,
      notes: cp.notes,
      added_at: cp.added_at,
    })) ?? [],
  });
}
