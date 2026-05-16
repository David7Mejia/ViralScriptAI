import { NextRequest, NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

/**
 * GET /api/ext/creators/:platform/:username - Get or create creator profile
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ platform: string; username: string }> }
) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const { platform, username } = await params;

  if (!["tiktok", "instagram"].includes(platform)) {
    return NextResponse.json({ error: "Invalid platform" }, { status: 400 });
  }

  // Look up creator by username
  const { data: creator, error } = await supabase
    .from("creators")
    .select("*")
    .eq("platform", platform)
    .eq("username", username)
    .single();

  if (error || !creator) {
    return NextResponse.json({ error: "Creator not found. Scrape a post first." }, { status: 404 });
  }

  // Get their posts sorted by engagement
  const searchParams = request.nextUrl.searchParams;
  const sort = searchParams.get("sort") || "views_count";
  const limit = parseInt(searchParams.get("limit") || "50");

  const { data: posts } = await supabase
    .from("posts")
    .select("id, platform_post_id, post_type, caption, likes_count, views_count, comments_count, shares_count, saves_count, thumbnail_storage_url, published_at")
    .eq("creator_id", creator.id)
    .order(sort, { ascending: false })
    .limit(limit);

  return NextResponse.json({
    creator,
    posts: posts ?? [],
  });
}
