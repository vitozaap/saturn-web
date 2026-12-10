/** Bottom row of the process cards: the job ID on the left, one optional action on the right. */
export function CardFooterRow({ id, children }: { id: string | null; children?: React.ReactNode }) {
    if (!id && !children) return null
    return (
        <div className="mt-2 flex min-h-8 items-center gap-3 border-t pt-[18px]">
            {id && <span className="truncate font-mono text-2xs text-muted-foreground">ID {id}</span>}
            <div className="ml-auto shrink-0">{children}</div>
        </div>
    )
}
