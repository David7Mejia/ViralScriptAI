# Workstream: platform-stabilize (Phase 0 — blocking gate)

**Branch:** `chore/main-cleanup` (forked from `chore/pre-swarm-snapshot` @ `f2f91c0`)
**Worktree:** `/home/d7m/projects/chrome_extensions/o1/.worktrees/cc-main-cleanup`
**Status:** COMPLETE — baseline is green.

## Build / lint / typecheck status

| Check                | Result | Notes |
|----------------------|--------|-------|
| `npx tsc --noEmit`   | PASS (exit 0) | Clean. Delete `tsconfig.tsbuildinfo` if you ever get a stale incremental cache (see warning below). |
| `npm run build`      | PASS (exit 0) | All 26 routes compiled + prerendered. |
| `npm run lint`       | NOT CONFIGURED | See "Lint" section — not a regression, pre-existing. |

### IMPORTANT — incremental typecheck cache gotcha
`tsconfig.json` has `"incremental": true`. A **stale `tsconfig.tsbuildinfo`
masked real type errors** during this work — the first `tsc` run reported
clean, but the errors were real. If `tsc` ever disagrees with `next build`,
run `rm -f tsconfig.tsbuildinfo` first. `*.tsbuildinfo` is gitignored.

### Lint
`npm run lint` runs `next lint`, but **ESLint is not installed and there is
no eslint config** in the repo — `next lint` drops into an interactive
"configure ESLint" prompt and cannot complete non-interactively. This is the
pre-existing state of the snapshot, not a regression. Installing/configuring
ESLint was treated as out of scope (no new deps, no interactive setup).
**If the swarm needs lint enforcement, a separate task should add a flat
`eslint.config.mjs` + `eslint` + `eslint-config-next` devDeps.**

## Commits (oldest → newest), all on `chore/main-cleanup`

| SHA       | Summary |
|-----------|---------|
| `a755e85` | chore: remove orphan root `app/`, `lib/`, `db/` extension-API experiment |
| `2bd5334` | fix: remove empty `src/app/api/chat/route.ts` |
| `52afbb9` | fix: import `redirect` in `src/app/page.tsx` |
| `eba3659` | fix: resolve TS2589 deep-instantiation in AI SDK object streaming |
| `8988ee6` | fix: wrap `useSearchParams` pages in Suspense boundaries |
| `2f27545` | feat: add Videos, Channels, Scripts nav entries to sidebar |
| `3362d57` | feat: add shared M1 types, lib stubs, and swarm migration |

Every commit leaves `tsc --noEmit` green.

## What was done

### Step 2 — Stabilize
1. **Deleted orphan root dirs** `app/`, `lib/`, `db/`. Confirmed dead: the
   root `app/api/**` routes imported `@/lib/db`, `@/lib/cors`, `@/lib/postRow`,
   but `@/*` resolves to `src/*` (tsconfig paths) where those files do NOT
   exist — broken imports, build-blocking. The LIVE API is `src/app/api/**`
   (Supabase-backed). `db/schema.sql` is superseded by `supabase/migrations/`.
2. **Removed empty `src/app/api/chat/route.ts`** (0-byte file — rejected under
   `isolatedModules` as "not a module"; referenced nowhere).
3. **Added missing `redirect` import** in `src/app/page.tsx`.
4. **Fixed TS2589 deep-instantiation** in AI SDK `streamObject`/`useObject`
   — see migration note below for downstream agents.
5. **Wrapped `useSearchParams` pages in `<Suspense>`** — `settings/page.tsx`
   (build-blocking) and `creators/page.tsx` (latent, fixed proactively).

### Step 3 — Shared prep
- **Sidebar** (`src/components/app-sidebar.tsx`): added top-level nav entries
  Videos → `/dashboard/videos`, Channels → `/dashboard/channels`,
  Scripts → `/dashboard/scripts`. Existing entries untouched. Routes 404 until
  feature agents build them — expected.
- **Migration** `supabase/migrations/002_swarm_m1.sql` — WRITTEN, **NOT
  APPLIED** to any DB. Idempotent. Contents below.
- **Shared types** in `src/types/`: `post.ts`, `creator.ts`, `script.ts`.
- **Lib stubs** in `src/lib/`: `outlier.ts`, `format.ts`.

## Migration 002 — columns/tables added (NOT applied to any DB)

`posts` table:
- `platform` CHECK constraint dropped & recreated to allow
  `'meta' | 'instagram' | 'tiktok'` (was `tiktok`/`instagram` only).
  Dropped via `DROP CONSTRAINT IF EXISTS posts_platform_check` (Postgres'
  implicit name) then re-added explicitly named `posts_platform_check`.
- New nullable columns (`ADD COLUMN IF NOT EXISTS`): `external_id TEXT`,
  `ad_text TEXT`, `landing_page_url TEXT`, `landing_page_domain TEXT`,
  `tags TEXT[]`, `likes_count INT`, `comments_count INT`, `shares_count INT`,
  `content_analysis JSONB`, `funnel_data JSONB`, `funnel_scan JSONB`,
  `outlier_score NUMERIC`, `engagement_rate NUMERIC`, `niche TEXT`,
  `format TEXT`.
  NOTE: `likes_count`, `comments_count`, `shares_count` already exist in
  `001` as `INTEGER DEFAULT 0`. `ADD COLUMN IF NOT EXISTS` is a no-op for
  those — kept in the file per the M1 spec; harmless.
- Partial UNIQUE index `idx_posts_external_id` on `external_id`
  `WHERE external_id IS NOT NULL`.

New tables (all `CREATE TABLE IF NOT EXISTS`, RLS enabled):
- `creator_baselines` — `creator_id` FK→creators, `platform`,
  `median_views BIGINT`, `median_engagement_rate NUMERIC`, `sample_size INT`,
  `computed_at`. `UNIQUE(creator_id, platform)`. RLS policy is read-all
  (`USING (true)`) — it is derived/shared reference data.
- `saved_filters` — `id`, `user_id` FK→users, `name`, `filter_json JSONB`,
  `created_at`. RLS: owner-only.
- `scripts` — `id`, `user_id` FK→users, `title`, `status`, `topic_json`,
  `research_json`, `hooks_json` (all JSONB), `body TEXT`,
  `reference_post_ids UUID[]`, `created_at`, `updated_at`. RLS: owner-only.

## Notes for downstream feature agents

- **Fork from `chore/main-cleanup`** (this branch). Do NOT use `main` (old
  husk) or `chore/pre-swarm-snapshot` directly.
- **Migration is NOT applied.** Whoever owns DB provisioning must apply
  `002_swarm_m1.sql`. Until then, the new columns/tables do not exist in any
  live DB — code that reads them will fail at runtime.
- **Shared types are NOT wired into existing pages.** Dashboard pages still
  declare inline `type Post` / `type Creator`. The canonical types live in
  `src/types/{post,creator,script}.ts` — import them in NEW code; migrating
  existing call sites is left to feature agents (do it incrementally, one
  page per commit, to avoid collisions).
- `src/lib/format.ts` `formatCount()` consolidates the `formatCount` impls
  duplicated across `dashboard/{discover,collections/[id],creators,
  creators/[id],creators/[id]/posts/[postId]}` pages. Call sites were
  intentionally NOT changed. `formatCount` accepts `number | null | undefined`.
- `src/lib/outlier.ts` `computeOutlierScore(postViews, baselineMedianViews)`
  is a working stub: `postViews / Math.max(baselineMedianViews, 1)`.
  `OutlierScore` (the richer `{score, tier, baselineMedianViews}` shape) is
  defined in `src/types/post.ts` and re-exported from `outlier.ts`.
- **AI SDK type fragility:** the Vercel AI SDK v5 + the nested `AnalysisSchema`
  zod schema trips TS2589 ("instantiation excessively deep"). The fix views
  the schema through the SDK's shallow `Schema<AnalysisResult>` brand at the
  `streamObject`/`useObject` call sites (`src/app/api/analyze/route.ts`,
  `src/components/DashboardComponent/index.tsx`) and annotates
  `AnalysisSchema` in `src/types/analysis.ts` as
  `z.ZodType<AnalysisResult, ZodTypeDef, unknown>`. If you add new
  `streamObject`/`generateObject`/`useObject` calls with deep zod schemas,
  expect the same TS2589 and apply the same `Schema<T>` cast pattern.
- `next.config.mjs` does NOT set `eslint.ignoreDuringBuilds` — the build's
  type-check pass is the real type gate (stricter than the masked `tsc`).
- `src/app/page.tsx` still imports `DashboardContainer` and `Head` unused —
  left as-is (lint-only, pre-existing, harmless; ESLint not running anyway).

## Push status
See final report — push to `origin` attempted; result recorded there.
