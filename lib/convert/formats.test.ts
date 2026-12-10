import { describe, expect, it } from "vitest"

import { FORMATS_FIXTURE as matrix } from "./fixtures/formats"
import { formatCopy, hasFormatCopy } from "./format-copy"
import { defaultTarget, groupTargets, pairSlug, parsePairSlug, targetsFor } from "./formats"

describe("targetsFor", () => {
    it("never offers the source format itself (D-1): MOV has 7", () => {
        const targets = targetsFor(matrix, "MOV")
        expect(targets).not.toContain("MOV")
        expect(targets).toHaveLength(7)
    })

    it("is empty for a format that is not a source (audio)", () => {
        expect(targetsFor(matrix, "MP3")).toEqual([])
    })
})

describe("groupTargets", () => {
    it("splits a video's targets into Vídeo and Animação e áudio, in C02 order", () => {
        expect(groupTargets(targetsFor(matrix, "AVI"))).toEqual([
            { family: "video", label: "Vídeo", formats: ["MP4", "WEBM", "MOV", "MKV"] },
            { family: "animation-audio", label: "Animação e áudio", formats: ["GIF", "MP3", "M4A", "WAV"] },
        ])
    })

    it("drops empty families (GIF only goes to video)", () => {
        expect(groupTargets(targetsFor(matrix, "GIF"))).toEqual([
            { family: "video", label: "Vídeo", formats: ["MP4", "WEBM"] },
        ])
    })

    it("puts image targets under Imagem", () => {
        expect(groupTargets(targetsFor(matrix, "HEIC"))).toEqual([
            { family: "image", label: "Imagem", formats: ["JPG", "PNG", "WEBP", "AVIF"] },
        ])
    })
})

describe("pair slugs", () => {
    it("round-trips", () => {
        expect(pairSlug("MOV", "MP4")).toBe("mov-para-mp4")
        expect(parsePairSlug("mov-para-mp4")).toEqual({ from: "MOV", to: "MP4" })
    })

    it.each(["", "mov-mp4", "mov-para-", "xyz-para-mp4", "mov-para-mov", "MOV-para-MP4", "mov-para-mp4-x"])(
        "rejects %j",
        (slug) => expect(parsePairSlug(slug)).toBeNull(),
    )
})

describe("defaultTarget", () => {
    it("uses the [par] target when it matches the detected source", () => {
        expect(defaultTarget(matrix, "MOV", { from: "MOV", to: "WEBM" })).toBe("WEBM")
    })

    it("ignores a [par] for another source", () => {
        expect(defaultTarget(matrix, "MOV", { from: "HEIC", to: "JPG" })).toBe("MP4")
    })

    it("falls back past the recommended one when it is the source (MP4 → WEBM)", () => {
        expect(defaultTarget(matrix, "MP4")).toBe("WEBM")
        expect(defaultTarget(matrix, "MP4", { from: "MP4", to: "MP4" })).toBe("WEBM")
    })

    it("recommends JPG for images and returns null for non-sources", () => {
        expect(defaultTarget(matrix, "HEIC")).toBe("JPG")
        expect(defaultTarget(matrix, "PNG")).toBe("JPG")
        expect(defaultTarget(matrix, "JPG")).toBe("PNG")
        expect(defaultTarget(matrix, "MP3")).toBeNull()
    })
})

describe("formatCopy", () => {
    it("has copy for every destination the API offers", () => {
        const targets = new Set(matrix.flatMap((entry) => entry.targets))
        for (const target of targets) expect(hasFormatCopy(target), target).toBe(true)
    })

    it("keeps MKV without the subtitles promise (D-5)", () => {
        expect(formatCopy("MKV").description).toBe("Guarda faixas.")
    })
})
