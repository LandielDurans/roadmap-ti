# ADR 0001 — Export estático com assets relativos

- Status: aceito · Data: 2026-12-18 · Autor: dev-arquiteto (pipeline, agente 2)

## Contexto
O app precisa rodar em dois destinos: a Vercel e a pasta `out/` publicada num **subcaminho desconhecido**, sob CSP e dentro de um iframe sandbox. O `next build` com `output: 'export'` emite `/_next/...` absoluto. O `basePath` exige caminho conhecido e o `assetPrefix` aceita só URL absoluta ou caminho a partir da raiz.

## Decisão
- `output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`, sem `basePath` e sem `assetPrefix`.
- O `build` executa `next build && node scripts/relativize-export.mjs`. O script reescreve `/_next/` para `./_next/` no HTML/JS/TXT (prefixo `../` conforme a profundidade) e para caminho relativo ao arquivo nas `url()` dos CSS. Também relativiza arquivos da raiz (`/icon.svg`). É idempotente.
- Gate: `scripts/verify-export.mjs` (varredura estática + servidor em `/x/y/` resolvendo todos os assets) e `e2e/export.spec.ts` (Playwright em subdiretório e em iframe sandbox, com zero erro de console).
- Uma rota só, sem chunks dinâmicos (ADR 0006), para minimizar caminhos montados em runtime.

## Alternativas
- `basePath` fixo: descartado (o caminho é desconhecido).
- HTML único com tudo embutido: descartado agora (perde o Next "de verdade"; continua viável como saída extra no futuro).

## Consequências
- A premissa do host passa a ser: `index.html` servido numa URL terminada em `/` ou em `/index.html`.
- Uma mudança no formato do Next pode exigir ajuste no `relativize-lib`; o verificador detecta.
- 🔍 Confirmar no deploy (decisão humana) que a Vercel publica o `out/` pós-processado; se não, usar o preset "Other" com `out`.

## Atualizações
- 2026-12-18 (fechamento, agente 8), sobre o que a execução (04) acrescentou:
  - `relativize-lib.mjs` também reescreve o payload RSC (`self.__next_f`) e o `TURBOPACK_CHUNK_BASE_PATH` (04 §5, bug 1).
  - Há boundaries próprios `src/app/error.tsx` e `src/app/global-error.tsx`, em pt-BR, com link relativo `./#inicio`. A string `location.href="/"` continua no chunk do framework, mas não é mais renderizada (04, rodada 2, #20).
  - O clipboard consulta a Permissions Policy antes de chamar a API, para não gerar `console.error` no iframe sandbox (04 §4.14).
  - Num iframe sandbox sem CORS, as fontes self-hosted caem para as fontes do sistema. Decisão registrada no [RUNBOOK](../RUNBOOK.md) §3.4: aceitar esse fallback (achado #8 do 05). Trocar para Google Fonts direto exige ADR novo.
  - A conferência da Vercel com o `out/` pós-processado (🔍 acima) continua pendente do primeiro deploy, que é decisão humana. A configuração e a conferência estão no RUNBOOK §3.5 e §4 (sem `vercel.json`).
