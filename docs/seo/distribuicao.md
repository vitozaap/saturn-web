# Distribuição e backlinks — kit (Fase 6)

> Objetivo: referências legítimas e sinais de marca. Hoje a busca "proteu" deixa o site na posição ~8 (ver `search-console-analysis.md`): "Proteu" é uma palavra comum, e links de lugares reconhecidos ajudam o Google a associar o nome ao site.
> Regras do plano (§9): conferir as regras de cada plataforma antes, cadastro manual, um por vez, sem comprar links, sem automação. Link de diretório não garante ranking.

## 1. Fatos do produto (fonte única)

Use só isto nas descrições. Tudo foi conferido no código em 2026-12-14.

| Fato | Valor | Onde está no código |
| --- | --- | --- |
| URL canônica | `https://proteu.pro` (sem `www`) | `lib/site.ts`, redirect no Cloudflare |
| Comprimir vídeo | MP4, MOV, WEBM, MKV, AVI → sai em MP4 (H.264 + AAC) | `worker/src/jobs/compress/processor.ts` |
| Níveis | LOW (até 720p), MID (até 1080p, recomendado), HIGH (resolução original) | `worker/src/ffmpeg/presets.ts` |
| Converter | vídeo ↔ vídeo (MP4, MOV, WEBM, MKV, AVI, GIF), vídeo → MP3/M4A/WAV, imagem ↔ imagem (JPG, PNG, WEBP, HEIC, AVIF) | API `GET /converter/formats` |
| Limite | até 500 MB por arquivo, um por vez, sem criar conta | `lib/media.ts`, `/help` |
| Processamento | na nuvem (não no navegador) | worker |
| Retenção | original e resultado apagados após 24 h | `backend/src/modules/cleanup/` |
| Conta | opcional; com conta, histórico para baixar de novo | `/history` |
| Em breve | recortar, redimensionar, comprimir imagem | `/help` |
| Idioma | português (Brasil) | — |

**Não afirmar:** "grátis" (o modelo de preço não está decidido — confirmar antes), "sem perda de qualidade", "processado no seu navegador", "sem marca d'água" como slogan, números de redução de tamanho, quantidade de usuários.

## 2. Textos prontos

### Nome e tagline

- **Nome:** Proteu
- **Tagline (pt):** Comprima e converta vídeos online, sem instalar nada.
- **Tagline (en):** Compress and convert videos online, nothing to install.

### Descrição curta (até ~160 caracteres)

- **pt:** Comprima vídeos de até 500 MB e converta vídeo, imagem e áudio entre formatos. Sem instalar nada e sem criar conta.
- **en:** Compress videos up to 500 MB and convert video, image and audio between formats. Nothing to install, no account needed.

### Descrição longa (pt)

> O Proteu é um app web para dar outra forma aos seus arquivos de mídia. Envie um vídeo de até 500 MB, escolha um dos três níveis de compressão (LOW até 720p, MID até 1080p, HIGH na resolução original) e baixe um MP4 mais leve, com o progresso real da compressão na tela. O conversor reconhece o arquivo e mostra só os formatos que funcionam com ele: MOV para MP4, vídeo para GIF ou MP3, HEIC para JPG, PNG para WEBP e outros.
>
> Não precisa instalar nada nem criar conta. O processamento acontece na nuvem, e o original e o resultado são apagados depois de 24 horas. Com conta, seus arquivos ficam no histórico para baixar de novo. Recortar e redimensionar vídeos chegam em breve.

### Descrição longa (en) — Product Hunt, AlternativeTo, Uneed, Peerlist

> Proteu is a web app for reshaping media files, built for Portuguese speakers. Upload a video up to 500 MB, pick one of three compression levels (LOW up to 720p, MID up to 1080p, HIGH at the original resolution) and download a lighter MP4, with real compression progress on screen. The converter detects the file and only offers formats that work with it: MOV to MP4, video to GIF or MP3, HEIC to JPG, PNG to WEBP and more.
>
> Nothing to install and no account needed. Files are processed in the cloud, and both the original and the result are deleted after 24 hours. With an account, your files stay in your history to download again. Trimming and resizing are coming next.

### Categorias e tags

- Categorias: Video tools / Productivity / File converter / Web app.
- Tags: video compressor, video converter, compress mp4, mov to mp4, heic to jpg, file converter, brazilian portuguese.
- Plataformas: Web (desktop e celular).

### Imagens

- Ícone: `docs/brand/app-icon-1024.png`
- Avatar: `docs/brand/avatar-800.png`
- Banner/capa: `docs/brand/banner-1500x500.png`
- OG / galeria: `docs/brand/og-light.png`, `docs/brand/og-dark.png`
- Screenshots: tirar da produção (home com os níveis, conversor com formatos, tela "Comprimindo" com %, tela pronta). Ainda não existem no repo.

## 3. Plataformas

Ordem sugerida: as de menor esforço e público mais próximo primeiro. Antes de cada uma, ler as regras atuais.

| # | Plataforma | Por quê | O que preparar | Status |
| --- | --- | --- | --- | --- |
| 1 | AlternativeTo | Página de alternativa para ferramentas que as pessoas já procuram; link estável | Descrição en, tags, ícone, screenshots; listar como alternativa de compressores/conversores online conhecidos que o Proteu de fato substitui | a fazer |
| 2 | Uneed | Diretório de produtos com fila de lançamento | Tagline, descrição en, ícone, screenshots | a fazer |
| 3 | Peerlist | Perfil do criador + projeto | Projeto com link canônico e descrição | a fazer |
| 4 | Product Hunt | Descoberta; lançamento é evento único | Galeria (3–5 imagens), primeiro comentário do criador, data escolhida; só lançar quando a página estiver redonda | planejar |
| 5 | SourceForge | Avaliar: o foco é software para baixar/open source; pode não se aplicar a um app web fechado | Ler critérios antes | avaliar |

Brasil (português), mais próximos do público:

- Comunidades de dev/design brasileiras (ex.: TabNews) — postar só como conteúdo útil (como o Proteu funciona por dentro, ffmpeg, presets), nunca como anúncio.
- Blogs e newsletters de produtividade, fotografia, edição de vídeo e marketing digital: oferecer um tutorial real (ex.: "como mandar vídeo grande no WhatsApp") que cite o Proteu em contexto.

## 4. Depois de cada cadastro

1. Conferir que o link aponta para `https://proteu.pro` (sem `www`, sem parâmetros).
2. Registrar abaixo, com a data, para relacionar com o Search Console.
3. Não esperar efeito imediato: a avaliação é na exportação de janeiro em diante.

| Data | Plataforma | URL do perfil | Observação |
| --- | --- | --- | --- |
| | | | |

## 5. Pendências

- Definir o modelo de preço (ou deixar claro que é gratuito, se for) antes de cadastrar: todos os diretórios perguntam.
- Se houver perfis oficiais do Proteu em redes sociais, listar aqui: viram `sameAs` num `Organization` JSON-LD na home, o que ajuda o Google a ligar a marca ao site.
