"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Slider } from "@/components/ui/slider";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { formatCount } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { FeedCreator, FeedFilters, SavedFilter } from "./types";
import { DEFAULT_FILTERS } from "./types";
import { ChevronDown, Save, Search, X } from "lucide-react";

interface FeedFilterRailProps {
  filters: FeedFilters;
  onChange: (filters: FeedFilters) => void;
  creators: FeedCreator[];
  savedFilters: SavedFilter[];
  onSaveFilter: (name: string) => void;
  onApplySavedFilter: (filter: SavedFilter) => void;
}

const POSTED_WITHIN_OPTIONS = [
  { value: "any", label: "Any time" },
  { value: "24h", label: "Last 24 hours" },
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "6m", label: "Last 6 months" },
  { value: "12m", label: "Last 12 months" },
];

const PLATFORM_OPTIONS = [
  { value: "all", label: "All platforms" },
  { value: "meta", label: "Meta" },
  { value: "instagram", label: "Instagram" },
  { value: "tiktok", label: "TikTok" },
];

/** A labelled section in the filter rail. */
function Section({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <Label className="text-[11px] font-semibold tracking-wide text-muted-foreground uppercase">
        {label}
      </Label>
      {children}
    </div>
  );
}

/**
 * The left filter rail for the Videos feed: channel multi-select, outlier
 * score / views / engagement ranges, posted-within, platform, keyword search,
 * and a Save-filter action.
 */
export function FeedFilterRail({
  filters,
  onChange,
  creators,
  savedFilters,
  onSaveFilter,
  onApplySavedFilter,
}: FeedFilterRailProps) {
  const [saveName, setSaveName] = useState("");
  const [savePopoverOpen, setSavePopoverOpen] = useState(false);

  const set = <K extends keyof FeedFilters>(key: K, value: FeedFilters[K]) =>
    onChange({ ...filters, [key]: value });

  const toggleCreator = (id: string) => {
    const next = filters.creatorIds.includes(id)
      ? filters.creatorIds.filter((c) => c !== id)
      : [...filters.creatorIds, id];
    set("creatorIds", next);
  };

  const selectedCreators = creators.filter((c) =>
    filters.creatorIds.includes(c.id),
  );

  const isDirty =
    JSON.stringify(filters) !== JSON.stringify(DEFAULT_FILTERS);

  return (
    <aside className="w-60 shrink-0 space-y-5">
      <div className="flex items-center justify-between">
        <span className="text-xs font-semibold tracking-wide text-muted-foreground uppercase">
          Filters
        </span>
        {isDirty && (
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_FILTERS })}
            className="flex items-center gap-0.5 text-xs text-muted-foreground hover:text-foreground"
          >
            <X className="h-3 w-3" />
            Clear
          </button>
        )}
      </div>

      {/* Saved filters */}
      {savedFilters.length > 0 && (
        <Section label="Saved filters">
          <Select
            value=""
            onValueChange={(id) => {
              const f = savedFilters.find((sf) => sf.id === id);
              if (f) onApplySavedFilter(f);
            }}
          >
            <SelectTrigger className="w-full">
              <SelectValue placeholder="Apply a saved filter" />
            </SelectTrigger>
            <SelectContent>
              {savedFilters.map((sf) => (
                <SelectItem key={sf.id} value={sf.id}>
                  {sf.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Section>
      )}

      {/* Channels multi-select */}
      <Section label="Channels">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-between font-normal"
            >
              <span className="truncate">
                {selectedCreators.length === 0
                  ? "All channels"
                  : `${selectedCreators.length} selected`}
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-60 p-0" align="start">
            <div className="max-h-64 overflow-y-auto p-1">
              {creators.length === 0 ? (
                <p className="px-3 py-4 text-center text-xs text-muted-foreground">
                  No tracked creators yet.
                </p>
              ) : (
                creators.map((c) => (
                  <label
                    key={c.id}
                    className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-accent"
                  >
                    <Checkbox
                      checked={filters.creatorIds.includes(c.id)}
                      onCheckedChange={() => toggleCreator(c.id)}
                    />
                    <Avatar className="h-5 w-5">
                      <AvatarImage src={c.avatar_url ?? undefined} />
                      <AvatarFallback className="text-[9px]">
                        {(c.username?.[0] ?? "?").toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <span className="truncate">
                      {c.display_name || `@${c.username}`}
                    </span>
                  </label>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>
      </Section>

      {/* Outlier score */}
      <Section label="Outlier score">
        <Slider
          min={0}
          max={100}
          step={1}
          value={[filters.minOutlier, filters.maxOutlier]}
          onValueChange={([min, max]) => {
            onChange({ ...filters, minOutlier: min, maxOutlier: max });
          }}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{filters.minOutlier}x</span>
          <span>{filters.maxOutlier >= 100 ? "100x+" : `${filters.maxOutlier}x`}</span>
        </div>
      </Section>

      {/* Views range */}
      <Section label="Views">
        <Slider
          min={0}
          max={10_000_000}
          step={50_000}
          value={[filters.minViews, filters.maxViews]}
          onValueChange={([min, max]) => {
            onChange({ ...filters, minViews: min, maxViews: max });
          }}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{formatCount(filters.minViews)}</span>
          <span>
            {filters.maxViews >= 10_000_000
              ? "10M+"
              : formatCount(filters.maxViews)}
          </span>
        </div>
      </Section>

      {/* Engagement range */}
      <Section label="Engagement">
        <Slider
          min={0}
          max={100}
          step={1}
          value={[filters.minEngagement, filters.maxEngagement]}
          onValueChange={([min, max]) => {
            onChange({ ...filters, minEngagement: min, maxEngagement: max });
          }}
        />
        <div className="flex justify-between text-xs text-muted-foreground">
          <span>{filters.minEngagement}%</span>
          <span>
            {filters.maxEngagement >= 100
              ? "100%+"
              : `${filters.maxEngagement}%`}
          </span>
        </div>
      </Section>

      {/* Posted within */}
      <Section label="Posted in last">
        <Select
          value={filters.postedWithin || "any"}
          onValueChange={(v) => set("postedWithin", v === "any" ? "" : v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {POSTED_WITHIN_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Section>

      {/* Platform */}
      <Section label="Platform">
        <Select
          value={filters.platform || "all"}
          onValueChange={(v) => set("platform", v === "all" ? "" : v)}
        >
          <SelectTrigger className="w-full">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {PLATFORM_OPTIONS.map((o) => (
              <SelectItem key={o.value} value={o.value}>
                {o.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Section>

      {/* Keyword search */}
      <Section label="Keywords">
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={filters.keyword}
            onChange={(e) => set("keyword", e.target.value)}
            placeholder="Search captions and titles"
            className="pl-8 text-sm"
          />
        </div>
      </Section>

      {/* Save filter */}
      <Popover open={savePopoverOpen} onOpenChange={setSavePopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="secondary"
            className={cn("w-full gap-1.5")}
            disabled={!isDirty}
          >
            <Save className="h-4 w-4" />
            Save filter
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-60 space-y-2" align="start">
          <Label className="text-xs">Filter name</Label>
          <Input
            value={saveName}
            onChange={(e) => setSaveName(e.target.value)}
            placeholder="e.g. Viral fitness reels"
            className="text-sm"
          />
          <Button
            size="sm"
            className="w-full"
            disabled={!saveName.trim()}
            onClick={() => {
              onSaveFilter(saveName.trim());
              setSaveName("");
              setSavePopoverOpen(false);
            }}
          >
            Save
          </Button>
        </PopoverContent>
      </Popover>
    </aside>
  );
}
