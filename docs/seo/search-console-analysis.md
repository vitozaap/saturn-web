# Análise do Search Console — Proteu

> Exportação: 2026-12-13 · Filtros: Web (texto), "Últimos 3 meses" · Fonte: CSVs de Desempenho na pesquisa.
> Atenção: embora o filtro seja de 3 meses, só há dados de **2026-12-08 a 2026-12-11** (a propriedade foi criada em 2026-12-09; o GSC tem ~2 dias de atraso).

## 1. Números gerais

| Métrica | Valor |
| --- | --- |
| Dias com dados | 4 |
| Cliques | 1 |
| Impressões | 44 |
| CTR | 2,3% |
| Posição média | ~13 |

Por dia: 12-08 (1 clique, 8 impr., pos. 6) · 12-09 (0, 7, 9) · 12-10 (0, 10, 8,6) · 12-11 (0, 19, 19,4).

Por dispositivo: celular 26 impr. / 1 clique (pos. 10,9); computador 17 / 0 (pos. 15,9); tablet 1 / 0.

Por país: Brasil 41 impressões; EUA, Reino Unido e Madagascar com 1 cada.

"Aspecto da pesquisa": vazio (nenhum resultado enriquecido; esperado — ver audit P3-3).

## 2. Consultas

| Consulta | Marca? | Impr. | Cliques | Posição | Página |
| --- | --- | --- | --- | --- | --- |
| proteu | sim | 34 | 0 | 8,2 | `/` |
| converter gif em mp4 | não | 2 | 0 | 37 | `/converter/gif-para-mp4` |
| arquivos de vídeo | não | 1 | 0 | 88 | `/formats` |
| propü | (erro de digitação) | 1 | 0 | 97 | — |

O GSC omite consultas anônimas/raras: a soma das consultas (38) é menor que o total (44).

## 3. Páginas

| Página | Impr. | Cliques | Posição |
| --- | --- | --- | --- |
| `/` | 41 | 1 | 9,8 |
| `/converter/gif-para-mp4` | 2 | 0 | 37 |
| `/formats` | 1 | 0 | 88 |

13 das 16 URLs do sitemap não tiveram nenhuma impressão no período.

## 4. Leitura

1. **É cedo demais para otimizar CTR.** 44 impressões em 4 dias não permitem comparar títulos; qualquer variação de CTR agora é ruído (§8.3 do plano: não interpretar posição média como fixa).
2. **Quase todo o tráfego é de marca** (77% das impressões são "proteu"), e mesmo assim a home aparece só na posição ~8. "Proteu" é uma palavra comum em português (o deus grego Proteus, nomes de empresas e produtos), então o domínio ainda não é a resposta óbvia nem para a marca. Isso melhora com tempo, links externos (Fase 6) e um title que diga o que o site faz.
3. **Busca não-marca praticamente não existe ainda.** A única consulta com intenção de ferramenta ("converter gif em mp4") caiu numa página de par na posição 37 — o que mostra que as páginas de par **podem** ranquear, mas estão fracas. Coerente com o audit P1-2 (páginas órfãs, sem links internos).
4. **A home não aparece para "comprimir vídeo"**, a intenção principal da ferramenta. Coerente com o audit P1-1.
5. **Oportunidades A–D do plano:**
   - A (impressões altas, CTR baixo): só "proteu" (34 impr., 0 cliques). Volume baixo demais para testar snippet; corrigir title/description por motivo de fidelidade (P1-1), não de teste.
   - B (posição 8–20): "proteu" (8,2). Ação: autoridade de marca, links externos, title com a tarefa.
   - C (consultas inesperadas): "arquivos de vídeo" → `/formats`. Genérica demais; não otimizar para ela.
   - D (indexadas sem impressões): 13 URLs — primeiro confirmar no relatório de **Indexação** se estão indexadas.

## 5. Ações derivadas

| Ação | Origem | Prioridade |
| --- | --- | --- |
| Linkar as páginas de par (descoberta e força interna) | Leitura 3, audit P1-2 | P1 |
| Title/description/H1 da home com "comprimir vídeo", sem prometer ferramentas inexistentes | Leitura 4, audit P1-1 | P1 |
| Corrigir `www` (redirect 301 no Cloudflare) | audit P1-3 | P1 |
| Ver o relatório **Páginas → Indexação** e inspecionar `/converter` e 2–3 pares | Leitura 5-D | P1 |
| Primeiros cadastros em diretórios (Fase 6) para sinais de marca | Leitura 2 | P2 |
| Repetir esta exportação em **2027-01-13** (≥ 4 semanas de dados) e comparar períodos equivalentes | §8.3 do plano | — |

## 5.1 Indexação — 2026-12-15

Exportação "Rastreada, mas não indexada no momento" (todas as páginas conhecidas): **5 URLs**, todas rastreadas em **2026-12-12**.

| URL | Último rastreamento |
| --- | --- |
| `/converter/mov-para-mp4` | 2026-12-12 |
| `/converter/mp4-para-mp3` | 2026-12-12 |
| `/converter/webp-para-jpg` | 2026-12-12 |
| `/converter/jpg-para-png` | 2026-12-12 |
| `/converter/webm-para-mp4` | 2026-12-12 |

Leitura:

- O rastreamento foi **antes** do deploy de 2026-12-14 que deu links internos aos pares (seção "Conversões"). O Google avaliou as páginas órfãs, com pouco texto próprio além da UI do conversor, repetida em todas.
- É comum em site novo e sem autoridade: o Google rastreia e adia a indexação. Não é erro técnico (status 200, canonical própria, sem `noindex`).
- Ação agora: pedir indexação dessas 5 (Inspeção de URL) e esperar o recrawl com os links novos. **Não** reescrever as páginas antes disso (§8.2-D do plano: não mexer sem dado).
- Se continuarem fora depois de ~2 semanas do recrawl: dar a cada par conteúdo próprio e verificável, a partir das receitas do worker (`worker/src/jobs/convert/recipes.ts`): como fica o arquivo (codec, resolução, áudio, qualidade), quando usar cada formato e limites reais (ex.: GIF só os primeiros 15 s, 12 fps, até 480 px).
- Falta o restante do relatório **Páginas** (quantas estão indexadas e outros motivos de exclusão das outras 11 URLs).

## 6. Registro de alterações

Para relacionar mudanças a variações de desempenho. Uma linha por deploy que afete SEO.

| Data | Mudança | Páginas | PR |
| --- | --- | --- | --- |
| 2026-12-09 | robots, sitemap, canonicals, noindex em auth/histórico, JSON-LD | todas | #42, #43 |
| 2026-12-13 | `www` → apex (redirect 301 no Cloudflare) | todas | — (infra) |
| 2026-12-13 | Title/description da home focados em "comprimir vídeo"; OG/Twitter por página; seção "Conversões" linkando os pares; 404 em pt-BR; sitemap sem `lastmod` e filtrado pela API | `/`, `/converter`, pares, `/help`, `/formats` | feat/seo-foundations |
| 2026-12-14 | Home ganha seções "Níveis de compressão" e "Perguntas" (~240 → ~450 palavras); `/formats` corrige a saída da compressão (MP4, não "mesmo formato") | `/`, `/formats` | feat/seo-home-content |
| 2026-12-14 | "Grátis" na description da home e do site; FAQ "É grátis?"; JSON-LD `Organization` (logo) + `offers` preço 0 | `/` | feat/seo-free-and-organization |
