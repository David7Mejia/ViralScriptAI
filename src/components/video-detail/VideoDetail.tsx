"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Eye,
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  Play,
  Loader2,
  Sparkles,
} from "lucide-react";
import { formatCount } from "@/lib/format";
import { DetailTabs, type DetailAnalysis } from "./DetailTabs";
import { OutlierComparison } from "./OutlierComparison";
import { ActionStack } from "./ActionStack";

type Post = {
  id: string;
  platform: string;
  post_type: string;
  source_url: string | null;
  caption: string | null;
  hashtags: unknown[] | null;
  duration_seconds: number | null;
  likes_count: number;
  views_count: number;
  comments_count: number;
  shares_count: number;
  saves_count: number;
  video_storage_url: string | null;
  thumbnail_storage_url: string | null;
  audio_storage_url: string | null;
  published_at: string | null;
  outlier_score: number | null;
  outlier_tier: string | null;
  creator: {
    id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
    platform: string;
  } | null;
};

type Analysis = {
  id: string;
  analysis_type: string;
  transcript: string | null;
  sentiment: string | null;
  hook: string | null;
  problem: string | null;
  story: string | null;
  payoff: string | null;
  cta: string | null;
  topics: string[] | null;
  keywords: string[] | null;
  summary: string | null;
  visual_summary: string | null;
  visual_scenes: unknown[] | null;
  created_at: string;
};

type Baseline = {
  median_views: number | null;
  median_engagement_rate: number | null;
  sample_size: number | null;
  computed_at: string | null;
} | null;

interface VideoDetailProps {
  /** The post id to load. */
  postId: string;
  /** Optional creator id — when present, the "back" link points to the
   *  creator page; otherwise it points to the Videos feed. */
  creatorId?: string;
}

/** Map an analysis row onto the slim shape consumed by `DetailTabs`. */
function toDetailAnalysis(a: Analysis | undefined): DetailAnalysis | null {
  if (!a) return null;
  return {
    transcript: a.transcript,
    sentiment: a.sentiment,
    hook: a.hook,
    problem: a.problem,
    story: a.story,
    payoff: a.payoff,
    cta: a.cta,
    topics: a.topics,
    keywords: a.keywords,
    summary: a.summary,
    visual_summary: a.visual_summary,
  };
}

/**
 * The full video-detail surface: a left column with the video player,
 * caption and an action sidebar, and a right column with the analysis tab
 * strip. Shared by both the creator-scoped post route and the videos-feed
 * alias route.
 */
export function VideoDetail({ postId, creatorId }: VideoDetailProps) {
  const [post, setPost] = useState<Post | null>(null);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [baseline, setBaseline] = useState<Baseline>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    let cancelled = false;
    async function fetchPost() {
      setLoading(true);
      try {
        const res = await fetch(`/api/posts/${postId}`);
        const data = await res.json();
        if (cancelled) return;
        setPost(data.post ?? null);
        setAnalyses(data.analyses ?? []);
        setBaseline(data.baseline ?? null);
      } catch {
        if (!cancelled) {
          setPost(null);
          setAnalyses([]);
          setBaseline(null);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    fetchPost();
    return () => {
      cancelled = true;
    };
  }, [postId]);

  const textAnalysis = analyses.find((a) => a.analysis_type === "text");
  const visualAnalysis = analyses.find((a) => a.analysis_type === "visual");

  const handleAnalyze = async () => {
    if (!post || !textAnalysis?.transcript) return;
    setAnalyzing(true);
    try {
      await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transcript: textAnalysis.transcript,
          postId: post.id,
          userId: null,
        }),
      });
      const res = await fetch(`/api/posts/${postId}`);
      const data = await res.json();
      setAnalyses(data.analyses ?? []);
    } finally {
      setAnalyzing(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Loading video...
      </div>
    );
  }

  if (!post) {
    return (
      <div className="p-8 text-center text-muted-foreground">
        Video not found
      </div>
    );
  }

  const backHref = creatorId
    ? `/dashboard/creators/${creatorId}`
    : "/dashboard/videos";
  const backLabel = creatorId ? "Back to creator" : "Back to videos";

  const hashtags = (post.hashtags ?? [])
    .map((t) => (typeof t === "string" ? t : (t as { name?: string })?.name))
    .filter((t): t is string => Boolean(t));

  const hasAnalysis = Boolean(
    textAnalysis?.transcript || textAnalysis?.summary || textAnalysis?.hook,
  );

  return (
    <div className="space-y-5">
      {/* Header: back link + creator */}
      <div className="flex items-center gap-3">
        <Link
          href={backHref}
          className="text-sm text-muted-foreground hover:underline"
        >
          &larr; {backLabel}
        </Link>
        {post.creator && (
          <Link
            href={`/dashboard/creators/${post.creator.id}`}
            className="ml-auto flex items-center gap-2"
          >
            <Avatar className="h-6 w-6">
              <AvatarImage src={post.creator.avatar_url ?? undefined} />
              <AvatarFallback>
                {(post.creator.username?.[0] ?? "?").toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <span className="text-sm hover:underline">
              @{post.creator.username}
            </span>
            <Badge variant="outline" className="text-xs capitalize">
              {post.platform}
            </Badge>
          </Link>
        )}
      </div>

      {/* Body: left = player + actions, right = analysis tabs */}
      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)]">
        {/* Left column */}
        <div className="space-y-4">
          {/* Player */}
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            {post.video_storage_url ? (
              // eslint-disable-next-line jsx-a11y/media-has-caption
              <video
                src={post.video_storage_url}
                controls
                poster={post.thumbnail_storage_url ?? undefined}
                className="w-full bg-black"
              />
            ) : post.thumbnail_storage_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={post.thumbnail_storage_url}
                alt={post.caption?.slice(0, 60) ?? "Video thumbnail"}
                className="w-full"
              />
            ) : (
              <div className="flex aspect-[9/16] items-center justify-center bg-muted">
                <Play className="h-12 w-12 text-muted-foreground/40" />
              </div>
            )}
          </div>

          {/* Caption + hashtags */}
          {(post.caption || hashtags.length > 0) && (
            <div className="rounded-xl border border-border bg-card p-4">
              {post.caption && (
                <p className="whitespace-pre-wrap text-sm text-foreground/90">
                  {post.caption}
                </p>
              )}
              {hashtags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {hashtags.map((tag, i) => (
                    <Badge key={i} variant="secondary" className="text-xs">
                      #{tag}
                    </Badge>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Engagement metrics */}
          <div className="rounded-xl border border-border bg-card p-4">
            <h3 className="mb-3 text-sm font-semibold">Engagement</h3>
            <div className="grid grid-cols-3 gap-3">
              {[
                { label: "Views", value: post.views_count, icon: Eye },
                { label: "Likes", value: post.likes_count, icon: Heart },
                {
                  label: "Comments",
                  value: post.comments_count,
                  icon: MessageSquare,
                },
                { label: "Shares", value: post.shares_count, icon: Share2 },
                { label: "Saves", value: post.saves_count, icon: Bookmark },
              ].map((m) => (
                <div key={m.label} className="flex items-center gap-2">
                  <m.icon className="h-4 w-4 text-muted-foreground" />
                  <div>
                    <p className="text-sm font-bold leading-none">
                      {formatCount(m.value)}
                    </p>
                    <p className="text-[11px] text-muted-foreground">
                      {m.label}
                    </p>
                  </div>
                </div>
              ))}
            </div>
            {(post.published_at || post.duration_seconds) && (
              <div className="mt-3 border-t border-border pt-3 text-xs text-muted-foreground">
                {post.published_at && (
                  <p>
                    Published{" "}
                    {new Date(post.published_at).toLocaleDateString()}
                  </p>
                )}
                {post.duration_seconds != null && (
                  <p>
                    Duration {Math.floor(post.duration_seconds / 60)}:
                    {(post.duration_seconds % 60)
                      .toString()
                      .padStart(2, "0")}
                  </p>
                )}
              </div>
            )}
          </div>

          {/* Outlier comparison gauge */}
          <OutlierComparison
            views={post.views_count}
            outlierScore={post.outlier_score}
            baselineMedianViews={baseline?.median_views ?? null}
          />

          {/* Action sidebar */}
          <ActionStack postId={post.id} />
        </div>

        {/* Right column: analysis tab strip */}
        <div className="space-y-3">
          {!hasAnalysis && (
            <div className="flex items-center justify-between rounded-xl border border-dashed border-border bg-muted/30 p-4">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Sparkles className="h-4 w-4" />
                Run analysis to populate the breakdown tabs.
              </div>
              <Button
                size="sm"
                onClick={handleAnalyze}
                disabled={analyzing || !textAnalysis?.transcript}
              >
                {analyzing ? (
                  <Loader2 className="mr-1 h-4 w-4 animate-spin" />
                ) : (
                  <Sparkles className="mr-1 h-4 w-4" />
                )}
                {analyzing ? "Analyzing..." : "Run analysis"}
              </Button>
            </div>
          )}
          <DetailTabs
            text={toDetailAnalysis(textAnalysis)}
            visual={toDetailAnalysis(visualAnalysis)}
          />
        </div>
      </div>
    </div>
  );
}
