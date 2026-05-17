import { NextRequest, NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

/**
 * Thumbnail storage for extension-synced posts.
 *
 * The extension caches media as `media://` blob refs locally and uploads the
 * raw thumbnail bytes here (base64 JSON — service workers can't reliably POST
 * large FormData). We store them in the existing `videos` Supabase Storage
 * bucket under `ext-thumbnails/<postId>/thumb` and, when the post is already
 * synced, also write the public URL onto `posts.thumbnail_storage_url`.
 */

const STORAGE_BUCKET = "videos";

function storagePath(postId: string): string {
  // Encode the id to keep the path safe (extension ids can contain `/`, `:`).
  return `ext-thumbnails/${encodeURIComponent(postId)}/thumb`;
}

/**
 * PUT /api/ext/sync/thumbnails/{id}
 * Body: { base64: string; contentType?: string; sourceUrl?: string }
 * `{id}` is the extension SavedAd id.
 * Auth: API key.
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  let body: { base64?: string; contentType?: string; sourceUrl?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  if (!body.base64 || typeof body.base64 !== "string") {
    return NextResponse.json(
      { error: "base64 image data is required" },
      { status: 400 }
    );
  }

  const contentType = body.contentType || "image/jpeg";
  let buffer: Buffer;
  try {
    buffer = Buffer.from(body.base64, "base64");
  } catch {
    return NextResponse.json(
      { error: "Invalid base64 data" },
      { status: 400 }
    );
  }
  if (buffer.length === 0) {
    return NextResponse.json(
      { error: "Empty thumbnail data" },
      { status: 400 }
    );
  }

  const path = storagePath(id);
  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(path, buffer, {
      contentType,
      cacheControl: "86400",
      upsert: true,
    });

  if (uploadError) {
    console.error("[ext/sync/thumbnails/:id] upload failed:", uploadError);
    return NextResponse.json(
      { error: "Failed to store thumbnail", detail: uploadError.message },
      { status: 500 }
    );
  }

  const { data: pub } = supabase.storage
    .from(STORAGE_BUCKET)
    .getPublicUrl(path);
  const publicUrl = pub.publicUrl;

  // If the post is already synced, point it at the stored thumbnail.
  await supabase
    .from("posts")
    .update({ thumbnail_storage_url: publicUrl })
    .eq("external_id", id);

  return NextResponse.json({ ok: true, url: publicUrl });
}

/**
 * GET /api/ext/sync/thumbnails/{id}
 * Streams the stored thumbnail bytes with the correct content-type.
 * Auth: API key.
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const { id } = await params;
  if (!id) {
    return NextResponse.json({ error: "id is required" }, { status: 400 });
  }

  const { data, error } = await supabase.storage
    .from(STORAGE_BUCKET)
    .download(storagePath(id));

  if (error || !data) {
    return NextResponse.json(
      { error: "Thumbnail not found" },
      { status: 404 }
    );
  }

  const arrayBuffer = await data.arrayBuffer();
  const contentType = data.type || "image/jpeg";

  return new NextResponse(arrayBuffer, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "public, max-age=86400",
    },
  });
}
