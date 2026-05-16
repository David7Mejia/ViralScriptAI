import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

export async function GET() {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { data, error } = await supabase
    .from("collections")
    .select("*, collection_posts(count)")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch collections:", error);
    return NextResponse.json({ error: "Failed to fetch collections" }, { status: 500 });
  }

  const collections = data?.map((c) => ({
    ...c,
    post_count: c.collection_posts?.[0]?.count ?? 0,
    collection_posts: undefined,
  })) ?? [];

  return NextResponse.json({ collections });
}

export async function POST(request: NextRequest) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const body = await request.json();
  const { name, description, color, icon } = body;

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("collections")
    .insert({
      user_id: auth.user.id,
      name,
      description: description ?? null,
      color: color ?? null,
      icon: icon ?? null,
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to create collection:", error);
    return NextResponse.json({ error: "Failed to create collection" }, { status: 500 });
  }

  return NextResponse.json({ collection: data }, { status: 201 });
}
