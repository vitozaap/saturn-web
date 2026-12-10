# Plano — Proteu · Conversor (frontend)

- **Data:** 10/12/2026
- **Design:** Doop, canvas `hLcPE-LTNr`, página "Proteu — Conversor" (`OYuBwqSVZ5`), guia `squish-direction`.
- **Código:** `frontend` em `develop` e `backend` em `develop` (`d4b4460`). O `worker` está em `develop` e o job de conversão já está no `main`.
- **Escopo do documento:** só o plano. A implementação sai em PRs pequenos (seção 12).

## 0. Fatos descobertos (afetam o plano)

1. **O backend do Conversor já existe, mas só em `develop`.** Ele está em `backend/src/modules/converter/*`, com o model `Conversion` e o enum `MediaFormat` em `backend/prisma/schema.prisma`. O `GET /history` unificado fica em `backend/src/modules/history/*`. O `origin/main` do backend ainda não tem `modules/converter` nem `modules/history`, então **produção não tem o conversor**. O worker já tem `worker/src/jobs/convert/{processor,recipes}.ts`.
2. **A matriz de formatos mora no backend.** O arquivo é `backend/src/modules/converter/conversion.formats.ts`, e o `GET /converter/formats` (público) a expõe "para o app web não manter cópia própria":
   - **Origem vídeo (MP4, MOV, WEBM, MKV, AVI):** vai para MP4, WEBM, MOV, MKV, GIF, MP3, M4A e WAV, **menos o próprio formato**. O AVI aceita os 8.
   - **Origem GIF:** só MP4 e WEBM.
   - **Origem imagem (JPG, PNG, WEBP, HEIC, AVIF):** vai para JPG, PNG, WEBP e AVIF, menos o próprio. O HEIC aceita os 4.
   - **Áudio não é origem.** É só saída, extraída de vídeo. O `contentType` precisa casar com `^(video|image)/`.
   - **A extensão decide o formato de origem.** Aliases: `jpeg` vira JPG, `heif` vira HEIC.
3. **Não há opções avançadas no contrato.** O `RequestConversionDto` tem só `filename`, `contentType` e `targetFormat`. As receitas do worker são fixas: H.264 CRF 23 com AAC; VP9 com Opus; GIF a 12 fps, até 480 px e só os 15 primeiros segundos; JPG `-q:v 2`; WEBP qualidade 85; AVIF CRF 30. O MP3 usa `-q:a 2` (cerca de 190 kbps), o M4A usa AAC a 192k e o WAV usa PCM 16.
4. **Progresso.** O worker só reporta `progress` quando conhece a duração. **Imagem nunca tem `progress`**: o campo fica `null` até `COMPLETED`, então a barra fica indeterminada.
5. **Não dá para cancelar no servidor.** O `DELETE /converter/:id` responde 409 em `QUEUED` e em `PROCESSING`. Na compressão, cancelar só aborta o XHR (`lib/api.ts` `uploadToS3`). Uma linha `PENDING_UPLOAD` abandonada expira pelo cron em 5 min.
6. **Toda rota do conversor exige sessão**, menos `formats`. A sessão anônima já existe em `lib/session.ts` (`ensureSession`).
7. **O limite de 500 MB existe só no cliente.** Ele vale para todos: `components/compress/upload/validation.ts` define `MAX_SIZE` e não tem regra diferente para quem tem conta. O backend não valida tamanho.
8. **A resposta não traz metadados do arquivo de saída.** O `ConversionResponseDto` (`conversion.mapper.ts`) tem `outputFilename`, os tamanhos, `sourceFormat`/`targetFormat`, `error` e as datas. Não tem dimensões, duração, codecs nem qualidade.
9. **O frontend não tem nada do conversor:**
   - Os rewrites em `next.config.ts` cobrem só `/api/auth/*` e `/api/compressor*`.
   - O `components/nav-items.ts` não tem o item "Converter".
   - Em `/help`, o Converter aparece como `status: "soon"`. Em `/formats` aparece o texto "converter em breve".
   - O Histórico lê `GET /compressor` (`lib/api.server.ts` `listCompressions`). As abas filtram por status, não por ferramenta.
   - Não há runner de testes nem analytics.
10. **O fluxo da compressão é uma máquina XState v5.** Ela fica em `components/compress/upload/uploader/machine/*`, com os estados `idle → creating → uploading → confirming → compressing{streaming|reconnecting} → completed|downloading|error`. Ela já trata a queda do SSE: `reconnecting` desiste depois de 15 s, e `RECONNECT` abre outro `EventSource`. Os atores são registrados por nome, então dá para trocá-los com `.provide()`.
11. **O sistema de movimento já está no `develop`** (PR #38):
    - Utilitários em `app/globals.css`: `animate-enter`, `animate-fade`, `stagger`, `stagger-swap`, `animate-bar-fill`, `animate-gesture-in` e `animate-indeterminate`.
    - Presets em `lib/motion.ts`: `heroSwap` e `cardSwap`.
    - Falta a fase 9 do `docs/plano-movimento.md`, que reescreve a §8 do `design-system.md`.
12. **Os frames de referência da compressão têm copy proibida.** O `02` (`3gsKPxziAD`) diz "GRÁTIS · RÁPIDO · SEM MARCA D'ÁGUA". O `05` (`X-Hbdwo8tI`) diz "Espremendo seu vídeo." O `08` (`W7yCf8wg2l`) diz "Não deu pra espremer." **Use só a estrutura desses frames.** A copy vem do código atual e deste plano.
13. **`components/ui` não tem `Select`.** O `@base-ui/react/select` está instalado e o `components.json` usa `base-luma`, então `npx shadcn add select` traz a versão Base UI.

### Base de branch

- O `feat/frontend-redesign`, o `feat/motion-system` e o `feat/brand-assets` já estão 100% no `develop` (0 commits à frente). Não há conflito com eles.
- O `develop` local está **2 commits atrás** do `origin/develop`, que já tem o merge #42 (`feat/seo-metadata`).
- A árvore de trabalho atual tem mudanças soltas: `docs/plano-movimento.md` não está versionado, e `docs/tasks/*` e `docs/superpowers/*` foram apagados sem commit. **Não leve isso para as branches do conversor.**
- **Regra:** cada fase sai de `git fetch && git switch -c feat/converter-<fase> origin/develop`, com PR contra `develop`.
- As branches remotas antigas (`feat/forms-redesign`, `feat/otp-verification`, `feat/how-it-works-and-formats-pages`, de jul–set) estão obsoletas. Ignore.

## 1. Resumo e escopo

O Conversor é **uma ferramenta, um arquivo por vez**. O usuário solta o arquivo, o Proteu detecta o tipo e mostra só os destinos válidos. Depois vêm o envio com progresso, a conversão com progresso real (SSE), a tela de pronto com download e a ponte para a compressão. Toda a copy é em pt-BR.

```
                         soltar >1 arquivo
            ┌──────────────────────────────────► C03 Um de cada vez ──(solta 1)──┐
            │                                                                     │
  C01 Converter ──(1 arquivo válido: detecta tipo)──► C02 Escolher formato ◄──────┘
      ▲    │                                              │  "Trocar" → C01
      │    └─ grande demais / tipo não suportado          │  "Converter para X"
      │       (Alert destructive no próprio C01)          ▼
      │                                   C04 Enviando (% real, barra preta)
      │                                                   │ confirm-upload
      │                                                   ▼
      │                                   C04 Convertendo (% do SSE, listrada amarela;
      │                                   indeterminada enquanto progress = null)
      │                                      │      ▲               │
      │                         SSE caiu ────┘      └── voltou       ├─ COMPLETED ─► C05 Pronto (imagem)
      │                                    ▼                         │             └► C06 Pronto (vídeo)
      │                         C04.1 Sem conexão                    └─ FAILED/EXPIRED ─► Falhou (sem frame)
      │                         (última leitura, "Tentar agora")
      └──────────────────── "Converter outro" (C05/C06/Falhou)
```

**Fora de escopo:** conversão em lote, recortar, redimensionar, a sidebar (página `IHSy7tz_qC`), o tema escuro das telas do Conversor (sem quebrar o `.dark` que já existe) e a página de API.

## 2. Inventário de telas × rotas

**C02–C06 e C04.1 são estados da mesma página, não rotas.** O `File` não é serializável. A compressão também guarda tudo em memória (XState). E as transições "só o que mudou anima" exigem `ToolLayout`/`Card` montados.

| Frame (desktop / mobile) | Rota | Estado da máquina | Tipo de componente | Onde vive o estado |
|---|---|---|---|---|
| C01 `uIA9v6LOVi` / `qCZX9Wnrp6` | `/converter` (e `/converter/[par]`) | `idle` (+ `problem` para recusas) | `page.tsx` server (metadata, JSON-LD, fetch de `formats`) → `<Converter>` client | Matriz: servidor (props). Resto: máquina |
| C02 `oITSI2HWQ1` / `AAgKDTjdqx` | mesma | `choosing` | client | máquina (`file`, `probe`, `target`) |
| C03 `xk6lgHPTa7` / `52-CCwVuD4` | mesma | `idle` com `problem.kind = "multiple"` | client | máquina |
| C04 `lDBbBqjsL0` / `YMcU-Je4W3` | mesma | `creating`/`uploading`/`confirming` (Enviando) e `converting.streaming` (Convertendo) | client | máquina + SSE |
| C04.1 `iZPXx7KZBz` / `9IQH1TU1BI` | mesma | `converting.reconnecting` | client | máquina (último `progress` e hora da leitura) |
| C05 `_18H2pBFSK` / `yiBULKYbab` | mesma | `completed`, mídia imagem | client | máquina + servidor (`conversion` final) |
| C06 `KwkDsVcFL7` / `rh1FjX9eTa` | mesma | `completed`, mídia vídeo | client | idem |
| Falhou (sem frame) | mesma | `error` | client | máquina |

- **`/converter/[par]`** (por exemplo `mov-para-mp4`) é uma página SEO, server component. Usa `generateStaticParams` sobre uma lista curada de pares e `dynamicParams = false`, e renderiza o mesmo `<Converter initialPair={{ from, to }}>`. O par só **pré-seleciona** o destino no C02 se a origem detectada bater. Se o arquivo for de outro tipo, segue a detecção normal, sem erro. No Next 16, `params` é uma `Promise`: leia `node_modules/next/dist/docs/01-app/01-getting-started/14-metadata-and-og-images.md` e o guia de rotas dinâmicas antes de codar.
- **Sem `searchParams` de estado.** Quem recarrega no C04 perde a tela, mas a conversão continua e aparece no Histórico, como acontece na compressão. Recuperar o estado pela URL (`?id=`) depende de um `GET /converter/:id` que não existe (P-15).
- **Até o lançamento** (fase 8b), a página fica com `robots: noindex` e sem item no menu. Só dá para chegar nela pela URL.
- **Decisões aplicadas às telas** (seção 13):
  - O destino nunca é o próprio formato de origem (D-1).
  - O Conversor não tem botão "Cancelar" (D-2).
  - Nada na UI diz que dá para *enviar* áudio (D-3). Áudio aparece só como saída.
  - O limite é 500 MB para todos (D-4).

## 3. Componentes

**Legenda:** ✅ existe (reuso), 🔧 existe e precisa estender ou generalizar, 🆕 novo.

**Refatoração prévia (fase 1):** mover as peças genéricas de `components/compress/` para `components/tool/`, sem mudar comportamento. A compressão passa a importar de lá.

| Doop | Arquivo | Base shadcn / Base UI | Props e variantes | Telas | Status |
|---|---|---|---|---|---|
| SiteHeader / NavLink | `components/header.tsx`, `header-actions.tsx`, `nav-items.ts`, `nav-link.tsx` | NavigationMenu, Sheet | `navPages()` ganha `{ href: "/converter", label: "Converter" }` entre Comprimir e Histórico. O `MobileMenu` herda o item. O `NavLink` passa a marcar ativo por prefixo (`/converter/*`) | todas | 🔧 |
| SiteFooter | `components/site-footer.tsx` | — | sem mudança | todas | ✅ |
| Dropzone | `compress/upload/dropzone.tsx` → `components/tool/dropzone.tsx` | react-dropzone | Novas props: `title`, `hint`, `formats`, `ariaLabel`, `size: default \| compact`. Hoje a copy está fixa. Copy do Conversor **sem áudio** (D-3): "Arraste um vídeo ou uma imagem aqui" / "Vídeo · imagem · GIF — até 500 MB". No compacto: "Toque para escolher um arquivo" / "Vídeo, foto ou GIF. Um por vez." / "VÍDEO · IMAGEM · GIF — 500 MB" | C01, C03 | 🔧 |
| FormatPair | `components/convert/format-pair.tsx` | — (Link) | `from`, `to`, `size: default \| sm`. `default` é chip-link para `/converter/{from}-para-{to}`; `sm` é texto inline | C01 ("Mais usadas"), C04 (eyebrow), Histórico | 🆕 |
| FormatOption + FormatGrid | `components/convert/format-option.tsx` | `ui/radio-group` (modelo: `PresetOption` em `compress/upload/presets.tsx`) | `value`, `code`, `title`, `description`, `estimate`, `recommended`. O `FormatGrid` agrupa por família com `label-mono` dentro de **um só** `RadioGroup` | C02 | 🆕 |
| SupportedFormats ("O que dá pra converter") | `components/convert/supported-formats.tsx` (server) | — | Recebe a matriz e lista Vídeo, Imagem e Áudio. A coluna Áudio continua, porque é **saída** ("MP3 · WAV · M4A / tirado de vídeos") | C01 desktop | 🆕 |
| FileSummary | `compress/file-summary.tsx` → `tool/file-summary.tsx` | — | Novas props: `media: video \| image \| audio` (ícone Film, Image ou Music) e `action` opcional (o "Trocar" ghost do C02) no lugar do `badge` | C02, Falhou | 🔧 |
| Progress | `components/ui/progress.tsx` | Base UI | `tone default/signal/muted`, `striped`; `value=null` deixa a barra indeterminada | C04, C04.1 | ✅ |
| Readout | `compress/readout.tsx` → `tool/readout.tsx` | — | `value`, `legend`, `tone`, `stale`. **Contraste corrigido (D-12):** no `stale`, o número usa `--color-muted-foreground` (5,3:1) e a unidade usa `--color-ring`. A barra fica `muted` e sem listra. Vale também para a compressão | C04, C04.1 | 🔧 |
| Stat / StatGrid | `compress/stat.tsx` → `tool/` | — | grade de 3 colunas no desktop e 2 no mobile (por container query) | C05, C06 | ✅ |
| ListRow / ListRows | `compress/list-row.tsx` → `tool/` | Separator | — | C04, C05, C06 | ✅ |
| ToolLayout / ToolHero | `compress/tool-layout.tsx` → `tool/` | — | — | todas | ✅ |
| GestureWord | `compress/gesture-word.tsx` → `tool/` | — | Nova prop `mono` (C05/C06 usam o código do formato em Geist Mono, `tracking -0.07em`) | C01, C02, C03, C05, C06 | 🔧 |
| CardFooterRow | `uploader/shared.tsx` → `tool/` | — | ID mono à esquerda ("Conversão 7c1e-42ab"). No Conversor a ação da direita fica vazia, sem "Cancelar" (D-2) | C04 | ✅ |
| CancelDialog | `uploader/cancel-dialog.tsx` → `tool/` | AlertDialog | Novas props `title` e `description`, para a compressão. **O Conversor não usa** (D-2) | — | 🔧 (só generalizar) |
| Alert | `components/ui/alert.tsx` | — | `default`, `muted`, `destructive`, mais `AlertActions` | C02, C03, C04, C04.1, erros | ✅ |
| Badge | `components/ui/badge.tsx` | — | O rótulo de status por ferramenta passa a "Convertendo". O par vai num badge `default` sobre a prévia ("HEIC → JPG") | C05, C06, Histórico | ✅ |
| Card | `components/ui/card.tsx` | — | `size="flush"` em C04, C05 e C06 | todas | ✅ |
| Button | `components/ui/button.tsx` | Base UI | `signal` só no "Baixar X" | todas | ✅ |
| Toast | `components/ui/sonner.tsx` | Sonner | — | erros de download | ✅ |
| ResultPreview | `components/convert/result-preview.tsx` | — | `kind: image \| video \| audio`, `src`, `label` (o par), `badgeCorner` (dimensões ou duração) | C05, C06 | 🆕 |
| AdvancedOptions | `components/convert/advanced-options.tsx` | Collapsible + `ui/select` | resolução, qualidade, áudio | C02 | 🆕 **bloqueado** (P-2) |
| Select | `components/ui/select.tsx` (`npx shadcn add select`) | Base UI Select | `size sm`, `font mono`, `label` (prefixo) | AdvancedOptions e o filtro "Status:" do Histórico (`k0AdW3hwCA`) | 🆕 condicional |
| FileRow (desktop) / FileCard (mobile) | `components/history/historyTable.tsx` (`HistoryRow`, `FileTile`) e `FileCard` | Table, DropdownMenu | Novas props `tool: compress \| convert` e `media: video \| image \| audio`. Com `convert`, a linha mostra "Conversão" e um `FormatPair sm` no meta, e o badge de processamento diz "Convertendo". O `saving` pode ser positivo ("+12%") | Histórico | 🔧 |
| ConvertItem | (canvas aponta `src/components/convert/convert-item.tsx`) | — | — | Só na landing e num possível detalhe do histórico. **Nenhuma tela C01–C06 usa.** Fora deste plano | — |

**Máquina e lógica** (não são componentes visuais, mas entram nas fases):

- `lib/jobs/machine.ts`: uma fábrica de máquina de job genérica, extraída da compressão (seção 6.5).
- `lib/convert/formats.ts`: helpers da matriz.
- `lib/convert/format-copy.ts`: copy por formato.
- `lib/convert/estimate.ts`: estimativa de tamanho.
- `lib/media.ts`: detecção e sondagem do arquivo; generaliza `lib/video.ts` `validateMedia`.
- `lib/api.ts`: funções do conversor.

## 4. Tokens e estilo

**Conferência canvas × `app/globals.css`:**

- **Cores:** todos os tokens do canvas existem: `background`, `foreground`, `card`, `primary`, `secondary`, `muted`, `muted-foreground`, `accent`, `destructive`, `border`, `input`, `ring`, `signal`, `signal-foreground` e `signal-soft`. Os valores claros são iguais, e o `@theme inline` os expõe como `--color-*`.
- **Raios:** `--radius-sm/md/lg` valem 12, 17 e 26 px dentro de `@supports (corner-shape: squircle)`. O fallback redondo é 7, 10 e 15. O `*{corner-shape:squircle}` está no base e o `.rounded-full` usa `round`.
- **Tipografia:**
  - Tamanhos: `--text-2xs` a `--text-xl`, `--text-3xl`, `--text-display-sm` (42), `--text-display` (64), `--text-readout` (112).
  - Entrelinha: `--leading-tight/snug/normal`.
  - Tracking: `--tracking-display`, `--tracking-tight`, `--tracking-label`.
- **Layout:** `--container-app` (1200) e `--spacing-gutter` (32).
- **Fontes:** `next/font/google` `Geist` e `Geist_Mono` em `app/layout.tsx`, com as variáveis `--font-geist-sans` e `--font-geist-mono` ligadas a `--font-sans` e `--font-mono`.
- **Faltam:** só o `--text-hero` (104 px), que é exclusivo da landing e desnecessário aqui. **Nenhum token novo** para o Conversor.

**Regras aplicadas tela a tela** (amarelo no máximo em ~3 lugares e uma palavra-gesto por tela):

| Tela | Palavra-gesto | Outros amarelos | Total |
|---|---|---|---|
| C01 | "formato" | hover do Dropzone em `signal-soft` (suave) | 1 (+hover) |
| C02 | "formato" | ponto do FormatOption escolhido | 2 |
| C03 | "vez" | — | 1 |
| C04 Enviando | — | — (barra preta `default`) | 0 |
| C04 Convertendo | — | barra listrada `signal` | 1 |
| C04.1 | — | — (barra `muted`, sem listra) | 0 |
| C05 / C06 | "JPG" / "MP4" (mono) | botão "Baixar X" | 2 |

- O **Stat "Diferença" fica `default`** (D-9, decidido: segue o canvas). O guia permite amarelo na "leitura da diferença", mas o canvas não usou.
- O botão principal é sempre preto ("Escolher arquivo", "Converter para X"). Usa `signal` só o "Baixar".
- Códigos de formato (MP4, HEIC), tamanhos, % e durações ficam em Geist Mono. Os rótulos em CAIXA ALTA usam `label-mono` (11px, `tracking-label`). Os números usam `tabular-nums`.

## 5. Movimento

**Sem utilitário nem hook novo.** Tudo sai dos utilitários de `app/globals.css` e dos presets de `lib/motion.ts`.

O padrão do `uploader.tsx` mantém `ToolLayout` e `Card` montados e usa `AnimatePresence mode="wait"` no hero (`heroSwap`) e no conteúdo do card (`cardSwap` mais `stagger`/`stagger-swap`). Esse padrão vira um componente compartilhado, `components/tool/screen-swap.tsx`, na fase 1, e a compressão e o conversor passam a usar o mesmo. Isso respeita o `plano-movimento.md` ("CSS primeiro, `motion` só onde precisa de saída"). Quando a fase 9 desse plano for feita, a §8 do `design-system.md` deve citar o Conversor.

| Momento | Desktop | Mobile |
|---|---|---|
| **C01, primeira carga** | `ToolHero` em stagger 0/120/240/360 ms (rótulo, título, texto, "Mais usadas" e nota de login); card a 240 ms; palavra-gesto prensada a 600 ms (`animate-gesture-in`) | filhos do `main` 0/110/220/330/440 ms (passo de 110 ms abaixo de 64rem, já existe) |
| **C01 → C02** | hero com fade 300 ms; blocos do card sobem 0/120/240/360 ms (cabeçalho do arquivo, grade Vídeo, grade Animação e áudio, CTA); gesto a 450 ms | bloco novo a 150 ms, o seguinte a 300 ms (`stagger-swap`) |
| **C02 → C04 Enviando** | hero com fade 300 ms; Readout, ListRows e rodapé a 0/120/240 ms; barra preta enche do zero (`animate-bar-fill`, 800 ms a 360 ms) | 150/300 ms |
| **Enviando → Convertendo** | **só o que muda:** o caption e o badge trocam com fade 300 ms e a barra troca de tom. Os blocos não reentram e a barra listrada não refaz o `bar-fill` | idem |
| **C04 → C04.1** | só o Alert "Sem conexão" entra (sobe 8px em 400 ms). O número fica cinza (transição de cor de 150 ms, `ease`) e a barra perde a listra. O frame anima todos os blocos porque é estático; vale esta interpretação (D-6, decidido) | o Alert entra a 150 ms, antes do card |
| **C04.1 → C04** | o Alert sai com fade de 200 ms; o número volta à cor viva e a listra volta | idem |
| **C04 → C05/C06** | hero com fade 300 ms; prévia a 0 ms e corpo a 120 ms; gesto a 450 ms; a "Diferença" conta até o valor em 600 ms uma vez (`useCountUp`) | 150/300 ms |
| **C03 e recusas** | Alert destructive sobe; Dropzone a 120 ms; gesto "vez" a 450 ms | 150/300 ms |

- **Sempre:**
  - Cabeçalho e rodapé nunca animam.
  - Anima só `transform` e `opacity` (e `filter` no press).
  - Nada de `transition: all`.
- **`prefers-reduced-motion`:** já é global. `--enter-distance: 0` vira fade, as listras e o `bar-fill` desligam, e a barra continua avançando.
- **Ritmo:** mantém 400 ms por parte e 120 ms de passo, que é a preferência por movimento lento. **Não encurtar.**
- **Atalhos de teclado e ações repetidas não animam.** Trocar de formato no C02 não refaz entrada; só muda a borda (150 ms).

## 6. Lógica e dados

### 6.1 Detecção do tipo no upload (`lib/media.ts`)

1. **Quantidade.** O `useDropzone` usa `multiple: false`, e mais de um arquivo gera `too-many-files` para todos. O `rejection.ts` (generalizado) leva ao C03 com N = `rejections.length`. O seletor do sistema continua com um arquivo só, então o C03 só aparece arrastando. É raro no mobile, mas fica implementado.
2. **Extensão.** A extensão vira `MediaFormat` usando as `extensions` do `GET /converter/formats`, com a mesma regra do backend: a extensão decide, e os aliases `jpeg` e `heif` valem.
3. **MIME.** O `file.type` costuma vir vazio ou genérico em HEIC e MKV. O front **deriva o `contentType`** a partir do formato (por exemplo `image/heic`, `video/x-matroska`) e usa **o mesmo valor** no `POST /converter` e no `PUT` para o S3. Para isso o `uploadToS3` precisa aceitar um `contentType` explícito; hoje ele usa `file.type`. Se o MIME declarado contradisser a família (vídeo com `image/*`), o arquivo é recusado como "tipo não suportado".
4. **Bytes mágicos.** Usa `file-type` (já é dependência), generalizando `validateMedia`. Isso pega arquivos renomeados. Se o resultado for desconhecido ou de outra família, o arquivo é recusado.
5. **Sondagem** (opcional; se falhar, mostra "—"):
   - **Vídeo:** `<video preload="metadata">` sobre um blob URL dá `duration`, `videoWidth` e `videoHeight`. MKV e AVI falham no Safari e no Firefox, e tudo bem.
   - **Imagem:** `createImageBitmap` ou `<img>` dá as dimensões. HEIC só funciona no Safari.
   - **Faixa de áudio:** não há API confiável. MP3, M4A e WAV aparecem para todo vídeo, e um vídeo mudo cai em `FAILED`, porque o worker exige a stream. Por isso a falha tem copy específica (seção 7).
6. **Resultado:** `{ format, kind: "VIDEO" | "IMAGE", contentType, size, probe: { durationSeconds?, width?, height? } }`, e o fluxo vai para o C02. Áudio como origem é recusado como "tipo não suportado" (D-3).
7. **Tamanho:** mais de 500 MB é recusado, para qualquer usuário (D-4).

### 6.2 Matriz de formatos

- **Fonte única:** o `GET /converter/formats`, buscado no `page.tsx` (servidor) com revalidação diária e passado como prop. O client nunca tem a matriz fixa no código. Não há cópia local. Na prática a rota é dinâmica (o layout raiz lê a sessão), então a matriz é buscada no primeiro request e fica no cache do `fetch` por 1 dia; se a API estiver fora nesse momento, a página falha (não o build).
- **Helpers em `lib/convert/formats.ts`:**
  - `targetsFor(source)`
  - `groupTargets(targets)` monta as famílias: **Vídeo** (MP4, WEBM, MOV, MKV), **Animação e áudio** (GIF, MP3, M4A, WAV) e **Imagem** (JPG, PNG, WEBP, AVIF).
  - `pairSlug(from, to)` e `parsePairSlug("mov-para-mp4")`
  - `defaultTarget(source, pair?)`
- **O próprio formato nunca aparece como destino** (D-1). Isso já vem da matriz do backend, e o front confere com um teste.
- **Pré-seleção:** o destino do `[par]`, se for válido. Senão MP4 para vídeo e JPG para imagem, se forem permitidos. Senão o primeiro da lista.
- **Tag "Ideal"** (`recommended`): no desktop e no mobile (D-11), só em MP4 (origem vídeo) e JPG (origem imagem).
- **Copy por formato** (`lib/convert/format-copy.ts`; um teste garante copy para todo `MediaFormat`). Vem do C02:

  | Formato | Título | Descrição |
  |---|---|---|
  | MP4 | Universal | "Abre em qualquer lugar." |
  | WEBM | Web | "Leve, pra sites." |
  | MOV | Apple | "Pra iMovie e Final Cut." |
  | MKV | Arquivo | "Guarda faixas." (sem "e legendas", D-5) |
  | GIF | Animação | "Sem som, até 15 s." |
  | MP3 | Só o áudio | "Tira o som do vídeo." |
  | M4A | Áudio leve | "Toca bem no iPhone." |
  | WAV | Sem perda | "Pra editar o som." |

  **Imagem não tem frame.** Proposta para revisar com o design (P-14):

  | Formato | Título | Descrição |
  |---|---|---|
  | JPG | Universal | "Abre em qualquer lugar." |
  | PNG | Sem perda | "Guarda transparência." |
  | WEBP | Web | "Leve, pra sites." |
  | AVIF | Mais leve | "O menor, nos navegadores novos." |

- O cabeçalho mostra "N formatos compatíveis", com N = `targets.length`. Para MOV são **7** (D-1).

### 6.3 Estimativa de tamanho (`lib/convert/estimate.ts`)

É uma heurística no cliente, sempre com "≈". Quando falta a sondagem, mostra "—".

- **Áudio:** duração × bitrate da receita. MP3 a ~190 kbps, M4A a 192 kbps, WAV a 1411 kbps.
- **GIF:** `min(duração, 15) × 12 fps × área (largura ≤ 480) × fator`.
- **Vídeo para vídeo:** fator por destino sobre o tamanho de origem, calibrado.
- **Imagem:** fator por par.

Implementado em `lib/convert/estimate.ts` a partir das receitas **atuais** do worker (`worker/src/jobs/convert/recipes.ts`), que diferem do item 3 da seção 0: o áudio que acompanha o H.264 é AAC a 160k, e o WEBM é VP9 CRF 33 `realtime` com Opus a 128k. O áudio é aritmética e sai quase exato; vídeo e imagem dependem do conteúdo.

Os números do C02 no canvas (MOV de 812 MB com 18:42 → MP4 ≈ 420, MP3 ≈ 17 MB…) **não saem das receitas**: um MP3 de ~190 kbps com 18:42 tem ~26 MB. Por isso os testes fixam a aritmética das receitas, e não esses números.

**Calibração pendente:** rode amostras reais (vídeos de celular, gravações de tela, fotos HEIC e PNG) pelo worker local e ajuste as constantes de `estimate.ts`. Se a margem de erro passar de ~30%, peça uma estimativa ao backend (P-16).

### 6.4 Opções avançadas

**Não existem no backend.** No v1 o botão "Opções avançadas" **não é renderizado**. Contrato proposto para quando o produto decidir (P-2), no `POST /converter`:

```
options?: { maxHeight?: 2160 | 1440 | 1080 | 720 | 480, quality?: "high" | "medium" | "low", audio?: boolean }
```

### 6.5 Upload, job, SSE e reconexão

- **Máquina:** extrair `createJobMachine({ actors })` de `components/compress/upload/uploader/machine/*` para `lib/jobs/machine.ts`. Os estados, o SSE, o `reconnecting` e o retry ficam iguais para as duas ferramentas. Na compressão nada muda; os testes da máquina entram junto. O conversor acrescenta antes do envio:

  ```
  idle ─FILE─► detecting ─ok─► choosing ─SUBMIT{target}─► creating → uploading → confirming
       ◄─problem─┘            ◄─CHANGE_FILE─┘
  → converting{ streaming | reconnecting } → completed ⇄ downloading
                                            → error (RETRY | RESET)
  ```

- **Enviando:**
  - `POST /api/converter` devolve `{ conversionId, uploadUrl }`.
  - O XHR `PUT` traz o % real, que vai para um `Readout` tom `default` com a legenda do `useRate` ("12 MB/s · ≈ 20 s restantes").
  - Depois vem `POST /api/converter/confirm-upload`.
- **Convertendo:**
  - `new EventSource('/api/converter/:id/stream')`. Cada evento é `{ status, progress, conversion }`.
  - Com `QUEUED`, o placeholder é "Na fila"; com `PROCESSING` e `progress = null`, é "Iniciando" e a barra fica indeterminada. Imagem fica indeterminada até o fim.
  - `COMPLETED` leva a `completed`, com `conversion` no contexto. `FAILED` ou `EXPIRED` leva a `error`.
- **C04.1 Sem conexão** (tratamento **compartilhado** com a compressão `05`, `X-Hbdwo8tI`/`DiTSKQHmJv`):
  - `STREAM_ERROR` leva a `reconnecting`. O Readout fica `stale` com o último valor e a legenda "Última leitura · há N s" (`useSecondsSinceMount`).
  - O "Tentar agora" dispara `RECONNECT`, que abre um novo EventSource.
  - **Volta sozinho para o C04:**
    - O EventSource tenta de novo sozinho.
    - O evento `online` da `window` também dispara `RECONNECT`.
    - O primeiro evento do SSE é o estado atual, então um `COMPLETED` perdido é recuperado.
  - **Mudança proposta** (vale para as duas ferramentas): a desistência de 15 s só conta com `navigator.onLine === true`. Offline, a tela espera indefinidamente, como promete a copy "esta tela atualiza sozinha". Online e ainda falhando por 15 s significa problema no servidor: vai para `error` com "Perdemos o acompanhamento", mais "Tentar agora" e, se houver conta, "Ver no histórico".
- **Cancelar: o Conversor não tem botão "Cancelar"** (D-2), nem no envio nem na conversão.
  - O backend não cancela (`DELETE` responde 409 em `QUEUED`/`PROCESSING`).
  - Se o usuário sair da página durante o envio, o XHR é abortado ao desmontar. A linha `PENDING_UPLOAD` expira pelo cron em 5 min.
  - A máquina do conversor não aceita o evento `CANCEL`. A da compressão continua igual.
- **Download:**
  - `POST /api/converter/download` devolve uma URL em texto puro, e o evento emitido `download` navega para ela.
  - O botão diz "Baixar {targetFormat}" e mostra "Gerando o link…" enquanto espera.
  - Se falhar, sai um `toast.error`.
- **"Converter outro":** `RESET` volta ao C01.
- **"Comprimir este vídeo"** (C06, só com saída de vídeo): **aparece no desktop e no mobile** (D-8).
  - No desktop fica no hero ("Também dá pra · Comprimir este vídeo"). No mobile fica abaixo dos dois botões, como botão `outline` em largura total.
  - **O que ele faz ainda depende de decisão** (P-8). Recomendação: um endpoint no backend que cria a compressão a partir da saída da conversão, sem novo upload.
  - **Fallback do v1**, se o endpoint não existir no lançamento: levar o usuário para `/` com o `File` original num store em memória (`lib/handoff.ts`), já pronto para comprimir. A limitação fica no texto: comprime o arquivo original, não o convertido.

### 6.6 Pronto: imagem (C05) × vídeo (C06)

| Dado | C05 imagem | C06 vídeo | Fonte |
|---|---|---|---|
| Prévia | `<img>` com a URL do download, **4:3 no desktop e no mobile** (D-7), com `object-contain` sobre `bg-muted` para outras proporções. Canto: dimensões. Badge com o par | `<video preload="metadata" controls>` com a mesma URL, botão de play sobre o poster, prévia em 16:9. Canto: duração | `POST /converter/download` (pede o link ao entrar em `completed`) |
| Original / Novo / Diferença | `sourceSize` / `outputSize` / razão, com sinal: "−71%", "2,7 MB a menos", ou "+12%" e "x MB a mais" quando o arquivo cresce | igual | `conversion` (SSE final) |
| Linha 1 | "Dimensões: 4032×3024 · igual ao original" | "Resolução: 1920×1080 · igual ao original" | `naturalWidth` ou `videoWidth` da saída comparado com a sondagem da origem. **Ainda não existe no backend** (P-6) |
| Linha 2 | "Qualidade: JPG · alta" (**sem** "data e local mantidos", D-10) | "Vídeo e áudio: H.264 · AAC 192 kbps" | Mapa estático por destino, espelhando `worker/.../recipes.ts` |
| Eyebrow | "Pronto · em 3 s" | "Pronto · em 1 min 12 s" | `completedAt − createdAt` (P-18) |
| Extra | — | "Comprimir este vídeo", no desktop e no mobile (D-8; o comportamento depende de P-8) | — |
| Retenção | **nota muted "Disponível por 24h"** com ícone `Clock`, abaixo dos botões, como na compressão (D-15) | idem | regra do cleanup |

**Saída de áudio** (MP3, M4A e WAV extraídos de vídeo) **não tem frame.** Proposta: uma variante do C06 sem vídeo, com um `<audio controls>`, os Stats e a linha "Áudio: MP3 · ~190 kbps" (P-15).

### 6.7 Contrato de API de que o front precisa

**Rewrites novos em `next.config.ts`:** `/api/converter`, `/api/converter/:path*` e `/api/history`.

**Tipos novos em `lib/types.ts`:** `MediaFormat`, `MediaKind`, `Conversion`, `ConversionStreamEvent` e `HistoryItem` (com `kind`). Além disso, `JobStatus` passa a ser alias do atual `CompressionStatus`.

| Endpoint | Payload → resposta | Estado |
|---|---|---|
| `GET /converter/formats` (público) | → `[{ format, kind, extensions[], targets[] }]` | ✅ backend `develop` |
| `POST /converter` | `{ filename, contentType, targetFormat }` → `{ conversionId, uploadUrl, sourceKey }` | ✅ |
| `PUT {uploadUrl}` (S3/R2) | corpo do arquivo, `Content-Type` igual ao assinado | ✅ |
| `POST /converter/confirm-upload` | `{ conversionId }` → 200 (409 se não estiver `PENDING_UPLOAD`) | ✅ |
| `SSE /converter/:id/stream` | eventos `{ status, progress: 0–100 \| null, conversion \| null }`; fecha em `COMPLETED`/`FAILED` | ✅ |
| `POST /converter/download` | `{ conversionId }` → URL em **texto puro** | ✅ |
| `DELETE /converter/:id` | → 204 (409 em `QUEUED`/`PROCESSING`) | ✅ |
| `GET /history?cursor&limit` | → `{ items: HistoryItem[], nextCursor }`; `kind` é `COMPRESSION` ou `CONVERSION` | ✅ |
| **Deploy em produção** do conversor e do histórico | o `main` do backend ainda não tem esses módulos | ❌ **bloqueia o lançamento** |
| `options` no `POST /converter` | ver 6.4 | ❌ P-2 |
| Metadados da saída | `width`, `height`, `durationSeconds`, `videoCodec`, `audioCodec` na resposta | ❌ P-6 |
| Limite de 500 MB também no servidor | validar no `confirm-upload` (o limite é igual para todos, D-4) | ❌ recomendado (defesa; hoje só o cliente valida) |
| Comprimir a saída de uma conversão | `POST /compressor/from-conversion { conversionId }` | ❌ P-8 |
| `GET /converter/:id` | recuperar o estado depois de recarregar a página | ❌ opcional |
| Estimativa de tamanho | `GET /converter/estimate` | ❌ opcional (P-16) |

## 7. Estados e erros

| Estado | Gatilho | UI | Texto (pt-BR) | Ação | Referência |
|---|---|---|---|---|---|
| **Mais de um arquivo (C03)** | soltar 2 ou mais arquivos (`too-many-files`) | O hero troca (eyebrow "Converter · 3 arquivos soltos"; no mobile, "escolhidos"). Título "Um de cada **vez**." Texto "O conversor trabalha com um arquivo por vez, pra cada um sair no formato certo. Solte só o que quer converter agora." No card: Alert destructive acima do Dropzone e do "Escolher arquivo" | Alert: "Você soltou 3 arquivos" / "O conversor aceita um por vez. Solte só um aqui embaixo." Mobile: "Você escolheu 3 arquivos" / "Escolha só um. Os outros podem vir depois." | soltar ou escolher um arquivo leva ao C02 | `xk6lgHPTa7` / `52-CCwVuD4` |
| **Grande demais** | `size > 500 MB` (`MAX_SIZE`), para qualquer usuário (D-4) | C01 parado. Alert destructive no card, acima do Dropzone, e borda `destructive` no Dropzone | "Esse arquivo passou do limite" / "{nome} tem 1,8 GB. Dá pra enviar arquivos de até 500 MB." | "Escolher outro". Sem "Entrar na conta", porque o login não aumenta o limite | sem frame; modelo: compressão `02` (`3gsKPxziAD`), só a estrutura |
| **Tipo não suportado** | extensão fora da matriz, bytes mágicos contraditórios ou áudio como origem (D-3) | igual ao anterior | "Esse formato a gente ainda não converte" / "{nome} é um arquivo {EXT}. Dá pra converter vídeo (MP4, MOV, WEBM, MKV, AVI, GIF) e imagem (JPG, PNG, WEBP, HEIC, AVIF)." | "Escolher outro" | sem frame; modelo: `02` mais o `rejection.ts` (`FileInvalidType`); ícone como o `ConvertItem status=unsupported` |
| **Arquivo ilegível** | `file-type` não reconhece o arquivo | igual | "Não deu pra ler esse arquivo" / "Ele pode estar corrompido ou incompleto. Exporte de novo e envie outra vez." | "Escolher outro" | idem |
| **Falha no envio** | o XHR falha, `create` ou `confirm` dão erro, ou o upload expira (o cron de 5 min apaga o `PENDING_UPLOAD`) | tela de erro com `failedStep: "upload"` | "Falhou · envio" / "Não deu pra enviar." / "A conexão caiu no meio do envio. Tente de novo." | "Tentar de novo" (reenvia o mesmo arquivo e destino) e "Escolher outro arquivo" | código `error-screen.tsx`; frame `08` (`W7yCf8wg2l`), só a estrutura |
| **Sem conexão na conversão (C04.1)** | `STREAM_ERROR` em `converting` | Alert default "Sem conexão" com "Tentar agora". Readout `stale`. Desktop: o Alert fica no topo do card e some o "Pode trocar de aba". Mobile: o Alert fica antes do card | Texto: "Sua internet caiu, mas {nome} já está com a gente e a conversão continua." Alert: "Sem conexão" / "Assim que a internet voltar, esta tela atualiza sozinha. Não precisa enviar de novo." | "Tentar agora", ou volta sozinho ao C04 | `iZPXx7KZBz` / `9IQH1TU1BI` |
| **Acompanhamento perdido** (servidor) | online, mas o SSE falha por 15 s | tela de erro | "Perdemos o acompanhamento" / "A conversão pode ter terminado. Tente de novo ou veja no histórico." | "Tentar agora" e "Ver no histórico" (só com conta) | sem frame; modelo `08` |
| **Falhou** | SSE `FAILED` | Eyebrow vermelho "Falhou · MOV → MP4". Título "Não deu pra converter." FileSummary com badge destructive "Falhou". Alert destructive com o motivo. Rodapé com "Copiar ID" | Texto: "O envio funcionou, mas a conversão parou no caminho. Veja o motivo e tente de novo." Motivos mapeados do `error`: vídeo sem som para destino de áudio vira "Esse vídeo não tem som" / "Escolha um formato de vídeo ou GIF." O padrão é "O arquivo não pôde ser lido" | "Tentar de novo" (`RETRY`: cria outra conversão com o mesmo arquivo e destino, e reenvia) e "Escolher outro arquivo" | sem frame; modelo `08` (`W7yCf8wg2l`) e `error-screen.tsx` |
| **Expirou** | SSE `EXPIRED`, ou o download dá 404 depois de 24h | erro, ou um toast no Pronto | "Esse arquivo expirou" / "Os arquivos ficam disponíveis por 24h. Converta de novo." | "Converter de novo" | copy de EXPIRED da compressão |
| **Falha ao gerar o link** | `download` dá erro | toast destructive | "Não deu pra gerar o link." / "Tente de novo em instantes." | tentar de novo | `useCompressionActions` |

## 8. Responsivo

Os cortes do `design-system.md` §3.6 são: base (mobile), `md` em 768 (gutter) e `lg` em 1024 (duas colunas, `ToolLayout`).

| Tela | Desktop 1440 (container 1200, 2 colunas) | Mobile 390 (frames próprios) |
|---|---|---|
| C01 | Card com Dropzone `default` ("Arraste um vídeo ou uma imagem aqui"), grade "O que dá pra converter" e "Escolher arquivo". 8 atalhos "Mais usadas" no hero. Eyebrow "Converter · vídeo e imagem" e texto "Envie um vídeo ou uma foto…" (D-3) | Dropzone `compact` ("Toque para escolher um arquivo" / "Vídeo, foto ou GIF. Um por vez." / "VÍDEO · IMAGEM · GIF — 500 MB"). **Sem** a grade "O que dá pra converter". 6 atalhos. A nota de login vem no fim |
| C02 | FormatOption em **4 colunas**, com a tag "Ideal" (D-11). Alert muted "Na dúvida, escolha MP4" na coluna esquerda. CTA dentro do card | FormatOption em **2 colunas** com a tag "Ideal". **Sem** o texto e sem o Alert muted. CTA **fora do card**, em largura total. Sem "Opções avançadas" no v1 |
| C04 | Alert "Pode trocar de aba" na coluna esquerda. Card com Readout, 3 ListRows (arquivo, destino, tamanho previsto) e rodapé só com o ID (sem "Cancelar", D-2) | **Card primeiro**: Readout e 2 ListRows (sem a linha do arquivo), sem "Cancelar". **Depois** o Alert "Pode sair do app" |
| C04.1 | Alert **dentro** do card, no topo | Alert **antes** do card |
| C05/C06 | Stat em **3 colunas**. Botões lado a lado (`grid 1fr auto`). "Comprimir este vídeo" no hero (C06). Nota "Disponível por 24h". Prévia 4:3 na imagem | Stat em **2 colunas** (a "Diferença" vira o meta do "Novo": "2,7 MB a menos"). Botões **empilhados**. "Comprimir este vídeo" em `outline` largura total abaixo deles (D-8). Nota "Disponível por 24h". Prévia 4:3 na imagem e 16:9 no vídeo. Meta das ListRows encurtado ("JPG · ALTA", "H.264 · AAC") |
| Todas | Header e SiteFooter do app | **O rodapé fica** (D-13), mesmo sem aparecer nos frames mobile. O gutter continua `px-4`, como no resto do app |

**Larguras intermediárias** (o canvas não desenha):

- **768–1023:** uma coluna, mas larga. Hero e card se empilham como no mobile, com o card limitado a `max-w-[640px]`.
- **1024–1199:** já em duas colunas, o card tem cerca de 470 px. Quatro FormatOption ficariam com ~105 px cada, apertado para "Pra iMovie e Final Cut.". Por isso **as grades usam container query no card** (`@container` do Tailwind 4), e não o breakpoint da página:
  - FormatOption: 2 colunas abaixo de 30rem (480px) e 4 colunas a partir daí. A área interna do card mede ~510px com viewport ≥1200 e ~418px a 1024; o `@lg` (512px) nunca chegaria a 4 colunas.
  - StatGrid: 2 colunas abaixo de 420px e 3 a partir daí.
- **QA:** 390, 768, 1024, 1280 e 1440. Também 360 (Android pequeno) para conferir os nomes longos (`truncateFilename`) e os metas mono.

## 9. Acessibilidade

- **Formatos:**
  - Usar **um único** `RadioGroup` (Base UI) com `aria-label="Formato de saída"`. Os rótulos de família são separadores visuais (`role="presentation"` nos títulos). O canvas põe `role=radiogroup` só na primeira grade, o que é corrigido no código.
  - As setas percorrem todos os itens e a seleção segue o foco.
  - Foco visível com `ring-2 ring-ring ring-offset-2` (`--color-ring`).
  - O selecionado não depende só de cor: tem borda e anel de 1px na cor de tinta, mais o rádio preenchido.
- **Progresso:**
  - O número grande do Readout fica `aria-hidden`.
  - Uma região `sr-only` com `aria-live="polite"` anuncia só as mudanças de status (Enviando, Na fila, Convertendo, Pronto) e marcos de 25%. Isso evita anunciar a cada evento.
  - "Pronto" e "Falhou" movem o foco para o `h1` da nova tela (`tabIndex=-1`). O foco só se move depois de ações do usuário e no desfecho, nunca a cada evento do SSE.
- **Perda de conexão:** o Alert usa `role="status"` (polite). "Tentar agora" é alcançável por Tab.
- **Erros:** o Alert destructive usa `role="alert"` (já é o padrão do `ui/alert`).
- **Arrastar e soltar:**
  - A raiz do Dropzone é focável e abre o seletor com Enter ou Espaço.
  - O botão "Escolher arquivo" é a alternativa explícita.
  - O `aria-label` passa a ser "Escolher um arquivo para converter".
- **Alvos de toque:** pelo menos 44px no mobile. O "Trocar" (ghost `sm`, 32px) e o "Entrar" do cabeçalho ganham área de toque estendida com pseudo-elemento. FormatOption e botões `lg` já passam disso.
- **Contraste:**
  - Amarelo `#FFD100` com `--color-signal-foreground` `#111110`: ~13:1 ✅. Não há texto amarelo sobre fundo claro.
  - Texto muted `#6B6B67`: 5,3:1 sobre o card e 4,9:1 sobre o fundo ✅.
  - **Readout `stale` corrigido** (D-12). No canvas, o número em `--color-ring` (`#9E9E98`) ficava em 2,7:1 e reprovava. No código ele passa a `--color-muted-foreground` (`#6B6B67`, 5,3:1). A unidade fica em `--color-ring`; ela é decorativa e o número já carrega o valor. A correção vale também para a compressão (`05`).
- **Mídia:**
  - `<img alt="Prévia de {outputFilename}">`.
  - `<video>` com `controls` e o botão "Reproduzir prévia".
  - O badge do par fica no texto, não só na imagem.
- **Reduced motion:** global (seção 5).

## 10. SEO e analytics

**`/converter`:**
- `metadata` com título "Converter vídeo e imagem", descrição (sem "Grátis · rápido · sem marca d'água") e `alternates.canonical`.
- JSON-LD `WebApplication`, no modelo de `app/page.tsx`.
- Entra no `app/sitemap.ts` na fase 8b.
- Reusa o `opengraph-image` da raiz.

**`/converter/[par]`:**
- Lista **curada** (~12 pares): os 8 "Mais usadas" do C01 (MOV→MP4, MP4→GIF, MP4→MP3, HEIC→JPG, PNG→WEBP, WEBM→MP4, GIF→MP4, JPG→PNG), mais AVI→MP4, MKV→MP4, WEBP→JPG e AVIF→JPG. Não são todos os ~60 pares, para evitar conteúdo raso (P-17).
- Cada página tem título "MOV para MP4", texto único e 3 perguntas frequentes curtas, com o mesmo Conversor embaixo.
- `generateStaticParams` com `dynamicParams = false`. Slug `{de}-para-{para}` em minúsculas.
- Não há frame para isso. A copy é proposta e passa por revisão.

**Páginas existentes:**
- `/help`: o Converter passa de `soon` para `available`, com link.
- `/formats`: troca "converter em breve" por um link para `/converter`.
- O `robots.ts` não muda; `/converter` é indexável a partir da fase 8b.

**Analytics:** não há biblioteca instalada (P-13). Eventos de funil propostos, **sem nome de arquivo**:
- `converter_file_selected { kind, sourceFormat, sizeBucket, via: drop|picker, entry: converter|pair_page }`
- `converter_rejected { reason: multiple|too_large|unsupported|unreadable }`
- `converter_target_selected { source, target, wasDefault }`
- `converter_started`, `converter_upload_done { ms }`
- `converter_connection_lost { phase }`, `converter_connection_restored { downtimeS, via: auto|manual }`
- `converter_completed { source, target, ratio, ms }`, `converter_failed { reason }`
- `converter_downloaded`, `converter_handoff_compress`

## 11. Testes

**Infra** (fase 0): Vitest, Testing Library e jsdom (scripts `test` e `test:watch`); Playwright na fase 4 (`test:e2e`). Os dois entram no `turbo.json` e no CI.

**Unitários:**
- **`lib/convert/formats`:**
  - `targetsFor` e `groupTargets`: famílias e ordem.
  - `pairSlug`/`parsePairSlug`, com slug inválido devolvendo null.
  - `defaultTarget`: com `[par]` válido, com `[par]` inválido e com MP4 de origem.
  - Copy cobrindo todo `MediaFormat`.
- **`lib/media`:**
  - Extensão para formato, incluindo `jpeg`/`heif` e caixa alta.
  - HEIC com MIME vazio recebe o `contentType` derivado.
  - MIME contraditório e bytes mágicos de outra família são recusados.
  - Áudio é recusado.
  - Mais de 500 MB vira `too_large`.
- **`lib/convert/estimate`:** os números do C02 dentro da margem combinada, e "—" sem sondagem.
- **Máquina** (`createJobMachine(...).provide({ actors })` com atores falsos):
  - Caminho feliz.
  - `progress: null` vira indeterminado.
  - `STREAM_ERROR` → `reconnecting` → `STATUS` → `streaming`.
  - O evento `online` dispara `RECONNECT`.
  - Offline não desiste; online desiste em 15 s.
  - O conversor não aceita `CANCEL`; a compressão aceita só em `uploading`.
  - `FAILED`/`EXPIRED` levam a `error`, e `RETRY` funciona.
  - A compressão continua passando nos mesmos testes.

**Componentes:**
- `FormatOption`/`FormatGrid`: default e selecionado, setas entre famílias, tag "Ideal", anel de foco.
- `Dropzone`: 1 arquivo vs 3, Enter abre o seletor, estado `invalid`.
- `Readout`: `live` vs `stale` (classes e região `aria-live`).
- `Progress`: `null` gera a barra indeterminada.

**E2E** (Playwright, com a API simulada por `page.route` e um SSE de mentira em `text/event-stream` controlado pelo teste; um job opcional roda contra o backend local via Docker):
1. Imagem, caminho feliz: HEIC → JPG, do C01 ao download (confere a URL pedida).
2. Vídeo, caminho feliz: MOV → MP4, % subindo, C06, "Converter outro".
3. C03: `drop` com um `DataTransfer` de 3 arquivos.
4. Grande demais e tipo não suportado.
5. Conexão:
   - Durante o C04, o stub do SSE dá erro e o teste chama `context.setOffline(true)`. Espera "Sem conexão" e o número esmaecido.
   - Depois `setOffline(false)` e o stub volta. Espera o C04 vivo sem clicar.
   - Outro caminho clica em "Tentar agora".
6. Falhou, com "Tentar de novo".

**Visual:**
- Capturas do Playwright em 1440×902 e 390×844 para cada estado, revisadas lado a lado com `get_frame_screenshot` dos frames C01–C06.
- É um checklist manual (conteúdo e fontes variam), sem diff de pixels.
- Depois da aprovação, `toHaveScreenshot` serve de regressão.

## 12. Fases e entregáveis

**Esforço:** P = até 1 dia, M = 2–3 dias, G = 4–5 dias. Cada PR sai de `origin/develop` e entrega **desktop e mobile** da sua parte. A fase 7 é QA transversal e larguras intermediárias, não "fazer o mobile".

| # | Branch / PR | Objetivo | Arquivos principais | Pronto quando | Depende de | Esforço |
|---|---|---|---|---|---|---|
| 0 | `chore/converter-foundation` | Base: rewrites, tipos, API client, Vitest | `next.config.ts`, `lib/types.ts`, `lib/api.ts` (`requestConversion`, `confirmConversionUpload`, `streamConversion`, `requestConversionDownload`, mais o `contentType` no `uploadToS3`), `lib/api.server.ts` (`getConversionFormats`, `listHistory`), `package.json`, `vitest.config.ts`, `docs/plano-conversor.md` | `npm run build`, `lint` e `test` passam. Tokens conferidos, sem mudança (seção 4) | — | P |
| 1 | `refactor/shared-tool-pieces` | Peças genéricas e máquina de job compartilhada | `components/tool/*` (movidos), `components/tool/screen-swap.tsx`, `lib/jobs/machine.ts`, `components/compress/**` (imports), testes da máquina | A compressão funciona igual (checklist manual em 390 e 1440 mais os testes da máquina) e nenhum texto mudou | 0 | M |
| 1b | `feat/converter-components` | Componentes novos | `components/convert/format-pair.tsx`, `format-option.tsx`, `supported-formats.tsx`, `lib/convert/formats.ts`, `format-copy.ts` | Testes de componente passam e o visual confere com `FormatPair`/`FormatOption` do canvas | 1 | P |
| 2 | `feat/converter-start` | C01, Dropzone, detecção e recusas básicas | `app/converter/page.tsx` (noindex), `components/convert/converter.tsx`, `lib/media.ts`, `rejection.ts` generalizado | Soltar um arquivo detecta o tipo; grande demais e tipo não suportado aparecem no C01; os atalhos "Mais usadas" ficam inertes ou apontam para `/converter` até a fase 8b | 1b | M |
| 3 | `feat/converter-choose-format` | C02, matriz, estimativa e "Trocar" | `components/convert/choose-format.tsx`, `lib/convert/estimate.ts` | Só aparecem formatos válidos; a pré-seleção e o "Ideal" funcionam; estimativas com "≈"; teclado ok; advanced **oculto** | 2 | M |
| 4 | `feat/converter-progress` | C04 (Enviando e Convertendo) e C04.1, mais a reconexão compartilhada e o contraste do `stale` | `components/convert/converting-screen.tsx`, `lib/jobs/machine.ts` (regra online/offline, evento `online`), `components/tool/readout.tsx` (D-12), Playwright | Upload com % real, SSE com % e indeterminado, **sem botão Cancelar**, e2e de queda e volta ok; a compressão ganha a mesma reconexão e o mesmo contraste | 3 | **G** |
| 5 | `feat/converter-result` | C05/C06, download, prévias, "Converter outro", "Comprimir este vídeo" (desktop e mobile), nota de 24h e lançamento interno | `components/convert/result-screen.tsx`, `result-preview.tsx`, `lib/handoff.ts` (se P-8 ficar no fallback), `nav-items.ts` (item Converter), `app/help`, `app/formats` | e2e feliz de imagem e de vídeo; "Baixar X" funciona; prévia de imagem 4:3; "Disponível por 24h" visível; variante de áudio; nav visível | 4 (e P-8 para o comportamento do "Comprimir este vídeo") | M |
| 6 | `feat/converter-errors` | C03 e estados de erro (Falhou, Expirou, Acompanhamento perdido, ilegível, mapa de `error`) | `components/convert/error-screen.tsx`, `multiple-files.tsx`, `lib/convert/errors.ts` | Todas as linhas da seção 7 têm copy e teste | 5 | P |
| 7 | `fix/converter-responsive-qa` | QA em 360/390/768/1024/1280/1440, container queries, ordem dos blocos no mobile e a11y (`aria-live`, foco, alvos de toque, contraste do `stale`) | telas do `components/convert/*` | Capturas aprovadas contra os frames e auditoria de a11y sem pendências críticas | 6 | M |
| 8a | `feat/history-conversions` | Histórico misto: `GET /history`, abas Todos/Compressões/Conversões, `FileRow`/`FileCard` com `tool` e `media`, ações de conversão (baixar e excluir via `/converter`), botão "Novo arquivo" | `app/history/*`, `components/history/*`, `lib/api.server.ts` | Lista paginada mista conforme `k0AdW3hwCA`; excluir conversão dá 409 tratado; "Expirado" ok | 0 e 1 (pode correr em paralelo a 2–7) | **G** |
| 8b | `feat/converter-seo` | Páginas `/converter/[par]`, sitemap, tirar o noindex, analytics (se decidido) | `app/converter/[par]/page.tsx`, `app/sitemap.ts`, `app/converter/page.tsx` | Os ~12 pares são gerados estaticamente e as metas, o canonical e o JSON-LD validados | 5 (e o deploy do backend) | M |

- **Caminho crítico:** 0 → 1 → 1b → 2 → 3 → **4** → 5 → 6 → 7 → 8b. A fase 4 é a mais arriscada (máquina, SSE, rede). O 8a corre em paralelo depois da fase 1.
- **Lançamento público:** exige a fase 8b **e** o backend do conversor e do histórico em produção. O `main` do backend ainda não tem esses módulos.

## 13. Riscos e perguntas em aberto

### Divergências decididas (10/12)

| # | Divergência | Decisão | Onde no plano |
|---|---|---|---|
| D-1 | O C02 mostra "8 formatos compatíveis" para um MOV, **incluindo MOV**; o backend exclui o próprio formato | **Tirar o próprio formato** do front: MOV mostra 7 | 6.2 |
| D-2 | O C04 e o C04.1 têm "Cancelar" durante a conversão; o backend não cancela | **Sem botão Cancelar** no Conversor | 6.5, 8 |
| D-3 | O C01 diz "…ou um áudio" e o Dropzone lista "áudio"; o backend não aceita áudio como origem | **Remover a parte que fala de enviar áudio.** Áudio continua só como saída (coluna "tirado de vídeos", MP3/M4A/WAV) | 3, 6.1, 8 |
| D-4 | O C02 mostra um MOV de 812,4 MB para um visitante | **500 MB para todos.** Sem "Entrar na conta" no erro de tamanho | 6.1, 7 |
| D-5 | O MKV diz "Guarda faixas e legendas" e o worker descarta legendas | **Remover "e legendas"**: "Guarda faixas." | 6.2 |
| D-6 | Os frames C04.1 animam todos os blocos; o guia diz "só o que mudou" | **Ok**: anima só o Alert e a mudança de tom | 5 |
| D-7 | Prévia de imagem 16:9 no desktop e 4:3 no mobile | **Ok**: 4:3 nos dois | 6.6, 8 |
| D-8 | "Comprimir este vídeo" falta no C05 vídeo mobile | **Adicionar no mobile** | 6.5, 8 |
| D-9 | O guia permite amarelo na "Diferença"; o canvas não usa | **Segue o canvas**: "Diferença" neutra | 4 |
| D-10 | O C05 promete "data e local mantidos" e o worker não garante | **Remover** | 6.6 |
| D-11 | "Ideal" só no C02 mobile | **Colocar no desktop** também | 6.2, 8 |
| D-12 | Readout `stale` com contraste de 2,7:1 | **Corrigir o contraste**: número em `--color-muted-foreground` | 3, 9 |
| D-13 | Frames mobile sem rodapé e com padding de 20px | **Deixa o rodapé** (e o `px-4` do app) | 8 |
| D-14 | Frames da compressão com copy proibida | **Remover** a copy proibida (checklist do canvas abaixo; o código já está limpo) | checklist |
| D-15 | C05 e C06 sem "Disponível por 24h" | **Avisar**: nota muted no Pronto | 6.6 |

### Checklist de correções no canvas (para quem cuida dele)

O canvas não foi alterado, a pedido. Para ele voltar a ser a fonte de verdade, precisa receber estas mudanças:

1. **C02 desktop e mobile** (`oITSI2HWQ1`, `AAgKDTjdqx`):
   - Tirar o FormatOption MOV e trocar para "7 formatos compatíveis" (D-1).
   - Trocar o exemplo de 812,4 MB por um arquivo de até 500 MB e ajustar as estimativas (D-4).
   - Escrever "Guarda faixas." no MKV (D-5).
   - Ligar `recommended` no MP4 do desktop (D-11).
   - Tirar "Opções avançadas" enquanto P-2 estiver aberto.
2. **C04 e C04.1 desktop e mobile** (`lDBbBqjsL0`, `iZPXx7KZBz`, `YMcU-Je4W3`, `9IQH1TU1BI`): tirar o botão "Cancelar" (D-2).
3. **C01 e C03 desktop e mobile** (`uIA9v6LOVi`, `qCZX9Wnrp6`, `xk6lgHPTa7`, `52-CCwVuD4`): tirar o áudio como origem no texto, no eyebrow e no Dropzone (D-3).
4. **C05 imagem desktop** (`_18H2pBFSK`): prévia em 4:3 (D-7). Tirar "data e local mantidos" do C05 desktop e do mobile (`yiBULKYbab`) (D-10).
5. **C05 vídeo mobile** (`rh1FjX9eTa`): adicionar "Comprimir este vídeo" (D-8).
6. **C05 e C06, todos:** adicionar a nota "Disponível por 24h" (D-15).
7. **Componente `Readout`** (`c7wicjikcm`): no `stale`, número em `--color-muted-foreground` (D-12).
8. **Frames da compressão** `02` (`3gsKPxziAD`), `05` (`X-Hbdwo8tI`) e `08` (`W7yCf8wg2l`), com seus equivalentes mobile: tirar "GRÁTIS · RÁPIDO · SEM MARCA D'ÁGUA", "Espremendo" e "espremer" (D-14).

### Perguntas de produto ainda abertas

| # | Pergunta | Recomendação |
|---|---|---|
| P-2 | Opções avançadas (resolução, qualidade, áudio) entram no v1? | **Não.** Esconder o botão e definir com o backend o contrato da seção 6.4 |
| P-6 | Metadados no Pronto (dimensões, codecs) | Derivar dimensões e duração no cliente e usar um mapa de codecs por destino. **Pedir ao backend** `width`, `height`, `durationSeconds`, `videoCodec` e `audioCodec` |
| P-8 | "Comprimir este vídeo" comprime o quê? | A **saída** da conversão, por um endpoint no backend (`/compressor/from-conversion`). Até ele existir, o fallback repassa o arquivo original (6.5) |
| P-13 | Ferramenta de analytics | Vercel Web Analytics com eventos custom (o deploy já é na Vercel). Alternativa: PostHog, que o Doop já integra |
| P-14 | Copy dos destinos de imagem e um frame "C02 imagem" | Aprovar a proposta da seção 6.2 e pedir o frame ao design |
| P-15 | Pronto de **áudio** (MP3, M4A, WAV) e recuperar o estado depois de recarregar | Áudio: variante do C06 com `<audio>`, pedindo um frame. Recarregar: fora do v1; quem tem conta vê no Histórico |
| P-16 | Estimativa no cliente ou no backend? | Começar no cliente (heurística calibrada). Se o erro passar de ~30%, pedir ao backend |
| P-17 | SEO: todos os pares ou lista curada? | **Curada** (~12) com texto único |
| P-18 | "Pronto · em N s" mede o quê? | De `createdAt` a `completedAt` (inclui o envio). É o tempo que o usuário sentiu |

### Riscos

1. **O backend não está em produção.** O conversor e o histórico estão só no `develop` do backend. O frontend pode ser desenvolvido contra a API local e a de staging, mas **não pode ir para `main`** antes do release do backend.
2. **A refatoração da máquina (fase 1) mexe na compressão**, que já está no ar, e hoje não há testes. Mitigação: os testes da máquina entram no mesmo PR, mais um checklist manual de 390 e 1440. O PR é só refatoração, sem mudança de comportamento.
3. **A sidebar** (`IHSy7tz_qC`) não foi decidida. Se for adotada, muda a navegação e possivelmente o `ToolLayout`. Mitigação: a navegação fica só em `nav-items.ts`, o layout só em `ToolLayout`/`AppMain`, e o Conversor não cria um layout próprio.
4. **Outras sessões e branches.** O `develop` local está atrás do `origin/develop`, e há mudanças soltas na árvore (`docs/plano-movimento.md` sem versão, `docs/tasks/*` apagados). Sempre comece de `origin/develop` e não inclua essas mudanças nos PRs do conversor. Um PR que mexa em `components/compress/*` ou `app/history/*` em paralelo conflita com as fases 1 e 8a, então combine a ordem.
5. **Estados sem frame:** grande demais, tipo não suportado, Falhou, Acompanhamento perdido, Enviando do conversor, Pronto de áudio e as páginas `[par]`. Todos seguem modelos da compressão, com copy proposta aqui. Peça frames ao design antes da fase 6 se quiser fidelidade.
6. **Larguras intermediárias não desenhadas:** cobertas por container queries e QA na fase 7.
7. **Vídeo mudo com destino de áudio** só falha no worker. A UX depende do mapa de erros (seção 7). Sondar a faixa de áudio no cliente não é confiável.
8. **Prévia pela URL de download:** cada entrada no Pronto pede uma URL assinada e baixa a saída (um vídeo pode ter centenas de MB). Use `preload="metadata"` no vídeo e só carregue o arquivo inteiro no play.
9. **Matriz da API:** se o `GET /converter/formats` estiver fora do ar quando o cache de 1 dia expirar, a página `/converter` falha. É aceitável, porque a matriz não deve divergir do backend. (A rota é dinâmica, então isso acontece em runtime, não no build.)

---

### Resumo (10 linhas)

1. **Fases:** 0 base → 1 refatoração compartilhada → 1b componentes → 2 C01 → 3 C02 → **4 C04/C04.1 (G, caminho crítico)** → 5 C05/C06 → 6 erros → 7 QA responsivo e a11y → 8b SEO. O 8a (Histórico misto) corre em paralelo depois da fase 1.
2. **Base:** branches novas a partir de `origin/develop`. Redesign, movimento e marca já estão no `develop`, sem conflito.
3. **Backend:** o contrato do conversor e o `GET /history` já existem, mas só no `develop` do backend. **O deploy em produção bloqueia o lançamento.**
4. **O front não guarda matriz própria:** usa o `GET /converter/formats`.
5. **As divergências D-1 a D-15 estão decididas:** sem o próprio formato, sem Cancelar, sem áudio como origem, 500 MB para todos, "Ideal" e "Comprimir este vídeo" nas duas telas, prévia 4:3, aviso de 24h e contraste corrigido.
6. **Ainda para decidir:** o que o "Comprimir este vídeo" comprime (P-8; até lá, fallback com o arquivo original), opções avançadas (P-2: recomendo esconder) e os campos de metadados no backend (P-6).
7. **Canvas:** continua só leitura. O checklist da seção 13 lista as 8 correções que ele precisa.
8. **Ainda com o design:** frames para os estados sem tela (Falhou, Pronto de áudio, C02 imagem, páginas `[par]`).
9. **Analytics:** escolher a ferramenta (P-13). Os eventos de funil já estão definidos.
10. **Nenhum token novo:** o movimento reaproveita os utilitários do PR #38.
