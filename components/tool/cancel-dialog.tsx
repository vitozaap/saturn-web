"use client"

import { X } from "lucide-react"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Button } from "@/components/ui/button"

/**
 * "Cancelar" button + confirmation. Presentational: the tool decides when it
 * renders (the compression only while its upload runs; the converter never,
 * since the API cannot cancel a job) and what `onConfirm` sends.
 */
export function CancelDialog({
    title,
    description,
    keepLabel,
    onConfirm,
}: {
    title: string
    description: React.ReactNode
    /** The "don't cancel" action, e.g. "Continuar enviando". */
    keepLabel: string
    onConfirm: () => void
}) {
    return (
        <AlertDialog>
            <AlertDialogTrigger render={<Button variant="outline" size="sm" />}>
                <X />
                Cancelar
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>{title}</AlertDialogTitle>
                    <AlertDialogDescription>{description}</AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>{keepLabel}</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={onConfirm}>
                        <X />
                        Sim, cancelar
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
