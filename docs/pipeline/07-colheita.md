# 07 · Colheita (Agente 7, dev-colheita)

Data: 2026-12-18 · Destino: Livro de Ocorrências do vault (`03 - Recursos/Livro de Ocorrencias - Engenharia.md`). Não alterei código nem outros docs.

**Status: 🟢.** Total 12 · 10 novas · 1 incrementada · 1 reforço sem incremento · Erros 0. Na 2ª passada, pedida pelo orquestrador, entraram mais 2 entradas novas.

Fontes:
- `04-execucao.md`: §5 (bugs difíceis) e rodada 2.
- `05-auditoria.md`: achados #1, #5, #7, #14 e #20, mais a revalidação (N1).
- `01`/`02`: risco do `/_next/` absoluto e a decisão por Biome.

Antes de gravar, conferi cada evidência no repositório (`arquivo:linha` e teste). Nenhuma entrada traz caminho pessoal, token ou e-mail. As referências usam caminhos relativos ao projeto.

## Entradas novas (Ocorrências: 1)

| Chave | Status | Evidência conferida |
|---|---|---|
| `next-export-subcaminho-next-absoluto` | ✅ | `scripts/relativize-lib.mjs:6,59`, `relativize-lib.test.mjs:21` (RSC escapado), `verify-export` (158/158), string `TURBOPACK_CHUNK_BASE_PATH?…:"./_next/"` no chunk de `out/`. A Vercel ficou como 🔍 |
| `iframe-sandbox-opaco-fontes-cors` | ✅ | `scripts/serve-out.mjs:41` (`NO_CORS_BASE`/`cors`), `e2e/host.html:16`, `e2e/export.spec.ts:279`. O teste sem ACAO exige falha de `.woff2`, o que funciona como controle negativo permanente |
| `clipboard-permissions-policy-loga-no-sandbox` | ✅ | `src/infrastructure/browser/clipboard.ts:12`, `e2e/export.spec.ts:273`. Não há controle negativo isolado registrado |
| `hash-router-fechar-detalhe-historico` | ✅ (b) / 🔍 (a) | `src/components/App.tsx:80,91`, `e2e/export.spec.ts:131`. A guarda contra a corrida com o "voltar" não tem teste dedicado |
| `debounce-local-perde-edicao-no-unload` | ✅ | `TopicDrawer.tsx:48`, `ProgressProvider.tsx:136`, `views.test.tsx:70` (falha sem a correção), `ProgressProvider.test.tsx:90`, `e2e/export.spec.ts:112`. Revalidação: 3/3 |
| `persister-snapshot-sobrescreve-estado-adotado` | ✅ (pela semântica do código) | `persistence.ts:255` (o `pending` é um snapshot), `ProgressProvider.tsx:182` (`adopt`), `ProgressProvider.test.tsx:141`. Inclui a ressalva N1, ainda aberta |
| `user-event-setup-sobrescreve-clipboard` | ✅ | `views.test.tsx:106` e `@testing-library/user-event/dist/esm/setup/setup.js:56` (`attachClipboardStubToView`) |
| `fonte-em-relativa-abaixo-do-minimo` | ✅ | `src/app/globals.css:366`, `e2e/export.spec.ts:41` (`smallFonts`). A auditoria mediu 12,88 e 12,71px |

## 2ª passada (orquestrador): Rodada 3 do 04 e 08-fechamento

| Chave | Status | Evidência conferida |
|---|---|---|
| `claude-page-host-rejeita-prefixo-underscore` | ✅ | Erro HTTP 400 do host registrado na Rodada 3 do 04. Código e testes: `scripts/claude-page-lib.mjs:33,76`, `package-claude-page.mjs`, `verify-claude.mjs`, `claude-page-lib.test.mjs:55,61` (controles negativos), `e2e/claude-page.spec.ts`, `dist-claude/` no `.gitignore`. Liguei com `next-export-subcaminho-next-absoluto` nos dois sentidos: uma linha "Relacionada" na entrada antiga e a menção na nova. O caso de chunk com `_` no meio ficou como 🔍 |
| `biome26-formata-markdown` | ✅ | `08-fechamento.md` (verificação do README, §4). Reproduzi: `npx biome format --stdin-file-path=x.md` trocou `*` por `-`. `biome.json` só exclui `docs/` e `referencias/`; `lint` = `biome check .` |

## Incrementada

| Chave | Antes → depois | O que foi complementado |
|---|---|---|
| `keyframe-escala-encolhe-alvo` | 1 → **2**, Última vez 2026-12-18 | Desta vez a animação era só `translateY`, sem `scale`, o que enfraquece a hipótese do `scale`. Registrei a solução robusta: esperar `getAnimations().finished` das animações finitas (`e2e/export.spec.ts:30`). O mecanismo exato segue 🟡/🔍 |

## Reforço sem incremento

- `typescript-eslint-peer-ts7`: o projeto **evitou** o problema por decisão de arquitetura (Biome 2.6.11 + TypeScript 5.9.3, `02-arquitetura.md:9`). Anotei a alternativa em "Como evitar". O contador e a data não mudaram, porque não houve nova ocorrência.

## Avaliados e não registrados

| Item | Motivo |
|---|---|
| Chips com `white-space: nowrap` estourando a largura (04 §5.4) | Correção trivial de CSS. A lição (e2e de overflow com controle negativo) já está coberta por entradas existentes |
| Scan de a11y com falso positivo em comentários (04 §5.7) | Problema local do próprio teste; já tem controle negativo em `a11y-tokens.test.ts:134` |
| `ls` (alias de `eza`) trava sem TTY (04 §5.9) | 🔍 Não reproduzido: nesta sessão `ls` respondeu normalmente. Fica para um registro futuro, se voltar a acontecer |
| Metadata API reordenando o `<head>` (04 §4.12) | Sem evidência reproduzível, só a afirmação do executor |
| Resultado de `writeKey(_corrupt)` ignorado (05 #2) | Regra de negócio específica deste app, encontrada por leitura de código, sem pegadinha de SDK ou ambiente |
| Flash da Início antes de hidratar (05 #19) | Comportamento aceito da arquitetura de rota única; vai para o RUNBOOK |

## Índice e frontmatter
- Índice no topo atualizado: 10 linhas novas (8 na 1ª passada e 2 na 2ª), e a linha do `keyframe-escala-encolhe-alvo` com recorrência 2 e resumo revisto. São 32 chaves no índice e 32 entradas no corpo.
- `atualizado: 2026-12-18` no frontmatter (já estava nessa data; mantido).
