"use client"

import { Cloud, RefreshCw, WifiOff } from "lucide-react"

import { CompressionSteps, Step } from "@/components/compress/compression-steps"
import { FileSummary } from "@/components/tool/file-summary"
import { Readout } from "@/components/tool/readout"
import { ToolHero } from "@/components/tool/tool-layout"
import { Alert, AlertActions, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge, BadgeDot } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatEta } from "@/lib/format"
import { useRate, useSecondsSinceMount } from "@/lib/hooks/use-rate"
import { cn } from "@/lib/utils"
import { CardFooterRow } from "@/components/tool/card-footer-row"
import { useFileInfo } from "./shared"
import { UploaderContext } from "./uploader-context"

/**
 * What the SSE said last: QUEUED until a worker claims the job, then PROCESSING
 * with a real % (null until the worker reports the first one).
 */
function useCompressionProgress() {
    const queued = UploaderContext.useSelector((snapshot) => snapshot.context.streamStatus === "QUEUED")
    const percent = UploaderContext.useSelector((snapshot) => snapshot.context.progress)
    return { queued, percent }
}

function LiveReadout() {
    const { queued, percent } = useCompressionProgress()
    const rate = useRate(percent, 100)
    return (
        <Readout
            label="Compressão do vídeo"
            value={percent}
            placeholder={queued ? "Na fila" : "Iniciando"}
            legend={percent === null ? null : rate ? `${formatEta(rate.secondsLeft)} restantes` : "FFmpeg · processando"}
            tone="signal"
        />
    )
}

function StaleReadout() {
    const { percent } = useCompressionProgress()
    const seconds = useSecondsSinceMount()
    return (
        <Readout
            label="Compressão do vídeo"
            value={percent}
            placeholder="Sem conexão"
            legend={`Última leitura · há ${seconds} s`}
            tone="signal"
            stale
        />
    )
}

function CompressStep({ reconnecting, preset }: { reconnecting: boolean; preset: string }) {
    const { queued, percent } = useCompressionProgress()
    return (
        <Step
            state="active"
            title="Comprimindo"
            meta={reconnecting ? "Aguardando a conexão voltar" : queued ? "Na fila do servidor" : `FFmpeg · preset ${preset}`}
            value={percent === null ? undefined : `${percent}%`}
        />
    )
}

function useReconnecting() {
    return UploaderContext.useSelector((snapshot) => snapshot.matches({ processing: "reconnecting" }))
}

/** Comprimindo, text column. The lead changes while the connection is down. */
export function CompressingHero({ enter }: { enter: boolean }) {
    const reconnecting = useReconnecting()
    return (
        <ToolHero
            enter={enter}
            eyebrow="Passo 2 de 3 · Compressão"
            title={
                <>
                    Comprimindo
                    <br /> seu vídeo.
                </>
            }
            lead={
                reconnecting
                    ? "Sua internet caiu, mas o vídeo já está com a gente e continua sendo comprimido."
                    : "Leva só alguns instantes."
            }
        />
    )
}

/** Comprimindo, card content: file, live compression readout, steps. */
export function CompressingCard() {
    const { name, sizeLabel, meta, preset, compressionId } = useFileInfo()
    const { queued } = useCompressionProgress()
    const reconnecting = useReconnecting()
    const actorRef = UploaderContext.useActorRef()

    return (
        <>
            <FileSummary
                name={name}
                meta={meta}
                badge={
                    queued ? (
                        <Badge variant="outline">
                            <BadgeDot />
                            Na fila
                        </Badge>
                    ) : (
                        <Badge variant="signal">
                            <BadgeDot />
                            Comprimindo
                        </Badge>
                    )
                }
            />
            {reconnecting && (
                <Alert className="mt-5 animate-enter">
                    <WifiOff />
                    <AlertContent>
                        <AlertTitle>Sem conexão</AlertTitle>
                        <AlertDescription>
                            Assim que a internet voltar, esta tela atualiza sozinha. Não precisa enviar de novo.
                        </AlertDescription>
                        <AlertActions>
                            <Button variant="outline" size="sm" onClick={() => actorRef.send({ type: "RECONNECT" })}>
                                <RefreshCw />
                                Tentar agora
                            </Button>
                        </AlertActions>
                    </AlertContent>
                </Alert>
            )}
            <div className="mt-6">{reconnecting ? <StaleReadout /> : <LiveReadout />}</div>
            <CompressionSteps className="mt-6">
                <Step state="done" title="Vídeo enviado" meta={`${sizeLabel} recebidos`} value="100%" />
                <CompressStep reconnecting={reconnecting} preset={preset} />
                <Step state="pending" title="Pronto para baixar" meta="Link de download gerado ao final" />
            </CompressionSteps>
            <CardFooterRow id={compressionId} />
        </>
    )
}

/** Comprimindo, below the card on phones and tablets. */
export function CompressingAfter({ className }: { className?: string }) {
    return (
        <Alert variant="muted" className={cn("@4xl:hidden", className)}>
            <Cloud />
            <AlertContent>
                <AlertTitle>Pode trocar de app</AlertTitle>
                <AlertDescription>
                    A compressão roda no nosso servidor. Quando você voltar, esta tela já estará atualizada.
                </AlertDescription>
            </AlertContent>
        </Alert>
    )
}
