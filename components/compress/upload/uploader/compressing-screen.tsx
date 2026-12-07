"use client"

import { Cloud, RefreshCw, WifiOff } from "lucide-react"

import { CompressionSteps, Step } from "@/components/compress/compression-steps"
import { FileSummary } from "@/components/compress/file-summary"
import { Readout } from "@/components/compress/readout"
import { ToolHero, ToolLayout } from "@/components/compress/tool-layout"
import { Alert, AlertActions, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge, BadgeDot } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { formatEta } from "@/lib/format"
import { useRate, useSecondsSinceMount } from "@/lib/hooks/use-rate"
import { CardFooterRow, useFileInfo } from "./shared"
import { UploaderContext } from "./uploader-context"

/**
 * What the SSE said last: QUEUED until a worker claims the job, then PROCESSING
 * with a real % (null until the worker reports the first one).
 */
function useCompressionProgress() {
    const queued = UploaderContext.useSelector((snapshot) => snapshot.context.streamStatus === "QUEUED")
    const percent = UploaderContext.useSelector((snapshot) => snapshot.context.compressedPercent)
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

export function CompressingScreen() {
    const { name, sizeLabel, meta, preset, compressionId } = useFileInfo()
    const { queued } = useCompressionProgress()
    const reconnecting = UploaderContext.useSelector((snapshot) => snapshot.matches({ compressing: "reconnecting" }))
    const actorRef = UploaderContext.useActorRef()

    return (
        <ToolLayout
            hero={
                <ToolHero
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
            }
        >
            <Card>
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
                    <Alert className="mt-5">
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
            </Card>
            <Alert variant="muted" className="lg:hidden">
                <Cloud />
                <AlertContent>
                    <AlertTitle>Pode trocar de app</AlertTitle>
                    <AlertDescription>
                        A compressão roda no nosso servidor. Quando você voltar, esta tela já estará atualizada.
                    </AlertDescription>
                </AlertContent>
            </Alert>
        </ToolLayout>
    )
}
