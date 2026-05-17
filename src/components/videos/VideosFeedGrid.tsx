"use client";

import { VideoCard } from "./VideoCard";
import type { FeedPost } from "./types";
import { Film } from "lucide-react";

interface VideosFeedGridProps {
  posts: FeedPost[];
  loading: boolean;
  onSave?: (post: FeedPost) => void;
  emptyTitle?: string;
  emptyHint?: string;
}

/**
 * A masonry grid of 9:16 video cards built with CSS `columns-*` — no extra
 * dependency. Cards use `break-inside-avoid` so they never split across
 * columns.
 */
export function VideosFeedGrid({
  posts,
  loading,
  onSave,
  emptyTitle = "No videos found",
  emptyHint = "Try widening your filters or track more creators.",
}: VideosFeedGridProps) {
  if (loading) {
    return (
      <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 xl:columns-5">
        {Array.from({ length: 12 }).map((_, i) => (
          <div
            key={i}
            className="mb-4 break-inside-avoid overflow-hidden rounded-xl border border-border bg-card"
          >
            <div
              className="w-full animate-pulse bg-muted"
              style={{ aspectRatio: "9 / 16" }}
            />
            <div className="space-y-2 p-2.5">
              <div className="h-3 w-3/4 animate-pulse rounded bg-muted" />
              <div className="h-3 w-1/2 animate-pulse rounded bg-muted" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-border py-20 text-center">
        <Film className="mb-4 h-12 w-12 text-muted-foreground/50" />
        <h3 className="text-lg font-semibold">{emptyTitle}</h3>
        <p className="mt-1 max-w-sm text-sm text-muted-foreground">
          {emptyHint}
        </p>
      </div>
    );
  }

  return (
    <div className="columns-2 gap-4 sm:columns-3 lg:columns-4 xl:columns-5">
      {posts.map((post) => (
        <VideoCard key={post.id} post={post} onSave={onSave} />
      ))}
    </div>
  );
}
