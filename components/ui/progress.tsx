"use client"

import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const indicatorVariants = cva("h-full rounded-full transition-[width] duration-300 ease-out", {
  variants: {
    tone: {
      default: "bg-primary",
      // The compression in progress and the "after" bar of the result.
      signal: "bg-signal",
      // Reference ("before") bar and a stale reading.
      muted: "bg-input",
    },
  },
  defaultVariants: { tone: "default" },
})

type ProgressProps = Omit<ProgressPrimitive.Root.Props, "value"> &
  VariantProps<typeof indicatorVariants> & {
    /** null = indeterminate: a 38% striped indicator sliding across the track. */
    value: number | null
    size?: "default" | "sm"
    /** Moving stripes while the server works. */
    striped?: boolean
  }

function Progress({ className, value, tone, size = "default", striped = false, ...props }: ProgressProps) {
  const indeterminate = value === null
  return (
    <ProgressPrimitive.Root data-slot="progress" value={value} className={cn("w-full", className)} {...props}>
      <ProgressPrimitive.Track
        data-slot="progress-track"
        className={cn(
          "relative w-full overflow-hidden rounded-full bg-muted",
          size === "sm" ? "h-1" : "h-2"
        )}
      >
        <ProgressPrimitive.Indicator
          data-slot="progress-indicator"
          className={cn(
            indicatorVariants({ tone }),
            (striped || indeterminate) && "progress-striped",
            indeterminate && "animate-indeterminate absolute inset-y-0 w-[38%]"
          )}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

export { Progress }
