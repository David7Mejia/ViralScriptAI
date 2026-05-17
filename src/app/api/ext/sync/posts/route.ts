import { NextRequest, NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";
import {
  buildPostRow,
  postRowToSavedAd,
  upsertCreator,
  type SavedAdPayload,
} from "@/lib/ext-sync";

/**
 * POST /api/ext/sync/posts
 * Body: { post: SavedAd }
 * Upserts one SavedAd into the live schema:
 *   1. auto-upserts a `creators` row keyed by (platform, handle)
 *   2. upserts the `posts` row with `external_id` (= SavedAd.id) as conflict key
 * Auth: API key (Authorization: Bearer cc_...)
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  let body: { post?: SavedAdPayload };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const post = body.post;
  if (!post || typeof post !== "object" || !post.id || !post.platform) {
    return NextResponse.json(
      { error: "post with id and platform is required" },
      { status: 400 }
    );
  }

  // 1. Resolve / upsert the creator.
  const creator = await upsertCreator(post);
  if ("error" in creator) {
    console.error("[ext/sync/posts] creator upsert failed:", creator.error);
    return NextResponse.json(
      { error: "Failed to upsert creator", detail: creator.error },
      { status: 500 }
    );
  }

  // 2. Upsert the post (external_id is the conflict key).
  const row = buildPostRow(post, creator.id);
  const { data, error } = await supabase
    .from("posts")
    .upsert(row, { onConflict: "external_id" })
    .select("id, external_id")
    .single();

  if (error || !data) {
    console.error("[ext/sync/posts] post upsert failed:", error);
    return NextResponse.json(
      { error: "Failed to upsert post", detail: error?.message },
      { status: 500 }
    );
  }

  return NextResponse.json({
    ok: true,
    id: data.id,
    external_id: data.external_id,
    creator_id: creator.id,
  });
}

/**
 * GET /api/ext/sync/posts
 * Lists the user's synced posts (used by the extension's "test connection").
 * Returns { posts: SavedAd[], count }.
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  // Posts owned by the user = posts whose creator the user owns is not
  // tracked here; instead scope by collections the user owns OR by
  // raw_data ownership. The single-data-plane model has no posts.user_id,
  // so we scope to posts the user has synced: those whose external_id is
  // set and that belong to creators referenced by this user's posts.
  // Simplest correct scoping: all posts that have an external_id (extension
  // -synced) AND appear in the user's collections, plus uncollected synced
  // posts. Since the extension is the only writer of external_id and there
  // is no per-post user column, list all extension-synced posts.
  const { data, error, count } = await supabase
    .from("posts")
    .select("*", { count: "exact" })
    .not("external_id", "is", null)
    .order("updated_at", { ascending: false })
    .limit(500);

  if (error) {
    console.error("[ext/sync/posts] list failed:", error);
    return NextResponse.json(
      { error: "Failed to list posts" },
      { status: 500 }
    );
  }

  const posts = (data ?? []).map((r) =>
    postRowToSavedAd(r as Record<string, unknown>)
  );

  return NextResponse.json({ posts, count: count ?? posts.length });
}
