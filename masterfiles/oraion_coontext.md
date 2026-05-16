# Oraion Mobile — Project Context

## What Oraion Is

Oraion is a **content intelligence platform** — think "Sandcastles.ai for ad spies + content creators." Users save Instagram posts, TikTok content, and Meta ads across all platforms and get AI-powered analysis (hooks, transcripts, CTAs, funnel analysis) to reverse-engineer what works.

**Brand slogan:** "Save anything. Analyze everything. Recreate what works."

**Market:** LATAM-first (Colombia, Mexico, Argentina), info product creators, ad buyers, copywriters, short-form content creators.

## Product Architecture

Three clients, one source of truth:

```
┌─────────────────────────────────────────────────┐
│  Supabase (PostgreSQL + Storage + Auth)         │ ← source of truth
│  - Users, posts, collections, creators, tags    │
│  - Media blobs in Supabase Storage              │
│  - pgvector for content knowledge graph         │
└─────────────────────────────────────────────────┘
         ▲                ▲                ▲
         │ sync           │ sync           │ sync
   ┌─────┴───────┐  ┌─────┴───────┐  ┌─────┴───────┐
   │ Chrome ext  │  │ Web SaaS    │  │ Mobile app  │ ← THIS PROJECT
   │ IndexedDB   │  │ IndexedDB   │  │ SQLite/WMDB │
   │ (built)     │  │ (TBD)       │  │ (building)  │
   └─────────────┘  └─────────────┘  └─────────────┘
```

**Sibling project:** `/home/d7m/projects/chrome_extensions/oraion.one` — the Chrome extension (already built). See its `docs/superpowers/specs/` and `src/sidepanel/` for patterns to follow.

## What This Mobile App Does

The mobile version of Oraion: a content second brain users carry in their pocket.

**Core features to build:**
1. **Save-from-share** — intercept iOS/Android share sheet from Instagram, TikTok, Facebook → save post to collection
2. **Library view** — platform tiles (All/Meta/Instagram/TikTok), recently saved, collections, creators
3. **Post detail** — video playback, analysis chips (Hook, Transcript, CTA, Funnel), actions
4. **Collections** — custom groupings with color gradients + names
5. **Creators** — auto-grouped by platform username, drill-down list
6. **Search + filter + sort** — across all posts, creators, collections
7. **Offline-first** — local SQLite cache, syncs to Supabase when online
8. **Native video player** — embedded playback of saved videos

**Not doing (yet):**
- Video scraping (mobile can't intercept CDN like the extension) — instead, share sheet → API fetch
- Full AI analysis UI (that's the SaaS platform's deep work) — mobile shows analysis summaries only

## Design Direction

True black (#000) background with **bold pops of color** — platform gradients (Meta blue, IG pink-purple, TikTok red), glowing creator avatars, gradient collection tiles. Lucide icons. Inspired by neo-brutalism + glass-morphism.

**Inspiration:** See `context/images/sidepanel/` for reference screenshots — brutalism.png, color_tile_shape.png, creator_tiles.png, bubbes.png, main_menu.png all show the visual direction. True black + colorful tiles, not flat gray corporate dark mode.

## Tech Stack (TBD — confirm with user)

Likely candidates:
- **React Native** (Expo) — matches the React patterns in the Chrome extension
- **WatermelonDB** or **SQLite (op-sqlite)** — local database, mobile equivalent of IndexedDB
- **Supabase client** — sync to backend
- **Lucide React Native** — icons (same set as extension)
- **React Navigation** — page stack
- **react-native-video** — video playback

**Competitors to study:**
- **Blueprint** — mobile content-saving app. Study their share-sheet flow, library UI, collection organization. Goal: match their polish, improve with better analysis (hooks, transcripts, funnel data) and broader platform support.
- **Sandcastles.ai** — web-first content intelligence (see sidebar mockups in `context/images/sandcastles/`). Their library view, channel/creator organization, and analysis tab structure are the north star for desktop UX.
- **AdLibNote** / **unFunnelizer** — Chrome extension competitors for Meta ads. Already analyzed in sibling project.

Blueprint is the mobile UX benchmark. When building screens, compare to Blueprint's approach to: save-from-share friction, offline playback, collection/tag UX, and platform-specific parsing quirks.

## Data Model (Postgres-compatible, matches extension)

```typescript
interface SavedAd {
  id: string            // uuid, format: ${platform}_${platformId}
  platform: 'meta' | 'instagram' | 'tiktok'
  sourceUrl: string
  advertiserName: string
  adText: string
  headline?: string
  mediaType: 'image' | 'video' | 'carousel'
  mediaUrl: string      // local file path on mobile
  thumbnailUrl: string  // local file path on mobile
  creativeCount?: number
  startDate?: string
  landingPageUrl?: string
  landingPageDomain?: string
  // Instagram-specific
  ownerUsername?: string
  ownerFullName?: string
  ownerProfilePic?: string
  caption?: string
  // Organization
  collectionIds: string[]
  tags: string[]
  // Analysis
  contentAnalysis?: ContentAnalysis | null
  funnelData?: FunnelData | null
  savedAt: number
}

interface Collection {
  id: string
  name: string
  type: 'manual'
  color: 'orange' | 'teal' | 'purple' | 'sunset' | 'ocean' | 'lime'
  emoji?: string
  createdAt: number
}
```

See `context/types.ts` for the full type reference from the extension.

## Design Tokens

See `context/tokens.css` for the extension's token system. Same palette should apply to mobile (translated to React Native StyleSheet or NativeWind/Tailwind).

Key tokens:
- `--sp-bg-base: #000000` (true black)
- `--sp-brand: #3C7CFC` (Oraion blue)
- Platform colors: Meta `#1877F2`, IG `#DD2A7B`, TikTok `#FE2C55`
- Collection gradient presets: orange, teal, purple, sunset, ocean, lime

## Reference Code from Extension

- `context/types.ts` — shared TypeScript types (copy to mobile with minor tweaks for blob → file URIs)
- `context/db.ts` — IndexedDB wrapper (reference for SQLite schema design)
- `context/tokens.css` — design tokens (port to RN StyleSheet)

## Specs + Plans from Extension

See `docs/superpowers/specs/` and `docs/superpowers/plans/` — the extension's spec for sidepanel overhaul directly informs the mobile Library view, Post Detail page, and navigation structure.

## User Profile

d7m (david7mejia@gmail.com) — builds info-product tools, LATAM-first, uses GSD methodology + custom skills. Prefers:
- TDD with Vitest (extension) / Jest (mobile)
- Superpowers brainstorming → spec → plan → subagent-driven execution
- Lucide icons (no emojis in UI)
- Dark themes with bold pops of color (brutalism-inspired)
- IndexedDB/SQLite over heavier ORMs
- Sonnet for most tasks, escalate to capable models for architecture

## Next Steps

1. Decide on tech stack (React Native + Expo recommended)
2. Point to the "blueprint" template location if copying code from there
3. Brainstorm → spec → plan (use superpowers skill chain)
4. Start with: project scaffold, local DB, Home screen, Post detail, share-sheet integration
