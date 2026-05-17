"use client";

import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ReferencePicker } from "@/components/scripts/ReferencePicker";
import type { TopicResult } from "@/types/script-wizard";
import { Loader2, Sparkles } from "lucide-react";

interface TopicStepProps {
  topicSeed: string;
  onTopicSeedChange: (v: string) => void;
  referenceIds: string[];
  onReferenceIdsChange: (ids: string[]) => void;
  topic: TopicResult | null;
  generating: boolean;
  onGenerate: () => void;
}

/**
 * Step 1 — the creator types a topic seed, picks reference posts, and the AI
 * refines it into a structured topic (title / angle / audience / points).
 */
export function TopicStep({
  topicSeed,
  onTopicSeedChange,
  referenceIds,
  onReferenceIdsChange,
  topic,
  generating,
  onGenerate,
}: TopicStepProps) {
  return (
    <div className="space-y-6">
      <div className="space-y-2">
        <label className="text-sm font-medium">What is your video about?</label>
        <Textarea
          value={topicSeed}
          onChange={(e) => onTopicSeedChange(e.target.value)}
          placeholder="e.g. Turning a messy codebase into an interactive 3D map"
          rows={3}
        />
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-sm font-medium">Reference posts</label>
          <span className="text-xs text-muted-foreground">
            {referenceIds.length} selected
          </span>
        </div>
        <p className="text-xs text-muted-foreground">
          Pick analyzed posts to inspire the script. Un-analyzed posts are
          dimmed.
        </p>
        <ReferencePicker
          selected={referenceIds}
          onChange={onReferenceIdsChange}
        />
      </div>

      <div className="flex justify-end">
        <Button
          onClick={onGenerate}
          disabled={generating || !topicSeed.trim()}
          className="gap-1.5"
        >
          {generating ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="h-4 w-4" />
          )}
          {topic ? "Regenerate topic" : "Refine topic"}
        </Button>
      </div>

      {topic && (topic.title || topic.angle) && (
        <div className="space-y-3 rounded-lg border border-border bg-card p-4">
          {topic.title && (
            <h3 className="text-base font-semibold">{topic.title}</h3>
          )}
          {topic.angle && (
            <p className="text-sm text-foreground/90">{topic.angle}</p>
          )}
          {topic.audience && (
            <p className="text-xs text-muted-foreground">
              <span className="font-medium text-foreground/80">Audience:</span>{" "}
              {topic.audience}
            </p>
          )}
          {topic.talkingPoints.length > 0 && (
            <ul className="list-disc space-y-1 pl-5 text-sm text-foreground/90">
              {topic.talkingPoints.map((p, i) => (
                <li key={i}>{p}</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
