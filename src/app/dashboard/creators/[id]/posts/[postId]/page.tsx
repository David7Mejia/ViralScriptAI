"use client";

import { useEffect, useState, use } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Eye,
  Heart,
  MessageSquare,
  Share2,
  Bookmark,
  Copy,
  Loader2,
  Play,
  FileText,
  Sparkles,
  Monitor,
} from "lucide-react";
import Link from "next/link";

type Post = {
  id: string;
  platform: string;
  post_type: string;
  source_url: string | null;
  caption: string | null;
  hashtags: string[];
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
  creator: {
    id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
    platform: string;
  };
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

export default function PostDetailPage({
  params,
}: {
  params: Promise<{ id: string; postId: string }>;
}) {
  const { id: creatorId, postId } = use(params);
  const [post, setPost] = useState<Post | null>(null);
  const [analyses, setAnalyses] = useState<Analysis[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<"overview" | "transcript" | "analysis" | "visual">("overview");
  const [analyzing, setAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    async function fetchPost() {
      setLoading(true);
      const res = await fetch(`/api/posts/${postId}`);
      const data = await res.json();
      setPost(data.post ?? null);
      setAnalyses(data.analyses ?? []);
      setLoading(false);
    }
    fetchPost();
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
          userId: null, // Will be set server-side in future
        }),
      });
      // Refetch
      const res = await fetch(`/api/posts/${postId}`);
      const data = await res.json();
      setAnalyses(data.analyses ?? []);
    } finally {
      setAnalyzing(false);
    }
  };

  const copyTranscript = () => {
    if (!textAnalysis?.transcript) return;
    navigator.clipboard.writeText(textAnalysis.transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const formatCount = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toString();
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading post...</div>;
  }

  if (!post) {
    return <div className="p-8 text-center text-muted-foreground">Post not found</div>;
  }

  const tabs = [
    { key: "overview" as const, label: "Overview", icon: Play },
    { key: "transcript" as const, label: "Transcript", icon: FileText },
    { key: "analysis" as const, label: "Analysis", icon: Sparkles },
    { key: "visual" as const, label: "Visual", icon: Monitor },
  ];

  return (
    <div className="space-y-6">
      {/* Back link + Creator info */}
      <div className="flex items-center gap-3">
        <Link href={`/dashboard/creators/${creatorId}`} className="text-sm text-muted-foreground hover:underline">
          &larr; Back to creator
        </Link>
        {post.creator && (
          <div className="flex items-center gap-2 ml-auto">
            <Avatar className="h-6 w-6">
              <AvatarImage src={post.creator.avatar_url ?? undefined} />
              <AvatarFallback>{(post.creator.username?.[0] ?? "?").toUpperCase()}</AvatarFallback>
            </Avatar>
            <span className="text-sm">@{post.creator.username}</span>
            <Badge variant="outline" className="text-xs capitalize">{post.platform}</Badge>
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium border-b-2 transition-colors ${
              activeTab === tab.key
                ? "border-primary text-primary"
                : "border-transparent text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="h-4 w-4" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === "overview" && (
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Video */}
          <Card>
            <CardContent className="p-0">
              {post.video_storage_url ? (
                <video
                  src={post.video_storage_url}
                  controls
                  className="w-full rounded-t-lg"
                  poster={post.thumbnail_storage_url ?? undefined}
                />
              ) : post.thumbnail_storage_url ? (
                <img
                  src={post.thumbnail_storage_url}
                  alt="Post thumbnail"
                  className="w-full rounded-t-lg"
                />
              ) : (
                <div className="aspect-video bg-muted flex items-center justify-center rounded-t-lg">
                  <Play className="h-12 w-12 text-muted-foreground" />
                </div>
              )}
              {post.caption && (
                <div className="p-4">
                  <p className="text-sm">{post.caption}</p>
                  {post.hashtags?.length > 0 && (
                    <div className="flex flex-wrap gap-1 mt-2">
                      {post.hashtags.map((tag, i) => (
                        <Badge key={i} variant="secondary" className="text-xs">
                          #{typeof tag === "string" ? tag : (tag as { name: string }).name}
                        </Badge>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Metrics */}
          <div className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Engagement Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { label: "Views", value: post.views_count, icon: Eye, color: "text-blue-500" },
                    { label: "Likes", value: post.likes_count, icon: Heart, color: "text-red-500" },
                    { label: "Comments", value: post.comments_count, icon: MessageSquare, color: "text-green-500" },
                    { label: "Shares", value: post.shares_count, icon: Share2, color: "text-purple-500" },
                    { label: "Saves", value: post.saves_count, icon: Bookmark, color: "text-orange-500" },
                  ].map((metric) => (
                    <div key={metric.label} className="flex items-center gap-2">
                      <metric.icon className={`h-4 w-4 ${metric.color}`} />
                      <div>
                        <p className="text-lg font-bold">{formatCount(metric.value)}</p>
                        <p className="text-xs text-muted-foreground">{metric.label}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {post.published_at && (
              <Card>
                <CardContent className="p-4">
                  <p className="text-sm text-muted-foreground">
                    Published: {new Date(post.published_at).toLocaleString()}
                  </p>
                  {post.duration_seconds && (
                    <p className="text-sm text-muted-foreground">
                      Duration: {Math.floor(post.duration_seconds / 60)}:{(post.duration_seconds % 60).toString().padStart(2, "0")}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {activeTab === "transcript" && (
        <Card>
          <CardHeader className="flex flex-row items-center justify-between">
            <CardTitle className="text-base">Transcript</CardTitle>
            {textAnalysis?.transcript && (
              <Button variant="outline" size="sm" onClick={copyTranscript}>
                <Copy className="h-4 w-4 mr-1" />
                {copied ? "Copied!" : "Copy"}
              </Button>
            )}
          </CardHeader>
          <CardContent>
            {textAnalysis?.transcript ? (
              <div className="space-y-2">
                <p className="text-sm text-muted-foreground">
                  {textAnalysis.transcript.split(" ").length} words
                </p>
                <div className="rounded-lg bg-muted p-4 max-h-96 overflow-y-auto">
                  <p className="text-sm whitespace-pre-wrap">{textAnalysis.transcript}</p>
                </div>
              </div>
            ) : (
              <p className="text-muted-foreground">No transcript available. Run analysis first.</p>
            )}
          </CardContent>
        </Card>
      )}

      {activeTab === "analysis" && (
        <div className="space-y-4">
          {textAnalysis?.sentiment ? (
            <>
              <div className="flex items-center gap-3">
                <Badge
                  variant={
                    textAnalysis.sentiment === "positive"
                      ? "default"
                      : textAnalysis.sentiment === "negative"
                      ? "destructive"
                      : "secondary"
                  }
                  className="capitalize"
                >
                  {textAnalysis.sentiment}
                </Badge>
                {textAnalysis.summary && (
                  <p className="text-sm text-muted-foreground">{textAnalysis.summary}</p>
                )}
              </div>

              {/* Structure breakdown */}
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Content Structure</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {[
                    { label: "Hook", value: textAnalysis.hook, color: "border-l-red-500" },
                    { label: "Problem", value: textAnalysis.problem, color: "border-l-orange-500" },
                    { label: "Story", value: textAnalysis.story, color: "border-l-blue-500" },
                    { label: "Payoff", value: textAnalysis.payoff, color: "border-l-green-500" },
                    { label: "CTA", value: textAnalysis.cta, color: "border-l-purple-500" },
                  ].map(
                    (item) =>
                      item.value && (
                        <div key={item.label} className={`border-l-4 ${item.color} pl-4`}>
                          <p className="text-sm font-semibold">{item.label}</p>
                          <p className="text-sm text-muted-foreground">{item.value}</p>
                        </div>
                      )
                  )}
                </CardContent>
              </Card>

              {/* Topics & Keywords */}
              <div className="grid gap-4 md:grid-cols-2">
                {textAnalysis.topics && textAnalysis.topics.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Topics</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      {textAnalysis.topics.map((topic, i) => (
                        <Badge key={i} variant="secondary">{topic}</Badge>
                      ))}
                    </CardContent>
                  </Card>
                )}
                {textAnalysis.keywords && textAnalysis.keywords.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-base">Keywords</CardTitle>
                    </CardHeader>
                    <CardContent className="flex flex-wrap gap-2">
                      {textAnalysis.keywords.map((kw, i) => (
                        <Badge key={i} variant="outline">{kw}</Badge>
                      ))}
                    </CardContent>
                  </Card>
                )}
              </div>
            </>
          ) : (
            <Card>
              <CardContent className="p-8 text-center">
                <Sparkles className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
                <h3 className="text-lg font-semibold mb-2">No analysis yet</h3>
                <p className="text-muted-foreground mb-4">Run text analysis to see content structure, hooks, and CTAs.</p>
                <Button onClick={handleAnalyze} disabled={analyzing || !textAnalysis?.transcript}>
                  {analyzing ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <Sparkles className="h-4 w-4 mr-1" />}
                  {analyzing ? "Analyzing..." : "Run Analysis"}
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      )}

      {activeTab === "visual" && (
        <Card>
          <CardContent className="p-8 text-center">
            <Monitor className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">Visual Analysis</h3>
            {visualAnalysis?.visual_summary ? (
              <div className="text-left space-y-4">
                <p className="text-sm">{visualAnalysis.visual_summary}</p>
              </div>
            ) : (
              <p className="text-muted-foreground">
                Gemini visual analysis coming soon. This will show scene-by-scene breakdown, text overlays, and visual hooks.
              </p>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
