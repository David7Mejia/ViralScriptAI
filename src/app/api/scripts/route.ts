import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

/**
 * GET /api/scripts — list the current user's saved scripts.
 *
 * Degrades gracefully: if the `scripts` table does not exist yet
 * (migration 002 not applied to the live DB), returns an empty list.
 */
export async function GET() {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { data, error } = await supabase
    .from("scripts")
    .select("*")
    .eq("user_id", auth.user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    console.error("Failed to fetch scripts:", error);
    // Table may not exist yet — fail soft.
    return NextResponse.json({ scripts: [] });
  }

  return NextResponse.json({ scripts: data ?? [] });
}

/**
 * POST /api/scripts — create a new script draft.
 * Body: partial script fields (title, status, topic_json, research_json,
 * hooks_json, body, reference_post_ids).
 */
export async function POST(request: NextRequest) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const row: Record<string, unknown> = {
    user_id: auth.user.id,
    title: typeof body.title === "string" ? body.title : "Untitled script",
    status: typeof body.status === "string" ? body.status : "draft",
    topic_json: body.topic_json ?? null,
    research_json: body.research_json ?? null,
    hooks_json: body.hooks_json ?? null,
    body: typeof body.body === "string" ? body.body : null,
    reference_post_ids: Array.isArray(body.reference_post_ids)
      ? body.reference_post_ids
      : null,
    updated_at: new Date().toISOString(),
  };

  const { data, error } = await supabase
    .from("scripts")
    .insert(row)
    .select()
    .single();

  if (error) {
    console.error("Failed to create script:", error);
    return NextResponse.json(
      { error: "Failed to create script" },
      { status: 500 },
    );
  }

  return NextResponse.json({ script: data }, { status: 201 });
}
