"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Compass, Search } from "lucide-react";
import { ChannelCard, type ChannelCardCreator } from "./ChannelCard";

export type SearchMode = "platform" | "account";

interface ChannelDirectoryProps {
  suggestions: ChannelCardCreator[];
  trackedIds: Set<string>;
  pendingIds: Set<string>;
  search: string;
  onSearchChange: (value: string) => void;
  searchMode: SearchMode;
  onSearchModeChange: (mode: SearchMode) => void;
  loading: boolean;
  onToggle: (creator: ChannelCardCreator) => void;
}

export function ChannelDirectory({
  suggestions,
  trackedIds,
  pendingIds,
  search,
  onSearchChange,
  searchMode,
  onSearchModeChange,
  loading,
  onToggle,
}: ChannelDirectoryProps) {
  return (
    <div className="flex h-full flex-col gap-4">
      <div className="space-y-3">
        <Tabs
          value={searchMode}
          onValueChange={(v) => onSearchModeChange(v as SearchMode)}
        >
          <TabsList>
            <TabsTrigger value="platform">Platform</TabsTrigger>
            <TabsTrigger value="account">Account</TabsTrigger>
          </TabsList>
        </Tabs>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={
              searchMode === "account"
                ? "Search by account or @username..."
                : "Search channels by platform..."
            }
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            className="pl-9"
          />
        </div>
      </div>

      <div className="flex items-center gap-2">
        <Compass className="h-4 w-4 text-muted-foreground" />
        <h2 className="text-sm font-semibold">Suggested channels</h2>
      </div>

      <ScrollArea className="flex-1 min-h-0">
        {loading ? (
          <div className="grid grid-cols-2 gap-3 pr-3 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="h-44" />
              </Card>
            ))}
          </div>
        ) : suggestions.length === 0 ? (
          <Card>
            <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
              <Compass className="h-10 w-10 text-muted-foreground" />
              <p className="text-sm font-medium">No channels found</p>
              <p className="text-xs text-muted-foreground">
                {search
                  ? "Try a different search term."
                  : "Analyze posts to discover creators, then add them here."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-2 gap-3 pr-3 lg:grid-cols-3">
            {suggestions.map((creator) => (
              <ChannelCard
                key={creator.id}
                creator={creator}
                tracked={trackedIds.has(creator.id)}
                pending={pendingIds.has(creator.id)}
                onToggle={onToggle}
              />
            ))}
          </div>
        )}
      </ScrollArea>
    </div>
  );
}
