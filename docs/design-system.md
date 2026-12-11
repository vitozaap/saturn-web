# Proteu — Design System

> **Para o agente:** este arquivo é a fonte de verdade visual do redesign. Ele **substitui** a direção antiga (roxo `#7C3AED`, Bricolage/Jakarta/JetBrains, badges rotacionados, confete, gradiente radial) descrita no `CLAUDE.md`. Em caso de conflito, vale este documento. Comportamento, API e fluxos continuam como estão no `CLAUDE.md`.
>
> - Telas de referência: canvas Doop **`hLcPE-LTNr`** (https://doop.design/c/hLcPE-LTNr), páginas "Proteu — Desktop" e "Proteu — Mobile". Os IDs de cada tela estão na seção 12.
> - Stack: Next.js 16 (App Router) · Tailwind CSS 4 (`@theme`, sem `tailwind.config`) · shadcn estilo `base-luma` sobre **@base-ui/react** (não Radix) · lucide-react · next-themes (`class`).
> - Idioma: código em inglês, textos de interface em pt-BR.

---

## 0. Regras inegociáveis

1. **Só tokens.** Nenhum hex, `oklch()` ou px "solto" em componente quando existe token. Cores: `bg-background`, `text-muted-foreground`, `bg-signal`… Raios: `rounded-sm | md | lg | full`. Tipos: `text-2xs … text-display`.
2. **Uma cor de marca: amarelo `signal`**, e só no *momento da transformação*: barra de progresso da compressão, número da economia, ponto do preset escolhido, o "o" da logo no tema escuro, Step ativo e o botão final **"Baixar vídeo"**. No máximo ~3 aparições por tela. Nunca em texto corrido, nunca como fundo de seção.
3. **Botão principal é preto** (`variant="default"`, que inverte para claro no tema escuro). `variant="signal"` aparece **uma vez**, só no download.
4. **Números são mostradores:** tamanhos, %, códigos de preset (LOW/MID/HIGH), IDs e rótulos ficam em **Geist Mono**. Rótulos em CAIXA ALTA, `text-2xs`, `tracking-label`.
5. **Sem decoração:** sem gradientes, glows, glassmorphism, confete ou rotação. Sombra só em Card (bem suave), no anel de foco e no relevo dos botões. **Única exceção ao gradiente:** os botões `default`, `destructive` e `signal` têm relevo (`btn-raised` / `btn-raised-destructive` / `btn-raised-signal`, seção 3.1), um degradê vertical curto com borda mais escura e brilho de 1px no topo, no estilo dos botões da Cloudflare. Não use esse relevo em nenhum outro lugar.
6. **Cantos squircle** em tudo que tem raio. Círculos e cápsulas continuam redondos (seção 3.4).
7. **Componentes shadcn primeiro.** Toda ação é `<Button>`, todo status é `<Badge>`, todo campo é `<Field>` + `<Input>`. Uma peça nova que se repete vira componente em `components/`, nunca é copiada entre telas.
8. **Claro e escuro** saem dos mesmos tokens. Nunca use `dark:` com cor literal. Só use `dark:` para trocar *qual token* usar, e só quando for inevitável.

---

## 1. Marca

**Nome:** Proteu (antes "Squish"). Proteu é o deus grego que muda de forma.

**Posicionamento:** o Proteu **não é um compressor**. É o lugar para fazer tudo com vídeo (converter, comprimir, recortar, redimensionar) e, no futuro, com imagens. A compressão é só a primeira ferramenta. Nas peças de marca o rótulo é **"Converter · comprimir · recortar · redimensionar"**. **Não use** "Grátis · rápido · sem marca d'água".

**Logo "Gota":** o nome é a logo. A palavra **`proteu`** em minúsculas, Geist 600, `tracking-[-0.05em]`, com o **"o" desenhado como uma gota**: um anel com uma única quina reta (em cima, à esquerda). É uma forma no meio da mudança e, ao mesmo tempo, uma gota do mar de Proteu.
- Tema claro: tudo em `currentColor` (preto).
- Tema escuro: as letras ficam claras e o **"o" fica amarelo** (`signal`).
- Sozinha, a gota (SVG) vira o emblema, o ícone do app e o favicon.

```tsx
// components/logo.tsx (substitui a versão com <Image> e os SVGs light/dark)
import { cn } from "@/lib/utils"

type LogoProps = { size?: "default" | "sm" | "mark"; className?: string }

/** A gota sozinha: anel com a quina superior esquerda reta. */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" aria-hidden="true" className={cn("size-11 shrink-0", className)}>
      <path
        d="M14 14H32A18 18 0 1 1 14 32Z"
        fill="none"
        strokeWidth={9}
        className="stroke-current dark:stroke-signal"
      />
    </svg>
  )
}

export function Logo({ size = "default", className }: LogoProps) {
  if (size === "mark") return <LogoMark className={className} />
  return (
    <span
      aria-label="proteu"
      className={cn(
        "inline-flex items-center whitespace-nowrap pb-0.5 font-semibold leading-none tracking-[-0.05em] text-foreground",
        size === "sm" ? "text-base" : "text-xl",
        className
      )}
    >
      <span aria-hidden="true">
        pr
        <span className="mx-[.03em] inline-block size-[.54em] rounded-[0_999px_999px_999px] border-[.095em] border-current [corner-shape:round] dark:border-signal" />
        teu
      </span>
    </span>
  )
}
```

**Uso:**

| Onde | Tamanho |
|---|---|
| Cabeçalho | `default` (22px) |
| Rodapé | `sm` (16px) |
| Emblema do Dropzone | `mark` (gota de 44px) |
| Ícone do app | gota amarela (`#FFD100`, traço 9) sobre `#111110` |
| Favicon | gota em traço mais grosso (10 em 32px, 11 em 16px), preta no claro e amarela no escuro |

**Peças de marca e social** (canvas Doop, página "Proteu — Marca & Social"):

| Arquivo | O que é |
|---|---|
| `app/favicon.ico` | 16/32/48, gota amarela sobre bloco `#111110` (fallback) |
| `app/icon.svg` | favicon adaptável: gota preta no claro, amarela no escuro |
| `app/apple-icon.png` | 180×180, sem transparência (o iOS arredonda) |
| `app/manifest.ts` + `public/icons/` | PWA: 192, 512 e maskable 512 (gota dentro da zona segura de 80%) |
| `app/opengraph-image.png` / `twitter-image.png` | 1200×630, versão escura, com `.alt.txt` |
| `docs/brand/` | OG clara e escura, banner 1500×500 (X/LinkedIn), avatar 800×800, ícone 1024, gota em SVG (preta, amarela, branca) |

Para mudar uma peça: edite o quadro no canvas, exporte em escala 1 e substitua o arquivo. Os ícones saem dos SVGs com o path da gota (`M14 14H32A18 18 0 1 1 14 32Z`); a escala do `viewBox` define a margem.

Em texto pequeno o detalhe da quina fica sutil. Abaixo de 14px use só o texto "Proteu" ou a gota sozinha.

**Não faça:** trocar o "o" por um círculo comum, girar a gota, mudar as proporções, aplicar gradiente, pôr a marca sobre o amarelo ou escrever "Proteu" com maiúscula na logo. Em texto corrido, o nome é "Proteu".

---

## 2. Princípios visuais

- **Mood:** oficina de precisão. Chapa de zinco (fundo), tinta de esmalte preta (texto, botões), um único amarelo de proteção de máquina (marca), vermelho de botão de emergência (erros).
- **Exemplar:** vercel.com. É monocromático, com Geist + Geist Mono, linhas finas e uma cor de sinal.
- **Hierarquia vem do tipo:** títulos grandes e apertados (`text-display`, `tracking-display`), corpo calmo e cinza (`text-muted-foreground`), rótulos mono pequenos.
- **Espaço:** apertado dentro dos grupos, generoso entre eles.

---

## 3. Tokens

### 3.1 `app/globals.css` (pronto para colar)

Substitui o arquivo atual inteiro. Remove o roxo, `coral`, `gold`, `app-radial`, `chart-*` roxos e as fontes antigas.

```css
@import "tailwindcss";
@import "tw-animate-css";
@import "shadcn/tailwind.css";

@custom-variant dark (&:is(.dark *));

/* ───────── Tema claro ───────── */
:root {
  --background: #f5f5f3;            /* chapa de zinco */
  --foreground: #111110;            /* esmalte preto */
  --card: #ffffff;
  --card-foreground: #111110;
  --popover: #ffffff;
  --popover-foreground: #111110;
  --primary: #111110;
  --primary-foreground: #ffffff;
  --secondary: #ecece9;             /* aço escovado */
  --secondary-foreground: #111110;
  --muted: #ecece9;
  --muted-foreground: #6b6b67;      /* grafite, 5.0:1 sobre o fundo */
  --accent: #efefec;                /* hover de ghost/outline (NÃO é a cor da marca) */
  --accent-foreground: #111110;
  --destructive: #d3301f;           /* botão de emergência */
  --destructive-foreground: #ffffff;
  --border: #e3e3df;
  --input: #d8d8d3;
  --ring: #9e9e98;
  --signal: #ffd100;                /* A cor da marca */
  --signal-foreground: #111110;
  --signal-soft: #fff6c7;           /* tinta pálida: hover do Dropzone, linha destacada */
  --overlay: rgb(17 17 16 / 0.48);  /* fundo de Dialog/Sheet */
  --card-shadow: 0 1px 2px rgb(17 17 16 / 0.04), 0 8px 24px -12px rgb(17 17 16 / 0.08);

  --chart-1: #111110;
  --chart-2: #ffd100;
  --chart-3: #6b6b67;
  --chart-4: #9e9e98;
  --chart-5: #d8d8d3;

  --sidebar: #ffffff;
  --sidebar-foreground: #111110;
  --sidebar-primary: #111110;
  --sidebar-primary-foreground: #ffffff;
  --sidebar-accent: #efefec;
  --sidebar-accent-foreground: #111110;
  --sidebar-border: #e3e3df;
  --sidebar-ring: #9e9e98;

  /* Raios: valores redondos de fallback (Safari/Firefox sem corner-shape) */
  --r-sm: 0.4375rem;  /* 7px  */
  --r-md: 0.625rem;   /* 10px */
  --r-lg: 0.9375rem;  /* 15px */
  --radius: var(--r-lg);
}

/* ───────── Tema escuro ───────── */
.dark {
  --background: #0e0e0d;
  --foreground: #f2f2ef;
  --card: #171716;
  --card-foreground: #f2f2ef;
  --popover: #1c1c1b;
  --popover-foreground: #f2f2ef;
  --primary: #f2f2ef;               /* botão principal inverte: claro com texto escuro */
  --primary-foreground: #111110;
  --secondary: #242422;
  --secondary-foreground: #f2f2ef;
  --muted: #242422;
  --muted-foreground: #a1a19b;
  --accent: #2a2a28;
  --accent-foreground: #f2f2ef;
  --destructive: #f0604d;           /* mais claro para manter contraste no escuro */
  --destructive-foreground: #111110;
  --border: #2a2a28;
  --input: #383835;
  --ring: #6f6f69;
  --signal: #ffd100;                /* a marca NÃO muda de cor */
  --signal-foreground: #111110;
  --signal-soft: #2e2706;
  --overlay: rgb(0 0 0 / 0.6);
  --card-shadow: 0 0 0 0 transparent; /* no escuro, a borda faz o papel da sombra */

  --chart-1: #f2f2ef;
  --chart-2: #ffd100;
  --chart-3: #a1a19b;
  --chart-4: #6f6f69;
  --chart-5: #383835;

  --sidebar: #171716;
  --sidebar-foreground: #f2f2ef;
  --sidebar-primary: #f2f2ef;
  --sidebar-primary-foreground: #111110;
  --sidebar-accent: #2a2a28;
  --sidebar-accent-foreground: #f2f2ef;
  --sidebar-border: #2a2a28;
  --sidebar-ring: #6f6f69;
}

/* Raios de squircle (~1.7× o equivalente redondo) onde há suporte */
@supports (corner-shape: squircle) {
  :root {
    --r-sm: 0.75rem;    /* 12px */
    --r-md: 1.0625rem;  /* 17px */
    --r-lg: 1.625rem;   /* 26px */
  }
}

/* ───────── Tokens expostos ao Tailwind ───────── */
@theme inline {
  /* cores */
  --color-background: var(--background);
  --color-foreground: var(--foreground);
  --color-card: var(--card);
  --color-card-foreground: var(--card-foreground);
  --color-popover: var(--popover);
  --color-popover-foreground: var(--popover-foreground);
  --color-primary: var(--primary);
  --color-primary-foreground: var(--primary-foreground);
  --color-secondary: var(--secondary);
  --color-secondary-foreground: var(--secondary-foreground);
  --color-muted: var(--muted);
  --color-muted-foreground: var(--muted-foreground);
  --color-accent: var(--accent);
  --color-accent-foreground: var(--accent-foreground);
  --color-destructive: var(--destructive);
  --color-destructive-foreground: var(--destructive-foreground);
  --color-border: var(--border);
  --color-input: var(--input);
  --color-ring: var(--ring);
  --color-signal: var(--signal);
  --color-signal-foreground: var(--signal-foreground);
  --color-signal-soft: var(--signal-soft);
  --color-overlay: var(--overlay);
  --color-chart-1: var(--chart-1);
  --color-chart-2: var(--chart-2);
  --color-chart-3: var(--chart-3);
  --color-chart-4: var(--chart-4);
  --color-chart-5: var(--chart-5);
  --color-sidebar: var(--sidebar);
  --color-sidebar-foreground: var(--sidebar-foreground);
  --color-sidebar-primary: var(--sidebar-primary);
  --color-sidebar-primary-foreground: var(--sidebar-primary-foreground);
  --color-sidebar-accent: var(--sidebar-accent);
  --color-sidebar-accent-foreground: var(--sidebar-accent-foreground);
  --color-sidebar-border: var(--sidebar-border);
  --color-sidebar-ring: var(--sidebar-ring);

  /* fontes (variáveis criadas pelo next/font em app/layout.tsx) */
  --font-sans: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;
  --font-mono: var(--font-geist-mono), ui-monospace, monospace;
  --font-heading: var(--font-geist-sans), ui-sans-serif, system-ui, sans-serif;

  /* raios: só sm / md / lg / full. xl–4xl apontam para lg para neutralizar
     classes herdadas do base-luma (rounded-3xl, rounded-4xl…) */
  --radius-sm: var(--r-sm);
  --radius-md: var(--r-md);
  --radius-lg: var(--r-lg);
  --radius-xl: var(--r-lg);
  --radius-2xl: var(--r-lg);
  --radius-3xl: var(--r-lg);
  --radius-4xl: var(--r-lg);

  /* sombra */
  --shadow-card: var(--card-shadow);
}

@theme {
  /* escala de tipo (sobrescreve/adiciona aos padrões do Tailwind) */
  --text-2xs: 0.6875rem;          /* 11px: rótulos mono e badges */
  --text-2xs--line-height: 1;
  --text-xs: 0.75rem;             /* 12px */
  --text-xs--line-height: 1.4;
  --text-sm: 0.875rem;            /* 14px: texto padrão de UI, botões */
  --text-sm--line-height: 1.45;
  --text-base: 1rem;              /* 16px */
  --text-base--line-height: 1.5;
  --text-lg: 1.125rem;            /* 18px: lead de hero */
  --text-lg--line-height: 1.55;
  --text-xl: 1.375rem;            /* 22px: título de card/auth, logo */
  --text-xl--line-height: 1.3;
  --text-3xl: 2rem;               /* 32px: título de página */
  --text-3xl--line-height: 1.1;
  --text-display-sm: 2.625rem;    /* 42px: hero no mobile */
  --text-display-sm--line-height: 1.02;
  --text-display: 4rem;           /* 64px: hero no desktop */
  --text-display--line-height: 1.02;
  --text-readout: 7rem;           /* 112px: número da economia */
  --text-readout--line-height: 0.9;

  --leading-tight: 1.02;
  --leading-snug: 1.35;
  --leading-normal: 1.55;

  --tracking-display: -0.045em;   /* títulos ≥ 32px */
  --tracking-tight: -0.015em;     /* UI 14–22px */
  --tracking-label: 0.06em;       /* rótulos mono em caixa alta */

  /* layout */
  --container-app: 75rem;         /* 1200px → max-w-app */
  --spacing-gutter: 2rem;         /* 32px → px-gutter (desktop) */
  --spacing-section: 6rem;        /* 96px → py-section */

  /* animações */
  --animate-stripes: stripes 1s linear infinite;
  --animate-pulse-dot: pulse-dot 1.4s ease-in-out infinite;
  --animate-squish: squish 0.7s cubic-bezier(0.3, 1.6, 0.5, 1);
  --animate-caret: caret 1s step-end infinite;

  @keyframes stripes { to { background-position: 17px 0; } }
  @keyframes pulse-dot { 50% { opacity: 0.3; } }
  @keyframes squish {
    30% { transform: scale(1.12, 0.78); }
    60% { transform: scale(0.96, 1.06); }
  }
  @keyframes caret { 50% { opacity: 0; } }
}

@layer base {
  * {
    @apply border-border outline-ring/50;
  }
  /* squircle em tudo; o que é círculo/cápsula volta a ser redondo */
  @supports (corner-shape: squircle) {
    *, ::before, ::after { corner-shape: squircle; }
    .rounded-full { corner-shape: round; }
  }
  html {
    @apply font-sans antialiased;
  }
  body {
    @apply bg-background text-foreground;
  }
}

@layer utilities {
  /* listras de "máquina trabalhando" no indicador do Progress */
  .progress-striped {
    background-image: repeating-linear-gradient(
      -45deg,
      transparent 0 6px,
      color-mix(in oklab, var(--foreground) 10%, transparent) 6px 12px
    );
    background-size: 17px 17px;
    animation: var(--animate-stripes);
  }
  /* fundo pontilhado do Dropzone */
  .bg-dots {
    background-image: radial-gradient(
      color-mix(in oklab, var(--foreground) 9%, transparent) 1px,
      transparent 1.2px
    );
    background-size: 14px 14px;
    background-position: 7px 7px;
  }
  .label-mono {
    @apply font-mono text-2xs font-medium uppercase tracking-label text-muted-foreground;
  }
}

/* Relevo dos botões default e destructive (referência: botões da Cloudflare).
   Topo ~20% mais claro → cor base, borda mais escura (~30% no preto, ~12% no vermelho), brilho de 1px no topo,
   sombra curta embaixo. Hover clareia por filter; pressionado afunda.
   As sombras vão em --tw-inset-shadow / --tw-shadow para somar com o anel de foco
   (focus-visible:ring-3) do Button em vez de serem apagadas por ele. */
@utility btn-raised {
  background-image: linear-gradient(
    180deg,
    color-mix(in oklab, var(--primary) 82%, white) 0%,
    var(--primary) 100%
  );
  border-color: color-mix(in oklab, var(--primary) 70%, black);
  text-shadow: 0 1px 0 rgb(0 0 0 / 0.25);
  --tw-inset-shadow: inset 0 1px 0 rgb(255 255 255 / 0.18);
  --tw-shadow: 0 1px 2px rgb(0 0 0 / 0.18), 0 2px 6px -2px rgb(0 0 0 / 0.22);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow, 0 0 #0000),
    var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
  transition-property: filter, box-shadow, color, border-color;
  transition-duration: 150ms;
  &:hover { filter: brightness(1.12); }
  &:active {
    filter: none;
    --tw-inset-shadow: inset 0 1px 2px rgb(0 0 0 / 0.35);
    --tw-shadow: 0 0 #0000;
  }
}

@utility btn-raised-destructive {
  background-image: linear-gradient(
    180deg,
    color-mix(in oklab, var(--destructive) 80%, white) 0%,
    var(--destructive) 100%
  );
  border-color: color-mix(in oklab, var(--destructive) 88%, black);
  text-shadow: 0 1px 0 rgb(0 0 0 / 0.18);
  --tw-inset-shadow: inset 0 1px 0 rgb(255 255 255 / 0.26);
  --tw-shadow: 0 1px 2px color-mix(in oklab, var(--destructive) 30%, transparent),
    0 2px 6px -2px color-mix(in oklab, var(--destructive) 45%, transparent);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow, 0 0 #0000),
    var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
  transition-property: filter, box-shadow, color, border-color;
  transition-duration: 150ms;
  &:hover { filter: brightness(1.06) saturate(1.05); }
  &:active {
    filter: none;
    --tw-inset-shadow: inset 0 1px 2px rgb(0 0 0 / 0.28);
    --tw-shadow: 0 0 #0000;
  }
}

@utility btn-raised-signal {
  background-image: linear-gradient(
    180deg,
    color-mix(in oklab, var(--signal) 72%, white) 0%,
    var(--signal) 100%
  );
  border-color: color-mix(in oklab, var(--signal) 84%, black);
  /* texto escuro sobre amarelo: o relevo do texto é claro, não escuro */
  text-shadow: 0 1px 0 rgb(255 255 255 / 0.4);
  --tw-inset-shadow: inset 0 1px 0 rgb(255 255 255 / 0.55);
  --tw-shadow: 0 1px 2px color-mix(in oklab, var(--signal) 45%, black 10%),
    0 2px 6px -2px color-mix(in oklab, var(--signal) 60%, transparent);
  box-shadow: var(--tw-inset-shadow), var(--tw-inset-ring-shadow, 0 0 #0000),
    var(--tw-ring-offset-shadow, 0 0 #0000), var(--tw-ring-shadow, 0 0 #0000), var(--tw-shadow);
  transition-property: filter, box-shadow, color, border-color;
  transition-duration: 150ms;
  &:hover { filter: brightness(1.04) saturate(1.08); }
  &:active {
    filter: none;
    --tw-inset-shadow: inset 0 1px 2px color-mix(in oklab, var(--signal) 40%, black);
    --tw-shadow: 0 0 #0000;
  }
}

/* No escuro o default fica claro: sem sombra de texto escura e borda um pouco mais suave. */
.dark .btn-raised { text-shadow: none; border-color: color-mix(in oklab, var(--primary) 78%, black); }
.dark .btn-raised-destructive { text-shadow: none; }

@media (prefers-reduced-motion: reduce) {
  *, ::before, ::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

### 3.2 Fontes (`app/layout.tsx`)

```tsx
import { Geist, Geist_Mono } from "next/font/google"

const geistSans = Geist({ subsets: ["latin"], variable: "--font-geist-sans" })
const geistMono = Geist_Mono({ subsets: ["latin"], variable: "--font-geist-mono" })

// <html lang="pt-BR" suppressHydrationWarning className={cn(geistSans.variable, geistMono.variable)}>
// Remova Bricolage_Grotesque, Plus_Jakarta_Sans, JetBrains_Mono e a div com `bg-app-radial`.
```

Mude também `metadata.title` para `"Proteu"` e `lang` para `"pt-BR"`.

### 3.3 Tabela de tokens de cor

| Token (classe) | Claro | Escuro | Papel |
|---|---|---|---|
| `background` | `#F5F5F3` | `#0E0E0D` | fundo da página |
| `foreground` | `#111110` | `#F2F2EF` | texto principal |
| `card` | `#FFFFFF` | `#171716` | cards, painéis, inputs |
| `popover` | `#FFFFFF` | `#1C1C1B` | menus, dialogs |
| `primary` / `-foreground` | `#111110` / `#FFF` | `#F2F2EF` / `#111110` | botão principal, Step concluído |
| `secondary` | `#ECECE9` | `#242422` | botão/badge secundário |
| `muted` / `-foreground` | `#ECECE9` / `#6B6B67` | `#242422` / `#A1A19B` | trilhos, cabeçalho de tabela / texto secundário |
| `accent` | `#EFEFEC` | `#2A2A28` | hover de ghost/outline/nav |
| `destructive` | `#D3301F` | `#F0604D` | erro, falhou, excluir |
| `border` | `#E3E3DF` | `#2A2A28` | linhas finas, bordas de card |
| `input` | `#D8D8D3` | `#383835` | borda de input, barra "antes" |
| `ring` | `#9E9E98` | `#6F6F69` | anel de foco |
| `signal` / `-foreground` | `#FFD100` / `#111110` | igual | **a marca** (ver regra 2) |
| `signal-soft` | `#FFF6C7` | `#2E2706` | hover do Dropzone, linha destacada |
| `overlay` | preto 48% | preto 60% | fundo de Dialog/Sheet |

**Combinações proibidas:** texto `signal` sobre fundo claro (não passa em contraste) · `signal` como fundo de área grande · `muted-foreground` abaixo de 14px em texto longo.

### 3.4 Raios e cantos

| Classe | Squircle | Fallback redondo | Uso |
|---|---|---|---|
| `rounded-sm` | 12px | 7px | badges, chips, tile interno pequeno |
| `rounded-md` | 17px | 10px | botões, inputs, nav, miniaturas, tile de ícone |
| `rounded-lg` | 26px | 15px | cards, alerts, dialogs, dropzone, presets |
| `rounded-full` | círculo | círculo | avatar, ponto de status, marcador de Step, radio, barras de progresso, alça do Sheet, botão de play |

- **Cantos concêntricos:** um elemento dentro de outro usa o raio de fora menos o padding. Por exemplo, o trigger de Tab fica em `rounded-[calc(var(--radius-md)-3px)]` dentro de Tabs com `p-[3px]`.
- **Sheet de baixo (mobile):** `rounded-t-[calc(var(--radius-lg)*1.5)]`.
- Não use `rounded-xl`/`2xl`/`3xl`/`4xl` em código novo. Eles existem só para não quebrar o que já existe.

### 3.5 Tipografia

| Papel | Classes |
|---|---|
| Hero (desktop) | `text-display font-semibold tracking-display leading-tight` |
| Hero (mobile) | `text-display-sm font-semibold tracking-display leading-tight` |
| Título de página | `text-3xl font-semibold tracking-display` |
| Título de card / auth | `text-xl font-semibold tracking-tight` |
| Lead de hero | `text-lg leading-normal tracking-[-0.01em] text-muted-foreground max-w-[390px]` |
| Corpo / UI | `text-sm` (mobile: `text-base` em inputs, para evitar zoom no iOS) |
| Texto secundário | `text-sm text-muted-foreground` |
| Rótulo / eyebrow | `label-mono` (mono 11px caixa alta, tracking 0.06em, muted) |
| Número / medida | `font-mono tabular-nums` |
| Número grande (progresso) | `font-mono text-display font-medium tracking-[-0.06em] leading-[0.9] tabular-nums` |
| Economia (resultado) | `font-mono text-readout font-medium tracking-[-0.07em]` |

- Pesos: 400 corpo · 500 rótulos/botões/títulos pequenos · 600 títulos. Nunca 700+.
- Sem itálico. Sem serifa.

### 3.6 Espaçamento e layout

- Unidade base: 4px (escala padrão do Tailwind).
- **Container:** `mx-auto w-full max-w-app` (`AppMain`), dentro do card da página. Sem trilhos verticais: o card já enquadra.
- **Gutter:** `px-4` no mobile, `md:px-gutter` (32px) no desktop.
- **Moldura do app:** a sidebar do app (seção 6.1). As telas de acesso têm só uma barra com a logo (`AuthHeader`).
- **Breakpoints:** o design tem duas larguras, 390px (mobile) e 1440px (desktop). Tipo e gutter cortam em `md:` (768px). A sidebar fixa entra em `lg:` (1024px). O layout de duas colunas das telas **não usa a tela**: `AppMain` é um container (`@container`) e as colunas entram em `@4xl:` (896px de largura útil), porque a sidebar come 256px. Em 1440 a página tem 1174px (duas colunas); em 1024 tem 758px (uma coluna); com a sidebar recolhida em 1024, 1004px (duas).
- **Ritmo vertical do hero:** eyebrow → `mt-[22px]` título → `mt-[22px]` lead → `mt-12` lista/alerta.
- **Card:** padding `p-6` (padrão), `p-8` (auth), `p-0` (mídia/tabela). Separadores internos com `border-t` + `pt-[18px]`.

### 3.7 Elevação

- Só três: `shadow-card` em Card/Dialog/Popover, o anel de foco `ring-3 ring-ring/30` (botões `ring-ring/45`) e o relevo dos botões `default`/`destructive`/`signal` (`btn-raised`, `btn-raised-destructive`, `btn-raised-signal`). O relevo usa `--tw-shadow`/`--tw-inset-shadow`, então o anel de foco do Button soma com ele (não escreva `shadow-*` nesses botões, isso apaga o relevo).
- `outline`, `secondary`, `ghost` e `link` continuam **chapados**: o relevo marca só a ação principal, a destrutiva e o download.
- No escuro, `shadow-card` vira nada e a `border` separa as camadas.

### 3.8 Ícones

- lucide-react, traço 2 (padrão). Tamanhos: 16px (`size-4`) em botões e inputs, 18px em botões `lg`, 22px no tile do AuthHeading.
- Ícone sozinho precisa de `aria-label` no botão.
- Mapa: upload `Upload` · download `Download` · cancelar `X` · repetir `RotateCcw` · arquivo `Film` · sem conexão `WifiOff` · erro `CircleAlert` · aba aberta `AppWindow` · entrar `LogIn` · criar conta `UserPlus` · e-mail `Mail` · esqueci a senha `KeyRound` · nova senha `LockKeyhole` · busca `Search` · copiar `Copy` · mais ações `Ellipsis`.

---

## 4. Tema claro e escuro

- `next-themes` com `attribute="class"`, `defaultTheme="system"`, `enableSystem`. O `ThemeSwitch` existente continua.
- Tudo vem dos tokens da seção 3.1. Componentes não têm `dark:` com cor.
- **O que muda no escuro:**
  - O botão principal fica claro com texto escuro.
  - O Step concluído também fica claro.
  - O `destructive` clareia.
  - O Card perde a sombra.
  - O `signal-soft` vira um âmbar escuro.
- **O que não muda:** o amarelo `signal` e o texto escuro sobre ele. A logo segue o `currentColor` e, no escuro, o "o" em gota fica amarelo.
- Fotos e prévias de vídeo não recebem filtro.
- **Armadilhas do escuro (encontradas no canvas):**
  - Todo `bg-signal` leva `text-signal-foreground` junto. Sem isso, o texto herda `foreground`, que no escuro é claro, e some no amarelo (cápsula do título, Stat `signal`).
  - Sombra nunca usa `var(--foreground)` na cor: no escuro ela vira um brilho branco em volta do Card/Dialog. Use `rgb(17 17 16 / x)` ou `shadow-card`.
  - Fundo "suave" de status nunca mistura com `white`: use alfa (`bg-destructive/10 border-destructive/25`), que funciona sobre qualquer fundo.
  - Overlay de modal: `bg-overlay` (preto 50–60%), nunca `foreground` com alfa.
  - Selo de duração sobre vídeo: `bg-black/60 text-white`, fixo nos dois temas (fica sobre a imagem, não sobre a página).
- Teste cada tela nos dois temas antes de dar como pronta.

---

## 5. Componentes base (`components/ui/`)

Os arquivos atuais vêm do `base-luma` com raios exagerados (`rounded-3xl`/`4xl`), roxo e `shadow-lg`. Ajuste as classes para o que está abaixo, sem mudar a API (props e `data-slot`).

### 5.1 Button

```ts
const buttonVariants = cva(
  "group/button inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-md border border-transparent text-sm font-medium tracking-[-0.01em] whitespace-nowrap select-none outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/45 active:not-aria-[haspopup]:translate-y-px disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        // relevo: degradê + borda escura + brilho no topo (utilitário btn-raised, seção 3.1)
        default: "bg-primary text-primary-foreground btn-raised",
        signal: "bg-signal text-signal-foreground btn-raised-signal",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-[color-mix(in_oklab,var(--secondary),var(--foreground)_6%)]",
        outline:
          "border-border bg-card text-foreground shadow-[0_1px_1px_rgb(17_17_16/0.04)] hover:bg-accent aria-expanded:bg-accent",
        ghost: "text-foreground hover:bg-accent aria-expanded:bg-accent",
        destructive:
          "bg-destructive text-destructive-foreground btn-raised-destructive focus-visible:ring-destructive/30",
        link: "h-auto! px-0! text-foreground underline decoration-input underline-offset-4 hover:decoration-foreground",
      },
      size: {
        default: "h-9 px-3.5",
        sm: "h-8 gap-1.5 px-3 text-xs",
        lg: "h-11 px-5 text-base [&_svg:not([class*='size-'])]:size-4.5",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-11",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)
```

| Variante | Quando usar |
|---|---|
| `default` | a ação principal da tela ("Escolher arquivo", "Entrar", "Tentar de novo") |
| `signal` | **só** "Baixar vídeo" |
| `outline` | ação secundária ao lado da principal ("Comprimir outro", "Cancelar", "Entrar" no cabeçalho mobile, "Criar conta" na sidebar, "Continuar com Google") |
| `secondary` | ação neutra de baixa ênfase |
| `ghost` | ícones em linhas de tabela, "Copiar ID" |
| `destructive` | confirmar algo irreversível ("Sim, cancelar", "Excluir") |
| `link` | ação inline em texto ("Esqueci a senha", "Reenviar código", "Alterar") |

- Largura total: `className="w-full"`.
- **Mobile:** ações principais em `size="lg"` (44px de toque). Botões só com ícone ficam com pelo menos `icon-lg` no mobile.
- Remova `font-bold`, `text-white` e `shadow-lg` da versão atual.

### 5.2 Badge (status)

```ts
const badgeVariants = cva(
  "inline-flex h-[22px] w-fit shrink-0 items-center gap-1.5 rounded-sm border border-transparent px-2 font-mono text-2xs font-medium uppercase leading-none tracking-label whitespace-nowrap [&>svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border-border text-muted-foreground",
        signal: "bg-signal text-signal-foreground",
        destructive: "border-destructive/25 bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: { variant: "secondary" },
  }
)
// Ponto "ao vivo" para estados em andamento:
// <Badge variant="signal"><span className="size-1.5 rounded-full bg-current animate-pulse-dot" />Comprimindo</Badge>
```

O mapa de status está na seção 7.

### 5.3 Input

```
h-9 w-full min-w-0 rounded-md border border-input bg-card px-3 text-base md:text-sm text-foreground
placeholder:text-muted-foreground outline-none transition-[border-color,box-shadow]
focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/30
aria-invalid:border-destructive aria-invalid:ring-destructive/20
disabled:cursor-not-allowed disabled:opacity-50
```

- **Com ícone de busca:** `Search` em `absolute left-[11px] size-4 text-muted-foreground`, com o input em `pl-[34px]`.
- **Senha (`password-input.tsx`):** botão olho `absolute right-1 size-7 rounded-sm text-muted-foreground hover:bg-accent hover:text-foreground`, com o input em `pr-10`. Precisa de `aria-label="Mostrar senha"` / `"Ocultar senha"`.

### 5.4 Field (`field.tsx`)

- **Estrutura:** `Field` (`flex flex-col gap-2`) → linha do label (`flex items-center justify-between`), com `FieldLabel` em `text-sm font-medium` e uma ação opcional à direita (Button `link`, ex. "Esqueci a senha") → controle → `FieldDescription` (`text-xs text-muted-foreground`).
- **Erro:** `data-invalid` no Field, `aria-invalid` no Input e mensagem em `FieldError` (`text-xs text-destructive`). A mensagem substitui a dica e não fica embaixo dela.
- Campos empilhados com `gap-4`.

### 5.5 Card

```
rounded-lg border bg-card text-card-foreground shadow-card overflow-hidden
```

- Padding pelo `size`: `default` = `p-6` · `lg` = `p-8` (auth) · `flush` = `p-0` (vídeo, tabela).
- Troque o `rounded-4xl` / `ring-1` / `shadow-md` atuais pela linha acima.
- `CardTitle`: `text-xl font-semibold tracking-tight`. `CardDescription`: `text-sm text-muted-foreground`.

### 5.6 Progress (adicionar: `@base-ui/react/progress`)

| Parte | Classes |
|---|---|
| Trilho | `relative h-2 w-full overflow-hidden rounded-full bg-muted` (`size="sm"` → `h-1`) |
| Indicador | `h-full rounded-full transition-[width]` com cor pelo `tone` |

| `tone` | Cor | Uso |
|---|---|---|
| `default` | `bg-primary` | envio, cotas |
| `signal` | `bg-signal` | **compressão em andamento**, barra "depois" no resultado |
| `muted` | `bg-input` | barra de referência ("antes"), leitura parada |

- `striped`: adiciona `progress-striped` ao indicador enquanto o servidor trabalha.
- Barra indeterminada: se a API não mandar %, use o indicador com largura fixa de 38%, `progress-striped` e a animação `animate-indeterminate` que já existe.

### 5.7 Alert (adicionar: div simples, sem primitivo)

- **Contêiner:** `flex gap-3 rounded-lg border bg-card px-4 py-3.5`. Use `role="status"`, ou `role="alert"` para erro.
- **Conteúdo:**
  - ícone `size-4 mt-0.5 shrink-0`
  - título `text-sm font-medium tracking-tight`
  - descrição `mt-[3px] text-sm leading-snug text-muted-foreground`
  - ações `mt-3 flex flex-wrap gap-2`, com Buttons `sm`

| `variant` | Classes | Uso |
|---|---|---|
| `default` | como acima | orientação durante o processo ("Deixe esta aba aberta", "Sem conexão") |
| `muted` | `bg-muted border-transparent`, ícone `text-muted-foreground` | dica discreta, aviso de retenção 24h |
| `destructive` | `border-destructive/30 bg-destructive/5`, ícone e título `text-destructive` | erros ("Arquivo grande demais", "E-mail ou senha incorretos", falha de leitura) |

### 5.8 Tabs

| Parte | Classes |
|---|---|
| Lista | `inline-flex h-9 items-center gap-0.5 rounded-md bg-muted p-[3px]` (`w-full` + triggers `flex-1` para divisão igual) |
| Trigger | `h-full rounded-[calc(var(--radius-md)-3px)] px-3 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground` |
| Trigger ativo | `data-[selected]:bg-card data-[selected]:text-foreground data-[selected]:shadow-[0_1px_2px_rgb(17_17_16/0.06)]` |
| Contador opcional | `ml-1.5 font-mono text-2xs text-muted-foreground` |

Uso: filtros do Histórico (Todos · Prontos · Comprimindo · Falharam).

### 5.9 RadioGroup → PresetOption

Card clicável, um por preset da API (`LOW`/`MID`/`HIGH`), em grid de 3 colunas no desktop e empilhado no mobile.

| Parte | Classes |
|---|---|
| Label (o card) | `relative flex h-full cursor-pointer flex-col gap-1 rounded-lg border bg-card p-3.5 transition-[border-color,box-shadow] hover:border-ring` |
| Selecionado | `has-[[data-checked]]:border-foreground has-[[data-checked]]:shadow-[0_0_0_1px_var(--foreground)]` |
| Topo | `mb-2 flex items-center gap-2`: código `label-mono` (LOW/MID/HIGH) · selo opcional "Recomendado" (`rounded-[calc(var(--radius-sm)-3px)] bg-muted px-[5px] py-[3px] font-mono text-[10px] uppercase tracking-label`) · radio à direita |
| Radio | `ml-auto grid size-4 place-items-center rounded-full border border-input bg-card`. Marcado: `bg-foreground border-foreground`, com um ponto `size-1.5 rounded-full bg-signal` (um dos 3 usos do amarelo) |
| Título | `text-base font-semibold tracking-tight` |
| Descrição | `text-[13px] leading-snug text-muted-foreground` |
| Estimativa | `mt-auto pt-3.5`: barra `h-1 rounded-full bg-muted` com preenchimento `bg-input` (selecionado: `bg-foreground`) na largura do % estimado + legenda `font-mono text-2xs text-muted-foreground` ("≈ 35% do original") |

**Conteúdo:**

| Código | Título | Descrição | Estimativa |
|---|---|---|---|
| LOW | Máxima economia | Encolhe ao máximo. Bom pra WhatsApp, prévias e rascunhos. | ≈ 20% |
| MID (recomendado) | Equilibrado | Bem menor, sem perda visível. O ideal pra quase tudo. | ≈ 35% |
| HIGH | Máxima qualidade | Prioriza cada detalhe. Pra apresentações e publicação. | ≈ 60% |

### 5.10 InputOTP (`input-otp.tsx`, 6 dígitos)

| Parte | Classes |
|---|---|
| Layout | dois grupos de 3, separados por um traço `h-0.5 w-2.5 rounded-full bg-input` com `gap-2.5` |
| Slot | `relative grid h-14 w-[46px] place-items-center border-y border-r border-input bg-card font-mono text-xl tabular-nums` |
| Slot (cantos) | primeiro com `border-l rounded-l-md`, último com `rounded-r-md` |
| Ativo | `z-10 border-foreground ring-3 ring-ring/30` (primeiro do grupo: `border-l`). Vazio mostra um cursor `h-6 w-px bg-foreground animate-caret` |
| Erro | `aria-invalid` no root → slots `border-destructive text-destructive` |

### 5.11 Separator com rótulo

`flex items-center gap-3` → linha `h-px flex-1 bg-border` · rótulo `label-mono` ("ou") · linha.

### 5.12 AlertDialog (desktop) e Sheet de baixo (mobile)

| Parte | Classes |
|---|---|
| Overlay | `bg-overlay` |
| AlertDialog | `max-w-[440px] rounded-lg border bg-popover p-6 shadow-card`. Título `text-xl font-semibold tracking-tight` · descrição `text-sm text-muted-foreground` · ações `mt-6 flex justify-end gap-2` |
| Sheet (`side="bottom"`, mobile) | `rounded-t-[calc(var(--radius-lg)*1.5)] border-t bg-popover px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-3` · alça `mx-auto mb-4 h-1 w-10 rounded-full bg-input` · ações empilhadas `w-full size="lg"` |

- **Ordem das ações no AlertDialog:** primeiro a saída segura, por último a ação destrutiva, à direita.
- **Ordem das ações no Sheet:** a ação destrutiva em cima e a saída segura embaixo.
- Uso: "Cancelar a compressão?"

### 5.13 Tabela (Histórico desktop)

| Parte | Classes |
|---|---|
| Cabeçalho | `bg-muted/60`, `TableHead` com `label-mono h-10` |
| Linhas | `h-16 border-b`, hover `bg-accent/50` |
| Arquivo | `text-sm font-medium` + meta `font-mono text-2xs text-muted-foreground` |
| Tamanhos | `font-mono tabular-nums`, com uma mini-barra `h-1` mostrando o tamanho final em relação ao original |
| Status | Badge |
| Ações | Button `ghost size="icon-sm"` (`Download`) + `DropdownMenu` (`Ellipsis`: Copiar link, Excluir) |
| Rodapé | "Mostrando x de y" (`text-sm text-muted-foreground`) à esquerda, Pagination à direita (números em mono, página atual com contorno) |

### 5.14 Outros

| Componente | Especificação |
|---|---|
| Avatar | `size-8 rounded-full` |
| Skeleton | `rounded-md bg-muted animate-pulse` |
| Sonner (toast) | `bg-popover border shadow-card rounded-lg text-sm`, sem cor de marca. Erro com ícone `text-destructive`. Some sozinho após 5 s (botão de fechar continua) |
| DropdownMenu | `rounded-md border bg-popover p-1 shadow-card`. Item `rounded-sm px-2 h-8 text-sm hover:bg-accent`, item destrutivo `text-destructive` |
| Empty | ícone em tile `size-11 rounded-md border bg-background`, título `text-base font-semibold`, descrição muted, botão `default` |

---

## 6. Componentes de produto (`components/`)

Estes são composições sobre os componentes base. Cada um tem **um** arquivo e é reutilizado em todas as telas.

| Componente | Especificação |
|---|---|
| **Sidebar do app** | ver seção 6.1. Substitui o antigo cabeçalho (SiteHeader, NavLink) e o rodapé (SiteFooter). |
| **AuthHeader** (`components/auth/auth-header.tsx`) | só nas telas de acesso: `<header className="border-b">` → container `flex h-14 md:h-16 items-center px-4 md:px-gutter`: Logo · Button `outline size="sm"` `ml-auto` que leva à outra tela (em `/login` "Criar conta", em `/register` "Entrar"; nas telas de código e senha, nada). |
| **AppMain** | `<main className="@container mx-auto w-full max-w-app flex-1">`. É o container que decide as colunas da página (`@4xl:`). |
| **ToolLayout** (Início → Falhou, desktop) | `grid @4xl:grid-cols-[minmax(0,1fr)_minmax(0,1.08fr)] gap-14 px-gutter pt-[72px] pb-[88px] items-start`. Coluna esquerda `pt-5`: eyebrow `label-mono` → h1 hero → lead → conteúdo extra. Coluna direita: Card da ferramenta. Mobile: uma coluna, `px-4 pt-8 pb-10 gap-6`, hero em `text-display-sm`. |
| **GestureWord** | a palavra-gesto do título numa cápsula amarela achatada, que ecoa a logo. No máximo uma por tela, só no hero. `inline-block rounded-[.56em] bg-signal text-signal-foreground px-[.12em] pb-[.06em] mx-[.1em] origin-[50%_62%] [transform:scale(1.1,.8)]`. Início: "Dê outra **forma** aos seus vídeos." Pronto: "**75%** mais leve." (com `font-mono tracking-[-0.07em]`). |
| **Dropzone** (react-dropzone) | `group relative flex min-h-[232px] flex-col items-center justify-center gap-4 rounded-lg border-[1.5px] border-dashed border-input bg-card bg-dots px-6 py-8 text-center transition-colors hover:border-foreground hover:bg-signal-soft focus-visible:ring-3 focus-visible:ring-ring/45`. Emblema: `rounded-[calc(var(--radius-lg)+4px)] bg-card p-2.5 shadow-[0_0_0_1px_var(--border),0_6px_16px_-8px_rgb(17_17_16/0.25)] origin-bottom group-hover:animate-squish` com `<Logo size="mark" />`. Título `text-lg font-semibold tracking-tight` ("Arraste um vídeo aqui" / mobile `compact`, `min-h-[184px]`, `text-base`: "Toque para escolher um vídeo"). Dica `text-sm text-muted-foreground`. Formatos: `rounded-sm bg-card px-2 py-1 label-mono shadow-[0_0_0_1px_var(--border)]` ("MP4 · MOV · WEBM · MKV · AVI — até 500 MB". A pílula lista só os principais; a validação real continua sendo a lista `ALLOWED` de `lib/video.ts`). Arrastando por cima: mesmo visual do hover. Arquivo rejeitado: borda `border-destructive` + Alert destrutivo. |
| **FileSummary** | topo do card em todo estado em andamento. Tile `grid size-11 place-items-center rounded-md bg-muted text-muted-foreground` com `Film` · nome `text-base font-medium tracking-tight truncate` · meta `font-mono text-2xs text-muted-foreground` ("248,3 MB · video/mp4 · preset MID") · Badge de status à direita. Separado do resto por `border-b pb-5`. |
| **Readout** | o número ao vivo, um por tela. Linha `flex items-end justify-between gap-4`: número grande mono com `%` em `text-muted-foreground` + legenda `label-mono pb-1` ("4,2 MB/s · ~22 s restantes"). Barra embaixo (`mt-[18px]`): envio `Progress tone="default"`, compressão `tone="signal" striped`. `stale` (sem conexão): número `text-muted-foreground` e barra `muted`. |
| **CompressionSteps / Step** | lista `border-t pt-1.5` de 3 etapas: Vídeo enviado → Comprimindo → Pronto para baixar. Linha `flex items-center gap-3 py-2.5`: marcador `grid size-6 place-items-center rounded-full` · título `text-sm font-medium` + meta `text-xs text-muted-foreground` · valor `font-mono text-xs tabular-nums text-muted-foreground`. Marcador por estado na tabela abaixo. |
| **Stat** | rótulo `label-mono` sobre valor `font-mono text-2xl tabular-nums`. Três lado a lado em `grid grid-cols-3 rounded-md border` com divisórias `border-l`: Original · Comprimido · Economia. `tone="signal"` põe o número numa placa amarela (`bg-signal text-signal-foreground`), uma vez por tela. |
| **BeforeAfter** | `grid grid-cols-[56px_1fr] items-center gap-x-3 gap-y-2.5`: "ANTES" `label-mono` + Progress `muted` 100% / "DEPOIS" `label-mono text-foreground` + Progress `signal` na proporção final. |
| **ComparePreview** | topo do card do resultado (componente "Compare" do Doop): um quadro do vídeo, original à esquerda e, à direita, o mesmo quadro com a perda **aproximada** do preset (`PRESET_ENCODE` em `lib/video.ts`, não a saída real do worker). `group relative aspect-video overflow-hidden bg-muted`; o "depois" é recortado com `clip-path: inset(0 0 0 var(--pos))`. Divisória `w-0.5 bg-white` + alça `size-10 rounded-full bg-white` com `ChevronsLeftRight`, `scale-94` ao pressionar. A interação é o `Slider` do shadcn (Base UI) invisível por cima: arrastar, clicar em qualquer ponto, setas/Home/End. Tags `font-mono text-2xs uppercase` no topo: "ANTES 248,3 MB" (`bg-[rgb(17_17_16/.72)] text-white`, à esquerda) e "DEPOIS 61,9 MB" (`bg-white`, à direita). Pílula de duração `rounded-full` no canto inferior esquerdo, **sem play**. Sem badge "Pronto" (o eyebrow já diz). Branco/ink fixos: ficam sobre a foto, iguais nos dois temas. Sem quadro "depois", só o original; sem nenhum, placeholder `Film`. |
| **ListRow** | `flex items-baseline gap-4 border-b py-3.5 text-sm` (a lista tem `border-t`): índice `font-mono text-2xs text-muted-foreground` · rótulo · meta `ml-auto label-mono`. Usado no "como funciona" do Início e em listas chave/valor. |
| **FileCard** (Histórico mobile) | Card `p-4`: nome + Badge na mesma linha, meta mono, mini-barra com % de economia e ações (`Download` ghost + menu). |
| **AuthStage** | `<main className="mx-auto flex w-full max-w-app flex-1 justify-center md:border-x">` → coluna `flex w-full max-w-[480px] items-center px-10 py-24 max-md:items-start max-md:px-4 max-md:py-8`. Sem decoração lateral. |
| **AuthHeading** | `flex flex-col items-center text-center`: tile `mb-5 grid size-14 place-items-center rounded-md border bg-background` com ícone lucide 22px · título `text-xl font-semibold tracking-tight` · descrição `mt-1.5 max-w-[320px] text-sm text-muted-foreground`. **Todo card de acesso tem tile com o ícone da etapa, nunca a logo** (a logo já está no `AuthHeader`): Entrar `LogIn` · Criar conta `UserPlus` · Verificar e-mail `Mail` · Esqueci a senha `KeyRound` · Nova senha `LockKeyhole`. |

### 6.1 Sidebar do app (S4 inset)

Feita com o **Sidebar do shadcn** (`components/ui/sidebar.tsx`, `variant="inset"`, `collapsible="offcanvas"`), montado em `components/app-shell/`. Não reescreva a sidebar à mão. Ao adicionar componentes do shadcn, nunca use `--overwrite`: os arquivos de `components/ui/` são customizados. Ajustes feitos no componente: `cn` de `@/lib/utils`, corte em `lg` (`hooks/use-mobile.ts` em 1024px), `SidebarInset` como `div` (o `<main>` é o `AppMain`) e a gaveta mobile com 300px e o movimento abaixo. O token `--sidebar` aponta para `--muted`. Canvas: componentes `AppSidebar` (`cch4jc0xxa`) e `AppTopbar` (`c1pqz7o0xt`); telas 01, 09, C01, 15, 04 escuro; gaveta `X2tKwH25Bg`, `PHJJuvGcDF`, `9RJ-QC9-P8`.

**Onde aparece.** Nas telas do app, que ficam no route group `app/(app)/`: `/`, `/converter`, `/converter/[par]`, `/history`, `/help`, `/formats`. Fica fora das telas de acesso (`app/(auth)/`), que usam o `AuthHeader`.

**Desktop (a partir de `lg`, 1024px).** Grid `256px + minmax(0,1fr)` sobre `bg-muted`. A página fica num card inset à direita: margem de 10px (`my-2.5 mr-2.5`), `rounded-lg`, `border`, `shadow-card`, `bg-background` e `min-h-[calc(100dvh-20px)]`, com o `AppTopbar` no topo. A página rola no `body`. A sidebar é `sticky top-0 h-dvh`, e o pé dela fica no fim da tela, não da página.

**AppSidebar.** `bg-muted p-2.5 pb-3.5`, em coluna:
- **Logo:** linha `h-11 px-2.5` com `Logo size="sm"`, que leva ao início.
- **Conta** (`mt-1`). Sem conta (ou sessão anônima): `SidebarGuest`, um card `bg-card p-3.5` com hairline, título "Crie ou entre em sua conta", uma linha muted e os botões Entrar (`default`) e Criar conta (`outline`), `size="sm"` e largura total. Logado: `SidebarUser`, um card `bg-background p-2` com hairline, avatar de 28px, nome, e-mail e o botão de três pontos (`Ellipsis`, 28px, "Abrir menu da conta"). Ele abre o menu à direita, com nome, e-mail e "Sair da conta" (destrutivo). "Configurações" entra junto com a página.
- **Ferramentas** (`mt-[22px]`): Comprimir, Converter, e Recortar e Redimensionar desativados com a etiqueta "em breve".
- **Sua conta:** Histórico. Sem conta, fica desativado com a etiqueta "faça login". Ainda sem contagem: a API não devolve o total.
- **Pé** (`mt-auto pt-[22px]`, `nav aria-label="Ajuda"`): Como funciona, Formatos aceitos e o tema ("Tema escuro" com `Moon` ou "Tema claro" com `Sun`). O rótulo segue a classe `.dark`, sem depender de JS.
- O rótulo de grupo é `h-7 px-2 text-xs font-medium text-muted-foreground`.

**SidebarItem** (o `SidebarMenuButton` do shadcn com classes do canvas). `h-[34px] gap-2.5 rounded-md px-2 text-sm font-medium text-muted-foreground`, com ícone de 16px. Hover: `bg-accent text-foreground`. Pressionado: `bg-secondary`. **Ativo:** card branco com hairline (`bg-card text-foreground shadow-[0_0_0_1px_var(--color-border),0_1px_2px_rgb(17_17_16/0.05)]`) e `aria-current="page"`; `/converter/[par]` conta como Converter. A contagem fica à direita em mono `text-xs`. **Desativado:** `aria-disabled:opacity-70`, não clica, fica fora do tab e tem `role="link" aria-disabled="true"`. A etiqueta é um `SidebarMenuBadge` em forma de tag Geist (`rounded-sm border px-1.5 text-xs`); o nome vem com o texto da etiqueta em `sr-only`.

**AppTopbar.** `h-[60px] border-b pl-3.5 pr-4 gap-3`. Tem o botão `ghost icon` com `PanelLeft` ("Recolher menu"/"Mostrar menu", `aria-expanded`, `aria-controls="app-sidebar"`), um divisor `h-[18px] w-px bg-border` e o título da página em `text-sm font-medium`. Só aparece no desktop.

**Recolher.** O botão do topbar (`SidebarTrigger`) e `⌘B`/`Ctrl+B` escondem a sidebar inteira, que desliza para fora em 200ms (`offcanvas` do shadcn), enquanto o card cresce junto. A página ocupa a largura toda, com margem de 10px dos dois lados. O estado fica no cookie `sidebar_state` do shadcn (`true`/`false`), lido no servidor, para não piscar na primeira carga.

**Mobile (abaixo de `lg`).** Cabeçalho `h-14 border-b px-4` com logo, Entrar (`outline sm`, só sem conta) e o botão de menu (`ghost icon`, `Menu`) à direita. O botão abre a mesma `AppSidebar` na gaveta do shadcn (`Sheet`, `side="right"` no mobile) de 300px, com cantos arredondados só à esquerda e fundo `bg-overlay`. O X ocupa o lugar exato do botão de menu. A gaveta fecha pelo X, pelo fundo, pelo `Esc` e ao trocar de rota, e o foco volta ao botão de menu. Os itens têm alvo de toque de 44px.

**Movimento.** O recolher no desktop é o do shadcn (largura do espaço e posição da sidebar, 200ms). A gaveta entra com `translateX(100%) → 0` em 260ms, na curva `--ease-drawer`, e o fundo faz fade de 200ms. A saída é igual, ao contrário. Com `prefers-reduced-motion`, só fade. Não encurte: o usuário prefere movimento mais lento. O item ativo troca cor e fundo em 150ms. A sidebar e o topbar não têm animação de entrada.

**Acessibilidade.** `<aside>` com três `<nav>`: "Ferramentas", "Sua conta" e "Ajuda". O foco fica preso na gaveta aberta (Base UI).

**Marcadores do Step:**

| Estado | Marcador | Título |
|---|---|---|
| `done` | `bg-primary text-primary-foreground` + `Check` 12px | normal |
| `active` | `bg-signal text-signal-foreground` + spinner (`LoaderCircle animate-spin`) | normal |
| `pending` | `ring-[1.5px] ring-inset ring-input` | `text-muted-foreground` |
| `failed` | `bg-destructive text-destructive-foreground` + `X` | e valor em `text-destructive` |

---

## 7. Status da API → UI

| Status | Badge | Step ativo | Barra | Observação |
|---|---|---|---|---|
| `PENDING_UPLOAD` | `outline` "Enviando" | Vídeo enviado (`active`) | `Progress default` com % real do upload | Cancelar disponível |
| `QUEUED` | `outline` + ponto "Na fila" | Comprimindo (`active`) | `signal striped`, indeterminada | — |
| `PROCESSING` | `signal` + ponto "Comprimindo" | Comprimindo (`active`) | `signal striped` (indeterminada se a API não mandar %) | — |
| `COMPLETED` | `secondary` "Pronto" | todos `done` | `BeforeAfter` | botão `signal` "Baixar vídeo" + aviso de 24h |
| `FAILED` | `destructive` "Falhou" | etapa que parou `failed` | — | Alert destrutivo com o motivo + "Tentar de novo" |
| `EXPIRED` | `outline` "Expirado" | — | — | linha do Histórico esmaecida (`text-muted-foreground`), sem download |

> **Atenção:** o canvas mostra % e tempo restante na compressão (ex. "48%"). Se o SSE não envia progresso, mostre a barra indeterminada e troque o número grande por um texto de estado, sem inventar %.

---

## 8. Movimento

| Elemento | Animação |
|---|---|
| Hover do Dropzone | emblema faz `animate-squish` (0.7s, uma vez) |
| Progress em andamento | `progress-striped` (listras andando, 1s linear) |
| Badge ao vivo | ponto `animate-pulse-dot` (1.4s) |
| Step ativo | spinner `animate-spin` |
| OTP vazio ativo | cursor `animate-caret` |
| Hover/foco | `transition-colors` 150ms |
| Entrada de tela | fade + 4px de deslocamento, 150–200ms, ease-out (lib `motion`) |

- Nada de confete, rotação, bounce em texto ou parallax.
- `prefers-reduced-motion` desliga tudo (já está no `globals.css`).

---

## 9. Acessibilidade

- **Contraste:** texto ≥ 4.5:1 (os tokens já passam). Amarelo nunca carrega texto sozinho: o texto sobre o amarelo é sempre `signal-foreground`.
- **Foco visível:** em tudo que é clicável (`ring-3 ring-ring/45`). Não remova o outline sem pôr o anel.
- **Toque:** ≥ 44px no mobile (`size="lg"`, `icon-lg`).
- Inputs com label visível (nada de placeholder como label). Erros ligados por `aria-describedby`.
- Progresso com `role="progressbar"` + `aria-valuenow`. O status ao vivo fica em `aria-live="polite"`.
- Dialog e Sheet prendem o foco. Esc fecha e devolve o foco ao gatilho.
- Ícone sozinho sempre com `aria-label`. Imagem de prévia com `alt` descritivo.

---

## 10. Voz e textos (pt-BR)

- **Tom:** direto, curto, amigável, sem gíria de marca. Segunda pessoa ("seu vídeo").
- **Não use mais "squish", "espremer" ou "espremendo".** Use "comprimir", "comprimindo", "transformar".
- **Títulos de hero:** frase curta com ponto final ("Enviando seu vídeo.", "Comprimindo seu vídeo.", "Não deu pra comprimir.").
- **Erros:** diga o que aconteceu e o que fazer ("Ele pode estar corrompido ou incompleto. Exporte o vídeo de novo, em MP4, e envie outra vez.").
- **Números:** vírgula decimal e espaço antes da unidade ("248,3 MB", "~22 s").

Textos de referência por tela:

| Tela | Eyebrow | Título | Lead / extra |
|---|---|---|---|
| Início | GRÁTIS · RÁPIDO · SEM MARCA D'ÁGUA | Dê outra **forma** aos seus vídeos. | Comprima qualquer vídeo e baixe na hora! Sem perder a qualidade que realmente importa. · ListRow 01 Escolha o vídeo / 02 Escolha o nível de compressão / 03 Baixe o resultado · "Até 500 MB sem conta. **Faça login** para mais funcionalidades." |
| Arquivo grande demais | — | igual ao Início | Alert destrutivo no card: o arquivo passou de 500 MB, com sugestão (entrar ou escolher outro) |
| Enviando | PASSO 2 DE 3 · ENVIO | Enviando seu vídeo. | Assim que ele chegar no servidor, a gente começa a comprimir. · Alert "Deixe esta aba aberta" |
| Comprimindo | PASSO 2 DE 3 · COMPRESSÃO | Comprimindo seu vídeo. | Leva só alguns instantes. |
| Sem conexão | PASSO 2 DE 3 · COMPRESSÃO | Comprimindo seu vídeo. | Sua internet caiu, mas o vídeo já está com a gente e continua sendo comprimido. · Alert "Sem conexão" + "Tentar agora" |
| Cancelar | — | (Dialog) Cancelar a compressão? | O vídeo enviado é descartado e você vai precisar enviar de novo. · "Continuar comprimindo" / "Sim, cancelar" |
| Pronto | PRONTO · PRESET MID | **75%** mais leve. | **ferias-praia.mp4** foi de 248,3 MB para 61,9 MB. · "Baixar vídeo" (signal) + "Comprimir outro" (outline) · aviso "Disponível por 24h" |
| Falhou | FALHOU · PRESET MID (em `text-destructive`) | Não deu pra comprimir. | O envio funcionou, mas a compressão parou no caminho. Veja o motivo e tente de novo. |

> **Decisão do redesign:** as telas do processo (Enviando, Comprimindo, Sem conexão, Cancelar, Pronto, Falhou) **não** mostram a lista de passos 01–03 nem o convite de login. O card com o progresso já conta o andamento. A lista aparece só no Início e em Arquivo grande demais.

**Auth** (card `size="lg"` no AuthStage; link de troca embaixo do card, centralizado, `text-sm text-muted-foreground` com link sublinhado):

| Tela | Título | Descrição | Conteúdo |
|---|---|---|---|
| Entrar | Entrar no Proteu | Bom te ver de novo. Use seu e-mail ou o Google. | "Continuar com Google" (outline) · Separator "ou" · E-mail · Senha (ação "Esqueci a senha") · "Entrar" · embaixo "Ainda não tem conta? Criar conta" |
| Criar conta | Criar sua conta | — | Google · ou · Nome · E-mail · Senha (dica "8 caracteres ou mais") · "Criar conta" · "Já tem conta? Entrar" |
| Verificar e-mail | Verifique seu e-mail | Enviamos um código de 6 dígitos para **e-mail** (link "Alterar") | InputOTP · "Verificar" · "Reenviar código" |
| Esqueci a senha | Esqueceu a senha? | Mandamos um código para o seu e-mail. | E-mail · "Enviar código" · "Voltar para entrar" |
| Redefinir senha | Crie uma nova senha | — | Código (InputOTP) · Nova senha · Confirmar senha · "Salvar senha" |

**Erros de auth:**

| Erro | Onde aparece | Texto |
|---|---|---|
| Login | Alert destrutivo no topo do card + campo senha em erro | "E-mail ou senha incorretos" |
| E-mail em uso | FieldError no campo | "Este e-mail já tem uma conta. Entre com ele ou use outro." |
| Senha curta | FieldError no campo | "A senha precisa ter 8 caracteres ou mais." |
| Código errado | OTP em erro | "Código incorreto. Confira e tente de novo." + "Reenviar código" |
| E-mail inválido | FieldError no campo | "Digite um e-mail válido, como voce@email.com." |
| Senhas diferentes | FieldError no campo | "As senhas não coincidem." |

---

## 11. Checklist de migração (ordem sugerida)

1. `globals.css` (seção 3.1) + fontes Geist em `layout.tsx`. Remover `bg-app-radial`, `coral`, `gold`, `font-heading` Bricolage.
2. `components/logo.tsx` (seção 1). Apagar `public/logo/light.svg` e `dark.svg` se não forem usados em outro lugar. Atualizar `favicon.ico` e o título "Proteu".
3. Componentes base: Button, Badge, Input, password-input, Field, Card, Tabs, radio-group, input-otp, separator, alert-dialog, sheet, table, dropdown-menu, skeleton, sonner, empty. Adicionar Progress e Alert.
4. Sidebar do app (seção 6.1), AuthHeader e AppMain.
5. Fluxo de compressão: ToolLayout, Dropzone, PresetOption, FileSummary, Readout, CompressionSteps, Stat, BeforeAfter, ComparePreview.
6. Histórico: tabela (desktop) e FileCard (mobile), Tabs de filtro, busca, paginação, estado vazio, "Expirado".
7. Auth: AuthStage + AuthHeading em todas as telas, com estados de erro.
8. `/formats` e `/help`: mesmos componentes (ListRow, Card, Alert muted), sem estilo próprio.
9. Varredura final:
   - `grep` por `#`, `oklch(`, `purple`, `violet`, `coral`, `gold`, `rounded-3xl`, `rounded-4xl`, `shadow-lg`, `font-bold`, `font-heading`, `squish`, `espremer` em `app/` e `components/`.
   - Testar cada tela em 390px e 1440px, nos temas claro e escuro.

**Pronto quando:**
- Nenhum valor literal de cor sobra fora do `globals.css`.
- O amarelo aparece no máximo ~3 vezes por tela.
- Todo botão é `<Button>`.
- Os dois temas passam no contraste.
- O foco é visível em tudo.

---

## 12. Referência: telas no Doop

Canvas `hLcPE-LTNr`. Com o Doop MCP, `get_frame_screenshot(frame_id)` mostra a tela e `get_frame(frame_id)` traz o HTML.

| # | Tela | Desktop | Mobile |
|---|---|---|---|
| 01 | Início | `6vk1LiOd0m` | `7AOXL7_vkr` |
| 02 | Arquivo grande demais | `3gsKPxziAD` | `jHpSv6N9LI` |
| 03 | Enviando | `GlnARMgtuJ` | `Sve3_WPc1w` |
| 04 | Comprimindo | `JGyo8hrN1i` | `0MUzOt2v0i` |
| 05 | Comprimindo · sem conexão | `X-Hbdwo8tI` | `DiTSKQHmJv` |
| 06 | Cancelar compressão | `5lZp4lAsIW` | `tIj4uXLkUm` |
| 07 | Pronto | `UGE_5DsUo0` | `PsoSZ2AaoD` |
| 08 | Falhou | `W7yCf8wg2l` | `7DiW4Psh8L` |
| 09 | Histórico (logado) | `k0AdW3hwCA` | `jyM-TSJjvp` |
| 10 | Entrar | `QBxlIZ8V1F` | `RzeE4g_cC2` |
| 10.1 | Entrar · e-mail ou senha incorretos | `divK8ewyFa` | `vMtyB6DSac` |
| 11 | Criar conta | `AdMWzYhbP5` | `xije1eUx6I` |
| 11.1 | Criar conta · e-mail em uso e senha curta | `hl03LlHKcN` | `vD-FlPI10U` |
| 12 | Verificar e-mail (OTP) | `XeD5e15erm` | `S3YV5p0G6G` |
| 12.1 | Verificar e-mail · código incorreto | `1xwZaKmrJa` | `-TInxPyuo_` |
| 13 | Esqueci a senha | `RjekV-ZPGX` | `dQ4H9eGnWa` |
| 13.1 | Esqueci a senha · e-mail inválido | `0dkD7N4RXr` | `gtsRpamaY2` |
| 14 | Redefinir senha | `DkzWOmDrEl` | `M2NY5r07pY` |
| 14.1 | Redefinir senha · senhas não coincidem | `ZeWpo6CJYk` | `u_p3GDPqvY` |

Logo (5 direções; a escolhida é a 04 "Gota", que substituiu a 01 "Bloco"): página "Proteu — Logo", frame `p8daneGXSR`.
