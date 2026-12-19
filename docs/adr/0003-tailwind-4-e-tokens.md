# ADR 0003 — Tailwind 4 com tokens em `@theme`; tema escuro único

- Status: aceito · Data: 2026-12-18

## Decisão
- Tailwind 4.3.5 (`@tailwindcss/postcss`). Tokens de cor, raio, sombra, espaçamento e tipografia em `@theme` (`src/app/globals.css`).
- A escala de fonte é sobrescrita para que `text-xs` = 13px (nada menor no projeto).
- CSS próprio em `@layer components` só para anéis SVG, `<dialog>`, mesh gradient, borda iridescente e impressão.
- Fontes Manrope e JetBrains Mono via `next/font/google` (self-hosted no build).
- `color-scheme: dark` fixo. Vidro só em cartões, nunca em folha de página inteira.

## Alternativas
CSS Modules: isolamento bom, mas sem convenção local e com duplicação de tokens.

## Consequências
Um teste varre `src/**/*.{css,tsx}` contra fontes < 13px e verifica o contraste AA dos pares de tokens.

## Atualizações
- 2026-12-18 (fechamento, agente 8):
  - O código inline usa `font-size: max(0.92em, 0.8125rem)`, para nunca computar abaixo de 13px dentro de `text-xs`/`text-sm` (05 #7).
  - O e2e (`e2e/export.spec.ts`) mede a fonte **computada** em 10 rotas × 360/700/1280, porque o teste estático de tokens não pega unidades `em`.
