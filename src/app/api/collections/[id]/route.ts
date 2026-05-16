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
  const sort = searchParams.get("sort") || "added_at";
  const page = parseInt(searchParams.get("page") || "1");
  const limit = parseInt(searchParams.get("limit") || "20");
  const offset = (page - 1) * limit;

  // Fetch collection
  const { data: collection, error: collError } = await supabase
    .from("collections")
    .select("*")
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .single();

  if (collError || !collection) {
    return NextResponse.json({ error: "Collection not found" }, { status: 404 });
  }

  // Fetch posts in collection
  const { data: collectionPosts, count, error: postsError } = await supabase
    .from("collection_posts")
    .select("added_at, notes, post:posts(*, creator:creators(*))", { count: "exact" })
    .eq("collection_id", id)
    .order(sort === "added_at" ? "added_at" : "added_at", { ascending: false })
    .range(offset, offset + limit - 1);

  if (postsError) {
    console.error("Failed to fetch collection posts:", postsError);
    return NextResponse.json({ error: "Failed to fetch posts" }, { status: 500 });
  }

  return NextResponse.json({
    collection,
    posts: collectionPosts?.map((cp) => ({
      ...cp.post,
      added_at: cp.added_at,
      notes: cp.notes,
    })) ?? [],
    pagination: {
      page,
      limit,
      total: count ?? 0,
      totalPages: Math.ceil((count ?? 0) / limit),
    },
  });
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;
  const body = await request.json();

  const { data, error } = await supabase
    .from("collections")
    .update({
      ...(body.name !== undefined && { name: body.name }),
      ...(body.description !== undefined && { description: body.description }),
      ...(body.color !== undefined && { color: body.color }),
      ...(body.icon !== undefined && { icon: body.icon }),
      updated_at: new Date().toISOString(),
    })
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .select()
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Failed to update collection" }, { status: 500 });
  }

  return NextResponse.json({ collection: data });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;

  const { error } = await supabase
    .from("collections")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.user.id);

  if (error) {
    return NextResponse.json({ error: "Failed to delete collection" }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
