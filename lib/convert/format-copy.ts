import type { MediaFormat } from "@/lib/types"

export type FormatCopy = {
    /** One-word use, e.g. "Universal". */
    title: string
    /** One short line of help. */
    description: string
}

// The FormatOption copy (C02). Video/animation/audio come from the frame;
// image destinations have no frame yet (P-14) and use the plan's proposal.
// AVI and HEIC are source-only today, so they are never shown as options.
const COPY: Partial<Record<MediaFormat, FormatCopy>> = {
    MP4: { title: "Universal", description: "Abre em qualquer lugar." },
    WEBM: { title: "Web", description: "Leve, pra sites." },
    MOV: { title: "Apple", description: "Pra iMovie e Final Cut." },
    // D-5: no "e legendas" — the worker drops subtitle streams.
    MKV: { title: "Arquivo", description: "Guarda faixas." },
    GIF: { title: "Animação", description: "Sem som, até 15 s." },
    MP3: { title: "Só o áudio", description: "Tira o som do vídeo." },
    M4A: { title: "Áudio leve", description: "Toca bem no iPhone." },
    WAV: { title: "Sem perda", description: "Pra editar o som." },
    JPG: { title: "Universal", description: "Abre em qualquer lugar." },
    PNG: { title: "Sem perda", description: "Guarda transparência." },
    WEBP: { title: "Web", description: "Leve, pra sites." },
    AVIF: { title: "Mais leve", description: "O menor, nos navegadores novos." },
}

/** Copy for a destination; falls back to the bare code if the API ever adds a target without copy. */
export function formatCopy(format: MediaFormat): FormatCopy {
    return COPY[format] ?? { title: format, description: "" }
}

export function hasFormatCopy(format: MediaFormat): boolean {
    return format in COPY
}
