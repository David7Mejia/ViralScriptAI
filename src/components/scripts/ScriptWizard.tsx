"use client";

import { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { TopicStep } from "@/components/scripts/steps/TopicStep";
import { ResearchStep } from "@/components/scripts/steps/ResearchStep";
import { HookStep } from "@/components/scripts/steps/HookStep";
import { ScriptStep } from "@/components/scripts/steps/ScriptStep";
import { tryParsePartialJson } from "@/components/scripts/streamParse";
import { WIZARD_STEPS } from "@/types/script-wizard";
import type {
  GenerateScriptRequest,
  HookOption,
  HookResult,
  ReferenceAnalysisInput,
  ResearchResult,
  TopicResult,
  WizardStep,
} from "@/types/script-wizard";
import { BookOpen, FileText, KeyRound, Lightbulb } from "lucide-react";

const STEP_META: Record<
  WizardStep,
  { label: string; icon: typeof Lightbulb }
> = {
  topic: { label: "Topic", icon: Lightbulb },
  research: { label: "Research", icon: BookOpen },
  hook: { label: "Hook", icon: KeyRound },
  script: { label: "Script", icon: FileText },
};

interface ScriptWizardProps {
  /** Pre-selected reference post id from the `?reference=` deep-link. */
  initialReferenceId?: string | null;
}

/**
 * The 4-step script-builder state machine: Topic -> Research -> Hook -> Script.
 *
 * Each step calls `POST /api/generate-script` and consumes the streamed
 * response. On finishing the Script step the draft is persisted via
 * `POST /api/scripts` and the user is routed to the saved-script page.
 */
export function ScriptWizard({ initialReferenceId }: ScriptWizardProps) {
  const router = useRouter();

  const [step, setStep] = useState<WizardStep>("topic");
  const [topicSeed, setTopicSeed] = useState("");
  const [referenceIds, setReferenceIds] = useState<string[]>(
    initialReferenceId ? [initialReferenceId] : [],
  );
  const [topic, setTopic] = useState<TopicResult | null>(null);
  const [research, setResearch] = useState<ResearchResult | null>(null);
  const [hooks, setHooks] = useState<HookOption[]>([]);
  const [selectedHook, setSelectedHook] = useState<string | null>(null);
  const [body, setBody] = useState("");

  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const stepIndex = WIZARD_STEPS.indexOf(step);

  /** Resolve the selected posts' text analyses into AI-route inputs. */
  const collectReferences = useCallback(async (): Promise<
    ReferenceAnalysisInput[]
  > => {
    const out: ReferenceAnalysisInput[] = [];
    await Promise.all(
      referenceIds.map(async (id) => {
        try {
          const res = await fetch(`/api/posts/${id}`);
          if (!res.ok) return;
          const data = await res.json();
          const post = data.post ?? {};
          const analysis = (data.analyses ?? []).find(
            (a: { analysis_type?: string }) => a.analysis_type === "text",
          );
          out.push({
            postId: id,
            creator: post.creator?.username ?? null,
            caption: post.caption ?? post.ad_text ?? null,
            views: post.views_count ?? null,
            hook: analysis?.hook ?? null,
            summary: analysis?.summary ?? null,
            topics: Array.isArray(analysis?.topics) ? analysis.topics : [],
            keywords: Array.isArray(analysis?.keywords)
              ? analysis.keywords
              : [],
          });
        } catch {
          /* skip unresolved reference */
        }
      }),
    );
    return out;
  }, [referenceIds]);

  /** Stream a generate-script request; `onText` receives the running text. */
  const streamGenerate = useCallback(
    async (
      payload: GenerateScriptRequest,
      onText: (full: string) => void,
    ): Promise<string> => {
      abortRef.current?.abort();
      const ctrl = new AbortController();
      abortRef.current = ctrl;

      const res = await fetch("/api/generate-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
        signal: ctrl.signal,
      });
      if (!res.ok || !res.body) {
        throw new Error(`Generation failed (${res.status})`);
      }

      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let full = "";
      for (;;) {
        const { done, value } = await reader.read();
        if (done) break;
        full += decoder.decode(value, { stream: true });
        onText(full);
      }
      return full;
    },
    [],
  );

  // ---- Step generators ---------------------------------------------------

  const generateTopic = useCallback(async () => {
    setError(null);
    setGenerating(true);
    try {
      const references = await collectReferences();
      await streamGenerate({ step: "topic", topicSeed, references }, (full) => {
        const partial = tryParsePartialJson<TopicResult>(full);
        if (partial) {
          setTopic({
            title: partial.title ?? "",
            angle: partial.angle ?? "",
            audience: partial.audience ?? "",
            talkingPoints: Array.isArray(partial.talkingPoints)
              ? partial.talkingPoints
              : [],
          });
        }
      });
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to refine topic");
    } finally {
      setGenerating(false);
    }
  }, [collectReferences, streamGenerate, topicSeed]);

  const generateResearch = useCallback(async () => {
    setError(null);
    setGenerating(true);
    try {
      const references = await collectReferences();
      await streamGenerate(
        { step: "research", topic, references },
        (full) => {
          const partial = tryParsePartialJson<ResearchResult>(full);
          if (partial) {
            setResearch({
              executiveSummary: partial.executiveSummary ?? "",
              howToEngageViewers: partial.howToEngageViewers ?? [],
              surprisingFacts: partial.surprisingFacts ?? [],
              contrastMoments: partial.contrastMoments ?? [],
            });
          }
        },
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate research");
    } finally {
      setGenerating(false);
    }
  }, [collectReferences, streamGenerate, topic]);

  const generateHooks = useCallback(async () => {
    setError(null);
    setGenerating(true);
    try {
      const references = await collectReferences();
      await streamGenerate(
        { step: "hook", topic, research, references },
        (full) => {
          const partial = tryParsePartialJson<HookResult>(full);
          if (partial && Array.isArray(partial.hooks)) {
            setHooks(
              partial.hooks
                .filter((h) => h && typeof h.text === "string")
                .map((h) => ({
                  text: h.text ?? "",
                  inspiredBy: h.inspiredBy ?? null,
                  inspiredByViews: h.inspiredByViews ?? null,
                })),
            );
          }
        },
      );
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate hooks");
    } finally {
      setGenerating(false);
    }
  }, [collectReferences, streamGenerate, topic, research]);

  const generateScript = useCallback(
    async (refineInstruction?: string) => {
      setError(null);
      setGenerating(true);
      setProgress(8);
      if (!refineInstruction) setBody("");
      try {
        const references = await collectReferences();
        const payload: GenerateScriptRequest = {
          step: "script",
          topic,
          research,
          selectedHook,
          references,
        };
        if (refineInstruction) {
          payload.refineInstruction = refineInstruction;
          payload.currentBody = body;
        }
        await streamGenerate(payload, (full) => {
          setBody(full);
          // Heuristic progress: a finished script is ~1200 chars.
          setProgress(Math.min(95, 8 + (full.length / 1200) * 87));
        });
        setProgress(100);
      } catch (e) {
        setError(e instanceof Error ? e.message : "Failed to write script");
      } finally {
        setGenerating(false);
      }
    },
    [collectReferences, streamGenerate, topic, research, selectedHook, body],
  );

  // ---- Navigation --------------------------------------------------------

  const canEnter = useCallback(
    (target: WizardStep): boolean => {
      const idx = WIZARD_STEPS.indexOf(target);
      if (idx === 0) return true;
      if (idx >= 1 && !topic) return false;
      if (idx >= 2 && !research) return false;
      if (idx >= 3 && !selectedHook) return false;
      return true;
    },
    [topic, research, selectedHook],
  );

  const goToStep = useCallback(
    (target: WizardStep) => {
      if (!canEnter(target)) return;
      abortRef.current?.abort();
      setGenerating(false);
      setStep(target);
    },
    [canEnter],
  );

  const handleContinue = useCallback(() => {
    const next = WIZARD_STEPS[stepIndex + 1];
    if (!next) return;
    goToStep(next);
    // Auto-kick generation for steps that have no input form.
    if (next === "research" && !research) void generateResearch();
    if (next === "hook" && hooks.length === 0) void generateHooks();
    if (next === "script" && !body) void generateScript();
  }, [
    stepIndex,
    goToStep,
    research,
    hooks.length,
    body,
    generateResearch,
    generateHooks,
    generateScript,
  ]);

  const handleSave = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const res = await fetch("/api/scripts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: topic?.title || topicSeed.slice(0, 80) || "Untitled script",
          status: "ready",
          topic_json: topic,
          research_json: research,
          hooks_json: { hooks, selectedHook },
          body,
          reference_post_ids: referenceIds,
        }),
      });
      const data = await res.json();
      if (data.script?.id) {
        router.push(`/dashboard/scripts/${data.script.id}`);
      } else {
        setError("Saved, but could not open the script.");
      }
    } catch {
      setError("Failed to save the script.");
    } finally {
      setSaving(false);
    }
  }, [topic, topicSeed, research, hooks, selectedHook, body, referenceIds, router]);

  // ---- Continue-button state ---------------------------------------------

  const continueDisabled =
    generating ||
    (step === "topic" && !topic) ||
    (step === "research" && !research) ||
    (step === "hook" && !selectedHook);

  return (
    <div className="space-y-5">
      {/* Step bar */}
      <div className="flex flex-wrap items-center gap-2 rounded-xl border border-border bg-card p-2">
        <div className="flex flex-1 flex-wrap items-center gap-1">
          {WIZARD_STEPS.map((s) => {
            const meta = STEP_META[s];
            const Icon = meta.icon;
            const active = s === step;
            const enabled = canEnter(s);
            return (
              <button
                key={s}
                type="button"
                onClick={() => goToStep(s)}
                disabled={!enabled}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-medium transition-colors",
                  active
                    ? "bg-primary/15 text-primary ring-1 ring-primary/40"
                    : enabled
                      ? "text-foreground/80 hover:bg-muted"
                      : "cursor-not-allowed text-muted-foreground/50",
                )}
              >
                <Icon className="h-4 w-4" />
                {meta.label}
              </button>
            );
          })}
        </div>
        {step === "script" ? (
          <Button onClick={handleSave} disabled={saving || !body.trim()}>
            {saving ? "Saving…" : "Save script"}
          </Button>
        ) : (
          <Button onClick={handleContinue} disabled={continueDisabled}>
            Continue
          </Button>
        )}
      </div>

      {error && (
        <div className="rounded-lg border border-destructive/40 bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {error}
        </div>
      )}

      {/* Active step */}
      {step === "topic" && (
        <TopicStep
          topicSeed={topicSeed}
          onTopicSeedChange={setTopicSeed}
          referenceIds={referenceIds}
          onReferenceIdsChange={setReferenceIds}
          topic={topic}
          generating={generating}
          onGenerate={generateTopic}
        />
      )}
      {step === "research" && (
        <ResearchStep
          research={research}
          generating={generating}
          onGenerate={generateResearch}
        />
      )}
      {step === "hook" && (
        <HookStep
          hooks={hooks}
          selectedHook={selectedHook}
          onSelectHook={setSelectedHook}
          generating={generating}
          onGenerate={generateHooks}
        />
      )}
      {step === "script" && (
        <ScriptStep
          body={body}
          generating={generating}
          progress={progress}
          onRewrite={() => void generateScript()}
          onRefine={(instruction) => void generateScript(instruction)}
        />
      )}
    </div>
  );
}
