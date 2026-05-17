/**
 * Concrete shapes for the script-builder wizard. These tighten the loosely
 * typed `*_json` columns from `src/types/script.ts` (the `scripts` table).
 *
 * The wizard is a 4-step state machine: Topic -> Research -> Hook -> Script.
 * Each step's AI output is persisted into the matching `*_json` column; the
 * final script body lands in `scripts.body`.
 */

import { z } from "zod";
import type { Schema } from "ai";

/** The four ordered wizard steps. */
export type WizardStep = "topic" | "research" | "hook" | "script";

export const WIZARD_STEPS: WizardStep[] = ["topic", "research", "hook", "script"];

/** Step 1 — a refined topic / angle for the video. */
export interface TopicResult {
  /** Short, punchy working title. */
  title: string;
  /** One-sentence framing of the angle. */
  angle: string;
  /** Who this video is for. */
  audience: string;
  /** 3-6 talking points the script should cover. */
  talkingPoints: string[];
}

/** Step 2 — research notes synthesised from the reference posts. */
export interface ResearchResult {
  /** 2-4 sentence executive summary. */
  executiveSummary: string;
  /** Tactics that make viewers stick. */
  howToEngageViewers: string[];
  /** Non-obvious facts worth mentioning. */
  surprisingFacts: string[];
  /** Tension / contrast moments to lean into. */
  contrastMoments: string[];
}

/** A single generated hook option. */
export interface HookOption {
  /** The hook line itself. */
  text: string;
  /** Username of the reference creator that inspired it (no leading @). */
  inspiredBy: string | null;
  /** View count of the inspiring post, if known. */
  inspiredByViews: number | null;
}

/** Step 3 — the set of hook candidates. */
export interface HookResult {
  hooks: HookOption[];
}

/* ----------------------------------------------------------------------- *
 * Zod schemas for the AI route. Annotated with shallow `z.ZodType<...>` so
 * the Vercel AI SDK infers `RESULT` from the annotation and does not deep-walk
 * the nested generic chain (TS2589 "instantiation excessively deep").
 * ----------------------------------------------------------------------- */

export const TopicSchema: z.ZodType<TopicResult, z.ZodTypeDef, unknown> =
  z.object({
    title: z.string().default(""),
    angle: z.string().default(""),
    audience: z.string().default(""),
    talkingPoints: z.array(z.string()).max(8).default([]),
  });

export const ResearchSchema: z.ZodType<ResearchResult, z.ZodTypeDef, unknown> =
  z.object({
    executiveSummary: z.string().default(""),
    howToEngageViewers: z.array(z.string()).max(8).default([]),
    surprisingFacts: z.array(z.string()).max(8).default([]),
    contrastMoments: z.array(z.string()).max(8).default([]),
  });

export const HookSchema: z.ZodType<HookResult, z.ZodTypeDef, unknown> =
  z.object({
    hooks: z
      .array(
        z.object({
          text: z.string().default(""),
          inspiredBy: z.string().nullable().default(null),
          inspiredByViews: z.number().nullable().default(null),
        }),
      )
      .max(8)
      .default([]),
  });

/** SDK-brand views of the schemas — pass these to `streamObject`. */
export const TopicSchemaBrand = TopicSchema as unknown as Schema<TopicResult>;
export const ResearchSchemaBrand =
  ResearchSchema as unknown as Schema<ResearchResult>;
export const HookSchemaBrand = HookSchema as unknown as Schema<HookResult>;

/** A reference post analysis fed into the AI route. */
export interface ReferenceAnalysisInput {
  postId: string;
  creator: string | null;
  caption: string | null;
  views: number | null;
  hook: string | null;
  summary: string | null;
  topics: string[];
  keywords: string[];
}

/** Request body for `POST /api/generate-script`. */
export interface GenerateScriptRequest {
  step: WizardStep;
  /** Free-text topic seed (used for the `topic` step). */
  topicSeed?: string;
  topic?: TopicResult | null;
  research?: ResearchResult | null;
  /** The hook the user picked (used for the `script` step). */
  selectedHook?: string | null;
  references?: ReferenceAnalysisInput[];
  /** A refinement instruction for an iterative `script` rewrite. */
  refineInstruction?: string;
  /** The current script body, when refining. */
  currentBody?: string;
}
