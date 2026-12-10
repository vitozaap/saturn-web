"use client"

import { formatBytes, videoFormatLabel } from "@/lib/format"
import { UploaderContext } from "./uploader-context"

/** File name + "248,3 MB · video/mp4 · preset MID", read from the machine's inputs. */
export function useFileInfo() {
    const file = UploaderContext.useSelector((snapshot) => snapshot.context.file)
    const preset = UploaderContext.useSelector((snapshot) => snapshot.context.params.preset)
    const compressionId = UploaderContext.useSelector((snapshot) => snapshot.context.jobId)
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
