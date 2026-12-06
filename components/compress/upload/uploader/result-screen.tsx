"use client"

import { Clock, Download, RotateCcw } from "lucide-react"

import { BeforeAfter } from "@/components/compress/before-after"
import { GestureWord } from "@/components/compress/gesture-word"
import { Stat, StatGrid } from "@/components/compress/stat"
import { ToolHero, ToolLayout } from "@/components/compress/tool-layout"
import { VideoPreview } from "@/components/compress/video-preview"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatBytes, formatDuration, sizeDelta } from "@/lib/format"
import { useFileInfo } from "./shared"
import { UploaderContext } from "./uploader-context"

export function ResultScreen({ poster, duration }: { poster: string | null; duration: number | null }) {
    const actorRef = UploaderContext.useActorRef()
    const { name, size, preset } = useFileInfo()
    const compression = UploaderContext.useSelector((snapshot) => snapshot.context.compression)
    const downloading = UploaderContext.useSelector((snapshot) => snapshot.matches("downloading"))

    // Sizes come from the final SSE event; the local file size is the fallback for the original.
    const source = compression?.sourceSize ? Number(compression.sourceSize) : size
    const output = compression?.outputSize ? Number(compression.outputSize) : null
    const delta = sizeDelta(compression?.ratio ?? null)
    const lighter = delta !== null && !delta.inflated && delta.percent > 0

    return (
        <ToolLayout
            hero={
                <ToolHero
                    eyebrow={`Pronto · preset ${preset}`}
                    title={
                        lighter ? (
                            <>
                                <GestureWord className="font-mono tracking-[-0.07em]">{delta.percent}%</GestureWord>
                                <br /> mais leve.
                            </>
                        ) : output === null ? (
                            "Seu vídeo está pronto."
                        ) : (
                            "Esse já estava leve."
                        )
                    }
                    lead={
                        <>
                            <span className="text-foreground">{name}</span>
                            {output === null
                                ? " está pronto para baixar."
                                : ` foi de ${formatBytes(source)} para ${formatBytes(output)}.`}
                            {!lighter && output !== null && " Ele já estava bem otimizado: vale ficar com o original."}
                        </>
                    }
                />
            }
        >
            <Card size="flush">
                <VideoPreview poster={poster} duration={formatDuration(duration ?? 0)} alt={`Quadro de ${name}`} />
                <div className="flex flex-col gap-6 p-4 md:p-6">
                    {output !== null && (
                        <>
                            <StatGrid className="grid-cols-2 md:grid-cols-3">
                                <Stat label="Original" value={formatBytes(source)} />
                                <Stat label="Comprimido" value={formatBytes(output)} />
                                <Stat
                                    className="max-md:hidden"
                                    label={lighter ? "Economia" : "Diferença"}
                                    value={`${lighter ? "" : "+"}${formatBytes(Math.abs(source - output))}`}
                                />
                            </StatGrid>
                            <BeforeAfter before={source} after={output} />
                        </>
                    )}
                    <div className="flex flex-col gap-2 md:flex-row">
                        <Button
                            variant="signal"
                            size="lg"
                            className="md:flex-1"
                            disabled={downloading}
                            onClick={() => actorRef.send({ type: "DOWNLOAD" })}
                        >
                            <Download />
                            {downloading ? "Gerando o link…" : "Baixar vídeo"}
                        </Button>
                        <Button variant="outline" size="lg" onClick={() => actorRef.send({ type: "RESET" })}>
                            <RotateCcw />
                            Comprimir outro
                        </Button>
                    </div>
                    <p className="-mt-2 flex items-center gap-1.5 text-xs text-muted-foreground">
                        <Clock className="size-3.5" />
                        Disponível por 24h. Depois disso, o arquivo é apagado.
                    </p>
                </div>
            </Card>
        </ToolLayout>
    )
}
