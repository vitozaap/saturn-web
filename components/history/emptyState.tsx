import Link from "next/link"
import { Film, Search } from "lucide-react"

import { Button, buttonVariants } from "../ui/button"
import { Empty, EmptyContent, EmptyDescription, EmptyHeader, EmptyMedia, EmptyTitle } from "../ui/empty"

export function HistoryEmpty({ className }: { className?: string }) {
    return (
        <Empty className={className}>
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <Film />
                </EmptyMedia>
                <EmptyTitle>Nenhum arquivo por aqui</EmptyTitle>
                <EmptyDescription>
                    O que você comprimir ou converter aparece aqui, inclusive o que falhou ou expirou.
                </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="flex-row flex-wrap justify-center">
                <Link href="/" className={buttonVariants()}>
                    Comprimir um vídeo
                </Link>
                <Link href="/converter" className={buttonVariants({ variant: "outline" })}>
                    Converter um arquivo
                </Link>
            </EmptyContent>
        </Empty>
    )
}

export function HistoryNoMatch({ onClear, className }: { onClear: () => void; className?: string }) {
    return (
        <Empty className={className}>
            <EmptyHeader>
                <EmptyMedia variant="icon">
                    <Search />
                </EmptyMedia>
                <EmptyTitle>Nada encontrado</EmptyTitle>
                <EmptyDescription>Nenhum arquivo com esse nome, ferramenta ou status.</EmptyDescription>
            </EmptyHeader>
            <EmptyContent>
                <Button variant="outline" onClick={onClear}>
                    Limpar filtros
                </Button>
            </EmptyContent>
        </Empty>
    )
}
