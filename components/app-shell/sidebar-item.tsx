import Link from "next/link"
import type { LucideProps } from "lucide-react"

import { cn } from "@/lib/utils"

/**
 * 34px row, 16px icon. Below lg the sidebar only lives in the drawer, so the
 * hit area grows to 44px there with an invisible pseudo-element (plan §9).
 */
const itemClass =
    "relative flex h-[34px] w-full items-center gap-2.5 rounded-md px-2 text-left text-sm font-medium text-muted-foreground outline-none transition-[color,background-color] duration-150 hover:bg-accent hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/45 focus-visible:transition-none active:bg-secondary motion-reduce:transition-none max-lg:after:absolute max-lg:after:inset-x-0 max-lg:after:-inset-y-[5px] max-lg:after:content-[''] [&_svg]:size-4 [&_svg]:shrink-0"

/** The current page: a white card on the muted sidebar, with a hairline. */
const activeClass =
    "bg-card text-foreground shadow-[0_0_0_1px_var(--color-border),0_1px_2px_rgb(17_17_16/0.05)] hover:bg-card active:bg-card"

const disabledClass = "cursor-not-allowed text-muted-foreground/70 hover:bg-transparent hover:text-muted-foreground/70"

type SidebarItemProps = {
    icon: React.ComponentType<LucideProps>
    label: React.ReactNode
    /** Mono count on the right; on a disabled item, a small tag ("em breve", "faça login"). */
    badge?: string
    active?: boolean
    disabled?: boolean
    className?: string
    /** A link to a page, or (without href) a button running onClick. */
    href?: string
    onClick?: () => void
}

export function SidebarItem({ icon: Icon, label, badge, active, disabled, href, onClick, className }: SidebarItemProps) {
    const content = (
        <>
            <Icon aria-hidden="true" />
            <span className="min-w-0 flex-1 truncate">{label}</span>
            {badge && (
                <span
                    className={cn(
                        disabled
                            ? "rounded-sm border px-1.5 py-px text-xs leading-[1.3] font-normal"
                            : "font-mono text-xs font-normal text-muted-foreground tabular-nums"
                    )}
                >
                    {badge}
                </span>
            )}
        </>
    )

    // Not out yet (or needs an account): read as a link that is unavailable,
    // badge included, but out of the tab order and not clickable.
    if (disabled) {
        return (
            <span role="link" aria-disabled="true" className={cn(itemClass, disabledClass, className)}>
                {content}
            </span>
        )
    }

    if (href !== undefined) {
        return (
            <Link
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(itemClass, active && activeClass, className)}
            >
                {content}
            </Link>
        )
    }

    return (
        <button type="button" onClick={onClick} className={cn(itemClass, "cursor-pointer", className)}>
            {content}
        </button>
    )
}

/** Small title over a group (Ferramentas, Sua conta). The nav's aria-label names it for screen readers. */
export function SidebarGroupLabel({ children }: { children: React.ReactNode }) {
    return (
        <div aria-hidden="true" className="flex h-7 items-center px-2 text-xs font-medium text-muted-foreground">
            {children}
        </div>
    )
}
