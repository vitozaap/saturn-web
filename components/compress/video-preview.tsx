import { Film, Play } from "lucide-react"

import { Badge } from "@/components/ui/badge"

/**
 * Top of the result card: a frame of the user's own video. The play glyph is
 * decorative (aria-hidden) — the compressed file is downloaded, not streamed.
 */
export function VideoPreview({ poster, duration, alt }: { poster: string | null; duration?: string; alt: string }) {
    return (
        <div className="relative aspect-video overflow-hidden bg-muted">
            {poster ? (
                // A blob: URL of a locally decoded frame; next/image has nothing to optimize here.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={poster} alt={alt} className="size-full object-cover" />
            ) : (
                <div className="grid size-full place-items-center text-muted-foreground">
                    <Film className="size-8" />
                </div>
            )}
            <span aria-hidden="true" className="absolute top-1/2 left-1/2 grid size-14 -translate-1/2 place-items-center rounded-full bg-card text-foreground shadow-card">
                <Play className="size-5 translate-x-px fill-current" />
            </span>
            {duration && (
                <span className="absolute bottom-3.5 left-3.5 rounded-sm bg-black/60 px-[7px] py-1 font-mono text-2xs text-white">
                    {duration}
                </span>
            )}
            <Badge variant="default" className="absolute top-3.5 right-3.5">
                Pronto
            </Badge>
        </div>
    )
}
