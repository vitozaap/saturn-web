"use client"

import { useState } from "react"
import Link from "next/link"
import { ArrowLeftRight, Check, CircleAlert, Copy, History, RefreshCw, RotateCcw, Upload } from "lucide-react"

import { FileSummary } from "@/components/tool/file-summary"
import { FocusTitle } from "@/components/tool/focus-title"
import { ToolHero } from "@/components/tool/tool-layout"
import { Alert, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button, buttonVariants } from "@/components/ui/button"
import { describeFailure, type ErrorAction } from "@/lib/convert/errors"
import { formatBytes } from "@/lib/format"
import type { DetectedFile } from "@/lib/media"
import { useIsRegistered } from "@/lib/useIsRegistered"
import { touchTarget } from "@/lib/utils"
import { ConverterContext } from "./converter-context"

/** "Falhou" (no frame; modelled on the compression's 08): why it stopped and the most useful next step. */

function useFailureCopy() {
    const failure = ConverterContext.useSelector((snapshot) => snapshot.context.failure)
    const workerError = ConverterContext.useSelector((snapshot) => snapshot.context.job?.error ?? null)
    const error = ConverterContext.useSelector((snapshot) => snapshot.context.error)
    return describeFailure(failure, workerError, error)
}

export function ErrorHero({ enter, detected }: { enter: boolean; detected: DetectedFile }) {
    const target = ConverterContext.useSelector((snapshot) => snapshot.context.params.target)
    const copy = useFailureCopy()
    return (
        <ToolHero
            enter={enter}
            eyebrow={`Falhou · ${copy.step === "upload" ? "envio" : `${detected.format} → ${target}`}`}
            eyebrowTone="destructive"
            focusable
            title={copy.title}
            lead={copy.lead}
        >
            <FocusTitle />
        </ToolHero>
    )
}

function CopyIdButton({ id }: { id: string }) {
    const [copied, setCopied] = useState(false)
    return (
        <Button
            variant="ghost"
            size="sm"
            className={touchTarget}
            onClick={async () => {
                try {
                    await navigator.clipboard.writeText(id)
                    setCopied(true)
                    setTimeout(() => setCopied(false), 2000)
                } catch {
                    // Clipboard blocked (permissions, insecure context): nothing to do.
                }
            }}
        >
            {copied ? <Check /> : <Copy />}
            {copied ? "Copiado" : "Copiar ID"}
        </Button>
    )
}

const ICON: Record<ErrorAction, React.ReactNode> = {
    retry: <RotateCcw />,
    resume: <RefreshCw />,
    "choose-format": <ArrowLeftRight />,
    "choose-file": <Upload />,
}

export function ErrorCard({
    detected,
    onChooseFormat,
    onChooseAnother,
}: {
    detected: DetectedFile
    /** Back to C02 with the same file (e.g. a silent video sent to MP3). */
    onChooseFormat: () => void
    onChooseAnother: () => void
}) {
    const actorRef = ConverterContext.useActorRef()
    const jobId = ConverterContext.useSelector((snapshot) => snapshot.context.jobId)
    const copy = useFailureCopy()
    const { isRegistered } = useIsRegistered()
    // Lost tracking: the job may have finished; with an account it shows up in the history.
    const offerHistory = copy.primary.action === "resume" && isRegistered

    const run = (action: ErrorAction) => {
        if (action === "retry") actorRef.send({ type: "RETRY" })
        else if (action === "resume") actorRef.send({ type: "RESUME" })
        else if (action === "choose-format") onChooseFormat()
        else onChooseAnother()
    }

    return (
        <div className="flex flex-col">
            <FileSummary
                name={detected.file.name}
                meta={`${formatBytes(detected.file.size)} · ${detected.format}`}
                media={detected.kind === "IMAGE" ? "image" : "video"}
                badge={<Badge variant="destructive">Falhou</Badge>}
            />
            <Alert variant="destructive" className="mt-5">
                <CircleAlert />
                <AlertContent>
                    <AlertTitle>{copy.alertTitle}</AlertTitle>
                    <AlertDescription>{copy.alertDescription}</AlertDescription>
                </AlertContent>
            </Alert>
            <div className="mt-6 grid gap-2.5 md:grid-cols-2">
                <Button size="lg" onClick={() => run(copy.primary.action)} className={copy.offerAnotherFile ? "" : "md:col-span-2"}>
                    {ICON[copy.primary.action]}
                    {copy.primary.label}
                </Button>
                {offerHistory ? (
                    <Link href="/history" className={buttonVariants({ variant: "outline", size: "lg" })}>
                        <History />
                        Ver no histórico
                    </Link>
                ) : (
                    copy.offerAnotherFile && (
                        <Button variant="outline" size="lg" onClick={onChooseAnother}>
                            <Upload />
                            Escolher outro arquivo
                        </Button>
                    )
                )}
            </div>
            {jobId && (
                <div className="mt-5 flex min-h-8 items-center gap-3 border-t pt-[18px]">
                    <span className="truncate font-mono text-2xs text-muted-foreground">ID {jobId}</span>
                    <div className="ml-auto shrink-0">
                        <CopyIdButton id={jobId} />
                    </div>
                </div>
            )}
        </div>
    )
}
