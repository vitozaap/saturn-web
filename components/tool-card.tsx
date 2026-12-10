import Link from "next/link"
import type { LucideIcon } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

type ToolCardProps = {
    icon: LucideIcon
    name: string
    description: React.ReactNode
    /** available = works today (ink icon, "Disponível"); soon = roadmap (muted icon, "Em breve"). */
    status?: "available" | "soon"
    /** Where an available tool lives; the whole card links there. */
    href?: string
    className?: string
}

/**
 * One Proteu tool on the "Como funciona" grid. 4 across on desktop, 2 on phones.
 * In a narrow card (container under 200px) the badge moves to the card's foot.
 */
export function ToolCard({ icon: Icon, name, description, status = "available", href, className }: ToolCardProps) {
    const available = status === "available"
    const rootClass = cn(
        "@container flex h-full flex-col gap-1.5 rounded-lg border bg-card p-5 text-card-foreground max-sm:p-4",
        href &&
            "outline-none transition-[border-color] duration-150 ease-out hover:border-foreground focus-visible:ring-3 focus-visible:ring-ring/45",
        className
    )
    const content = (
        <>
            <div className="mb-3.5 flex items-start justify-between gap-2.5 @max-[200px]:contents">
                <span
                    className={cn(
                        "grid size-10 place-items-center rounded-md @max-[200px]:mb-3 [&_svg]:size-[18px]",
                        available ? "bg-secondary text-foreground" : "border text-muted-foreground"
                    )}
                >
                    <Icon aria-hidden="true" />
                </span>
                <span className="@max-[200px]:order-3 @max-[200px]:mt-auto @max-[200px]:pt-3">
                    <Badge variant={available ? "secondary" : "outline"}>{available ? "Disponível" : "Em breve"}</Badge>
                </span>
            </div>
            <p className="text-base font-semibold tracking-tight @max-[200px]:order-1">{name}</p>
            <p className="text-sm leading-normal text-pretty text-muted-foreground @max-[200px]:order-2">{description}</p>
        </>
    )
    return href ? (
        <Link href={href} className={rootClass}>
            {content}
        </Link>
    ) : (
        <div className={rootClass}>{content}</div>
    )
}
