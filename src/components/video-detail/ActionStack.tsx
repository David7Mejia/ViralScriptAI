"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FileText, FolderPlus, Bookmark } from "lucide-react";

interface ActionStackProps {
  /** The post the actions operate on — used to deep-link the script editor. */
  postId: string;
  /** Optional handler for adding the post to a collection. */
  onAddToCollection?: () => void;
  /** Optional handler for saving the post's hook as a template. */
  onSaveHookTemplate?: () => void;
}

/**
 * The vertical action sidebar shown beside the video player: "Create script"
 * (deep-links to the script editor with this post as a reference), "Add to
 * collection" and "Save hook template".
 */
export function ActionStack({
  postId,
  onAddToCollection,
  onSaveHookTemplate,
}: ActionStackProps) {
  return (
    <div className="flex flex-col gap-2">
      {/* Primary action: create a script from this video. The /dashboard/
          scripts/new route is delivered by a later workstream — until then
          this link 404s, which is expected. */}
      <Button asChild className="w-full justify-start gap-2">
        <Link href={`/dashboard/scripts/new?reference=${postId}`}>
          <FileText className="h-4 w-4" />
          Create script
        </Link>
      </Button>

      <Button
        variant="outline"
        className="w-full justify-start gap-2"
        onClick={onAddToCollection}
      >
        <FolderPlus className="h-4 w-4" />
        Add to collection
      </Button>

      <Button
        variant="outline"
        className="w-full justify-start gap-2"
        onClick={onSaveHookTemplate}
      >
        <Bookmark className="h-4 w-4" />
        Save hook template
      </Button>
    </div>
  );
}
