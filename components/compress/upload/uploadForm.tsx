"use client"

import { useState } from "react"
import Link from "next/link"
import { FormProvider, useForm } from "react-hook-form"
import { useDropzone } from "react-dropzone"
import { zodResolver } from "@hookform/resolvers/zod"
import { CircleAlert, Upload } from "lucide-react"

import { GestureWord } from "@/components/compress/gesture-word"
import { ListRow, ListRows } from "@/components/compress/list-row"
import { ToolHero, ToolLayout } from "@/components/compress/tool-layout"
import { Alert, AlertActions, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { Button } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { useIsRegistered } from "@/lib/useIsRegistered"
import Dropzone from "./dropzone"
import { Presets } from "./presets"
import { describeRejections, type FileProblem } from "./rejection"
import { UploaderContext } from "./uploader/uploader-context"
import { ACCEPTED_TYPES, compressionSchema, ICompressionForm, MAX_SIZE } from "./validation"

/** Início: hero + the tool card (dropzone, presets, file picker). Dropping a valid file submits right away. */
export function UploadForm() {
    const actorRef = UploaderContext.useActorRef()
    const { isRegistered } = useIsRegistered()
    const [problem, setProblem] = useState<FileProblem | null>(null)
    const methods = useForm<ICompressionForm>({
        resolver: zodResolver(compressionSchema),
        defaultValues: { preset: "MID" },
    })

    const onUpload = methods.handleSubmit(
        (data) => actorRef.send({ type: "SUBMIT", file: data.file, preset: data.preset }),
        // The async schema reads the file's magic bytes; its message lands in the card's alert.
        (errors) =>
            setProblem({
                title: "Não deu pra usar esse arquivo",
                description: errors.file?.message ?? errors.preset?.message ?? "Confira o arquivo e tente de novo.",
            })
    )

    const { getRootProps, getInputProps, open, isDragActive } = useDropzone({
        multiple: false,
        accept: ACCEPTED_TYPES,
        maxSize: MAX_SIZE,
        // A 0-byte file decodes into nothing and would only fail on the worker.
        minSize: 1,
        onDrop: (acceptedFiles, fileRejections) => {
            // The rejected file never enters the form, so the schema would report a
            // missing value instead of the real reason: describe it ourselves.
            const rejection = describeRejections(fileRejections)
            if (rejection) {
                setProblem(rejection)
                return
            }
            const [file] = acceptedFiles
            if (!file) return
            setProblem(null)
            methods.setValue("file", file)
            void onUpload()
        },
        // Thrown by the File System Access API (permission denied, file moved
        // between the picker and the read). Without this it is swallowed.
        onError: () =>
            setProblem({
                title: "Não deu pra ler o arquivo",
                description: "Tente selecioná-lo de novo.",
            }),
    })

    return (
        <FormProvider {...methods}>
            <ToolLayout
                hero={
                    <ToolHero
                        eyebrow="Seu app de ferramentas de mídia"
                        title={
                            <>
                                Dê outra <GestureWord animate>forma</GestureWord>
                                <br className="hidden md:block" /> aos seus vídeos.
                            </>
                        }
                        lead="Comprima qualquer vídeo e baixe na hora! Sem perder a qualidade que realmente importa."
                    >
                        <ListRows className="mt-12 hidden lg:block">
                            <ListRow index="01" label="Escolha o vídeo" meta="até 500 MB" />
                            <ListRow index="02" label="Escolha o nível de compressão" meta="low · mid · high" />
                            <ListRow index="03" label="Baixe o resultado" meta="simples assim" />
                        </ListRows>
                        {!isRegistered && (
                            <p className="mt-5 hidden text-sm leading-normal text-muted-foreground lg:block">
                                Até 500 MB sem conta. <LoginLink /> para mais funcionalidades.
                            </p>
                        )}
                    </ToolHero>
                }
            >
                {/* On phones the tool sits on the page itself, without the card chrome (frame 01 mobile). */}
                <Card className="max-md:overflow-visible max-md:rounded-none max-md:border-0 max-md:bg-transparent max-md:p-0 max-md:shadow-none">
                    <form onSubmit={onUpload} className="flex flex-col gap-4">
                        <Dropzone
                            getRootProps={getRootProps}
                            getInputProps={getInputProps}
                            isDragActive={isDragActive}
                            invalid={problem !== null}
                        />
                        {problem && (
                            <Alert variant="destructive">
                                <CircleAlert />
                                <AlertContent>
                                    <AlertTitle>{problem.title}</AlertTitle>
                                    <AlertDescription>{problem.description}</AlertDescription>
                                    <AlertActions>
                                        <Button type="button" size="sm" onClick={open}>
                                            <Upload />
                                            Escolher outro
                                        </Button>
                                    </AlertActions>
                                </AlertContent>
                            </Alert>
                        )}
                        <Button type="button" size="lg" className="w-full md:order-last md:mt-2" onClick={open}>
                            <Upload />
                            Escolher arquivo
                        </Button>
                        <div className="mt-2 md:mt-3">
                            <Presets />
                        </div>
                    </form>
                </Card>
                {!isRegistered && (
                    <p className="px-4 text-center text-sm leading-normal text-muted-foreground lg:hidden">
                        Até 500 MB sem conta. <LoginLink /> para mais funcionalidades.
                    </p>
                )}
            </ToolLayout>
        </FormProvider>
    )
}

function LoginLink() {
    return (
        <Link
            href="/login"
            className="font-medium text-foreground underline decoration-input underline-offset-[3px] hover:decoration-foreground"
        >
            Faça login
        </Link>
    )
}
