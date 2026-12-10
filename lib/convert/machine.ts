import {
    confirmConversionUpload,
    requestConversion,
    requestConversionDownload,
    streamConversion,
} from "@/lib/api"
import { createJobMachine } from "@/lib/jobs/machine"
import type { Conversion, ConversionStreamEvent, MediaFormat } from "@/lib/types"

export type ConversionParams = {
    target: MediaFormat
    /** Derived from the format by detectFile; the same value signs the URL and goes on the PUT. */
    contentType: string
}

// The converter flow is the shared job machine wired to /converter. No
// CANCEL: the API cannot cancel a QUEUED/PROCESSING conversion (D-2); leaving
// the page mid-upload aborts the XHR and the PENDING_UPLOAD row expires.
export const converterMachine = createJobMachine<Conversion, ConversionParams>({
    // Never used: SUBMIT always carries the chosen target.
    initialParams: { target: "MP4", contentType: "video/mp4" },
    cancelableUpload: false,
    api: {
        create: async ({ file, params }) => {
            const { conversionId, uploadUrl } = await requestConversion({
                filename: file.name,
                contentType: params.contentType,
                targetFormat: params.target,
            })
            return { jobId: conversionId, uploadUrl, contentType: params.contentType }
        },
        confirm: (conversionId) => confirmConversionUpload({ conversionId }),
        stream: (conversionId) => streamConversion({ conversionId }),
        parseEvent: (data) => {
            const event: ConversionStreamEvent = JSON.parse(data)
            return { status: event.status, progress: event.progress, job: event.conversion }
        },
        download: (conversionId) => requestConversionDownload({ conversionId }),
    },
    messages: {
        streamLost: "A conversão pode ter terminado. Tente de novo ou veja no histórico.",
        failed: "O arquivo não pôde ser lido.",
        expired: "Os arquivos ficam disponíveis por 24h. Converta de novo.",
        downloadFailed: "Não deu pra gerar o link. Tente de novo em instantes.",
    },
})
