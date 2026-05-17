import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

/**
 * GET /api/scripts/[id] — fetch a single saved script owned by the user.
 */
export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;

  const { data, error } = await supabase
    .from("scripts")
    .select("*")
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Script not found" }, { status: 404 });
  }

  return NextResponse.json({ script: data });
}

/**
 * PATCH /api/scripts/[id] — update fields on a saved script.
 * Body: partial script fields. Only known columns are written.
 */
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (typeof body.title === "string") patch.title = body.title;
  if (typeof body.status === "string") patch.status = body.status;
  if ("topic_json" in body) patch.topic_json = body.topic_json;
  if ("research_json" in body) patch.research_json = body.research_json;
  if ("hooks_json" in body) patch.hooks_json = body.hooks_json;
  if (typeof body.body === "string") patch.body = body.body;
  if (Array.isArray(body.reference_post_ids))
    patch.reference_post_ids = body.reference_post_ids;

  const { data, error } = await supabase
    .from("scripts")
    .update(patch)
    .eq("id", id)
    .eq("user_id", auth.user.id)
    .select()
    .single();

  if (error || !data) {
    console.error("Failed to update script:", error);
    return NextResponse.json(
      { error: "Failed to update script" },
      { status: 500 },
    );
  }

  return NextResponse.json({ script: data });
}
