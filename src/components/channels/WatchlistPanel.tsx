"use client";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Eye, Loader2 } from "lucide-react";
import { ChannelCard, type ChannelCardCreator } from "./ChannelCard";

/** Product rule: max channels a user can watch. Hard-coded for now. */
export const WATCHLIST_QUOTA = 100;

interface WatchlistPanelProps {
  watchlist: ChannelCardCreator[];
  pendingIds: Set<string>;
  loading: boolean;
  removingAll: boolean;
  onToggle: (creator: ChannelCardCreator) => void;
  onRemoveAll: () => void;
}

export function WatchlistPanel({
  watchlist,
  pendingIds,
  loading,
  removingAll,
  onToggle,
  onRemoveAll,
}: WatchlistPanelProps) {
  const count = watchlist.length;

  return (
    <Card className="flex h-full flex-col">
      <CardHeader className="flex flex-row items-center justify-between gap-2 space-y-0 border-b pb-4">
        <div className="flex items-center gap-2">
          <Eye className="h-4 w-4 text-muted-foreground" />
          <h2 className="text-sm font-semibold">Your Watchlist</h2>
          <span className="text-xs font-medium text-muted-foreground">
            {count}/{WATCHLIST_QUOTA}
          </span>
        </div>
        <Button
          size="sm"
          variant="ghost"
          className="h-7 text-xs text-muted-foreground hover:text-destructive"
          disabled={count === 0 || removingAll || loading}
          onClick={onRemoveAll}
        >
          {removingAll ? (
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
          ) : (
            "Remove all"
          )}
        </Button>
      </CardHeader>
      <CardContent className="flex-1 min-h-0 p-2">
        {loading ? (
          <div className="space-y-1 p-1">
            {Array.from({ length: 5 }).map((_, i) => (
              <div
                key={i}
                className="h-[52px] animate-pulse rounded-lg bg-muted/50"
              />
            ))}
          </div>
        ) : count === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 px-4 py-12 text-center">
            <Eye className="h-10 w-10 text-muted-foreground" />
            <p className="text-sm font-medium">Watchlist is empty</p>
            <p className="text-xs text-muted-foreground">
              Add channels from the suggestions to start watching them.
            </p>
          </div>
        ) : (
          <ScrollArea className="h-full">
            <div className="space-y-0.5 pr-2">
              {watchlist.map((creator) => (
                <ChannelCard
                  key={creator.id}
                  creator={creator}
                  variant="row"
                  tracked
                  pending={pendingIds.has(creator.id)}
                  onToggle={onToggle}
                />
              ))}
            </div>
          </ScrollArea>
        )}
      </CardContent>
    </Card>
  );
}
