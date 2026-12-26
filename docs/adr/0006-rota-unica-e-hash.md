# ADR 0006 — Rota única e navegação por `#hash`

- Status: aceito · Data: 2026-12-18 · Substituído em parte pelo [ADR 0011](0011-aulas-sob-demanda-e-pratica.md): `import()` está liberado para aulas e motores, e o tópico virou página

## Decisão
- Só existe `app/page.tsx` (`/`). As views são escolhidas por hash simples (`#roadmap`, `#topico-<id>`, `#projeto-<id>`, `#termo-<id>`); nunca `#/x` nem query.
- O roteador usa `useSyncExternalStore` sobre `hashchange`, com snapshot de servidor `inicio`.
- `next/link`, `next/navigation`, `next/dynamic`, `next/image` e `next/script` são bloqueados por `noRestrictedImports` no Biome. Eles geram navegação RSC, chunks dinâmicos ou URLs absolutas, que quebram no subcaminho e no iframe.

## Consequências
Deep links funcionam em qualquer host estático. Os filtros não persistem na URL (aceito, como na v1).

## Atualizações
- 2026-12-18 (fechamento, agente 8):
  - Foi acrescentada a rota `#pergunta-<id>`, que abre uma pergunta na tela Carreira a partir da busca (04 §4.9).
  - O hash é normalizado com `trim().toLowerCase()` antes de casar a rota (05 #18).
  - Fechar um drawer aberto por navegação interna usa `history.back()`. Aberto por link direto, usa `location.replace` (05 #14).
  - O skip-link é um `<button>` que foca o `<main>`, para não alterar o hash (04 §4.13).
