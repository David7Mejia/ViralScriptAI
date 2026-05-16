import { NextRequest, NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

/**
 * POST /api/ext/collections/:id/posts - Save post to collection
 */
export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  const body = await request.json();
  const { post_id, notes } = body;

  if (!post_id) {
    return NextResponse.json({ error: "post_id is required" }, { status: 400 });
  }

  // Verify collection belongs to user
  const { data: collection } = await supabase
    .from("collections")
    .select("id")
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .single();

  if (!collection) {
    return NextResponse.json({ error: "Collection not found" }, { status: 404 });
  }

  const { error } = await supabase
    .from("collection_posts")
    .upsert(
      { collection_id: id, post_id, notes: notes ?? null },
      { onConflict: "collection_id,post_id" }
    );

  if (error) {
    return NextResponse.json({ error: "Failed to add post" }, { status: 500 });
  }

  return NextResponse.json({ added: true }, { status: 201 });
}
