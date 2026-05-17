import { Suspense } from "react";
import { ScriptWizard } from "@/components/scripts/ScriptWizard";

interface NewScriptPageProps {
  searchParams: Promise<{ reference?: string }>;
}

/**
 * The script-builder wizard. Reads `?reference=<postId>` from the URL — the
 * deep-link from the video-detail ActionStack — and pre-selects that post.
 */
export default async function NewScriptPage({
  searchParams,
}: NewScriptPageProps) {
  const { reference } = await searchParams;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">New script</h1>
        <p className="text-sm text-muted-foreground">
          Build a short-form video script step by step — topic, research,
          hook, then the full script.
        </p>
      </div>
      <Suspense fallback={null}>
        <ScriptWizard initialReferenceId={reference ?? null} />
      </Suspense>
    </div>
  );
}
