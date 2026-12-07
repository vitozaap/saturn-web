import type { Metadata } from "next"
import Link from "next/link"
import { FileVideo } from "lucide-react"

import { AppMain } from "@/components/app-main"
import { ListRow, ListRows } from "@/components/compress/list-row"
import { ToolHero, ToolLayout } from "@/components/compress/tool-layout"
import { Alert, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"

export const metadata: Metadata = {
    title: "Formatos",
    description: "MP4, MOV, WEBM, MKV e AVI até 500 MB. A saída vem no mesmo formato do arquivo enviado, só que mais leve.",
}

export default function Formats() {
    return (
        <AppMain>
            <ToolLayout
                hero={
                    <ToolHero
                        eyebrow="Formatos"
                        title="O que entra no Proteu."
                        lead="Vídeos de até 500 MB. A saída vem no mesmo formato do arquivo enviado, só que mais leve."
                    />
                }
            >
                <Card>
                    <ListRows>
                        <ListRow label="Roda em todo lugar: celular, web, WhatsApp, TV" meta=".mp4" />
                        <ListRow label="O formato das gravações do iPhone e do Mac" meta=".mov" />
                        <ListRow label="Feito pra sites e vídeos embutidos" meta=".webm" />
                        <ListRow label="Comum em gravações de tela e arquivos longos" meta=".mkv" />
                        <ListRow label="Formato antigo, ainda aceito" meta=".avi" />
                    </ListRows>
                    <Alert variant="muted" className="mt-6">
                        <FileVideo />
                        <AlertContent>
                            <AlertTitle>Outros formatos também</AlertTitle>
                            <AlertDescription>
                                M4V, MPG, OGV e 3GP costumam funcionar. A checagem lê o conteúdo do arquivo, não só a extensão.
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
