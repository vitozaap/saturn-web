# Máquina de job

Máquina de estado XState v5 que conduz o fluxo de toda ferramenta que envia um arquivo e
espera um job do worker: criar → upload → confirmar → processar → baixar. Hoje são a
compressão (`components/compress/upload/uploader/machine/index.ts`) e o conversor.

`createJobMachine(config)` monta a máquina. Cada ferramenta entra só com o que é dela:

| Campo do `config` | O que é | Compressão |
|---|---|---|
| `api` | `create`, `confirm`, `stream`, `parseEvent`, `download` | `/compressor/*`; `parseEvent` lê a chave `compression` do envelope |
| `messages` | copy de `streamLost`, `failed`, `expired`, `downloadFailed` | as mensagens de sempre |
| `initialParams` | `params` de uma rodada em branco | `{ preset: "MID" }` |
| `cancelableUpload` | se `CANCEL` existe em `uploading` | `true` (o conversor usa `false`) |

Estados, SSE, reconexão e retry são iguais para todas. Uma ferramenta nova não escreve
estado: escreve um `config`.

Este README é em português (exceção documentada no `CLAUDE.md`: READMEs de módulo podem
ser em português). O código continua em inglês. Strings voltadas ao usuário dentro da
máquina ficam em português.

## Por que uma máquina

O fluxo não é uma sequência linear de fetches. Ele tem regras que um booleano `isLoading`
não expressa:

- **Cancelar só existe durante o upload para o S3.** `CANCEL` é uma transição que só
  existe em `uploading`, então um cancelamento ilegal é impossível em vez de ser um bug a
  se proteger.
- **Duas barras de progresso diferentes.** `uploading` tem a porcentagem real do XHR;
  `processing` tem a porcentagem real do worker (campo `progress` do SSE) e cai para a barra
  indeterminada enquanto ela não existe (`QUEUED`, ou `PROCESSING` antes do primeiro número).
- **O retry recomeça do zero**, reaproveitando o arquivo já em contexto.
- **Todo recurso assíncrono está atrelado a um estado.** Sair de um estado para o ator
  invocado nele, o que aborta o XHR e fecha o `EventSource` sem limpeza manual.

## Organização dos arquivos

| Arquivo | Contém |
|---|---|
| `machine.ts` | `createJobMachine`: tipos, atores, ações, guardas e estados |
| `machine.test.ts` | testes da máquina genérica e da instância da compressão |
| `components/compress/upload/uploader/machine/index.ts` | `uploaderMachine`, a instância da compressão |
| `lib/convert/machine.ts` | `converterMachine`, a instância do conversor (sem `CANCEL`) |

Tudo mora num arquivo só porque os tipos são genéricos (`TJob`, `TParams`): ações e
estados precisam ser criados dentro da fábrica para enxergar os tipos da ferramenta.
Isso também elimina o ciclo `setup.ts` ⇄ `states.ts` que a versão antiga precisava evitar.

---

## Contexto

| Campo | Tipo | Escrito por |
|---|---|---|
| `file` | `File \| null` | evento `SUBMIT` |
| `params` | `TParams` | evento `SUBMIT` (preset da compressão, destino do conversor) |
| `jobId` | `string \| null` | `onDone` de `createJob` |
| `uploadUrl` | `string \| null` | `onDone` de `createJob` |
| `contentType` | `string \| null` | `onDone` de `createJob` — o MIME com que a URL foi assinada; o `PUT` usa o mesmo |
| `uploadedPercent` | `number` | evento `UPLOAD_PROGRESS` |
| `streamStatus` | `JobStatus \| null` | evento `STATUS` (último status do SSE: `QUEUED`, `PROCESSING`…) |
| `progress` | `number \| null` | evento `STATUS` (campo `progress`: inteiro 0–100 ou `null`) |
| `job` | `TJob \| null` | evento `STATUS` final (`COMPLETED`), o único que traz a linha inteira |
| `error` | `string \| null` | todo caminho de erro — em português, pronto para a UI |
| `failedStep` | `"upload" \| "processing" \| null` | todo caminho de erro — qual etapa a tela de falha marca |
| `failure` | `"upload" \| "failed" \| "expired" \| "stream" \| null` | todo caminho de erro — o motivo; no `failed`, `job` guarda a linha com o `error` do worker |

> `file` precisa ser `File | null`. A máquina começa em `idle`, sem arquivo. Tipar como
> não-nulo faz do contexto inicial uma mentira.

**Não existe `downloadUrl` no contexto**, de propósito. A URL presigned de download vai
direto do `event.output` para o `emit`, porque nada na tela a lê e ela expira em 3000s —
guardada, viraria link morto silencioso numa aba deixada aberta. A regra geral: guarde no
contexto o que alguma tela lê.

## Eventos

**Da UI** (`send`): `SUBMIT` (`{ file, params }`), `CANCEL`, `RETRY`, `RESET`, `DOWNLOAD`,
`RECONNECT` ("Tentar agora" na tela sem conexão), `RESUME` ("Tentar agora" depois de perder o
acompanhamento).

**Dos atores filhos** (`sendBack`): `UPLOAD_PROGRESS` (`{ percent }`), `UPLOAD_DONE`,
`UPLOAD_ERROR` (`{ message }`), `STATUS` (`{ status, progress, job }`, o evento do SSE com a
linha normalizada para `job` pelo `api.parseEvent`), `STREAM_ERROR`.

A máquina não distingue as origens — mesma caixa de entrada, mesma tabela de transições.
Por isso compartilham uma union.

**Por que só os atores de callback têm evento de erro:** `fromPromise` gera `onError`
sozinho (um `xstate.error.actor.*`, que não está — nem deve estar — na union). `fromCallback`
não tem `onError`, então o erro precisa ser um evento declarado e enviado por `sendBack`.
Daí existirem `UPLOAD_ERROR` e `STREAM_ERROR`, e não existirem `CREATE_ERROR` ou
`DOWNLOAD_ERROR`.

E `UPLOAD_ERROR` carrega `message` porque `uploadToS3` rejeita com mensagem já pronta para
a UI; `STREAM_ERROR` não carrega nada porque o `onerror` do `EventSource` entrega um
`Event` opaco, sem nada aproveitável.

## Emitidos

| Evento | Quem consome |
|---|---|
| `notify` (`{ message }`) | componente chama o `sonner` |
| `download` (`{ url }`) | componente faz `window.location.href = url` |

Efeitos de DOM saem por `emit` em vez de virarem ações, para a máquina continuar rodando
em Node e testável sem browser.

---

## Estados

```
idle
 └─ SUBMIT ─→ creating                     [guarda file + params]

creating                                   [invoke createJob]
 ├─ entry: clearRun
 ├─ onDone  ─→ uploading                   [guarda jobId + uploadUrl + contentType]
 └─ onError ─→ error

uploading                                  [invoke uploadFile]
 ├─ entry: resetProgress
 ├─ UPLOAD_PROGRESS   (sem target)
 ├─ UPLOAD_DONE  ─→ confirming
 ├─ UPLOAD_ERROR ─→ error
 └─ CANCEL       ─→ idle                   ← só com cancelableUpload; único estado onde existe

confirming                                 [invoke confirmUpload]
 ├─ onDone  ─→ processing
 └─ onError ─→ error

processing                                 [invoke streamJob]
 ├─ initial: streaming
 │   streaming     ─ STREAM_ERROR ─→ reconnecting
 │   reconnecting  ─ STREAM_ERROR (interno)
 │                 ├─ RECONNECT ─→ processing (reenter: novo EventSource)
 │                 ├─ online (watchOnline) ─→ RECONNECT
│                 └─ after reconnectWindow (15s), se online ─→ #job.error
 ├─ STATUS(COMPLETED)        ─→ completed      [storeResult]
 ├─ STATUS(FAILED|EXPIRED)   ─→ error          [storeStatusError]
 └─ STATUS(outros)           ─→ .streaming     [storeStreamProgress] (interno ao pai)

downloading                                [invoke download]
 ├─ onDone  ─→ completed                   [emit download]
 └─ onError ─→ completed                   [emit notify]

completed
 ├─ DOWNLOAD ─→ downloading
 └─ RESET    ─→ idle

error
 ├─ RETRY  ─→ creating                     (reaproveita file + params)
 ├─ RESUME ─→ processing                   (só com failure "stream": segue o mesmo job, sem reenviar)
 └─ RESET  ─→ idle
```

**Por que `uploading` e `processing` não usam `onDone`/`onError`:** ambos invocam atores
de callback, e a [documentação](https://stately.ai/docs/callback-actors) é explícita:

> "Callback actors currently do not produce output – they are active indefinitely until
> they are stopped or an error occurs."

Sem output, não há `onDone`. Um `onDone` ali compila e nunca dispara.

**Por que o SSE é invocado no pai `processing`:** transitar entre filhos não reinicia os
atores do pai. É o que permite `streaming ⇄ reconnecting` sem derrubar a conexão.

**Por que `creating` / `uploading` / `confirming` são três estados:** a API modela os três
como uma única linha `PENDING_UPLOAD`, mas são três telas distintas. Os estados espelham a
UI, não o enum do banco.

**Por que não existem filhos `queued`/`processing`:** os dois renderizam a mesma tela; só
mudam o badge ("Na fila" / "Comprimindo") e o número. Isso vem do contexto (`streamStatus`,
`progress`), não de estados. O lugar de filho foi dado à saúde da conexão, que muda
o que o usuário vê.

O contrato do stream (`backend/src/modules/compressor/compression.stream.ts` e
`converter/conversion.stream.ts`): cada evento é `{ status, progress, compression }` (ou
`conversion`). O primeiro é o estado atual, então **chega `QUEUED`**
quando o worker ainda não pegou o job. O worker manda `progress: 0` logo depois de pegar o
job (é isso que vira o status para `PROCESSING`) e sobe até no máximo 99; `100` não existe,
"pronto" é o `COMPLETED`. `progress` é `null` em qualquer outro status — e numa conversão de
imagem ele é `null` até o fim, porque o worker só reporta % quando conhece a duração. A linha
só vem no evento final; `error` nela é a mensagem crua do worker (ffmpeg/S3), por isso a UI
usa as `messages` da ferramenta em `storeStatusError`.

**Por que `RETRY` sempre volta para `creating`:** a API expira linhas `PENDING_UPLOAD` ou
`FAILED` depois de 5 minutos (`cleanup.service.ts`, cron a cada minuto). O card de erro
fica na tela enquanto o usuário decide, então retomar do passo exato apontaria para uma
linha possivelmente morta. Criar uma compressão nova é o único caminho que não depende do
relógio. Custo aceito: falha em `processing` re-envia o arquivo inteiro.

---

## Atores

Os atores são criados dentro da fábrica, a partir do `config.api`. Nenhum `fetch` cru mora
na máquina.

| Ator | Tipo | Envolve |
|---|---|---|
| `createJob` | `fromPromise` | `api.create` (devolve `jobId`, `uploadUrl`, `contentType`) |
| `uploadFile` | `fromCallback` | `uploadToS3` de `lib/api.ts`, com o `contentType` assinado |
| `confirmUpload` | `fromPromise` | `api.confirm` |
| `streamJob` | `fromCallback` | `api.stream` + `api.parseEvent` |
| `download` | `fromPromise` | `api.download` |
| `watchOnline` | `fromCallback` | evento `online` da `window` → `RECONNECT` (invocado em `reconnecting`) |

Regra de escolha: **reporta mais de uma vez?** Sim → `fromCallback`, que fala por
`sendBack`. Não → `fromPromise`, que fala por `return` / `throw`.

### Como `CANCEL` chega no `AbortController`

O ator nunca vê `CANCEL`. A ligação é indireta, pelo ciclo de vida do estado, nesta ordem:

1. A UI envia `CANCEL`.
2. `uploading` tem uma transição `CANCEL` com `target: "idle"` (só com `cancelableUpload`).
3. A máquina **sai** de `uploading`.
4. Sair do estado para o ator invocado; o XState chama a função de limpeza que ele retornou.
5. A limpeza é `() => controller.abort()`, e o XHR morre.
6. O `.catch` dispara, vê `signal.aborted === true` e retorna sem enviar `UPLOAD_ERROR`.

O ator segura o `AbortController` (o botão); `uploadToS3` recebe só `controller.signal`
(o fio). O `return` de um `fromCallback` é a **função de limpeza**, não o resultado —
retornar a promise é erro de tipo e deixa o upload sem como ser cancelado.

`fromCallback` também expõe `receive`, que manda eventos *para dentro* do ator. Não use
para cancelamento: você teria que manter o estado vivo e gerenciar o aborto na mão,
perdendo a garantia que a limpeza dá de graça.

### `streamJob`: parse, limpeza e guarda

Três armadilhas, todas necessárias:

**`event.data` é sempre string.** Pela especificação do SSE, `data` chega como texto. O
handler é `MessageEvent<string>` e passa o texto para `api.parseEvent`, que faz o
`JSON.parse` e normaliza a linha para `job`. Anotar como objeto mente para o TypeScript: compila, mas em runtime
`status` é `undefined` e nenhuma transição dispara.

**Sem função de limpeza, o `EventSource` vaza.** Ele **não** fecha quando o stream termina
— pelo [spec](https://html.spec.whatwg.org/multipage/server-sent-events.html), o servidor
fechar faz o navegador *reconectar* depois de alguns segundos. Só `.close()` ou uma falha
fatal (status ≠ 200, ou `Content-Type` ≠ `text/event-stream`) o encerram. Sem a limpeza,
um job terminado reabre a conexão a cada ~3s pra sempre.

**A flag `done` cala o erro esperado.** A API completa o observable em status terminal
(`takeWhile` + `isTerminal`, que é exatamente `COMPLETED || FAILED`), e o navegador não
distingue esse fechamento normal de queda de rede. Sem a guarda, todo sucesso vem seguido
de um `STREAM_ERROR` espúrio.

`done` e `close()` fazem trabalhos diferentes: `close()` para a reconexão e vem de *sair do
estado*; `done` só evita o evento falso. Os dois são necessários.

A API emite eventos **sem nome** (`{ data }`, sem campo `type`), então `onmessage` está
correto — eventos nomeados exigiriam `addEventListener(nome, ...)`.

---

## Ações

Ações e guardas são nomeadas no `setup` e referenciadas por string nos estados.

| Ação | Onde | Faz |
|---|---|---|
| `resetAll` | `entry` de `idle` | volta o contexto ao inicial |
| `clearRun` | `entry` de `creating` | limpa tudo menos `file` e `params` |
| `resetProgress` | `entry` de `uploading` | zera `uploadedPercent` |
| `storeStreamProgress` | `STATUS(QUEUED\|PROCESSING)` | atribui `streamStatus` e `progress` |
| `storeResult` | `STATUS(COMPLETED)` | atribui `job` (a linha do evento final) |
| `storeStatusError` | `STATUS(FAILED\|EXPIRED)` | `messages.failed` ou `messages.expired` + `failedStep` |
| `storeStreamError` | desistência do `reconnecting` | `messages.streamLost` + `failedStep` |

`initialContext` (dentro da fábrica) é a fonte única do contexto em branco: serve ao
`createMachine` e ao `resetAll`. `retryContext` deriva dela preservando só os inputs — assim,
campo novo adicionado ao contexto passa a ser limpo no retry sem ninguém lembrar de voltar
aqui. É por isso que ela retorna o contexto cheio e não `Partial`: com `Partial`, o
compilador nunca avisaria sobre um campo esquecido.

`onDone`/`onError` usam o `assign` importado, inline: só assim `event.output` e `event.error`
ficam tipados (o `xstate.done.actor.*` não faz parte da union de eventos declarada).

### Ordem de execução

Numa transição: `exit` da origem → ações da transição → `entry` do destino. E o `entry` do
estado inicial roda na inicialização.

Isso é o que faz o `clearRun` funcionar: no `SUBMIT`, a ação da transição grava `file` e
`params`, e só depois o `entry` de `creating` limpa o resto preservando os dois.

### Transições sem target

`UPLOAD_PROGRESS` e o `STREAM_ERROR` de `reconnecting` não têm `target`. O motivo é
declarar intenção — e, no caso do `reconnecting`, evitar um bug real.

Na v5, transição com target para o próprio estado **não** o reentra por padrão. A
[documentação](https://stately.ai/docs/transitions) diz:

> "By default, when a state machine transitions from some state to the same state or from
> a parent state to a descendent (child, grandchild, etc.) of that parent state, it will
> not re-enter the state"

Em v4 era o contrário (self-transitions eram externas por padrão), então cuidado ao trazer
intuições antigas. É essa mesma regra que faz `target: ".streaming"` preservar o
`EventSource` invocado no pai.

Onde isso morde: o `onerror` do `EventSource` dispara a cada tentativa falha. Se o
`STREAM_ERROR` de `reconnecting` tivesse target, cada erro reiniciaria o `after` e a
máquina **nunca** desistiria.

---

## Reconexão do stream

`processing` tem dois filhos porque o `EventSource` já reconecta sozinho — o que falta não
é reconexão, é **teto e feedback**. Sem isso ele tentaria pra sempre, calado.

- `streaming` → normal.
- `reconnecting` → conexão caiu, o navegador está tentando por baixo, a UI avisa.
- Qualquer `STATUS` devolve para `.streaming` e, ao sair de `reconnecting`, o timer de
  desistência se cancela sozinho (*"Delayed transition timers are canceled when the state
  is exited"*).
- `RECONNECT` ("Tentar agora") reentra `processing` com `reenter: true`: o ator invocado
  para (fecha o `EventSource` velho) e começa de novo. O primeiro evento do stream novo é o
  estado atual, então nada se perde; o timer de 15s também recomeça.
- 15s sem nada (`reconnectWindow`, `RECONNECT_WINDOW_MS`) → `#job.error`, **só se o navegador
  estiver online** (guarda `isOnline`, `navigator.onLine`). Offline, a tela promete "atualiza
  sozinha" e espera indefinidamente; online e ainda falhando por 15s, o problema é do servidor.
  O alvo é absoluto porque, de dentro de um filho, `"error"` procuraria um irmão dentro de
  `processing`.
- `reconnecting` invoca `watchOnline`, que escuta o evento `online` da `window` e manda
  `RECONNECT`: a volta da rede reabre o stream na hora, sem esperar o retry do `EventSource`.
  Se o stream novo falhar, o `STREAM_ERROR` volta a `reconnecting` e abre uma janela nova.

`EXPIRED` precisa de ramo próprio no `STATUS`: a API **não** o considera terminal, então o
stream não fecha sozinho nesse caso — quem sai de `processing` é a máquina.

---

## Download

O botão em `completed` só envia `send({ type: "DOWNLOAD" })`. O trabalho está do outro lado:

A URL presigned é assinada pela API com `ResponseContentDisposition: attachment` e o nome
original do arquivo (RFC 5987, porque nomes em pt-BR costumam ter acento e header HTTP é
ASCII). Sem isso o S3 serve o objeto como `video/mp4` e o navegador **toca o vídeo** em vez
de baixar.

Isso não tem conserto no cliente: o atributo `download` de uma âncora é ignorado em URL
cross-origin, e baixar como blob carregaria o vídeo inteiro na memória.

Com o header no lugar, `window.location.href = url` basta — o navegador reconhece o anexo,
baixa, e não sai da página.

---

## Ligação com o React

Cada ferramenta cria seu contexto com `createActorContext(máquina)` (a compressão:
`uploader-context.tsx`). O ator é criado e iniciado na **montagem**, não no submit. É isso
que torna `idle`, `RESET` e `RETRY` possíveis.

- Renderize por `snapshot.matches("uploading")`. Com os filhos de `processing`,
  `snapshot.value` vira `{ processing: "streaming" }`, mas `matches("processing")`
  continua funcionando; use `matches({ processing: "reconnecting" })` para a cópia
  específica.
- Gate de botões com `snapshot.can({ type: "CANCEL" })`, para a regra viver só na máquina.
- Assine os emitidos com `actor.on("notify", ...)` e `actor.on("download", ...)`.

---

## Testes

`npm test` roda `machine.test.ts`. Os atores são registrados por nome no `setup`, nunca
inline no `invoke`, e é isso que os torna substituíveis:

```ts
const actor = createActor(
    uploaderMachine.provide({
        actors: {
            createJob: fromPromise(async () => ({ jobId: "abc", uploadUrl: "https://s3.test/put", contentType: "video/mp4" })),
            // …
        },
    }),
).start()
```

O teste guarda o `sendBack` dos atores falsos de upload e de stream e faz o papel do XHR e
do SSE na mão. A desistência do `reconnecting` usa `vi.useFakeTimers()` e avança
`RECONNECT_WINDOW_MS`, sem esperar 15 segundos reais.

---

## Riscos em aberto

- **Stream que não volta.** O `reconnecting` desiste em 15s, mas não há fallback de polling. Não assuma que o stream sempre entrega `COMPLETED`.
- **`COMPLETED` sem a linha.** Pelo contrato ele sempre vem, mas se vier `null` a tela
  de resultado mostra o download sem os tamanhos em vez de quebrar.
- **SSE atrás de proxy.** O stream passa pelo rewrite do Next. Ele só chega aos poucos
  porque a API manda `Cache-Control: … no-transform` (NestJS `SseStream`); sem isso a
  compressão gzip do Next segura os eventos até o stream fechar.
- **`CANCEL` apaga o arquivo.** `resetAll` no `entry` de `idle` limpa `file`, então cancelar
  devolve o usuário ao dropzone vazio. Decisão de produto ainda não confirmada contra o
  design.
- **Tamanhos são strings.** `sourceSize`/`outputSize` são BigInt serializados. Converta
  antes de passar para `formatBytes` (`lib/format.ts`).
- **`uploadedPercent` não é arredondado.** `uploadToS3` reporta `(loaded / total) * 100`,
  então chega como `43.7213…`. Arredonde na UI.
- **Sessão.** `ensureSession()` só é chamado no `create` de cada ferramenta. Se a sessão morrer no
  meio do fluxo, o SSE toma 401 e a máquina só vê um `STREAM_ERROR` genérico.
- **Poster mora fora da máquina, de propósito.** O par antes/depois dos cards de resultado
  vem de `usePosterPair` (`components/compress/upload/uploader/usePosterPair.ts`), não do context. Blob URL é recurso que
  precisa de revogação explícita, e `assign` não para filhos nem roda efeito de limpeza:
  guardar a URL no context exigiria uma ação imperativa `revokePoster` ordenada antes de
  `resetAll` e duplicada no `RETRY`. Mesmo motivo pelo qual `downloadUrl` também está fora.
  Não "conserte" isso adicionando um campo no context.
