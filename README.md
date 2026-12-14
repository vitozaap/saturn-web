# Proteu Web

> Frontend do **Proteu** (antes "Squish"), um kit de mídia na nuvem: o lugar para converter, comprimir, recortar e redimensionar vídeos. A compressão é a primeira ferramenta: upload direto pro object storage via presigned URL, progresso real por SSE e download do resultado.

[![Último commit](https://img.shields.io/github/last-commit/vitozaap/saturn-web)](https://github.com/vitozaap/saturn-web/commits)
[![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19_+_Compiler-61DAFB?logo=react&logoColor=black)](https://react.dev/)

O sistema é dividido em três repositórios que se comunicam apenas por contratos:

| Repo | O que faz |
|------|-----------|
| **saturn-web** (este) | UI: upload, acompanhamento em tempo real, resultado, histórico e conta |
| [saturn-api](https://github.com/vitozaap/saturn-api) | Control plane: auth, presigned URLs, ciclo de vida, SSE |
| [saturn-compression-worker](https://github.com/vitozaap/saturn-compression-worker) | Consome a fila, roda ffmpeg, reporta o progresso e devolve o resultado |

## Design

A fonte de verdade visual é o [`docs/design-system.md`](docs/design-system.md). As telas de referência estão no canvas Doop `hLcPE-LTNr`.

- **Visual:** monocromático (chapa de zinco e tinta preta), um único amarelo `signal` para o momento da transformação, Geist + Geist Mono, cantos squircle.
- **Temas:** claro e escuro saem dos mesmos tokens em `app/globals.css`. Componente não usa cor literal.
- **Logo "Gota":** a palavra `proteu` com o "o" desenhado como uma gota, em [`components/logo.tsx`](components/logo.tsx). Favicon, ícones, OG e manifest estão em `app/` e `public/icons/`; o kit de marca está em [`docs/brand/`](docs/brand).
- **Componentes:** os primitivos shadcn (sobre Base UI) ficam em `components/ui/`. As peças compartilhadas entre ferramentas (ToolLayout, ScreenSwap, Dropzone, Readout, Stat…) ficam em `components/tool/`; as da compressão (CompressionSteps, prévia antes/depois…) em `components/compress/`.

## O fluxo de compressão

O coração do app é uma **máquina de estados XState v5**. Ela tem README próprio, que detalha cada decisão: [`lib/jobs/`](lib/jobs/README.md), compartilhada pela compressão e pelo conversor.

```mermaid
stateDiagram-v2
    [*] --> idle
    idle --> creating: SUBMIT (file + params)
    creating --> uploading: presigned URL
    uploading --> confirming: PUT direto no S3 (XHR, % real)
    uploading --> idle: CANCEL
    confirming --> processing: QUEUED
    processing --> completed: SSE COMPLETED
    processing --> error: FAILED / EXPIRED / stream não voltou
    processing --> processing: RECONNECT ("Tentar agora")
    completed --> downloading: DOWNLOAD
    downloading --> completed: presigned URL → navegador baixa
    error --> creating: RETRY (reusa o arquivo)
```

**Por que uma máquina e não `isLoading`:** o fluxo tem regras que booleanos não expressam.

- Cancelar só existe durante o upload da compressão, porque a transição `CANCEL` só existe em `uploading` (e o conversor a desliga).
- As duas barras são reais (o upload pelo XHR, a compressão pelo worker) e têm fallback indeterminado.
- Todo recurso assíncrono (XHR, `EventSource`) morre sozinho quando a máquina sai do estado que o invocou, sem limpeza manual.

**Pontos do fluxo:**

- **Upload direto pro storage.** O vídeo nunca passa pelo Next: a API só emite a presigned URL. O PUT usa `XMLHttpRequest`, porque só `xhr.upload.onprogress` reporta progresso real de upload (o fetch não tem). A tela mostra a %, a velocidade e o tempo restante, calculados das amostras.
- **Progresso real da compressão.** O stream `GET /compressor/:id/stream` emite `{ status, progress, compression }`:
  - `progress` é o inteiro 0–100 que o worker reporta durante `PROCESSING`;
  - enquanto ele é `null` (ou o status é `QUEUED`), a barra fica indeterminada, sem inventar número;
  - `compression` (a linha completa, com os tamanhos) só chega no evento final.
- **Status em tempo real sem polling.** A tela usa `EventSource` no stream SSE da API. O sub-estado `reconnecting` mostra "Sem conexão", oferece "Tentar agora" (abre um stream novo) e desiste depois de 15 s, em vez de deixar o navegador tentar pra sempre, calado.
- **Prévia do vídeo** ([`lib/video.ts`](lib/video.ts)). Um frame do vídeo local é capturado via `<video>` + canvas durante o upload e aparece no topo do resultado.
- **Validação por conteúdo, não por extensão.** O [`file-type`](https://github.com/sindresorhus/file-type) lê os magic bytes do arquivo num schema zod assíncrono (react-hook-form). O limite é 500 MB. Arquivo recusado aparece num alerta dentro do card.

## API mesma origem

O `next.config.ts` faz **rewrite** de `/api/*` pro backend NestJS. O navegador só fala com o host do web, então o cookie de sessão do better-auth fica first-party e `fetch`/`EventSource` funcionam same-origin, sem CORS e sem base URL no código do cliente.

O SSE passa pelo mesmo rewrite. Ele chega aos poucos porque a API responde com `Cache-Control: … no-transform`; sem isso, a compressão gzip do Next seguraria os eventos até o stream fechar.

No servidor é o inverso: Server Components e Server Actions falam **direto** com a API (`lib/api.server.ts`), repassando o cookie manualmente, porque `credentials: "include"` não tem efeito em fetch server-side.

## Autenticação

O app usa better-auth com **sessão anônima preguiçosa**: `ensureSession()` só cria a sessão no primeiro `POST /compressor`, então visitante que não comprime nada não gera linha no banco. O histórico exige conta real. O `proxy.ts` redireciona quem chega sem cookie (checagem otimista), e o Server Component revalida a sessão e rejeita anônimos.

- **Conta:** login e cadastro por e-mail e senha (mínimo de 8 caracteres), com verificação por código de 6 dígitos (plugin `emailOTP`).
- **Senha esquecida:** `/forgot-password` pede o código e `/reset-password` cria a senha nova, com os endpoints `email-otp/request-password-reset` e `email-otp/reset-password` do mesmo plugin.

## Tecnologias

| Camada | Stack |
|--------|-------|
| Framework | [Next.js 16](https://nextjs.org/) (App Router) |
| UI | React 19 + [React Compiler](https://react.dev/learn/react-compiler) (memoização automática, sem `useMemo`/`useCallback` manuais) |
| Estado do fluxo | [XState v5](https://stately.ai/docs) (`@xstate/react`) |
| Estilo | [Tailwind CSS 4](https://tailwindcss.com/) (`@theme`, tokens em CSS) + [shadcn/ui](https://ui.shadcn.com/) sobre [Base UI](https://base-ui.com/) |
| Movimento | [Motion](https://motion.dev/) (`LazyMotion` + `m`): só entradas de tela com fade de 4px |
| Autenticação | [better-auth](https://www.better-auth.com/) (client + plugins anonymous e emailOTP) |
| Formulários | [react-hook-form](https://react-hook-form.com/) + [zod 4](https://zod.dev/) (resolver assíncrono) |
| Upload | [react-dropzone](https://react-dropzone.js.org/) + XHR com progresso e `AbortController` |
| Validação de mídia | [file-type](https://github.com/sindresorhus/file-type) (magic bytes no browser) |
| Tema / feedback | [next-themes](https://github.com/pacocoursey/next-themes) (claro/escuro, segue o sistema) + [sonner](https://sonner.emilkowal.ski/) (toasts) |
| Fontes | `next/font`: Geist (texto) e Geist Mono (números, tamanhos, rótulos) |
| Deploy | [Railway](https://railway.com/) (deploy a cada merge na `main`), atrás do [Cloudflare](https://www.cloudflare.com/) (DNS, proxy e redirect do `www`). Não há CI nos PRs: rode `npm run lint` e `npm run build` antes de abrir. |

A cópia da UI é em **português**, com a voz do produto: "comprimir", "dar outra forma". O código e os comentários são em inglês.

## Páginas

| Rota | Tipo | O que faz |
|------|------|-----------|
| `/` | Ferramenta | Início com dropzone e presets. Todo o fluxo (enviando, comprimindo, pronto, falhou) acontece aqui, sem trocar de rota |
| `/history` | Server Component | Totais, filtros por status, busca, tabela paginada (desktop) e cards (mobile), download e exclusão por linha, linhas `Expirado` |
| `/login`, `/register`, `/verify` | Auth | Entrar, criar conta e verificar o e-mail por código |
| `/forgot-password`, `/reset-password` | Auth | Pedir o código e criar uma senha nova |
| `/help`, `/formats` | Estática | Como funciona e formatos aceitos |

A exclusão no histórico é uma **Server Action** (`app/history/actions.ts`) que chama a API e faz `revalidatePath("/history")`, então a linha some sem estado no cliente. Download e exclusão mostram carregamento enquanto a requisição roda.

Os arquivos comprimidos ficam disponíveis por **24h**. Depois disso, a API marca a linha como `EXPIRED` e apaga os objetos do storage, e a UI avisa isso no resultado e no histórico.

## Rodando localmente

Pré-requisitos: Node 24+ e a [saturn-api](https://github.com/vitozaap/saturn-api) rodando no host (`npm run dev:infra && npm run start:dev`: Postgres, Redis e SeaweedFS no lugar do R2), além do [worker](https://github.com/vitozaap/saturn-compression-worker) para a compressão/conversão de fato acontecer. Tudo local, sem serviços em nuvem; o código de confirmação do cadastro sai no log da API.

```bash
# 1. Dependências
npm ci

# 2. Ambiente: aponta pra API local (o .env.local tem prioridade sobre o .env)
cp .env.example .env.local

# 3. Dev server
npm run dev     # http://localhost:3000
```

Outros comandos:

```bash
npm run build   # production build
npm run start   # serve o build
npm run lint    # eslint
```

## Estrutura

```
app/
├── (auth)/            # login, register, verify, forgot-password, reset-password
├── history/           # Server Component + Server Action (delete)
├── help/, formats/    # páginas estáticas
├── globals.css        # tokens do design system (claro e escuro)
└── page.tsx           # Início com o fluxo de compressão
components/
├── ui/                # shadcn/Base UI ajustados ao design system (+ Progress, Alert)
├── compress/          # peças de produto: ToolLayout, Readout, Steps, Stat, VideoPreview…
│   └── upload/
│       ├── uploader/
│       │   ├── machine/   # máquina XState (README próprio)
│       │   └── *-screen.tsx  # telas por fase: enviando, comprimindo, pronto, falhou
│       ├── uploadForm.tsx # Início: dropzone, presets, alerta de arquivo recusado
│       └── validation.ts  # schema zod (tamanho + magic bytes)
├── history/           # tabela, cards, filtros, ações por linha
├── auth/              # AuthStage/AuthHeading
├── forms/             # login, register, OTP, esqueci/redefinir senha
├── header.tsx         # SiteHeader (+ header-actions, nav-link, site-footer, app-main)
└── logo.tsx           # Logo e LogoMark "Gota"
lib/
├── api.ts             # client → rewrites (/api/*), contrato do SSE
├── api.server.ts      # server → API direto, cookie manual
├── types.ts           # Compression, CompressionStreamEvent…
├── session.ts         # ensureSession (anônima preguiçosa)
├── hooks/use-rate.ts  # velocidade e tempo restante a partir de uma %
└── video.ts           # captura do frame de prévia
docs/
├── design-system.md   # fonte de verdade visual
└── brand/             # kit de marca (OG, banner, ícones, gota em SVG)
proxy.ts               # guarda otimista de /history
```

## Referências

- [XState v5 — invoked actors e ciclo de vida](https://stately.ai/docs/actors)
- [Server-Sent Events — MDN](https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events)
- [Next.js — rewrites](https://nextjs.org/docs/app/api-reference/config/next-config-js/rewrites)
- [React Compiler](https://react.dev/learn/react-compiler)
- [better-auth — anonymous plugin](https://www.better-auth.com/docs/plugins/anonymous) e [emailOTP plugin](https://www.better-auth.com/docs/plugins/email-otp)
- [Presigned URLs — AWS S3](https://docs.aws.amazon.com/AmazonS3/latest/userguide/PresignedUrlUploadObject.html)
