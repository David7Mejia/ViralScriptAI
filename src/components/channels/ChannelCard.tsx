"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { BadgeCheck, Check, Loader2, Plus, Users, X } from "lucide-react";
import type { Creator } from "@/types/creator";

export type ChannelCardCreator = Pick<
  Creator,
  | "id"
  | "platform"
  | "username"
  | "display_name"
  | "avatar_url"
  | "followers_count"
  | "is_verified"
>;

function formatCount(n: number | null | undefined): string {
  if (!n) return "0";
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toString();
}

interface ChannelCardProps {
  creator: ChannelCardCreator;
  /** Whether this creator is on the user's watchlist. */
  tracked: boolean;
  /** Toggle in progress. */
  pending?: boolean;
  /** Compact layout for the watchlist panel (row instead of card). */
  variant?: "grid" | "row";
  onToggle: (creator: ChannelCardCreator) => void;
}

export function ChannelCard({
  creator,
  tracked,
  pending = false,
  variant = "grid",
  onToggle,
}: ChannelCardProps) {
  const name = creator.display_name || creator.username;
  const initial = (creator.username?.[0] ?? "?").toUpperCase();

  if (variant === "row") {
    return (
      <div className="flex items-center gap-3 rounded-lg p-2 hover:bg-muted/50 transition-colors">
        <Avatar className="h-9 w-9 shrink-0">
          <AvatarImage src={creator.avatar_url ?? undefined} alt={name} />
          <AvatarFallback>{initial}</AvatarFallback>
        </Avatar>
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1">
            <p className="truncate text-sm font-medium">{name}</p>
            {creator.is_verified && (
              <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-500" />
            )}
          </div>
          <p className="flex items-center gap-1 truncate text-xs text-muted-foreground">
            <Users className="h-3 w-3" />
            {formatCount(creator.followers_count)}
          </p>
        </div>
        <Button
          size="icon"
          variant="ghost"
          className="h-7 w-7 shrink-0 text-muted-foreground hover:text-destructive"
          disabled={pending}
          aria-label={`Remove ${name} from watchlist`}
          onClick={() => onToggle(creator)}
        >
          {pending ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <X className="h-4 w-4" />
          )}
        </Button>
      </div>
    );
  }

  return (
    <Card className="flex flex-col items-center gap-3 p-4 text-center">
      <Avatar className="h-16 w-16">
        <AvatarImage src={creator.avatar_url ?? undefined} alt={name} />
        <AvatarFallback className="text-lg">{initial}</AvatarFallback>
      </Avatar>
      <div className="min-w-0 w-full space-y-0.5">
        <div className="flex items-center justify-center gap-1">
          <p className="truncate text-sm font-semibold">{name}</p>
          {creator.is_verified && (
            <BadgeCheck className="h-3.5 w-3.5 shrink-0 text-sky-500" />
          )}
        </div>
        <p className="truncate text-xs text-muted-foreground">
          @{creator.username}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <Badge variant="outline" className="text-[10px] capitalize">
          {creator.platform}
        </Badge>
        <span className="flex items-center gap-1 text-xs text-muted-foreground">
          <Users className="h-3 w-3" />
          {formatCount(creator.followers_count)}
        </span>
      </div>
      <Button
        size="sm"
        variant={tracked ? "secondary" : "default"}
        className="w-full"
        disabled={pending}
        onClick={() => onToggle(creator)}
      >
        {pending ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : tracked ? (
          <>
            <Check className="h-4 w-4" /> Watching
          </>
        ) : (
          <>
            <Plus className="h-4 w-4" /> Watch
          </>
        )}
      </Button>
    </Card>
  );
}
