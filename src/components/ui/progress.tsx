import * as React from "react"

import { cn } from "@/lib/utils"

interface ProgressProps extends React.ComponentProps<"div"> {
  /** 0-100 fill percentage. Clamped. */
  value?: number | null
}

/**
 * A minimal, dependency-free progress bar. Radix's progress primitive is not
 * installed in this project, so this is a plain div-based implementation that
 * matches the shadcn visual contract.
 */
function Progress({ className, value, ...props }: ProgressProps) {
  const pct = Math.max(0, Math.min(100, value ?? 0))
  return (
    <div
      data-slot="progress"
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={pct}
      className={cn(
        "bg-primary/20 relative h-2 w-full overflow-hidden rounded-full",
        className
      )}
      {...props}
    >
      <div
        data-slot="progress-indicator"
        className="bg-primary h-full w-full flex-1 rounded-full transition-all"
        style={{ transform: `translateX(-${100 - pct}%)` }}
      />
    </div>
  )
}

export { Progress }
