"use client"

import { ArrowLeftRight, Info } from "lucide-react"

import { FormatGrid } from "@/components/convert/format-option"
import { FileSummary } from "@/components/tool/file-summary"
import { GestureWord } from "@/components/tool/gesture-word"
import { ToolHero } from "@/components/tool/tool-layout"
import { Alert, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { estimatesFor } from "@/lib/convert/estimate"
import { recommendedTarget } from "@/lib/convert/formats"
import { formatBytes, formatDuration, resolutionLabel } from "@/lib/format"
import type { DetectedFile, MediaProbe } from "@/lib/media"
import type { MediaFormat } from "@/lib/types"
import { cn } from "@/lib/utils"

/** GIF is VIDEO in the matrix (it goes through the video pipeline) but reads as its own thing. */
function copyFor({ kind, format }: DetectedFile) {
    if (format === "GIF") return { detected: "GIF detectado", is: "um GIF", it: "ele" }
    return kind === "VIDEO"
        ? { detected: "vídeo detectado", is: `um vídeo ${format}`, it: "ele" }
        : { detected: "imagem detectada", is: `uma imagem ${format}`, it: "ela" }
}

/** The desktop "Na dúvida" nudge, per source kind. The image copy has no frame yet (P-14). */
const HINT = {
    VIDEO: {
        title: "Na dúvida, escolha MP4",
        description: "Abre no WhatsApp, no Instagram, no PowerPoint e em qualquer celular.",
    },
    IMAGE: {
        title: "Na dúvida, escolha JPG",
        description: "Abre em qualquer celular, computador ou rede social.",
    },
}

/**
 * "812,4 MB · video/quicktime · 1080p · 18:42" on desktop, "812,4 MB · 1080p ·
 * 18:42" on phones (C02 mobile); images show "4032×3024". Probe fields the
 * browser could not read are left out.
 */
export function fileMeta(detected: DetectedFile, probe: MediaProbe) {
    const extra: string[] = []
    if (detected.kind === "VIDEO") {
        if (probe.height) extra.push(resolutionLabel(probe.height))
        if (probe.durationSeconds) extra.push(formatDuration(probe.durationSeconds))
    } else if (probe.width && probe.height) {
        extra.push(`${probe.width}×${probe.height}`)
    }
    const size = formatBytes(detected.file.size)
    return (
        <>
            <span className="hidden md:inline">{[size, detected.contentType, ...extra].join(" · ")}</span>
            <span className="md:hidden">{[size, ...extra].join(" · ")}</span>
        </>
    )
}

/** C02, text column. Phones keep only the eyebrow and the title. */
export function ChooseHero({ enter, detected, targets }: { enter: boolean; detected: DetectedFile; targets: MediaFormat[] }) {
    const copy = copyFor(detected)
    const hint = HINT[detected.kind]
    const recommended = recommendedTarget(detected.kind)
    return (
        <ToolHero
            enter={enter}
            eyebrow={`Passo 1 de 3 · ${copy.detected}`}
            title={
                <>
                    Para qual
                    <br /> <GestureWord animate delay={enter ? 600 : 450}>formato</GestureWord>?
                </>
            }
            lead={
                <>
                    <span className="text-foreground">{detected.file.name}</span> é {copy.is}. Mostramos só os
                    formatos que funcionam com {copy.it}.
                </>
            }
            leadClassName="max-md:hidden"
        >
            {targets.includes(recommended) && (
                <Alert variant="muted" className="mt-9 hidden max-w-[440px] lg:flex">
                    <Info />
                    <AlertContent>
                        <AlertTitle>{hint.title}</AlertTitle>
                        <AlertDescription>{hint.description}</AlertDescription>
                    </AlertContent>
                </Alert>
            )}
        </ToolHero>
    )
}

function SubmitButton({ target, onSubmit }: { target: MediaFormat | null; onSubmit: () => void }) {
    return (
        <Button size="lg" className="w-full" disabled={!target} onClick={onSubmit}>
            <ArrowLeftRight />
            {target ? `Converter para ${target}` : "Escolha um formato"}
        </Button>
    )
}

/**
 * C02, card content: the detected file with "Trocar", the destinations and,
 * from md up, the CTA. On phones the card is flush (C02 mobile) and the CTA
 * sits below it (ChooseAfter). "Opções avançadas" is not rendered: the API
 * has no options yet (P-2).
 */
export function ChooseCard({
    detected,
    probe,
    targets,
    target,
    onTargetChange,
    onChangeFile,
    onSubmit,
}: {
    detected: DetectedFile
    probe: MediaProbe
    targets: MediaFormat[]
    target: MediaFormat | null
    onTargetChange: (target: MediaFormat) => void
    onChangeFile: () => void
    onSubmit: () => void
}) {
    const recommended = recommendedTarget(detected.kind)
    return (
        <div className="flex flex-col">
            <FileSummary
                name={detected.file.name}
                meta={fileMeta(detected, probe)}
                media={detected.kind === "IMAGE" ? "image" : "video"}
                className="max-md:py-3.5 max-md:pr-3 max-md:pl-4"
                badge={
                    // 32px button, 44px touch target (§9) via the pseudo-element.
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={onChangeFile}
                        className="relative after:absolute after:-inset-1.5 after:content-['']"
                    >
                        Trocar
                    </Button>
                }
            />
            <div className="pt-[22px] max-md:p-4">
                <div className="mb-3.5 hidden items-baseline justify-between gap-3 md:flex">
                    <h2 className="text-sm font-medium tracking-tight">Converter para</h2>
                    <span className="label-mono">
                        {targets.length} {targets.length === 1 ? "formato compatível" : "formatos compatíveis"}
                    </span>
                </div>
                <FormatGrid
                    targets={targets}
                    value={target}
                    onValueChange={onTargetChange}
                    estimates={estimatesFor(targets, detected, probe)}
                    recommended={targets.includes(recommended) ? recommended : null}
                />
            </div>
            <div className="mt-5 hidden md:block">
                <SubmitButton target={target} onSubmit={onSubmit} />
            </div>
        </div>
    )
}

/** C02, below the card on phones: the full-width CTA. */
export function ChooseAfter({
    target,
    onSubmit,
    className,
}: {
    target: MediaFormat | null
    onSubmit: () => void
    className?: string
}) {
    return (
        <div className={cn("md:hidden", className)}>
            <SubmitButton target={target} onSubmit={onSubmit} />
        </div>
    )
}
