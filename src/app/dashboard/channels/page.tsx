"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ChannelDirectory,
  type SearchMode,
} from "@/components/channels/ChannelDirectory";
import {
  WatchlistPanel,
  WATCHLIST_QUOTA,
} from "@/components/channels/WatchlistPanel";
import type { ChannelCardCreator } from "@/components/channels/ChannelCard";

/** Narrow an API row to the fields ChannelCard needs. */
function toCardCreator(row: Record<string, unknown>): ChannelCardCreator {
  return {
    id: String(row.id),
    platform: row.platform as ChannelCardCreator["platform"],
    username: String(row.username ?? ""),
    display_name: (row.display_name as string | null) ?? null,
    avatar_url: (row.avatar_url as string | null) ?? null,
    followers_count: (row.followers_count as number | null) ?? null,
    is_verified: Boolean(row.is_verified),
  };
}

export default function ChannelsPage() {
  const [suggestions, setSuggestions] = useState<ChannelCardCreator[]>([]);
  const [watchlist, setWatchlist] = useState<ChannelCardCreator[]>([]);
  const [search, setSearch] = useState("");
  const [searchMode, setSearchMode] = useState<SearchMode>("platform");
  const [suggestionsLoading, setSuggestionsLoading] = useState(true);
  const [watchlistLoading, setWatchlistLoading] = useState(true);
  const [pendingIds, setPendingIds] = useState<Set<string>>(new Set());
  const [removingAll, setRemovingAll] = useState(false);

  const trackedIds = useMemo(
    () => new Set(watchlist.map((c) => c.id)),
    [watchlist]
  );

  // --- Fetch watchlist (tracked creators) -------------------------------
  const fetchWatchlist = useCallback(async () => {
    setWatchlistLoading(true);
    try {
      const res = await fetch("/api/creators");
      const data = await res.json().catch(() => ({}));
      const rows: Record<string, unknown>[] = data.creators ?? [];
      setWatchlist(rows.filter((r) => r?.id).map(toCardCreator));
    } catch {
      setWatchlist([]);
    } finally {
      setWatchlistLoading(false);
    }
  }, []);

  // --- Fetch suggestions (untracked creators) ---------------------------
  const fetchSuggestions = useCallback(async (q: string) => {
    setSuggestionsLoading(true);
    try {
      const params = new URLSearchParams();
      if (q) params.set("search", q);
      const res = await fetch(`/api/creators/suggested?${params}`);
      const data = await res.json().catch(() => ({}));
      const rows: Record<string, unknown>[] = data.creators ?? [];
      setSuggestions(rows.filter((r) => r?.id).map(toCardCreator));
    } catch {
      setSuggestions([]);
    } finally {
      setSuggestionsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchWatchlist();
  }, [fetchWatchlist]);

  // Debounce search-driven suggestion fetches.
  useEffect(() => {
    const t = setTimeout(() => fetchSuggestions(search), 250);
    return () => clearTimeout(t);
  }, [search, fetchSuggestions]);

  const markPending = useCallback((id: string, on: boolean) => {
    setPendingIds((prev) => {
      const next = new Set(prev);
      if (on) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  // --- Add / remove a single channel ------------------------------------
  const handleToggle = useCallback(
    async (creator: ChannelCardCreator) => {
      const isTracked = trackedIds.has(creator.id);

      if (!isTracked && watchlist.length >= WATCHLIST_QUOTA) {
        return; // quota reached — silently ignore
      }

      markPending(creator.id, true);

      // Optimistic update.
      if (isTracked) {
        setWatchlist((prev) => prev.filter((c) => c.id !== creator.id));
        setSuggestions((prev) =>
          prev.some((c) => c.id === creator.id) ? prev : [creator, ...prev]
        );
      } else {
        setWatchlist((prev) => [creator, ...prev]);
        setSuggestions((prev) => prev.filter((c) => c.id !== creator.id));
      }

      try {
        const res = await fetch(`/api/creators/${creator.id}/track`, {
          method: isTracked ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: isTracked ? undefined : JSON.stringify({}),
        });
        if (!res.ok) throw new Error("request failed");
      } catch {
        // Roll back on failure.
        if (isTracked) {
          setWatchlist((prev) =>
            prev.some((c) => c.id === creator.id) ? prev : [creator, ...prev]
          );
          setSuggestions((prev) => prev.filter((c) => c.id !== creator.id));
        } else {
          setWatchlist((prev) => prev.filter((c) => c.id !== creator.id));
          setSuggestions((prev) =>
            prev.some((c) => c.id === creator.id) ? prev : [creator, ...prev]
          );
        }
      } finally {
        markPending(creator.id, false);
      }
    },
    [trackedIds, watchlist.length, markPending]
  );

  // --- Remove all watched channels --------------------------------------
  const handleRemoveAll = useCallback(async () => {
    if (watchlist.length === 0) return;
    setRemovingAll(true);
    const snapshot = watchlist;
    setWatchlist([]);
    try {
      await Promise.allSettled(
        snapshot.map((c) =>
          fetch(`/api/creators/${c.id}/track`, { method: "DELETE" })
        )
      );
    } catch {
      setWatchlist(snapshot); // restore on catastrophic failure
    } finally {
      setRemovingAll(false);
      fetchSuggestions(search);
    }
  }, [watchlist, fetchSuggestions, search]);

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Channels</h1>
        <p className="text-muted-foreground">
          Discover creators and build your watchlist.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-h-[28rem] lg:h-[calc(100vh-16rem)]">
          <ChannelDirectory
            suggestions={suggestions}
            trackedIds={trackedIds}
            pendingIds={pendingIds}
            search={search}
            onSearchChange={setSearch}
            searchMode={searchMode}
            onSearchModeChange={setSearchMode}
            loading={suggestionsLoading}
            onToggle={handleToggle}
          />
        </div>
        <div className="min-h-[28rem] lg:h-[calc(100vh-16rem)]">
          <WatchlistPanel
            watchlist={watchlist}
            pendingIds={pendingIds}
            loading={watchlistLoading}
            removingAll={removingAll}
            onToggle={handleToggle}
            onRemoveAll={handleRemoveAll}
          />
        </div>
      </div>
    </div>
  );
}
