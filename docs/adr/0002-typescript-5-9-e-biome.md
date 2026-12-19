# ADR 0002 — TypeScript 5.9.3 + Biome 2.6.11

- Status: aceito · Data: 2026-12-18

## Contexto
O TS estável é o 7.1.2, mas o typescript-eslint 8 não aceita TS 7 (Livro de Ocorrências `typescript-eslint-peer-ts7`). O Next 16 removeu o `next lint`. O `next build` e o Vite/Vitest usam a API JS do compilador.

## Decisão
TypeScript **5.9.3** (exato) + **Biome 2.6.11** para lint e format. `tsconfig` strict + `noUncheckedIndexedAccess`. Scripts `lint = biome check .` e `typecheck = tsc --noEmit`.

## Alternativas
- TS 7.1 + Biome: viável no lint, mas sem build Next 16.5 comprovado localmente.
- TS 5.9 + ESLint 10 + typescript-eslint: mais dependências e configuração, sem ganho para este app.

## Consequências
Combinação já validada localmente (`projeto-irmão-A`). Migrar para TS 7 exige um ADR novo após `npm run check` verde.

## Atualizações
- 2026-12-18 (fechamento, agente 8): o `biome.json` usa `"preset": "recommended"`, porque `recommended: true` está depreciado no 2.6. `docs/` e `referencias/` ficam fora do lint (04 §4.11).
