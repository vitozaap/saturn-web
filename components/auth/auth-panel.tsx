import Link from "next/link"
import { ArrowLeft, type LucideIcon } from "lucide-react"

import { Card } from "@/components/ui/card"
import { cn } from "@/lib/utils"

/** Tile with the step's icon (never the logo — it is already in the header), title and description. */
export function AuthHeading({
    icon: Icon,
    title,
    description,
}: {
    icon: LucideIcon
    title: string
    description?: React.ReactNode
}) {
    return (
        <div className="flex flex-col items-center text-center">
            <div className="mb-5 grid size-14 place-items-center rounded-md border bg-background">
                <Icon className="size-[22px]" />
            </div>
            <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
            {description && <p className="mt-1.5 max-w-[320px] text-sm text-pretty text-muted-foreground">{description}</p>}
        </div>
    )
}

/**
 * The access card (size lg) and the line under it (switch link or way back).
 * Entrance (design system §8, "login e cadastro"): the card rises 10px in 400ms and
 * the line under it follows 200ms later. The fields don't stagger, so the form is
 * ready at once.
 */
export function AuthPanel({
    heading,
    children,
    below,
}: {
    heading: React.ReactNode
    children: React.ReactNode
    below?: React.ReactNode
}) {
    return (
        <div className="flex w-full flex-col items-center gap-6">
            <Card size="lg" className="w-full animate-enter [--enter-distance:10px] max-md:p-6">
                {heading}
                <div className="mt-7">{children}</div>
            </Card>
            {below && <div className="animate-enter [--enter-delay:200ms]">{below}</div>}
        </div>
    )
}

/** "Ainda não tem conta? Criar conta" under the card. */
export function AuthSwitch({ question, href, label }: { question: string; href: string; label: string }) {
    return (
        <p className="text-center text-sm text-muted-foreground">
            {question}{" "}
            <Link
                href={href}
                className="font-medium text-foreground underline decoration-input underline-offset-4 hover:decoration-foreground"
            >
                {label}
            </Link>
        </p>
    )
}

export function BackToLogin({ className }: { className?: string }) {
    return (
        <Link
            href="/login"
            className={cn(
                "inline-flex h-8 items-center gap-1.5 rounded-md px-2.5 text-xs font-medium hover:bg-accent [&_svg]:size-4",
                className
            )}
        >
            <ArrowLeft />
            Voltar para entrar
        </Link>
    )
}

/** The address the code went to, with a way to change it. */
export function EmailChip({ email, changeHref }: { email: string; changeHref: string }) {
    return (
        <div className="mx-auto mt-5 flex w-fit max-w-full items-center gap-3 rounded-full border bg-muted/60 px-4 py-2">
            <span className="truncate text-sm font-medium">{email}</span>
            <Link
                href={changeHref}
                className="shrink-0 text-xs text-muted-foreground underline decoration-input underline-offset-2 hover:text-foreground"
            >
                Alterar
            </Link>
        </div>
    )
}
