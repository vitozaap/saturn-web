"use client"

import { useState } from "react"
import { Copy, Download, Ellipsis, LoaderCircle, Trash2 } from "lucide-react"

import type { HistoryItem } from "@/lib/types"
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
import type { HistoryActions } from "./useHistoryActions"

/** Download (only when ready) + the "more" menu: copy link and delete with confirmation. */
export function RowActions({ item, actions }: { item: HistoryItem; actions: HistoryActions }) {
    const [confirming, setConfirming] = useState(false)
    const downloadable = item.status === "COMPLETED"
    const busy = item.status === "PROCESSING" || item.status === "QUEUED" || actions.isDeleting
    const deleting = actions.isDeleting

    return (
        <div className="flex items-center justify-end gap-0.5">
            {downloadable && (
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="max-md:size-11"
                    aria-label={actions.isRequestingLink ? `Gerando o link de ${item.filename}` : `Baixar ${item.filename}`}
                    aria-busy={actions.isRequestingLink}
                    disabled={actions.isRequestingLink}
                    onClick={() => actions.download()}
                >
                    {actions.isRequestingLink ? <LoaderCircle className="animate-spin" /> : <Download />}
                </Button>
            )}
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon-sm" className="max-md:size-11" aria-label={`Mais ações para ${item.filename}`} />}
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
                        <AlertDialogTitle>Excluir este arquivo?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {item.filename} sai do seu histórico e o arquivo{" "}
                            {item.kind === "CONVERSION" ? "convertido" : "comprimido"} é apagado. Não dá pra desfazer.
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
