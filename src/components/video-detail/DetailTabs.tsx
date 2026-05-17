"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Copy,
  Check,
  FileText,
  Lightbulb,
  Zap,
  BookOpen,
  Monitor,
} from "lucide-react";

/**
 * The analysis data backing the tab strip — a thin slice of the `analyses`
 * rows returned by `GET /api/posts/[id]`.
 */
export interface DetailAnalysis {
  transcript: string | null;
  sentiment: string | null;
  hook: string | null;
  problem: string | null;
  story: string | null;
  payoff: string | null;
  cta: string | null;
  topics: string[] | null;
  keywords: string[] | null;
  summary: string | null;
  visual_summary: string | null;
}

interface DetailTabsProps {
  /** Text analysis row (transcript / structure / topics). */
  text: DetailAnalysis | null;
  /** Visual analysis row (visual summary). */
  visual: DetailAnalysis | null;
}

type TabKey =
  | "transcript"
  | "idea"
  | "hook"
  | "storytelling"
  | "visual";

const TABS: { key: TabKey; label: string; icon: React.ElementType }[] = [
  { key: "transcript", label: "Transcript", icon: FileText },
  { key: "idea", label: "Idea Analysis", icon: Lightbulb },
  { key: "hook", label: "Hook", icon: Zap },
  { key: "storytelling", label: "Storytelling Format", icon: BookOpen },
  { key: "visual", label: "Visual Layout", icon: Monitor },
];

/** A neutral empty-state block shown when an analysis section has no data. */
function Empty({ message }: { message: string }) {
  return (
    <div className="rounded-lg border border-dashed border-border bg-muted/30 p-8 text-center text-sm text-muted-foreground">
      {message}
    </div>
  );
}

/** A labelled panel wrapper, e.g. the "Transcript" / "Idea Analysis" header. */
function Panel({
  icon: Icon,
  title,
  action,
  children,
}: {
  icon: React.ElementType;
  title: string;
  action?: React.ReactNode;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card">
      <div className="flex items-center justify-between border-b border-border px-4 py-3">
        <div className="flex items-center gap-2">
          <Icon className="h-4 w-4 text-muted-foreground" />
          <h3 className="text-sm font-semibold">{title}</h3>
        </div>
        {action}
      </div>
      <div className="p-4">{children}</div>
    </div>
  );
}

/**
 * The analysis tab strip for the video-detail page: Transcript, Idea
 * Analysis, Hook, Storytelling Format and Visual Layout. Maps onto the
 * existing `analyses` data.
 */
export function DetailTabs({ text, visual }: DetailTabsProps) {
  const [active, setActive] = useState<TabKey>("transcript");
  const [copied, setCopied] = useState(false);

  const copyTranscript = () => {
    if (!text?.transcript) return;
    navigator.clipboard.writeText(text.transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const wordCount = text?.transcript
    ? text.transcript.split(/\s+/).filter(Boolean).length
    : 0;

  return (
    <div className="space-y-4">
      {/* Tab strip */}
      <div className="flex flex-wrap gap-1 rounded-lg bg-muted p-1">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActive(tab.key)}
            className={`flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium transition-colors ${
              active === tab.key
                ? "bg-background text-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground"
            }`}
          >
            <tab.icon className="h-3.5 w-3.5" />
            {tab.label}
          </button>
        ))}
      </div>

      {/* Transcript */}
      {active === "transcript" && (
        <Panel
          icon={FileText}
          title="Transcript"
          action={
            text?.transcript ? (
              <div className="flex items-center gap-2">
                <Badge variant="outline" className="text-xs">
                  {wordCount} words
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={copyTranscript}
                  className="h-7 gap-1 text-xs"
                >
                  {copied ? (
                    <Check className="h-3.5 w-3.5" />
                  ) : (
                    <Copy className="h-3.5 w-3.5" />
                  )}
                  {copied ? "Copied" : "Copy"}
                </Button>
              </div>
            ) : undefined
          }
        >
          {text?.transcript ? (
            <div className="max-h-[28rem] overflow-y-auto pr-2">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-foreground/90">
                {text.transcript}
              </p>
            </div>
          ) : (
            <Empty message="No transcript available. Run analysis to generate one." />
          )}
        </Panel>
      )}

      {/* Idea Analysis — summary + topics + keywords */}
      {active === "idea" && (
        <Panel icon={Lightbulb} title="Idea Analysis">
          {text?.summary || text?.topics?.length || text?.keywords?.length ? (
            <div className="space-y-5">
              {text?.summary && (
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Summary
                  </p>
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {text.summary}
                  </p>
                </div>
              )}
              {text?.sentiment && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Sentiment
                  </p>
                  <Badge
                    variant={
                      text.sentiment === "positive"
                        ? "default"
                        : text.sentiment === "negative"
                          ? "destructive"
                          : "secondary"
                    }
                    className="capitalize"
                  >
                    {text.sentiment}
                  </Badge>
                </div>
              )}
              {text?.topics && text.topics.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Topics
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {text.topics.map((t, i) => (
                      <Badge key={i} variant="secondary" className="capitalize">
                        {t}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
              {text?.keywords && text.keywords.length > 0 && (
                <div>
                  <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Keywords
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {text.keywords.map((k, i) => (
                      <Badge key={i} variant="outline">
                        {k}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <Empty message="No idea analysis yet. Run analysis to break down the core concept." />
          )}
        </Panel>
      )}

      {/* Hook */}
      {active === "hook" && (
        <Panel icon={Zap} title="Hook">
          {text?.hook ? (
            <div className="space-y-4">
              <div className="border-l-4 border-l-amber-500 pl-4">
                <p className="text-sm leading-relaxed text-foreground/90">
                  {text.hook}
                </p>
              </div>
              {text?.problem && (
                <div>
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Problem framing
                  </p>
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {text.problem}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <Empty message="No hook analysis yet. Run analysis to extract the opening hook." />
          )}
        </Panel>
      )}

      {/* Storytelling Format — story / payoff / cta */}
      {active === "storytelling" && (
        <Panel icon={BookOpen} title="Storytelling Format">
          {text?.story || text?.payoff || text?.cta ? (
            <div className="space-y-4">
              {text?.story && (
                <div className="border-l-4 border-l-blue-500 pl-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Story / Solution
                  </p>
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {text.story}
                  </p>
                </div>
              )}
              {text?.payoff && (
                <div className="border-l-4 border-l-green-500 pl-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Payoff / Value
                  </p>
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {text.payoff}
                  </p>
                </div>
              )}
              {text?.cta && (
                <div className="border-l-4 border-l-purple-500 pl-4">
                  <p className="mb-1 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                    Call to Action
                  </p>
                  <p className="text-sm leading-relaxed text-foreground/90">
                    {text.cta}
                  </p>
                </div>
              )}
            </div>
          ) : (
            <Empty message="No storytelling breakdown yet. Run analysis to map the narrative arc." />
          )}
        </Panel>
      )}

      {/* Visual Layout */}
      {active === "visual" && (
        <Panel icon={Monitor} title="Visual Layout">
          {visual?.visual_summary ? (
            <p className="text-sm leading-relaxed text-foreground/90">
              {visual.visual_summary}
            </p>
          ) : (
            <Empty message="No visual analysis yet. Scene-by-scene layout will appear here." />
          )}
        </Panel>
      )}
    </div>
  );
}
