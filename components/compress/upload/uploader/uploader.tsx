"use client"

import { useEffect, useState } from "react"
import { toast } from "sonner"
import { AnimatePresence, m } from "motion/react"

import { ToolLayout } from "@/components/compress/tool-layout"
import { Card } from "@/components/ui/card"
import { cardSwap, heroSwap } from "@/lib/motion"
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

/**
 * The layout and the card stay mounted across states; only what changed moves
 * (design system §8, "troca de estado"). First load: the hero staggers in and the
 * card rises at 240ms. After a swap: the hero copy fades in place (300ms) and the
 * card's inner blocks rise 0/120/240/360ms. The card's height changes without animating.
 */
function UploaderScreens() {
    const screen = UploaderContext.useSelector((snapshot) => screenFor(snapshot.value))
    const file = UploaderContext.useSelector((snapshot) => snapshot.context.file)
    const preset = UploaderContext.useSelector((snapshot) => snapshot.context.preset)

    // Owned here, not per screen: `usePosterPair` decodes the video once per
    // File, during the upload and compression, so the frames are ready on the result.
    const poster = usePosterPair(file, preset)

    // Sticky "a swap has happened": the first-load entrance never replays, even
    // when "Comprimir outro" brings the idle screen back.
    const [previous, setPrevious] = useState(screen)
    const [swapped, setSwapped] = useState(false)
    if (previous !== screen) {
        setPrevious(screen)
        setSwapped(true)
    }
    const enter = !swapped

    const hero = {
        idle: <IdleHero enter={enter} />,
        sending: <SendingHero enter={enter} />,
        compressing: <CompressingHero enter={enter} />,
        error: <ErrorHero enter={enter} />,
        result: <ResultHero enter={enter} />,
    }[screen]

    const content = {
        idle: <UploadForm />,
        sending: <SendingCard />,
        compressing: <CompressingCard />,
        error: <ErrorCard />,
        result: <ResultCard before={poster.before} after={poster.after} duration={poster.duration} />,
    }[screen]

    // Below the card (phones/tablets). On a swap it rises after the card's blocks.
    const afterClass = cn(swapped && "animate-enter [--enter-delay:360ms]")
    const after =
        screen === "idle" ? (
            <IdleAfter className={afterClass} />
        ) : screen === "compressing" ? (
            <CompressingAfter className={afterClass} />
        ) : null

    return (
        <ToolLayout
            hero={
                <AnimatePresence mode="wait" initial={false}>
                    <m.div key={screen} className="min-w-0" {...heroSwap}>
                        {hero}
                    </m.div>
                </AnimatePresence>
            }
        >
            <Card size={screen === "result" ? "flush" : "default"} className={cn(screen === "idle" && IDLE_CARD_CLASS)}>
                <AnimatePresence mode="wait" initial={false}>
                    <m.div key={screen} className={cn(swapped && "stagger stagger-swap")} {...cardSwap}>
                        {content}
                    </m.div>
                </AnimatePresence>
            </Card>
            {after}
        </ToolLayout>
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
