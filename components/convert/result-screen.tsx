"use client"

import { Clock, Download, RotateCcw } from "lucide-react"

import { GestureWord } from "@/components/tool/gesture-word"
import { ToolHero } from "@/components/tool/tool-layout"
import { Button } from "@/components/ui/button"
import { ConverterContext } from "./converter-context"

// Interim "Pronto" (phase 4): download + "Converter outro" + the 24h notice.
// Phase 5 adds the preview, the size stats and the media-specific rows (C05/C06).

export function ResultHero({ enter }: { enter: boolean }) {
    const target = ConverterContext.useSelector((snapshot) => snapshot.context.params.target)
    const output = ConverterContext.useSelector((snapshot) => snapshot.context.job?.outputFilename)
    return (
        <ToolHero
            enter={enter}
            eyebrow="Pronto"
            title={
                <>
                    Pronto em{" "}
                    <GestureWord animate delay={enter ? 600 : 450} className="font-mono tracking-[-0.07em]">
                        {target}
                    </GestureWord>
                    .
                </>
            }
            lead={output ? `${output} já pode ser baixado.` : undefined}
        />
    )
}

export function ResultCard({ onConvertAnother }: { onConvertAnother: () => void }) {
    const actorRef = ConverterContext.useActorRef()
    const target = ConverterContext.useSelector((snapshot) => snapshot.context.params.target)
    const downloading = ConverterContext.useSelector((snapshot) => snapshot.matches("downloading"))
    return (
        <div className="flex flex-col gap-4">
            <div className="grid gap-2.5 md:grid-cols-[1fr_auto]">
                <Button variant="signal" size="lg" disabled={downloading} onClick={() => actorRef.send({ type: "DOWNLOAD" })}>
                    <Download />
                    {downloading ? "Gerando o link…" : `Baixar ${target}`}
                </Button>
                <Button variant="outline" size="lg" onClick={onConvertAnother}>
                    <RotateCcw />
                    Converter outro
                </Button>
            </div>
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
                <Clock className="size-4" />
                Disponível por 24h
            </p>
        </div>
    )
}
