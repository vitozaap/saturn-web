"use client"

import { CircleAlert, RotateCcw, Upload } from "lucide-react"

import { ToolHero } from "@/components/tool/tool-layout"
import { Alert, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import type { DetectedFile } from "@/lib/media"
import { ConverterContext } from "./converter-context"

// Interim "Falhou" (phase 4): the reason from the machine, retry or another
// file. Phase 6 maps worker errors to specific copy (silent video → audio…).

const COPY = {
    upload: {
        title: "Não deu pra enviar.",
        lead: "A conexão caiu no meio do envio. Tente de novo.",
        alert: "O envio foi interrompido",
    },
    processing: {
        title: "Não deu pra converter.",
        lead: "O envio funcionou, mas a conversão parou no caminho. Veja o motivo e tente de novo.",
        alert: "A conversão não terminou",
    },
}

function useStep() {
    return ConverterContext.useSelector((snapshot) => snapshot.context.failedStep ?? "upload")
}

export function ErrorHero({ enter, detected }: { enter: boolean; detected: DetectedFile }) {
    const target = ConverterContext.useSelector((snapshot) => snapshot.context.params.target)
    const copy = COPY[useStep()]
    return (
        <ToolHero
            enter={enter}
            eyebrow={`Falhou · ${detected.format} → ${target}`}
            eyebrowTone="destructive"
            title={copy.title}
            lead={copy.lead}
        />
    )
}

export function ErrorCard({ onChooseAnother }: { onChooseAnother: () => void }) {
    const actorRef = ConverterContext.useActorRef()
    const error = ConverterContext.useSelector((snapshot) => snapshot.context.error)
    const copy = COPY[useStep()]
    return (
        <div className="flex flex-col gap-4">
            <Alert variant="destructive">
                <CircleAlert />
                <AlertContent>
                    <AlertTitle>{copy.alert}</AlertTitle>
                    {error && <AlertDescription>{error}</AlertDescription>}
                </AlertContent>
            </Alert>
            <div className="grid gap-2.5 md:grid-cols-2">
                <Button size="lg" onClick={() => actorRef.send({ type: "RETRY" })}>
                    <RotateCcw />
                    Tentar de novo
                </Button>
                <Button variant="outline" size="lg" onClick={onChooseAnother}>
                    <Upload />
                    Escolher outro arquivo
                </Button>
            </div>
        </div>
    )
}
