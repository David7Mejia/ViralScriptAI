import { NextRequest, NextResponse } from "next/server";
import { streamObject, streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import {
  TopicSchemaBrand,
  ResearchSchemaBrand,
  HookSchemaBrand,
} from "@/types/script-wizard";
import type {
  GenerateScriptRequest,
  ReferenceAnalysisInput,
} from "@/types/script-wizard";

const SCRIPT_MODEL = process.env.SCRIPT_MODEL || process.env.ANALYZE_MODEL || "gpt-4o-mini";

/** Render the reference-post analyses into a compact prompt block. */
function renderReferences(refs: ReferenceAnalysisInput[]): string {
  if (refs.length === 0) return "(no reference posts provided)";
  return refs
    .slice(0, 12)
    .map((r, i) => {
      const lines = [
        `[${i + 1}] @${r.creator ?? "unknown"}` +
          (r.views != null ? ` — ${r.views.toLocaleString()} views` : ""),
      ];
      if (r.hook) lines.push(`  hook: ${r.hook}`);
      if (r.summary) lines.push(`  summary: ${r.summary}`);
      if (r.caption) lines.push(`  caption: ${r.caption.slice(0, 240)}`);
      if (r.topics.length) lines.push(`  topics: ${r.topics.join(", ")}`);
      if (r.keywords.length) lines.push(`  keywords: ${r.keywords.join(", ")}`);
      return lines.join("\n");
    })
    .join("\n\n");
}

/**
 * POST /api/generate-script — the core AI route for the script wizard.
 *
 * Streams a structured object for the Topic / Research / Hook steps and plain
 * text for the Script body (and for iterative refinement rewrites).
 *
 * The nested zod schemas trip TypeScript's TS2589 ceiling, so each schema is
 * passed through the SDK's shallow `Schema<T>` brand (see analyze/route.ts).
 */
export async function POST(req: NextRequest) {
  let body: GenerateScriptRequest;
  try {
    body = (await req.json()) as GenerateScriptRequest;
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const step = body.step;
  const references = body.references ?? [];
  const refBlock = renderReferences(references);

  const onError = ({ error }: { error: unknown }) => {
    console.error("[generate-script] stream error:", error);
  };

  // ---- Step 1: Topic -----------------------------------------------------
  if (step === "topic") {
    const seed = (body.topicSeed ?? "").trim();
    if (!seed) {
      return NextResponse.json(
        { error: "A topic seed is required for the topic step" },
        { status: 400 },
      );
    }
    const prompt =
      `You are a short-form video strategist. The creator wants to make a ` +
      `video about this idea:\n"""${seed.slice(0, 2000)}"""\n\n` +
      `Reference posts that are performing well in this niche:\n${refBlock}\n\n` +
      `Refine the idea into a sharp, specific video topic. Return STRICT JSON ` +
      `with keys: title (punchy working title), angle (one-sentence framing), ` +
      `audience (who it is for), talkingPoints (3-6 concrete points to cover).`;

    const result = streamObject({
      model: openai(SCRIPT_MODEL),
      schema: TopicSchemaBrand,
      prompt,
      onError,
    });
    return result.toTextStreamResponse();
  }

  // ---- Step 2: Research --------------------------------------------------
  if (step === "research") {
    const topic = body.topic;
    const prompt =
      `You are researching a short-form video.\n` +
      `TOPIC: ${topic?.title ?? "(untitled)"}\n` +
      `ANGLE: ${topic?.angle ?? ""}\n` +
      `AUDIENCE: ${topic?.audience ?? ""}\n` +
      `TALKING POINTS: ${(topic?.talkingPoints ?? []).join("; ")}\n\n` +
      `Reference posts performing well in this niche:\n${refBlock}\n\n` +
      `Synthesise research notes. Return STRICT JSON with keys: ` +
      `executiveSummary (2-4 sentences), howToEngageViewers (tactics), ` +
      `surprisingFacts (non-obvious facts), contrastMoments (tension/contrast ` +
      `points to lean into). Each array should have 3-6 items.`;

    const result = streamObject({
      model: openai(SCRIPT_MODEL),
      schema: ResearchSchemaBrand,
      prompt,
      onError,
    });
    return result.toTextStreamResponse();
  }

  // ---- Step 3: Hook ------------------------------------------------------
  if (step === "hook") {
    const topic = body.topic;
    const research = body.research;
    const prompt =
      `You are writing scroll-stopping hooks for a short-form video.\n` +
      `TOPIC: ${topic?.title ?? "(untitled)"} — ${topic?.angle ?? ""}\n` +
      `AUDIENCE: ${topic?.audience ?? ""}\n` +
      `RESEARCH SUMMARY: ${research?.executiveSummary ?? ""}\n\n` +
      `Reference posts (study their hooks; the inspiredBy field must be the ` +
      `creator username — no leading @ — and inspiredByViews their view ` +
      `count):\n${refBlock}\n\n` +
      `Generate 6 distinct hook options. Return STRICT JSON with key "hooks", ` +
      `an array of objects { text, inspiredBy, inspiredByViews }. Vary the ` +
      `hook styles (question, bold claim, story tease, contrarian, etc.).`;

    const result = streamObject({
      model: openai(SCRIPT_MODEL),
      schema: HookSchemaBrand,
      prompt,
      onError,
    });
    return result.toTextStreamResponse();
  }

  // ---- Step 4: Script body (text stream) --------------------------------
  if (step === "script") {
    const topic = body.topic;
    const research = body.research;
    const selectedHook = (body.selectedHook ?? "").trim();
    const refine = (body.refineInstruction ?? "").trim();

    let prompt: string;
    if (refine && body.currentBody) {
      // Iterative refinement rewrite.
      prompt =
        `You are revising a short-form video script. Here is the current ` +
        `script:\n"""${body.currentBody.slice(0, 8000)}"""\n\n` +
        `Apply this change request:\n"""${refine.slice(0, 1000)}"""\n\n` +
        `Return ONLY the full revised script text — no preamble, no markdown ` +
        `headers, no commentary. Keep the spoken, first-person voice.`;
    } else {
      prompt =
        `Write a complete short-form video script (spoken, first-person, ` +
        `conversational, ~150-250 words).\n\n` +
        `HOOK (open with this line): ${selectedHook || "(write your own)"}\n` +
        `TOPIC: ${topic?.title ?? "(untitled)"} — ${topic?.angle ?? ""}\n` +
        `AUDIENCE: ${topic?.audience ?? ""}\n` +
        `TALKING POINTS: ${(topic?.talkingPoints ?? []).join("; ")}\n` +
        `RESEARCH:\n${research?.executiveSummary ?? ""}\n` +
        `Engagement tactics: ${(research?.howToEngageViewers ?? []).join("; ")}\n` +
        `Surprising facts: ${(research?.surprisingFacts ?? []).join("; ")}\n\n` +
        `Return ONLY the script text the creator will speak — no markdown ` +
        `headers, no stage directions in brackets, no commentary. End with a ` +
        `clear call-to-action.`;
    }

    const result = streamText({
      model: openai(SCRIPT_MODEL),
      prompt,
      onError,
    });
    return result.toTextStreamResponse();
  }

  return NextResponse.json({ error: "Unknown step" }, { status: 400 });
}
