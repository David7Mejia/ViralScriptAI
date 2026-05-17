-- ============================================================
-- 003: Extension sync support
-- Idempotent: safe to re-run.
-- DO NOT auto-apply — apply manually to the live database.
-- ============================================================

-- ------------------------------------------------------------
-- creators: widen platform CHECK to allow 'meta'.
--
-- Migration 002 relaxed posts.platform to allow 'meta', but the
-- creators table CHECK still only allowed ('tiktok','instagram').
-- The /api/ext/sync/posts route auto-upserts a creators row for
-- every SavedAd — Meta ads would violate the old constraint.
-- ------------------------------------------------------------
ALTER TABLE creators DROP CONSTRAINT IF EXISTS creators_platform_check;
ALTER TABLE creators
  ADD CONSTRAINT creators_platform_check
  CHECK (platform IN ('meta', 'instagram', 'tiktok'));
