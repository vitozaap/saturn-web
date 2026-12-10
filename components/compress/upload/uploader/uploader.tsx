"use client"

import { useEffect } from "react"
import { toast } from "sonner"

import { ScreenSwap } from "@/components/tool/screen-swap"
import { cn } from "@/lib/utils"
import { IDLE_CARD_CLASS, IdleAfter, IdleHero, UploadForm } from "../uploadForm"
import { usePosterPair } from "./usePosterPair"
import { UploaderContext } from "./uploader-context"
import { SendingCard, SendingHero } from "./sending-screen"
import { CompressingAfter, CompressingCard, CompressingHero } from "./compressing-screen"
import { ErrorCard, ErrorHero } from "./error-screen"
import { ResultCard, ResultHero } from "./result-screen"

type Screen = "idle" | "sending" | "compressing" | "error" | "result"

function screenFor(value: unknown): Screen {
    if (typeof value === "object" && value !== null && "processing" in value) return "compressing"
    switch (value) {
        case "creating":
        case "uploading":
        case "confirming":
            return "sending"
        case "error":
            return "error"
        case "completed":
        case "downloading":
            return "result"
        default:
            return "idle"
    }
}

function EmittedEventsBridge() {
    const actorRef = UploaderContext.useActorRef()

    useEffect(() => {
        const subs = [
            actorRef.on("notify", ({ message }) => toast(message)),
            actorRef.on("download", ({ url }) => {
                window.location.href = url
            }),
        ]
        return () => subs.forEach((sub) => sub.unsubscribe())
    }, [actorRef])

    return null
}

/** One screen per machine phase; the shared ScreenSwap animates between them. */
function UploaderScreens() {
    const screen = UploaderContext.useSelector((snapshot) => screenFor(snapshot.value))
    const file = UploaderContext.useSelector((snapshot) => snapshot.context.file)
    const preset = UploaderContext.useSelector((snapshot) => snapshot.context.params.preset)

    // Owned here, not per screen: `usePosterPair` decodes the video once per
    // File, during the upload and compression, so the frames are ready on the result.
    const poster = usePosterPair(file, preset)

    const content = {
        idle: <UploadForm />,
        sending: <SendingCard />,
        compressing: <CompressingCard />,
        error: <ErrorCard />,
        result: <ResultCard before={poster.before} after={poster.after} duration={poster.duration} />,
    }[screen]

    return (
        <ScreenSwap
            screen={screen}
            hero={(enter) =>
                ({
                    idle: <IdleHero enter={enter} />,
                    sending: <SendingHero enter={enter} />,
                    compressing: <CompressingHero enter={enter} />,
                    error: <ErrorHero enter={enter} />,
                    result: <ResultHero enter={enter} />,
                })[screen]
            }
            after={(className) =>
                screen === "idle" ? (
                    <IdleAfter className={className} />
                ) : screen === "compressing" ? (
                    <CompressingAfter className={className} />
                ) : null
            }
            cardSize={screen === "result" ? "flush" : "default"}
            cardClassName={cn(screen === "idle" && IDLE_CARD_CLASS)}
        >
            {content}
        </ScreenSwap>
    )
}

export function Uploader() {
    return (
        <UploaderContext.Provider>
            <EmittedEventsBridge />
            <UploaderScreens />
        </UploaderContext.Provider>
    )
}
