import { NextRequest, NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

/**
 * GET /api/ext/posts/:id/analysis - Get analysis for a post
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const { id } = await params;

  const { data: analyses, error } = await supabase
    .from("analyses")
    .select("*")
    .eq("post_id", id)
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Failed to fetch analysis" }, { status: 500 });
  }

  return NextResponse.json({
    analysis: analyses?.[0] ?? null,
    all_analyses: analyses ?? [],
  });
}
