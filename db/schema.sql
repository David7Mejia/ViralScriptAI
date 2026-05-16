-- Oraion Postgres schema
-- Apply with:  psql oraion < db/schema.sql

-- ── Posts ──
-- Flat columns for everything we want to query/filter on.
-- `raw` jsonb captures the full SavedAd shape so the schema doesn't have to
-- evolve every time we add a field on the extension side.
CREATE TABLE IF NOT EXISTS posts (
  id                       TEXT PRIMARY KEY,                      -- e.g. meta_1413849923770713 or ig_3879...
  platform                 TEXT NOT NULL,                          -- 'meta' | 'instagram' | 'tiktok'
  source_url               TEXT,
  advertiser_name          TEXT,
  advertiser_handle        TEXT,
  library_id               TEXT,
  ad_text                  TEXT,
  headline                 TEXT,
  caption                  TEXT,
  media_type               TEXT,                                   -- 'image' | 'video' | 'carousel'
  media_url                TEXT,                                   -- may be a media:// ref OR https url
  original_media_url       TEXT,                                   -- preserved CDN url for provenance
  thumbnail_url            TEXT,
  original_thumbnail_url   TEXT,
  video_url                TEXT,
  start_date               TEXT,
  ad_status                TEXT,
  platforms                TEXT[],                                 -- ['Facebook','Instagram',...]
  landing_page_url         TEXT,
  landing_page_domain      TEXT,
  owner_username           TEXT,
  owner_full_name          TEXT,
  owner_profile_pic        TEXT,
  raw                      JSONB NOT NULL,                         -- full SavedAd dump
  saved_at                 BIGINT NOT NULL,                        -- ms epoch
  created_at               TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at               TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS posts_platform_idx       ON posts(platform);
CREATE INDEX IF NOT EXISTS posts_library_id_idx     ON posts(library_id);
CREATE INDEX IF NOT EXISTS posts_saved_at_idx       ON posts(saved_at DESC);
CREATE INDEX IF NOT EXISTS posts_owner_username_idx ON posts(owner_username);

-- updated_at maintenance
CREATE OR REPLACE FUNCTION posts_touch_updated_at() RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS posts_updated_at_trg ON posts;
CREATE TRIGGER posts_updated_at_trg BEFORE UPDATE ON posts
  FOR EACH ROW EXECUTE FUNCTION posts_touch_updated_at();

-- ── Collections ──
CREATE TABLE IF NOT EXISTS collections (
  id          TEXT PRIMARY KEY,
  name        TEXT NOT NULL,
  type        TEXT NOT NULL DEFAULT 'manual',
  emoji       TEXT,
  color       TEXT,
  created_at  BIGINT NOT NULL                                      -- ms epoch
);

-- ── Join: post ↔ collection ──
CREATE TABLE IF NOT EXISTS post_collections (
  post_id        TEXT NOT NULL REFERENCES posts(id)       ON DELETE CASCADE,
  collection_id  TEXT NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, collection_id)
);

CREATE INDEX IF NOT EXISTS post_collections_collection_idx ON post_collections(collection_id);

-- ── Thumbnails (small image blobs only) ──
-- Videos stay in the extension's IDB. Thumbnails are small enough to round-
-- trip through Postgres so reinstalls of the extension don't lose the grid.
CREATE TABLE IF NOT EXISTS thumbnails (
  post_id       TEXT PRIMARY KEY REFERENCES posts(id) ON DELETE CASCADE,
  content_type  TEXT NOT NULL,
  bytes         BYTEA NOT NULL,
  byte_size     INTEGER NOT NULL,
  source_url    TEXT,
  created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
