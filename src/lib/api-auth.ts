import { NextRequest, NextResponse } from "next/server";
import { auth0 } from "./auth0";
import { supabase } from "./supabase";
import { createHash } from "crypto";

export type AuthUser = {
  id: string;
  auth0_id: string;
  email: string | null;
  name: string | null;
};

/**
 * Require an Auth0 session. Returns the app user (from the users table) or a 401 response.
 */
export async function requireSession(): Promise<
  { user: AuthUser; error?: never } | { user?: never; error: NextResponse }
> {
  const session = await auth0.getSession();
  if (!session?.user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  const auth0Id = session.user.sub as string;

  // Upsert user into our users table
  const { data, error } = await supabase
    .from("users")
    .upsert(
      {
        auth0_id: auth0Id,
        email: session.user.email ?? null,
        name: session.user.name ?? null,
        avatar_url: session.user.picture ?? null,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "auth0_id" }
    )
    .select("id, auth0_id, email, name")
    .single();

  if (error || !data) {
    console.error("Failed to upsert user:", error);
    return { error: NextResponse.json({ error: "Failed to authenticate user" }, { status: 500 }) };
  }

  return { user: data as AuthUser };
}

/**
 * Require an API key (for Chrome extension auth).
 * Reads `Authorization: Bearer cc_xxx` header, hashes, looks up in api_keys table.
 */
export async function requireApiKey(
  request: NextRequest
): Promise<{ user: AuthUser; error?: never } | { user?: never; error: NextResponse }> {
  const authHeader = request.headers.get("authorization");
  if (!authHeader?.startsWith("Bearer ")) {
    return { error: NextResponse.json({ error: "Missing API key" }, { status: 401 }) };
  }

  const apiKey = authHeader.slice(7);
  if (!apiKey.startsWith("cc_")) {
    return { error: NextResponse.json({ error: "Invalid API key format" }, { status: 401 }) };
  }

  const keyHash = createHash("sha256").update(apiKey).digest("hex");

  const { data: keyRow, error: keyError } = await supabase
    .from("api_keys")
    .select("user_id, expires_at")
    .eq("key_hash", keyHash)
    .single();

  if (keyError || !keyRow) {
    return { error: NextResponse.json({ error: "Invalid API key" }, { status: 401 }) };
  }

  // Check expiration
  if (keyRow.expires_at && new Date(keyRow.expires_at) < new Date()) {
    return { error: NextResponse.json({ error: "API key expired" }, { status: 401 }) };
  }

  // Update last_used_at
  await supabase.from("api_keys").update({ last_used_at: new Date().toISOString() }).eq("key_hash", keyHash);

  // Fetch user
  const { data: user, error: userError } = await supabase
    .from("users")
    .select("id, auth0_id, email, name")
    .eq("id", keyRow.user_id)
    .single();

  if (userError || !user) {
    return { error: NextResponse.json({ error: "User not found" }, { status: 401 }) };
  }

  return { user: user as AuthUser };
}
