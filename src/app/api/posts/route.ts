import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";
import { getOutlierScore } from "@/lib/outlier";

/**
 * Map a `posted_within` keyword to an ISO timestamp lower-bound.
 * Supported values: 24h, 7d, 30d, 90d, 6m, 12m.
 */
function postedWithinToDate(value: string): string | null {
  const now = Date.now();
  const day = 86_400_000;
  const map: Record<string, number> = {
    "24h": day,
    "7d": 7 * day,
    "30d": 30 * day,
    "90d": 90 * day,
    "6m": 182 * day,
    "12m": 365 * day,
  };
  const delta = map[value];
  if (!delta) return null;
  return new Date(now - delta).toISOString();
}

export async function GET(request: NextRequest) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const searchParams = request.nextUrl.searchParams;
  const creatorId = searchParams.get("creator_id");
  const platform = searchParams.get("platform");
  const sort = searchParams.get("sort") || "views_count";
  const order = searchParams.get("order") || "desc";
  const postType = searchParams.get("post_type");
  const minLikes = searchParams.get("min_likes");
  const minViews = searchParams.get("min_views");
  const maxViews = searchParams.get("max_views");
  const dateFrom = searchParams.get("date_from");
  const dateTo = searchParams.get("date_to");
  const search = searchParams.get("search");
  // M1: new filter params
  const minOutlier = searchParams.get("min_outlier");
  const maxOutlier = searchParams.get("max_outlier");
  const niche = searchParams.get("niche");
  const format = searchParams.get("format");
  const minEngagement = searchParams.get("min_engagement");
  const maxEngagement = searchParams.get("max_engagement");
  const postedWithin = searchParams.get("posted_within");
  // creator_ids: comma-separated multi-select of tracked creators
  const creatorIdsParam = searchParams.get("creator_ids");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  // Only show posts from creators the user tracks
  const { data: trackedCreators } = await supabase
    .from("tracked_creators")
    .select("creator_id")
    .eq("user_id", auth.user.id);

  let trackedIds = trackedCreators?.map((tc) => tc.creator_id) ?? [];

  // Narrow to the requested creators (multi-select), if any.
  if (creatorIdsParam) {
    const requested = creatorIdsParam.split(",").map((s) => s.trim()).filter(Boolean);
    if (requested.length > 0) {
      trackedIds = trackedIds.filter((id) => requested.includes(id));
    }
  }

  if (trackedIds.length === 0) {
    return NextResponse.json({ posts: [], pagination: { page, limit, total: 0, totalPages: 0 } });
  }

  // JOIN creator_baselines so we can surface (and filter on) outlier_score.
  // The JOIN degrades gracefully: if creator_baselines does not exist yet,
  // we retry without it so the feed still renders.
  const baseSelect =
    "*, creator:creators(*), creator_baselines(median_views, median_engagement_rate, sample_size)";

  function buildQuery(selectClause: string) {
    let q = supabase
      .from("posts")
      .select(selectClause, { count: "exact" })
      .in("creator_id", trackedIds);

    if (creatorId) q = q.eq("creator_id", creatorId);
    if (platform) q = q.eq("platform", platform);
    if (postType) q = q.eq("post_type", postType);
    if (niche) q = q.eq("niche", niche);
    if (format) q = q.eq("format", format);
    if (minLikes) q = q.gte("likes_count", parseInt(minLikes));
    if (minViews) q = q.gte("views_count", parseInt(minViews));
    if (maxViews) q = q.lte("views_count", parseInt(maxViews));
    if (minEngagement) q = q.gte("engagement_rate", parseFloat(minEngagement));
    if (maxEngagement) q = q.lte("engagement_rate", parseFloat(maxEngagement));
    if (minOutlier) q = q.gte("outlier_score", parseFloat(minOutlier));
    if (maxOutlier) q = q.lte("outlier_score", parseFloat(maxOutlier));
    if (dateFrom) q = q.gte("published_at", dateFrom);
    if (dateTo) q = q.lte("published_at", dateTo);
    if (postedWithin) {
      const since = postedWithinToDate(postedWithin);
      if (since) q = q.gte("published_at", since);
    }
    if (search) q = q.ilike("caption", `%${search}%`);

    const ascending = order === "asc";
    return q.order(sort, { ascending }).range(offset, offset + limit - 1);
  }

  let { data: posts, count, error } = await buildQuery(baseSelect);

  // Graceful degradation: retry without the creator_baselines JOIN if the
  // migration has not been applied to the live DB yet.
  if (error) {
    const retry = await buildQuery("*, creator:creators(*)");
    posts = retry.data;
    count = retry.count;
    error = retry.error;
  }

  if (error) {
    console.error("Failed to fetch posts:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }

  // Normalize: surface an `outlier_score` computed from the joined baseline,
  // falling back to the stored column, falling back to null ("—" in UI).
  type RawPost = Record<string, unknown> & {
    views_count?: number | null;
    outlier_score?: number | null;
    creator_baselines?:
      | { median_views?: number | null }[]
      | { median_views?: number | null }
      | null;
  };

  const normalized = ((posts ?? []) as unknown as RawPost[]).map((p) => {
    const baselineRow = Array.isArray(p.creator_baselines)
      ? p.creator_baselines[0]
      : p.creator_baselines;
    const baselineMedianViews = baselineRow?.median_views ?? null;
    const computed = getOutlierScore(p.views_count ?? null, baselineMedianViews);
    const { creator_baselines, ...rest } = p;
    void creator_baselines;
    return {
      ...rest,
      outlier_score: computed?.score ?? p.outlier_score ?? null,
      outlier_tier: computed?.tier ?? null,
      baseline_median_views: baselineMedianViews,
    };
  });

  return NextResponse.json({
    posts: normalized,
    pagination: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  });
}
