"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Eye, Heart, MessageSquare, Search, Compass } from "lucide-react";

type Post = {
  id: string;
  platform: string;
  post_type: string;
  caption: string | null;
  thumbnail_storage_url: string | null;
  likes_count: number;
  views_count: number;
  comments_count: number;
  published_at: string | null;
  creator: {
    id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
};

export default function DiscoverPage() {
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState("views_count");
  const [platform, setPlatform] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchPosts();
  }, [sort, platform, page, search]);

  async function fetchPosts() {
    setLoading(true);
    const params = new URLSearchParams({
      sort,
      page: page.toString(),
      limit: "21",
      ...(platform && { platform }),
      ...(search && { search }),
    });

    const res = await fetch(`/api/posts?${params}`);
    const data = await res.json();
    setPosts(data.posts ?? []);
    setTotalPages(data.pagination?.totalPages ?? 1);
    setLoading(false);
  }

  const formatCount = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toString();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Discover</h1>
        <p className="text-muted-foreground">Browse all scraped posts across creators</p>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <div className="relative flex-1 max-w-sm">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Search captions..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-9"
          />
        </div>
        <select
          value={sort}
          onChange={(e) => { setSort(e.target.value); setPage(1); }}
          className="rounded-md border px-3 py-2 text-sm bg-background"
        >
          <option value="views_count">Most Views</option>
          <option value="likes_count">Most Likes</option>
          <option value="comments_count">Most Comments</option>
          <option value="published_at">Newest</option>
        </select>
        <select
          value={platform}
          onChange={(e) => { setPlatform(e.target.value); setPage(1); }}
          className="rounded-md border px-3 py-2 text-sm bg-background"
        >
          <option value="">All Platforms</option>
          <option value="tiktok">TikTok</option>
          <option value="instagram">Instagram</option>
        </select>
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-0">
                <div className="aspect-video bg-muted" />
                <div className="p-4 h-20" />
              </CardContent>
            </Card>
          ))}
        </div>
      ) : posts.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Compass className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No posts found</h3>
            <p className="text-muted-foreground mt-2">
              Start by analyzing posts to populate your feed.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Link key={post.id} href={`/dashboard/creators/${post.creator?.id}/posts/${post.id}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer overflow-hidden">
                {post.thumbnail_storage_url && (
                  <div className="aspect-video bg-muted relative">
                    <img
                      src={post.thumbnail_storage_url}
                      alt={post.caption?.slice(0, 50) ?? "Post"}
                      className="w-full h-full object-cover"
                    />
                    <Badge className="absolute top-2 right-2 capitalize text-xs" variant="secondary">
                      {post.platform}
                    </Badge>
                  </div>
                )}
                <CardContent className="p-4 space-y-2">
                  {post.creator && (
                    <div className="flex items-center gap-2">
                      <Avatar className="h-5 w-5">
                        <AvatarImage src={post.creator.avatar_url ?? undefined} />
                        <AvatarFallback className="text-[10px]">
                          {(post.creator.username?.[0] ?? "?").toUpperCase()}
                        </AvatarFallback>
                      </Avatar>
                      <span className="text-xs text-muted-foreground">@{post.creator.username}</span>
                    </div>
                  )}
                  {post.caption && (
                    <p className="text-sm line-clamp-2">{post.caption}</p>
                  )}
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{formatCount(post.views_count)}</span>
                    <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{formatCount(post.likes_count)}</span>
                    <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" />{formatCount(post.comments_count)}</span>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex justify-center gap-2">
          <Button variant="outline" size="sm" disabled={page <= 1} onClick={() => setPage(page - 1)}>
            Previous
          </Button>
          <span className="flex items-center text-sm text-muted-foreground px-3">
            Page {page} of {totalPages}
          </span>
          <Button variant="outline" size="sm" disabled={page >= totalPages} onClick={() => setPage(page + 1)}>
            Next
          </Button>
        </div>
      )}
    </div>
  );
}
