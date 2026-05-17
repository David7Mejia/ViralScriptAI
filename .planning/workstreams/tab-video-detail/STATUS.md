# Workstream: tab-video-detail

**Branch:** `feat/video-detail` (forked from `feat/videos-feed`)
**Status:** Complete — typecheck + production build pass.

## What was built

Enhanced video-detail page with a proper detail layout (left = player +
caption + metrics + outlier gauge + action sidebar; right = analysis tab
strip), plus a videos-feed alias route.

### Commits
- `0f75e90` feat(api): return outlier_score + creator baseline snapshot from post detail
- `8ed216c` feat(video-detail): add detail-page components
- `fb26468` feat(video-detail): wire up creator-scoped and videos-feed alias routes

### Files

New:
- `src/components/video-detail/VideoDetail.tsx` — shared detail surface
- `src/components/video-detail/DetailTabs.tsx` — analysis tab strip
  (Transcript / Idea Analysis / Hook / Storytelling Format / Visual Layout)
- `src/components/video-detail/OutlierComparison.tsx` — "N× creator median" gauge
- `src/components/video-detail/ActionStack.tsx` — vertical action buttons
- `src/app/dashboard/videos/[postId]/page.tsx` — feed alias route

Modified:
- `src/app/dashboard/creators/[id]/posts/[postId]/page.tsx` — now renders the
  shared `VideoDetail` component
- `src/app/api/posts/[id]/route.ts` — JOINs `creator_baselines`, returns
  computed `outlier_score` / `outlier_tier` + a `baseline` snapshot

## Tab mapping (analysis data → tabs)
- **Transcript** → `analyses.transcript` (text analysis)
- **Idea Analysis** → `summary` + `sentiment` + `topics` + `keywords`
- **Hook** → `hook` + `problem`
- **Storytelling Format** → `story` + `payoff` + `cta`
- **Visual Layout** → `visual_summary` (visual analysis)

## Notes / gotchas
- Migration 002 (`creator_baselines`) is not applied to a live DB — the API
  retries without the JOIN and the outlier gauge degrades to "—".
- "Create script" action deep-links to `/dashboard/scripts/new?reference=<postId>`
  which 404s until workstream #9 lands. Intentional.
- `npm run lint` is not configured — gates were `npx tsc --noEmit` (pass) +
  `npm run build` (pass; both new routes compiled).
- Did NOT touch `app-sidebar.tsx`, `videos/page.tsx`, `api/posts/route.ts`,
  `lib/outlier.ts`, or the main `content-creator` checkout.
