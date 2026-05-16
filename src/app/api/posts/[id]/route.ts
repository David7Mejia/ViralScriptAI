import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;

  const { data: post, error: postError } = await supabase
    .from("posts")
    .select("*, creator:creators(*)")
    .eq("id", id)
    .single();

  if (postError || !post) {
    return NextResponse.json({ error: "Post not found" }, { status: 404 });
  }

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
    post,
    analyses: analyses ?? [],
    collections: collections?.map((cp) => ({
      ...cp.collection,
      notes: cp.notes,
      added_at: cp.added_at,
    })) ?? [],
  });
}
