import type { Preset } from "@/lib/types"

export interface PresetItem {
    selector: Preset
    title: string
    description: string
    /** Typical output size, % of the original. Only a guide: the real ratio comes from the worker. */
    estimate: number
    recommended?: boolean
}

export const items: PresetItem[] = [
    {
        selector: "LOW",
        title: "Máxima economia",
        description: "Encolhe ao máximo. Bom pra WhatsApp, prévias e rascunhos.",
        estimate: 20,
    },
    {
        selector: "MID",
        title: "Equilibrado",
        description: "Bem menor, sem perda visível. O ideal pra quase tudo.",
        estimate: 35,
        recommended: true,
    },
    {
        selector: "HIGH",
        title: "Máxima qualidade",
        description: "Prioriza cada detalhe. Pra apresentações e publicação.",
        estimate: 60,
    },
]
