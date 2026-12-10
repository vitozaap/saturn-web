import { confirmUpload, requestCompression, requestDownload, streamCompression } from "@/lib/api"
import { createJobMachine } from "@/lib/jobs/machine"
import type { Compression, CompressionStreamEvent, Preset } from "@/lib/types"

export type CompressionParams = { preset: Preset }

// The compression flow is the shared job machine (lib/jobs/machine.ts) wired
// to the /compressor endpoints. Only this file knows it is a compression.
export const uploaderMachine = createJobMachine<Compression, CompressionParams>({
    initialParams: { preset: "MID" },
    cancelableUpload: true,
    api: {
        create: async ({ file, params }) => {
            const { compressionId, uploadUrl } = await requestCompression({
                filename: file.name,
                contentType: file.type,
                preset: params.preset,
            })
            return { jobId: compressionId, uploadUrl, contentType: file.type }
        },
        confirm: (compressionId) => confirmUpload({ compressionId }),
        stream: (compressionId) => streamCompression({ compressionId }),
        parseEvent: (data) => {
            const event: CompressionStreamEvent = JSON.parse(data)
            return { status: event.status, progress: event.progress, job: event.compression }
        },
        download: (compressionId) => requestDownload({ compressionId }),
    },
    messages: {
        streamLost: "Perdemos a conexão com o servidor e ela não voltou. Tente de novo.",
        failed: "O servidor não conseguiu comprimir este vídeo. Ele pode estar corrompido ou incompleto: exporte de novo, em MP4, e envie outra vez.",
        expired: "Essa compressão expirou e o arquivo não está mais disponível. Envie o vídeo de novo.",
        downloadFailed: "Não foi possível realizar o download. Tente novamente mais tarde.",
    },
})
