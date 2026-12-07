"use client"

import { useState, useTransition } from "react"
import { toast } from "sonner"

import { deleteCompressionAction } from "@/app/history/actions"
import { requestDownload } from "@/lib/api"
import { truncateFilename } from "@/lib/format"
import { Compression } from "@/lib/types"

export function useCompressionActions(comp: Compression) {
    // Covers the whole Server Action, revalidatePath included: pending until the list re-renders.
    const [isDeleting, startDelete] = useTransition()
    // Presigned URL request in flight (download or copy link).
    const [isRequestingLink, setRequestingLink] = useState(false)

    async function download() {
        if (isRequestingLink) return
        setRequestingLink(true)
        try {
            const url = await requestDownload({ compressionId: comp.id })
            const anchor = document.createElement("a")
            anchor.href = url
            anchor.download = comp.filename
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
            const url = await requestDownload({ compressionId: comp.id })
            await navigator.clipboard.writeText(url)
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
            const { error } = await deleteCompressionAction(comp.id)
            if (error) {
                toast.error(error)
                return
            }
            toast.success(`${truncateFilename(comp.filename)} foi excluído.`)
            onDone?.()
        })
    }

    return { download, copyLink, remove, isDeleting, isRequestingLink }
}

export type CompressionActions = ReturnType<typeof useCompressionActions>
