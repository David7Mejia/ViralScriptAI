"use client";

import { useState } from "react";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ArrowUp, Loader2 } from "lucide-react";

interface ScriptChatRefineProps {
  onSubmit: (instruction: string) => void;
  disabled?: boolean;
  busy?: boolean;
  placeholder?: string;
}

/**
 * The "What changes would you like to make?" chat input for iterative
 * script rewrites. Submits on Enter (Shift+Enter for newline).
 */
export function ScriptChatRefine({
  onSubmit,
  disabled,
  busy,
  placeholder = "What changes would you like to make?",
}: ScriptChatRefineProps) {
  const [value, setValue] = useState("");

  const submit = () => {
    const trimmed = value.trim();
    if (!trimmed || disabled || busy) return;
    onSubmit(trimmed);
    setValue("");
  };

  return (
    <div className="relative rounded-xl border border-border bg-card p-2">
      <Textarea
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && !e.shiftKey) {
            e.preventDefault();
            submit();
          }
        }}
        placeholder={placeholder}
        disabled={disabled || busy}
        rows={2}
        className="resize-none border-0 bg-transparent pr-12 shadow-none focus-visible:ring-0"
      />
      <Button
        type="button"
        size="icon"
        className="absolute bottom-3 right-3 h-8 w-8 rounded-lg"
        onClick={submit}
        disabled={disabled || busy || !value.trim()}
      >
        {busy ? (
          <Loader2 className="h-4 w-4 animate-spin" />
        ) : (
          <ArrowUp className="h-4 w-4" />
        )}
      </Button>
    </div>
  );
}
