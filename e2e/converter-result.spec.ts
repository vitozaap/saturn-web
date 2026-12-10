import { expect, test } from "@playwright/test"

import { conversionRow, heicFile, mockConverterApi, sse, startConversion } from "./fixtures"

test("HEIC → JPG: detected without a MIME, converted, previewed 4:3, downloaded", async ({ page }) => {
    const calls = await mockConverterApi(page, (route) =>
        sse(route, [
            { status: "PROCESSING", progress: null, conversion: null },
            {
                status: "COMPLETED",
                progress: null,
                conversion: conversionRow({
                    filename: "IMG_4821.HEIC",
                    outputFilename: "IMG_4821.jpg",
                    contentType: "image/heic",
                    sourceFormat: "HEIC",
                    targetFormat: "JPG",
                    sourceSize: "3800000",
                    outputSize: "1100000",
                }),
            },
        ]),
    )
    await page.goto("/converter", { waitUntil: "networkidle" })
    await page.locator('input[type="file"]').setInputFiles(heicFile())
    await expect(page.getByText("Passo 1 de 3 · imagem detectada")).toBeVisible()
    // HEIC goes to all 4 image formats, JPG pre-selected.
    await expect(page.getByRole("radio", { name: /^JPG/ })).toHaveAttribute("aria-checked", "true")
    await page.getByRole("button", { name: "Converter para JPG" }).filter({ visible: true }).click()

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Agora é JPG.")
    expect(calls.created).toEqual([{ filename: "IMG_4821.HEIC", contentType: "image/heic", targetFormat: "JPG" }])
    await expect(page.getByText("IMG_4821.jpg")).toBeVisible()
    await expect(page.getByText("HEIC → JPG")).toBeVisible()
    // Desktop: the Diferença stat; phones: Novo's caption.
    await expect(page.getByText("2,6 MB a menos").filter({ visible: true })).toBeVisible()
    const preview = page.getByRole("img", { name: "Prévia de IMG_4821.jpg" })
    await expect(preview).toBeVisible()
    const box = (await preview.locator("..").boundingBox())!
    expect(Math.round((box.width / box.height) * 3)).toBe(4) // 4:3 (D-7)

    const download = page.waitForEvent("download")
    await page.getByRole("button", { name: "Baixar JPG" }).click()
    await download
    // The click asked the API for a fresh URL and navigated to it (the preview's
    // own URL request may run twice in dev under StrictMode).
    expect(calls.navigations).toBe(1)
    expect(calls.downloads).toBeGreaterThanOrEqual(2)
})

test("MOV → MP4: C06 with a fallback preview, then Converter outro", async ({ page }) => {
    await mockConverterApi(page, (route) =>
        sse(route, [{ status: "COMPLETED", progress: null, conversion: conversionRow({ outputSize: "1036" }) }]),
    )
    await startConversion(page)

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Agora é MP4.")
    await expect(page.getByText(/^Pronto · em \d+ s$/)).toBeVisible()
    await expect(page.getByText("Prévia indisponível neste navegador.")).toBeVisible()
    await expect(page.getByText(/H\.264/).filter({ visible: true })).toBeVisible()
    await expect(page.getByText(/Disponível por 24h/)).toBeVisible()
    // D-8: no bridge to the compression.
    await expect(page.getByText(/Comprimir este vídeo/)).toHaveCount(0)

    await page.getByRole("button", { name: "Converter outro" }).click()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Outro formato, mesmo arquivo.")
})
