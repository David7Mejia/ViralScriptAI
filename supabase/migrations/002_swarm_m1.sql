-- ============================================================
-- 002: Swarm Milestone 1 - Posts expansion + new tables
-- Idempotent: safe to re-run.
-- ============================================================

-- ------------------------------------------------------------
-- posts: widen platform CHECK + add new columns
-- ------------------------------------------------------------

-- The platform CHECK on posts is an implicitly-named constraint
-- (Postgres default: posts_platform_check). Drop and recreate it
-- so 'meta' is allowed alongside 'instagram' and 'tiktok'.
ALTER TABLE posts DROP CONSTRAINT IF EXISTS posts_platform_check;
ALTER TABLE posts
  ADD CONSTRAINT posts_platform_check
  CHECK (platform IN ('meta', 'instagram', 'tiktok'));

ALTER TABLE posts ADD COLUMN IF NOT EXISTS external_id TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS ad_text TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS landing_page_url TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS landing_page_domain TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS tags TEXT[];
ALTER TABLE posts ADD COLUMN IF NOT EXISTS likes_count INT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS comments_count INT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS shares_count INT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS content_analysis JSONB;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS funnel_data JSONB;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS funnel_scan JSONB;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS outlier_score NUMERIC;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS engagement_rate NUMERIC;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS niche TEXT;
ALTER TABLE posts ADD COLUMN IF NOT EXISTS format TEXT;

-- Partial UNIQUE index on external_id (only when set).
CREATE UNIQUE INDEX IF NOT EXISTS idx_posts_external_id
  ON posts(external_id)
  WHERE external_id IS NOT NULL;

-- ------------------------------------------------------------
-- creator_baselines: rolling performance baselines per creator
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS creator_baselines (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('meta', 'instagram', 'tiktok')),
  median_views BIGINT,
  median_engagement_rate NUMERIC,
  sample_size INTEGER,
  computed_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(creator_id, platform)
);
CREATE INDEX IF NOT EXISTS idx_creator_baselines_creator ON creator_baselines(creator_id);

-- ------------------------------------------------------------
-- saved_filters: user-saved discovery/search filter presets
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS saved_filters (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  filter_json JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_saved_filters_user ON saved_filters(user_id);

-- ------------------------------------------------------------
-- scripts: AI-assisted script drafts
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS scripts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title TEXT,
  status TEXT,
  topic_json JSONB,
  research_json JSONB,
  hooks_json JSONB,
  body TEXT,
  reference_post_ids UUID[],
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_scripts_user ON scripts(user_id);

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE creator_baselines ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_filters ENABLE ROW LEVEL SECURITY;
ALTER TABLE scripts ENABLE ROW LEVEL SECURITY;

-- creator_baselines are derived/shared reference data; readable by any session.
DROP POLICY IF EXISTS creator_baselines_read ON creator_baselines;
CREATE POLICY creator_baselines_read ON creator_baselines FOR ALL USING (true);

-- saved_filters belong to the user
DROP POLICY IF EXISTS saved_filters_own ON saved_filters;
CREATE POLICY saved_filters_own ON saved_filters FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth0_id = current_setting('app.current_user_auth0_id', true)));

-- scripts belong to the user
DROP POLICY IF EXISTS scripts_own ON scripts;
CREATE POLICY scripts_own ON scripts FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth0_id = current_setting('app.current_user_auth0_id', true)));
