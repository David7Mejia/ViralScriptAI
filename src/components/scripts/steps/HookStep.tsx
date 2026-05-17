"use client";

import { Button } from "@/components/ui/button";
import { HookCard } from "@/components/scripts/HookCard";
import type { HookOption } from "@/types/script-wizard";
import { Loader2, Sparkles } from "lucide-react";

interface HookStepProps {
  hooks: HookOption[];
  selectedHook: string | null;
  onSelectHook: (text: string) => void;
  generating: boolean;
  onGenerate: () => void;
}

/**
 * Step 3 — a grid of generated hook options; the creator picks one to open
 * the final script with.
 */
export function HookStep({
  hooks,
  selectedHook,
  onSelectHook,
  generating,
  onGenerate,
}: HookStepProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Pick a hook to open your video with.
        </p>
        <Button
          onClick={onGenerate}
          disabled={generating}
          variant={hooks.length > 0 ? "outline" : "default"}
          size="sm"
          className="gap-1.5"
        >
          {generating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {hooks.length > 0 ? "Generate more hooks" : "Generate hooks"}
        </Button>
      </div>

      {hooks.length === 0 && !generating && (
        <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
          Generate hook options to continue.
        </div>
      )}

      {hooks.length > 0 && (
        <div className="grid gap-3 sm:grid-cols-2">
          {hooks.map((hook, i) => (
            <HookCard
              key={`${i}-${hook.text}`}
              hook={hook}
              selected={selectedHook === hook.text && hook.text.length > 0}
              onSelect={() => onSelectHook(hook.text)}
            />
          ))}
        </div>
      )}
    </div>
  );
}
