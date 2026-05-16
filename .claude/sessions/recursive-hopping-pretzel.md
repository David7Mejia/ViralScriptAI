# Content Analysis Engine v2 — Session: recursive-hopping-pretzel

## Session Summary

Evolved the TikTok video analysis MVP into a full content analysis engine with multi-platform support, creator tracking, collections, and a Chrome extension API layer.

---

## What Was Built

### Phase 1: Data Foundation (COMPLETE)

| File | Purpose |
|------|---------|
| `supabase/migrations/001_create_tables.sql` | 8 tables: users, creators, posts, analyses, collections, collection_posts, tracked_creators, api_keys. Includes indexes and RLS policies. |
| `src/lib/supabase.ts` | Centralized Supabase server-side client (replaces inline `createClient` calls) |
| `src/lib/api-auth.ts` | `requireSession()` — Auth0 session + auto user upsert. `requireApiKey()` — API key auth for Chrome extension. |
| `src/lib/normalize-post.ts` | `normalizeTikTokData()` maps Apify raw data → unified creator/post/media models. Instagram stub ready for Phase 3. |
| `src/lib/upload-media.ts` | `uploadPostMedia()` — parallel download+upload of video, thumbnail, audio, avatar to Supabase Storage. |
| `src/app/api/scrape/tiktok/route.ts` | **Replaces** `/api/get-video`. Scrapes via Apify, normalizes, upserts creator+post, uploads media, auto-tracks creator. |
| `src/app/api/user/sync/route.ts` | Syncs Auth0 user to users table (leverages `requireSession` upsert). |
| `src/app/api/transcript/route.ts` | **Updated** — now persists transcript to analyses table when `postId`+`userId` provided. |
| `src/app/api/analyze/route.ts` | **Updated** — `onFinish` callback persists completed analysis (sentiment, structure, topics, keywords) to analyses table. |

### Phase 2: Web App Core Screens (COMPLETE)

**Sidebar** (`src/components/app-sidebar.tsx`):
- Research → Analyze Post, Discover
- Creators → All Creators, Competitors
- Collections
- AI Chat
- Settings → General, API Keys

**Pages:**

| Page | File | Description |
|------|------|-------------|
| Dashboard Home | `src/app/dashboard/page.tsx` | Overview with stats cards (tracked creators, collections count) |
| Creators Grid | `src/app/dashboard/creators/page.tsx` | All tracked creators with search, follower/like/video counts |
| Creator Profile | `src/app/dashboard/creators/[id]/page.tsx` | Avatar, stats, bio + posts grid sorted by engagement. Filters: sort (views/likes/comments/shares/date), min likes, min views. Pagination. Track/untrack button. |
| Post Detail | `src/app/dashboard/creators/[id]/posts/[postId]/page.tsx` | 4 tabs: Overview (video player + metrics), Transcript (copy, word count), Analysis (hook/problem/story/payoff/CTA + topics/keywords), Visual (placeholder for Gemini) |
| Collections | `src/app/dashboard/collections/page.tsx` | Collections grid with create new. Shows post count per collection. |
| Collection Detail | `src/app/dashboard/collections/[id]/page.tsx` | Posts in collection with remove action |
| Discover | `src/app/dashboard/discover/page.tsx` | Browse all posts across tracked creators. Sort, filter by platform, search captions. |
| Research | `src/app/dashboard/research/page.tsx` | Existing DashboardComponent (paste URL → analyze flow) |
| Settings | `src/app/dashboard/settings/page.tsx` | General tab + API Keys tab (generate, copy, delete keys for extension) |

**CRUD API Routes:**

| Route | Methods | Purpose |
|-------|---------|---------|
| `/api/creators` | GET | List tracked creators with platform/search/label filters |
| `/api/creators/[id]` | GET | Creator detail + paginated posts with sorting/filtering |
| `/api/creators/[id]/track` | POST, DELETE | Track or untrack a creator |
| `/api/posts` | GET | List posts with sorting, filtering (platform, type, likes, views, date, search) |
| `/api/posts/[id]` | GET | Post detail with analyses and collection membership |
| `/api/collections` | GET, POST | List or create collections |
| `/api/collections/[id]` | GET, PATCH, DELETE | Collection CRUD with paginated posts |
| `/api/collections/[id]/posts` | POST, DELETE | Add or remove posts from collection |
| `/api/user/api-keys` | GET, POST, DELETE | Manage API keys for extension auth |

### Phase 5: Extension API Layer (COMPLETE)

Auth: `Authorization: Bearer cc_xxxxxxxxxxxxxxxxxxxx`

| Route | Method | Purpose |
|-------|--------|---------|
| `/api/ext/posts` | POST | Submit up to 10 URLs for scraping (+ optional auto-analyze, auto-add to collection) |
| `/api/ext/posts/[id]/analysis` | GET | Get analysis results for a post |
| `/api/ext/creators/[platform]/[username]` | GET | Get creator profile + posts sorted by engagement |
| `/api/ext/collections` | GET, POST | List or create collections |
| `/api/ext/collections/[id]/posts` | POST | Save post to collection |

---

## What Was NOT Changed

- `src/app/api/get-video/route.ts` — Old route left in place for backward compat. New code uses `/api/scrape/tiktok`.
- `src/app/api/upload/route.ts` — Old route left in place. Logic extracted to `src/lib/upload-media.ts`.
- `src/app/api/copilotkit/route.ts` — Untouched.
- `src/components/DashboardComponent/index.tsx` — Untouched (still uses old API paths internally).
- `agent/` directory — Untouched.

---

## Pre-existing Issues (Not Introduced by This Session)

1. **Zod version incompatibility** — `AnalysisSchema` in `src/types/analysis.ts` causes TS errors when used with `streamObject`/`useObject` from the AI SDK. The Zod version installed may not be compatible with the AI SDK's expected Zod version. Affects `src/app/api/analyze/route.ts` and `src/components/DashboardComponent/index.tsx`.
2. **Missing import** — `src/app/page.tsx:14` references `redirect` without importing it from `next/navigation`.

---

## Remaining Phases (Next Steps)

### Phase 3: Instagram Support
- [ ] Research and select Apify Instagram actor (e.g., `apify/instagram-scraper` or `apify/instagram-post-scraper`)
- [ ] Create `src/app/api/scrape/instagram/route.ts` — same pattern as TikTok, different Apify actor
- [ ] Create `src/types/instagram.ts` with IG-specific raw data types
- [ ] Implement `normalizeInstagramData()` in `src/lib/normalize-post.ts` (stub already exists)
- [ ] Update UI to show platform badges (TikTok vs IG icons) on post cards
- [ ] Support IG post types: Reel, Carousel, Image
- [ ] Test with real IG URLs

### Phase 4: Gemini Visual Analysis
- [ ] Create `src/app/api/posts/[id]/analyze/visual/route.ts`
- [ ] Use `@google/genai` (already in deps) — Gemini 1.5 Pro processes video natively, no ffmpeg needed
- [ ] Upload video from Supabase Storage to Google File API, then reference in prompt
- [ ] Design visual analysis prompt: scene-by-scene, text overlays, visual hooks, b-roll vs talking head, editing techniques
- [ ] Create Zod schema for visual analysis structured output
- [ ] Build Visual Analysis tab content in post detail page (`src/app/dashboard/creators/[id]/posts/[postId]/page.tsx`, "visual" tab)
- [ ] UI: scene timeline component, text overlay cards, visual hook highlights

### Phase 6: Advanced Features
- [ ] Competitor comparison dashboard — compare engagement metrics across tracked creators
- [ ] Profile-level bulk scraping — scrape all recent posts from a creator's profile
- [ ] Engagement trend charts (install Recharts)
- [ ] Bulk analysis queuing — queue multiple posts for analysis
- [ ] Export (CSV/JSON) for analyses and collections
- [ ] Enhanced CopilotKit agent — give LangGraph agent DB access for natural language queries

### DashboardComponent Refactor (Should Do Before Phase 3)
- [ ] Update `DashboardComponent` to use new `/api/scrape/tiktok` route instead of `/api/get-video`
- [ ] Pass `postId` and `userId` to transcript and analyze API calls for persistence
- [ ] Add "Save to Collection" button after analysis completes
- [ ] Add "View in Creator Profile" link after analysis

---

## Database Migration

The migration SQL at `supabase/migrations/001_create_tables.sql` needs to be run against the Supabase database. This can be done via:

```bash
# Option 1: Supabase CLI
supabase db push

# Option 2: Copy SQL into Supabase Dashboard → SQL Editor → Run

# Option 3: If using supabase CLI with migrations
supabase migration up
```

**Important**: The old `videos` table still exists. Data migration from `videos` to the new `creators`/`posts` tables should be done after running the migration.

---

## Key Architecture Decisions

1. **Unified post model** — Both TikTok and Instagram posts normalize into the same `posts` table via `normalize-post.ts`
2. **Extension auth via API keys** — Not OAuth. User generates key in Settings, pastes into extension options. Simpler UX.
3. **Auto user upsert** — `requireSession()` always upserts the Auth0 user, so there's no separate "register" step
4. **Auto creator tracking** — When a user scrapes a post, the creator is automatically tracked for them
5. **Gemini native video** — Will use Gemini 1.5 Pro's native video understanding (upload via File API), no frame extraction needed
6. **Streaming for text, non-streaming for visual** — Text analysis uses `streamObject` for real-time feedback. Visual analysis (slower) will be non-streaming with progress indicator.

---

## File Tree (New/Modified Files Only)

```
content-creator/
├── supabase/
│   └── migrations/
│       └── 001_create_tables.sql          ← NEW: all 8 tables
├── src/
│   ├── lib/
│   │   ├── supabase.ts                    ← NEW: centralized client
│   │   ├── api-auth.ts                    ← NEW: session + API key auth
│   │   ├── normalize-post.ts             ← NEW: TikTok normalizer
│   │   └── upload-media.ts               ← NEW: parallel media upload
│   ├── app/
│   │   ├── dashboard/
│   │   │   ├── page.tsx                   ← MODIFIED: overview with stats
│   │   │   ├── research/
│   │   │   │   └── page.tsx               ← NEW: wraps DashboardComponent
│   │   │   ├── creators/
│   │   │   │   ├── page.tsx               ← NEW: creators grid
│   │   │   │   └── [id]/
│   │   │   │       ├── page.tsx           ← NEW: creator profile
│   │   │   │       └── posts/
│   │   │   │           └── [postId]/
│   │   │   │               └── page.tsx   ← NEW: post detail (4 tabs)
│   │   │   ├── collections/
│   │   │   │   ├── page.tsx               ← NEW: collections grid
│   │   │   │   └── [id]/
│   │   │   │       └── page.tsx           ← NEW: collection detail
│   │   │   ├── discover/
│   │   │   │   └── page.tsx               ← NEW: browse all posts
│   │   │   └── settings/
│   │   │       └── page.tsx               ← NEW: API key management
│   │   └── api/
│   │       ├── scrape/tiktok/route.ts     ← NEW: replaces get-video
│   │       ├── user/
│   │       │   ├── sync/route.ts          ← NEW
│   │       │   └── api-keys/route.ts      ← NEW
│   │       ├── creators/
│   │       │   ├── route.ts               ← NEW
│   │       │   └── [id]/
│   │       │       ├── route.ts           ← NEW
│   │       │       └── track/route.ts     ← NEW
│   │       ├── posts/
│   │       │   ├── route.ts               ← NEW
│   │       │   └── [id]/route.ts          ← NEW
│   │       ├── collections/
│   │       │   ├── route.ts               ← NEW
│   │       │   └── [id]/
│   │       │       ├── route.ts           ← NEW
│   │       │       └── posts/route.ts     ← NEW
│   │       ├── ext/
│   │       │   ├── posts/
│   │       │   │   ├── route.ts           ← NEW
│   │       │   │   └── [id]/analysis/route.ts ← NEW
│   │       │   ├── creators/
│   │       │   │   └── [platform]/[username]/route.ts ← NEW
│   │       │   └── collections/
│   │       │       ├── route.ts           ← NEW
│   │       │       └── [id]/posts/route.ts ← NEW
│   │       ├── transcript/route.ts        ← MODIFIED: persists to DB
│   │       └── analyze/route.ts           ← MODIFIED: persists to DB
│   └── components/
│       └── app-sidebar.tsx                ← MODIFIED: new navigation
```
