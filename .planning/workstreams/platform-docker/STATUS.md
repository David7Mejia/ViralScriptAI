# Workstream: platform-docker (Milestone 1)

**Branch:** `feat/docker-setup` (forked from `chore/main-cleanup` @ `613098f`)
**Worktree:** `/home/d7m/projects/chrome_extensions/o1/.worktrees/cc-docker`
**Status:** COMPLETE

## Build / docker status

| Check                     | Result | Notes |
|---------------------------|--------|-------|
| `next.config.mjs output`  | PASS   | `output: "standalone"` added |
| `npm run build`           | PASS (exit 0) | 26 routes compiled + prerendered; `.next/standalone/server.js` produced |
| `docker build .`          | UNTESTED — no daemon | WSL2 without Docker Desktop; Dockerfile is syntactically correct and follows Next.js standalone multi-stage pattern |
| `docker compose up`       | UNTESTED — no daemon | docker-compose.yml is valid; `web` on port 3000, optional `db` behind `--profile local-db` |

## Files added / modified

| File | Change |
|------|--------|
| `next.config.mjs` | Added `output: "standalone"` |
| `Dockerfile` | New — 3-stage: `deps` (npm ci) → `builder` (next build) → `runner` (non-root, port 3000) |
| `docker-compose.yml` | New — `web` service with `.env.local`; optional Postgres 16 behind `local-db` profile |
| `.dockerignore` | New — excludes node_modules, .next, .git, *.png, sandcastles/, masterfiles/, agent/, .planning/, .claude/ |
| `.planning/workstreams/platform-docker/STATUS.md` | This file |

## Key design decisions

- **`public/` is NOT excluded from `.dockerignore`** — contains SVG assets needed
  by the standalone runner. The `.gitignore` lists `public/` but the directory
  exists with real files (`file.svg`, `globe.svg`, `next.svg`, `vercel.svg`).
- **`.env` / `.env.local` ARE excluded from `.dockerignore`** — secrets are
  injected at runtime via `env_file: .env.local` in docker-compose. In CI/CD,
  pass them as environment variables or Docker secrets.
- **Supabase remote stays default** — the `db` Postgres 16 service is opt-in
  via `docker compose --profile local-db up`. Without the profile, only `web`
  starts.
- **Non-root runner** — `nextjs` user (uid 1001) in the `runner` stage.
- **Target image size** — standalone output copies only the traced subset of
  node_modules, typically resulting in < 250 MB final image.

## Notes for downstream agents

- `npm run lint` is NOT configured (no ESLint install). Intentionally skipped.
- The `runner` stage copies `.next/standalone`, `.next/static`, and `public/`
  separately as required by the Next.js standalone docs.
- If a Docker daemon becomes available: `docker build -t content-creator .` then
  `docker compose up` to verify the app at `localhost:3000`.
- Environment variables required at runtime: same as `.env.local`
  (AUTH0 keys, SUPABASE URL/anon key, AI SDK keys, etc.).
