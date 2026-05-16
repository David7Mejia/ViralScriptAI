import { NextRequest, NextResponse } from "next/server";
import { requireApiKey } from "@/lib/api-auth";
import { supabase } from "@/lib/supabase";

/**
 * POST /api/ext/posts - Submit posts for scraping + optional analysis
 * Auth: API key
 *
 * Body: {
 *   posts: Array<{ url: string; platform: "tiktok" | "instagram"; collection_id?: string }>
 *   analyze?: boolean
 * }
 */
export async function POST(request: NextRequest) {
  const auth = await requireApiKey(request);
  if (auth.error) return auth.error;

  const body = await request.json();
  const { posts, analyze = false } = body;

  if (!Array.isArray(posts) || posts.length === 0) {
    return NextResponse.json({ error: "posts array is required" }, { status: 400 });
  }

  if (posts.length > 10) {
    return NextResponse.json({ error: "Max 10 posts per request" }, { status: 400 });
  }

  const results = [];

  for (const post of posts) {
    try {
      const { url, platform, collection_id } = post;

      if (!url || !platform) {
        results.push({ url, status: "error", error: "url and platform required" });
        continue;
      }

      // Call internal scrape route
      const scrapeUrl = platform === "tiktok" ? "/api/scrape/tiktok" : "/api/scrape/instagram";
      const scrapeRes = await fetch(new URL(scrapeUrl, request.url), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          cookie: "", // No session cookie for extension
        },
        body: JSON.stringify({ url }),
      });

      if (!scrapeRes.ok) {
        results.push({ url, status: "error", error: "Scrape failed" });
        continue;
      }

      const scrapeData = await scrapeRes.json();

      // Add to collection if specified
      if (collection_id && scrapeData.post_id) {
        await supabase.from("collection_posts").upsert(
          { collection_id, post_id: scrapeData.post_id },
          { onConflict: "collection_id,post_id" }
        );
      }

      results.push({
        url,
        post_id: scrapeData.post_id,
        creator_id: scrapeData.creator_id,
        status: analyze ? "queued" : "scraped",
      });
    } catch {
      results.push({ url: post.url, status: "error", error: "Unexpected error" });
    }
  }

  return NextResponse.json({ results });
}
