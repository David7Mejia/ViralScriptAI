import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

/**
 * GET /api/creators/suggested
 *
 * Returns creators in the DB that the current user is NOT already tracking —
 * the suggestions grid on the Channels page. The existing `/api/creators`
 * route returns only tracked creators.
 *
 * Query params:
 *   platform — optional, filter by platform
 *   search   — optional, case-insensitive match on username / display_name
 *   limit    — optional, default 24
 */
export async function GET(request: NextRequest) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const searchParams = request.nextUrl.searchParams;
  const platform = searchParams.get("platform");
  const search = searchParams.get("search");
  const limit = Math.min(parseInt(searchParams.get("limit") || "24"), 100);

  // Which creators is this user already tracking? Exclude them from suggestions.
  const { data: tracked, error: trackedError } = await supabase
    .from("tracked_creators")
    .select("creator_id")
    .eq("user_id", auth.user.id);

  if (trackedError) {
    console.error("Failed to fetch tracked creators:", trackedError);
    return NextResponse.json(
      { error: "Failed to fetch suggestions" },
      { status: 500 }
    );
  }

  const trackedIds = (tracked ?? []).map((row) => row.creator_id as string);

  let query = supabase
    .from("creators")
    .select("*")
    .order("followers_count", { ascending: false, nullsFirst: false })
    .limit(limit);

  if (platform) {
    query = query.eq("platform", platform);
  }

  if (search) {
    // ilike on username OR display_name
    query = query.or(
      `username.ilike.%${search}%,display_name.ilike.%${search}%`
    );
  }

  if (trackedIds.length > 0) {
    query = query.not("id", "in", `(${trackedIds.join(",")})`);
  }

  const { data, error } = await query;

  if (error) {
    console.error("Failed to fetch suggested creators:", error);
    return NextResponse.json(
      { error: "Failed to fetch suggestions" },
      { status: 500 }
    );
  }

  return NextResponse.json({ creators: data ?? [] });
}
