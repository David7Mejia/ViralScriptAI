import { ApifyData } from "@/types/apify";

export type NormalizedCreator = {
  platform: "tiktok" | "instagram";
  platform_id: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  followers_count: number | null;
  following_count: number | null;
  likes_count: number | null;
  posts_count: number | null;
  profile_url: string | null;
  is_verified: boolean;
};

export type NormalizedPost = {
  platform: "tiktok" | "instagram";
  platform_post_id: string;
  post_type: "video" | "reel" | "carousel" | "image" | "story";
  source_url: string | null;
  caption: string | null;
  hashtags: string[];
  duration_seconds: number | null;
  is_ad: boolean;
  published_at: string | null;
  likes_count: number;
  views_count: number;
  comments_count: number;
  shares_count: number;
  saves_count: number;
  raw_data: Record<string, unknown>;
};

export type NormalizedMedia = {
  video_url: string | null;
  thumbnail_url: string | null;
  audio_url: string | null;
  avatar_url: string | null;
};

export function normalizeTikTokData(data: ApifyData): {
  creator: NormalizedCreator;
  post: NormalizedPost;
  media: NormalizedMedia;
} {
  const creator: NormalizedCreator = {
    platform: "tiktok",
    platform_id: data.authorMeta?.id ?? "",
    username: data.authorMeta?.nickName ?? data.authorMeta?.name ?? "",
    display_name: data.authorMeta?.name ?? null,
    avatar_url: data.authorMeta?.avatar ?? null,
    bio: data.authorMeta?.signtaure ?? null,
    followers_count: data.authorMeta?.fans ?? null,
    following_count: data.authorMeta?.following ?? null,
    likes_count: data.authorMeta?.heart ?? null,
    posts_count: data.authorMeta?.video ?? null,
    profile_url: data.authorMeta?.profileUrl ?? null,
    is_verified: false,
  };

  const post: NormalizedPost = {
    platform: "tiktok",
    platform_post_id: data.id ?? "",
    post_type: "video",
    source_url: data.webVideoUrl ?? null,
    caption: typeof data.text === "string" ? data.text : null,
    hashtags: Array.isArray(data.hashtags) ? data.hashtags : [],
    duration_seconds: data.videoMeta?.duration ?? null,
    is_ad: data.isAd ?? false,
    published_at: data.createTimeISO ?? null,
    likes_count: data.diggCount ?? 0,
    views_count: data.playCount ?? 0,
    comments_count: data.commentCount ?? 0,
    shares_count: data.shareCount ?? 0,
    saves_count: data.collectCount ?? 0,
    raw_data: data as unknown as Record<string, unknown>,
  };

  const media: NormalizedMedia = {
    video_url: Array.isArray(data.mediaUrls) ? data.mediaUrls[0] : (data.mediaUrls as string) ?? null,
    thumbnail_url: data.videoMeta?.coverUrl ?? null,
    audio_url: data.musicMeta?.playUrl ?? null,
    avatar_url: data.authorMeta?.avatar ?? null,
  };

  return { creator, post, media };
}

// Instagram normalizer will be added in Phase 3
export function normalizeInstagramData(_data: Record<string, unknown>): {
  creator: NormalizedCreator;
  post: NormalizedPost;
  media: NormalizedMedia;
} {
  throw new Error("Instagram normalization not yet implemented");
}
