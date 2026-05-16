import { NextRequest, NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

/**
 * GET /api/ext/collections - List user's collections
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const { data, error } = await supabase
    .from("collections")
    .select("id, name, description, color, icon")
    .eq("user_id", auth.user.id)
    .order("name");

  if (error) {
    return NextResponse.json({ error: "Failed to fetch collections" }, { status: 500 });
  }

  return NextResponse.json({ collections: data ?? [] });
}

/**
 * POST /api/ext/collections - Create a collection
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const { name, description } = body;

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("collections")
    .insert({ user_id: auth.user.id, name, description: description ?? null })
    .select("id, name")
    .single();

  if (error) {
    return NextResponse.json({ error: "Failed to create collection" }, { status: 500 });
  }

  return NextResponse.json({ collection: data }, { status: 201 });
}
