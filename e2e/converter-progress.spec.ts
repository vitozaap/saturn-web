import { expect, test } from "@playwright/test"

import { conversionRow, mockConverterApi, sse, startConversion } from "./fixtures"

test("MOV → MP4: upload, conversion screen, ready", async ({ page }) => {
    // route.fulfill sends a whole body at once, so the stream is held until the
    // test has seen the conversion screen.
    let release!: () => void
    const held = new Promise<void>((resolve) => (release = resolve))
    const calls = await mockConverterApi(page, async (route) => {
        await held
        await sse(route, [
            { status: "QUEUED", progress: null, conversion: null },
            { status: "PROCESSING", progress: 40, conversion: null },
            { status: "COMPLETED", progress: null, conversion: conversionRow() },
        ])
    })
    await startConversion(page)

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Convertendo para MP4.")
    await expect(page.getByText("Passo 2 de 3 · MOV → MP4")).toBeVisible()
    // Desktop: "Pode trocar de aba" in the hero; phones: "Pode sair do app" below the card.
    await expect(page.getByText(/Pode trocar de aba|Pode sair do app/).filter({ visible: true })).toBeVisible()
    release()
    await expect(page.getByText("Disponível por 24h")).toBeVisible()
    expect(calls.created).toEqual([{ filename: "entrevista-podcast.mov", contentType: "video/quicktime", targetFormat: "MP4" }])
    expect(calls.uploads).toBe(1)
    expect(calls.confirms).toBe(1)
    // The converter never offers to cancel (D-2).
    await expect(page.getByRole("button", { name: /Cancelar/ })).toHaveCount(0)
})

test("connection drops: Sem conexão with the last reading, back on its own when the network returns", async ({
    page,
    context,
}) => {
    await mockConverterApi(page, (route, attempt) =>
        attempt === 1
            ? // The stream dies mid-conversion (no terminal event): EventSource errors.
              sse(route, [{ status: "PROCESSING", progress: 71, conversion: null }])
            : sse(route, [{ status: "COMPLETED", progress: null, conversion: conversionRow() }]),
    )
    await startConversion(page)

    await expect(page.getByText("Sem conexão", { exact: true }).filter({ visible: true })).toBeVisible()
    // The last reading stays on screen, greyed.
    await expect(page.getByText("71%", { exact: true })).toBeVisible()
    await expect(page.getByText(/Última leitura · há \d+ s/)).toBeVisible()

    await context.setOffline(true)
    await context.setOffline(false)
    // The `online` event reconnects without a click; the first event is the current state.
    await expect(page.getByText("Disponível por 24h")).toBeVisible()
})

test("connection drops: Tentar agora reconnects", async ({ page }) => {
    await mockConverterApi(page, (route, attempt) =>
        attempt === 1
            ? sse(route, [{ status: "PROCESSING", progress: 30, conversion: null }])
            : sse(route, [{ status: "COMPLETED", progress: null, conversion: conversionRow() }]),
    )
    await startConversion(page)

    await page.getByRole("button", { name: "Tentar agora" }).filter({ visible: true }).click()
    await expect(page.getByText("Disponível por 24h")).toBeVisible()
})
