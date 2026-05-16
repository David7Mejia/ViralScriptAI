-- ============================================================
-- 001: Content Analysis Engine - Core Tables
-- ============================================================

-- Users (synced from Auth0)
CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth0_id TEXT UNIQUE NOT NULL,
  email TEXT,
  name TEXT,
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_users_auth0_id ON users(auth0_id);

-- Creators (social media profiles)
CREATE TABLE IF NOT EXISTS creators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  platform TEXT NOT NULL CHECK (platform IN ('tiktok', 'instagram')),
  platform_id TEXT NOT NULL,
  username TEXT NOT NULL,
  display_name TEXT,
  avatar_url TEXT,
  bio TEXT,
  followers_count INTEGER,
  following_count INTEGER,
  likes_count BIGINT,
  posts_count INTEGER,
  profile_url TEXT,
  is_verified BOOLEAN DEFAULT false,
  last_scraped_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(platform, platform_id)
);
CREATE INDEX IF NOT EXISTS idx_creators_platform_username ON creators(platform, username);

-- Posts (content from any platform)
CREATE TABLE IF NOT EXISTS posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  creator_id UUID NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  platform TEXT NOT NULL CHECK (platform IN ('tiktok', 'instagram')),
  platform_post_id TEXT NOT NULL,
  post_type TEXT NOT NULL CHECK (post_type IN ('video', 'reel', 'carousel', 'image', 'story')),
  source_url TEXT,
  caption TEXT,
  hashtags TEXT[],
  duration_seconds INTEGER,
  is_ad BOOLEAN DEFAULT false,
  published_at TIMESTAMPTZ,
  likes_count INTEGER DEFAULT 0,
  views_count BIGINT DEFAULT 0,
  comments_count INTEGER DEFAULT 0,
  shares_count INTEGER DEFAULT 0,
  saves_count INTEGER DEFAULT 0,
  video_storage_url TEXT,
  thumbnail_storage_url TEXT,
  audio_storage_url TEXT,
  raw_data JSONB,
  scraped_at TIMESTAMPTZ DEFAULT now(),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(platform, platform_post_id)
);
CREATE INDEX IF NOT EXISTS idx_posts_creator ON posts(creator_id);
CREATE INDEX IF NOT EXISTS idx_posts_platform ON posts(platform, platform_post_id);
CREATE INDEX IF NOT EXISTS idx_posts_engagement ON posts(likes_count DESC, views_count DESC);
CREATE INDEX IF NOT EXISTS idx_posts_published ON posts(published_at DESC);

-- Analyses (AI analysis results)
CREATE TABLE IF NOT EXISTS analyses (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  analysis_type TEXT NOT NULL CHECK (analysis_type IN ('text', 'visual', 'combined')),
  transcript TEXT,
  sentiment TEXT CHECK (sentiment IN ('positive', 'neutral', 'negative')),
  hook TEXT,
  problem TEXT,
  story TEXT,
  payoff TEXT,
  cta TEXT,
  topics TEXT[],
  keywords TEXT[],
  summary TEXT,
  visual_scenes JSONB,
  visual_summary TEXT,
  visual_hooks JSONB,
  b_roll_notes TEXT,
  text_overlays JSONB,
  model_used TEXT,
  tokens_used INTEGER,
  processing_time_ms INTEGER,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_analyses_post ON analyses(post_id);
CREATE INDEX IF NOT EXISTS idx_analyses_user ON analyses(user_id);

-- Collections
CREATE TABLE IF NOT EXISTS collections (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  description TEXT,
  color TEXT,
  icon TEXT,
  is_default BOOLEAN DEFAULT false,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_collections_user ON collections(user_id);

-- Collection <-> Post join table
CREATE TABLE IF NOT EXISTS collection_posts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  collection_id UUID NOT NULL REFERENCES collections(id) ON DELETE CASCADE,
  post_id UUID NOT NULL REFERENCES posts(id) ON DELETE CASCADE,
  added_at TIMESTAMPTZ DEFAULT now(),
  notes TEXT,
  UNIQUE(collection_id, post_id)
);
CREATE INDEX IF NOT EXISTS idx_collection_posts_collection ON collection_posts(collection_id);

-- Tracked creators (user tracks a creator)
CREATE TABLE IF NOT EXISTS tracked_creators (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  creator_id UUID NOT NULL REFERENCES creators(id) ON DELETE CASCADE,
  label TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  UNIQUE(user_id, creator_id)
);
CREATE INDEX IF NOT EXISTS idx_tracked_creators_user ON tracked_creators(user_id);

-- API keys (for Chrome extension auth)
CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  key_hash TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  name TEXT NOT NULL,
  last_used_at TIMESTAMPTZ,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT now()
);
CREATE INDEX IF NOT EXISTS idx_api_keys_hash ON api_keys(key_hash);

-- ============================================================
-- Row Level Security
-- ============================================================
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE analyses ENABLE ROW LEVEL SECURITY;
ALTER TABLE collections ENABLE ROW LEVEL SECURITY;
ALTER TABLE collection_posts ENABLE ROW LEVEL SECURITY;
ALTER TABLE tracked_creators ENABLE ROW LEVEL SECURITY;
ALTER TABLE api_keys ENABLE ROW LEVEL SECURITY;

-- Users can only read/write their own row
CREATE POLICY users_own ON users FOR ALL USING (auth0_id = current_setting('app.current_user_auth0_id', true));

-- Analyses belong to the user who created them
CREATE POLICY analyses_own ON analyses FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth0_id = current_setting('app.current_user_auth0_id', true)));

-- Collections belong to the user
CREATE POLICY collections_own ON collections FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth0_id = current_setting('app.current_user_auth0_id', true)));

-- Collection posts inherit from collection ownership
CREATE POLICY collection_posts_own ON collection_posts FOR ALL USING (collection_id IN (SELECT id FROM collections WHERE user_id IN (SELECT id FROM users WHERE auth0_id = current_setting('app.current_user_auth0_id', true))));

-- Tracked creators belong to the user
CREATE POLICY tracked_creators_own ON tracked_creators FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth0_id = current_setting('app.current_user_auth0_id', true)));

-- API keys belong to the user
CREATE POLICY api_keys_own ON api_keys FOR ALL USING (user_id IN (SELECT id FROM users WHERE auth0_id = current_setting('app.current_user_auth0_id', true)));
