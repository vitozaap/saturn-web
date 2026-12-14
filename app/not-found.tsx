import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftRight, Expand, FileQuestion } from "lucide-react"

import { AppMain } from "@/components/app-main"
import { AppShell } from "@/components/app-shell/app-shell"
import { AuthHeading } from "@/components/auth/auth-panel"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export const metadata: Metadata = { title: "Página não encontrada" }

/**
 * Any unknown URL, and notFound() from a page (a pair the API dropped). It sits
 * at the root, outside the (app) group, so it brings the sidebar shell itself.
 * Same card as the error screens.
 */
export default function NotFound() {
    return (
        <AppShell>
            <AppMain className="flex justify-center">
                <div className="flex w-full max-w-[480px] items-center px-10 py-24 max-md:items-start max-md:px-4 max-md:py-8">
                    <Card size="lg" className="w-full max-md:p-6">
                        <AuthHeading
                            icon={FileQuestion}
                            title="Essa página não existe"
                            description="O link pode estar errado ou a página mudou de lugar. As ferramentas continuam aqui."
                        />
                        <div className="mt-7 flex flex-col gap-3">
                            <Link href="/" className={buttonVariants({ size: "lg", className: "w-full" })}>
                                <Expand />
                                Comprimir um vídeo
                            </Link>
                            <Link
                                href="/converter"
                                className={buttonVariants({ size: "lg", variant: "outline", className: "w-full" })}
                            >
                                <ArrowLeftRight />
                                Converter um arquivo
                            </Link>
                        </div>
                    </Card>
                </div>
            </AppMain>
        </AppShell>
    )
}
