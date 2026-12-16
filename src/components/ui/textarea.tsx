import * as React from "react"

import { cn } from "@/lib/utils"

const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.ComponentProps<"textarea">
>(({ className, ...props }, ref) => {
  return (
    <textarea
      className={cn(
        "flex min-h-[80px] w-full rounded-[4px] border border-[var(--input-border)] bg-[var(--bg-surface)] px-2.5 py-2 text-[15px] text-[var(--ink)] transition-shadow placeholder:text-[var(--ink-faint)] focus-visible:outline-none focus-visible:border-[#0075de] focus-visible:shadow-notion-1 disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
        className
      )}
      ref={ref}
      {...props}
    />
  )
})
Textarea.displayName = "Textarea"

export { Textarea }
