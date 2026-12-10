"use client"

import type { DropzoneState } from "react-dropzone"

import { Logo } from "@/components/logo"
import { cn } from "@/lib/utils"

type DropzoneProps = Pick<DropzoneState, "getRootProps" | "getInputProps" | "isDragActive"> & {
    invalid?: boolean
    className?: string
    /** Accessible name of the drop area. */
    ariaLabel?: string
    /** Headline; defaults to the compression's ("Arraste um vídeo aqui" / phones: "Toque para escolher um vídeo"). */
    title?: React.ReactNode
    hint?: React.ReactNode
    /** The mono chip at the bottom. */
    formats?: React.ReactNode
}

/**
 * Drop area of a tool's start card. The dropzone hook lives in the caller (the
 * "Escolher arquivo" button outside this box opens the same picker). Copy
 * defaults to the compression's; each line can carry its own phone/desktop
 * variants (`md:hidden` spans), as the defaults do.
 */
export default function Dropzone({
    getRootProps,
    getInputProps,
    isDragActive,
    invalid,
    className,
    ariaLabel = "Escolher um vídeo para comprimir",
    title = (
        <>
            <span className="md:hidden">Toque para escolher um vídeo</span>
            <span className="hidden md:inline">Arraste um vídeo aqui</span>
        </>
    ),
    hint = (
        <>
            <span className="md:hidden">Do rolo da câmera ou dos seus arquivos.</span>
            <span className="hidden md:inline">Ou clique na área para selecionar o arquivo.</span>
        </>
    ),
    // Lists only the main formats; the real check is ALLOWED in lib/video.ts.
    formats = (
        <>
            <span className="hidden md:inline">MP4 · MOV · WEBM · MKV · AVI — </span>até 500 MB
        </>
    ),
}: DropzoneProps) {
    return (
        <div
            {...getRootProps({
                "aria-label": ariaLabel,
                "aria-invalid": invalid || undefined,
            })}
            className={cn(
                "group relative flex min-h-[184px] cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-[1.5px] border-dashed border-input bg-card bg-dots px-4 py-6 text-center outline-none transition-colors hover:border-foreground hover:bg-signal-soft focus-visible:ring-3 focus-visible:ring-ring/45 md:min-h-[232px] md:gap-4 md:px-6 md:py-8",
                isDragActive && "border-foreground bg-signal-soft",
                invalid && "border-destructive hover:border-destructive",
                className
            )}
        >
            <input {...getInputProps()} />
            {/* The drop squishes once on hover and when a file is dragged over (hover doesn't fire mid-drag). */}
            <span
                className={cn(
                    "origin-bottom rounded-[calc(var(--radius-lg)+4px)] bg-card p-2.5 shadow-[0_0_0_1px_var(--border),0_6px_16px_-8px_rgb(17_17_16/0.25)] group-hover:animate-squish",
                    isDragActive && "animate-squish"
                )}
            >
                <Logo size="mark" />
            </span>
            <span className="flex flex-col gap-1">
                <span className="text-base font-semibold tracking-tight md:text-lg">{title}</span>
                <span className="text-sm text-muted-foreground">{hint}</span>
            </span>
            <span className="label-mono rounded-sm bg-card px-2 py-1 shadow-[0_0_0_1px_var(--border)]">{formats}</span>
        </div>
    )
}
