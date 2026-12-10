"use server"

import { revalidatePath } from "next/cache"
import { cookies } from "next/headers"

import { failure } from "@/lib/api"
import type { HistoryKind } from "@/lib/types"

const ENDPOINT: Record<HistoryKind, string> = { COMPRESSION: "compressor", CONVERSION: "converter" }
const BUSY: Record<HistoryKind, string> = {
    COMPRESSION: "Essa compressão ainda está sendo processada.",
    CONVERSION: "Essa conversão ainda está sendo processada.",
}

/** DELETE /compressor/:id or /converter/:id (409 while QUEUED/PROCESSING). */
export async function deleteHistoryItemAction(kind: HistoryKind, id: string): Promise<{ error?: string }> {
    const cookie = (await cookies()).toString()
    const res = await fetch(`${process.env.API_URL}/${ENDPOINT[kind]}/${id}`, {
        method: "DELETE",
        headers: { cookie },
    })
    if (!res.ok) {
        if (res.status === 409) return { error: BUSY[kind] }
        return { error: (await failure(res, "Falha ao apagar o arquivo.")).message }
    }
    // Re-renders the History server component, so the deleted row disappears
    // from both the table and the cards.
    revalidatePath("/history")
    return {}
}
