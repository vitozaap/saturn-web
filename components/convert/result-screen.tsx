"use client"

import { useState } from "react"
import { Clock, Download, RotateCcw } from "lucide-react"

import { GestureWord } from "@/components/tool/gesture-word"
import { ListRow, ListRows } from "@/components/tool/list-row"
import { Stat, StatGrid } from "@/components/tool/stat"
import { FocusTitle } from "@/components/tool/focus-title"
import { ToolHero } from "@/components/tool/tool-layout"
import { Button } from "@/components/ui/button"
import { FORMAT_KIND } from "@/lib/convert/formats"
import { formatBytes, formatDelta, formatDuration, sizeDelta } from "@/lib/format"
import { useCountUp } from "@/lib/hooks/use-count-up"
import { FORMAT_CONTENT_TYPE, type DetectedFile, type MediaProbe } from "@/lib/media"
import type { Conversion, MediaFormat } from "@/lib/types"
import { ConverterContext } from "./converter-context"
import { ResultPreview, usePreviewUrl, type OutputMeta, type PreviewKind } from "./result-preview"

/**
 * "Pronto": C05 (image), C06 (video) and the audio variant (no frame, P-15).
 * No "Comprimir este vídeo" (D-8, removed). The 24h notice is always there (D-15).
 */

/** What the output is good for — the hero's lead after the file name. MP4 and JPG come from the frames; the rest is proposed copy. */
const OUTPUT_LEAD: Record<MediaFormat, string> = {
    MP4: "abre em qualquer celular, no WhatsApp e no PowerPoint.",
    MOV: "abre no iPhone, no Mac, no iMovie e no Final Cut.",
    WEBM: "fica leve para colocar em sites.",
    MKV: "guarda vídeo e áudio num arquivo só.",
    AVI: "abre em players antigos.",
    GIF: "toca sozinho, sem som, em qualquer lugar.",
    MP3: "toca em qualquer player, celular ou carro.",
    M4A: "toca bem no iPhone e no Apple Music.",
    WAV: "está sem perda, pronto para editar o som.",
    JPG: "abre em qualquer lugar: Windows, sites e qualquer celular.",
    PNG: "ficou sem perda de qualidade.",
    WEBP: "fica leve para colocar em sites.",
    HEIC: "abre no iPhone e no Mac.",
    AVIF: "ficou bem leve e abre nos navegadores novos.",
}

/** Image quality per the worker's recipes, without "data e local mantidos" (D-10). */
const IMAGE_QUALITY: Partial<Record<MediaFormat, string>> = {
    JPG: "alta",
    PNG: "sem perda",
    WEBP: "alta",
    AVIF: "alta",
}

/** The recipes' streams: H.264 + AAC 160k, VP9 + Opus 128k. */
const VIDEO_STREAMS: Partial<Record<MediaFormat, { long: string; short: string }>> = {
    MP4: { long: "H.264 · AAC 160 kbps", short: "H.264 · AAC" },
    MOV: { long: "H.264 · AAC 160 kbps", short: "H.264 · AAC" },
    MKV: { long: "H.264 · AAC 160 kbps", short: "H.264 · AAC" },
    WEBM: { long: "VP9 · Opus 128 kbps", short: "VP9 · Opus" },
}

const AUDIO_STREAM: Partial<Record<MediaFormat, string>> = {
    MP3: "MP3 · ~190 kbps",
    M4A: "AAC · 192 kbps",
    WAV: "PCM 16 bits",
}

export function previewKindFor(target: MediaFormat): PreviewKind {
    if (FORMAT_KIND[target] === "AUDIO") return "audio"
    // A GIF is shown as an image: <img> plays it.
    if (target === "GIF" || FORMAT_KIND[target] === "IMAGE") return "image"
    return "video"
}

/** "em 3 s", "em 1 min 12 s": createdAt → completedAt, upload included (P-18: the time the user felt). */
export function elapsedLabel(job: Pick<Conversion, "createdAt" | "completedAt"> | null) {
    if (!job?.completedAt) return null
    const seconds = Math.max(1, Math.round((Date.parse(job.completedAt) - Date.parse(job.createdAt)) / 1000))
    if (!Number.isFinite(seconds)) return null
    if (seconds < 60) return `em ${seconds} s`
    const minutes = Math.floor(seconds / 60)
    const rest = seconds % 60
    return rest ? `em ${minutes} min ${rest} s` : `em ${minutes} min`
}

function useResult(detected: DetectedFile) {
    const target = ConverterContext.useSelector((snapshot) => snapshot.context.params.target)
    const job = ConverterContext.useSelector((snapshot) => snapshot.context.job)
    const source = job?.sourceSize ? Number(job.sourceSize) : detected.file.size
    const output = job?.outputSize ? Number(job.outputSize) : null
    return { target, job, source, output, outputName: job?.outputFilename ?? null }
}

/** C05/C06, text column. The gesture word is the new format, in mono. */
export function ResultHero({ enter, detected }: { enter: boolean; detected: DetectedFile }) {
    const { target, job, outputName } = useResult(detected)
    const elapsed = elapsedLabel(job)
    return (
        <ToolHero
            enter={enter}
            focusable
            eyebrow={elapsed ? `Pronto · ${elapsed}` : "Pronto"}
            title={
                <>
                    Agora é
                    <br />{" "}
                    <GestureWord animate delay={enter ? 600 : 450} className="font-mono tracking-[-0.07em]">
                        {target}
                    </GestureWord>
                    .
                </>
            }
            lead={
                outputName ? (
                    <>
                        <span className="text-foreground">{outputName}</span> {OUTPUT_LEAD[target]}
                    </>
                ) : (
                    `O arquivo ${OUTPUT_LEAD[target]}`
                )
            }
        >
            <FocusTitle />
        </ToolHero>
    )
}

/** Original / Novo / Diferença. On phones the difference becomes Novo's caption (2 columns). */
function SizeStats({ detected, source, output, target }: { detected: DetectedFile; source: number; output: number; target: MediaFormat }) {
    const delta = sizeDelta(output / source)
    const difference = `${formatBytes(Math.abs(source - output))} ${output <= source ? "a menos" : "a mais"}`
    // Counts up once, 600ms (plan §5).
    const percent = useCountUp(delta?.percent ?? 0, { delay: 0.36 })
    const shown = delta ? formatDelta({ percent: Math.round(percent), inflated: delta.inflated }) : "—"
    return (
        <StatGrid className="grid-cols-2 @[420px]:grid-cols-3">
            <Stat label={`Original · ${detected.format}`} value={formatBytes(source)} caption={detected.contentType} />
            <Stat
                label={`Novo · ${target}`}
                value={formatBytes(output)}
                caption={
                    <>
                        <span className="@[420px]:hidden">{difference}</span>
                        <span className="hidden @[420px]:inline">{FORMAT_CONTENT_TYPE[target]}</span>
                    </>
                }
            />
            <Stat className="hidden @[420px]:block" label="Diferença" value={shown} caption={difference} />
        </StatGrid>
    )
}

function sameSize(meta: OutputMeta, probe: MediaProbe) {
    return meta.width && probe.width && meta.width === probe.width && meta.height === probe.height
}

function DetailRows({ target, meta, probe }: { target: MediaFormat; meta: OutputMeta; probe: MediaProbe }) {
    const kind = previewKindFor(target)
    const dims = meta.width && meta.height ? `${meta.width}×${meta.height}` : null
    const same = sameSize(meta, probe) ? " · igual ao original" : ""
    const both = (long: string, short: string) => (
        <>
            <span className="hidden md:inline">{long}</span>
            <span className="md:hidden">{short}</span>
        </>
    )

    if (kind === "audio") {
        return (
            <ListRows>
                <ListRow index="—" label="Duração" meta={meta.durationSeconds ? formatDuration(meta.durationSeconds) : "—"} />
                <ListRow index="—" label="Áudio" meta={AUDIO_STREAM[target] ?? target} />
            </ListRows>
        )
    }
    if (kind === "video") {
        const streams = VIDEO_STREAMS[target] ?? { long: target, short: target }
        return (
            <ListRows>
                <ListRow index="—" label="Resolução" meta={dims ? both(`${dims}${same}`, dims) : "—"} />
                <ListRow index="—" label="Vídeo e áudio" meta={both(streams.long, streams.short)} />
            </ListRows>
        )
    }
    if (target === "GIF") {
        return (
            <ListRows>
                <ListRow index="—" label="Dimensões" meta={dims ?? "—"} />
                <ListRow index="—" label="Animação" meta={both("12 fps · até 15 s · sem som", "12 fps · 15 s")} />
            </ListRows>
        )
    }
    const quality = IMAGE_QUALITY[target]
    return (
        <ListRows>
            <ListRow index="—" label="Dimensões" meta={dims ? both(`${dims}${same}`, dims) : "—"} />
            <ListRow index="—" label="Qualidade" meta={quality ? `${target} · ${quality}` : target} />
        </ListRows>
    )
}

/** C05/C06, card content (flush card): preview, sizes, details, download. */
export function ResultCard({
    detected,
    probe,
    onConvertAnother,
}: {
    detected: DetectedFile
    probe: MediaProbe
    onConvertAnother: () => void
}) {
    const actorRef = ConverterContext.useActorRef()
    const { target, job, source, output, outputName } = useResult(detected)
    const jobId = ConverterContext.useSelector((snapshot) => snapshot.context.jobId)
    const downloading = ConverterContext.useSelector((snapshot) => snapshot.matches("downloading"))
    const preview = usePreviewUrl(jobId)
    const [meta, setMeta] = useState<OutputMeta>({})
    const kind = previewKindFor(target)

    const corner =
        kind === "image"
            ? meta.width && meta.height
                ? `${meta.width}×${meta.height}`
                : null
            : meta.durationSeconds
              ? formatDuration(meta.durationSeconds)
              : null

    return (
        <div className="@container flex flex-col">
            <ResultPreview
                kind={kind}
                src={preview.url}
                failed={preview.failed}
                pairLabel={`${detected.format} → ${target}`}
                corner={corner}
                alt={`Prévia de ${outputName ?? `o arquivo em ${target}`}`}
                onMeta={setMeta}
            />
            <div className="flex flex-col p-4 md:p-6">
                {output !== null && job && (
                    <SizeStats detected={detected} source={source} output={output} target={target} />
                )}
                <div className="mt-4">
                    <DetailRows target={target} meta={meta} probe={probe} />
                </div>
                <div className="mt-[22px] grid gap-2.5 md:grid-cols-[minmax(0,1fr)_auto]">
                    <Button
                        variant="signal"
                        size="lg"
                        disabled={downloading}
                        onClick={() => actorRef.send({ type: "DOWNLOAD" })}
                    >
                        <Download />
                        {downloading ? "Gerando o link…" : `Baixar ${target}`}
                    </Button>
                    <Button variant="outline" size="lg" onClick={onConvertAnother}>
                        <RotateCcw />
                        Converter outro
                    </Button>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <Clock className="size-3.5" />
                    Disponível por 24h. Depois disso, o arquivo é apagado.
                </p>
            </div>
        </div>
    )
}
