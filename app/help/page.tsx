import type { Metadata } from "next"
import Link from "next/link"
import { Clock } from "lucide-react"

import { AppMain } from "@/components/app-main"
import { ListRow, ListRows } from "@/components/compress/list-row"
import { ToolHero, ToolLayout } from "@/components/compress/tool-layout"
import { Alert, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export const metadata: Metadata = {
    title: "Como funciona",
    description: "Três passos para comprimir seu vídeo: escolha o arquivo, a gente comprime na nuvem e você baixa na hora.",
}

export default function Help() {
    return (
        <AppMain>
            <ToolLayout
                hero={
                    <ToolHero
                        eyebrow="Como funciona"
                        title="Três passos. Nenhuma complicação."
                        lead="Sem instalar nada e sem criar conta. Você escolhe o vídeo, a gente comprime na nuvem e você baixa."
                    />
                }
            >
                <Card>
                    <ListRows>
                        <ListRow index="01" label="Escolha o vídeo" meta="até 500 MB" />
                        <ListRow index="02" label="Escolha o nível de compressão" meta="low · mid · high" />
                        <ListRow index="03" label="A gente comprime na nuvem" meta="ffmpeg" />
                        <ListRow index="04" label="Baixe o resultado" meta="na hora" />
                    </ListRows>
                    <Alert variant="muted" className="mt-6">
                        <Clock />
                        <AlertContent>
                            <AlertTitle>Disponível por 24h</AlertTitle>
                            <AlertDescription>
                                Depois de um dia, o vídeo enviado e o comprimido são apagados do servidor.
                            </AlertDescription>
                        </AlertContent>
                    </Alert>
                    <Link href="/" className={buttonVariants({ size: "lg", className: "mt-6 w-full" })}>
                        Comprimir um vídeo
                    </Link>
                </Card>
            </ToolLayout>
        </AppMain>
    )
}
