# Workstream: tab-scripts-wizard

Status: **complete**
Branch: `feat/scripts-wizard` (forked from `feat/video-detail`)

## Summary

A step-by-step AI script generator for the Oraion content-creator app.
4-step wizard: **Topic -> Research -> Hook -> Script**, plus a saved-script
list and a saved-script doc with iterative chat refinement.

## Commits

- `301faff` feat(scripts): wizard types, CRUD + AI routes, ui primitives
- `42cb615` feat(scripts): 4-step wizard UI, pages, reference picker + chat refine

## Gates

- `npx tsc --noEmit` — passes (clean)
- `npm run build` — passes; all routes compile
- `npm run lint` — not configured in this repo (skipped per brief)

## Files added

### Types
- `src/types/script-wizard.ts` — Topic/Research/Hook concrete shapes + zod
  schemas with the TS2589 `Schema<T>` brand cast.

### API routes
- `src/app/api/scripts/route.ts` — GET list / POST create.
- `src/app/api/scripts/[id]/route.ts` — GET / PATCH.
- `src/app/api/generate-script/route.ts` — core AI route. `streamObject`
  for Topic/Research/Hook, `streamText` for the Script body + refinement.

### Pages
- `src/app/dashboard/scripts/page.tsx` — saved-script list.
- `src/app/dashboard/scripts/new/page.tsx` — the wizard; reads
  `?reference=<postId>` from the video-detail ActionStack deep-link.
- `src/app/dashboard/scripts/[id]/page.tsx` — saved-script doc + chat.

### Components (`src/components/scripts/`)
- `ScriptWizard.tsx` — 4-step state machine.
- `steps/TopicStep.tsx`, `steps/ResearchStep.tsx`, `steps/HookStep.tsx`,
  `steps/ScriptStep.tsx`.
- `ReferencePicker.tsx` — multi-select over vault posts (reuses
  `VideoCard`), gated on posts with a text analysis.
- `HookCard.tsx` — generated hook option ("Inspired by @creator - N views").
- `ScriptChatRefine.tsx` — chat input for iterative rewrites.
- `SavedScriptView.tsx` — saved-script doc + streamed refinement + PATCH.
- `streamParse.ts` — tolerant partial-JSON parser for streamed objects.

### UI primitives
- `src/components/ui/textarea.tsx`
- `src/components/ui/progress.tsx` — dependency-free (Radix progress is
  not installed).

## Notes / gotchas

- Migration 002 (`scripts` table) is not applied to a live DB. All scripts
  list/CRUD paths fail soft and degrade to empty / not-found states.
- AI SDK v5 + nested zod schemas trip TS2589 — handled via the
  `as unknown as Schema<T>` cast (mirrors `analyze/route.ts`).
- `src/components/app-sidebar.tsx` already links "Scripts" -> `/dashboard/scripts`
  (Phase 0); not edited.
- The video-detail `ActionStack` already deep-links to
  `/dashboard/scripts/new?reference=<postId>`; the wizard consumes it.
