"use client"

import { Clock, Download, RotateCcw } from "lucide-react"

import { BeforeAfter } from "@/components/compress/before-after"
import { ComparePreview } from "@/components/compress/compare-preview"
import { GestureWord } from "@/components/compress/gesture-word"
import { Stat, StatGrid } from "@/components/compress/stat"
import { ToolHero } from "@/components/compress/tool-layout"
import { Button } from "@/components/ui/button"
import { formatBytes, sizeDelta } from "@/lib/format"
import { useCountUp } from "@/lib/hooks/use-count-up"
import { useFileInfo } from "./shared"
import { UploaderContext } from "./uploader-context"

/** Sizes from the final SSE event; the local file size is the fallback for the original. */
function useResult() {
    const { name, size, preset } = useFileInfo()
    const compression = UploaderContext.useSelector((snapshot) => snapshot.context.compression)
    const source = compression?.sourceSize ? Number(compression.sourceSize) : size
    const output = compression?.outputSize ? Number(compression.outputSize) : null
    const delta = sizeDelta(compression?.ratio ?? null)
    const lighter = delta !== null && !delta.inflated && delta.percent > 0
    return { name, preset, source, output, delta, lighter }
}

/** Pronto, text column: the saving as the gesture word, pressed into its capsule at 450ms. */
export function ResultHero({ enter }: { enter: boolean }) {
    const { name, preset, source, output, delta, lighter } = useResult()
    return (
        <ToolHero
            enter={enter}
            eyebrow={`Pronto · preset ${preset}`}
            title={
                lighter && delta ? (
                    <>
                        <GestureWord animate delay={enter ? 600 : 450} className="font-mono tracking-[-0.07em]">
                            {delta.percent}%
                        </GestureWord>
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
                    {output === null ? " está pronto para baixar." : ` foi de ${formatBytes(source)} para ${formatBytes(output)}.`}
                    {!lighter && output !== null && " Ele já estava bem otimizado: vale ficar com o original."}
                </>
            }
        />
    )
}

/** The saving counts up once, together with the before/after bars (from 360ms). */
function SavingStat({ source, output, lighter }: { source: number; output: number; lighter: boolean }) {
    const saved = useCountUp(Math.abs(source - output), { delay: 0.36 })
    return (
        <Stat
            className="max-md:hidden"
            label={lighter ? "Economia" : "Diferença"}
            value={`${lighter ? "" : "+"}${formatBytes(saved)}`}
        />
    )
}

/** Pronto, card content (flush card): before/after preview, sizes, download. */
export function ResultCard({ before, after, duration }: { before: string | null; after: string | null; duration: number | null }) {
    const actorRef = UploaderContext.useActorRef()
    const { name, source, output, lighter } = useResult()
    const downloading = UploaderContext.useSelector((snapshot) => snapshot.matches("downloading"))

    return (
        <>
            <ComparePreview before={before} after={after} beforeSize={source} afterSize={output} duration={duration} name={name} />
            <div className="flex flex-col gap-6 p-4 md:p-6">
                {output !== null && (
                    <>
                        <StatGrid className="grid-cols-2 md:grid-cols-3">
                            <Stat label="Original" value={formatBytes(source)} />
                            <Stat label="Comprimido" value={formatBytes(output)} />
                            <SavingStat source={source} output={output} lighter={lighter} />
                        </StatGrid>
                        <BeforeAfter before={source} after={output} fillIn />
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
        </>
    )
}
