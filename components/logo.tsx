import { cn } from "@/lib/utils"

type LogoProps = { size?: "default" | "sm" | "mark"; className?: string }

/** The drop on its own: a ring with the top-left corner squared off. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("size-11 shrink-0", className)}>
      <path
        d="M14 14H32A18 18 0 1 1 14 32Z"
        fill="none"
        strokeWidth={9}
        className="stroke-current dark:stroke-signal"
      />
    </svg>
  )
}

/** "proteu" wordmark with the "o" drawn as the drop. Black in light, the "o" turns signal yellow in dark. */
export function Logo({ size = "default", className }: LogoProps) {
  if (size === "mark") return <LogoMark className={className} />
  return (
    <span
      aria-label="proteu"
      className={cn(
        "inline-flex items-center whitespace-nowrap pb-0.5 font-semibold leading-none tracking-[-0.05em] text-foreground",
        size === "sm" ? "text-base" : "text-xl",
        className
      )}
    >
      <span aria-hidden="true">
        pr
        <span className="mx-[.03em] inline-block size-[.54em] rounded-[0_999px_999px_999px] border-[.095em] border-current [corner-shape:round] dark:border-signal" />
        teu
      </span>
    </span>
  )
}
