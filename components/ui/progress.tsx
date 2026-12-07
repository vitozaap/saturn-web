"use client"

import { Progress as ProgressPrimitive } from "@base-ui/react/progress"
import { cva, type VariantProps } from "class-variance-authority"

import { cn } from "@/lib/utils"

const indicatorVariants = cva("h-full rounded-full", {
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
    /** Fill from zero once on mount (800ms, from 360ms): the result's before/after bars. */
    fillIn?: boolean
  }

/**
 * The indicator is always full width and slides with `translateX` (design system §8:
 * transform, never width). Base UI writes `width: X%` inline; our `style` is merged
 * after it and wins. The track's `overflow-hidden` keeps the rounded end.
 */
function Progress({ className, value, tone, size = "default", striped = false, fillIn = false, ...props }: ProgressProps) {
  const indeterminate = value === null
  const percent = indeterminate ? 0 : Math.min(100, Math.max(0, value))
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
            indeterminate
              ? "animate-indeterminate absolute inset-y-0 left-0 w-[38%]"
              : cn("transition-transform duration-240 ease-(--ease-out)", striped && "animate-stripes"),
            fillIn && !indeterminate && "animate-bar-fill [--enter-delay:360ms]"
          )}
          style={indeterminate ? undefined : { width: "100%", transform: `translateX(${percent - 100}%)` }}
        />
      </ProgressPrimitive.Track>
    </ProgressPrimitive.Root>
  )
}

export { Progress }
