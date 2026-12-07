import { cn } from "@/lib/utils"

/**
 * Two columns from lg: the hero on the left, the tool card on the right.
 * One column below, hero first.
 */
export function ToolLayout({ hero, children, className }: { hero: React.ReactNode; children: React.ReactNode; className?: string }) {
    return (
        <section
            className={cn(
                "grid items-start gap-6 px-4 pt-8 pb-10 md:px-gutter lg:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] lg:gap-14 lg:pt-[72px] lg:pb-[88px]",
                className
            )}
        >
            {hero}
            <div className="flex min-w-0 flex-col gap-4">{children}</div>
        </section>
    )
}

type ToolHeroProps = {
    eyebrow: React.ReactNode
    /** Red eyebrow for the failed screen. */
    eyebrowTone?: "default" | "destructive"
    title: React.ReactNode
    lead?: React.ReactNode
    children?: React.ReactNode
}

/** Eyebrow → title → lead → extra content, with the vertical rhythm of §3.6. */
export function ToolHero({ eyebrow, eyebrowTone = "default", title, lead, children }: ToolHeroProps) {
    return (
        <div className="min-w-0 lg:pt-5">
            <p className={cn("label-mono", eyebrowTone === "destructive" && "text-destructive")}>{eyebrow}</p>
            <h1 className="mt-4 text-display-sm leading-tight font-semibold tracking-display text-balance md:mt-[22px] md:text-display">
                {title}
            </h1>
            {lead && (
                <p className="mt-4 max-w-[390px] text-lg leading-normal tracking-[-0.01em] text-pretty text-muted-foreground md:mt-[22px]">
                    {lead}
                </p>
            )}
            {children}
        </div>
    )
}
