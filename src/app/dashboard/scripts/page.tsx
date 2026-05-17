"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { Script } from "@/types/script";
import { FileText, Plus } from "lucide-react";

/** Relative-time string, e.g. "3d ago". */
function relativeTime(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const day = 86_400_000;
  if (diff < day) return "today";
  if (diff < 7 * day) return `${Math.floor(diff / day)}d ago`;
  if (diff < 30 * day) return `${Math.floor(diff / (7 * day))}w ago`;
  return `${Math.floor(diff / (30 * day))}mo ago`;
}

const STATUS_STYLE: Record<string, string> = {
  draft: "bg-zinc-700 text-zinc-200",
  researching: "bg-sky-600 text-white",
  ready: "bg-emerald-600 text-white",
  archived: "bg-zinc-800 text-zinc-400",
};

export default function ScriptsPage() {
  const [scripts, setScripts] = useState<Script[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch("/api/scripts");
        const data = await res.json();
        setScripts(data.scripts ?? []);
      } catch {
        setScripts([]);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Scripts</h1>
          <p className="text-sm text-muted-foreground">
            AI-assisted short-form video scripts built from your reference
            posts.
          </p>
        </div>
        <Button asChild className="gap-1.5">
          <Link href="/dashboard/scripts/new">
            <Plus className="h-4 w-4" />
            New script
          </Link>
        </Button>
      </div>

      {/* Body */}
      {loading ? (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-32 rounded-xl" />
          ))}
        </div>
      ) : scripts.length === 0 ? (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border py-16 text-center">
          <FileText className="mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm font-medium">No scripts yet</p>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            Build your first script from a high-performing reference post.
          </p>
          <Button asChild size="sm" className="mt-4 gap-1.5">
            <Link href="/dashboard/scripts/new">
              <Plus className="h-4 w-4" />
              New script
            </Link>
          </Button>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {scripts.map((s) => (
            <Link key={s.id} href={`/dashboard/scripts/${s.id}`}>
              <Card className="h-full gap-3 py-4 transition-colors hover:border-ring/60">
                <CardHeader className="px-4">
                  <div className="flex items-start justify-between gap-2">
                    <CardTitle className="line-clamp-2 text-sm">
                      {s.title || "Untitled script"}
                    </CardTitle>
                    {s.status && (
                      <Badge
                        className={
                          STATUS_STYLE[s.status] ?? "bg-zinc-700 text-zinc-200"
                        }
                      >
                        {s.status}
                      </Badge>
                    )}
                  </div>
                </CardHeader>
                <CardContent className="px-4">
                  <p className="line-clamp-3 text-xs text-muted-foreground">
                    {s.body?.trim() || "No script body yet."}
                  </p>
                  <p className="mt-2 text-[11px] text-muted-foreground/70">
                    Updated {relativeTime(s.updated_at)}
                  </p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
