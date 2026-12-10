import { Film, Image as ImageIcon, Music } from "lucide-react"

import { FORMAT_KIND } from "@/lib/convert/formats"
import type { ConversionFormat, MediaFormat } from "@/lib/types"

function chunk<T>(list: T[], size: number): T[][] {
    const rows: T[][] = []
    for (let i = 0; i < list.length; i += size) rows.push(list.slice(i, i + size))
    return rows
}

/**
 * "O que dá pra converter" (C01 desktop): what the converter reads, from the
 * API matrix. Audio is output only (D-3), so its column lists what comes out
 * of a video, not what can be sent.
 */
export function SupportedFormats({ matrix }: { matrix: ConversionFormat[] }) {
    const video = matrix.filter((entry) => entry.kind === "VIDEO").map((entry) => entry.format)
    const image = matrix.filter((entry) => entry.kind === "IMAGE").map((entry) => entry.format)
    const audio = [...new Set(matrix.flatMap((entry) => entry.targets))].filter(
        (format) => FORMAT_KIND[format] === "AUDIO",
    )

    const columns: { label: string; icon: React.ReactNode; lines: string[] }[] = [
        { label: "Vídeo", icon: <Film />, lines: chunk(video, 3).map(join) },
        { label: "Imagem", icon: <ImageIcon />, lines: chunk(image, 3).map(join) },
        { label: "Áudio", icon: <Music />, lines: [...chunk(audio, 3).map(join), "tirado de vídeos"] },
    ]

    return (
        <section aria-labelledby="supported-formats">
            <div className="mb-3 flex items-baseline justify-between gap-3">
                <h2 id="supported-formats" className="text-sm font-medium tracking-tight">
                    O que dá pra converter
                </h2>
                <span className="label-mono">Detectado ao enviar</span>
            </div>
            <div className="grid grid-cols-3 rounded-lg border">
                {columns.map((column, index) => (
                    <div key={column.label} className={index > 0 ? "border-l px-4 py-3.5" : "px-4 py-3.5"}>
                        <p className="flex items-center gap-2 text-sm font-semibold tracking-tight [&_svg]:size-4">
                            {column.icon}
                            {column.label}
                        </p>
                        <p className="mt-2 font-mono text-2xs leading-[1.7] tracking-label text-muted-foreground">
                            {column.lines.map((line, i) => (
                                <span key={i} className="block">
                                    {line}
                                </span>
                            ))}
                        </p>
                    </div>
                ))}
            </div>
        </section>
    )
}

function join(formats: MediaFormat[]): string {
    return formats.join(" · ")
}
