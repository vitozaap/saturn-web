"use client"

import Link from "next/link"
import { useDropzone } from "react-dropzone"
import { CircleAlert, Upload } from "lucide-react"

import { FormatPair } from "@/components/convert/format-pair"
import { SupportedFormats } from "@/components/convert/supported-formats"
import Dropzone from "@/components/tool/dropzone"
import { GestureWord } from "@/components/tool/gesture-word"
import { ToolHero } from "@/components/tool/tool-layout"
import { Alert, AlertActions, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { pairSlug, targetsFor } from "@/lib/convert/formats"
import { findPairPage } from "@/lib/convert/pair-pages"
import type { ProblemCopy } from "@/lib/convert/problems"
import { MAX_UPLOAD_SIZE_LABEL } from "@/lib/media"
import type { ConversionFormat, MediaFormat } from "@/lib/types"
import { useIsRegistered } from "@/lib/useIsRegistered"
import { cn, touchTarget } from "@/lib/utils"

/** "Mais usadas": 8 on desktop, the first 6 of the phone's order on phones (C01 frames). */
const POPULAR_DESKTOP: [MediaFormat, MediaFormat][] = [
    ["MOV", "MP4"],
    ["MP4", "GIF"],
    ["MP4", "MP3"],
    ["HEIC", "JPG"],
    ["PNG", "WEBP"],
    ["WEBM", "MP4"],
    ["GIF", "MP4"],
    ["JPG", "PNG"],
]
const POPULAR_MOBILE: [MediaFormat, MediaFormat][] = [
    ["MOV", "MP4"],
    ["HEIC", "JPG"],
    ["MP4", "GIF"],
    ["MP4", "MP3"],
    ["PNG", "WEBP"],
    ["WEBM", "MP4"],
]

/** `accept` for react-dropzone, from the matrix: filters the system picker. The real check is detectFile. */
export function acceptFor(matrix: ConversionFormat[]) {
    const extensions = (kind: ConversionFormat["kind"]) =>
        matrix.filter((entry) => entry.kind === kind).flatMap((entry) => entry.extensions.map((ext) => `.${ext}`))
    return { "video/*": extensions("VIDEO"), "image/*": extensions("IMAGE") }
}

/** A chip links to its /converter/[par] page when there is one; otherwise it stays inert. */
function hrefFor(from: MediaFormat, to: MediaFormat) {
    return findPairPage(pairSlug(from, to)) ? undefined : null
}

function PopularPairs({ matrix, pairs }: { matrix: ConversionFormat[]; pairs: [MediaFormat, MediaFormat][] }) {
    // Only pairs the API still allows.
    const valid = pairs.filter(([from, to]) => targetsFor(matrix, from).includes(to))
    return (
        <div>
            <p className="label-mono">Mais usadas</p>
            <div className="mt-3 flex max-w-[470px] flex-wrap gap-2 md:mt-3.5">
                {valid.map(([from, to]) => (
                    <FormatPair key={`${from}-${to}`} from={from} to={to} href={hrefFor(from, to)} />
                ))}
            </div>
        </div>
    )
}

function LoginNote({ className }: { className?: string }) {
    const { isRegistered } = useIsRegistered()
    if (isRegistered) return null
    return (
        <p className={cn("text-sm leading-normal text-muted-foreground", className)}>
            Um arquivo por vez, até {MAX_UPLOAD_SIZE_LABEL}.{" "}
            <Link
                href="/login"
                className="font-medium text-foreground underline decoration-input underline-offset-[3px] hover:decoration-foreground"
            >
                Faça login
            </Link>{" "}
            para guardar no histórico.
        </p>
    )
}

/** C03, text column: more than one file. The gesture word is "vez". */
export function MultipleHero({ enter, count }: { enter: boolean; count: number }) {
    return (
        <ToolHero
            enter={enter}
            eyebrow={
                <>
                    Converter · {count} arquivos <span className="md:hidden">escolhidos</span>
                    <span className="hidden md:inline">soltos</span>
                </>
            }
            title={
                <>
                    Um de cada <GestureWord animate delay={enter ? 600 : 450}>vez</GestureWord>.
                </>
            }
            lead="O conversor trabalha com um arquivo por vez, pra cada um sair no formato certo. Solte só o que quer converter agora."
        />
    )
}

/** A /converter/[par] page's own hero: "Converter · MOV para MP4", "MOV para MP4.", its lead. */
export type PairIntro = { from: MediaFormat; to: MediaFormat; lead: string }

/** C01, text column. Audio is never named as something to send (D-3). */
export function StartHero({ enter, matrix, intro }: { enter: boolean; matrix: ConversionFormat[]; intro?: PairIntro }) {
    return (
        <ToolHero
            enter={enter}
            eyebrow={intro ? `Converter · ${intro.from} para ${intro.to}` : "Converter · vídeo e imagem"}
            title={
                intro ? (
                    <>
                        {intro.from} para{" "}
                        <GestureWord animate delay={enter ? 600 : 450} className="font-mono tracking-[-0.07em]">
                            {intro.to}
                        </GestureWord>
                        .
                    </>
                ) : (
                    <>
                        Outro <GestureWord animate delay={enter ? 600 : 450}>formato</GestureWord>,
                        <br /> mesmo arquivo.
                    </>
                )
            }
            lead={
                intro?.lead ??
                "Envie um vídeo ou uma foto. O Proteu reconhece o arquivo e mostra só os formatos que funcionam com ele."
            }
        >
            <div className="mt-11 hidden border-t pt-5 lg:block">
                <PopularPairs matrix={matrix} pairs={POPULAR_DESKTOP} />
            </div>
            <LoginNote className="mt-7 hidden lg:block" />
        </ToolHero>
    )
}

/** C01, below the card on phones and tablets: the shortcuts, then the sign-in note. */
export function StartAfter({ matrix, className }: { matrix: ConversionFormat[]; className?: string }) {
    return (
        <div className={cn("flex flex-col gap-6 lg:hidden", className)}>
            <PopularPairs matrix={matrix} pairs={POPULAR_MOBILE} />
            <LoginNote />
        </div>
    )
}

/**
 * C01, card content: the problem (if the last file was refused), the dropzone,
 * "O que dá pra converter" (desktop) and the picker button.
 */
export function StartCard({
    matrix,
    problem,
    busy,
    onFiles,
    onPickerError,
}: {
    matrix: ConversionFormat[]
    problem: ProblemCopy | null
    /** A file is being checked; the button waits. */
    busy: boolean
    onFiles: (files: File[]) => void
    onPickerError: () => void
}) {
    const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
        multiple: false,
        accept: acceptFor(matrix),
        // Every file goes to detectFile, refused or not: it names the real
        // reason (too many, too big, wrong type) in our own words.
        onDrop: (accepted, rejected) => onFiles([...accepted, ...rejected.map((rejection) => rejection.file)]),
        // File System Access API failures (permission denied, file moved).
        onError: onPickerError,
    })

    return (
        <div className="flex flex-col gap-4">
            {problem && (
                <Alert variant="destructive" className="animate-enter">
                    <CircleAlert />
                    <AlertContent>
                        <AlertTitle>
                            {problem.phone ? (
                                <>
                                    <span className="md:hidden">{problem.phone.title}</span>
                                    <span className="hidden md:inline">{problem.title}</span>
                                </>
                            ) : (
                                problem.title
                            )}
                        </AlertTitle>
                        <AlertDescription>
                            {problem.phone ? (
                                <>
                                    <span className="md:hidden">{problem.phone.description}</span>
                                    <span className="hidden md:inline">{problem.description}</span>
                                </>
                            ) : (
                                problem.description
                            )}
                        </AlertDescription>
                        <AlertActions>
                            <Button type="button" size="sm" onClick={open} className={touchTarget}>
                                <Upload />
                                Escolher outro
                            </Button>
                        </AlertActions>
                    </AlertContent>
                </Alert>
            )}
            <Dropzone
                getRootProps={getRootProps}
                getInputProps={getInputProps}
                isDragActive={isDragActive}
                invalid={problem !== null}
                ariaLabel="Escolher um arquivo para converter"
                title={
                    <>
                        <span className="md:hidden">Toque para escolher um arquivo</span>
                        <span className="hidden md:inline">Arraste um vídeo ou uma imagem aqui</span>
                    </>
                }
                hint={
                    <>
                        <span className="md:hidden">Vídeo, foto ou GIF. Um por vez.</span>
                        <span className="hidden md:inline">Um arquivo por vez. Ou clique para selecionar.</span>
                    </>
                }
                formats={
                    <>
                        Vídeo · imagem · GIF — <span className="hidden md:inline">até </span>
                        {MAX_UPLOAD_SIZE_LABEL}
                    </>
                }
            />
            <div className="mt-3 hidden md:block">
                <SupportedFormats matrix={matrix} />
            </div>
            <Button type="button" size="lg" className="w-full md:mt-2" onClick={open} disabled={busy}>
                <Upload />
                Escolher arquivo
            </Button>
        </div>
    )
}
