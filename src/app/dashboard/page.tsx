"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, FolderOpen, FileText, TrendingUp } from "lucide-react";

type Stats = {
  creators: number;
  posts: number;
  collections: number;
  analyses: number;
};

export default function DashboardPage() {
  const [stats, setStats] = useState<Stats>({ creators: 0, posts: 0, collections: 0, analyses: 0 });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      try {
        const [creatorsRes, collectionsRes] = await Promise.all([
          fetch("/api/creators"),
          fetch("/api/collections"),
        ]);
        const creatorsData = await creatorsRes.json();
        const collectionsData = await collectionsRes.json();

        setStats({
          creators: creatorsData.creators?.length ?? 0,
          posts: 0,
          collections: collectionsData.collections?.length ?? 0,
          analyses: 0,
        });
      } catch {
        // Stats will remain at 0
      } finally {
        setLoading(false);
      }
    }
    fetchStats();
  }, []);

  const cards = [
    { title: "Tracked Creators", value: stats.creators, icon: Users, href: "/dashboard/creators", color: "text-blue-500" },
    { title: "Collections", value: stats.collections, icon: FolderOpen, href: "/dashboard/collections", color: "text-purple-500" },
    { title: "Analyze Post", value: "Go", icon: FileText, href: "/dashboard/research", color: "text-green-500" },
    { title: "Discover", value: "Browse", icon: TrendingUp, href: "/dashboard/discover", color: "text-orange-500" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Dashboard</h1>
        <p className="text-muted-foreground">Your content analysis overview</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {cards.map((card) => (
          <Link key={card.title} href={card.href}>
            <Card className="hover:bg-muted/50 transition-colors cursor-pointer">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">{card.title}</CardTitle>
                <card.icon className={`h-4 w-4 ${card.color}`} />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">
                  {loading ? "..." : card.value}
                </div>
              </CardContent>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
