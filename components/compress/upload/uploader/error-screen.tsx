"use client"

import { CircleAlert, Copy, RotateCcw, Upload } from "lucide-react"
import { toast } from "sonner"

import { CompressionSteps, Step } from "@/components/compress/compression-steps"
import { FileSummary } from "@/components/compress/file-summary"
import { ToolHero, ToolLayout } from "@/components/compress/tool-layout"
import { Alert, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { CardFooterRow, useFileInfo } from "./shared"
import { UploaderContext } from "./uploader-context"

/** Where the run stopped: the upload (create, PUT, confirm) or the compression itself. */
function useFailedStep(): "upload" | "compression" {
    return UploaderContext.useSelector((snapshot) => snapshot.context.failedStep ?? "upload")
}

const COPY = {
    upload: {
        title: "Não deu pra enviar.",
        lead: "O vídeo não chegou ao servidor. Confira a conexão e tente de novo.",
        alert: "O envio foi interrompido",
    },
    compression: {
        title: "Não deu pra comprimir.",
        lead: "O envio funcionou, mas a compressão parou no caminho. Veja o motivo e tente de novo.",
        alert: "A compressão não terminou",
    },
} as const

export function ErrorScreen() {
    const actorRef = UploaderContext.useActorRef()
    const { name, sizeLabel, meta, preset, compressionId } = useFileInfo()
    const error = UploaderContext.useSelector((snapshot) => snapshot.context.error)
    const step = useFailedStep()
    const lastPercent = UploaderContext.useSelector((snapshot) => snapshot.context.compressedPercent)
    const copy = COPY[step]

    async function copyId() {
        if (!compressionId) return
        try {
            await navigator.clipboard.writeText(compressionId)
            toast.success("ID copiado.")
        } catch {
            toast.error("Não foi possível copiar o ID.")
        }
    }

    return (
        <ToolLayout
            hero={<ToolHero eyebrow={`Falhou · preset ${preset}`} eyebrowTone="destructive" title={copy.title} lead={copy.lead} />}
        >
            <Card>
                <FileSummary name={name} meta={meta} badge={<Badge variant="destructive">Falhou</Badge>} />
                <Alert variant="destructive" className="mt-5">
                    <CircleAlert />
                    <AlertContent>
                        <AlertTitle>{copy.alert}</AlertTitle>
                        <AlertDescription>{error ?? "Não foi possível concluir a compressão. Tente novamente."}</AlertDescription>
                    </AlertContent>
                </Alert>
                <CompressionSteps className="mt-5 border-t-0 pt-0">
                    {step === "upload" ? (
                        <>
                            <Step state="failed" title="Envio interrompido" meta={sizeLabel} />
                            <Step state="pending" title="Comprimir" meta={`FFmpeg · preset ${preset}`} />
                        </>
                    ) : (
                        <>
                            <Step state="done" title="Vídeo enviado" meta={`${sizeLabel} recebidos`} value="100%" />
                            <Step
                                state="failed"
                                title="Compressão interrompida"
                                meta={`FFmpeg · preset ${preset}`}
                                value={lastPercent === null ? undefined : `${lastPercent}%`}
                            />
                        </>
                    )}
                    <Step state="pending" title="Pronto para baixar" meta="Nenhum arquivo gerado" />
                </CompressionSteps>
                <CardFooterRow id={compressionId}>
                    {compressionId && (
                        <Button variant="ghost" size="sm" onClick={copyId}>
                            <Copy />
                            Copiar ID
                        </Button>
                    )}
                </CardFooterRow>
                <div className="mt-5 grid gap-2 md:grid-cols-[1.2fr_1fr]">
                    <Button size="lg" onClick={() => actorRef.send({ type: "RETRY" })}>
                        <RotateCcw />
                        Tentar de novo
                    </Button>
                    <Button variant="outline" size="lg" onClick={() => actorRef.send({ type: "RESET" })}>
                        <Upload />
                        Escolher outro vídeo
                    </Button>
                </div>
            </Card>
        </ToolLayout>
    )
}
