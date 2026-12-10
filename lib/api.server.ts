import "server-only"
import { cookies } from "next/headers"
import type { Compression, ConversionFormat, HistoryPage } from "./types"
import { failure } from "./api"

// GET /compressor — lists every compression owned by the authenticated user.
// Server-only: talks to the backend directly (bypassing the web-origin rewrite)
// and forwards the better-auth session cookie manually, since server-side fetch
// has no cookie jar and `credentials: "include"` is a no-op here.
export async function listCompressions(): Promise<Compression[]> {
    const cookie = (await cookies()).toString()
    const res = await fetch(`${process.env.API_URL}/compressor`, {
        method: "GET",
        headers: { cookie },
        cache: "no-store",
    })
    if (!res.ok) throw await failure(res, "Falha ao carregar o histórico.")
    return res.json()
}


// GET /converter/formats — the converter's format matrix (public, no session).
// The single source of truth: the web app keeps no copy of it. Kept in the
// fetch cache and revalidated daily. Throws when the API is down, on purpose,
// so the UI never offers a pair the API would refuse. Also runs during
// `next build` (prerender attempt of /converter): CI needs a live API_URL.
export async function getConversionFormats(): Promise<ConversionFormat[]> {
    const res = await fetch(`${process.env.API_URL}/converter/formats`, {
        method: "GET",
        next: { revalidate: 86_400 },
    })
    if (!res.ok) throw await failure(res, "Falha ao carregar os formatos do conversor.")
    return res.json()
}

export interface ListHistoryInput {
    /** nextCursor of the previous page; omit for the first page. */
    cursor?: string
    /** Page size, 1–50 on the API (20 when omitted). */
    limit?: number
}

// GET /history — compressions and conversions in one list, newest first,
// keyset-paginated. Same cookie forwarding as listCompressions.
export async function listHistory(input: ListHistoryInput = {}): Promise<HistoryPage> {
    const cookie = (await cookies()).toString()
    const params = new URLSearchParams()
    if (input.cursor) params.set("cursor", input.cursor)
    if (input.limit != null) params.set("limit", String(input.limit))
    const query = params.size ? `?${params}` : ""
    const res = await fetch(`${process.env.API_URL}/history${query}`, {
        method: "GET",
        headers: { cookie },
        cache: "no-store",
    })
    if (!res.ok) throw await failure(res, "Falha ao carregar o histórico.")
    return res.json()
}
