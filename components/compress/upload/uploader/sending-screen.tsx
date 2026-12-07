"use client"

import { AppWindow } from "lucide-react"

import { CompressionSteps, Step } from "@/components/compress/compression-steps"
import { FileSummary } from "@/components/compress/file-summary"
import { Readout } from "@/components/compress/readout"
import { ToolHero, ToolLayout } from "@/components/compress/tool-layout"
import { Alert, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge, BadgeDot } from "@/components/ui/badge"
import { Card } from "@/components/ui/card"
import { formatBytes, formatEta } from "@/lib/format"
import { useRate } from "@/lib/hooks/use-rate"
import { CancelDialog } from "./cancel-dialog"
import { CardFooterRow, useFileInfo } from "./shared"
import { UploaderContext } from "./uploader-context"

type Phase = "creating" | "uploading" | "confirming"

/** Real upload % while the XHR runs; null before it starts (nothing to show yet), 100 once confirming. */
function useUploadPercent(): number | null {
    return UploaderContext.useSelector((snapshot) => {
        if (snapshot.matches("confirming")) return 100
        if (snapshot.matches("uploading")) return snapshot.context.uploadedPercent
        return null
    })
}

// Leaf components: UPLOAD_PROGRESS fires many times a second, only these re-render on it.
function UploadReadout({ size }: { size: number }) {
    const percent = useUploadPercent()
    const rate = useRate(percent, size)
    const legend = rate ? `${formatBytes(rate.perSecond)}/s · ${formatEta(rate.secondsLeft)} restantes` : null
    return <Readout label="Envio do vídeo" value={percent} placeholder="Preparando" legend={legend} tone="default" />
}

function UploadStep({ size, sizeLabel }: { size: number; sizeLabel: string }) {
    const percent = useUploadPercent()
    const sent = percent === null ? null : (percent / 100) * size
    return (
        <Step
            state="active"
            title="Enviando"
            meta={sent === null ? "Preparando o envio" : `${formatBytes(sent)} de ${sizeLabel}`}
            value={percent === null ? undefined : `${Math.round(percent)}%`}
        />
    )
}

export function SendingScreen() {
    const { name, size, sizeLabel, meta, preset, compressionId } = useFileInfo()
    const phase = UploaderContext.useSelector((snapshot): Phase =>
        snapshot.matches("uploading") ? "uploading" : snapshot.matches("confirming") ? "confirming" : "creating"
    )

    return (
        <ToolLayout
            hero={
                <ToolHero
                    eyebrow="Passo 2 de 3 · Envio"
                    title={
                        <>
                            Enviando
                            <br /> seu vídeo.
                        </>
                    }
                    lead="Assim que ele chegar no servidor, a gente começa a comprimir."
                >
                    <Alert className="mt-6 md:mt-10">
                        <AppWindow />
                        <AlertContent>
                            <AlertTitle>Deixe esta aba aberta</AlertTitle>
                            <AlertDescription>
                                Se fechar ou recarregar a aba, o envio é interrompido. Depois que o vídeo subir, pode sair.
                            </AlertDescription>
                        </AlertContent>
                    </Alert>
                </ToolHero>
            }
        >
            <Card>
                <FileSummary
                    name={name}
                    meta={meta}
                    badge={
                        <Badge variant="outline">
                            <BadgeDot />
                            Enviando
                        </Badge>
                    }
                />
                <div className="mt-6">
                    <UploadReadout size={size} />
                </div>
                <CompressionSteps className="mt-6">
                    {phase === "confirming" ? (
                        <Step state="active" title="Confirmando o envio" meta={`${sizeLabel} recebidos`} value="100%" />
                    ) : (
                        <UploadStep size={size} sizeLabel={sizeLabel} />
                    )}
                    <Step state="pending" title="Comprimir" meta={`FFmpeg · preset ${preset}`} />
                    <Step state="pending" title="Pronto para baixar" meta="Link de download gerado ao final" />
                </CompressionSteps>
                <CardFooterRow id={compressionId}>
                    <CancelDialog fileName={name} sizeLabel={sizeLabel} />
                </CardFooterRow>
            </Card>
        </ToolLayout>
    )
}
