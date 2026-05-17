import { NextRequest, NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";
import {
  EXT_COLLECTION_ID_PREFIX,
  type CollectionPayload,
} from "@/lib/ext-sync";

/**
 * Extension <-> Supabase collection-id mapping.
 *
 * The extension's `Collection.id` is a client-generated string, while
 * `collections.id` is a UUID PK. The live schema has no `external_id`
 * column on `collections`, so to avoid a migration we persist the
 * extension's id in the `collections.icon` column with the
 * `ext-collection:` prefix. This lets the id round-trip on GET and be
 * used as the join key for the post-collections route. `icon` is
 * otherwise unused by the extension sync flow (the extension stores its
 * emoji client-side only).
 */

const EXT_ID_PREFIX = EXT_COLLECTION_ID_PREFIX;

/** Find a collection row by the extension's client id (encoded in `icon`). */
async function findByExtId(userId: string, extId: string) {
  const { data } = await supabase
    .from("collections")
    .select("id, name, color, icon, description")
    .eq("user_id", userId)
    .eq("icon", `${EXT_ID_PREFIX}${extId}`)
    .maybeSingle();
  return data;
}

/**
 * GET /api/ext/sync/collections
 * Returns { collections: Collection[] } in the extension's shape.
 */
export async function GET(request: NextRequest) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const { data, error } = await supabase
    .from("collections")
    .select("id, name, color, icon, description, created_at")
    .eq("user_id", auth.user.id)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("[ext/sync/collections] list failed:", error);
    return NextResponse.json(
      { error: "Failed to list collections" },
      { status: 500 }
    );
  }

  const collections = (data ?? []).map((row) => {
    const icon = (row.icon as string) ?? "";
    const extId = icon.startsWith(EXT_ID_PREFIX)
      ? icon.slice(EXT_ID_PREFIX.length)
      : (row.id as string);
    return {
      id: extId,
      name: row.name as string,
      type: "manual" as const,
      color: (row.color as string) || "orange",
      emoji: undefined,
      createdAt: row.created_at
        ? new Date(row.created_at as string).getTime()
        : Date.now(),
    };
  });

  return NextResponse.json({ collections });
}

/**
 * POST /api/ext/sync/collections
 * Body: { collection: Collection }
 * Upserts a collection. The extension's string id is persisted (encoded in
 * the `icon` column with an `ext-collection:` prefix) so it round-trips and
 * can be used as the post-collections join key without a schema migration.
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  let body: { collection?: CollectionPayload };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const c = body.collection;
  if (!c || !c.id || !c.name) {
    return NextResponse.json(
      { error: "collection with id and name is required" },
      { status: 400 }
    );
  }

  const existing = await findByExtId(auth.user.id, c.id);

  const rowValues = {
    user_id: auth.user.id,
    name: c.name,
    color: c.color ?? "orange",
    icon: `${EXT_ID_PREFIX}${c.id}`,
    updated_at: new Date().toISOString(),
  };

  let savedId: string | undefined;
  if (existing) {
    const { data, error } = await supabase
      .from("collections")
      .update(rowValues)
      .eq("id", existing.id)
      .select("id")
      .single();
    if (error || !data) {
      console.error("[ext/sync/collections] update failed:", error);
      return NextResponse.json(
        { error: "Failed to update collection" },
        { status: 500 }
      );
    }
    savedId = data.id as string;
  } else {
    const { data, error } = await supabase
      .from("collections")
      .insert(rowValues)
      .select("id")
      .single();
    if (error || !data) {
      console.error("[ext/sync/collections] insert failed:", error);
      return NextResponse.json(
        { error: "Failed to create collection" },
        { status: 500 }
      );
    }
    savedId = data.id as string;
  }

  return NextResponse.json({ ok: true, id: c.id, supabase_id: savedId });
}
