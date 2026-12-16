import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const badgeVariants = cva(
  "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-[12px] font-semibold tracking-[0.125px] transition-colors focus:outline-none focus:ring-2 focus:ring-[#0075de]/40",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-[#0075de] text-white",
        secondary:
          "border-[var(--hairline)] bg-[var(--bg-canvas-soft)] text-[var(--ink-secondary)]",
        destructive:
          "border-transparent bg-red-500/15 text-red-600 dark:text-red-400",
        outline:
          "border-[var(--hairline)] bg-[var(--bg-surface)] text-[#0075de]",
        sticker:
          "notion-sticker border-[var(--hairline)] bg-[var(--bg-surface)] text-[var(--ink-secondary)]",
      },
    },
    defaultVariants: {
      variant: "default",
    },
  }
)

export interface BadgeProps
  extends React.HTMLAttributes<HTMLDivElement>,
    VariantProps<typeof badgeVariants> {}

function Badge({ className, variant, ...props }: BadgeProps) {
  return (
    <div className={cn(badgeVariants({ variant }), className)} {...props} />
  )
}

export { Badge, badgeVariants }
