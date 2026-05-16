import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;
  const body = await request.json().catch(() => ({}));

  const { error } = await supabase
    .from("tracked_creators")
    .upsert(
      {
        user_id: auth.user.id,
        creator_id: id,
        label: body.label ?? null,
        notes: body.notes ?? null,
      },
      { onConflict: "user_id,creator_id" }
    );

  if (error) {
    console.error("Track error:", error);
    return NextResponse.json({ error: "Failed to track creator" }, { status: 500 });
  }

  return NextResponse.json({ tracked: true });
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { id } = await params;

  await supabase
    .from("tracked_creators")
    .delete()
    .eq("user_id", auth.user.id)
    .eq("creator_id", id);

  return NextResponse.json({ tracked: false });
}
