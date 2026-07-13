# SiteScope

> Understand any website in seconds.

SiteScope analisa um website e gera um **relatório visual** sobre seu design, estrutura e tecnologias — centralizando num só lugar informações que normalmente ficam espalhadas entre Lighthouse, BuiltWith, WhatFont e DevTools.

Feito para desenvolvedores, designers, agências, freelancers e estudantes que precisam entender rapidamente como um site foi construído.

## Status — V1 (MVP)

Esta versão valida a **experiência do produto** com um fluxo único:

```
Home  →  Analyze (loading)  →  Report
```

Sem login, sem banco de dados, sem cobrança, sem histórico, sem IA.

> [!NOTE]
> **Os dados do relatório são mockados de forma determinística.** A análise ainda não acessa o site real — o relatório (cores, tipografia, stack, métricas, score) é gerado a partir de um hash da URL, então a mesma URL sempre produz o mesmo resultado. A extração real fica para a V2. Toda a lógica está isolada em [`src/lib/mock.ts`](src/lib/mock.ts).

## Stack

- [Next.js](https://nextjs.org) (App Router) + React + TypeScript
- [Tailwind CSS](https://tailwindcss.com) v4
- [shadcn/ui](https://ui.shadcn.com)
- [Framer Motion](https://www.framer.com/motion/)

## Rodando localmente

```bash
npm install
npm run dev
```

Abra [http://localhost:3000](http://localhost:3000).

## Estrutura

```
src/
  app/
    page.tsx              # Home
    analyze/page.tsx      # Loading
    report/page.tsx       # Report
    api/analyze/route.ts  # POST /api/analyze (mockado)
  components/
    layout/               # Navbar, Footer
    report/               # Seções do relatório
    ui/                   # Primitivos (shadcn) + Section, ColorSwatch
  lib/
    mock.ts               # Gerador determinístico do SiteReport
    constants.ts          # Catálogos (paletas, fontes, stacks, etc.)
  types/
    report.ts             # Interface SiteReport
```

Todo o relatório depende de um único objeto [`SiteReport`](src/types/report.ts).

## Roadmap

- **V2** — substituir o mock pela análise real (fetch de HTML/CSS, extração de cores, tipografia e stack).
