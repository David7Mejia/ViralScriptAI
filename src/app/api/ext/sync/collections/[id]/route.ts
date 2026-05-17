import { NextRequest, NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";
import { resolveCollectionUuid } from "@/lib/ext-sync";

/**
 * DELETE /api/ext/sync/collections/{id}
 * `{id}` is the extension's Collection.id.
 * Cascades to `collection_posts` via the FK ON DELETE CASCADE.
 * Auth: API key.
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const uuid = await resolveCollectionUuid(auth.user.id, id);
  if (!uuid) {
    // Already gone — treat as success (idempotent delete).
    return NextResponse.json({ ok: true });
  }

  const { error } = await supabase
    .from("collections")
    .delete()
    .eq("id", uuid)
    .eq("user_id", auth.user.id);

  if (error) {
    console.error("[ext/sync/collections/:id] delete failed:", error);
    return NextResponse.json(
      { error: "Failed to delete collection" },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true });
}
