"use client";

import { use } from "react";
import { VideoDetail } from "@/components/video-detail/VideoDetail";

/**
 * Videos-feed alias route for the video-detail page. Lets the feed link to a
 * post without knowing its creator id; the shared {@link VideoDetail}
 * component falls back to a "Back to videos" link.
 */
export default function VideoDetailPage({
  params,
}: {
  params: Promise<{ postId: string }>;
}) {
  const { postId } = use(params);
  return <VideoDetail postId={postId} />;
}
