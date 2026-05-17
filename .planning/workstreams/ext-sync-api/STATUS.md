# Workstream: ext-sync (platform API)

Status: **COMPLETE**
Branch: `feat/ext-sync-api` (from `chore/main-cleanup`)
Worktree: `/home/d7m/projects/chrome_extensions/o1/.worktrees/cc-ext-sync-api`

## What was built

Chrome-extension sync API — routes under `/api/ext/sync/*`, all behind
`requireApiKey()`, all writing the live Supabase schema (single data plane).

| File | Endpoints |
|------|-----------|
| `src/lib/ext-sync.ts` | Shared payload types + mapping helpers (`upsertCreator`, `buildPostRow`, `postRowToSavedAd`, `resolveCollectionUuid`, `resolvePostUuid`) |
| `src/app/api/ext/sync/posts/route.ts` | `POST` upsert one SavedAd, `GET` list+count synced posts |
| `src/app/api/ext/sync/posts/[id]/route.ts` | `DELETE` by `external_id` |
| `src/app/api/ext/sync/collections/route.ts` | `POST` upsert, `GET` list |
| `src/app/api/ext/sync/collections/[id]/route.ts` | `DELETE` by extension collection id |
| `src/app/api/ext/sync/post-collections/route.ts` | `POST` add posts to collection, `DELETE` remove one |
| `src/app/api/ext/sync/thumbnails/[id]/route.ts` | `PUT` base64 upload, `GET` serve bytes |
| `scripts/seed-api-key.ts` | Mints a dev API key (not auto-run, not wired to npm) |
| `supabase/migrations/003_ext_sync.sql` | Relaxes `creators.platform` CHECK to allow `'meta'` (NOT applied) |

## Contract

Request bodies match the extension's `src/shared/api.ts` exactly:
- `POST posts` → `{ post: SavedAd }`
- `POST collections` → `{ collection: Collection }`
- `POST post-collections` → `{ postIds: string[], collectionId: string }`
- `DELETE post-collections` → query `?postId=&collectionId=`
- `PUT thumbnails` → `{ base64, contentType, sourceUrl }`
- `GET posts` → `{ posts: SavedAd[], count }`
- `GET collections` → `{ collections: Collection[] }`

NOTE: the extension's current `api.ts` calls bare paths (`/api/posts`,
`/api/collections`, `/api/post-collections`, `/api/thumbnails`). The brief
mandated `/api/ext/sync/*` paths — built there. The extension workstream must
update its `request()` paths to the `/api/ext/sync/*` prefix. Body shapes are
already correct.

## Field mapping (SavedAd → posts)

`id→external_id` (conflict key), `adText→ad_text`, `mediaUrl/videoUrl→video_storage_url`,
`thumbnailUrl→thumbnail_storage_url`, `landingPageUrl→landing_page_url`,
`landingPageDomain→landing_page_domain`, `tags→tags`,
`likesCount/commentsCount/sharesCount→*_count`, `videoPlays→views_count`,
`contentAnalysis→content_analysis`, `funnelData→funnel_data`, `funnelScan→funnel_scan`,
`caption→caption`, `videoDuration→duration_seconds`, full object → `raw_data`.
`post_type` derived from mediaType/isVideo/isSidecar; `platform_post_id` from
postCode/libraryId/id.

## Gates

- `npx tsc --noEmit` — PASS
- `npm run build` — PASS (all 6 sync route groups compiled)
- `npm run lint` — not configured in this repo (skipped per brief)

## Risks / notes

1. **`creators.platform` CHECK** — migration 001 only allows
   `('tiktok','instagram')`; migration 002 relaxed `posts` but NOT `creators`.
   Meta-ad creator upserts would fail the old constraint. `003_ext_sync.sql`
   fixes this but was NOT applied (per brief — no DB changes). **Apply 003
   before syncing Meta ads.**
2. **`GET /api/ext/sync/posts` scoping** — the single-data-plane `posts` table
   has no per-post `user_id` column, so the list returns ALL extension-synced
   posts (those with `external_id` set), capped at 500, not just the calling
   user's. Fine for the "test connection" use case; revisit if multi-tenant.
3. **Collection id mapping** — the extension's string `Collection.id` has no
   home in the schema (no `external_id` on `collections`), so it is stored in
   `collections.icon` with an `ext-collection:` prefix. `icon` is otherwise
   unused by the sync flow.
4. **`tsx` not a dependency** — `npm run seed:key` was NOT added (brief said
   only add it if `tsx` already present). Run the seed script with
   `npx --yes tsx scripts/seed-api-key.ts`.
5. **Thumbnail storage** — reuses the existing `videos` Supabase Storage
   bucket under `ext-thumbnails/<postId>/thumb`. The bucket must exist.
