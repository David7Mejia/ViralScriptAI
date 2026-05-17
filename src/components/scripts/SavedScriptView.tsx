"use client";

import { useCallback, useRef, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ScriptChatRefine } from "@/components/scripts/ScriptChatRefine";
import type { Script } from "@/types/script";
import type {
  GenerateScriptRequest,
  ResearchResult,
  TopicResult,
} from "@/types/script-wizard";

interface SavedScriptViewProps {
  script: Script;
}

/**
 * Renders a saved script doc with a chat input for iterative rewrites.
 * Each refinement streams a new body from `/api/generate-script` and PATCHes
 * the result back onto the `scripts` row.
 */
export function SavedScriptView({ script }: SavedScriptViewProps) {
  const [body, setBody] = useState(script.body ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const topic = (script.topic_json ?? null) as TopicResult | null;
  const research = (script.research_json ?? null) as ResearchResult | null;
  const hooksJson = (script.hooks_json ?? null) as {
    selectedHook?: string | null;
  } | null;

  const refine = useCallback(
    async (instruction: string) => {
      setBusy(true);
      setError(null);
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;
      const before = body;
      try {
        const payload: GenerateScriptRequest = {
          step: "script",
          topic,
          research,
          selectedHook: hooksJson?.selectedHook ?? null,
          refineInstruction: instruction,
          currentBody: before,
        };
        const res = await fetch("/api/generate-script", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          signal: ctrl.signal,
        });
        if (!res.ok || !res.body) {
          throw new Error(`Refinement failed (${res.status})`);
        }
        const reader = res.body.getReader();
        const decoder = new TextDecoder();
        let full = "";
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          full += decoder.decode(value, { stream: true });
          setBody(full);
        }
        // Persist the revised body.
        await fetch(`/api/scripts/${script.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ body: full, status: "ready" }),
        });
      } catch (e) {
        setBody(before);
        setError(e instanceof Error ? e.message : "Failed to refine script");
      } finally {
        setBusy(false);
      }
    },
    [body, topic, research, hooksJson, script.id],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-3">
        <h1 className="text-2xl font-bold tracking-tight">
          {script.title || "Untitled script"}
        </h1>
        {script.status && (
          <Badge variant="secondary">{script.status}</Badge>
        )}
      </div>

      {topic?.angle && (
        <p className="text-sm text-muted-foreground">{topic.angle}</p>
      )}

      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      <article className="whitespace-pre-wrap rounded-lg border border-border bg-card p-6 text-sm leading-relaxed text-foreground/90">
        {body || "This script has no body yet."}
        {busy && (
          <span className="ml-0.5 inline-block h-4 w-1.5 animate-pulse bg-primary align-text-bottom" />
        )}
      </article>

      <div className="space-y-2">
        <p className="text-xs font-medium text-muted-foreground">
          Refine this script
        </p>
        <ScriptChatRefine onSubmit={refine} busy={busy} disabled={busy} />
      </div>
    </div>
  );
}
