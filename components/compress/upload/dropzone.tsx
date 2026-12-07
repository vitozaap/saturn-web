"use client"

import type { DropzoneState } from "react-dropzone"

import { Logo } from "@/components/logo"
import { cn } from "@/lib/utils"

type DropzoneProps = Pick<DropzoneState, "getRootProps" | "getInputProps" | "isDragActive"> & {
    invalid?: boolean
    className?: string
}

/**
 * Drop area of the Início card. The dropzone hook lives in the form (the
 * "Escolher arquivo" button outside this box opens the same picker).
 */
export default function Dropzone({ getRootProps, getInputProps, isDragActive, invalid, className }: DropzoneProps) {
    return (
        <div
            {...getRootProps({
                "aria-label": "Escolher um vídeo para comprimir",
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
                <span className="text-base font-semibold tracking-tight md:text-lg">
                    <span className="md:hidden">Toque para escolher um vídeo</span>
                    <span className="hidden md:inline">Arraste um vídeo aqui</span>
                </span>
                <span className="text-sm text-muted-foreground">
                    <span className="md:hidden">Do rolo da câmera ou dos seus arquivos.</span>
                    <span className="hidden md:inline">Ou clique na área para selecionar o arquivo.</span>
                </span>
            </span>
            {/* Lists only the main formats; the real check is ALLOWED in lib/video.ts. */}
            <span className="label-mono rounded-sm bg-card px-2 py-1 shadow-[0_0_0_1px_var(--border)]">
                <span className="hidden md:inline">MP4 · MOV · WEBM · MKV · AVI — </span>até 500 MB
            </span>
        </div>
    )
}
