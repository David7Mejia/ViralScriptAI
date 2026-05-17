"use client";

import { cn } from "@/lib/utils";
import { formatCount } from "@/lib/format";
import type { HookOption } from "@/types/script-wizard";
import { Check } from "lucide-react";

interface HookCardProps {
  hook: HookOption;
  selected: boolean;
  onSelect: () => void;
}

/**
 * A single generated hook option — shows the "Inspired by @creator • N views"
 * attribution line above the hook text. Clicking selects it.
 */
export function HookCard({ hook, selected, onSelect }: HookCardProps) {
  return (
    <button
      type="button"
      onClick={onSelect}
      className={cn(
        "group relative w-full rounded-lg border bg-card p-4 text-left transition-colors",
        selected
          ? "border-primary ring-1 ring-primary"
          : "border-border hover:border-ring/60",
      )}
    >
      {selected && (
        <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
          <Check className="h-3 w-3" />
        </span>
      )}
      {(hook.inspiredBy || hook.inspiredByViews != null) && (
        <p className="mb-1.5 text-xs text-muted-foreground">
          {hook.inspiredBy ? `Inspired by @${hook.inspiredBy}` : "Inspired"}
          {hook.inspiredByViews != null && (
            <> • {formatCount(hook.inspiredByViews)} views</>
          )}
        </p>
      )}
      <p className="text-sm leading-snug text-foreground/90">{hook.text}</p>
    </button>
  );
}
