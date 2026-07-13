@AGENTS.md

# SiteScope V1 — Documento de Contexto

## Visão Geral

SiteScope é uma ferramenta que analisa qualquer website e gera um relatório visual sobre seu design, estrutura e tecnologias utilizadas.

**Objetivo:**
- Centralizar informações que hoje estão espalhadas em ferramentas como Lighthouse, BuiltWith, WhatFont e DevTools.
- Ajudar desenvolvedores, designers, freelancers e agências a entender rapidamente como um site foi construído.

## Público-alvo

- Desenvolvedores
- Designers
- Agências
- Freelancers
- Estudantes

## Objetivo da V1

Criar uma experiência extremamente polida com apenas um fluxo: **Home -> Analyze -> Loading -> Report**

Sem:
- Login
- Banco de dados
- Cobrança
- Histórico
- IA

O foco é validar a experiência do produto.

## Fluxo

### 1. Home

- Logo SiteScope
- Headline: "Understand any website in seconds."
- Campo para URL
- Botão Analyze

### 2. Loading

Etapas visuais:
- Opening website…
- Capturing HTML…
- Reading CSS…
- Extracting colors…
- Finding typography…
- Finding spacing…
- Detecting framework…
- Generating report…

### 3. Report

**Hero**
- Nome do site
- Favicon
- Domínio
- Screenshot
- Framework principal
- Score

**Colors**
- Cor primária
- Secundária
- Background
- Texto
- Accent
- Clique copia HEX

**Typography**
- Família
- Pesos
- Escalas

**Spacing**
Mostrar escala predominante: 4 / 8 / 16 / 24 / 32 / 48 / 64

**Border Radius**
Valores utilizados

**Shadows**
Sombras detectadas

**Components**
Detectar: Navbar, Hero, Cards, Footer, FAQ, Accordion, Pricing, Forms, Sidebar, Tables, Buttons, Modal, Carousel

**Stack**
Detectar: React, Next.js, Tailwind, Cloudflare, Vercel, Google Analytics, Framer Motion

**Responsive Preview**
Screenshots: Desktop, Tablet, Mobile

**Metrics**
Quantidade de: Links, Botões, Inputs, Scripts, SVGs, Imagens

**Estrutura**
Representação simples: Header → Hero → Features → Testimonials → FAQ → Footer

## Design

**Referências:** Stripe, Linear, Vercel, Resend, Clerk, Raycast

**Características:**
- Fundo escuro
- Muito espaço em branco
- Bordas discretas
- Tipografia Inter
- Aparência premium

**Componentes de UI:**
- Button
- Card
- Badge
- Section
- ColorSwatch
- Progress
- Accordion
- Tooltip
- Navbar
- Footer

## Tecnologias

**Frontend:**
- Next.js
- React
- TypeScript
- Tailwind CSS
- shadcn/ui
- Framer Motion

**Backend V1:**
- Apenas endpoint `POST /api/analyze`
- Pode retornar dados mockados

## Estrutura sugerida

```
src/
  app/
    page.tsx
    analyze/page.tsx
    report/page.tsx
  components/
    layout/
    report/
    ui/
  lib/
    mock.ts
    constants.ts
  types/
```

## Interface principal

Todo o relatório deve depender de um único objeto `SiteReport` contendo:
- site
- colors
- typography
- spacing
- radius
- shadows
- components
- stack
- screenshots
- metrics

## Filosofia

O objetivo do SiteScope não é apenas analisar sites.

É demonstrar capacidade de construir um produto profissional, com excelente UX, arquitetura organizada e experiência refinada.

Toda decisão deve responder: **"Isso ajuda o usuário a entender melhor como um site foi construído?"**

Se não ajudar, fica para versões futuras.
