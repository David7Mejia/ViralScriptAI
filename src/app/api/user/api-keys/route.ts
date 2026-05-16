import { NextRequest, NextResponse } from "next/server";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";
import { createHash, randomBytes } from "crypto";

export async function GET() {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const { data, error } = await supabase
    .from("api_keys")
    .select("id, key_prefix, name, last_used_at, created_at")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Failed to fetch API keys" }, { status: 500 });
  }

  return NextResponse.json({ keys: data ?? [] });
}

export async function POST(request: NextRequest) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const body = await request.json();
  const { name } = body;

  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }

  // Generate API key: cc_ prefix + 40 random hex chars
  const rawKey = `cc_${randomBytes(20).toString("hex")}`;
  const keyHash = createHash("sha256").update(rawKey).digest("hex");
  const keyPrefix = rawKey.slice(0, 11); // "cc_" + first 8 hex chars

  const { error } = await supabase.from("api_keys").insert({
    user_id: auth.user.id,
    key_hash: keyHash,
    key_prefix: keyPrefix,
    name,
  });

  if (error) {
    console.error("Failed to create API key:", error);
    return NextResponse.json({ error: "Failed to create API key" }, { status: 500 });
  }

  // Return the raw key only once
  return NextResponse.json({ key: rawKey }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const auth = await requireSession();
  if (auth.error) return auth.error;

  const body = await request.json();
  const { id } = body;

  if (!id) {
    return NextResponse.json({ error: "Key ID is required" }, { status: 400 });
  }

  const { error } = await supabase
    .from("api_keys")
    .delete()
    .eq("id", id)
    .eq("user_id", auth.user.id);

  if (error) {
    return NextResponse.json({ error: "Failed to delete API key" }, { status: 500 });
  }

  return NextResponse.json({ deleted: true });
}
