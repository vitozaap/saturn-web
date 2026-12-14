import { pairSlug, targetsFor, type FormatPairValue } from "@/lib/convert/formats"
import type { ConversionFormat, MediaFormat } from "@/lib/types"

/**
 * The curated /converter/[par] pages (plan §10, P-17): the C01 shortcuts plus
 * a few common pairs, each with its own text and FAQ — not one page per
 * possible pair, which would be thin content. Claims follow the worker's
 * recipes (worker/src/jobs/convert/recipes.ts).
 */
export type PairPage = FormatPairValue & {
    /** Meta description and the hero lead. */
    lead: string
    faq: { question: string; answer: string }[]
}

const page = (from: MediaFormat, to: MediaFormat, lead: string, faq: PairPage["faq"]): PairPage => ({ from, to, lead, faq })

export const PAIR_PAGES: PairPage[] = [
    page("MOV", "MP4", "Transforme vídeos do iPhone e do Mac em MP4, o formato que abre em qualquer celular, no WhatsApp e no PowerPoint.", [
        {
            question: "O vídeo perde qualidade?",
            answer: "A resolução fica a mesma do original. O vídeo é recodificado em H.264 com qualidade alta e o áudio sai em AAC.",
        },
        {
            question: "Funciona com vídeos gravados no iPhone?",
            answer: "Sim. Os MOV do iPhone, inclusive em HEVC, viram MP4 em H.264, que toca em qualquer aparelho.",
        },
        {
            question: "Qual o tamanho máximo?",
            answer: "Até 500 MB por arquivo, um de cada vez. O resultado fica disponível para baixar por 24 horas.",
        },
    ]),
    page("MP4", "GIF", "Faça um GIF a partir de um vídeo MP4 para usar em conversas, sites e apresentações.", [
        {
            question: "O GIF fica com o vídeo inteiro?",
            answer: "Não: o GIF usa os primeiros 15 segundos do vídeo, a 12 quadros por segundo, com até 480 px de largura.",
        },
        {
            question: "O GIF tem som?",
            answer: "Não. GIF é um formato de imagem animada e não guarda áudio.",
        },
        {
            question: "Por que o GIF pode ficar maior que o vídeo?",
            answer: "GIF comprime bem menos que vídeo. Para cenas com muito movimento, um MP4 ou WEBM curto costuma ser mais leve.",
        },
    ]),
    page("MP4", "MP3", "Tire o áudio de um vídeo MP4 e salve como MP3: aulas, podcasts, músicas e entrevistas.", [
        {
            question: "Qual a qualidade do MP3?",
            answer: "O áudio sai em MP3 de taxa variável, em torno de 190 kbps, qualidade alta para voz e música.",
        },
        {
            question: "E se o vídeo não tiver som?",
            answer: "A conversão para em erro e avisa que o vídeo não tem áudio. Aí dá pra escolher outro formato, como MP4 ou GIF.",
        },
        {
            question: "Funciona com vídeos longos?",
            answer: "Sim, desde que o arquivo tenha até 500 MB. Uma aula de uma hora costuma caber.",
        },
    ]),
    page("HEIC", "JPG", "Converta fotos HEIC do iPhone em JPG para abrir no Windows, em sites e em qualquer celular.", [
        {
            question: "Por que minhas fotos do iPhone são HEIC?",
            answer: "O iPhone salva em HEIC para ocupar menos espaço. Muitos programas e sites ainda não abrem esse formato; JPG abre em todos.",
        },
        {
            question: "A foto perde qualidade?",
            answer: "O JPG sai com qualidade alta e na mesma resolução da foto original, já na orientação certa.",
        },
        {
            question: "Dá pra converter para outros formatos?",
            answer: "Sim: uma foto HEIC também pode virar PNG, WEBP ou AVIF.",
        },
    ]),
    page("PNG", "WEBP", "Deixe imagens PNG mais leves para sites convertendo para WEBP, sem perder a transparência.", [
        {
            question: "O WEBP mantém o fundo transparente?",
            answer: "Sim. A transparência do PNG é preservada no WEBP.",
        },
        {
            question: "Quanto fica mais leve?",
            answer: "Depende da imagem, mas fotos e ilustrações costumam ficar bem menores em WEBP, com qualidade 85.",
        },
        {
            question: "Todo navegador abre WEBP?",
            answer: "Os navegadores atuais, sim: Chrome, Safari, Firefox e Edge.",
        },
    ]),
    page("WEBM", "MP4", "Converta vídeos WEBM, comuns em gravações de tela e downloads da web, para MP4.", [
        {
            question: "Por que converter WEBM para MP4?",
            answer: "Muitos celulares, editores e o PowerPoint não abrem WEBM. MP4 em H.264 abre em todos.",
        },
        {
            question: "A resolução muda?",
            answer: "Não. O MP4 sai na mesma resolução do WEBM original.",
        },
        {
            question: "Mantém o áudio?",
            answer: "Sim. O áudio é convertido para AAC junto com o vídeo.",
        },
    ]),
    page("GIF", "MP4", "Transforme um GIF em vídeo MP4, bem mais leve e aceito em redes sociais e mensageiros.", [
        {
            question: "Por que converter GIF para MP4?",
            answer: "Um MP4 costuma ser muitas vezes menor que o mesmo GIF e roda liso em qualquer lugar.",
        },
        {
            question: "O vídeo fica em loop?",
            answer: "O MP4 toca uma vez; quem decide se repete é o player ou a rede onde você publicar.",
        },
        {
            question: "Dá pra converter para WEBM também?",
            answer: "Sim. Um GIF pode virar MP4 ou WEBM.",
        },
    ]),
    page("JPG", "PNG", "Converta fotos JPG em PNG para editar, imprimir ou usar em designs.", [
        {
            question: "O PNG melhora a qualidade da foto?",
            answer: "Não: o PNG guarda a imagem sem perder mais nada, mas não recupera o que o JPG já tinha perdido.",
        },
        {
            question: "Por que o PNG fica maior?",
            answer: "PNG é um formato sem perda, então ocupa mais espaço que o JPG.",
        },
        {
            question: "A resolução muda?",
            answer: "Não. O PNG sai com as mesmas dimensões da foto original.",
        },
    ]),
    page("AVI", "MP4", "Converta vídeos AVI antigos em MP4, que abre em celulares, TVs e qualquer computador.", [
        {
            question: "Meu AVI é antigo. Funciona?",
            answer: "Sim. O vídeo é lido e recodificado em H.264 com áudio AAC, o formato mais compatível hoje.",
        },
        {
            question: "O arquivo fica menor?",
            answer: "Normalmente sim: AVI antigos costumam usar codecs pesados, e o MP4 em H.264 é bem mais eficiente.",
        },
        {
            question: "A resolução muda?",
            answer: "Não. O MP4 sai na mesma resolução do AVI.",
        },
    ]),
    page("MKV", "MP4", "Converta vídeos MKV em MP4 para assistir no celular, na TV ou editar em qualquer programa.", [
        {
            question: "O MP4 mantém as legendas do MKV?",
            answer: "Não. O MP4 leva o vídeo e a primeira faixa de áudio; legendas e faixas extras ficam de fora.",
        },
        {
            question: "E se o MKV tiver vários áudios?",
            answer: "O MP4 usa a primeira faixa de áudio do arquivo.",
        },
        {
            question: "A resolução muda?",
            answer: "Não. O vídeo sai na mesma resolução, em H.264.",
        },
    ]),
    page("WEBP", "JPG", "Converta imagens WEBP baixadas da web em JPG, que abre em qualquer programa.", [
        {
            question: "Por que não consigo abrir um WEBP?",
            answer: "Alguns programas e sistemas antigos não abrem WEBP. JPG é aceito em todos.",
        },
        {
            question: "E se o WEBP tiver fundo transparente?",
            answer: "JPG não tem transparência: o fundo transparente vira branco. Para manter, converta para PNG.",
        },
        {
            question: "A qualidade cai?",
            answer: "O JPG sai com qualidade alta e na mesma resolução da imagem original.",
        },
    ]),
    page("AVIF", "JPG", "Converta imagens AVIF em JPG para abrir em programas e aparelhos que ainda não leem AVIF.", [
        {
            question: "O que é AVIF?",
            answer: "Um formato de imagem novo e bem leve, usado por sites. Muitos programas ainda não abrem AVIF; JPG abre em todos.",
        },
        {
            question: "E a transparência?",
            answer: "JPG não tem transparência: áreas transparentes viram branco. Para manter, converta para PNG.",
        },
        {
            question: "A resolução muda?",
            answer: "Não. O JPG sai com as mesmas dimensões da imagem AVIF.",
        },
    ]),
]

export function findPairPage(slug: string): PairPage | undefined {
    return PAIR_PAGES.find((pair) => pairSlug(pair.from, pair.to) === slug)
}

/** The curated pairs the API still converts: a dropped pair is a 404, so nothing links to it or lists it. */
export function availablePairPages(matrix: ConversionFormat[]): PairPage[] {
    return PAIR_PAGES.filter(({ from, to }) => targetsFor(matrix, from).includes(to))
}
