import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

export async function GET(request: NextRequest) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const searchParams = request.nextUrl.searchParams;
  const platform = searchParams.get("platform");
  const search = searchParams.get("search");
  const label = searchParams.get("label");

  let query = supabase
    .from("tracked_creators")
    .select(`
      label,
      notes,
      created_at,
      creator:creators(*)
    `)
    .eq("user_id", auth.user.id);

  if (label) {
    query = query.eq("label", label);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Failed to fetch creators:", error);
    return NextResponse.json({ error: "Failed to fetch creators" }, { status: 500 });
  }

  let creators = data?.map((row) => ({
    ...row.creator,
    label: row.label,
    tracked_notes: row.notes,
    tracked_at: row.created_at,
  })) ?? [];

  // Client-side filters for joined data
  if (platform) {
    creators = creators.filter((c: Record<string, unknown>) => c.platform === platform);
  }
  if (search) {
    const q = search.toLowerCase();
    creators = creators.filter(
      (c: Record<string, unknown>) =>
        (c.username as string)?.toLowerCase().includes(q) ||
        (c.display_name as string)?.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({ creators });
}
