# Workstream: tab-channels-ui

Status: **Complete**
Branch: `feat/channels-ui` (from `chore/main-cleanup`)

## What was built

A Sandcastles-style **Channels** page — a new, separate route alongside the
existing `/dashboard/creators` page (which was left untouched).

### New files
- `src/app/dashboard/channels/page.tsx` — three-column layout: channel
  directory (left) + "Your Watchlist" panel (right). Client component that
  fetches watchlist + suggestions, handles optimistic add/remove and
  "Remove all".
- `src/components/channels/ChannelDirectory.tsx` — search input with a
  Platform/Account `Tabs` toggle + a suggestions grid of avatar cards in a
  `ScrollArea`.
- `src/components/channels/WatchlistPanel.tsx` — "Your Watchlist" card with
  `x/100` quota counter and a "Remove all" button.
- `src/components/channels/ChannelCard.tsx` — avatar + follower count +
  add/remove toggle. Two variants: `grid` (suggestions) and `row` (watchlist).
- `src/app/api/creators/suggested/route.ts` — `GET` returns untracked
  creators (excludes the user's `tracked_creators`), with `platform` /
  `search` / `limit` query params.
- `src/components/ui/tabs.tsx`, `src/components/ui/scroll-area.tsx` — shadcn
  primitives (new-york style) added because they were missing.

### Dependencies added
- `@radix-ui/react-tabs`, `@radix-ui/react-scroll-area` (package.json +
  package-lock.json).

## Wiring
- Add/remove goes through the existing `POST`/`DELETE`
  `/api/creators/[id]/track` — no new tracking table; `tracked_creators` IS
  the watchlist.
- Watchlist is read from the existing `GET /api/creators` (tracked only).
- The `/100` quota is hard-coded as `WATCHLIST_QUOTA` in
  `WatchlistPanel.tsx` (product rule for now).

## Gates
- `npx tsc --noEmit` — passes (clean).
- `npm run build` — passes; `/dashboard/channels` (10.9 kB) and
  `/api/creators/suggested` both present in the route manifest.
- `npm run lint` is not configured — skipped per instructions.

## Notes / caveats
- **Migration 002 is NOT applied to a live DB.** Code is defensive: all
  fetches `.catch()` to empty arrays, the page renders empty states cleanly,
  and the suggested route returns `{ creators: [] }` rather than throwing if
  the `creators` table is empty/missing rows.
- The Platform/Account search toggle currently changes only the input
  placeholder; both modes drive the same `search` param against
  `username`/`display_name`. Server-side `platform` filtering is supported by
  the suggested route but not yet wired to a UI control — left as a follow-up
  if a platform picker is desired.
- `app-sidebar.tsx` was NOT edited (Phase 0 already added the Channels nav
  entry). The existing `/dashboard/creators` page was NOT modified.
