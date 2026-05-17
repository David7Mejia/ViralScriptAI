"use client";

import { Button } from "@/components/ui/button";
import type { ResearchResult } from "@/types/script-wizard";
import { Loader2, Sparkles } from "lucide-react";

interface ResearchStepProps {
  research: ResearchResult | null;
  generating: boolean;
  onGenerate: () => void;
}

/** A titled list block within the research doc. */
function ResearchSection({
  title,
  items,
}: {
  title: string;
  items: string[];
}) {
  if (items.length === 0) return null;
  return (
    <div className="space-y-1.5">
      <h4 className="text-sm font-semibold">{title}</h4>
      <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
        {items.map((it, i) => (
          <li key={i}>{it}</li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Step 2 — the AI synthesises research notes (summary, engagement tactics,
 * surprising facts, contrast moments) from the topic + reference posts.
 */
export function ResearchStep({
  research,
  generating,
  onGenerate,
}: ResearchStepProps) {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">
          Research notes synthesised from your topic and reference posts.
        </p>
        <Button
          onClick={onGenerate}
          disabled={generating}
          variant={research ? "outline" : "default"}
          size="sm"
          className="gap-1.5"
        >
          {generating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {research ? "Regenerate research" : "Generate research"}
        </Button>
      </div>

      {!research && !generating && (
        <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
          Generate research to continue.
        </div>
      )}

      {research && (
        <div className="space-y-5 rounded-lg border border-border bg-card p-5">
          {research.executiveSummary && (
            <div className="space-y-1.5">
              <h4 className="text-sm font-semibold">Executive Summary</h4>
              <p className="text-sm text-foreground/90">
                {research.executiveSummary}
              </p>
            </div>
          )}
          <ResearchSection
            title="How to Engage Viewers"
            items={research.howToEngageViewers}
          />
          <ResearchSection
            title="Surprising Facts"
            items={research.surprisingFacts}
          />
          <ResearchSection
            title="Contrast Moments"
            items={research.contrastMoments}
          />
        </div>
      )}
    </div>
  );
}
