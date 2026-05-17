"use client";

import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { ScriptChatRefine } from "@/components/scripts/ScriptChatRefine";
import { Loader2, RotateCcw } from "lucide-react";

interface ScriptStepProps {
  body: string;
  generating: boolean;
  /** 0-100 streaming progress estimate. */
  progress: number;
  onRewrite: () => void;
  onRefine: (instruction: string) => void;
}

/**
 * Step 4 — the final script doc with a streaming progress bar while writing
 * and a chat input for iterative refinement once the body exists.
 */
export function ScriptStep({
  body,
  generating,
  progress,
  onRewrite,
  onRefine,
}: ScriptStepProps) {
  const hasBody = body.trim().length > 0;

  return (
    <div className="space-y-5">
      {generating && !hasBody && (
        <div className="flex flex-col items-center gap-4 py-16">
          <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Writing body…</p>
          <Progress value={progress} className="w-72" />
        </div>
      )}

      {hasBody && (
        <>
          <div className="flex items-center justify-end">
            <Button
              onClick={onRewrite}
              disabled={generating}
              variant="ghost"
              size="sm"
              className="gap-1.5"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Rewrite from scratch
            </Button>
          </div>

          <article className="whitespace-pre-wrap rounded-lg border border-border bg-card p-6 text-sm leading-relaxed text-foreground/90">
            {body}
            {generating && (
              <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-primary align-text-bottom" />
            )}
          </article>

          <ScriptChatRefine
            onSubmit={onRefine}
            busy={generating}
            disabled={generating}
          />
        </>
      )}

      {!hasBody && !generating && (
        <div className="rounded-lg border border-dashed border-border py-12 text-center text-sm text-muted-foreground">
          The script will appear here.
        </div>
      )}
    </div>
  );
}
