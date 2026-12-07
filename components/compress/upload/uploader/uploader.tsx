"use client"

import { useEffect } from "react"
import { toast } from "sonner"
import { AnimatePresence, m } from "motion/react"

import { heroSwap } from "@/lib/motion"
import { UploadForm } from "../uploadForm"
import { usePosterPair } from "./usePosterPair"
import { UploaderContext } from "./uploader-context"
import { SendingScreen } from "./sending-screen"
import { CompressingScreen } from "./compressing-screen"
import { ErrorScreen } from "./error-screen"
import { ResultScreen } from "./result-screen"

type Screen = "idle" | "sending" | "compressing" | "error" | "result"

function screenFor(value: unknown): Screen {
    if (typeof value === "object" && value !== null && "compressing" in value) return "compressing"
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

function UploaderScreens() {
    const screen = UploaderContext.useSelector((snapshot) => screenFor(snapshot.value))
    const file = UploaderContext.useSelector((snapshot) => snapshot.context.file)

    // Owned here, not per screen: `usePosterPair` decodes the video once per
    // File, during the upload and compression, so the frame is ready on the result.
    const poster = usePosterPair(file)

    return (
        <AnimatePresence mode="wait" initial={false}>
            <m.div key={screen} {...heroSwap}>
                {screen === "idle" && <UploadForm />}
                {screen === "sending" && <SendingScreen />}
                {screen === "compressing" && <CompressingScreen />}
                {screen === "error" && <ErrorScreen />}
                {screen === "result" && <ResultScreen poster={poster.before} duration={poster.duration} />}
            </m.div>
        </AnimatePresence>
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
