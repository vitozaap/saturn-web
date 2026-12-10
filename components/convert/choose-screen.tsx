"use client"

import { FileSummary } from "@/components/tool/file-summary"
import { GestureWord } from "@/components/tool/gesture-word"
import { ToolHero } from "@/components/tool/tool-layout"
import { Button } from "@/components/ui/button"
import { formatBytes, formatDuration, resolutionLabel } from "@/lib/format"
import type { DetectedFile, MediaProbe } from "@/lib/media"

/** GIF is VIDEO in the matrix (it goes through the video pipeline) but reads as its own thing. */
function copyFor({ kind, format }: DetectedFile) {
    if (format === "GIF") return { detected: "GIF detectado", is: "um GIF", it: "ele" }
    return kind === "VIDEO"
        ? { detected: "vídeo detectado", is: `um vídeo ${format}`, it: "ele" }
        : { detected: "imagem detectada", is: `uma imagem ${format}`, it: "ela" }
}

/**
 * "812,4 MB · video/quicktime · 1080p · 18:42" on desktop, "812,4 MB · MOV ·
 * 1080p · 18:42" on phones (the MIME would truncate); images show "4032×3024".
 * Probe fields the browser could not read are left out.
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
            <span className="md:hidden">{[size, detected.format, ...extra].join(" · ")}</span>
        </>
    )
}

/** C02, text column. */
export function ChooseHero({ enter, detected }: { enter: boolean; detected: DetectedFile }) {
    const copy = copyFor(detected)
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
        />
    )
}

/** C02, top of the card: the detected file and "Trocar" (back to C01). */
export function ChooseFileHeader({
    detected,
    probe,
    onChangeFile,
}: {
    detected: DetectedFile
    probe: MediaProbe
    onChangeFile: () => void
}) {
    return (
        <FileSummary
            name={detected.file.name}
            meta={fileMeta(detected, probe)}
            media={detected.kind === "IMAGE" ? "image" : "video"}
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
    )
}
