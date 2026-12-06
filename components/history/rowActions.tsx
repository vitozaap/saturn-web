"use client"

import { useState } from "react"
import { Copy, Download, Ellipsis, Trash2 } from "lucide-react"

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

    return (
        <div className="flex items-center justify-end gap-0.5">
            {downloadable && (
                <Button
                    variant="ghost"
                    size="icon-sm"
                    className="max-md:size-11"
                    aria-label={`Baixar ${comp.filename}`}
                    onClick={() => actions.download()}
                >
                    <Download />
                </Button>
            )}
            <DropdownMenu>
                <DropdownMenuTrigger
                    render={<Button variant="ghost" size="icon-sm" className="max-md:size-11" aria-label={`Mais ações para ${comp.filename}`} />}
                >
                    <Ellipsis />
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                    <DropdownMenuItem disabled={!downloadable} onClick={() => actions.copyLink()}>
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
            <AlertDialog open={confirming} onOpenChange={setConfirming}>
                <AlertDialogContent>
                    <AlertDialogHeader>
                        <AlertDialogTitle>Excluir este vídeo?</AlertDialogTitle>
                        <AlertDialogDescription>
                            {comp.filename} sai do seu histórico e o arquivo comprimido é apagado. Não dá pra desfazer.
                        </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                        <AlertDialogCancel>Manter</AlertDialogCancel>
                        <AlertDialogAction
                            variant="destructive"
                            onClick={() => {
                                setConfirming(false)
                                actions.remove()
                            }}
                        >
                            <Trash2 />
                            Excluir
                        </AlertDialogAction>
                    </AlertDialogFooter>
                </AlertDialogContent>
            </AlertDialog>
        </div>
    )
}
