import { NextRequest, NextResponse } from "next/server";
import { ApifyClient } from "apify-client";
import { ApifyData } from "@/types/apify";
import { requireSession } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";
import { normalizeTikTokData } from "@/lib/normalize-post";
import { uploadPostMedia } from "@/lib/upload-media";

const client = new ApifyClient({
  token: process.env.APIFY_TOKEN,
});

export async function POST(request: NextRequest) {
  const auth = await requireSession();
  if (auth.error) return auth.error;
  const { user } = auth;

  try {
    const body = await request.json();
    const { url }: { url: string } = body;

    if (!url) {
      return NextResponse.json({ error: "URL is required" }, { status: 400 });
    }

    // Scrape via Apify
    const actorInput = {
      excludePinnedPosts: false,
      postURLs: [url],
      profileScrapeSections: ["videos"],
      profileSorting: "latest",
      resultsPerPage: 1,
      shouldDownloadCovers: true,
      shouldDownloadSlideshowImages: false,
      shouldDownloadSubtitles: true,
      shouldDownloadVideos: true,
    };

    const run = await client.actor("OtzYfK1ndEGdwWFKQ").call(actorInput);
    const { items } = await client.dataset(run.defaultDatasetId).listItems();

    if (!items || items.length === 0) {
      return NextResponse.json({ error: "No video data found" }, { status: 404 });
    }

    const rawData = items[0] as ApifyData;
    const { creator, post, media } = normalizeTikTokData(rawData);

    // Upsert creator
    const { data: creatorRow, error: creatorError } = await supabase
      .from("creators")
      .upsert(
        {
          ...creator,
          last_scraped_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        { onConflict: "platform,platform_id" }
      )
      .select("id")
      .single();

    if (creatorError || !creatorRow) {
      console.error("Creator upsert error:", creatorError);
      return NextResponse.json({ error: "Failed to save creator" }, { status: 500 });
    }

    // Upload media to Supabase Storage
    const sanitizedUserId = user.auth0_id.replace(/[|]/g, "_");
    const mediaResult = await uploadPostMedia({
      userId: sanitizedUserId,
      creatorPlatformId: creator.platform_id,
      postPlatformId: post.platform_post_id,
      videoUrl: media.video_url,
      thumbnailUrl: media.thumbnail_url,
      audioUrl: media.audio_url,
      avatarUrl: media.avatar_url,
    });

    // Update creator avatar if we got one
    if (mediaResult.avatar_storage_url) {
      await supabase
        .from("creators")
        .update({ avatar_url: mediaResult.avatar_storage_url })
        .eq("id", creatorRow.id);
    }

    // Upsert post
    const { data: postRow, error: postError } = await supabase
      .from("posts")
      .upsert(
        {
          creator_id: creatorRow.id,
          ...post,
          video_storage_url: mediaResult.video_storage_url,
          thumbnail_storage_url: mediaResult.thumbnail_storage_url,
          audio_storage_url: mediaResult.audio_storage_url,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "platform,platform_post_id" }
      )
      .select("id")
      .single();

    if (postError || !postRow) {
      console.error("Post upsert error:", postError);
      return NextResponse.json({ error: "Failed to save post" }, { status: 500 });
    }

    // Auto-track creator for this user
    await supabase
      .from("tracked_creators")
      .upsert(
        { user_id: user.id, creator_id: creatorRow.id },
        { onConflict: "user_id,creator_id" }
      );

    return NextResponse.json({
      post_id: postRow.id,
      creator_id: creatorRow.id,
      video_storage_url: mediaResult.video_storage_url,
      audio_storage_url: mediaResult.audio_storage_url,
      thumbnail_storage_url: mediaResult.thumbnail_storage_url,
    });
  } catch (error) {
    console.error("Scrape error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}
