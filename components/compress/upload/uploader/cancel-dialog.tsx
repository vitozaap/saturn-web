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
import { UploaderContext } from "./uploader-context"

/**
 * "Cancelar a compressão?" — only while the upload runs, since CANCEL only exists
 * in `uploading`. If the upload finishes with the dialog open, the dialog goes
 * away with the button (the machine already moved on).
 */
export function CancelDialog({ fileName, sizeLabel }: { fileName: string; sizeLabel: string }) {
    const actorRef = UploaderContext.useActorRef()
    const cancelable = UploaderContext.useSelector((snapshot) => snapshot.can({ type: "CANCEL" }))
    if (!cancelable) return null

    return (
        <AlertDialog>
            <AlertDialogTrigger render={<Button variant="outline" size="sm" />}>
                <X />
                Cancelar
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Cancelar a compressão?</AlertDialogTitle>
                    <AlertDialogDescription>
                        O envio de {fileName} ainda não terminou. Se cancelar agora, ele é descartado e você vai
                        precisar enviar os {sizeLabel} de novo.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Continuar enviando</AlertDialogCancel>
                    <AlertDialogAction variant="destructive" onClick={() => actorRef.send({ type: "CANCEL" })}>
                        <X />
                        Sim, cancelar
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}
