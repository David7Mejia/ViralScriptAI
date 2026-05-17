"use client";

import Link from "next/link";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/format";
import { formatOutlierScore } from "@/lib/outlier";
import type { OutlierScore } from "@/types/post";
import type { FeedPost } from "./types";
import {
  Bookmark,
  Eye,
  Heart,
  MessageSquare,
  Play,
  TrendingUp,
} from "lucide-react";

interface VideoCardProps {
  post: FeedPost;
  onSave?: (post: FeedPost) => void;
}

/** Tailwind classes for the outlier-score badge, keyed by tier. */
const TIER_STYLES: Record<OutlierScore["tier"], string> = {
  underperforming: "bg-zinc-700 text-zinc-200",
  normal: "bg-sky-600 text-white",
  outperforming: "bg-amber-500 text-black",
  viral: "bg-fuchsia-600 text-white",
};

const PLATFORM_LABEL: Record<string, string> = {
  meta: "Meta",
  instagram: "Instagram",
  tiktok: "TikTok",
};

/**
 * A single 9:16 video card for the feed: thumbnail with creator + platform
 * overlay, an outlier-score badge, a metric row, and hover-revealed actions.
 */
export function VideoCard({ post, onSave }: VideoCardProps) {
  const creator = post.creator;
  const href = creator
    ? `/dashboard/creators/${creator.id}/posts/${post.id}`
    : "#";

  const hasOutlier = post.outlier_score != null && post.outlier_tier != null;
  const caption = post.caption ?? post.ad_text ?? "";

  return (
    <div className="group relative mb-4 break-inside-avoid overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-ring/60">
      {/* Thumbnail (9:16) */}
      <Link href={href} className="block">
        <div className="relative aspect-[9/16] w-full overflow-hidden bg-muted">
          {post.thumbnail_storage_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={post.thumbnail_storage_url}
              alt={caption.slice(0, 60) || "Video thumbnail"}
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center">
              <Play className="h-10 w-10 text-muted-foreground/40" />
            </div>
          )}

          {/* Top gradient + overlays */}
          <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/65 to-transparent" />

          {/* Creator avatar + platform badge — top-left */}
          {creator && (
            <div className="absolute left-2 top-2 flex items-center gap-1.5">
              <Avatar className="h-6 w-6 ring-1 ring-white/40">
                <AvatarImage src={creator.avatar_url ?? undefined} />
                <AvatarFallback className="text-[10px]">
                  {(creator.username?.[0] ?? "?").toUpperCase()}
                </AvatarFallback>
              </Avatar>
              <span className="max-w-[110px] truncate text-xs font-medium text-white drop-shadow">
                @{creator.username}
              </span>
            </div>
          )}

          {/* Platform badge — top-right */}
          <Badge
            variant="secondary"
            className="absolute right-2 top-2 bg-black/60 text-[10px] text-white backdrop-blur-sm"
          >
            {PLATFORM_LABEL[post.platform] ?? post.platform}
          </Badge>

          {/* Outlier score badge — bottom-left */}
          {hasOutlier && (
            <Tooltip>
              <TooltipTrigger asChild>
                <span
                  className={cn(
                    "absolute bottom-2 left-2 inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-semibold shadow",
                    TIER_STYLES[post.outlier_tier as OutlierScore["tier"]],
                  )}
                >
                  <TrendingUp className="h-3 w-3" />
                  {formatOutlierScore(post.outlier_score)}
                </span>
              </TooltipTrigger>
              <TooltipContent>
                {formatOutlierScore(post.outlier_score)} vs creator baseline
                {post.baseline_median_views != null && (
                  <> ({formatCount(post.baseline_median_views)} median views)</>
                )}
              </TooltipContent>
            </Tooltip>
          )}

          {/* Hover actions — top-right cluster below platform badge */}
          <div className="absolute inset-x-2 bottom-2 flex justify-end opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            <Button
              size="sm"
              variant="secondary"
              className="h-7 gap-1 bg-black/70 px-2 text-xs text-white backdrop-blur-sm hover:bg-black/85"
              onClick={(e) => {
                e.preventDefault();
                onSave?.(post);
              }}
            >
              <Bookmark className="h-3.5 w-3.5" />
              Save
            </Button>
          </div>
        </div>
      </Link>

      {/* Meta footer */}
      <div className="space-y-1.5 p-2.5">
        {caption && (
          <p className="line-clamp-2 text-xs text-foreground/90">{caption}</p>
        )}
        <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
          <span className="flex items-center gap-1">
            <Eye className="h-3 w-3" />
            {formatCount(post.views_count)}
          </span>
          <span className="flex items-center gap-1">
            <Heart className="h-3 w-3" />
            {formatCount(post.likes_count)}
          </span>
          <span className="flex items-center gap-1">
            <MessageSquare className="h-3 w-3" />
            {formatCount(post.comments_count)}
          </span>
          {post.published_at && (
            <span className="ml-auto shrink-0">
              {relativeTime(post.published_at)}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

/** Compact relative-time string, e.g. "3d ago". */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const day = 86_400_000;
  if (diff < day) return "today";
  if (diff < 7 * day) return `${Math.floor(diff / day)}d ago`;
  if (diff < 30 * day) return `${Math.floor(diff / (7 * day))}w ago`;
  if (diff < 365 * day) return `${Math.floor(diff / (30 * day))}mo ago`;
  return `${Math.floor(diff / (365 * day))}y ago`;
}
