"use client";

import { use } from "react";
import { VideoDetail } from "@/components/video-detail/VideoDetail";

/**
 * Creator-scoped video-detail page. Renders the shared {@link VideoDetail}
 * surface with the creator id wired up so the "back" link returns to the
 * creator profile.
 */
export default function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string; postId: string }>;
}) {
  const { id: creatorId, postId } = use(params);
  return <VideoDetail postId={postId} creatorId={creatorId} />;
}
