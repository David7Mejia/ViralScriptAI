import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;
  const searchParams = request.nextUrl.searchParams;
  const sort = searchParams.get("sort") || "views_count";
  const order = searchParams.get("order") || "desc";
  const postType = searchParams.get("post_type");
  const minLikes = searchParams.get("min_likes");
  const minViews = searchParams.get("min_views");
  const dateFrom = searchParams.get("date_from");
  const dateTo = searchParams.get("date_to");
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  // Fetch creator
  const { data: creator, error: creatorError } = await supabase
    .from("creators")
    .select("*")
    .eq("id", id)
    .single();

  if (creatorError || !creator) {
    return NextResponse.json({ error: "Creator not found" }, { status: 404 });
  }

  // Check if user is tracking this creator
  const { data: tracking } = await supabase
    .from("tracked_creators")
    .select("label, notes")
    .eq("user_id", auth.user.id)
    .eq("creator_id", id)
    .single();

  // Fetch posts with filters
  let postsQuery = supabase
    .from("posts")
    .select("*", { count: "exact" })
    .eq("creator_id", id);

  if (postType) postsQuery = postsQuery.eq("post_type", postType);
  if (minLikes) postsQuery = postsQuery.gte("likes_count", parseInt(minLikes));
  if (minViews) postsQuery = postsQuery.gte("views_count", parseInt(minViews));
  if (dateFrom) postsQuery = postsQuery.gte("published_at", dateFrom);
  if (dateTo) postsQuery = postsQuery.lte("published_at", dateTo);

  const ascending = order === "asc";
  postsQuery = postsQuery
    .order(sort, { ascending })
    .range(offset, offset + limit - 1);

  const { data: posts, count, error: postsError } = await postsQuery;

  if (postsError) {
    console.error("Failed to fetch posts:", postsError);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }

  return NextResponse.json({
    creator: {
      ...creator,
      is_tracked: !!tracking,
      label: tracking?.label ?? null,
      tracked_notes: tracking?.notes ?? null,
    },
    posts: posts ?? [],
    pagination: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  });
}
