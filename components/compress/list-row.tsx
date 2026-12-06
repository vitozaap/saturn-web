import { cn } from "@/lib/utils"

/** Numbered or key/value row. The list around it carries the top border. */
export function ListRow({
    index,
    label,
    meta,
    className,
}: {
    index?: string
    label: React.ReactNode
    meta?: React.ReactNode
    className?: string
}) {
    return (
        <li className={cn("flex items-baseline gap-4 border-b py-3.5 text-sm", className)}>
            {index && <span className="min-w-4 font-mono text-2xs text-muted-foreground">{index}</span>}
            <span className="min-w-0 font-medium">{label}</span>
            {meta && <span className="label-mono ml-auto text-right whitespace-nowrap">{meta}</span>}
        </li>
    )
}

export function ListRows({ className, ...props }: React.ComponentProps<"ol">) {
    return <ol className={cn("border-t", className)} {...props} />
}
