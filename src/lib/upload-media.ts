import { supabase } from "./supabase";
import fetch from "node-fetch";

const STORAGE_BUCKET = "videos";

async function downloadFile(url: string): Promise<Buffer> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to download: ${response.statusText}`);
  }
  return Buffer.from(await response.arrayBuffer());
}

async function uploadToStorage(
  path: string,
  buffer: Buffer,
  contentType: string,
  upsert = false
): Promise<string | null> {
  const { error } = await supabase.storage.from(STORAGE_BUCKET).upload(path, buffer, {
    contentType,
    cacheControl: "3600",
    upsert,
  });

  if (error) {
    // If file already exists and we're not upserting, return the existing URL
    if (error.message?.includes("already exists")) {
      const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
      return data.publicUrl;
    }
    console.error(`Upload error for ${path}:`, error);
    return null;
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

export type UploadMediaResult = {
  video_storage_url: string | null;
  thumbnail_storage_url: string | null;
  audio_storage_url: string | null;
  avatar_storage_url: string | null;
};

/**
 * Downloads and uploads video, thumbnail, audio, and avatar to Supabase Storage.
 * Returns the public URLs for each uploaded file.
 */
export async function uploadPostMedia(opts: {
  userId: string;
  creatorPlatformId: string;
  postPlatformId: string;
  videoUrl: string | null;
  thumbnailUrl: string | null;
  audioUrl: string | null;
  avatarUrl: string | null;
}): Promise<UploadMediaResult> {
  const basePath = `${opts.userId}/${opts.creatorPlatformId}`;
  const postPath = `${basePath}/${opts.postPlatformId}`;

  const results: UploadMediaResult = {
    video_storage_url: null,
    thumbnail_storage_url: null,
    audio_storage_url: null,
    avatar_storage_url: null,
  };

  const uploads: Promise<void>[] = [];

  if (opts.videoUrl) {
    uploads.push(
      downloadFile(opts.videoUrl)
        .then((buf) => uploadToStorage(`${postPath}/video.mp4`, buf, "video/mp4"))
        .then((url) => {
          results.video_storage_url = url;
        })
        .catch((e) => console.error("Video upload failed:", e))
    );
  }

  if (opts.thumbnailUrl) {
    uploads.push(
      downloadFile(opts.thumbnailUrl)
        .then((buf) => uploadToStorage(`${postPath}/thumbnail.jpg`, buf, "image/jpeg"))
        .then((url) => {
          results.thumbnail_storage_url = url;
        })
        .catch((e) => console.error("Thumbnail upload failed:", e))
    );
  }

  if (opts.audioUrl) {
    uploads.push(
      downloadFile(opts.audioUrl)
        .then((buf) => uploadToStorage(`${postPath}/audio.mp3`, buf, "audio/mpeg"))
        .then((url) => {
          results.audio_storage_url = url;
        })
        .catch((e) => console.error("Audio upload failed:", e))
    );
  }

  if (opts.avatarUrl) {
    uploads.push(
      downloadFile(opts.avatarUrl)
        .then((buf) => uploadToStorage(`${basePath}/avatar.jpg`, buf, "image/jpeg", true))
        .then((url) => {
          results.avatar_storage_url = url;
        })
        .catch((e) => console.error("Avatar upload failed:", e))
    );
  }

  await Promise.all(uploads);
  return results;
}
