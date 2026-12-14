import Link from "next/link"

const inlineLink =
    "font-medium text-foreground underline decoration-input underline-offset-[3px] hover:decoration-foreground"

/**
 * What each level does, from the worker's presets (worker/src/ffmpeg/presets.ts):
 * HIGH keeps the resolution, MID caps at 1080p, LOW at 720p; all come out as
 * H.264 MP4. Keep this in step with PRESET_CONFIG.
 */
const LEVELS = [
    {
        level: "LOW",
        resolution: "até 720p",
        text: "O arquivo mais leve. Bom pra mandar no WhatsApp, prévias e rascunhos.",
    },
    {
        level: "MID",
        resolution: "até 1080p",
        text: "Bem menor, e na maioria dos vídeos a diferença não aparece a olho nu. O recomendado.",
    },
    {
        level: "HIGH",
        resolution: "resolução original",
        text: "Encolhe menos e guarda mais detalhe. Pra apresentações e publicação.",
    },
]

const FAQ: { question: string; answer: React.ReactNode }[] = [
    {
        question: "Em que formato o vídeo sai?",
        answer: (
            <>
                Em MP4 (vídeo H.264, áudio AAC), que abre em qualquer celular, computador, TV e no WhatsApp. Precisa de
                outro formato?{" "}
                <Link href="/converter" className={inlineLink}>
                    Use o conversor
                </Link>
                .
            </>
        ),
    },
    {
        question: "Quanto o vídeo diminui?",
        answer: "Depende do vídeo. Gravações com taxa de bits alta, como as de celular e de câmera, têm mais de onde tirar; um vídeo que já foi comprimido diminui pouco.",
    },
    {
        question: "O vídeo perde qualidade?",
        answer: "Comprimir sempre descarta alguma informação. O nível decide quanto: o HIGH guarda mais detalhe, o MID equilibra e o LOW prioriza o tamanho.",
    },
    {
        question: "O que acontece com o meu arquivo?",
        answer: "O vídeo sobe para a nuvem, é comprimido lá e fica disponível para baixar por 24 horas. Depois disso, o original e o resultado são apagados.",
    },
    {
        question: "É grátis?",
        answer: "Sim. Comprimir e converter não custam nada, com ou sem conta.",
    },
    {
        question: "Preciso instalar algo ou criar conta?",
        answer: (
            <>
                Não. Funciona no navegador do celular ou do computador, com vídeos de até 500 MB. A conta é opcional e
                guarda seus arquivos no histórico.{" "}
                <Link href="/formats" className={inlineLink}>
                    Veja os formatos aceitos
                </Link>
                .
            </>
        ),
    },
]

/**
 * The home's text below the compressor (SEO plan §5.4): what the levels do and
 * the questions people search for, server-rendered. Same section pattern as
 * /help and the /converter pair pages.
 */
export function CompressGuide() {
    return (
        <>
            <section
                aria-labelledby="niveis"
                className="grid gap-6 border-t px-4 pt-10 pb-12 md:px-gutter md:pt-14 md:pb-[72px] @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @4xl:gap-14"
            >
                <div>
                    <p className="label-mono">Níveis de compressão</p>
                    <h2 id="niveis" className="mt-3 text-xl font-semibold tracking-[-0.03em] text-balance md:text-3xl">
                        Qual nível escolher.
                    </h2>
                    <p className="mt-3 max-w-[400px] text-sm leading-normal text-pretty text-muted-foreground">
                        Os três entregam MP4. O que muda é o equilíbrio entre tamanho e detalhe.
                    </p>
                </div>
                <dl className="grid md:grid-cols-3 md:gap-x-10">
                    {LEVELS.map(({ level, resolution, text }) => (
                        <div key={level} className="border-t py-5">
                            <dt className="flex items-baseline justify-between gap-3">
                                <span className="font-mono text-base font-semibold tracking-tight">{level}</span>
                                <span className="label-mono">{resolution}</span>
                            </dt>
                            <dd className="mt-2 text-sm leading-normal text-pretty text-muted-foreground">{text}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            <section
                aria-labelledby="perguntas"
                className="grid gap-6 border-t px-4 pt-10 pb-12 md:px-gutter md:pt-14 md:pb-[72px] @4xl:grid-cols-[minmax(0,1fr)_minmax(0,2fr)] @4xl:gap-14"
            >
                <div>
                    <p className="label-mono">Perguntas</p>
                    <h2 id="perguntas" className="mt-3 text-xl font-semibold tracking-[-0.03em] text-balance md:text-3xl">
                        Comprimir vídeo, sem mistério.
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
        </>
    )
}
