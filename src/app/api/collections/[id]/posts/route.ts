import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession();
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
      {
        collection_id: id,
        post_id,
        notes: notes ?? null,
      },
      { onConflict: "collection_id,post_id" }
    );

  if (error) {
    console.error("Failed to add post to collection:", error);
    return NextResponse.json({ error: "Failed to add post" }, { status: 500 });
  }

  return NextResponse.json({ added: true }, { status: 201 });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;
  const body = await request.json();
  const { post_id } = body;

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

  await supabase
    .from("collection_posts")
    .delete()
    .eq("collection_id", id)
    .eq("post_id", post_id);

  return NextResponse.json({ removed: true });
}
