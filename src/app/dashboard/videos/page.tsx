"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { FeedTabs, type FeedTabValue } from "@/components/videos/FeedTabs";
import { FeedFilterRail } from "@/components/videos/FeedFilterRail";
import { VideosFeedGrid } from "@/components/videos/VideosFeedGrid";
import {
  DEFAULT_FILTERS,
  type FeedCreator,
  type FeedFilters,
  type FeedPost,
  type SavedFilter,
} from "@/components/videos/types";
import { Download, Settings2 } from "lucide-react";

const SORT_OPTIONS = [
  { value: "views_count", label: "Most views" },
  { value: "outlier_score", label: "Outlier score" },
  { value: "likes_count", label: "Most likes" },
  { value: "comments_count", label: "Most comments" },
  { value: "engagement_rate", label: "Engagement rate" },
  { value: "published_at", label: "Newest" },
];

const PAGE_SIZE = 30;

/** Translate the rail filter state into `/api/posts` query params. */
function filtersToParams(filters: FeedFilters): URLSearchParams {
  const p = new URLSearchParams();
  p.set("limit", String(PAGE_SIZE));
  p.set("sort", filters.sort);
  if (filters.creatorIds.length > 0)
    p.set("creator_ids", filters.creatorIds.join(","));
  if (filters.minOutlier > DEFAULT_FILTERS.minOutlier)
    p.set("min_outlier", String(filters.minOutlier));
  if (filters.maxOutlier < DEFAULT_FILTERS.maxOutlier)
    p.set("max_outlier", String(filters.maxOutlier));
  if (filters.minViews > DEFAULT_FILTERS.minViews)
    p.set("min_views", String(filters.minViews));
  if (filters.maxViews < DEFAULT_FILTERS.maxViews)
    p.set("max_views", String(filters.maxViews));
  if (filters.minEngagement > DEFAULT_FILTERS.minEngagement)
    p.set("min_engagement", String(filters.minEngagement));
  if (filters.maxEngagement < DEFAULT_FILTERS.maxEngagement)
    p.set("max_engagement", String(filters.maxEngagement));
  if (filters.postedWithin) p.set("posted_within", filters.postedWithin);
  if (filters.platform) p.set("platform", filters.platform);
  if (filters.keyword.trim()) p.set("search", filters.keyword.trim());
  return p;
}

/** Build a CSV export string from the current posts. */
function postsToCsv(posts: FeedPost[]): string {
  const header = [
    "creator",
    "platform",
    "caption",
    "views",
    "likes",
    "comments",
    "outlier_score",
    "published_at",
    "url",
  ];
  const escape = (v: unknown) =>
    `"${String(v ?? "").replace(/"/g, '""').replace(/\n/g, " ")}"`;
  const rows = posts.map((p) =>
    [
      p.creator?.username ?? "",
      p.platform,
      p.caption ?? p.ad_text ?? "",
      p.views_count,
      p.likes_count,
      p.comments_count,
      p.outlier_score ?? "",
      p.published_at ?? "",
      p.source_url ?? "",
    ]
      .map(escape)
      .join(","),
  );
  return [header.join(","), ...rows].join("\n");
}

export default function VideosPage() {
  const [tab, setTab] = useState<FeedTabValue>("feed");
  const [filters, setFilters] = useState<FeedFilters>({ ...DEFAULT_FILTERS });
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [vaultPosts, setVaultPosts] = useState<FeedPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [vaultLoading, setVaultLoading] = useState(false);
  const [creators, setCreators] = useState<FeedCreator[]>([]);
  const [savedFilters, setSavedFilters] = useState<SavedFilter[]>([]);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Load tracked creators + saved filters once.
  useEffect(() => {
    (async () => {
      try {
        const res = await fetch("/api/creators");
        const data = await res.json();
        const list: FeedCreator[] = (data.creators ?? []).map(
          (c: Record<string, unknown>) => ({
            id: c.id as string,
            username: (c.username as string) ?? "",
            display_name: (c.display_name as string) ?? null,
            avatar_url: (c.avatar_url as string) ?? null,
          }),
        );
        setCreators(list);
      } catch {
        setCreators([]);
      }
    })();

    (async () => {
      try {
        const res = await fetch("/api/saved-filters");
        const data = await res.json();
        setSavedFilters(data.savedFilters ?? []);
      } catch {
        setSavedFilters([]);
      }
    })();
  }, []);

  const fetchFeed = useCallback(async (f: FeedFilters) => {
    setLoading(true);
    try {
      const res = await fetch(`/api/posts?${filtersToParams(f)}`);
      const data = await res.json();
      setPosts(data.posts ?? []);
    } catch {
      setPosts([]);
    } finally {
      setLoading(false);
    }
  }, []);

  // Debounced refetch whenever filters change (Feed tab only).
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => fetchFeed(filters), 300);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [filters, fetchFeed]);

  // Load the Vault (collected posts) on first switch to the Vault tab.
  useEffect(() => {
    if (tab !== "vault" || vaultPosts.length > 0) return;
    (async () => {
      setVaultLoading(true);
      try {
        const res = await fetch("/api/collections");
        const data = await res.json();
        const collections: { id: string }[] = data.collections ?? [];
        const collected: FeedPost[] = [];
        for (const col of collections) {
          try {
            const r = await fetch(`/api/collections/${col.id}`);
            if (!r.ok) continue;
            const cd = await r.json();
            for (const cp of cd.posts ?? []) {
              if (cp?.id) collected.push(cp as FeedPost);
            }
          } catch {
            /* skip */
          }
        }
        setVaultPosts(collected);
      } catch {
        setVaultPosts([]);
      } finally {
        setVaultLoading(false);
      }
    })();
  }, [tab, vaultPosts.length]);

  const handleSaveFilter = useCallback(
    async (name: string) => {
      try {
        const res = await fetch("/api/saved-filters", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, filter_json: filters }),
        });
        const data = await res.json();
        if (data.savedFilter) {
          setSavedFilters((prev) => [data.savedFilter, ...prev]);
        }
      } catch {
        /* fail soft */
      }
    },
    [filters],
  );

  const handleApplySavedFilter = useCallback((sf: SavedFilter) => {
    setFilters({ ...DEFAULT_FILTERS, ...sf.filter_json });
  }, []);

  const handleSave = useCallback((post: FeedPost) => {
    setVaultPosts((prev) =>
      prev.some((p) => p.id === post.id) ? prev : [post, ...prev],
    );
  }, []);

  const handleExport = useCallback(() => {
    const data = tab === "feed" ? posts : vaultPosts;
    if (data.length === 0) return;
    const blob = new Blob([postsToCsv(data)], {
      type: "text/csv;charset=utf-8;",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `oraion-videos-${tab}-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }, [tab, posts, vaultPosts]);

  const visiblePosts = tab === "feed" ? posts : vaultPosts;
  const isLoading = tab === "feed" ? loading : vaultLoading;

  const headerCount = useMemo(() => visiblePosts.length, [visiblePosts]);

  return (
    <div className="space-y-5">
      {/* Page header */}
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Videos</h1>
        <p className="text-sm text-muted-foreground">
          Save high-performing videos to your vault to unlock deep analysis.
        </p>
      </div>

      {/* Toolbar: tabs + actions */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <FeedTabs value={tab} onValueChange={setTab} />
        <div className="flex items-center gap-2">
          <Button variant="ghost" size="sm" className="gap-1.5">
            <Settings2 className="h-4 w-4" />
            Configure channels
          </Button>
          <Select
            value={filters.sort}
            onValueChange={(v) => setFilters((f) => ({ ...f, sort: v }))}
          >
            <SelectTrigger size="sm" className="w-[150px]">
              <SelectValue placeholder="Sort by" />
            </SelectTrigger>
            <SelectContent>
              {SORT_OPTIONS.map((o) => (
                <SelectItem key={o.value} value={o.value}>
                  {o.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Button
            variant="outline"
            size="sm"
            className="gap-1.5"
            onClick={handleExport}
            disabled={visiblePosts.length === 0}
          >
            <Download className="h-4 w-4" />
            Export
          </Button>
        </div>
      </div>

      {/* Body: filter rail + grid */}
      <div className="flex gap-6">
        <FeedFilterRail
          filters={filters}
          onChange={setFilters}
          creators={creators}
          savedFilters={savedFilters}
          onSaveFilter={handleSaveFilter}
          onApplySavedFilter={handleApplySavedFilter}
        />
        <div className="min-w-0 flex-1 space-y-3">
          {!isLoading && (
            <p className="text-xs text-muted-foreground">
              {headerCount} video{headerCount !== 1 ? "s" : ""}
            </p>
          )}
          <VideosFeedGrid
            posts={visiblePosts}
            loading={isLoading}
            onSave={tab === "feed" ? handleSave : undefined}
            emptyTitle={
              tab === "vault" ? "Your vault is empty" : "No videos found"
            }
            emptyHint={
              tab === "vault"
                ? "Save videos from the feed to build your vault."
                : "Try widening your filters or track more creators."
            }
          />
        </div>
      </div>
    </div>
  );
}
