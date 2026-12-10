import { cn } from "@/lib/utils"

/**
 * Two columns once AppMain is 896px wide (@4xl): the hero on the left, the tool card on the right.
 * One column below, hero first.
 *
 * `enter` (first load, design system §8): the card column rises at 240ms, in step
 * with the hero's title; in one column it waits for the hero (330ms).
 */
export function ToolLayout({
    hero,
    children,
    className,
    enter = true,
}: {
    hero: React.ReactNode
    children: React.ReactNode
    className?: string
    enter?: boolean
}) {
    return (
        <section
            className={cn(
                "grid items-start gap-6 px-4 pt-8 pb-10 md:px-gutter @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] @4xl:gap-14 @4xl:pt-[72px] @4xl:pb-[88px]",
                className
            )}
        >
            {hero}
            <div
                className={cn(
                    "flex min-w-0 flex-col gap-4",
                    enter && "animate-enter [--enter-delay:240ms] @max-4xl:[--enter-delay:330ms]"
                )}
            >
                {children}
            </div>
        </section>
    )
}

type ToolHeroProps = {
    eyebrow: React.ReactNode
    /** Red eyebrow for the failed screen. */
    eyebrowTone?: "default" | "destructive"
    title: React.ReactNode
    lead?: React.ReactNode
    /** E.g. `max-md:hidden` where a phone frame drops the lead. */
    leadClassName?: string
    children?: React.ReactNode
    /** First load: eyebrow, title, lead and the extra content rise 0/120/240/360ms. */
    enter?: boolean
    /**
     * Outcome screens (Pronto, Falhou): the title can take focus (tabIndex -1)
     * and FocusTitle moves it there once, so a screen reader hears the result.
     */
    focusable?: boolean
    className?: string
}

/** Eyebrow → title → lead → extra content, with the vertical rhythm of §3.6. */
export function ToolHero({
    eyebrow,
    eyebrowTone = "default",
    title,
    lead,
    leadClassName,
    children,
    enter = true,
    focusable = false,
    className,
}: ToolHeroProps) {
    return (
        <div className={cn("min-w-0 @4xl:pt-5", enter && "stagger", className)}>
            <p className={cn("label-mono", eyebrowTone === "destructive" && "text-destructive")}>{eyebrow}</p>
            <h1
                tabIndex={focusable ? -1 : undefined}
                data-focus-title={focusable || undefined}
                className="mt-4 text-display-sm leading-tight font-semibold tracking-display text-balance outline-none md:mt-[22px] md:text-display"
            >
                {title}
            </h1>
            {lead && (
                <p
                    className={cn(
                        "mt-4 max-w-[390px] text-lg leading-normal tracking-[-0.01em] text-pretty text-muted-foreground md:mt-[22px]",
                        leadClassName
                    )}
                >
                    {lead}
                </p>
            )}
            {children && <div>{children}</div>}
        </div>
    )
}
