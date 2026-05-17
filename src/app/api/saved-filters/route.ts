import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

/**
 * GET /api/saved-filters — list the current user's saved filter presets.
 *
 * Degrades gracefully: if the `saved_filters` table does not exist yet
 * (migration 002 not applied to the live DB), returns an empty list.
 */
export async function GET() {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { data, error } = await supabase
    .from("saved_filters")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch saved filters:", error);
    // Table may not exist yet — fail soft.
    return NextResponse.json({ savedFilters: [] });
  }

  return NextResponse.json({ savedFilters: data ?? [] });
}

/**
 * POST /api/saved-filters — create a saved filter preset.
 * Body: { name: string, filter_json: object }
 */
export async function POST(request: NextRequest) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  let body: { name?: unknown; filter_json?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("saved_filters")
    .insert({
      user_id: auth.user.id,
      name,
      filter_json: body.filter_json ?? {},
    })
    .select()
    .single();

  if (error) {
    console.error("Failed to create saved filter:", error);
    return NextResponse.json(
      { error: "Failed to create saved filter" },
      { status: 500 },
    );
  }

  return NextResponse.json({ savedFilter: data }, { status: 201 });
}
