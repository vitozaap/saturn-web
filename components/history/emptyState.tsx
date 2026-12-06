import Link from "next/link"
import { Film, Search } from "lucide-react"

import { Button, buttonVariants } from "../ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty"

export function HistoryEmpty() {
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <Film />
                </EmptyMedia>
                <EmptyTitle>Nenhum vídeo por aqui</EmptyTitle>
                <EmptyDescription>
                    Os vídeos que você comprimir aparecem aqui, inclusive os que falharam ou expiraram.
                </EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                <Link href="/" className={buttonVariants()}>
                    Comprimir um vídeo
                </Link>
            </EmptyContent>
        </Empty>
    )
}

export function HistoryNoMatch({ onClear }: { onClear: () => void }) {
    return (
        <Empty>
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <Search />
                </EmptyMedia>
                <EmptyTitle>Nada encontrado</EmptyTitle>
                <EmptyDescription>Nenhum vídeo com esse nome ou status.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                <Button variant="outline" onClick={onClear}>
                    Limpar filtros
                </Button>
            </EmptyContent>
        </Empty>
    )
}
