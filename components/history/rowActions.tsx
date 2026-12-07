"use client"

import { useState } from "react"
import { Copy, Download, Ellipsis, LoaderCircle, Trash2 } from "lucide-react"

import type { Compression } from "@/lib/types"
import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
} from "../ui/alert-dialog"
import { Button } from "../ui/button"
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "../ui/dropdown-menu"
import type { CompressionActions } from "./useCompressionActions"

/** Download (only when ready) + the "more" menu: copy link and delete with confirmation. */
export function RowActions({ comp, actions }: { comp: Compression; actions: CompressionActions }) {
    const [confirming, setConfirming] = useState(false)
    const downloadable = comp.status === "COMPLETED"
    const busy = comp.status === "PROCESSING" || comp.status === "QUEUED" || actions.isDeleting
    const deleting = actions.isDeleting

    return (
        <div className="flex items-center justify-end gap-0.5">
            {downloadable && (
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="max-md:size-11"
                    aria-label={actions.isRequestingLink ? `Gerando o link de ${comp.filename}` : `Baixar ${comp.filename}`}
                    aria-busy={actions.isRequestingLink}
                    disabled={actions.isRequestingLink}
                    onClick={() => actions.download()}
                >
                    {actions.isRequestingLink ? <LoaderCircle className="animate-spin" /> : <Download />}
                </Button>
            )}
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon-sm" className="max-md:size-11" aria-label={`Mais ações para ${comp.filename}`} />}
                >
                    <Ellipsis />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem disabled={!downloadable || actions.isRequestingLink} onClick={() => actions.copyLink()}>
                        <Copy />
                        Copiar link
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem variant="destructive" disabled={busy} onClick={() => setConfirming(true)}>
                        <Trash2 />
                        Excluir
                    </DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
            {/* Stays open while the delete runs; closes itself once it succeeds. */}
            <AlertDialog open={confirming} onOpenChange={(open) => !deleting && setConfirming(open)}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Excluir este vídeo?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {comp.filename} sai do seu histórico e o arquivo comprimido é apagado. Não dá pra desfazer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel disabled={deleting}>Manter</AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            disabled={deleting}
                            aria-busy={deleting}
                            onClick={() => actions.remove(() => setConfirming(false))}
                        >
                            {deleting ? <LoaderCircle className="animate-spin" /> : <Trash2 />}
                            {deleting ? "Excluindo…" : "Excluir"}
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
