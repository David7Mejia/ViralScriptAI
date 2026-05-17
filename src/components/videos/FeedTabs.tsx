"use client";

import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

export type FeedTabValue = "feed" | "vault";

interface FeedTabsProps {
  value: FeedTabValue;
  onValueChange: (value: FeedTabValue) => void;
}

/**
 * The Feed / Vault toggle that sits at the top-left of the Videos surface.
 * "Feed" is the firehose of tracked-creator posts; "Vault" is the user's
 * saved/collected posts.
 */
export function FeedTabs({ value, onValueChange }: FeedTabsProps) {
  return (
    <Tabs
      value={value}
      onValueChange={(v) => onValueChange(v as FeedTabValue)}
    >
      <TabsList>
        <TabsTrigger value="feed">Feed</TabsTrigger>
        <TabsTrigger value="vault">Vault</TabsTrigger>
      </TabsList>
    </Tabs>
  );
}
