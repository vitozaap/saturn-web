import type { Metadata } from "next"
import Link from "next/link"
import { ArrowLeftRight, Clock, Expand, Image as ImageIcon, Scaling, Scissors, Upload } from "lucide-react"

import { AppMain } from "@/components/app-main"
import { GestureWord } from "@/components/tool/gesture-word"
import { ListRow, ListRows } from "@/components/tool/list-row"
import { Stat } from "@/components/tool/stat"
import { ToolHero, ToolLayout } from "@/components/tool/tool-layout"
import { ToolCard } from "@/components/tool-card"
import { Alert, AlertContent, AlertDescription, AlertTitle } from "@/components/ui/alert"
import { buttonVariants } from "@/components/ui/button"
import { Card } from "@/components/ui/card"
import { pageMetadata } from "@/lib/site"

export const metadata: Metadata = pageMetadata({
    title: "Como funciona",
    description:
        "Você envia, a gente dá forma: o vídeo sobe para a nuvem, passa pela ferramenta que você escolheu e volta pronto para baixar. Até 500 MB sem conta, disponível por 24h.",
    path: "/help",
})

/** Long copy from md, the shorter line of the mobile frame below it. */
function Fit({ long, short }: { long: string; short: string }) {
    return (
        <>
            <span className="hidden md:inline">{long}</span>
            <span className="md:hidden">{short}</span>
        </>
    )
}

const TOOLS = [
    {
        icon: Expand,
        name: "Comprimir",
        status: "available",
        href: "/",
        long: "Deixa o vídeo bem mais leve, sem perda visível.",
        short: "Bem mais leve, sem perda visível.",
    },
    {
        icon: ArrowLeftRight,
        name: "Converter",
        status: "available",
        href: "/converter",
        long: "Troca o formato: MOV para MP4, vídeo para GIF ou MP3, HEIC para JPG.",
        short: "MOV para MP4, HEIC para JPG.",
    },
    {
        icon: Scissors,
        name: "Recortar",
        status: "soon",
        long: "Fica só com o trecho que importa, do segundo exato.",
        short: "Só o trecho que importa.",
    },
    {
        icon: Scaling,
        name: "Redimensionar",
        status: "soon",
        long: "Muda a resolução ou o formato da tela: 1080p, 720p, vertical.",
        short: "1080p, 720p, vertical.",
    },
] as const

const FAQ = [
    {
        question: "Preciso criar conta?",
        answer: "Não. Sem conta você envia vídeos de até 500 MB. Com conta, seus arquivos ficam no histórico para baixar de novo.",
    },
    {
        question: "O vídeo perde qualidade?",
        answer: "No nível MID a diferença não aparece a olho nu. HIGH guarda cada detalhe; LOW encolhe ao máximo.",
    },
    {
        question: "Quanto tempo meu arquivo fica salvo?",
        answer: "24 horas. Depois disso, o original e o resultado são apagados do servidor.",
    },
    {
        question: "Posso fechar a aba enquanto processa?",
        answer: "Durante o envio, não. Depois que o vídeo subiu, o processamento continua na nuvem; com conta, ele aparece no histórico.",
    },
]

/** Canvas frames 15 (x9ohOBF9Yv desktop, XAWHz8W1tS mobile). Only the hero and its card enter; the sections below stay put. */
export default function Help() {
    return (
        <AppMain>
            <ToolLayout
                hero={
                    <ToolHero
                        eyebrow="Como funciona"
                        title={
                            <>
                                Você envia.
                                <br /> A gente dá{" "}
                                <span className="whitespace-nowrap">
                                    <GestureWord animate>forma</GestureWord>.
                                </span>
                            </>
                        }
                        lead="Sem instalar nada. O vídeo sobe para a nuvem, passa pela ferramenta que você escolheu e volta pronto para baixar."
                    >
                        <div className="mt-10 hidden gap-10 border-t pt-6 @4xl:flex">
                            <Stat className="p-0 md:p-0" label="Sem conta" value="500 MB" caption="por vídeo" />
                            <Stat className="p-0 md:p-0" label="Fica salvo por" value="24 h" caption="depois é apagado" />
                        </div>
                    </ToolHero>
                }
            >
                <Card>
                    <div className="mb-1.5 flex items-baseline justify-between gap-4">
                        <h2 className="text-sm font-medium tracking-tight">Do arquivo ao download</h2>
                        <span className="label-mono">4 passos</span>
                    </div>
                    <ListRows>
                        <ListRow index="01" label="Escolha o vídeo" meta="até 500 MB" />
                        <ListRow
                            index="02"
                            label={<Fit long="Escolha a ferramenta e o nível" short="Escolha a ferramenta" />}
                            meta="low · mid · high"
                        />
                        <ListRow
                            index="03"
                            label={<Fit long="A gente processa na nuvem" short="A gente processa" />}
                            meta={<Fit long="com progresso real" short="na nuvem" />}
                        />
                        <ListRow index="04" label="Baixe o resultado" meta="na hora" />
                    </ListRows>
                    <Alert variant="muted" className="mt-6">
                        <Clock />
                        <AlertContent>
                            <AlertTitle>Disponível por 24h</AlertTitle>
                            <AlertDescription>
                                Depois de um dia, o vídeo enviado e o resultado são apagados do servidor.
                            </AlertDescription>
                        </AlertContent>
                    </Alert>
                    <Link href="/" className={buttonVariants({ size: "lg", className: "mt-6 w-full" })}>
                        <Upload />
                        Escolher um vídeo
                    </Link>
                </Card>
            </ToolLayout>

            <section aria-labelledby="ferramentas" className="border-t px-4 pt-10 pb-10 md:px-gutter md:pt-14 md:pb-16">
                <div className="flex items-end justify-between gap-8">
                    <div>
                        <p className="label-mono">Ferramentas</p>
                        <h2 id="ferramentas" className="mt-3 text-xl font-semibold tracking-[-0.03em] text-balance md:text-3xl">
                            Tudo que se faz com um vídeo.
                        </h2>
                    </div>
                    <p className="hidden max-w-[380px] text-sm leading-normal text-muted-foreground md:block">
                        Comprimir e converter já funcionam. As outras chegam aos poucos, no mesmo lugar e do mesmo jeito: envia, escolhe, baixa.
                    </p>
                </div>
                <ul className="mt-7 grid grid-cols-2 gap-3 md:gap-4 @4xl:grid-cols-4">
                    {TOOLS.map((tool) => (
                        <li key={tool.name}>
                            <ToolCard
                                icon={tool.icon}
                                name={tool.name}
                                status={tool.status}
                                href={"href" in tool ? tool.href : undefined}
                                description={<Fit long={tool.long} short={tool.short} />}
                            />
                        </li>
                    ))}
                </ul>
                <p className="mt-4 flex items-center gap-2.5 text-sm text-muted-foreground">
                    <ImageIcon className="hidden size-4 shrink-0 md:block" aria-hidden="true" />
                    <Fit
                        long="Imagens já dá pra converter: HEIC, JPG, PNG, WEBP e AVIF. As outras ferramentas chegam depois."
                        short="Imagens já dá pra converter: HEIC, JPG, PNG, WEBP e AVIF."
                    />
                </p>
            </section>

            <section
                aria-labelledby="perguntas"
                className="grid gap-6 border-t px-4 pt-10 pb-12 md:px-gutter md:pt-14 md:pb-[72px] @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @4xl:gap-14"
            >
                <div>
                    <p className="label-mono">Perguntas</p>
                    <h2 id="perguntas" className="mt-3 text-xl font-semibold tracking-[-0.03em] text-balance md:text-3xl">
                        O que todo mundo pergunta.
                    </h2>
                </div>
                <dl className="grid md:grid-cols-2 md:gap-x-10">
                    {FAQ.map(({ question, answer }) => (
                        <div key={question} className="border-t py-5">
                            <dt className="text-base font-semibold tracking-tight">{question}</dt>
                            <dd className="mt-2 text-sm leading-normal text-pretty text-muted-foreground">{answer}</dd>
                        </div>
                    ))}
                </dl>
            </section>
        </AppMain>
    )
}
