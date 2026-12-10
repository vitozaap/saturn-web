import { expect, test } from "@playwright/test"

import { conversionRow, mockConverterApi, movFile, sse, startConversion } from "./fixtures"

// The app's Alerts (Next's route announcer is a role=alert too).
const DROPZONE = '[aria-label="Escolher um arquivo para converter"]'

test("C03: dropping three files asks for one, then a single file moves on", async ({ page }) => {
    await page.goto("/converter", { waitUntil: "networkidle" })
    const dataTransfer = await page.evaluateHandle(() => {
        const dt = new DataTransfer()
        for (const name of ["a.mov", "b.mov", "c.png"]) dt.items.add(new File(["x"], name))
        return dt
    })
    await page.dispatchEvent(DROPZONE, "drop", { dataTransfer })

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Um de cada vez.")
    await expect(page.locator("[data-slot=alert][role=alert]")).toContainText(/Você (soltou|escolheu) 3 arquivos/)

    await page.locator('input[type="file"]').setInputFiles(movFile())
    await expect(page.getByText("Passo 1 de 3 · vídeo detectado")).toBeVisible()
})

test("an unsupported file is refused in place, naming its type", async ({ page }) => {
    await page.goto("/converter", { waitUntil: "networkidle" })
    await page.locator('input[type="file"]').setInputFiles({
        name: "musica.mp3",
        mimeType: "audio/mpeg",
        buffer: Buffer.from([0x49, 0x44, 0x33, 4, 0, 0, 0, 0, 0, 0]),
    })
    const alert = page.locator("[data-slot=alert][role=alert]")
    await expect(alert).toContainText("Esse formato a gente ainda não converte")
    await expect(alert).toContainText("musica.mp3 é um arquivo MP3")
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Outro formato, mesmo arquivo.")
})

test("Falhou: Tentar de novo creates a new conversion with the same file and target", async ({ page }) => {
    const calls = await mockConverterApi(page, (route, attempt) =>
        attempt === 1
            ? sse(route, [
                  {
                      status: "FAILED",
                      progress: null,
                      conversion: conversionRow({ status: "FAILED", error: "Falha ao converter o arquivo.", completedAt: null }),
                  },
              ])
            : sse(route, [{ status: "COMPLETED", progress: null, conversion: conversionRow() }]),
    )
    await startConversion(page)

    await expect(page.getByText("Falhou · MOV → MP4")).toBeVisible()
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Não deu pra converter.")
    await expect(page.locator("[data-slot=alert][role=alert]")).toContainText("A conversão não terminou")
    await page.getByRole("button", { name: "Tentar de novo" }).click()

    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Agora é MP4.")
    expect(calls.created).toHaveLength(2)
    expect(calls.created[1]).toEqual(calls.created[0])
})

test("a silent video sent to MP3 goes back to the format choice with the same file", async ({ page }) => {
    await mockConverterApi(page, (route) =>
        sse(route, [
            {
                status: "FAILED",
                progress: null,
                conversion: conversionRow({ status: "FAILED", targetFormat: "MP3", error: "O vídeo não tem áudio.", completedAt: null }),
            },
        ]),
    )
    await page.goto("/converter", { waitUntil: "networkidle" })
    await page.locator('input[type="file"]').setInputFiles(movFile())
    await page.getByRole("radio", { name: /^MP3/ }).click()
    await page.getByRole("button", { name: "Converter para MP3" }).filter({ visible: true }).click()

    await expect(page.locator("[data-slot=alert][role=alert]")).toContainText("Esse vídeo não tem som")
    await page.getByRole("button", { name: "Escolher outro formato" }).click()

    await expect(page.getByText("Passo 1 de 3 · vídeo detectado")).toBeVisible()
    await expect(page.getByText("entrevista-podcast.mov").filter({ visible: true }).first()).toBeVisible()
    await expect(page.getByRole("radio", { name: /^MP4/ })).toHaveAttribute("aria-checked", "true")
})
