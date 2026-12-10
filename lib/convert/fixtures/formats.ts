import type { ConversionFormat, MediaFormat } from "@/lib/types"

// Test fixture: exactly what GET /converter/formats returns on the backend's
// develop (conversion.formats.ts → listSourceFormats). Tests only — the app
// always fetches the real matrix.
const VIDEO: MediaFormat[] = ["MP4", "WEBM", "MOV", "MKV", "GIF", "MP3", "M4A", "WAV"]
const IMAGE: MediaFormat[] = ["JPG", "PNG", "WEBP", "AVIF"]
const except = (list: MediaFormat[], f: MediaFormat) => list.filter((t) => t !== f)

export const FORMATS_FIXTURE: ConversionFormat[] = [
    { format: "MP4", kind: "VIDEO", extensions: ["mp4"], targets: except(VIDEO, "MP4") },
    { format: "MOV", kind: "VIDEO", extensions: ["mov"], targets: except(VIDEO, "MOV") },
    { format: "WEBM", kind: "VIDEO", extensions: ["webm"], targets: except(VIDEO, "WEBM") },
    { format: "MKV", kind: "VIDEO", extensions: ["mkv"], targets: except(VIDEO, "MKV") },
    { format: "AVI", kind: "VIDEO", extensions: ["avi"], targets: VIDEO },
    { format: "GIF", kind: "VIDEO", extensions: ["gif"], targets: ["MP4", "WEBM"] },
    { format: "JPG", kind: "IMAGE", extensions: ["jpg", "jpeg"], targets: except(IMAGE, "JPG") },
    { format: "PNG", kind: "IMAGE", extensions: ["png"], targets: except(IMAGE, "PNG") },
    { format: "WEBP", kind: "IMAGE", extensions: ["webp"], targets: except(IMAGE, "WEBP") },
    { format: "HEIC", kind: "IMAGE", extensions: ["heic", "heif"], targets: IMAGE },
    { format: "AVIF", kind: "IMAGE", extensions: ["avif"], targets: except(IMAGE, "AVIF") },
]
