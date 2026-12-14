# Auditoria de SEO — Proteu (Fase 0)

> Data: 2026-12-13 · Escopo: `frontend/` (Next.js) + produção em `https://proteu.pro`
> Método: leitura do código e requisições reais à produção (`curl` com user-agent do Googlebot). Nenhuma alteração de código nesta etapa.
> Sem dados do Search Console: nada aqui fala de tráfego, impressões ou CTR.

## 1. Resumo executivo

A base técnica já é boa: o HTML de todas as páginas públicas chega renderizado do servidor (title, H1 e conteúdo presentes sem JavaScript), cada página tem title, description e canonical próprios, o sitemap e o robots funcionam, e as páginas privadas estão com `noindex`.

**Correção importante sobre o plano:** ele descreve o Proteu como ferramenta de *conversão e compressão de imagens*. O produto real é:

- **Compressão de vídeo** (MP4, MOV, WEBM, MKV, AVI, até 500 MB): na home `/`.
- **Conversão de vídeo, imagem e áudio** (vídeo ↔ vídeo, vídeo → GIF/MP3, HEIC/JPG/PNG/WEBP/AVIF entre si): em `/converter` e 12 páginas de par (`/converter/mov-para-mp4` etc.).
- **Compressão de imagem não existe** ("chegam em breve", `/formats`). Recortar e redimensionar também não.

Portanto as rotas sugeridas `/comprimir-imagem`, `/comprimir-jpg`, `/comprimir-png`, `/comprimir-webp` e `/reduzir-tamanho-imagem` **não devem ser criadas** (§5.3 do plano: a funcionalidade precisa existir). As de conversão de imagem já existem em parte sob `/converter/<a>-para-<b>`.

Os maiores ganhos prováveis, em ordem:

1. **A home não diz o que faz no snippet.** Title "Proteu - Dê outra forma aos seus vídeos" e H1 "Dê outra forma aos seus vídeos." não contêm "comprimir vídeo"; a description promete recortar e redimensionar, que não existem.
2. **As 12 páginas de par são órfãs**: nenhum link interno aponta para elas; só o sitemap as revela.
3. **`www.proteu.pro` está quebrado em HTTPS** (certificado `*.up.railway.app`).
4. Open Graph/Twitter herdam o título da home em todas as páginas; 404 em inglês; `lastmod` falso no sitemap.

## 2. Arquitetura encontrada

| Item | Situação |
| --- | --- |
| Next.js / React | 16.2.10 / 19.2.4, App Router, React Compiler |
| Hospedagem real | **Railway atrás do Cloudflare** (headers `x-railway-edge`, `server: cloudflare`). CLAUDE.md, `vercel.json` e `.env.example` ainda falam em Vercel. |
| Renderização | Todas as páginas são dinâmicas: `AppShell` lê `cookies()` e a sessão (`components/app-shell/app-shell.tsx`). Resposta `cache-control: private, no-store`, `cf-cache-status: DYNAMIC`. TTFB medido de São Paulo: ~0,3 s (aquecido); a primeira requisição da home levou 4,3 s (frio). |
| Server × Client | Páginas são Server Components; a ferramenta (`Uploader`, `Converter`) é Client Component, mas é pré-renderizada no servidor: H1, lead e textos aparecem no HTML inicial. |
| Metadata | API `metadata`/`generateMetadata`. Raiz em `app/layout.tsx` com `metadataBase`, template `%s · Proteu`, `lang="pt-BR"`, `og:locale pt_BR`. Valores em `lib/site.ts`. |
| Sitemap / robots | `app/sitemap.ts`, `app/robots.ts` (bloqueia tudo se `VERCEL_ENV === "preview"`). |
| Dados estruturados | `WebSite` + `WebApplication` na home; `WebApplication` em `/converter`; `WebApplication` + `FAQPage` nas páginas de par. |
| OG / ícones | `app/opengraph-image.png`, `twitter-image.png`, `icon.svg`, `apple-icon.png`, `manifest.ts`. |
| Imagens | Nenhuma `<img>` nas páginas públicas (só SVG/ícones). |
| Analytics | **Nenhum** (sem GA, Vercel Analytics, Plausible, PostHog etc.). |
| 404 | Página padrão do Next (inglês). Não há `app/not-found.tsx`. |
| Scripts | `dev`, `build`, `start`, `lint`. Sem script de typecheck separado (o `next build` checa tipos). Sem testes (removidos de propósito). |

## 3. Inventário de URLs (produção, 2026-12-13)

Links internos: o menu lateral (presente em todas as páginas do app) aponta para `/`, `/converter`, `/help`, `/formats`, `/history`, `/login`, `/register`. **Nenhuma página aponta para `/converter/<par>`.**

| URL | Tipo | HTTP | Indexável | Title | H1 | Canonical | Observações |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | Home + compressor | 200 | sim | Proteu - Dê outra forma aos seus vídeos | Dê outra forma aos seus vídeos. | `https://proteu.pro` | Title/H1 sem "comprimir vídeo"; description cita recortar/redimensionar (não existem). ~240 palavras visíveis. |
| `/converter` | Ferramenta | 200 | sim | Converter vídeo e imagem · Proteu | Outro formato, mesmo arquivo. | `/converter` | H1 não descreve a tarefa. Lista os formatos, mas sem links para as páginas de par. |
| `/converter/mov-para-mp4` | Ferramenta (par) | 200 | sim | Converter MOV para MP4 · Proteu | MOV para MP4. | própria | Órfã. FAQ visível + `FAQPage`. |
| `/converter/mp4-para-gif` | idem | 200* | sim | Converter MP4 para GIF · Proteu | MP4 para GIF. | própria | Órfã. |
| `/converter/mp4-para-mp3` | idem | 200* | sim | Converter MP4 para MP3 · Proteu | — | própria | Órfã. |
| `/converter/heic-para-jpg` | idem | 200 | sim | Converter HEIC para JPG · Proteu | HEIC para JPG. | própria | Órfã. |
| `/converter/png-para-webp` | idem | 200* | sim | Converter PNG para WEBP · Proteu | — | própria | Órfã. |
| `/converter/webm-para-mp4` | idem | 200* | sim | — | — | própria | Órfã. |
| `/converter/gif-para-mp4` | idem | 200* | sim | — | — | própria | Órfã. |
| `/converter/jpg-para-png` | idem | 200* | sim | — | — | própria | Órfã. |
| `/converter/avi-para-mp4` | idem | 200* | sim | — | — | própria | Órfã. |
| `/converter/mkv-para-mp4` | idem | 200* | sim | — | — | própria | Órfã. |
| `/converter/webp-para-jpg` | idem | 200* | sim | — | — | própria | Órfã. |
| `/converter/avif-para-jpg` | idem | 200* | sim | — | — | própria | Órfã. |
| `/help` | Institucional | 200 | sim | Como funciona · Proteu | Você envia. A gente dá forma. | `/help` | Bom conteúdo (passos, ferramentas, FAQ). Slug em inglês. |
| `/formats` | Institucional | 200 | sim | Formatos · Proteu | O que entra no Proteu. | `/formats` | Slug em inglês. Title curto e genérico. |
| `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify` | Auth | 200 | não (`noindex, follow`) | Entrar · Proteu … | — | — | Correto. Herdam a description da home (irrelevante, são noindex). |
| `/history` | Privada | 307 → `/login` | não | — | — | — | Bloqueada no robots e `noindex`. Correto. |
| `/robots.txt` | — | 200 | — | — | — | — | Ok. |
| `/sitemap.xml` | — | 200 | — | — | — | — | 16 URLs, todas 200 e canônicas. |
| `/qualquer-coisa` | 404 | 404 | não | "404: This page could not be found." | 404 | — | Inglês, sem navegação, dois `<title>` e dois `meta robots`. |

\* Páginas de par marcadas com * não foram requisitadas uma a uma; usam o mesmo código de `mov-para-mp4`/`heic-para-jpg`, que responderam 200, e só existem se a API ainda aceita o par (`notFound()` caso contrário). Title/H1 seguem o padrão `Converter A para B · Proteu` / `A para B.`.

Domínio e redirects:

| Variante | Resultado |
| --- | --- |
| `http://proteu.pro/` | 301 → `https://proteu.pro/` ✅ |
| `https://proteu.pro/help/` | 308 → `/help` ✅ (sem barra final) |
| `http://www.proteu.pro/` | 301 → `https://www.proteu.pro/` ⚠️ (vai para o www, que está quebrado) |
| `https://www.proteu.pro/` | **falha de TLS**: certificado `CN=*.up.railway.app`; DNS do www é CNAME para `ujgwyxgy.up.railway.app` sem domínio customizado configurado ❌ |
| `/?utm_source=x` | 200, canonical para `/` ✅ |

## 4. Problemas confirmados

### P0 — Crítico

Nenhum. Rastreamento e indexação das páginas principais funcionam.

### P1 — Alto

**P1-1. Home não comunica a tarefa principal no snippet nem no H1.**
- Evidência: title `Proteu - Dê outra forma aos seus vídeos`; H1 `Dê outra forma aos seus vídeos.`; description `Converta, comprima, recorte e redimensione…`.
- Arquivos: `lib/site.ts` (`siteTitle`, `siteDescription`), H1 dentro de `components/compress/upload/uploader/` (tela inicial).
- Impacto: a home é a página do compressor, a ferramenta com mais demanda ("comprimir vídeo"), mas nem title nem H1 usam essa expressão. A description promete recortar e redimensionar, que estão "em breve" — fere o §15.11 do plano e pode frustrar o clique.
- Também afeta `app/manifest.ts` (mesma frase).

**P1-2. Páginas de par órfãs.**
- Evidência: nenhum `<a href="/converter/…-para-…">` em nenhuma página (verificado no HTML de produção de `/`, `/converter`, `/help`, `/formats` e das próprias páginas de par).
- Arquivos: `components/convert/supported-formats.tsx` (lista os formatos como texto), `app/(app)/converter/[par]/page.tsx`.
- Impacto: o Google só as descobre pelo sitemap e recebe sinal de que não são importantes. São justamente as páginas com intenção de busca mais específica.

**P1-3. `www.proteu.pro` com certificado inválido.**
- Evidência: TLS apresenta `*.up.railway.app`; `http://www` redireciona para `https://www`, que falha.
- Onde corrigir: fora do repositório (DNS no Cloudflare + domínio customizado no Railway, ou regra de redirect no Cloudflare para `https://proteu.pro`).
- Impacto: qualquer link externo ou digitação com `www` quebra; links com `www` não consolidam no domínio canônico.
- Atualização (mesmo dia): o DNS do `www` agora é `CNAME proteu.pro`, com proxy do Cloudflare. O TLS do visitante passou a funcionar, mas a resposta é **HTTP 526** (o Cloudflare repassa `Host: www.proteu.pro` ao Railway, que não tem certificado para o `www`). Correção: regra de redirect no Cloudflare (`www` → `https://proteu.pro`, 301, mantendo caminho e query), respondida na borda sem chegar ao Railway.

### P2 — Médio

**P2-1. Open Graph e Twitter iguais em todas as páginas.** `og:title`/`twitter:title` = título da home em `/converter`, `/help`, pares etc.; não há `og:url`. Causa: `openGraph` definido só no layout raiz e páginas filhas não sobrescrevem (no Next, `openGraph` do filho substitui o do pai por inteiro, então hoje herda o da raiz). Arquivos: `app/layout.tsx` e cada `page.tsx`. Afeta compartilhamento (WhatsApp, redes), não ranking direto.

**P2-2. H1 de `/converter` e das páginas de par pouco descritivos.** "Outro formato, mesmo arquivo." e "MOV para MP4." O eyebrow acima ("Converter · MOV para MP4") já contém a frase completa, mas não é o H1. Arquivo: `components/convert/start-screen.tsx` / `converter.tsx` (`intro`).

**P2-3. Não existe 404 próprio.** Página padrão do Next em inglês, sem menu nem link de volta. Também gera dois `<title>` e dois `meta robots` (`noindex` + o `index, follow` da raiz). Criar `app/not-found.tsx` em português com links para as ferramentas.

**P2-4. `lastmod` do sitemap é falso.** `app/sitemap.ts` usa `new Date()` no build para todas as URLs; o Google passa a ignorar `lastmod` quando ele não reflete mudanças reais (§4.3 do plano). Remover ou usar datas reais por página.

**P2-5. Pouco conteúdo explicativo na home.** ~240 palavras visíveis, quase todas da UI. Não há "como funciona a compressão", níveis explicados com honestidade ou links para o conversor/pares. Oportunidade de seguir o §5.4 do plano sem texto genérico.

**P2-6. JavaScript pesado.** ~545 KB de JS comprimido na home (26 scripts): xstate, motion, better-auth, zod, react-hook-form, react-query entram no bundle. Não há dados de campo de Core Web Vitals; medir antes de otimizar (ver §6).

**P2-7. Sem analytics de produto.** Impossível medir uso da ferramenta por landing page (Fase 8 do plano).

**P2-8. Guarda de preview do robots depende de Vercel.** `app/robots.ts` só bloqueia previews se `VERCEL_ENV === "preview"`. A produção está no Railway; se houver ambientes de preview/staging lá com domínio público, eles seriam indexáveis. Confirmar se existem.
- Resolvido em 2026-12-14: a Vercel foi abandonada; `robots.ts` só permite indexação no ambiente `production` do Railway (`RAILWAY_ENVIRONMENT_NAME`), porque ambientes de PR copiam o `SITE_URL` de produção.

### P3 — Baixo

- **P3-1.** Slugs em inglês (`/help`, `/formats`) para público brasileiro. Mudar URLs indexadas exige 301 e tem risco; só vale se o Search Console mostrar demanda (ex.: "formatos de vídeo").
- **P3-2.** `Host:` no robots.txt é diretiva não padrão (Yandex); inofensiva.
- **P3-3.** `FAQPage` nas páginas de par: o conteúdo está visível e é verdadeiro, então está correto, mas o Google só mostra rich result de FAQ para sites de governo/saúde. Não esperar ganho de SERP; manter.
- **P3-4.** Sem `Organization` (com logo) no JSON-LD. Pode ajudar o painel de marca; baixo impacto.
- **P3-5.** Páginas de auth herdam a description da home. São `noindex`; sem impacto.
- **P3-6.** Title de `/formats` ("Formatos · Proteu") genérico; algo como "Formatos de vídeo e imagem aceitos" descreve melhor.
- **P3-7.** Documentação desatualizada: CLAUDE.md e `.env.example` dizem que a produção roda na Vercel. Resolvido em 2026-12-14.

## 5. Riscos técnicos

- **Build depende da API.** `/converter` e os pares chamam `getConversionFormats()` no build; um `API_URL` errado no ambiente de build quebra o deploy (já aconteceu, PRs #47–#51).
- **Par removido da API vira 404** (`notFound()` em `[par]/page.tsx`) — correto, mas a URL continua no sitemap (`PAIR_PAGES` é estático). Se a API deixar de aceitar um par, o sitemap passa a listar um 404. Filtrar o sitemap pela matriz da API resolveria.
- **Todas as páginas dinâmicas e sem cache** por causa da sessão no shell. TTFB está bom hoje (~0,3 s aquecido), mas cada visita do Googlebot executa o servidor. Cold start de 4,3 s observado uma vez.
- **Alterar title/H1 da home** muda o snippet da página com mais impressões; fazer uma mudança por vez e registrar a data (§8.3 do plano).

## 6. Itens que dependem do Search Console (ou de dados externos)

1. Consultas e páginas dos últimos 3 meses (Brasil, Web): quais páginas já têm impressões, para priorizar P1-1 e decidir novos pares.
2. Relatório de indexação: quais das 16 URLs estão indexadas, "rastreadas, não indexadas" ou "descobertas, não indexadas" (esperado para os pares órfãos).
3. Core Web Vitals (relatório de experiência) ou PageSpeed Insights/CrUX: antes de mexer no bundle (P2-6).
4. Demanda para novas páginas: "comprimir vídeo para WhatsApp", "comprimir mp4", "diminuir tamanho de vídeo", "converter mp4 para mp3" etc. Sem dados, não criar páginas novas.
5. Links externos e se o `www` aparece em algum deles (P1-3).

## 7. Melhorias recomendadas

Adaptando o plano ao produto real:

- **Compressão de vídeo** é o equivalente à "compressão de imagens" do plano. A home atende "comprimir vídeo online". Páginas específicas (`/comprimir-video-para-whatsapp`, `/comprimir-mp4`) só se o Search Console mostrar demanda distinta e houver algo próprio a dizer (ex.: limite de 16 MB/2 GB do WhatsApp e qual nível usar).
- **Conversão:** a arquitetura `/converter/<a>-para-<b>` com lista curada já segue o §5.3 do plano (texto e FAQ próprios por par). Expandir só com pares que a API suporta e que têm demanda (candidatos do plano já cobertos: PNG→WEBP, JPG→PNG, HEIC→JPG, WEBP→JPG. Não cobertos e suportados pela API: JPG→WEBP, WEBP→PNG — verificar matriz). **SVG→PNG não é suportado.**
- **Não renomear** `/converter/...` para `/converter-png-para-jpg` como sugere o plano: as URLs atuais já estão no sitemap e possivelmente indexadas.
- **Compressão de imagem:** nenhuma página até a funcionalidade existir.

## 8. Ordem sugerida de implementação

| # | Tarefa | Prioridade | Onde | Depende de |
| --- | --- | --- | --- | --- |
| 1 | Corrigir `www` (DNS/Railway/Cloudflare redirect 301 → apex) | P1 | infra, fora do repo | acesso ao Cloudflare/Railway |
| 2 | Linkar as páginas de par: em `/converter` ("Conversões mais usadas"), em cada par ("Outras conversões" relacionadas) e na home/`/formats` | P1 | `components/convert/*`, `app/(app)/converter/[par]/page.tsx` | — |
| 3 | Title, description e H1 da home focados em "comprimir vídeo" e sem prometer ferramentas que não existem | P1 | `lib/site.ts`, tela inicial do uploader, `manifest.ts` | idealmente dados do GSC (registrar data da mudança) |
| 4 | OG/Twitter por página (title, description, `og:url`) via um helper de metadata reutilizável | P2 | `lib/site.ts` + `page.tsx` | — |
| 5 | `app/not-found.tsx` em português | P2 | `app/` | — |
| 6 | Sitemap sem `lastmod` falso e filtrado pela matriz da API | P2 | `app/sitemap.ts` | — |
| 7 | H1 descritivo em `/converter` e pares ("Converter MOV para MP4") | P2 | `components/convert/` | — |
| 8 | Conteúdo útil na home (como funciona cada nível, links para conversor) | P2 | `app/(app)/page.tsx` | design (Doop) |
| 9 | Análise do Search Console (`docs/seo/search-console-analysis.md`) | P1 | docs | CSVs do GSC |
| 10 | Analytics de produto (eventos sem dados pessoais) | P2 | — | escolha da ferramenta |
| 11 | Medir CWV e reduzir JS | P2 | — | dados de campo |
| 12 | Novos pares / páginas de compressão de vídeo | P2 | — | demanda comprovada no GSC |

**Status (2026-12-13):** 1 feito (redirect no Cloudflare); 2, 3, 4, 5 e 6 no PR `feat/seo-foundations`. Item 7 (H1) ficou de fora: o H1 é a linha de marca do design; o eyebrow da home passou a dizer "Comprimir vídeo online".

Itens 2, 4, 5, 6 e 7 são só código, de baixo risco, e podem sair juntos num PR. O item 3 é a mudança de maior impacto esperado em CTR e merece PR próprio e data registrada.
