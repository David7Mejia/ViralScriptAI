"use client";

import { use, useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { SavedScriptView } from "@/components/scripts/SavedScriptView";
import type { Script } from "@/types/script";
import { ArrowLeft, FileWarning } from "lucide-react";

interface ScriptDetailPageProps {
  params: Promise<{ id: string }>;
}

/**
 * A saved script doc + chat refinement. Degrades to a not-found state if the
 * script is missing (e.g. migration 002 not applied, or a bad id).
 */
export default function ScriptDetailPage({ params }: ScriptDetailPageProps) {
  const { id } = use(params);
  const [script, setScript] = useState<Script | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/scripts/${id}`);
        if (!res.ok) {
          setScript(null);
          return;
        }
        const data = await res.json();
        setScript(data.script ?? null);
      } catch {
        setScript(null);
      } finally {
        setLoading(false);
      }
    })();
  }, [id]);

  return (
    <div className="space-y-5">
      <Button asChild variant="ghost" size="sm" className="gap-1.5 -ml-2">
        <Link href="/dashboard/scripts">
          <ArrowLeft className="h-4 w-4" />
          All scripts
        </Link>
      </Button>

      {loading ? (
        <div className="space-y-4">
          <Skeleton className="h-8 w-64" />
          <Skeleton className="h-64 w-full rounded-lg" />
        </div>
      ) : script ? (
        <SavedScriptView script={script} />
      ) : (
        <div className="flex flex-col items-center rounded-xl border border-dashed border-border py-16 text-center">
          <FileWarning className="mb-3 h-10 w-10 text-muted-foreground/40" />
          <p className="text-sm font-medium">Script not found</p>
          <p className="mt-1 max-w-sm text-xs text-muted-foreground">
            This script may have been deleted, or it does not belong to you.
          </p>
          <Button asChild size="sm" className="mt-4">
            <Link href="/dashboard/scripts">Back to scripts</Link>
          </Button>
        </div>
      )}
    </div>
  );
}
