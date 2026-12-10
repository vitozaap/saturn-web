"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"

import { deleteHistoryItemAction } from "@/app/(app)/history/actions"
import { requestConversionDownload, requestDownload } from "@/lib/api"
import { truncateFilename } from "@/lib/format"
import type { HistoryItem } from "@/lib/types"

/** Presigned download URL from the endpoint of the tool that made the row. */
function downloadUrl(item: HistoryItem) {
    return item.kind === "CONVERSION"
        ? requestConversionDownload({ conversionId: item.id })
        : requestDownload({ compressionId: item.id })
}

export function useHistoryActions(item: HistoryItem) {
    // Covers the whole Server Action, revalidatePath included: pending until the list re-renders.
    const [isDeleting, startDelete] = useTransition()
    // Presigned URL request in flight (download or copy link).
    const [isRequestingLink, setRequestingLink] = useState(false)

    async function download() {
        if (isRequestingLink) return
        setRequestingLink(true)
        try {
            const url = await downloadUrl(item)
            const anchor = document.createElement("a")
            anchor.href = url
            anchor.download = item.outputFilename
            anchor.click()
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Falha ao baixar o arquivo.")
        } finally {
            setRequestingLink(false)
        }
    }

    async function copyLink() {
        if (isRequestingLink) return
        setRequestingLink(true)
        try {
            await navigator.clipboard.writeText(await downloadUrl(item))
            toast.success("Link copiado para a área de transferência.")
        } catch (error) {
            toast.error(error instanceof Error ? error.message : "Falha ao copiar o link.")
        } finally {
            setRequestingLink(false)
        }
    }

    /** `onDone` runs only after a successful delete (e.g. to close the confirmation). */
    function remove(onDone?: () => void) {
        startDelete(async () => {
            const { error } = await deleteHistoryItemAction(item.kind, item.id)
            if (error) {
                toast.error(error)
                return
            }
            toast.success(`${truncateFilename(item.filename)} foi excluído.`)
            onDone?.()
        })
    }

    return { download, copyLink, remove, isDeleting, isRequestingLink }
}

export type HistoryActions = ReturnType<typeof useHistoryActions>
