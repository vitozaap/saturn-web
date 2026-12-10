"use client"

import { useEffect, useRef, useState } from "react"
import { toast } from "sonner"

import { ScreenSwap } from "@/components/tool/screen-swap"
import { defaultTarget, targetsFor, type FormatPairValue } from "@/lib/convert/formats"
import { describeProblem, type ProblemCopy } from "@/lib/convert/problems"
import { useProbe } from "@/lib/hooks/use-probe"
import { detectFile, type DetectedFile } from "@/lib/media"
import type { ConversionFormat, MediaFormat } from "@/lib/types"
import type { converterMachine } from "@/lib/convert/machine"
import { ChooseAfter, ChooseCard, ChooseHero } from "./choose-screen"
import { ConverterContext } from "./converter-context"
import { ConvertingAfter, ConvertingCard, ConvertingHero } from "./converting-screen"
import { ErrorCard, ErrorHero } from "./error-screen"
import { ResultCard, ResultHero } from "./result-screen"
import { MultipleHero, StartAfter, StartCard, StartHero, type PairIntro } from "./start-screen"

/** Before the upload: C01 (with the last refusal, if any) or C02 for a detected file. */
type Selection =
    | { step: "start"; problem: ProblemCopy | null; multiple?: number }
    | { step: "choosing"; detected: DetectedFile; target: MediaFormat | null }

type JobScreen = "idle" | "progress" | "result" | "error"

/** Sending and converting are ONE screen: only the legend and the bar's tone change between them (plan §5). */
function jobScreenFor(value: unknown): JobScreen {
    if (typeof value === "object" && value !== null && "processing" in value) return "progress"
    switch (value) {
        case "creating":
        case "uploading":
        case "confirming":
            return "progress"
        case "completed":
        case "downloading":
            return "result"
        case "error":
            return "error"
        default:
            return "idle"
    }
}

/** The machine's emitted events: the download URL and failures to toast. */
function EmittedEventsBridge() {
    const actorRef = ConverterContext.useActorRef()
    useEffect(() => {
        const subs = [
            actorRef.on("notify", ({ message }) => toast.error(message)),
            actorRef.on("download", ({ url }) => {
                window.location.href = url
            }),
        ]
        return () => subs.forEach((sub) => sub.unsubscribe())
    }, [actorRef])
    return null
}

type ConverterProps = {
    /** GET /converter/formats, fetched on the server. */
    matrix: ConversionFormat[]
    /** A /converter/[par] page's pair: pre-selects the target on C02 when the detected source matches. */
    initialPair?: FormatPairValue | null
    /** A /converter/[par] page's hero copy. */
    intro?: PairIntro
    /** Tests only: the machine with fake actors. */
    logic?: typeof converterMachine
}

/**
 * The converter page's client root. One file at a time: C01 detects the file
 * (lib/media.ts), C02 picks the destination, then the shared job machine
 * (lib/convert/machine.ts) runs upload → conversion → result. States are one
 * page, not routes: a File is not serializable, and ScreenSwap needs the
 * layout mounted. Leaving the page stops the actor, which aborts an upload.
 */
export function Converter({ logic, ...props }: ConverterProps) {
    return (
        <ConverterContext.Provider logic={logic}>
            <EmittedEventsBridge />
            <ConverterScreens {...props} />
        </ConverterContext.Provider>
    )
}

function ConverterScreens({ matrix, initialPair = null, intro }: Omit<ConverterProps, "logic">) {
    const actorRef = ConverterContext.useActorRef()
    const jobScreen = ConverterContext.useSelector((snapshot) => jobScreenFor(snapshot.value))
    const [selection, setSelection] = useState<Selection>({ step: "start", problem: null })
    const [busy, setBusy] = useState(false)
    // Only the latest drop wins if the user drops again while one is being read.
    const latest = useRef(0)

    const detected = selection.step === "choosing" ? selection.detected : null
    const probe = useProbe(detected)
    const targets = detected ? targetsFor(matrix, detected.format) : []

    async function onFiles(files: File[]) {
        if (files.length === 0) return
        const run = ++latest.current
        setBusy(true)
        const result = await detectFile(files, matrix)
        if (run !== latest.current) return
        setBusy(false)
        setSelection(
            result.ok
                ? {
                      step: "choosing",
                      detected: result.detected,
                      target: defaultTarget(matrix, result.detected.format, initialPair),
                  }
                : {
                      step: "start",
                      problem: describeProblem(result.problem, matrix),
                      // C03 swaps the hero too; other refusals stay on C01.
                      multiple: result.problem.kind === "multiple" ? result.problem.count : undefined,
                  },
        )
    }

    function onPickerError() {
        setSelection({
            step: "start",
            problem: { title: "Não deu pra ler o arquivo", description: "Tente selecioná-lo de novo." },
        })
    }

    const backToStart = () => setSelection({ step: "start", problem: null })

    // Changing the format is a repeated action: no re-entrance, only the border moves.
    const setTarget = (target: MediaFormat) =>
        setSelection((current) => (current.step === "choosing" ? { ...current, target } : current))

    const submit = () => {
        if (selection.step !== "choosing" || !selection.target) return
        actorRef.send({
            type: "SUBMIT",
            file: selection.detected.file,
            params: { target: selection.target, contentType: selection.detected.contentType },
        })
    }

    // "Converter outro" / "Escolher outro arquivo": back to a blank C01.
    const startOver = () => {
        actorRef.send({ type: "RESET" })
        backToStart()
    }

    // "Escolher outro formato" (e.g. a silent video sent to MP3): back to C02, same file.
    const chooseAnotherFormat = () => {
        if (!detected) return
        actorRef.send({ type: "RESET" })
        setSelection({ step: "choosing", detected, target: defaultTarget(matrix, detected.format, null) })
    }

    const screen =
        jobScreen !== "idle" && detected
            ? jobScreen
            : selection.step === "start" && selection.multiple
              ? "multiple"
              : selection.step

    const hero = (enter: boolean) => {
        switch (screen) {
            case "start":
                return <StartHero enter={enter} matrix={matrix} intro={intro} />
            case "multiple":
                return <MultipleHero enter={enter} count={selection.step === "start" ? (selection.multiple ?? 0) : 0} />
            case "choosing":
                return <ChooseHero enter={enter} detected={detected!} targets={targets} />
            case "progress":
                return <ConvertingHero enter={enter} detected={detected!} />
            case "result":
                return <ResultHero enter={enter} detected={detected!} />
            case "error":
                return <ErrorHero enter={enter} detected={detected!} />
        }
    }

    const after = (className: string | undefined) => {
        switch (screen) {
            case "start":
            case "multiple":
                return <StartAfter matrix={matrix} className={className} />
            case "choosing":
                return (
                    <ChooseAfter
                        target={selection.step === "choosing" ? selection.target : null}
                        onSubmit={submit}
                        className={className}
                    />
                )
            case "progress":
                return <ConvertingAfter className={className} />
            default:
                return null
        }
    }

    const content = (() => {
        switch (screen) {
            case "start":
            case "multiple":
                return (
                    <StartCard
                        matrix={matrix}
                        problem={selection.step === "start" ? selection.problem : null}
                        busy={busy}
                        onFiles={onFiles}
                        onPickerError={onPickerError}
                    />
                )
            case "choosing":
                return (
                    <ChooseCard
                        detected={detected!}
                        probe={probe}
                        targets={targets}
                        target={selection.step === "choosing" ? selection.target : null}
                        onTargetChange={setTarget}
                        onChangeFile={backToStart}
                        onSubmit={submit}
                    />
                )
            case "progress":
                return <ConvertingCard detected={detected!} probe={probe} />
            case "result":
                return <ResultCard detected={detected!} probe={probe} onConvertAnother={startOver} />
            case "error":
                return (
                    <ErrorCard detected={detected!} onChooseFormat={chooseAnotherFormat} onChooseAnother={startOver} />
                )
        }
    })()

    return (
        <ScreenSwap
            screen={screen}
            hero={hero}
            after={after}
            cardSize={screen === "progress" || screen === "result" ? "flush" : "default"}
            // C02 on phones: flush card (the attribute selector outranks a plain max-md:p-0).
            cardClassName={screen === "choosing" ? "max-md:data-[size=default]:p-0" : undefined}
        >
            {content}
        </ScreenSwap>
    )
}
