"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Users, Heart, Video, Search } from "lucide-react";

type Creator = {
  id: string;
  platform: string;
  username: string;
  display_name: string | null;
  avatar_url: string | null;
  bio: string | null;
  followers_count: number | null;
  likes_count: number | null;
  posts_count: number | null;
  label: string | null;
};

function CreatorsContent() {
  const searchParams = useSearchParams();
  const label = searchParams.get("label");
  const [creators, setCreators] = useState<Creator[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchCreators() {
      setLoading(true);
      const params = new URLSearchParams();
      if (label) params.set("label", label);
      if (search) params.set("search", search);

      const res = await fetch(`/api/creators?${params}`);
      const data = await res.json();
      setCreators(data.creators ?? []);
      setLoading(false);
    }
    fetchCreators();
  }, [label, search]);

  const formatCount = (n: number | null) => {
    if (!n) return "0";
    if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
    if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
    return n.toString();
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">
            {label === "competitor" ? "Competitors" : "Creators"}
          </h1>
          <p className="text-muted-foreground">
            {creators.length} tracked creator{creators.length !== 1 ? "s" : ""}
          </p>
        </div>
      </div>

      <div className="relative max-w-sm">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search creators..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-9"
        />
      </div>

      {loading ? (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6 h-40" />
            </Card>
          ))}
        </div>
      ) : creators.length === 0 ? (
        <Card>
          <CardContent className="p-12 text-center">
            <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold">No creators yet</h3>
            <p className="text-muted-foreground mt-2">
              Analyze a post to start tracking creators automatically.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {creators.map((creator) => (
            <Link key={creator.id} href={`/dashboard/creators/${creator.id}`}>
              <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
                <CardHeader className="flex flex-row items-center gap-4 pb-2">
                  <Avatar className="h-12 w-12">
                    <AvatarImage src={creator.avatar_url ?? undefined} />
                    <AvatarFallback>{(creator.username?.[0] ?? "?").toUpperCase()}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h3 className="font-semibold truncate">{creator.display_name || creator.username}</h3>
                      <Badge variant="outline" className="text-xs capitalize shrink-0">
                        {creator.platform}
                      </Badge>
                    </div>
                    <p className="text-sm text-muted-foreground truncate">@{creator.username}</p>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex gap-4 text-sm text-muted-foreground">
                    <span className="flex items-center gap-1">
                      <Users className="h-3.5 w-3.5" />
                      {formatCount(creator.followers_count)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Heart className="h-3.5 w-3.5" />
                      {formatCount(creator.likes_count)}
                    </span>
                    <span className="flex items-center gap-1">
                      <Video className="h-3.5 w-3.5" />
                      {formatCount(creator.posts_count)}
                    </span>
                  </div>
                  {creator.label && (
                    <Badge className="mt-3 capitalize" variant="secondary">
                      {creator.label}
                    </Badge>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

export default function CreatorsPage() {
  // `useSearchParams()` requires a Suspense boundary to satisfy Next.js
  // static-generation (CSR bailout) during `next build`.
  return (
    <Suspense fallback={null}>
      <CreatorsContent />
    </Suspense>
  );
}
