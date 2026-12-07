"use client"

import { formatBytes, videoFormatLabel } from "@/lib/format"
import { UploaderContext } from "./uploader-context"

/** File name + "248,3 MB · video/mp4 · preset MID", read from the machine's inputs. */
export function useFileInfo() {
    const file = UploaderContext.useSelector((snapshot) => snapshot.context.file)
    const preset = UploaderContext.useSelector((snapshot) => snapshot.context.preset)
    const compressionId = UploaderContext.useSelector((snapshot) => snapshot.context.compressionId)
    const size = file?.size ?? 0
    return {
        name: file?.name ?? "",
        size,
        sizeLabel: formatBytes(size),
        // Long form on desktop ("video/mp4 · preset MID"), short on phones ("MP4 · MID").
        meta: (
            <>
                <span className="hidden md:inline">{[formatBytes(size), file?.type || "vídeo", `preset ${preset}`].join(" · ")}</span>
                <span className="md:hidden">{[formatBytes(size), videoFormatLabel(file?.type ?? ""), preset].join(" · ")}</span>
            </>
        ),
        preset,
        compressionId,
    }
}

/** Bottom row of the process cards: the compression ID on the left, one action on the right. */
export function CardFooterRow({ id, children }: { id: string | null; children?: React.ReactNode }) {
    if (!id && !children) return null
    return (
        <div className="mt-2 flex min-h-8 items-center gap-3 border-t pt-[18px]">
            {id && <span className="truncate font-mono text-2xs text-muted-foreground">ID {id}</span>}
            <div className="ml-auto shrink-0">{children}</div>
        </div>
    )
}
