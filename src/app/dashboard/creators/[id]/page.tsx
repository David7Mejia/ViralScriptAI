"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  Users,
  Heart,
  Video,
  Eye,
  MessageSquare,
  Share2,
  Bookmark,
  UserPlus,
  UserMinus,
  ExternalLink,
} from "lucide-react";

type Creator = {
  id: string;
  platform: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  followers_count: number | null;
  following_count: number | null;
  likes_count: number | null;
  posts_count: number | null;
  profile_url: string | null;
  is_tracked: boolean;
  label: string | null;
};

type Post = {
  id: string;
  platform_post_id: string;
  post_type: string;
  source_url: string | null;
  caption: string | null;
  thumbnail_storage_url: string | null;
  likes_count: number;
  views_count: number;
  comments_count: number;
  shares_count: number;
  saves_count: number;
  published_at: string | null;
};

type Pagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export default function CreatorProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [creator, setCreator] = useState<Creator | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("views_count");
  const [minLikes, setMinLikes] = useState("");
  const [minViews, setMinViews] = useState("");
  const [page, setPage] = useState(1);

  useEffect(() => {
    async function fetchCreator() {
      setLoading(true);
      const params = new URLSearchParams({
        sort,
        page: page.toString(),
        ...(minLikes && { min_likes: minLikes }),
        ...(minViews && { min_views: minViews }),
      });

      const res = await fetch(`/api/creators/${id}?${params}`);
      const data = await res.json();
      setCreator(data.creator ?? null);
      setPosts(data.posts ?? []);
      setPagination(data.pagination ?? null);
      setLoading(false);
    }
    fetchCreator();
  }, [id, sort, page, minLikes, minViews]);

  const handleTrack = async () => {
    if (!creator) return;
    if (creator.is_tracked) {
      await fetch(`/api/creators/${id}/track`, { method: "DELETE" });
      setCreator({ ...creator, is_tracked: false });
    } else {
      await fetch(`/api/creators/${id}/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ label: "inspiration" }),
      });
      setCreator({ ...creator, is_tracked: true });
    }
  };

  const formatCount = (n: number | null) => {
    if (!n) return "0";
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toString();
  };

  if (loading && !creator) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  }

  if (!creator) {
    return <div className="p-8 text-center text-muted-foreground">Creator not found</div>;
  }

  return (
    <div className="space-y-6">
      {/* Creator Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-col sm:flex-row items-start gap-6">
            <Avatar className="h-20 w-20">
              <AvatarImage src={creator.avatar_url ?? undefined} />
              <AvatarFallback className="text-2xl">
                {(creator.username?.[0] ?? "?").toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 space-y-3">
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-bold">{creator.display_name || creator.username}</h1>
                <Badge variant="outline" className="capitalize">{creator.platform}</Badge>
                {creator.label && <Badge variant="secondary" className="capitalize">{creator.label}</Badge>}
              </div>
              <p className="text-muted-foreground">@{creator.username}</p>
              {creator.bio && <p className="text-sm max-w-2xl">{creator.bio}</p>}
              <div className="flex gap-6 text-sm">
                <span className="flex items-center gap-1.5">
                  <Users className="h-4 w-4 text-muted-foreground" />
                  <strong>{formatCount(creator.followers_count)}</strong> followers
                </span>
                <span className="flex items-center gap-1.5">
                  <Heart className="h-4 w-4 text-muted-foreground" />
                  <strong>{formatCount(creator.likes_count)}</strong> likes
                </span>
                <span className="flex items-center gap-1.5">
                  <Video className="h-4 w-4 text-muted-foreground" />
                  <strong>{formatCount(creator.posts_count)}</strong> videos
                </span>
              </div>
              <div className="flex gap-2 pt-2">
                <Button variant={creator.is_tracked ? "outline" : "default"} size="sm" onClick={handleTrack}>
                  {creator.is_tracked ? (
                    <><UserMinus className="h-4 w-4 mr-1" /> Untrack</>
                  ) : (
                    <><UserPlus className="h-4 w-4 mr-1" /> Track</>
                  )}
                </Button>
                {creator.profile_url && (
                  <Button variant="outline" size="sm" asChild>
                    <a href={creator.profile_url} target="_blank" rel="noopener noreferrer">
                      <ExternalLink className="h-4 w-4 mr-1" /> View Profile
                    </a>
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        <select
          value={sort}
          onChange={(e) => { setSort(e.target.value); setPage(1); }}
          className="rounded-md border px-3 py-2 text-sm bg-background"
        >
          <option value="views_count">Most Views</option>
          <option value="likes_count">Most Likes</option>
          <option value="comments_count">Most Comments</option>
          <option value="shares_count">Most Shares</option>
          <option value="published_at">Newest</option>
        </select>
        <Input
          placeholder="Min likes"
          type="number"
          value={minLikes}
          onChange={(e) => { setMinLikes(e.target.value); setPage(1); }}
          className="w-28"
        />
        <Input
          placeholder="Min views"
          type="number"
          value={minViews}
          onChange={(e) => { setMinViews(e.target.value); setPage(1); }}
          className="w-28"
        />
        {pagination && (
          <span className="text-sm text-muted-foreground ml-auto">
            {pagination.total} post{pagination.total !== 1 ? "s" : ""}
          </span>
        )}
      </div>

      {/* Posts Grid */}
      {posts.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Video className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No posts yet</h3>
            <p className="text-muted-foreground mt-2">
              Posts will appear here after scraping.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.id} href={`/dashboard/creators/${id}/posts/${post.id}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer overflow-hidden">
                {post.thumbnail_storage_url && (
                  <div className="aspect-video bg-muted relative">
                    <img
                      src={post.thumbnail_storage_url}
                      alt={post.caption?.slice(0, 50) ?? "Post thumbnail"}
                      className="w-full h-full object-cover"
                    />
                    <Badge className="absolute top-2 right-2 capitalize text-xs" variant="secondary">
                      {post.post_type}
                    </Badge>
                  </div>
                )}
                <CardContent className="p-4 space-y-2">
                  {post.caption && (
                    <p className="text-sm line-clamp-2">{post.caption}</p>
                  )}
                  <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{formatCount(post.views_count)}</span>
                    <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{formatCount(post.likes_count)}</span>
                    <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" />{formatCount(post.comments_count)}</span>
                    <span className="flex items-center gap-1"><Share2 className="h-3 w-3" />{formatCount(post.shares_count)}</span>
                    <span className="flex items-center gap-1"><Bookmark className="h-3 w-3" />{formatCount(post.saves_count)}</span>
                  </div>
                  {post.published_at && (
                    <p className="text-xs text-muted-foreground">
                      {new Date(post.published_at).toLocaleDateString()}
                    </p>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination && pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </Button>
          <span className="flex items-center text-sm text-muted-foreground px-3">
            Page {page} of {pagination.totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            disabled={page >= pagination.totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
