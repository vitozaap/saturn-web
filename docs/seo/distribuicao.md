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
| Preço | **gratuito** (decidido em 2026-12-14), com ou sem conta | `offers` no JSON-LD da home, FAQ "É grátis?" |
| Redes sociais | nenhuma (2026-12-14) | — |

**Não afirmar:** "Grátis · rápido · sem marca d'água" como slogan (pode dizer que é gratuito, só não como esse bordão), "sem perda de qualidade", "processado no seu navegador", "sem marca d'água" como slogan, números de redução de tamanho, quantidade de usuários.

## 2. Textos prontos

### Nome e tagline

- **Nome:** Proteu
- **Tagline (pt):** Comprima e converta vídeos online, sem instalar nada.
- **Tagline (en):** Compress and convert videos online, nothing to install.

### Descrição curta (até ~160 caracteres)

- **pt:** Comprima vídeos de até 500 MB e converta vídeo, imagem e áudio entre formatos. Gratuito, sem instalar nada e sem criar conta.
- **en:** Compress videos up to 500 MB and convert video, image and audio between formats. Free, nothing to install, no account needed.

### Descrição longa (pt)

> O Proteu é um app web para dar outra forma aos seus arquivos de mídia. Envie um vídeo de até 500 MB, escolha um dos três níveis de compressão (LOW até 720p, MID até 1080p, HIGH na resolução original) e baixe um MP4 mais leve, com o progresso real da compressão na tela. O conversor reconhece o arquivo e mostra só os formatos que funcionam com ele: MOV para MP4, vídeo para GIF ou MP3, HEIC para JPG, PNG para WEBP e outros.
>
> É gratuito e não precisa instalar nada nem criar conta. O processamento acontece na nuvem, e o original e o resultado são apagados depois de 24 horas. Com conta, seus arquivos ficam no histórico para baixar de novo. Recortar e redimensionar vídeos chegam em breve.

### Descrição longa (en) — Product Hunt, AlternativeTo, Uneed, Peerlist

> Proteu is a web app for reshaping media files, built for Portuguese speakers. Upload a video up to 500 MB, pick one of three compression levels (LOW up to 720p, MID up to 1080p, HIGH at the original resolution) and download a lighter MP4, with real compression progress on screen. The converter detects the file and only offers formats that work with it: MOV to MP4, video to GIF or MP3, HEIC to JPG, PNG to WEBP and more.
>
> It's free, with nothing to install and no account needed. Files are processed in the cloud, and both the original and the result are deleted after 24 hours. With an account, your files stay in your history to download again. Trimming and resizing are coming next.

### Categorias e tags

- Categorias: Video tools / Productivity / File converter / Web app.
- Tags: video compressor, video converter, compress mp4, mov to mp4, heic to jpg, file converter, brazilian portuguese.
- Plataformas: Web (desktop e celular).
- Preço / licença: Free (gratuito); proprietário (não é open source).

### Imagens

- Ícone: `docs/brand/app-icon-1024.png`
- Avatar: `docs/brand/avatar-800.png`
- Banner/capa: `docs/brand/banner-1500x500.png` (pt) · **`docs/brand/banner-1500x500-en.png` (en)**
- OG / galeria: `docs/brand/og-light.png`, `docs/brand/og-dark.png` (pt) · **`docs/brand/og-light-en.png`, `docs/brand/og-dark-en.png` (en)**
- Para Product Hunt, AlternativeTo, Uneed e Peerlist use as versões **en**. Elas saem dos frames "· EN" da página "Proteu — Marca & Social" no Doop (`hLcPE-LTNr`): "Give your videos a new shape.", sem citar recortar/redimensionar (ainda em breve).
- Screenshots: tirar da produção (home com os níveis, conversor com formatos, tela "Comprimindo" com %, tela pronta). Ainda não existem no repo.

## 3. Plataformas — passo a passo

Regras e preços mudam: confira a página oficial de cada uma no dia. Use o link canônico `https://proteu.pro` em todas. Sem redes sociais, os campos de Twitter/LinkedIn ficam vazios. Faça uma por vez e anote na tabela da seção 4.

### 3.1 AlternativeTo (primeiro: menor esforço, link estável)

1. Crie uma conta em alternativeto.net.
2. Menu do usuário → sugerir um app novo ("Suggest new application").
3. Preencha: nome **Proteu**; site `https://proteu.pro`; plataforma **Online / Web**; licença **Free** + **Proprietary**; descrição longa (en); tags da seção 2; ícone 1024; 3–4 screenshots.
4. Envie. A moderação revisa à mão e recusa bastante; descrição clara e screenshots reais ajudam.
5. Depois de aprovado, abra as páginas de 2–3 ferramentas que o Proteu realmente substitui (compressores/conversores de vídeo online) → "Contribute to this page" → "Suggest Alternatives" → Proteu. Só onde a troca faz sentido.

Fontes: [FAQ do AlternativeTo](https://alternativeto.net/faq), [termos](https://alternativeto.net/terms/).

### 3.2 Uneed (fila gratuita, longa)

1. Crie uma conta em uneed.best (a central de ajuda diz que é necessária).
2. "Submit" → nome, URL, tagline (en), descrição longa (en), ícone, imagens.
3. Escolha a **fila gratuita**: o Uneed marca a data de lançamento, semanas à frente (fontes falam em 30 a 50+ dias). Opções pagas adiantam a data — não precisa.
4. No dia, a página precisa de votos para continuar publicada (fontes citam ~10 votos para ficar no ar e mais para o link contar). Compartilhe com quem realmente usa, sem pedir voto em massa.

Fontes: [como enviar o primeiro produto](https://uneed.hc.ferndesk.com/how-to-submit-your-first-product-1351h), [estratégias de lançamento](https://uneed.hc.ferndesk.com/launch-strategies-c3v8k).

### 3.3 Peerlist (lançamento às segundas)

1. Crie seu perfil pessoal em peerlist.io e **verifique o perfil** (obrigatório para lançar).
2. Aba **Work** do perfil → adicionar projeto: nome, tagline, capa (`docs/brand/banner-1500x500.png` ou OG), tags, descrição e link `https://proteu.pro`. Preencha 100%: projeto incompleto não pode ser lançado.
3. Numa **segunda-feira**, em peerlist.io/launchpad → "Launch" → escolha o Proteu → "Launch Project".
4. Responda os comentários da semana. Tolerância zero a spam.

Fontes: [como lançar no Launchpad](https://help.peerlist.io/individual/launchpad/how-to-launch-a-project-on-peerlist-launchpad), [regras](https://help.peerlist.io/individual/launchpad/guidelines-faqs).

### 3.4 Product Hunt (por último, com calma)

1. Crie uma conta **pessoal** (contas de empresa não postam) e complete o onboarding. Use a conta por alguns dias antes (comente, siga produtos): contas novas têm menos alcance.
2. Leia o [Launch Guide](https://www.producthunt.com/launch/preparing-for-launch) oficial.
3. "Post" (canto superior direito) → cole `https://proteu.pro` → nome, tagline (en, curta), descrição, tópicos (Video, Productivity, Web App), thumbnail (ícone), galeria com 3–5 imagens e um primeiro comentário seu contando por que fez o Proteu.
4. **Agende** para uma terça a quinta; o dia vira à 00:00 PST (05:00 em Brasília).
5. No dia: responda todos os comentários. **Não peça votos** diretamente (é contra as regras); peça para as pessoas visitarem e comentarem.

Fontes: [como postar](https://help.producthunt.com/posting/how-to-post-a-product), [FAQ de lançamento](https://www.producthunt.com/launch/faqs).

### 3.5 Brasil

- **TabNews**: escreva um post útil (como o Proteu comprime vídeo com ffmpeg, por que os níveis limitam a resolução, o que aprendeu) com o link no texto. Nunca só anúncio.
- Blogs/newsletters de produtividade, edição de vídeo e marketing: ofereça um tutorial real (ex.: mandar vídeo grande no WhatsApp) que use o Proteu em contexto.

### 3.6 SourceForge

Avaliar antes: é focado em software para baixar e open source. Para um app web fechado, provavelmente não vale.

## 4. Depois de cada cadastro

1. Conferir que o link aponta para `https://proteu.pro` (sem `www`, sem parâmetros).
2. Registrar abaixo, com a data, para relacionar com o Search Console.
3. Não esperar efeito imediato: a avaliação é na exportação de janeiro em diante.

| Data | Plataforma | URL do perfil | Observação |
| --- | --- | --- | --- |
| | | | |

## 5. Pendências

- Não há redes sociais. O `Organization` JSON-LD da home já existe (nome, URL, logo); se um perfil oficial for criado, adicionar `sameAs` com a URL dele.
- Screenshots para os cadastros: tirar da produção (home com níveis, conversor, "Comprimindo" com %, tela pronta).
