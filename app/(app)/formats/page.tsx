import type { Metadata } from "next"
import Link from "next/link"
import { FileVideo, Upload } from "lucide-react"

import { AppMain } from "@/components/app-main"
import { Stat } from "@/components/tool/stat"
import { ToolHero, ToolLayout } from "@/components/tool/tool-layout"
import { Alert, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { pageMetadata } from "@/lib/site"

export const metadata: Metadata = pageMetadata({
    title: "Formatos aceitos",
    description:
        "MP4, MOV, WEBM, MKV e AVI até 500 MB. A compressão entrega MP4, que abre em qualquer lugar; o conversor troca vídeo e imagem de formato.",
    path: "/formats",
})

const FORMATS = [
    { ext: ".mp4", name: "MP4", description: "Roda em todo lugar: celular, web, WhatsApp, TV.", common: true },
    { ext: ".mov", name: "QuickTime", description: "O formato das gravações do iPhone e do Mac." },
    { ext: ".webm", name: "WebM", description: "Feito para sites e vídeos embutidos." },
    { ext: ".mkv", name: "Matroska", description: "Comum em gravações de tela e arquivos longos." },
    { ext: ".avi", name: "AVI", description: "Formato antigo, ainda aceito." },
]

const IMAGE_FORMATS = [".jpg", ".png", ".webp", ".heic", ".avif"]

/** Canvas frames 16 (HZyrGO8k2n desktop, e92QUtn8su mobile). Only the hero and its card enter. */
export default function Formats() {
    return (
        <AppMain>
            <ToolLayout
                hero={
                    <ToolHero
                        eyebrow="Formatos"
                        title={
                            <>
                                O que entra
                                <br className="hidden md:block" /> no Proteu.
                            </>
                        }
                        lead="Os formatos de vídeo mais comuns, até 500 MB. A compressão entrega o vídeo em MP4, o formato que abre em qualquer celular, computador e no WhatsApp."
                    >
                        {/* On phones the stats sit right under the lead, without the rule. */}
                        <div className="mt-6 flex gap-8 @4xl:mt-10 @4xl:gap-10 @4xl:border-t @4xl:pt-6">
                            <Stat
                                className="p-0 md:p-0"
                                label="Tamanho máximo"
                                value="500 MB"
                                caption={
                                    <>
                                        <span className="hidden md:inline">por vídeo, </span>sem conta
                                    </>
                                }
                            />
                            <Stat
                                className="p-0 md:p-0"
                                label="Saída"
                                value="MP4"
                                caption={
                                    <Link
                                        href="/converter"
                                        className="font-medium text-foreground underline decoration-input underline-offset-[3px] hover:decoration-foreground"
                                    >
                                        ou converta
                                    </Link>
                                }
                            />
                        </div>
                    </ToolHero>
                }
            >
                <Card>
                    <div className="mb-1.5 flex items-baseline justify-between gap-4">
                        <h2 className="text-sm font-medium tracking-tight">Vídeo</h2>
                        <span className="label-mono">
                            5 <span className="hidden md:inline">formatos </span>principais
                        </span>
                    </div>
                    <ul>
                        {FORMATS.map(({ ext, name, description, common }) => (
                            <li
                                key={ext}
                                className="grid grid-cols-[64px_minmax(0,1fr)] items-start gap-4 border-t py-4 md:grid-cols-[88px_minmax(0,1fr)_auto] md:items-center"
                            >
                                <span className="font-mono text-sm font-medium">{ext}</span>
                                <div className="min-w-0">
                                    <p className="flex flex-wrap items-center gap-2 text-sm font-medium">
                                        {name}
                                        {common && <Badge className="md:hidden">Mais comum</Badge>}
                                    </p>
                                    <p className="mt-0.5 text-xs text-pretty text-muted-foreground">{description}</p>
                                </div>
                                {common && <Badge className="max-md:hidden">Mais comum</Badge>}
                            </li>
                        ))}
                    </ul>
                    <Alert variant="muted" className="mt-5">
                        <FileVideo />
                        <AlertContent>
                            <AlertTitle>Outros formatos também</AlertTitle>
                            <AlertDescription>
                                M4V, MPG, OGV e 3GP costumam funcionar. A checagem lê o conteúdo do arquivo, não só a extensão.
                            </AlertDescription>
                        </AlertContent>
                    </Alert>
                    <Link href="/" className={buttonVariants({ size: "lg", className: "mt-6 w-full" })}>
                        <Upload />
                        Escolher um vídeo
                    </Link>
                </Card>
            </ToolLayout>

            <section
                aria-labelledby="imagens"
                className="grid gap-5 border-t px-4 pt-10 pb-12 md:px-gutter md:pt-14 md:pb-[72px] @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] @4xl:gap-14"
            >
                <div>
                    <p className="label-mono">No conversor</p>
                    <h2 id="imagens" className="mt-3 text-xl font-semibold tracking-[-0.03em] md:text-3xl">
                        Imagens também.
                    </h2>
                    <p className="mt-3 max-w-[400px] text-sm leading-normal text-pretty text-muted-foreground">
                        Fotos já dá pra{" "}
                        <Link
                            href="/converter"
                            className="font-medium text-foreground underline decoration-input underline-offset-[3px] hover:decoration-foreground"
                        >
                            converter
                        </Link>{" "}
                        de um formato para outro. Comprimir e redimensionar fotos chegam em breve.
                    </p>
                </div>
                <ul aria-label="Formatos de imagem" className="flex flex-wrap content-start gap-2 @4xl:pt-[30px]">
                    {IMAGE_FORMATS.map((ext) => (
                        <li key={ext}>
                            <Badge variant="outline">{ext}</Badge>
                        </li>
                    ))}
                </ul>
            </section>
        </AppMain>
    )
}
