import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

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
  const dateFrom = searchParams.get("date_from");
  const dateTo = searchParams.get("date_to");
  const search = searchParams.get("search");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  // Only show posts from creators the user tracks
  const { data: trackedCreators } = await supabase
    .from("tracked_creators")
    .select("creator_id")
    .eq("user_id", auth.user.id);

  const trackedIds = trackedCreators?.map((tc) => tc.creator_id) ?? [];
  if (trackedIds.length === 0) {
    return NextResponse.json({ posts: [], pagination: { page, limit, total: 0, totalPages: 0 } });
  }

  let query = supabase
    .from("posts")
    .select("*, creator:creators(*)", { count: "exact" })
    .in("creator_id", trackedIds);

  if (creatorId) query = query.eq("creator_id", creatorId);
  if (platform) query = query.eq("platform", platform);
  if (postType) query = query.eq("post_type", postType);
  if (minLikes) query = query.gte("likes_count", parseInt(minLikes));
  if (minViews) query = query.gte("views_count", parseInt(minViews));
  if (dateFrom) query = query.gte("published_at", dateFrom);
  if (dateTo) query = query.lte("published_at", dateTo);
  if (search) query = query.ilike("caption", `%${search}%`);

  const ascending = order === "asc";
  query = query.order(sort, { ascending }).range(offset, offset + limit - 1);

  const { data: posts, count, error } = await query;

  if (error) {
    console.error("Failed to fetch posts:", error);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }

  return NextResponse.json({
    posts: posts ?? [],
    pagination: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  });
}
