# 04 · Execução (Agente 4, dev-executor)

**Status: 🟢 Verde.** Plano E0–E13 executado. Toda a cadeia obrigatória passou, executada de verdade em 18/12/2026:
- lint
- typecheck
- 160 testes unitários e de integração
- build
- verify:export
- 17 testes e2e

Nenhuma regra ou teste foi desabilitado. Não houve commit, push, deploy nem `next dev`, e não foi criado `AGENTS.md`, `CLAUDE.md`, `.claude/` ou `.agents/`. Nenhum servidor ficou de pé: o Playwright sobe e derruba o próprio, na porta 3211.

Branch `feature/roadmap-nextjs`, com tudo novo ainda não rastreado (`git status`: `src/ scripts/ e2e/ docs/` e configs). Não alterei os arquivos versionados (`README.md` e `referencias/`), nem `docs/pipeline/01..03` ou `docs/adr`.

---

## 1. Árvore de arquivos e papel de cada um

```
package.json              scripts: dev(-p 3210) build preview lint format typecheck test test:watch
                          verify:export test:e2e links:check check
next.config.ts            output:'export', trailingSlash, images.unoptimized
biome.json                preset recommended + bloqueio de next/link|image|dynamic|script|navigation;
                          ignora docs/, referencias/, out/
tsconfig.json             strict + noUncheckedIndexedAccess, alias @/
vitest.config.mts         jsdom, setup em src/test/setup.ts, inclui scripts/*.test.mjs
playwright.config.ts      baseURL 127.0.0.1:3211, colorScheme dark,
                          webServer serve-out --base /x/y/ --csp --cors
postcss.config.mjs        Tailwind 4

scripts/
  relativize-lib.mjs      reescrita /_next/ → ./_next/ (HTML/JS/TXT), url() relativa nos CSS,
                          TURBOPACK_CHUNK_BASE_PATH
  relativize-export.mjs   pós-build idempotente sobre out/
  relativize-lib.test.mjs testes da reescrita
  serve-out.mjs           servidor estático de out/ sob subcaminho; header CSP opcional, CORS opcional;
                          /host.html e /host-sem-cors.html (iframe sandbox)
  verify-export.mjs       varredura estática + servidor real sob /x/y/: toda referência resolve
  check-links.mjs         manual, usa rede (npm run links:check); fora do check/CI

e2e/
  host.html               <iframe sandbox="allow-scripts allow-forms allow-popups"> (origem opaca)
  export.spec.ts          17 cenários (seção 4)

src/app/
  layout.tsx              <head> manual: <title> seguido de <meta name="claude:search"> (355 chars),
                          fontes, viewport, <noscript>
  page.tsx                renderiza <App/>
  globals.css             tokens @theme (text-xs = 13px), glass, componentes, dialog modal/drawer (dvh),
                          animações só em prefers-reduced-motion: no-preference, print
  icon.svg                ícone original com <title>

src/domain/               tipos puros: ids, content (Topic, Project, Term…), state (AppStateV2, chaves)

src/content/              conteúdo pt-BR real
  blueprint.ts, projectBlueprint.ts   esqueleto (ids, fase, horas, deps, legacyRefs)
  defineTopic.ts, defineProject.ts    junção blueprint + corpo, com checagem de tipos
  topics/fase-00..10.ts               77 tópicos
  topics/index.ts
  projects.ts             12 projetos
  interview.ts            60 perguntas, 11 categorias
  glossary.ts             198 termos
  roles.ts                8 cargos
  checklist.ts            21 itens
  phases.ts, tracks.ts, meta.ts
  linkPolicy.ts           allowlist ADR 0007 (151 domínios) + isAllowedUrl
  index.ts                CONTENT
  content.test.ts         integridade: ids, deps acíclicas, legacy-map, allowlist, regras editoriais

src/infrastructure/
  transfer/issues.ts        códigos de ImportIssue; mensagens sem valores do usuário
  transfer/safeJson.ts      limite de 1 MB, profundidade 32, chaves proibidas
                            (__proto__/constructor/prototype)
  transfer/validateState.ts validador tolerante da v2 (órfãos, ritmo 2–60, notas ≤ 20.000)
  transfer/importState.ts   envelope v2 / v2 bruto / v1 → prévia {state, warnings, summary} ou erros
  transfer/exportState.ts   envelope + nome roadmap-ti-2026-progresso-AAAA-MM-DD.json
  migration/legacyMap.ts    mapa v1→v2 (23 tópicos, 120 subtópicos, 7 ATS)
  migration/migrateV1.ts    D1–D20 de 03 §3.2, no máximo 1 issue por caminho
  storage/safeStorage.ts    wrapper com sonda; motivos indisponivel / cota / erro; memória
  storage/persistence.ts    S1–S15: load / save / backup / reset / restore, preview de reimportação v1,
                            debounce de 400 ms, writeKey proíbe escrita na v1
  browser/clipboard.ts      Clipboard API respeitando a Permissions Policy → fallback
  browser/download.ts, browser/environment.ts

src/application/
  progress/     actions, reducer (regras de status), store (useSyncExternalStore), selectors
                (ponderados por horas), ProgressProvider (hidratação, persistência, flush em pagehide,
                evento storage)
  search/       normalização NFD + índice com pontuação (título 100 … corpo 10, máx. 20)
  plan/         weeklyPlan: ordenação topológica, capacidade × 0,85, ≤ 2 tópicos/semana,
                revisões +1/+3/+8, marcos de fase
  filters/      filtro por fase/trilha/prioridade/status/texto
  routing/      hashRoute (views + #topico-/#projeto-/#termo-/#pergunta-), useHashRoute

src/components/
  App.tsx       providers + Shell (skip-link, sidebar, header com busca e Dados, banners de persistência,
                drawer global, foco no h1 a cada troca de view)
  ui/           icons (lucide), RichText (crases → <code>, sem innerHTML), Progress (barra/anel),
                Chips, Dialog (<dialog> com showModal e foco restaurado), ConfirmDialog, Toaster,
                CopyButton (fallback com textarea selecionado),
                Controls (Segmented/radiogroup, Tabs, Disclosure, Banner, ExternalLink, EmptyState)
  illustrations/HeroBoard.tsx   SVG isométrico original (placa, MCU, trilhas, osciloscópio, cards glass)
  topic/        TopicCard, TopicTable (tabela em sm+, cards no mobile), TopicDrawer (status, subtópicos,
                recursos, prompt, desafio, autoavaliação, notas)
  layout/       Navigation (Sidebar + BottomNav com "Mais"), GlobalSearch (combobox),
                DataPanel (exportar / copiar / importar com prévia)
  views/        Home, Roadmap, Trilhas, Projetos, Carreira, Glossário, Plano, Sobre, shared
  views/views.test.tsx   integração das 8 views

src/test/       setup (cleanup, polyfill de <dialog>, scrollIntoView), a11y-tokens.test
                (contraste, ≥ 13px, sem innerHTML / execCommand / 100vh), fixtures/migration
```

## 2. Contagens reais do conteúdo

Contagens via `CONTENT`, validadas por `content.test.ts` em modo estrito.

| Item | Qtde |
|---|---|
| Fases | 11 |
| Tópicos | **77** (por fase: 6, 8, 7, 6, 8, 7, 7, 6, 9, 7, 6) |
| Subtópicos marcáveis | 699 |
| Horas totais | 1.484 (904 h essenciais) |
| Autoavaliações | 226 |
| `legacyRefs` | 120, todos coerentes com `legacy-map.json` |
| Projetos | **12** (45 entregáveis) |
| Perguntas de entrevista | **60** (11 categorias) |
| Termos do glossário | **198** |
| Cargos | 8 |
| Itens de checklist | 21 |
| Links de recursos | 331 (271 únicos, de 124 domínios, todos na allowlist) |

`node docs/pipeline/migracao/verify-legacy-map.mjs` → `OK: 23/23 tópicos, 120/120 subtópicos, 7/7 ATS; fixtures coerentes.`

**Correções de 02 §5.9, conferidas por amostragem e por regras automáticas no `content.test.ts`:**
- C11/C17 como base prática e C23 (ISO/IEC 9899:2024) como padrão atual (fase-03).
- Nenhum "90%" e nenhum "100% gratuito"; o teste falha se essas expressões reaparecerem.
- Nenhuma menção a "recalls milionários". A palavra "recall" só aparece como métrica de ML.
- Harvard modificada (M3/M4/M7) versus Von Neumann (M0/M0+).
- RDS(on) especificado no VGS que o MCU fornece (fase-02).
- ADXL345 até 3,2 kHz, com aliasing (fase-09, projeto e pergunta).
- `volatile`, stack/heap, I2C (UM10204 rev. 7, controlador/alvo) e quantização nas perguntas legadas 1 a 6; o teste checa as perguntas 1 e 6.
- Nenhuma afirmação de mercado, salário, preço ou depoimento; o teste tem regex para isso.

## 3. Comandos executados (saída real, sem "npm notice")

```
$ npm run lint
Checked 111 files in 28ms. No fixes applied.

$ npm run typecheck          # tsc --noEmit
typecheck exit=0             (sem saída)

$ npm test                   # vitest run
 Test Files  11 passed (11)
      Tests  158 passed (158)
   Duration  2.49s
```

Depois disso adicionei mais 2 testes com conteúdo real (busca e plano). Reexecução de `src/application`: `Tests 20 passed (20)`. Total atual: **160**.

Por arquivo (json reporter):

| Testes | Arquivo |
|---|---|
| 6 | `scripts/relativize-lib.test.mjs` |
| 14 | `src/content/content.test.ts` |
| 21 | `src/test/a11y-tokens.test.ts` |
| 4 (+1) | `src/application/plan/weeklyPlan.test.ts` |
| 7 | `src/application/progress/progress.test.ts` |
| 4 | `src/application/routing/hashRoute.test.ts` |
| 3 (+1) | `src/application/search/search.test.ts` |
| 7 | `src/components/views/views.test.tsx` |
| 63 | `src/infrastructure/migration/migrateV1.test.ts` |
| 15 | `src/infrastructure/storage/persistence.test.ts` |
| 14 | `src/infrastructure/transfer/importState.test.ts` |

```
$ npm run build
✓ Compiled successfully in 314ms
  Finished TypeScript in 3.3s ...
✓ Generating static pages using 5 workers (4/4) in 181ms
Route (app)
┌ ○ /
├ ○ /_not-found
└ ○ /icon.svg
relativize: 23 arquivos analisados, 13 alterados em …/roadmap-ti-2026/out
build exit=0
```

O `out/` ficou com 1,9 MB; o `index.html` tem 67.549 bytes.

Ordem do `<head>`: charset, viewport, next-size-adjust, `<title>`, `<meta name="claude:search">` (355 chars, 3 frases), theme-color, color-scheme, description.

```
$ npm run verify:export
verify-export: Total 145 · OK 145 · Falhas 0 (estáticas 0)
verify-export: 0 referências absolutas, 0 assets externos, 100% dos assets resolvidos sob /x/y/ e /x/y/index.html
verify exit=0

$ npm run test:e2e
  ✓ subdiretório /x/y/ › carrega sem nenhum erro e mostra herói, anéis e fases
  ✓ subdiretório /x/y/ › hash abre o tópico com <stdint.h> literal e o progresso persiste
  ✓ subdiretório /x/y/ › teclado: Enter no card abre o drawer e Esc devolve o foco ao card
  ✓ subdiretório /x/y/ › busca global sem acento encontra e navega
  ✓ subdiretório /x/y/ › importar {"topics":1} mostra erro e não quebra
  ✓ subdiretório /x/y/ › copiar JSON com clipboard negado cai no campo selecionado
  ✓ subdiretório /x/y/ › migração automática da v1 preserva a chave antiga intacta
  ✓ subdiretório /x/y/ › reduced motion: nenhuma animação rodando
  ✓ storage bloqueado › localStorage que lança: app usável e aviso de que não salva
  ✓ iframe sandbox (origem opaca) › hidrata, navega, marca progresso e avisa que não salva, sem erros
  ✓ iframe sandbox (origem opaca) › sem CORS nas fontes: só erros de fonte e app usável com fallback
  ✓ largura 360px: nenhuma view com rolagem horizontal
  ✓ largura 700px: nenhuma view com rolagem horizontal
  ✓ largura 1280px: nenhuma view com rolagem horizontal
  ✓ controle negativo: o detector de overflow acusa conteúdo largo
  ✓ alvos interativos ≥ 44px em 360px
  ✓ alvos interativos ≥ 44px em 1280px
  17 passed (7.0s)
e2e exit=0

$ npm run links:check        # manual, usa rede; fora da cadeia obrigatória
links:check: 271 URLs únicas · OK 262 · bloqueio de robô 8 · a revisar 1
```

O único link "a revisar" (gov.br/anatel, página interna) respondia 429 até na raiz. Troquei pela URL canônica `https://www.gov.br/anatel/pt-br` e ajustei a nota. Os 8 bloqueios 403 são analog.com, raspberrypi.com, iso.org, nordicsemi academy e wiki.linuxfoundation; todos abrem normalmente no navegador.

**Critérios do e2e:**
- Cada cenário de subdiretório e de iframe coleta `console.error`, `pageerror`, `requestfailed` e respostas ≥ 400, e exige lista vazia.
- O overflow é medido por `documentElement.scrollWidth <= clientWidth` em 10 rotas por largura (8 views, drawer de tópico e drawer de projeto). Um controle negativo prova que o detector acusa overflow.
- O teste de alvos de 44 px espera o fim das animações finitas antes de medir.

**Revisão visual** (screenshots em 360, 700 e 1280: home, roadmap, drawer, carreira, plano):
- tema escuro com gradiente roxo → azul → magenta;
- herói em SVG original;
- drawer lateral em ≥ 768 px e em tela cheia no mobile;
- bottom-nav no mobile;
- `<code>` legível;
- nenhum corte de layout.

## 4. Desvios do plano (com justificativa)

1. **`Project.safety`** (campo opcional): a segurança elétrica e de bancada é exibida em Banner nos projetos com tensão de rede ou bateria. O tipo de 02 não tinha onde colocá-la.
2. **Padrão blueprint + `defineTopic` / `defineProject`:** o esqueleto (ids, horas, deps, legacyRefs) fica separado do corpo editorial. Isso permitiu escrita paralela e manteve a integridade num só lugar.
3. **Flag `CONTENT_PARTIAL` em vez de `STRICT_COUNTS`:** é a mesma ideia com o sentido invertido (o estrito é o padrão). A cadeia final roda sem a flag.
4. **Allowlist com cerca de 70 domínios a mais** que a lista inicial da ADR 0007, chegando a 151. São todos fontes oficiais de fabricante, padrão, projeto open source ou universidade, como exige a ADR. O CERT C wiki não entrou na lista; é citado indiretamente via clang-tidy.
5. **`serve-out --cors`, `/host-sem-cors.html` e header CSP de teste:** sem ACAO, a origem opaca do iframe sandbox bloqueia os `.woff2` (bug 2 da seção 5). O host sem CORS documenta o pior caso: só falham as fontes, e o fallback funciona.
6. **Constante `STORAGE_KEY_V2_CORRUPT`:** guarda a cópia bruta da v2 corrompida antes de recuperar, o que garante que nada se perca.
7. **Plano padrão de 10 h/semana e escopo `essencial`:** é o preset intermediário de 5/10/20.
8. **Marco do p12 na fase 10** e **`PlanWeek.milestones[]`** em vez de `milestone | null`: uma semana pode fechar mais de uma fase quando o ritmo é alto.
9. **Rota `#pergunta-<id>`:** permite que a busca global abra uma pergunta de entrevista. O conjunto de rotas de 02 não cobria esse resultado.
10. **Ações extras `SET_PROJECT_NOTES` e `SET_PERSISTENCE`**, e `TOGGLE_SUBTOPIC` carregando `subtopicIds`: o reducer continua puro, sem depender do conteúdo, e ainda decide quando o tópico fica `done`.
11. **Biome com `"preset": "recommended"`:** `recommended: true` está depreciado no 2.6. Além disso, `docs/` saiu do lint, porque os ADRs e docs do pipeline são de outros agentes e não posso alterá-los.
12. **`<head>` manual no layout:** é a única forma de garantir `<meta name="claude:search">` imediatamente após o `<title>`. A Metadata API reordena.
13. **Skip-link como `<button>`:** um `href="#main"` mudaria a rota do hash router. O botão foca o `<main>`.
14. **Clipboard consulta a Permissions Policy antes de chamar a API:** sem isso, o Chrome registra no console "Permissions policy violation" dentro do iframe sandbox, mesmo com o `catch`. Quebraria o critério de zero erros.
15. **Instalação do Chromium do Playwright** (`npx playwright install chromium`): o build não existia na máquina.
16. **Variáveis CSS extras** (`--bottom-nav-h`, gradientes e glass) e o breakpoint `tab` em 700 px: a largura de 700 px é critério explícito.
17. **Teste do plano real:** as 904 h essenciais viram 916 h no plano, porque o escopo "essencial" puxa pré-requisitos não essenciais. A asserção é `>= 904`, de propósito.

## 5. Bugs difíceis resolvidos (para o Agente 7)

1. **Export não funcionava em subdiretório.**
   - Sintoma: 404 de chunks sob `/x/y/`.
   - Causa: além do `/_next/` absoluto no HTML, o payload RSC (`self.__next_f`) e o runtime do Turbopack (`TURBOPACK_CHUNK_BASE_PATH`) carregam caminhos absolutos.
   - Solução: `relativize-lib.mjs` reescreve os três por profundidade de diretório; `verify-export` prova o resultado.
2. **Fontes bloqueadas no iframe sandbox.**
   - Sintoma: erros de CORS no console.
   - Causa: sem `allow-same-origin` a origem é opaca, e o `@font-face` exige CORS.
   - Solução: o servidor de teste envia ACAO, e o host sem CORS prova a degradação.
   - Em produção, quem embutir num sandbox sem CORS verá só as fontes do sistema.
3. **"Permissions policy violation" no iframe.**
   - Sintoma: `console.error` ao copiar.
   - Causa: o Chrome loga a violação antes de rejeitar a promise.
   - Solução: `document.permissionsPolicy/featurePolicy.allowsFeature('clipboard-write')` antes de chamar a API.
4. **Overflow horizontal em 360 e 1280 (Carreira e Glossário).**
   - Causa: chips com `white-space: nowrap` contendo títulos longos de tópico.
   - Solução: `whitespace-normal` nos chips-link e nas ferramentas do drawer. O e2e detecta regressões, com controle negativo.
5. **Alvo de 44 px medido como 43,x.**
   - Causa: o `fade-in` com translate estava no meio da animação no instante da medição.
   - Solução: o teste espera `getAnimations().finished` das animações finitas. O alvo real é 44 px.
6. **Corrida entre fechar o drawer e o "voltar" do navegador.**
   - Sintoma: o "voltar" era sobrescrito.
   - Solução: `closeDetail(prefix)` só navega se o hash ainda começa com o prefixo do detalhe.
7. **Falsos positivos no scan de a11y.**
   - Causa: comentários que mencionavam `innerHTML`, `execCommand` ou `100vh`.
   - Solução: o scan remove comentários antes de buscar, e tem controle negativo.
8. **Testes de clipboard no jsdom.**
   - Causa: `userEvent.setup()` instala um clipboard próprio, que sobrescrevia o mock de rejeição.
   - Solução: o mock é aplicado depois do `setup()`.
9. **Ambiente:** `ls` (alias de `eza`) trava sem TTY. Use `/bin/ls`.

## 6. Limitações e pendências

- **Fontes em sandbox sem CORS:** sem ACAO, ficam as fontes do sistema. É limitação inerente ao embed sem CORS.
- **Links bloqueados para robôs:** 8 links retornam 403 para robôs. `links:check` é manual e não entra no CI por esse motivo.
- **Cobertura de navegadores:** o e2e cobre só o Chromium. Firefox e WebKit não foram instalados, para não pesar no ambiente.
- **`<input type="date">`:** o placeholder do campo de início do plano segue o locale do navegador (o headless mostrou mm/dd/yyyy). Em pt-BR aparece dd/mm/aaaa.
- **Sem verificação ao vivo de versões:** as versões de ferramentas citadas no conteúdo (KiCad, ESP-IDF, LiteRT) usam "versão estável vigente", conforme 02 §5.9. Não houve consulta online de versões no momento da escrita.
- **Arquivos temporários fora do repositório:** os subagentes de conteúdo deixaram arquivos em `/tmp/gloss*`. Os screenshots de revisão estão em `/tmp/shots/`.
- **Status do Git:** nada foi commitado. O commit fica para a etapa humana ou para o agente de entrega.

---

## Rodada 2: correções da auditoria (05-auditoria.md)

**Status: 🟢.** O bloqueador #1 foi corrigido e há testes que provam a correção:
- um unitário que **falha sem a correção** (verificado reinstalando o NotesField antigo, com debounce: `expected undefined to be 'nota rapida'`);
- um e2e que digita e fecha a aba na hora.

Todos os 🟡 do código também foram corrigidos. Do conteúdo, foram corrigidos #9–#11 e #21–#24. Ficaram de fora só os itens reservados a outros agentes (#8, #26, #27) e o #19, aceito como comportamento conhecido.

### Tabela de achados

| # achado | status | arquivo:linha | teste que prova |
|---|---|---|---|
| 1 🔴 nota perdida ao fechar a aba | corrigido | `src/components/topic/TopicDrawer.tsx:51` (NotesField sem estado local nem debounce: cada tecla vai ao store; o único debounce é o do persister, esvaziado no pagehide/visibilitychange) | `views.test.tsx:70` (falha sem a correção); `ProgressProvider.test.tsx:90` e `:101`; e2e `export.spec.ts:112` (fecha com `runBeforeUnload` sem esperar) |
| 2 🟡 falha da cópia `_corrupt` ignorada / slot sobrescrito | corrigido | `src/infrastructure/storage/persistence.ts:60` (`preserveCorrupt`: nunca sobrescreve uma cópia diferente) e `:119` (sem cópia: não migra, não grava, `holdWrites`, aviso `v2-corrompida-sem-copia`) | `persistence.test.ts:210`, `:227`; `ProgressProvider.test.tsx:185` |
| 3 🟡 cópia danificada sem caminho na UI | corrigido | `src/components/views/AboutView.tsx:25` (DamagedCopies: "Copiar cópia danificada" e, com gravação suspensa, "Já copiei, liberar gravação") | `views.test.tsx:95`; `ProgressProvider.test.tsx:185` |
| 4 🟡 avisos de carga só no Início | corrigido | `src/components/layout/Notices.tsx` (novo), renderizado em `src/components/App.tsx:198` | `views.test.tsx:85` (abre em `#roadmap` e vê o aviso da migração) |
| 5 🟡 importar/zerar/restaurar sem cancelar a gravação pendente; `skipSave` frágil | corrigido | `src/application/progress/ProgressProvider.tsx:182` (`adopt`: `persister.cancel()` + linha de base por referência; `skipSave` removido) | `ProgressProvider.test.tsx:141` (importar, incluindo "a próxima ação volta a ser salva"), `:157` (zerar), `:169` (restaurar) |
| 6 🟡 entregáveis desconhecidos descartados em silêncio | corrigido | `src/infrastructure/transfer/validateState.ts:184` (vão para `orphaned.subtopics["projeto:<id>:entregaveis"]` com aviso `id_desconhecido`) | `importState.test.ts:116` |
| 7 🟡 código inline < 13px | corrigido | `src/app/globals.css:368` (`max(0.92em, 0.8125rem)`) | e2e `export.spec.ts:41` (`smallFonts`: fonte **computada** ≥ 13px em 10 rotas × 360/700/1280) |
| 8 🟡 fontes sem CORS no destino Claude | adiado (RUNBOOK, Agente 6) | — | o código não mudou; continua valendo o e2e `host-sem-cors` |
| 9 🟡 `packed` no M0 | corrigido | `src/content/topics/fase-03.ts:245` | `content.test.ts` (integridade) |
| 10 🟡 analisador lógico × tempo de subida | corrigido | `src/content/topics/fase-02.ts:700` | `content.test.ts` |
| 11 🟡 SDO/SDI relativos ao dispositivo | corrigido | `fase-04.ts:155`, `glossary.ts:1424`, `interview.ts:439` | `content.test.ts` |
| 12 🟡 lacunas de teste (S10, S15, provider) | corrigido | `persistence.test.ts:197` (S10 explícito no mesmo storage); `ProgressProvider.test.tsx` (novo, 8 testes: S15 em `:112`, flush, storage de outra aba, cancelamentos, gravação suspensa) | o próprio teste; total de 176 unitários |
| 13 🟡 duas estimativas de semanas | corrigido | `src/components/views/HomeView.tsx:98` (a Início usa o mesmo `buildWeeklyPlan` do Plano e mostra o escopo) | e2e "carrega sem nenhum erro…" + revisão visual |
| 14 ⚪ fechar o drawer e "Voltar" reabria | corrigido | `src/components/App.tsx:80` (aberto por navegação interna → `history.back()`; link direto → `location.replace`) | e2e `export.spec.ts:131` |
| 15 ⚪ "nada foi perdido" absoluto + corte em 30 sem indicação | corrigido | `src/components/layout/DataPanel.tsx:80` | revisão (texto) |
| 16 ⚪ "sem perda de dados" no aviso da migração | corrigido | `src/components/layout/Notices.tsx:24` | revisão (texto) |
| 17 ⚪ status em 2 linhas no drawer em 360 | corrigido | `src/app/globals.css:463` (`.segmented-equal`), `Controls.tsx` (prop `equal`) | e2e de overflow e de alvos de 44px; captura 360 |
| 18 ⚪ `#ROADMAP` caía no Início | corrigido | `src/application/routing/hashRoute.ts:33` | `hashRoute.test.ts:40` (o caso foi movido da lista "inválidos" para um teste próprio de normalização) |
| 19 ⚪ flash da Início antes de hidratar em hash direto | adiado (aceito) | — | comportamento conhecido da rota única (R02 §3.1); fica para o RUNBOOK |
| 20 ⚪ tela de erro padrão do Next com `href="/"` | corrigido em parte | `src/app/error.tsx`, `src/app/global-error.tsx` (pt-BR, link `./#inicio`) | build + verify-export. **Ressalva:** a string `location.href="/"` continua no chunk do framework (UI de erro padrão do Next, que vai no runtime compartilhado). Com boundaries próprios esse caminho não é mais renderizado, mas o texto ainda está no bundle |
| 21 ⚪ CYCCNT e M23 | corrigido | `src/content/topics/fase-09.ts:623` | `content.test.ts` |
| 22 ⚪ ITM opcional; STM32 com M55 | corrigido | `fase-08.ts:37`, `fase-04.ts:54` | `content.test.ts` |
| 23 ⚪ `SET_PROJECT_NOTES` sem UI | corrigido (removido) | `actions.ts`, `reducer.ts`. O campo `ProjectProgress.notes` segue no esquema v2 (importado, validado e preservado) | typecheck |
| 24 ⚪ restos qualitativos (páginas, "boa parte") | corrigido | `fase-01.ts:920` (sem contagem de páginas), `fase-02.ts:476` | `content.test.ts` |
| 25 ⚪ links suspeitos | verificado, sem mudança | conferidos com curl e título da página: `developers.google.com/edge/litert/.../post_training_quantization` → 200, "Post-training quantization \| Google AI Edge" (canônico atual; `ai.google.dev` redireciona para lá); `esp-idf/.../low-power-mode/` → 200, "Low Power Modes – ESP-IDF v6.1.1". O gov.br/anatel ficou na raiz canônica | `links:check` (manual) |
| 26 ⚪ README | adiado (Agente 8) | — | — |
| 27 ⚪ Vercel × `out/` relativizado | adiado (RUNBOOK, Agente 6) | — | nada no código mudou: o `build` continua `next build && node scripts/relativize-export.mjs` |

### Notas para a revalidação (#1, #5, #12)

**#1.** A opção recomendada pela auditoria foi aplicada: o despacho vai ao store a cada tecla.
- O reducer só faz `slice` e o store é síncrono (`useSyncExternalStore`), então a digitação continua fluida, incluindo IME.
- O único debounce é o de 400 ms do persister. O flush em `pagehide`/`visibilitychange:hidden` grava o que já está no store.
- Regra registrada no cabeçalho do `ProgressProvider.tsx`: nenhum componente guarda edição pendente fora do store.

**#5.**
- `persisterRef` substitui a variável local.
- `replace`, `reset` e `restore` passam por `adopt()`, que faz `cancel()` e define a linha de base. O subscribe compara `s.app === baselineRef.current`, sem flag.
- O `onStorage` usa o mesmo mecanismo.

**#2, extra:** com `holdWrites`, o banner de persistência "erro" aparece junto com o aviso próprio.
- O usuário libera a gravação em Sobre, depois de copiar o conteúdo.
- Importar, zerar ou restaurar também liberam a gravação, porque são decisões explícitas e importar/zerar fazem backup antes.
- Uma V2 válida vinda de outra aba também libera.

### Cadeia completa (`npm run check`, saída real, sem "npm notice")

```
$ npm run check
Checked 115 files in 31ms. No fixes applied.                      # lint
                                                                  # typecheck: exit 0, sem saída
 Test Files  12 passed (12)
      Tests  176 passed (176)
   Duration  4.21s
✓ Compiled successfully in 299ms
  Finished TypeScript in 1600ms ...
✓ Generating static pages using 5 workers (4/4) in 171ms
relativize: 26 arquivos analisados, 13 alterados em …/roadmap-ti-2026/out
verify-export: Total 158 · OK 158 · Falhas 0 (estáticas 0)
verify-export: 0 referências absolutas, 0 assets externos, 100% dos assets resolvidos sob /x/y/ e /x/y/index.html
  19 passed (6.7s)                                                # e2e (17 anteriores + 2 novos)
check exit=0
```

A verificação de fonte computada foi incorporada aos 3 testes de largura já existentes, por isso o número de cenários e2e passou de 17 para 19, e não para 20.

Depois da cadeia, `ss` não mostra nada em 3210–3219: o Playwright encerra o próprio servidor.

**Arquivos novos nesta rodada:**
- `src/components/layout/Notices.tsx`
- `src/app/error.tsx`
- `src/app/global-error.tsx`
- `src/application/progress/ProgressProvider.test.tsx`

Não houve commit, push nem deploy. Não editei `docs/pipeline/01..03`, `05`, `docs/adr`, `referencias/` nem o README.

---

## Rodada 3: empacotamento para página do Claude

**Problema.** O host recusou a publicação de `out/` com `manifest path "_next/static/media/...woff2": the _ prefix is reserved for server-owned names`.

**Solução.** Um pacote separado, `dist-claude/`, sem nenhum segmento de caminho iniciado por `_`. O `out/` normal (Vercel) não mudou: mesmo `build`, e `verify:export` continua em 158/158.

### Comando e arquivos

- **`npm run package:claude`** (`scripts/package-claude-page.mjs`, com funções puras em `scripts/claude-page-lib.mjs`). Gera `dist-claude/` a partir de `out/`. O diretório foi adicionado ao `.gitignore`.
  - Copia só `index.html` e o **fecho transitivo** do que ele referencia: atributos `src`/`href`, `otherChunks` do runtime do Turbopack, payload RSC embutido e `url()` do CSS.
  - Renomeia `_next/` → `assets/` e reescreve as referências com `(?<![\w$])_next\/` → `assets/`. Isso pega `./_next/`, `../_next/`, `\"./_next/` no RSC e `TURBOPACK_CHUNK_BASE_PATH:"./_next/"`. Não toca `self.__next_f` nem o texto `'_next' folder`.
  - É determinístico e idempotente: recria a pasta do zero, e reescrever o que já foi reescrito não muda nada.
  - Sai com exit ≠ 0 se sobrar arquivo ou referência com segmento `_`, ou referência a arquivo inexistente. O controle negativo está em `claude-page-lib.test.mjs`.
- **`npm run verify:claude`** (`scripts/verify-claude.mjs`). Verifica três coisas:
  1. nenhum arquivo ou referência com `_`, e nenhum `_next/`, 404 ou `.txt`;
  2. reempacotar `out/` num diretório temporário dá a mesma lista e **os mesmos bytes**;
  3. servindo `dist-claude/` sob `/qualquer/sub/pasta/` (porta 3213), todos os assets respondem HTTP 200.
- **e2e `e2e/claude-page.spec.ts`:** um segundo `webServer` do Playwright serve `dist-claude/` sob `/pagina/claude/` na porta 3212, com CSP e CORS como no e2e de `out/`. Há dois cenários:
  - subdiretório: hash → `#roadmap` → `#topico-c-para-embarcados` (`<stdint.h>` literal) → marcar subtópico → recarregar → continua marcado;
  - iframe sandbox (`/host.html`): hidrata, mostra o aviso de que não salva, navega por hash e marca subtópico.

  Os dois exigem zero `console.error`, zero `pageerror`, zero `requestfailed`, zero respostas ≥ 400 e **zero requisições com segmento `_`**. O primeiro também confirma que as fontes vieram de `assets/static/media/`.
- **Integração:** `test:e2e` agora roda `package-claude-page` antes do Playwright. O `check` ficou lint → typecheck → test → build → verify:export → **package:claude → verify:claude** → e2e.

### Conteúdo do pacote

24 arquivos, 1.774,6 KiB:

| Arquivo(s) | Qtde | Tamanho |
|---|---|---|
| `index.html` | 1 | 68.045 B |
| `icon.svg` | 1 | 369 B |
| `assets/static/chunks/*.js` | 9 | 1.547.460 B |
| `assets/static/chunks/*.css` | 1 | 40.749 B |
| `assets/static/media/*.woff2` | 12 | 160.584 B |

Descartados de `out/`: 16 arquivos.
- Páginas de erro: `404.html`, `404/index.html` e todo o `_not-found/` (`index.html`, `index.txt` e três `__next.*.txt`).
- Payload RSC da raiz: `index.txt`, `__next._index.txt`, `__next._tree.txt`, `__next.__PAGE__.txt`.
- Manifests: `_buildManifest.js`, `_clientMiddlewareManifest.js`, `_ssgManifest.js`.
- Um chunk órfão, `30q3yoqxz1eln.js`, que nenhum arquivo de `out/` referencia (nem o 404).
- `static/media/icon.*.svg`: o HTML usa `./icon.svg?icon.…svg`, e o arquivo da raiz é mantido.

**Prova de que os descartados não fazem falta.** O runtime só buscaria `__next.*.txt` e `index.txt` em navegação cliente do Next (`next/link`/router), que o app não usa: o roteamento é por hash, e esses módulos são bloqueados no Biome. O e2e registra **todas** as requisições: nenhuma vai a esses arquivos e nenhuma falha ou dá 4xx, tanto no subdiretório quanto no iframe.

### Saída real (`npm run check`, sem "npm notice")

```
Checked 120 files in 30ms. No fixes applied.                                   # lint
                                                                               # typecheck exit 0
 Test Files  13 passed (13)
      Tests  182 passed (182)                                                  # +6 de claude-page-lib
✓ Compiled successfully in 306ms
✓ Generating static pages using 5 workers (4/4) in 168ms
relativize: 26 arquivos analisados, 13 alterados em …/out
verify-export: Total 158 · OK 158 · Falhas 0 (estáticas 0)
package:claude: 24 arquivos, 1774.6 KiB em dist-claude/ · descartados 16 de out/: 404.html, 404/index.html, __next.__PAGE__.txt, __next._index.txt, __next._tree.txt, _next/static/chunks/30q3yoqxz1eln.js, _next/static/media/icon.3kiao6z_ut-1l.svg, _next/static/<buildId>/_buildManifest.js, _next/static/<buildId>/_clientMiddlewareManifest.js, _next/static/<buildId>/_ssgManifest.js, _not-found/__next._index.txt, _not-found/__next._not-found.__PAGE__.txt, _not-found/__next._tree.txt, _not-found/index.html, _not-found/index.txt, index.txt
verify:claude: Total 140 · OK 140 · Falhas 0 · 24 arquivos, 1774.6 KiB
verify:claude: 0 caminhos/referências com "_", reempacotamento idêntico, 100% dos assets resolvidos sob /qualquer/sub/pasta/
  21 passed (7.4s)                                                             # 19 de out/ + 2 de dist-claude/
check exit=0
```

Depois da cadeia, `ss` não mostra nada em 3210–3219. Não rodei `next dev`, e não existe `AGENTS.md`, `.claude/` nem `.agents/`.

### Limitações

- **Nomes internos com `_`:** nomes de chunk como `24l_zyjxxnm1g.js` têm `_` no meio. Isso é permitido pela regra informada, que proíbe só segmento **iniciado** por `_`. Se o host restringir mais, o empacotador precisará renomear chunks e reescrever as listas do runtime.
- **CORS das fontes no host real:** continua valendo o #8 da auditoria. O e2e usa CORS, como o de `out/`.
- **Determinismo:** vale para um mesmo `out/`. Builds diferentes mudam o buildId, mas os descartados são os mesmos e os hashes dos chunks são estáveis.
