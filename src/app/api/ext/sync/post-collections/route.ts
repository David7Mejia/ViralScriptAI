import { NextRequest, NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";
import { resolveCollectionUuid, resolvePostUuid } from "@/lib/ext-sync";

/**
 * POST /api/ext/sync/post-collections
 * Body: { postIds: string[]; collectionId: string }
 * Adds posts to a collection (rows in `collection_posts`).
 * `postIds` are extension SavedAd ids (posts.external_id); `collectionId`
 * is the extension's Collection.id. Both are resolved to Supabase UUIDs.
 * Auth: API key.
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  let body: { postIds?: string[]; collectionId?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const { postIds, collectionId } = body;
  if (!Array.isArray(postIds) || postIds.length === 0 || !collectionId) {
    return NextResponse.json(
      { error: "postIds (non-empty array) and collectionId are required" },
      { status: 400 }
    );
  }

  const collectionUuid = await resolveCollectionUuid(auth.user.id, collectionId);
  if (!collectionUuid) {
    return NextResponse.json(
      { error: "Collection not found — sync the collection first" },
      { status: 404 }
    );
  }

  // Resolve each external post id → posts.id UUID.
  const resolved = await Promise.all(
    postIds.map(async (extId) => ({
      extId,
      uuid: await resolvePostUuid(extId),
    }))
  );

  const rows = resolved
    .filter((r) => r.uuid)
    .map((r) => ({ collection_id: collectionUuid, post_id: r.uuid as string }));

  const missing = resolved.filter((r) => !r.uuid).map((r) => r.extId);

  if (rows.length > 0) {
    const { error } = await supabase
      .from("collection_posts")
      .upsert(rows, { onConflict: "collection_id,post_id" });
    if (error) {
      console.error("[ext/sync/post-collections] upsert failed:", error);
      return NextResponse.json(
        { error: "Failed to add posts to collection" },
        { status: 500 }
      );
    }
  }

  return NextResponse.json({ ok: true, added: rows.length, missing });
}

/**
 * DELETE /api/ext/sync/post-collections?postId=...&collectionId=...
 * Removes one post from one collection.
 * Auth: API key.
 */
export async function DELETE(request: NextRequest) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const postId = request.nextUrl.searchParams.get("postId");
  const collectionId = request.nextUrl.searchParams.get("collectionId");
  if (!postId || !collectionId) {
    return NextResponse.json(
      { error: "postId and collectionId query params are required" },
      { status: 400 }
    );
  }

  const collectionUuid = await resolveCollectionUuid(auth.user.id, collectionId);
  const postUuid = await resolvePostUuid(postId);
  if (!collectionUuid || !postUuid) {
    // Nothing to remove — idempotent success.
    return NextResponse.json({ ok: true });
  }

  const { error } = await supabase
    .from("collection_posts")
    .delete()
    .eq("collection_id", collectionUuid)
    .eq("post_id", postUuid);

  if (error) {
    console.error("[ext/sync/post-collections] delete failed:", error);
    return NextResponse.json(
      { error: "Failed to remove post from collection" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
