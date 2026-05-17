"use client";

import { useEffect, useState } from "react";
import { VideoCard } from "@/components/videos/VideoCard";
import type { FeedPost } from "@/components/videos/types";
import { cn } from "@/lib/utils";
import { Check, Loader2 } from "lucide-react";

interface ReferencePickerProps {
  /** Currently selected post ids. */
  selected: string[];
  onChange: (ids: string[]) => void;
}

/**
 * Multi-select grid of the user's saved posts, reusing `VideoCard`.
 *
 * Only posts that already have a text analysis are selectable — the wizard
 * feeds those analyses into the AI route, so un-analyzed posts are dimmed.
 */
export function ReferencePicker({ selected, onChange }: ReferencePickerProps) {
  const [posts, setPosts] = useState<FeedPost[]>([]);
  const [analyzed, setAnalyzed] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        // Pull the vault (collected posts) — these are the candidates.
        const res = await fetch("/api/collections");
        const data = await res.json();
        const collections: { id: string }[] = data.collections ?? [];
        const collected: FeedPost[] = [];
        const seen = new Set<string>();
        for (const col of collections) {
          try {
            const r = await fetch(`/api/collections/${col.id}`);
            if (!r.ok) continue;
            const cd = await r.json();
            for (const cp of cd.posts ?? []) {
              if (cp?.id && !seen.has(cp.id)) {
                seen.add(cp.id);
                collected.push(cp as FeedPost);
              }
            }
          } catch {
            /* skip */
          }
        }
        setPosts(collected);

        // Resolve which posts have a text analysis.
        const analyzedIds = new Set<string>();
        await Promise.all(
          collected.map(async (p) => {
            try {
              const ar = await fetch(`/api/posts/${p.id}`);
              if (!ar.ok) return;
              const ad = await ar.json();
              const has = (ad.analyses ?? []).some(
                (a: { analysis_type?: string }) =>
                  a.analysis_type === "text",
              );
              if (has) analyzedIds.add(p.id);
            } catch {
              /* skip */
            }
          }),
        );
        setAnalyzed(analyzedIds);
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const toggle = (id: string) => {
    if (!analyzed.has(id)) return;
    onChange(
      selected.includes(id)
        ? selected.filter((x) => x !== id)
        : [...selected, id],
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center gap-2 py-12 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin" />
        Loading your saved posts…
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="rounded-lg border border-dashed border-border py-12 text-center">
        <p className="text-sm font-medium">No saved posts yet</p>
        <p className="mt-1 text-xs text-muted-foreground">
          Save posts to your vault and analyze them to use them as references.
        </p>
      </div>
    );
  }

  return (
    <div className="columns-2 gap-4 sm:columns-3 lg:columns-4">
      {posts.map((post) => {
        const isAnalyzed = analyzed.has(post.id);
        const isSelected = selected.includes(post.id);
        return (
          <div
            key={post.id}
            className={cn(
              "relative mb-4 break-inside-avoid",
              !isAnalyzed && "opacity-40",
            )}
          >
            {/* Click overlay — intercepts the VideoCard's own link. */}
            <button
              type="button"
              onClick={() => toggle(post.id)}
              disabled={!isAnalyzed}
              aria-pressed={isSelected}
              className={cn(
                "absolute inset-0 z-10 rounded-xl ring-offset-2 transition-shadow",
                isAnalyzed ? "cursor-pointer" : "cursor-not-allowed",
                isSelected && "ring-2 ring-primary",
              )}
            >
              {isSelected && (
                <span className="absolute left-2 top-2 z-20 flex h-6 w-6 items-center justify-center rounded-full bg-primary text-primary-foreground shadow">
                  <Check className="h-3.5 w-3.5" />
                </span>
              )}
              {!isAnalyzed && (
                <span className="absolute bottom-2 left-1/2 z-20 -translate-x-1/2 rounded-md bg-black/75 px-2 py-0.5 text-[10px] font-medium text-white">
                  Not analyzed
                </span>
              )}
            </button>
            <div className="pointer-events-none">
              <VideoCard post={post} />
            </div>
          </div>
        );
      })}
    </div>
  );
}
