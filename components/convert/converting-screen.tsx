"use client"

import { AppWindow, Info, RefreshCw, WifiOff } from "lucide-react"

import { Readout } from "@/components/tool/readout"
import { ListRow, ListRows } from "@/components/tool/list-row"
import { ToolHero } from "@/components/tool/tool-layout"
import { Alert, AlertActions, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { estimateBytes, formatEstimate } from "@/lib/convert/estimate"
import { FORMAT_KIND } from "@/lib/convert/formats"
import { formatBytes, formatDuration, formatEta, resolutionLabel } from "@/lib/format"
import { useRate, useSecondsSinceMount } from "@/lib/hooks/use-rate"
import type { DetectedFile, MediaProbe } from "@/lib/media"
import type { MediaFormat } from "@/lib/types"
import { cn, touchTarget } from "@/lib/utils"
import { ConverterContext } from "./converter-context"

/**
 * C04 (Enviando → Convertendo) and C04.1 (Sem conexão) are one screen: going
 * from the upload to the conversion only swaps the legend, the bar's tone and
 * the hint; losing the connection only adds the Alert and greys the number
 * (plan §5). No "Cancelar": the API cannot cancel a conversion (D-2).
 */

type Phase = "sending" | "queued" | "converting" | "reconnecting"

function usePhase(): Phase {
    return ConverterContext.useSelector((snapshot) => {
        if (snapshot.matches({ processing: "reconnecting" })) return "reconnecting"
        if (snapshot.matches("processing"))
            return snapshot.context.streamStatus === "QUEUED" || snapshot.context.streamStatus === null
                ? "queued"
                : "converting"
        return "sending"
    })
}

/** Upload % while the XHR runs (100 while confirming), then the worker's %. Null = nothing real yet. */
function usePercent(phase: Phase): number | null {
    return ConverterContext.useSelector((snapshot) => {
        if (phase !== "sending") return snapshot.context.progress
        if (snapshot.matches("confirming")) return 100
        if (snapshot.matches("uploading")) return snapshot.context.uploadedPercent
        return null
    })
}

/** "~20 s", "~3 min"; null until there is a real rate. */
function useEta(phase: Phase, percent: number | null, size: number) {
    const rate = useRate(phase === "reconnecting" ? null : percent, phase === "sending" ? size : 100)
    return rate ? { eta: formatEta(rate.secondsLeft), perSecond: rate.perSecond, seconds: rate.secondsLeft } : null
}

function spokenEta(seconds: number) {
    if (seconds < 60) return `${Math.max(5, Math.round(seconds / 5) * 5)} segundos`
    const minutes = Math.round(seconds / 60)
    return minutes === 1 ? "1 minuto" : `${minutes} minutos`
}

/** Target meta mirroring the worker's recipes: "MP4 · H.264 · 1080p" (desktop) / "MP4 · 1080p" (phones). */
function destinationMeta(target: MediaFormat, probe: MediaProbe) {
    const resolution = probe.height ? resolutionLabel(probe.height) : null
    const dimensions = probe.width && probe.height ? `${probe.width}×${probe.height}` : null
    const codec: Partial<Record<MediaFormat, string>> = { MP4: "H.264", MOV: "H.264", MKV: "H.264", WEBM: "VP9" }
    let long: (string | null)[]
    let short: (string | null)[]
    if (target === "GIF") {
        long = short = ["GIF", "12 fps", probe.width ? `${Math.min(480, probe.width)} px` : null]
    } else if (FORMAT_KIND[target] === "AUDIO") {
        const audio: Partial<Record<MediaFormat, string>> = { MP3: "~190 kbps", M4A: "192 kbps", WAV: "PCM 16 bits" }
        long = short = [target, audio[target] ?? null]
    } else if (FORMAT_KIND[target] === "IMAGE") {
        long = short = [target, dimensions]
    } else {
        long = [target, codec[target] ?? null, resolution]
        short = [target, resolution]
    }
    const join = (parts: (string | null)[]) => parts.filter(Boolean).join(" · ")
    return (
        <>
            <span className="hidden md:inline">{join(long)}</span>
            <span className="md:hidden">{join(short)}</span>
        </>
    )
}

/** The source: "812,4 MB · 18:42" or "3,8 MB · 4032×3024". */
function sourceMeta(detected: DetectedFile, probe: MediaProbe) {
    const parts = [formatBytes(detected.file.size)]
    if (detected.kind === "VIDEO" && probe.durationSeconds) parts.push(formatDuration(probe.durationSeconds))
    if (detected.kind === "IMAGE" && probe.width && probe.height) parts.push(`${probe.width}×${probe.height}`)
    return parts.join(" · ")
}

/** "Conversão 42ab-91f0": the uuid's tail (a uuidv7 starts with the timestamp, so the head barely varies). */
function shortId(id: string) {
    const hex = id.replace(/-/g, "")
    return `${hex.slice(-8, -4)}-${hex.slice(-4)}`
}

function ReconnectAlert({ className }: { className?: string }) {
    const actorRef = ConverterContext.useActorRef()
    return (
        <Alert className={cn("animate-enter", className)}>
            <WifiOff />
            <AlertContent>
                <AlertTitle>Sem conexão</AlertTitle>
                <AlertDescription>
                    Assim que a internet voltar, esta tela atualiza sozinha. Não precisa enviar de novo.
                </AlertDescription>
                <AlertActions>
                    <Button
                        variant="outline"
                        size="sm"
                        className={touchTarget}
                        onClick={() => actorRef.send({ type: "RECONNECT" })}
                    >
                        <RefreshCw />
                        Tentar agora
                    </Button>
                </AlertActions>
            </AlertContent>
        </Alert>
    )
}

/** C04 / C04.1, text column. */
export function ConvertingHero({ enter, detected }: { enter: boolean; detected: DetectedFile }) {
    const target = ConverterContext.useSelector((snapshot) => snapshot.context.params.target)
    const phase = usePhase()
    const percent = usePercent(phase)
    const eta = useEta(phase, percent, detected.file.size)
    const name = <span className="text-foreground">{detected.file.name}</span>
    const size = formatBytes(detected.file.size)

    const lead =
        phase === "reconnecting" ? (
            <>Sua internet caiu, mas {name} já está com a gente e a conversão continua.</>
        ) : phase === "sending" ? (
            <>
                {name} tem {size}. Assim que ele chegar no servidor, a conversão começa.
            </>
        ) : phase === "queued" ? (
            <>
                {name} tem {size}. Está na fila do servidor e já, já começa.
            </>
        ) : eta ? (
            <>
                {name} tem {size}. Deve levar mais uns {spokenEta(eta.seconds)}.
            </>
        ) : (
            <>
                {name} tem {size}. Leva só alguns instantes.
            </>
        )

    return (
        <ToolHero
            enter={enter}
            eyebrow={`Passo 2 de 3 · ${detected.format} → ${target}`}
            title={
                <>
                    Convertendo
                    <br /> para {target}.
                </>
            }
            lead={lead}
        >
            {phase === "sending" ? (
                <Alert className="mt-9 hidden max-w-[440px] @4xl:flex">
                    <AppWindow />
                    <AlertContent>
                        <AlertTitle>Deixe esta aba aberta</AlertTitle>
                        <AlertDescription>
                            Se fechar ou recarregar a aba, o envio é interrompido. Depois que o arquivo subir, pode
                            sair.
                        </AlertDescription>
                    </AlertContent>
                </Alert>
            ) : phase !== "reconnecting" ? (
                <Alert className="mt-9 hidden max-w-[440px] animate-fade @4xl:flex">
                    <Info />
                    <AlertContent>
                        <AlertTitle>Pode trocar de aba</AlertTitle>
                        <AlertDescription>
                            A conversão continua no servidor. Avisamos aqui quando estiver pronto.
                        </AlertDescription>
                    </AlertContent>
                </Alert>
            ) : (
                // C04.1 mobile: the Alert comes before the card, i.e. at the end of the hero.
                <ReconnectAlert className="mt-6 @4xl:hidden" />
            )}
        </ToolHero>
    )
}

/** Mounted when the connection drops, so "há N s" counts from the drop. */
function StaleReadout() {
    const percent = usePercent("reconnecting")
    const seconds = useSecondsSinceMount()
    return (
        <Readout
            label="Conversão do arquivo"
            value={percent}
            placeholder="Sem conexão"
            legend={`Última leitura · há ${seconds} s`}
            tone="signal"
            stale
        />
    )
}

function LiveReadout({ phase, size }: { phase: Phase; size: number }) {
    const percent = usePercent(phase)
    const eta = useEta(phase, percent, size)

    if (phase === "reconnecting") return <StaleReadout />
    if (phase === "sending") {
        return (
            <Readout
                label="Envio do arquivo"
                value={percent}
                placeholder="Preparando"
                legend={
                    eta ? (
                        <>
                            <span className="hidden md:inline">Enviando · </span>
                            {formatBytes(eta.perSecond)}/s · {eta.eta} restantes
                        </>
                    ) : null
                }
                tone="default"
            />
        )
    }
    return (
        <Readout
            label="Conversão do arquivo"
            value={percent}
            placeholder={phase === "queued" ? "Na fila" : "Iniciando"}
            legend={
                eta ? (
                    <>
                        <span className="hidden md:inline">Convertendo · </span>
                        {eta.eta} restantes
                    </>
                ) : null
            }
            tone="signal"
        />
    )
}

/** C04 / C04.1, card content (flush card). */
export function ConvertingCard({ detected, probe }: { detected: DetectedFile; probe: MediaProbe }) {
    const phase = usePhase()
    const target = ConverterContext.useSelector((snapshot) => snapshot.context.params.target)
    const jobId = ConverterContext.useSelector((snapshot) => snapshot.context.jobId)

    return (
        <div className="flex flex-col">
            {phase === "reconnecting" && (
                <div className="hidden px-6 pt-6 @4xl:block">
                    <ReconnectAlert />
                </div>
            )}
            <div className="px-5 pt-5 pb-4 md:px-6 md:pt-6 md:pb-5">
                <LiveReadout phase={phase} size={detected.file.size} />
            </div>
            <div className="border-t px-5 pb-1 md:px-6 md:pt-1 md:pb-2">
                <ListRows className="border-t-0 [&>li:last-child]:border-b-0">
                    <ListRow index="—" label={detected.file.name} meta={sourceMeta(detected, probe)} className="max-md:hidden [&>span:nth-child(2)]:truncate" />
                    <ListRow index="—" label="Destino" meta={destinationMeta(target, probe)} />
                    <ListRow
                        index="—"
                        label="Tamanho previsto"
                        meta={formatEstimate(estimateBytes(target, detected, probe))}
                    />
                </ListRows>
            </div>
            {jobId && (
                <div className="flex min-h-8 items-center px-5 pt-2.5 pb-[18px] md:px-6">
                    <span className="label-mono">Conversão {shortId(jobId)}</span>
                </div>
            )}
        </div>
    )
}

/** Below the card on phones: what happens if the user leaves. */
export function ConvertingAfter({ className }: { className?: string }) {
    const phase = usePhase()
    if (phase === "reconnecting") return null
    return (
        <div className={cn("@4xl:hidden", className)}>
            {phase === "sending" ? (
                <Alert>
                    <AppWindow />
                    <AlertContent>
                        <AlertTitle>Deixe esta aba aberta</AlertTitle>
                        <AlertDescription>Se sair do app agora, o envio é interrompido.</AlertDescription>
                    </AlertContent>
                </Alert>
            ) : (
                <Alert className="animate-fade">
                    <Info />
                    <AlertContent>
                        <AlertTitle>Pode sair do app</AlertTitle>
                        <AlertDescription>
                            A conversão continua no servidor. Avisamos aqui quando estiver pronto.
                        </AlertDescription>
                    </AlertContent>
                </Alert>
            )}
        </div>
    )
}
