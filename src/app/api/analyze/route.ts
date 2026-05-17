import { NextRequest, NextResponse } from "next/server";
import { streamObject } from "ai";
import type { Schema } from "ai";
import { openai } from "@ai-sdk/openai";
import { AnalysisSchema } from "@/types/analysis";
import type { AnalysisResult } from "@/types/analysis";
import { supabase } from "@/lib/supabase";

const ANALYZE_MODEL = process.env.ANALYZE_MODEL || "gpt-4o-mini";

export async function POST(req: NextRequest) {
  const { transcript, postId, userId } = await req.json();

  if (typeof transcript !== "string" || transcript.trim().length === 0) {
    return NextResponse.json({ error: "Transcript is required for analysis" }, { status: 400 });
  }

  const prompt =
    `Analyze this short social video TRANSCRIPT.\n` +
    `Return STRICT JSON with keys: sentiment, structure {hook,problem,story,payoff,cta}, topics[3-7], keywords[5-12], summary.\n\n` +
    `TRANSCRIPT:\n"""${transcript.slice(0, 8000)}"""`;

  // The nested AnalysisSchema generic makes `streamObject`'s schema inference
  // hit TypeScript's "instantiation excessively deep" ceiling (TS2589).
  // Viewing the schema through the SDK's shallow `Schema<AnalysisResult>`
  // brand keeps `RESULT` inference flat; at runtime the SDK still detects and
  // validates it as the zod schema it actually is.
  const analysisSchema = AnalysisSchema as unknown as Schema<AnalysisResult>;
  const result = streamObject({
    model: openai(ANALYZE_MODEL),
    schema: analysisSchema,
    prompt,
    onError: ({ error }) => {
      console.error("[streamObject] error:", error);
    },
    onFinish: async ({ object, error, usage }) => {
      if (error) {
        console.warn("[streamObject] finish with schema error:", error);
        return;
      }

      // Persist completed analysis
      if (postId && userId && object) {
        try {
          await supabase.from("analyses").upsert(
            {
              post_id: postId,
              user_id: userId,
              analysis_type: "text",
              transcript,
              sentiment: object.sentiment,
              hook: object.structure?.hook,
              problem: object.structure?.problem,
              story: object.structure?.story,
              payoff: object.structure?.payoff,
              cta: object.structure?.cta,
              topics: object.topics,
              keywords: object.keywords,
              summary: object.summary,
              model_used: ANALYZE_MODEL,
              tokens_used: usage?.totalTokens ?? null,
            },
            { onConflict: "post_id,user_id,analysis_type" }
          );
        } catch (dbError) {
          console.error("[analyze] Failed to persist analysis:", dbError);
        }
      }
    },
  });

  return result.toTextStreamResponse();
}
