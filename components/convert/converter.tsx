"use client"

import { useRef, useState } from "react"

import { ScreenSwap } from "@/components/tool/screen-swap"
import { describeProblem, type ProblemCopy } from "@/lib/convert/problems"
import { useProbe } from "@/lib/hooks/use-probe"
import { detectFile, type DetectedFile } from "@/lib/media"
import type { ConversionFormat } from "@/lib/types"
import { ChooseFileHeader, ChooseHero } from "./choose-screen"
import { StartAfter, StartCard, StartHero } from "./start-screen"

/** Before the upload: C01 (with the last refusal, if any) or C02 for a detected file. */
type Selection = { step: "start"; problem: ProblemCopy | null } | { step: "choosing"; detected: DetectedFile }

/**
 * The converter page's client root. One file at a time: C01 detects the file
 * (lib/media.ts) and only a valid one reaches C02. States are one page, not
 * routes: a File is not serializable, and ScreenSwap needs the layout mounted.
 */
export function Converter({
    matrix,
}: {
    /** GET /converter/formats, fetched on the server. */
    matrix: ConversionFormat[]
}) {
    const [selection, setSelection] = useState<Selection>({ step: "start", problem: null })
    const [busy, setBusy] = useState(false)
    // Only the latest drop wins if the user drops again while one is being read.
    const latest = useRef(0)

    const detected = selection.step === "choosing" ? selection.detected : null
    const probe = useProbe(detected)

    async function onFiles(files: File[]) {
        if (files.length === 0) return
        const run = ++latest.current
        setBusy(true)
        const result = await detectFile(files, matrix)
        if (run !== latest.current) return
        setBusy(false)
        setSelection(
            result.ok
                ? { step: "choosing", detected: result.detected }
                : { step: "start", problem: describeProblem(result.problem, matrix) },
        )
    }

    function onPickerError() {
        setSelection({
            step: "start",
            problem: { title: "Não deu pra ler o arquivo", description: "Tente selecioná-lo de novo." },
        })
    }

    const backToStart = () => setSelection({ step: "start", problem: null })

    return (
        <ScreenSwap
            screen={selection.step}
            hero={(enter) =>
                selection.step === "start" ? (
                    <StartHero enter={enter} matrix={matrix} />
                ) : (
                    <ChooseHero enter={enter} detected={selection.detected} />
                )
            }
            after={(className) => (selection.step === "start" ? <StartAfter matrix={matrix} className={className} /> : null)}
        >
            {selection.step === "start" ? (
                <StartCard
                    matrix={matrix}
                    problem={selection.problem}
                    busy={busy}
                    onFiles={onFiles}
                    onPickerError={onPickerError}
                />
            ) : (
                <ChooseFileHeader detected={selection.detected} probe={probe} onChangeFile={backToStart} />
            )}
        </ScreenSwap>
    )
}
