import type { Page, Route } from "@playwright/test"

export const CONVERSION_ID = "018f8a1e-7b2c-7000-8000-1c2d3e4f5a6b"
const UPLOAD_URL = "https://s3.test/put"

/** A file whose header file-type recognizes as MP4/QuickTime; the browser can't decode it, so the probe shows "—". */
export function movFile(name = "entrevista-podcast.mov") {
    const header = [0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x71, 0x74, 0x20, 0x20, 0, 0, 2, 0, 0x71, 0x74, 0x20, 0x20, 0, 0, 0, 0]
    return { name, mimeType: "video/quicktime", buffer: Buffer.from([...header, ...new Array(2048).fill(0)]) }
}

/** An iPhone-style HEIC header (ftyp heic), recognized by file-type. */
export function heicFile(name = "IMG_4821.HEIC") {
    const header = [0, 0, 0, 0x18, 0x66, 0x74, 0x79, 0x70, 0x68, 0x65, 0x69, 0x63, 0, 0, 0, 0, 0x6d, 0x69, 0x66, 0x31, 0x68, 0x65, 0x69, 0x63]
    return { name, mimeType: "", buffer: Buffer.from([...header, ...new Array(2048).fill(0)]) }
}

/** A real 4×3 PNG, served as the converted image's preview. */
const PREVIEW_PNG = Buffer.from(
    "iVBORw0KGgoAAAANSUhEUgAAAAQAAAADCAIAAAA7ljmRAAAAEklEQVR4nGP4z8DAwMDAwMAAAA4AAWa6jVQAAAAASUVORK5CYII=",
    "base64",
)

export type SseEvent = { status: string; progress: number | null; conversion: unknown }

export function conversionRow(overrides: Record<string, unknown> = {}) {
    return {
        id: CONVERSION_ID,
        filename: "entrevista-podcast.mov",
        outputFilename: "entrevista-podcast.mp4",
        status: "COMPLETED",
        contentType: "video/quicktime",
        sourceFormat: "MOV",
        targetFormat: "MP4",
        sourceSize: "2072",
        outputSize: "1500",
        error: null,
        createdAt: new Date(Date.now() - 12_000).toISOString(),
        updatedAt: new Date().toISOString(),
        completedAt: new Date().toISOString(),
        ...overrides,
    }
}

/** One SSE response: the events, then the server closes it. `retry` keeps EventSource from reconnecting on its own. */
export function sse(route: Route, events: SseEvent[], retryMs = 600_000) {
    const body = `retry: ${retryMs}\n\n` + events.map((event) => `data: ${JSON.stringify(event)}\n\n`).join("")
    return route.fulfill({ status: 200, headers: { "Content-Type": "text/event-stream", "Cache-Control": "no-cache" }, body })
}

/**
 * Stubs every browser call of the converter flow. `onStream` answers each
 * (re)connection of GET /api/converter/:id/stream; its argument counts them.
 */
export async function mockConverterApi(page: Page, onStream: (route: Route, attempt: number) => Promise<void>) {
    const calls = { created: [] as unknown[], uploads: 0, confirms: 0, streams: 0, downloads: 0, navigations: 0 }

    await page.route("**/api/auth/get-session", (route) =>
        route.fulfill({
            json: {
                session: { id: "s1", userId: "u1", expiresAt: new Date(Date.now() + 86_400_000).toISOString() },
                user: { id: "u1", name: "Anônimo", email: "anon@example.com", isAnonymous: true },
            },
        }),
    )
    await page.route("**/api/converter", async (route) => {
        calls.created.push(route.request().postDataJSON())
        await route.fulfill({ status: 201, json: { conversionId: CONVERSION_ID, uploadUrl: UPLOAD_URL, sourceKey: "k" } })
    })
    await page.route(UPLOAD_URL, async (route) => {
        const cors = {
            "Access-Control-Allow-Origin": "*",
            "Access-Control-Allow-Methods": "PUT",
            "Access-Control-Allow-Headers": "Content-Type",
        }
        if (route.request().method() === "OPTIONS") return route.fulfill({ status: 204, headers: cors })
        calls.uploads++
        await route.fulfill({ status: 200, headers: cors })
    })
    await page.route("**/api/converter/confirm-upload", async (route) => {
        calls.confirms++
        await route.fulfill({ status: 200 })
    })
    await page.route(`**/api/converter/${CONVERSION_ID}/stream`, async (route) => {
        calls.streams++
        await onStream(route, calls.streams)
    })
    await page.route("**/api/converter/download", async (route) => {
        calls.downloads++
        await route.fulfill({ status: 200, contentType: "text/plain", body: "https://s3.test/get" })
    })
    // The presigned output: an image preview, or an attachment when navigated to ("Baixar").
    await page.route("https://s3.test/get", async (route) => {
        if (route.request().isNavigationRequest()) {
            calls.navigations++
            return route.fulfill({
                status: 200,
                headers: { "Content-Type": "application/octet-stream", "Content-Disposition": 'attachment; filename="out"' },
                body: "x",
            })
        }
        const accept = route.request().headers()["accept"] ?? ""
        if (accept.includes("image")) return route.fulfill({ status: 200, contentType: "image/png", body: PREVIEW_PNG })
        // Video/audio previews: nothing decodable here, the UI falls back.
        await route.fulfill({ status: 404 })
    })
    return calls
}

/** C01 → C02 with a MOV, then submit the pre-selected MP4. */
export async function startConversion(page: Page) {
    // networkidle: hydrated, so the dropzone's handlers are attached.
    await page.goto("/converter", { waitUntil: "networkidle" })
    await page.locator('input[type="file"]').setInputFiles(movFile())
    await page.getByText("Passo 1 de 3").waitFor()
    await page.getByRole("button", { name: "Converter para MP4" }).filter({ visible: true }).click()
}
