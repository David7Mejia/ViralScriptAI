import React from "react";
import { z } from "zod";

export interface AnalysisResult {
  sentiment: "positive" | "neutral" | "negative"; // Sentiment is a string with specific values
  structure: {
    hook: string;
    problem: string;
    story: string;
    payoff: string;
    cta: string;
  };
  topics: string[]; // Array of strings for topics
  keywords: string[]; // Array of strings for keywords
  summary: string; // Summary is a string
}

export type AnalysisItem = {
  key: keyof AnalysisResult;
  title: string;
  icon: React.ElementType;
  color: string;
};

export type MetricItem = {
  icon: React.ElementType;
  color: string;
  metric: number;
  label: string;
};

export type ColorMetric = {
  icon: React.ElementType;
  metric: number;
  label: string;
  color: string;
  text: string;
  metricColor: string;
};

// Annotated with a shallow `z.ZodType<AnalysisResult, ..., unknown>` so that
// consumers (Vercel AI SDK `streamObject` / `useObject`) infer `RESULT` from
// the annotation instead of deep-walking the nested ZodDefault/ZodObject
// generic chain — that walk hits TypeScript's "instantiation excessively
// deep" ceiling (TS2589). The runtime schema is unchanged; `unknown` for the
// input position keeps the per-field `.default()`s assignable.
export const AnalysisSchema: z.ZodType<AnalysisResult, z.ZodTypeDef, unknown> =
  z.object({
    sentiment: z.enum(["positive", "neutral", "negative"]),
    structure: z.object({
      hook: z.string().default(""),
      problem: z.string().default(""),
      story: z.string().default(""),
      payoff: z.string().default(""),
      cta: z.string().default(""),
    }),
    topics: z.array(z.string()).max(12).default([]),
    keywords: z.array(z.string()).max(24).default([]),
    summary: z.string().default(""),
  });
