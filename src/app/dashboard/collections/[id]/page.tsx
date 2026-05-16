"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Eye,
  Heart,
  MessageSquare,
  Trash2,
  ArrowLeft,
} from "lucide-react";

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
  added_at: string;
  creator: {
    id: string;
    username: string;
    display_name: string | null;
    avatar_url: string | null;
  };
};

type Collection = {
  id: string;
  name: string;
  description: string | null;
  color: string | null;
};

export default function CollectionDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const [collection, setCollection] = useState<Collection | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCollection();
  }, [id]);

  async function fetchCollection() {
    setLoading(true);
    const res = await fetch(`/api/collections/${id}`);
    const data = await res.json();
    setCollection(data.collection ?? null);
    setPosts(data.posts ?? []);
    setLoading(false);
  }

  async function removePost(postId: string) {
    await fetch(`/api/collections/${id}/posts`, {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ post_id: postId }),
    });
    setPosts(posts.filter((p) => p.id !== postId));
  }

  const formatCount = (n: number) => {
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toString();
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground">Loading...</div>;
  }

  if (!collection) {
    return <div className="p-8 text-center text-muted-foreground">Collection not found</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Link href="/dashboard/collections" className="text-sm text-muted-foreground hover:underline flex items-center gap-1">
          <ArrowLeft className="h-4 w-4" /> Collections
        </Link>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight">{collection.name}</h1>
        {collection.description && (
          <p className="text-muted-foreground mt-1">{collection.description}</p>
        )}
        <p className="text-sm text-muted-foreground mt-2">
          {posts.length} post{posts.length !== 1 ? "s" : ""}
        </p>
      </div>

      {posts.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center text-muted-foreground">
            No posts in this collection yet. Save posts from the analysis or discover pages.
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {posts.map((post) => (
            <Card key={post.id} className="overflow-hidden group">
              {post.thumbnail_storage_url && (
                <Link href={`/dashboard/creators/${post.creator?.id}/posts/${post.id}`}>
                  <div className="aspect-video bg-muted relative">
                    <img
                      src={post.thumbnail_storage_url}
                      alt={post.caption?.slice(0, 50) ?? "Post"}
                      className="w-full h-full object-cover"
                    />
                    <Badge className="absolute top-2 left-2 capitalize text-xs" variant="secondary">
                      {post.platform}
                    </Badge>
                  </div>
                </Link>
              )}
              <CardContent className="p-4 space-y-2">
                {post.creator && (
                  <p className="text-xs text-muted-foreground">@{post.creator.username}</p>
                )}
                {post.caption && (
                  <p className="text-sm line-clamp-2">{post.caption}</p>
                )}
                <div className="flex items-center justify-between">
                  <div className="flex gap-3 text-xs text-muted-foreground">
                    <span className="flex items-center gap-1"><Eye className="h-3 w-3" />{formatCount(post.views_count)}</span>
                    <span className="flex items-center gap-1"><Heart className="h-3 w-3" />{formatCount(post.likes_count)}</span>
                    <span className="flex items-center gap-1"><MessageSquare className="h-3 w-3" />{formatCount(post.comments_count)}</span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="opacity-0 group-hover:opacity-100 transition-opacity"
                    onClick={() => removePost(post.id)}
                  >
                    <Trash2 className="h-3.5 w-3.5 text-muted-foreground" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
