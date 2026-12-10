"use client"

import { useEffect, useState } from "react"
import { ImageOff, Music, Play } from "lucide-react"

import { Badge } from "@/components/ui/badge"
import { requestConversionDownload } from "@/lib/api"
import { cn } from "@/lib/utils"

export type PreviewKind = "image" | "video" | "audio"

/** What the browser read from the converted file itself. */
export type OutputMeta = { width?: number; height?: number; durationSeconds?: number }

/**
 * A presigned URL to the output, fetched once when "Pronto" appears (POST
 * /converter/download). The same URL feeds <img>/<video>/<audio>: the
 * attachment disposition only matters for navigation. Video and audio load
 * metadata only until played (risk 8: an output can be hundreds of MB).
 */
export function usePreviewUrl(conversionId: string | null) {
    const [state, setState] = useState<{ id: string; url: string | null } | null>(null)

    useEffect(() => {
        if (!conversionId) return
        let cancelled = false
        requestConversionDownload({ conversionId })
            .then((url) => !cancelled && setState({ id: conversionId, url }))
            .catch(() => !cancelled && setState({ id: conversionId, url: null }))
        return () => {
            cancelled = true
        }
    }, [conversionId])

    if (!conversionId || state?.id !== conversionId) return { url: null, failed: false }
    return { url: state.url, failed: state.url === null }
}

/**
 * Top of the result card: the converted file itself. Image 4:3 on desktop and
 * phones (D-7), contained on the muted plate for other proportions; video
 * 16:9 with a play button over its first frame; audio as a player. The pair
 * badge sits top right, dimensions or duration bottom left.
 */
export function ResultPreview({
    kind,
    src,
    failed,
    pairLabel,
    corner,
    alt,
    onMeta,
}: {
    kind: PreviewKind
    src: string | null
    /** The URL could not be generated, or the browser can't decode the format (AVIF/MKV on some browsers). */
    failed: boolean
    /** "HEIC → JPG"; the pair is also in the page text, never only in the image. */
    pairLabel: string
    /** "4032×3024" or "18:42". */
    corner: string | null
    alt: string
    onMeta: (meta: OutputMeta) => void
}) {
    const [broken, setBroken] = useState(false)
    const [playing, setPlaying] = useState(false)
    const unavailable = failed || broken

    if (kind === "audio") {
        return (
            <div className="flex flex-col gap-4 border-b bg-muted/60 p-5 md:p-6">
                <div className="flex items-center gap-3">
                    <span className="grid size-11 place-items-center rounded-md bg-card text-muted-foreground shadow-[0_0_0_1px_var(--border)]">
                        <Music className="size-[18px]" />
                    </span>
                    <Badge variant="default">{pairLabel}</Badge>
                    {corner && <span className="label-mono ml-auto">{corner}</span>}
                </div>
                {src && !unavailable ? (
                    <audio
                        controls
                        preload="metadata"
                        src={src}
                        className="w-full"
                        onLoadedMetadata={(e) =>
                            onMeta({ durationSeconds: finite(e.currentTarget.duration) })
                        }
                        onError={() => setBroken(true)}
                    />
                ) : (
                    <p className="text-sm text-muted-foreground">
                        {unavailable ? "Prévia indisponível neste navegador." : "Carregando a prévia…"}
                    </p>
                )}
            </div>
        )
    }

    return (
        <div className={cn("relative overflow-hidden bg-muted", kind === "image" ? "aspect-[4/3]" : "aspect-video")}>
            {src && !unavailable && kind === "image" && (
                // eslint-disable-next-line @next/next/no-img-element -- presigned S3 URL, not an optimizable asset
                <img
                    src={src}
                    alt={alt}
                    className="size-full animate-fade object-contain"
                    onLoad={(e) => onMeta({ width: e.currentTarget.naturalWidth, height: e.currentTarget.naturalHeight })}
                    onError={() => setBroken(true)}
                />
            )}
            {src && !unavailable && kind === "video" && (
                <>
                    <video
                        src={src}
                        preload="metadata"
                        controls={playing}
                        playsInline
                        aria-label={alt}
                        className="size-full animate-fade bg-black object-contain"
                        onLoadedMetadata={(e) =>
                            onMeta({
                                width: e.currentTarget.videoWidth || undefined,
                                height: e.currentTarget.videoHeight || undefined,
                                durationSeconds: finite(e.currentTarget.duration),
                            })
                        }
                        onError={() => setBroken(true)}
                    />
                    {!playing && (
                        <button
                            type="button"
                            aria-label="Reproduzir prévia"
                            className="absolute inset-0 grid place-items-center outline-none"
                            onClick={(e) => {
                                setPlaying(true)
                                void (e.currentTarget.previousElementSibling as HTMLVideoElement | null)?.play()
                            }}
                        >
                            <span className="grid size-14 place-items-center rounded-full bg-card text-foreground shadow-[0_8px_24px_-8px_rgb(17_17_16/0.45)] transition-transform duration-150 ease-out hover:scale-105">
                                <Play className="size-5 fill-current" />
                            </span>
                        </button>
                    )}
                </>
            )}
            {unavailable && (
                <div className="absolute inset-0 grid place-items-center text-center text-sm text-muted-foreground">
                    <span className="flex flex-col items-center gap-2">
                        <ImageOff className="size-5" />
                        Prévia indisponível neste navegador.
                    </span>
                </div>
            )}
            {!playing && corner && (
                <span className="pointer-events-none absolute bottom-3.5 left-3.5 rounded-sm bg-[rgb(17_17_16/0.72)] px-[7px] py-1 font-mono text-2xs tracking-label text-white">
                    {corner}
                </span>
            )}
            <Badge variant="default" className="pointer-events-none absolute top-3.5 right-3.5">
                {pairLabel}
            </Badge>
        </div>
    )
}

function finite(value: number) {
    return Number.isFinite(value) ? value : undefined
}
