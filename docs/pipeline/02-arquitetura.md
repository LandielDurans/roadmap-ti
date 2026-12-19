# 02 — Arquitetura (dev-arquiteto · Pipeline Completo)

Data: 2026-12-18 · Branch: `feature/roadmap-nextjs` (commit `5f77190`; `docs/` não rastreado) · Agente 2/8.
Base factual: `docs/pipeline/01-consultar.md` (citado como **R01 §x**). Legado: `referencias/roadmap-v1-legado.html` (citado como `legado:linha`).
ADRs gerados: `docs/adr/0001` a `docs/adr/0007` (lista em §10).

## Resumo
🟢 App Next.js 16.5.3 (App Router), saída **100% estática** (`output: 'export'`) com **uma rota** (`/`) e views por `#hash`. Um pós-processamento (`scripts/relativize-export.mjs`) torna todos os assets relativos e dois verificadores (estático + navegador em subdiretório e em iframe sandbox) provam isso.
🟢 Stack travada: React 19.3.1, **TypeScript 5.9.3 + Biome 2.6.11** (sem ESLint, o que evita a armadilha TS7 × typescript-eslint), Tailwind 4.3.5 com tokens em `@theme`, Vitest 5.1.2 + Testing Library + jsdom, Playwright 1.66.1, npm.
🟢 Conteúdo: **11 fases, 77 tópicos (~1.484 h; trilha essencial ~904 h), ~500 subtópicos com id estável**, 12 projetos, ~60 perguntas, ~150 termos de glossário, 8 cargos e 21 itens de checklist. Os 23 tópicos legados têm sucessor 1:1 (só o `t17` tem subtópicos realocados).
🟡 Ponto de risco nº 1: provar o export relativo **antes** de qualquer tela (passo E1 do plano). Ponto de risco nº 2: o volume de conteúdo, que é fatiado por arquivo de fase e pode ser escrito em paralelo.

---

## 1. Stack e versões travadas

Todas as versões ficam **exatas** em `package.json` (sem `^`/`~`) e com `package-lock.json`. As versões vêm de R01 §D (`npm view`, 2026-12-18).

| Pacote | Versão | Papel |
|---|---|---|
| next | 16.5.3 | App Router, `output: 'export'` |
| react / react-dom | 19.3.1 | UI |
| typescript | **5.9.3** | typecheck (ver decisão abaixo) |
| @types/react / @types/react-dom / @types/node | a versão estável vigente no momento da instalação; travar exata | tipos |
| @biomejs/biome | 2.6.11 | lint + format (substitui o ESLint) |
| tailwindcss / @tailwindcss/postcss | 4.3.5 | estilo com tokens |
| lucide-react | estável vigente, travada | ícones SVG (sem emojis) |
| vitest | 5.1.2 | testes unitários e de componente |
| @vitejs/plugin-react | 6.3.1 | JSX no Vitest |
| jsdom | 31.3.0 | ambiente DOM |
| @testing-library/react / jest-dom / user-event | 16.3.3 / 8.0.0 / 14.6.15 | testes de componente |
| @playwright/test | 1.66.1 | e2e do export (os navegadores Chromium já estão em `~/.cache/ms-playwright`) |

Node: 26.15.0 (`engines.node: ">=20.9.0"`, exigência do next 16.5.3). Gerenciador: **npm** (o lock da maioria dos projetos locais é npm, R01 §C, e evita `ERR_PNPM_IGNORED_BUILDS`).

### Decisões (ADR 0002 e 0003)
- **TypeScript 5.9.3 + Biome.** Opções: (a) TS 7.1.2 + Biome; (b) **TS 5.9.3 + Biome** ✅; (c) TS 5.9 + ESLint 10 + typescript-eslint.
  O Biome elimina o problema do peer `typescript-eslint` × TS7 (Livro de Ocorrências `typescript-eslint-peer-ts7`). O TS 5.9 continua o escolhido porque `next build` (verificação de tipos) e o ecossistema Vite/Vitest usam a API JS do compilador. A combinação Next 16 + TS 5.9.3 + Biome **já roda em produção local** (`projeto-irmão-A`, R01 §C). O TS 7 com Next 16.5 só aparece instalado no `projeto-irmão-D`, sem build comprovado. Subir para TS 7 depois é um ADR novo, após `npm run check` verde.
  Observação: o Next 16 removeu o `next lint`. O `lint` é `biome check .`.
- **Tailwind 4 (com tokens em `@theme`)** em vez de CSS Modules. É a convenção de todos os projetos Next locais (R01 §C), os tokens viram utilitários e variáveis CSS ao mesmo tempo, e o build não gera `url()` absoluto. CSS próprio (`src/app/globals.css`, em `@layer components`) só para o que é ruim em utilitário: anéis SVG, `<dialog>`, mesh gradient, borda iridescente e estilos de impressão.
  A escala tipográfica do Tailwind é **sobrescrita** em `@theme` para que nada fique abaixo de 13px (ver §6).

### `tsconfig.json` (obrigatório)
`strict: true`, `noUncheckedIndexedAccess: true`, `noImplicitOverride: true`, `noFallthroughCasesInSwitch: true`, `forceConsistentCasingInFileNames: true`, `moduleResolution: "bundler"`, `jsx: "react-jsx"` (ou o que o Next ajustar no primeiro build), `paths: { "@/*": ["./src/*"] }`, `isolatedModules: true`, `skipLibCheck: true`.

### `biome.json` (obrigatório)
Base: `projeto-irmão-A/biome.json` (2 espaços, 100 colunas, aspas duplas, `;`, `vcs.useIgnoreFile`, ignora `.next`, `out`, `node_modules`, `next-env.d.ts`, `css.parser.tailwindDirectives: true`). Acrescentar:
- `linter.rules.recommended: true` (inclui `security/noDangerouslySetInnerHtml` e regras de a11y);
- `style/noRestrictedImports` bloqueando `next/link`, `next/image`, `next/dynamic`, `next/script` e `next/navigation`, com mensagem "rota única + hash: ver ADR 0006". O motivo: esses módulos geram navegação RSC ou chunks dinâmicos e quebram no subcaminho desconhecido.

### Scripts obrigatórios (`package.json`)
```json
{
  "dev": "next dev -p 3210",
  "build": "next build && node scripts/relativize-export.mjs",
  "preview": "node scripts/serve-out.mjs --base /preview/sub/ --port 3211",
  "lint": "biome check .",
  "format": "biome format --write .",
  "typecheck": "tsc --noEmit",
  "test": "vitest run",
  "test:watch": "vitest",
  "verify:export": "node scripts/verify-export.mjs",
  "test:e2e": "playwright test",
  "links:check": "node scripts/check-links.mjs",
  "check": "npm run lint && npm run typecheck && npm run test && npm run build && npm run verify:export && npm run test:e2e"
}
```
- Portas: dev **3210**, preview/e2e **3211** (3000 e 5432 estão ocupadas, conforme o briefing).
- `links:check` usa rede (HEAD nas URLs do conteúdo). É **manual e informativo**, fica fora do `check` e não pode rodar em teste unitário.
- `verify:export` exige um `out/` gerado. O `check` encadeia tudo na ordem certa.

### Configuração do Vitest (`vitest.config.mts`)
- `environment: "jsdom"`, `environmentOptions.jsdom.url = "http://localhost:3210/"` (o padrão `localhost:3000` confunde, segundo a memória local).
- `globals: false` **e** `setupFiles: ["./src/test/setup.ts"]`, com `afterEach(cleanup)` explícito (Livro `testing-library-cleanup-sem-globals`), `@testing-library/jest-dom/vitest` e um polyfill de `HTMLDialogElement.prototype.showModal/close` se o jsdom não implementar.
- `include: ["src/**/*.test.{ts,tsx}", "scripts/**/*.test.mjs"]`. O e2e fica em `e2e/` e roda só pelo Playwright.

---

## 2. Hospedagem estática dupla (ADR 0001)

### 2.1 `next.config.ts`
```ts
import type { NextConfig } from "next";
const nextConfig: NextConfig = {
  output: "export",
  trailingSlash: true,          // emite diretório/index.html; sem efeito na rota única, protege rotas futuras
  images: { unoptimized: true },// não usamos next/image (bloqueado no lint); garantia extra
  reactStrictMode: true,
  poweredByHeader: false,
  // SEM basePath e SEM assetPrefix: o subcaminho é desconhecido; a relativização é pós-build.
};
export default nextConfig;
```
Fora do export: `headers()`, `rewrites()`, middleware, Route Handlers, Server Actions e `next/image` otimizado. Nada disso será usado.

### 2.2 Problema
O `next build` com export emite `/_next/...` **absoluto** em `<script src>`, `<link href>`, no payload RSC inline (`self.__next_f.push(...)`, que lista os chunks dos Client Components), nas `url()` dos CSS (fontes do `next/font`) e nas strings do runtime JS que carregam chunks. O `assetPrefix` só aceita URL absoluta ou caminho a partir da raiz, e o `basePath` exige caminho conhecido (R01 §C, risco 🔍). Num subcaminho desconhecido, tudo isso dá 404.

### 2.3 Solução: `scripts/relativize-export.mjs` (Node puro, sem dependências, idempotente)
O script percorre `out/` recursivamente. `depth` é a profundidade do arquivo em relação a `out/` e `prefix` é `"./"` com `depth` 0, ou `"../".repeat(depth)` nos demais.

| Arquivo | Regra |
|---|---|
| `*.html` | (1) `/(?<![\w.\-\/])\/_next\//g` → `${prefix}_next/`. Cobre `"/_next/`, `\"/_next/` (payload RSC escapado) e `(/_next/`. (2) Atributos `src=`, `href=`, `content=` de `<link>`/`<meta>`/`<script>`/`<img>` cujo valor começa com `/` (mas não com `//` nem `#`) e aponta para um arquivo que existe em `out/` (ex.: `/icon.svg`, `/favicon.ico`) → `${prefix}<caminho>`. |
| `*.css` | `url(/_next/…)`, `url("/_next/…")` e `url('/_next/…')` → caminho **relativo ao próprio CSS**, calculado com `path.posix.relative(dirDoCss, alvo)`. Ex.: `_next/static/css/a.css` → `url(../media/x.woff2)`. |
| `*.js` | Literais `"/_next/`, `'/_next/` e `` `/_next/ `` → `"./_next/` (resolvido contra a URL do **documento**, que é sempre o `index.html` da raiz porque há uma rota só). |
| `*.txt` / `*.json` (payload RSC `index.txt`) | Mesma regra do HTML (não é usado em navegação por hash; relativizado por consistência). |

- Idempotência: o lookbehind ignora `./_next/` e `../_next/`. Rodar duas vezes não altera nada (há teste para isso).
- A transformação fica em funções puras (`relativizeHtml`, `relativizeCss`, `relativizeJs`) exportadas por `scripts/relativize-lib.mjs` e testadas no Vitest (`scripts/relativize-lib.test.mjs`) com fixtures de string.
- Premissa documentada: o host serve o `index.html` numa URL terminada em `/` ou em `/index.html`. Uma URL `…/pasta` **sem** barra final quebra qualquer site relativo, e a mesma premissa vale para o destino Claude. O e2e testa as duas formas válidas.
- Vercel: o mesmo `out/` relativizado funciona na raiz (`./_next/` a partir de `/` = `/_next/`). 🔍 Confirmar na hora do deploy (decisão do humano) que a Vercel publica o `out/` gerado pelo script `build`. Se não publicar, usar o preset "Other" com Output Directory `out`. Isso vai para o RUNBOOK (Agente 6).

### 2.4 Verificadores (gate obrigatório)
**A. `scripts/verify-export.mjs` (Node puro, sem navegador). Falha com código ≠ 0 e relatório linha a linha.**
1. **Varredura estática** de todo o `out/` (`html, css, js, txt, json, webmanifest, svg`). Falha se houver:
   - `(?<![\w.\-\/])\/_next\/`;
   - atributo `src|href` com valor começando em `/` (exceto `//` e `#`) em `<script|link|img|source|meta>`;
   - `url(/` ou `url("/` ou `url('/` em CSS;
   - `<script src>`, `<link rel=stylesheet|preload|icon>` ou `<img src>` apontando para `http(s)://` (a CSP bloqueia; `<a href>` externo é permitido);
   - qualquer referência a `fonts.googleapis.com` ou `fonts.gstatic.com` (as fontes têm de estar embutidas).
2. **Resolução real num subdiretório.** O script sobe um `http.createServer` em `127.0.0.1:3211` que serve `out/` **somente** sob `/x/y/` (`/` e `/_next/` dão 404). Depois:
   - busca `/x/y/` e `/x/y/index.html`;
   - extrai todos os `src`/`href` de assets e os resolve com `new URL(ref, docUrl)` → exige 200;
   - para cada CSS, extrai `url()` e resolve contra a URL do CSS → exige 200;
   - para cada JS, extrai literais `./_next/...` e resolve contra a URL do documento → exige 200.
3. Imprime o resumo `Total · OK · Falhas` e sai com 1 se houver falha.

O servidor estático fica isolado em `scripts/serve-out.mjs` (exporta `createServer({ root, base })`, sem dependências) e é reaproveitado por `preview`, pelo verificador e pelo Playwright.

**B. `e2e/export.spec.ts` (Playwright, Chromium headless, `colorScheme: 'dark'` explícito por causa do Livro `playwright-colorscheme-padrao-claro`).** `webServer` = `node scripts/serve-out.mjs --base /x/y/ --port 3211`. Esse servidor também serve `/host.html`, uma página de teste com `<iframe sandbox="allow-scripts allow-forms allow-popups" src="/x/y/index.html">`.
- Abre `http://127.0.0.1:3211/x/y/`: zero `requestfailed`, zero `console.error`/`pageerror`, `html[data-hydrated="true"]` presente e hero visível.
- Navega por hash (`#roadmap`, `#topico-c-para-embarcados`): o drawer abre e mostra `<stdint.h>` literal.
- **Dentro do iframe sandbox** (`/host.html`): o app renderiza, o aviso "progresso não será salvo neste navegador" aparece e não há `pageerror`. O `SecurityError` do `localStorage` é capturado.
- `addInitScript` que faz o `localStorage` lançar erro: o app renderiza normalmente.
- Larguras 360, 700 e 1280: `document.documentElement.scrollWidth <= document.documentElement.clientWidth`. Usar `clientWidth`, não `innerWidth`, e não usar emulação `isMobile` (Livro `playwright-mobile-innerwidth-overflow`).
- Exportar: clicar "Copiar JSON" com permissão de clipboard negada → aparece o fallback `<textarea>` selecionável e não há erro.
- Alvos ≥ 44×44 nos botões principais (medidos fora de animação; Livro `keyframe-escala-encolhe-alvo`).

### 2.5 Restrições do iframe sandbox e comportamento de cada recurso
| Restrição (briefing) | Comportamento na v2 |
|---|---|
| `fetch` para outros hosts bloqueado | Nenhum fetch em runtime. Todo o conteúdo está empacotado em `src/content/*.ts`. |
| Imagens remotas não carregam | Só SVG inline em componentes React. Sem `<img>` externo. |
| Fontes só próprias ou do Google | `next/font/google` baixa no **build** e serve de `_next/static/media/` (self-hosted). O verificador proíbe referências a domínios de fonte. |
| Scripts inline e próprios OK | O payload inline do Next é aceito. Nada de `eval`/`new Function`. |
| `window.print` bloqueado | O botão "Imprimir" **só aparece fora de iframe** (`isFramed()` = `try { window.self !== window.top } catch { true }`). Há `@media print` para Ctrl+P fora do iframe. Sem iframe ⇒ botão visível; com iframe ⇒ oculto. |
| `alert/confirm/prompt` bloqueados | Nunca usados. Confirmações (reset, importar substituindo) são feitas com o componente `<ConfirmDialog>` (`<dialog>`). |
| `<a download>` bloqueado | Exportar abre o `ExportDialog` com **Copiar JSON** (primário), **Baixar arquivo** (secundário, `Blob` + `<a download>` em `try/catch`) e um `<textarea readonly>` com o JSON para seleção manual. O mesmo vale para "Copiar plano semanal" e "Copiar prompt". |
| Clipboard só em handler de clique | `copyText()` chama `navigator.clipboard.writeText` **dentro do onClick**, com `try/catch`. Se falhar, o toast diz "Não foi possível copiar; selecione o texto abaixo" e o foco vai para o textarea. **Sem `document.execCommand`.** O toast de sucesso só aparece quando a Promise resolve. |
| `<input type="file">` funciona | Importar usa input de arquivo (aceita `.json`, até 1 MB) **e** um campo "Colar JSON" (útil se o picker falhar). |
| Rotas só por `#hash` simples | `#inicio`, `#roadmap`, `#trilhas`, `#projetos`, `#carreira`, `#glossario`, `#plano`, `#sobre`, `#topico-<id>`, `#projeto-<id>`, `#termo-<id>`. Nunca `#/x` nem `?q=`. |
| `localStorage` pode faltar ou lançar erro | Ver `safeStorage` (§3.3). O app renderiza com estado em memória, mostra um banner único e oferece Exportar para não perder dados. |
| 360–400px e ~700px sem rolagem horizontal | Layout mobile-first; a página nunca rola na horizontal (tabelas viram cards abaixo de 640px). Sem `overflow-x:hidden` no `body` mascarando vazamentos (R01 A.4). |

---

## 3. Arquitetura em 4 camadas

```
src/
  app/                       # INTERFACE (entrada Next)
    layout.tsx               # <html lang="pt-BR" class="dark">, fontes, metadata, <noscript>
    page.tsx                 # Server Component mínimo → <App /> (client)
    globals.css              # @import "tailwindcss"; @theme tokens; @layer components
    icon.svg                 # favicon próprio (relativizado no pós-build)
  components/                # INTERFACE (React)
    App.tsx                  # "use client": providers + AppShell + roteador de views
    layout/                  # AppShell, Sidebar (≥1024), BottomNav (<1024), Header, GlobalSearch, MoreMenu
    ui/                      # GlassCard, Chip, StatusChip, ProgressRing, ProgressBar, Dialog, Drawer,
                             # ConfirmDialog, Toast/Toaster, Tabs, SegmentedControl, CopyButton,
                             # Disclosure, EmptyState, IconButton, InlineCode, ExternalLink, Banner
    illustrations/           # HeroBoard.tsx (SVG original), PhaseGlyph.tsx
    topic/                   # TopicCard, TopicTable, TopicDrawer, SubtopicChecklist, ResourceList, NotesField
    views/                   # HomeView, RoadmapView, TracksView, ProjectsView, CareerView,
                             # GlossaryView, PlanView, AboutView
  application/               # APLICAÇÃO (regras puras + hooks finos)
    progress/                # reducer.ts, actions.ts, selectors.ts, store.ts, ProgressProvider.tsx, useProgress.ts
    filters/                 # filters.ts (puro), useFilters.ts
    search/                  # normalize.ts, searchIndex.ts (puro)
    plan/                    # weeklyPlan.ts (puro), planText.ts
    routing/                 # hashRoute.ts (parse/format puro), useHashRoute.ts
  infrastructure/            # INFRAESTRUTURA
    storage/                 # safeStorage.ts, persistence.ts (debounce, flush, evento storage)
    transfer/                # exportState.ts, importState.ts, validateState.ts
    migration/               # migrateV1.ts, legacyMap.ts  (conteúdo definido pelo Agente 3)
    browser/                 # clipboard.ts, download.ts, environment.ts (isFramed, reducedMotion)
  domain/                    # DADOS: contratos (tipos) + ids
    content.ts               # Phase, Track, Topic, Subtopic, Resource, Project, ...
    state.ts                 # AppStateV2, TopicProgress, ...
    ids.ts                   # tipos de id + SLUG_RE + helpers
  content/                   # DADOS: conteúdo tipado
    meta.ts                  # CONTENT_REVISION = "2026-12", créditos, política
    linkPolicy.ts            # allowlist de domínios
    tracks.ts  phases.ts
    topics/fase-00.ts … fase-10.ts  topics/index.ts
    projects.ts  interview.ts  glossary.ts  roles.ts  checklist.ts
  test/                      # setup.ts, fixtures/ (v1 válidos/quebrados, v2)
scripts/                     # relativize-lib.mjs, relativize-export.mjs, serve-out.mjs, verify-export.mjs, check-links.mjs
e2e/                         # export.spec.ts, host.html (fixture do iframe)
```
**Regra de dependência:** `components → application → domain/content`; `components → infrastructure` só via hooks e providers; `application` não importa React nos módulos puros (`reducer`, `filters`, `search`, `weeklyPlan`, `hashRoute`); `content` só importa `domain`. Nenhum módulo importa `infrastructure` a partir de `content`/`domain`.

### 3.1 Interface
- **Rota única `/`**, prerenderizada com a view `inicio` e o estado padrão. Após a hidratação, `<App>` marca `document.documentElement.dataset.hydrated = "true"`.
- **Roteador por hash** (`useHashRoute`): `useSyncExternalStore(subscribe a hashchange, getSnapshot = parseHash(location.hash), getServerSnapshot = {view:"inicio"})`. Isso evita mismatch de hidratação.
  - A navegação usa `<a href="#roadmap">` (nativo e acessível).
  - Escrita programática (fechar drawer → `#roadmap`) com `location.hash = …` dentro de `try/catch`. Se falhar, um estado interno espelho mantém a navegação.
  - Hash desconhecido ou malformado → `inicio`, sem erro. Ao trocar de view, o foco vai para o `<h1>` da view (`tabIndex=-1`) e o título do documento é atualizado.

```ts
type ViewId = "inicio" | "roadmap" | "trilhas" | "projetos" | "carreira" | "glossario" | "plano" | "sobre";
type Route =
  | { view: ViewId }
  | { view: "roadmap"; topicId: TopicId }      // #topico-<id>
  | { view: "projetos"; projectId: ProjectId } // #projeto-<id>
  | { view: "glossario"; termId: GlossaryTermId }; // #termo-<id>
// parseHash: /^#?([a-z0-9-]{1,80})$/; prefixos topico- / projeto- / termo-; id precisa existir no conteúdo.
```
- **Views:**

| Hash | View | Conteúdo |
|---|---|---|
| `#inicio` (padrão) | Início/Dashboard | herói + ilustração; anéis; cards de números; timeline de fases; tabela "próximos passos"; "continuar de onde parei" |
| `#roadmap` | Roadmap | filtros (fase, trilha, prioridade, status, busca); fases em seções; alternância cards/tabela; drawer do tópico |
| `#trilhas` | Trilhas | 8 trilhas com progresso e tópicos em ordem de pré-requisito |
| `#projetos` | Projetos | 12 projetos; detalhe em drawer com status e checklist de entregáveis |
| `#carreira` | Carreira & Entrevistas | cargos-alvo; checklist ATS/LinkedIn/GitHub; perguntas por categoria (abas) com autoavaliação |
| `#glossario` | Glossário | busca + índice A–Z; termo → tópicos relacionados |
| `#plano` | Plano de estudo | ritmo 5/10/20/personalizado, escopo, data de início; semanas; copiar |
| `#sobre` | Sobre/Como usar | como usar, onde o progresso fica, exportar/importar/reset, política de conteúdo, revisão |

- **Navegação:** em telas ≥ 1024px, sidebar de ícones vertical (8 itens + "Dados" no pé). Abaixo disso, `BottomNav` com 5 itens (Início, Roadmap, Projetos, Plano, Mais); "Mais" abre um `<dialog>` com Trilhas, Carreira, Glossário e Sobre. O header traz o título da view, a busca global (pílula) e o botão "Dados" (Exportar/Importar).

### 3.2 Aplicação
- **Store de progresso.** Um store externo mínimo (`createStore(reducer, initial)` com `getState/dispatch/subscribe`) exposto via `useSyncExternalStore`. Fica sem Zustand para ter menos dependências e reducer 100% testável.
  - Estado do store: `{ app: AppStateV2; persistence: "ok" | "memoria" | "erro"; hydrated: boolean }`.
  - Antes da hidratação, as views usam o estado padrão. O `ProgressProvider` carrega o storage num `useEffect` e despacha `HYDRATE`. Para o usuário, o dashboard mostra esqueleto (não "0%") até `hydrated`.
  - Ações:
```ts
type Action =
  | { type: "HYDRATE"; state: AppStateV2; persistence: PersistenceStatus }
  | { type: "SET_TOPIC_STATUS"; topicId: TopicId; status: TopicStatus; now: string }
  | { type: "TOGGLE_SUBTOPIC"; topicId: TopicId; subtopicId: SubtopicId; now: string }
  | { type: "SET_TOPIC_NOTES"; topicId: TopicId; notes: string; now: string }
  | { type: "SET_PROJECT_STATUS"; projectId: ProjectId; status: TopicStatus; now: string }
  | { type: "TOGGLE_PROJECT_DELIVERABLE"; projectId: ProjectId; deliverableId: string; now: string }
  | { type: "TOGGLE_CHECKLIST"; itemId: ChecklistItemId; now: string }
  | { type: "SET_QUESTION_CONFIDENCE"; questionId: QuestionId; level: Confidence; now: string }
  | { type: "SET_PACE"; hoursPerWeek: number; now: string }
  | { type: "SET_PLAN_OPTIONS"; options: Partial<PlanOptions>; now: string }
  | { type: "REPLACE_STATE"; state: AppStateV2 }   // importação
  | { type: "RESET"; now: string };
```
`now` é injetado (testes determinísticos).
- **Regra de status** (corrige o bug R01 #8 sem perder o controle manual):
  - Marcar um subtópico com status `todo` → `doing`. Marcar todos → `done`, com `completedAt = now`. Desmarcar um com status `done` → `doing`, com `completedAt` removido.
  - Status manual `done` **não** marca subtópicos, mas a UI mostra "Concluído (3/7 subtópicos marcados)" para deixar a divergência visível.
  - `startedAt` é gravado na primeira saída de `todo`.
- **Seletores puros (`selectors.ts`):**
  - `topicCompletion(topic, progress)` = `status==="done" ? 1 : checked∩ids / subtopics.length`.
  - Progresso geral **ponderado por horas**: `Σ hours·completion / Σ hours`.
  - Também por fase, por trilha e das essenciais.
  - Horas restantes; semanas estimadas = `ceil(restantes / pace)`.
  - Próximos tópicos: os primeiros 5 do plano.
  - Contagens (feitos, em andamento, a fazer).
  - Nenhuma contagem é escrita à mão na UI (corrige R01 A.2 e #11): tudo vem do conteúdo.
- **Filtros e busca:**
  - `filterTopics(topics, progress, { phase?, track?, priority?, status?, query? })` é puro.
  - `normalize(s)` = NFD sem diacríticos, minúsculas, espaços colapsados.
  - O `searchIndex` é construído uma vez no carregamento do módulo, sobre tópicos (título, resumo, subtópicos, ferramentas), termos do glossário, perguntas e projetos. Pontuação: título exato 100 > prefixo de palavra no título 60 > contém no título 40 > subtópico/termo 20 > corpo 10. Empate é resolvido pela ordem do conteúdo. Retorna até 20 itens tipados (`{ kind, id, title, href }`).
  - A busca global é um combobox ARIA (`role="combobox"` + `listbox`, setas/Enter/Esc).
  - Os filtros não persistem (como na v1) e não entram no hash (o briefing proíbe query).
- **Gerador de plano semanal (`weeklyPlan.ts`, puro e determinístico):**
```ts
interface PlanOptions {
  hoursPerWeek: number;           // presets 5 | 10 | 20; personalizado 2–60
  scope: "essencial" | "essencial+diferencial" | "tudo";
  startDate: string | null;       // ISO yyyy-mm-dd; null → semanas numeradas sem data
  trackFocus: TrackId | null;     // opcional: prioriza a trilha (pré-requisitos sempre entram)
  reviewShare: number;            // fração para revisão, padrão 0.15 (mín 0, máx 0.3)
}
interface PlanWeek {
  index: number; startDate: string | null;
  study: Array<{ topicId: TopicId; hours: number }>; // máx 2 tópicos simultâneos
  review: TopicId[];             // revisão espaçada
  milestone: { kind: "fim-de-fase"; phaseId: PhaseId; projectIds: ProjectId[] } | null;
}
interface WeeklyPlan { weeks: PlanWeek[]; totalStudyHours: number; skippedDone: number; options: PlanOptions }
function buildWeeklyPlan(content: ContentBundle, state: AppStateV2, options: PlanOptions): WeeklyPlan;
```
  Algoritmo:
  1. Filtra pelo escopo.
  2. Ordena topologicamente pelos `prerequisites`, desempatando por (fase, ordem no conteúdo). Pré-requisito fora do escopo é **incluído** se não estiver concluído.
  3. Horas restantes por tópico = `hours·(1−completion)`. Tópicos `done` são ignorados.
  4. Empacota em semanas com capacidade `hoursPerWeek·(1−reviewShare)`, com no máximo 2 tópicos ativos.
  5. Revisão: tópicos concluídos no plano voltam na semana +1, +3 e +8.
  6. Marco: na semana em que a última hora de uma fase cai, entram os projetos daquela fase.
  7. `planToText(plan)` gera texto para Copiar.
  O ritmo `pace` da v1 (20 ou 10) vira `hoursPerWeek` (a migração cuida disso).

### 3.3 Infraestrutura
- **`safeStorage.ts`.** Tudo dentro de `try/catch`, inclusive o acesso a `window.localStorage` (que lança `SecurityError` em iframe sandbox).
```ts
type StorageResult<T> = { ok: true; value: T } | { ok: false; reason: "indisponivel" | "cota" | "erro" };
interface SafeStorage { available: boolean; get(key: string): StorageResult<string | null>;
  set(key: string, value: string): StorageResult<void>; remove(key: string): StorageResult<void>; }
function createSafeStorage(getStorage?: () => Storage): SafeStorage; // testa com chave "__rt_probe__"
```
- **`persistence.ts`:**
  - Chaves: `roadmap_ti_2026_state_v2` (principal), `roadmap_ti_2026_state_v2_backup` (um slot, gravado antes de importar ou resetar) e `roadmap_ti_2026_state_v1` (**só leitura, nunca removida nem sobrescrita**).
  - Carga: v2 válida → usa. Se não houver, v1 → migra (Agente 3) e grava a v2. Se não houver nenhuma, padrão. Se a v2 estiver corrompida → copia o bruto para `roadmap_ti_2026_state_v2_corrupt` e tenta v1 ou padrão, com toast explicando. Nunca descartar em silêncio (corrige R01 A.3).
  - Gravação com debounce de 400 ms (as notas não gravam a cada tecla, R01 #12), mais flush em `pagehide` e `visibilitychange:hidden`.
  - Falha de gravação → `persistence: "erro"`, **um único** banner/toast persistente ("Não foi possível salvar. Exporte seu progresso."), sem repetir a cada tecla.
  - Evento `storage` (outra aba) → recarrega e despacha `HYDRATE`.
- **Exportação.** O envelope é:
```ts
interface ExportEnvelopeV2 { app: "roadmap-ti-2026"; kind: "progress"; version: 2; exportedAt: string; contentRevision: string; state: AppStateV2 }
```
  Nome sugerido do arquivo: `roadmap-ti-2026-progresso-AAAA-MM-DD.json`.
- **Importação e validação: escrita à mão, sem Zod (ADR 0005).** Justificativa: o formato é pequeno, a v1 precisa de parsing **tolerante** (avisos em vez de rejeição), a proteção contra `__proto__` exige controle do parse e assim não entram dependências no bundle.
```ts
type ImportIssueCode =
  | "muito_grande" | "json_invalido" | "nao_objeto" | "formato_desconhecido" | "versao_nao_suportada"
  | "chave_proibida" | "tipo_invalido" | "fora_do_dominio" | "id_desconhecido" | "texto_longo_truncado";
interface ImportIssue { path: string; code: ImportIssueCode; severity: "erro" | "aviso"; message: string /* pt-BR */ }
type ImportResult =
  | { ok: true; source: "v2-envelope" | "v2-bruto" | "v1"; state: AppStateV2; warnings: ImportIssue[];
      summary: { topicsWithProgress: number; checkedSubtopics: number; notes: number; checklist: number } }
  | { ok: false; errors: ImportIssue[] };
function importState(raw: string, content: ContentBundle, now: string): ImportResult;
```
  Regras:
  - Tamanho máximo de 1 MB (`muito_grande`).
  - `JSON.parse` com reviver que **descarta** `__proto__`, `constructor` e `prototype` (`chave_proibida`, aviso). Objetos são reconstruídos com `Object.create(null)` → objetos limpos.
  - Detecção de formato: `app==="roadmap-ti-2026" && version===2` → envelope. `version===2 && topics` → v2 bruto. `topics` com chaves `t\d+` e sem `version` → v1 (delegado a `migrateV1`). Qualquer outro caso → `formato_desconhecido`.
  - `version > 2` → `versao_nao_suportada`.
  - Campos inválidos viram **avisos** e assumem o padrão (status fora do domínio → `todo`; ritmo fora de 2–60 → 10). Só a estrutura raiz inválida é erro.
  - Ids desconhecidos não são descartados: vão para `orphaned` (aviso `id_desconhecido`).
  - Notas acima de 20.000 caracteres são truncadas, com aviso.
  - Fluxo de UI: arquivo ou colar → **prévia** com o resumo e os avisos → `ConfirmDialog` "Substituir progresso atual?" → grava o backup → `REPLACE_STATE`.
  - A validação do estado carregado do storage usa o **mesmo** `validateState` (em modo tolerante).
- **Navegador:** `clipboard.ts` (`copyText(text): Promise<boolean>`), `download.ts` (`tryDownload(name, text): boolean` em `try/catch`), `environment.ts` (`isFramed()`, `prefersReducedMotion()`).

### 3.4 Dados
Conteúdo **tipado e estático** em `src/content/**`. A UI lê o conteúdo por import direto nos Client Components. Sem `next/dynamic` e sem fetch. Um `ContentBundle` agregado (`src/content/index.ts`) é o que as funções puras recebem, o que permite injetar fixtures nos testes. Orçamento: o JS do conteúdo pode chegar a ~600 KB não comprimidos. É aceitável para um app estático; não otimizar antes de medir.

---

## 4. Contratos TypeScript (`src/domain/*.ts`)

```ts
// ids.ts
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;      // ids de tópico/projeto/termo/pergunta/fase/trilha
export const SUBTOPIC_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*$/; // "<topicId>--<slug>"
export type TrackId = "fund" | "core" | "hw" | "emb" | "sinais" | "sec" | "ai" | "career";
export type PhaseId = `fase-${0|1|2|3|4|5|6|7|8|9|10}`;
export type TopicId = string; export type SubtopicId = string; export type ProjectId = string;
export type QuestionId = string; export type GlossaryTermId = string; export type RoleId = string;
export type ChecklistItemId = string; // legados preservados: "ats1".."ats7"

// content.ts
export type Priority = "essencial" | "diferencial" | "avancado";      // sem ano no rótulo
export interface Track { id: TrackId; label: string; description: string; color: string /* token hex */; icon: string /* nome lucide */ }
export interface Phase { id: PhaseId; order: number; code: string /* "FASE 0" */; title: string; description: string; /* exibida! */
  outcomes: string[] /* 3–5: "ao final você consegue…" */; milestoneProjectIds: ProjectId[] }
export interface Subtopic { id: SubtopicId; text: string /* `backticks` = código inline */; legacyRef?: `t${number}#${number}` /* doc/rastreio */ }
export type ResourceKind = "documentacao" | "datasheet-manual" | "curso" | "livro-livre" | "ferramenta" | "norma" | "especificacao" | "video";
export interface Resource { kind: ResourceKind; title: string; url: string /* https, domínio na allowlist */; free: boolean;
  lang: "pt-BR" | "en"; note?: string /* ex.: "documento pago; consulte o resumo público" — nunca preço */ }
export interface AiGuidance { strategy: string; prompt: string /* copiável */ }
export interface SelfCheck { question: string; answer: string }
export interface Topic {
  id: TopicId; phase: PhaseId; track: TrackId; priority: Priority; hours: number; order: number;
  title: string;            // sem prefixo numérico ("1. ") — a numeração é visual
  summary: string;          // 1–2 frases
  why: string;              // por que importa (sem números de mercado sem fonte)
  subtopics: Subtopic[];    // ≥ 5, ids estáveis, NUNCA por índice
  tools: string[];          // ≥ 2
  resources: Resource[];    // ≥ 2, gratuitos primeiro
  ai: AiGuidance;
  challenge: string;        // mini-desafio de validação, verificável
  mastery: string[];        // 3–5 critérios objetivos de "dominei"
  selfCheck: SelfCheck[];   // ≥ 2 perguntas de autoavaliação com resposta
  prerequisites: TopicId[]; // mesma fase ou anteriores; grafo acíclico
  legacyId?: `t${number}`;  // sucessor primário de um tópico v1
}
export interface ProjectDeliverable { id: string /* slug único no projeto */; text: string }
export interface Project {
  id: ProjectId; order: number; level: "iniciante" | "intermediario" | "avancado" | "contratacao";
  title: string; summary: string; phaseIds: PhaseId[]; topicIds: TopicId[];
  components: string[]; withoutHardware: string /* como fazer sem hardware, sem preço; sem "100% gratuito" se não for verdade */;
  architecture: string[]; deliverables: ProjectDeliverable[]; proves: string; stretchGoals: string[]; hours: number;
  legacyIndex?: 1 | 2 | 3 | 4 | 5;
}
export type QuestionCategory = "c-memoria" | "arquitetura-mcu" | "eletronica" | "protocolos-perifericos" | "rtos-concorrencia"
  | "linux" | "redes-iot" | "seguranca" | "qualidade-git" | "ia-edge" | "comportamental";
export interface InterviewQuestion { id: QuestionId; category: QuestionCategory; level: "junior" | "pleno";
  question: string; answer: string[] /* parágrafos; `backticks` */; followUps: string[]; topicIds: TopicId[]; legacyIndex?: number }
export interface GlossaryTerm { id: GlossaryTermId; term: string; expansion?: string /* "Inter-Integrated Circuit" */;
  definition: string /* 1–3 frases */; topicIds: TopicId[]; seeAlso: GlossaryTermId[] }
export interface Role { id: RoleId; name: string; tag: string; description: string; coreTopicIds: TopicId[];
  portfolioProjectIds: ProjectId[]; entryTips: string[] /* sem salário */ }
export type ChecklistGroup = "curriculo" | "linkedin" | "github" | "candidatura";
export interface ChecklistItem { id: ChecklistItemId; group: ChecklistGroup; text: string; why?: string }
export interface ContentBundle { tracks: Track[]; phases: Phase[]; topics: Topic[]; projects: Project[];
  questions: InterviewQuestion[]; glossary: GlossaryTerm[]; roles: Role[]; checklist: ChecklistItem[]; revision: string }

// state.ts
export const STORAGE_KEY_V2 = "roadmap_ti_2026_state_v2";
export const STORAGE_KEY_V2_BACKUP = "roadmap_ti_2026_state_v2_backup";
export const STORAGE_KEY_V1 = "roadmap_ti_2026_state_v1"; // somente leitura
export type TopicStatus = "todo" | "doing" | "done";
export type Confidence = "nao-vista" | "revisando" | "confiante";
export interface TopicProgress { status: TopicStatus; checked: SubtopicId[] /* conjunto, ordenado */; notes: string;
  startedAt?: string; completedAt?: string; updatedAt: string }
export interface ProjectProgress { status: TopicStatus; deliverables: string[]; notes: string; updatedAt: string }
export interface AppStateV2 {
  version: 2;
  createdAt: string; updatedAt: string;                       // ISO 8601
  plan: { hoursPerWeek: number; scope: PlanOptions["scope"]; startDate: string | null; trackFocus: TrackId | null };
  topics: Record<TopicId, TopicProgress>;                      // só entradas tocadas (sem criação preguiçosa no render)
  projects: Record<ProjectId, ProjectProgress>;
  checklist: Record<ChecklistItemId, boolean>;
  questions: Record<QuestionId, Confidence>;
  orphaned: { topics: Record<string, unknown>; subtopics: Record<TopicId, string[]>; checklist: Record<string, boolean> };
  migratedFrom: null | { version: 1; at: string; sourceKey: string; report: { mapped: number; orphaned: number; warnings: number } };
}
```
Invariantes testadas: ids únicos por coleção; `Subtopic.id` começa com o `topic.id` dono **no momento da criação**. Se um subtópico for movido de tópico depois, o id **não muda**: o prefixo é só convenção de nascimento, e o teste checa unicidade global, não o prefixo. Datas em ISO; `checked` sem duplicatas.

---

## 5. Blueprint de conteúdo

### 5.1 Regras editoriais (vinculantes; testadas quando possível)
1. pt-BR técnico, preciso, sem inventar. Termo em inglês consagrado entre parênteses na primeira menção.
2. **Links:** só `https`, só domínios da allowlist `src/content/linkPolicy.ts`. Classes permitidas: documentação oficial de projetos e linguagens; fabricantes de silício e ferramentas; organismos de norma e governo (página pública oficial); instituições educacionais com material aberto. Lista inicial:
   - `developer.arm.com`, `st.com`, `docs.espressif.com`, `espressif.com`, `raspberrypi.com`, `datasheets.raspberrypi.com`, `nordicsemi.com`, `docs.nordicsemi.com`, `nxp.com`, `ti.com`, `analog.com`, `microchip.com`;
   - `freertos.org`, `docs.zephyrproject.org`, `zephyrproject.org`, `kernel.org`, `docs.kernel.org`, `bootlin.com`, `buildroot.org`, `docs.yoctoproject.org`, `docs.u-boot.org`, `openocd.org`, `sourceware.org`, `gcc.gnu.org`, `gnu.org`, `cmake.org`, `git-scm.com`, `docs.github.com`;
   - `docs.python.org`, `pyserial.readthedocs.io`, `docs.pytest.org`, `numpy.org`, `matplotlib.org`, `scikit-learn.org`, `pytorch.org`, `tensorflow.org`, `ai.google.dev`, `docs.edgeimpulse.com`, `onnxruntime.ai`, `opencv.org`;
   - `kicad.org`, `docs.kicad.org`, `ngspice.sourceforge.io`, `falstad.com`, `sigrok.org`, `wireshark.org`, `docs.wokwi.com`, `wokwi.com`, `renode.io`, `qemu.org`, `riscv.org`;
   - `rust-lang.org`, `docs.rust-embedded.org`, `embassy.dev`, `probe.rs`, `throwtheswitch.org`, `en.cppreference.com`, `open-std.org`;
   - `mqtt.org`, `docs.oasis-open.org`, `rfc-editor.org`, `datatracker.ietf.org`, `bluetooth.com`, `lora-alliance.org`, `developer.mozilla.org`, `postgresql.org`, `sqlite.org`, `fastapi.tiangolo.com`;
   - `owasp.org`, `nist.gov`, `csrc.nist.gov`, `cve.org`, `etsi.org`, `eur-lex.europa.eu`, `gov.br`, `planalto.gov.br`, `anatel.gov.br`, `iso.org`, `iec.ch`, `ipc.org`, `misra.org.uk`;
   - `ocw.mit.edu`, `khanacademy.org`, `nxp.com` (UM10204, I2C).
   Expandir a allowlist exige justificativa de uma linha no próprio arquivo. Blogs, Medium, YouTube de terceiros, lojas e encurtadores são **proibidos**.
3. **Sem preços** (o teste rejeita `R\$`, `US\$`, `€`, `\$\d`), **sem estatística sem fonte** (o teste rejeita `\d+\s?%` em `why`/`summary`/`proves`; percentuais técnicos ficam em subtópicos ou respostas, com contexto) e **sem promessa de salário/emprego**. Nada de "Edição 2026" ou "Diferencial 2026": o rótulo de revisão vem de `CONTENT_REVISION`.
4. Versões de software **não fixas no texto** ("versão estável vigente do ESP-IDF; confira em docs.espressif.com"). Onde a versão importa, ela entra na nota do recurso.
5. Código inline com `backticks`, renderizado pelo `<InlineCode>` (divide em segmentos; **nunca** `innerHTML`). Isso corrige o sumiço de `<stdint.h>` e as crases literais da v1.
6. Projetos e desafios sempre com caminho **sem hardware** (simulador) e alerta de segurança quando houver rede elétrica ou bateria de lítio.
7. Cada itálico/ênfase vira texto simples: não existe markdown no conteúdo.

### 5.2 Trilhas (8)
| id | rótulo | cor (texto/borda) |
|---|---|---|
| `fund` | Fundamentos científicos | `#a3e635` |
| `core` | Computação & Software | `#38bdf8` |
| `hw` | Hardware & Eletrônica | `#fbbf24` |
| `emb` | Sistemas Embarcados | `#34d399` |
| `sinais` | Sinais & Controle | `#fb923c` |
| `sec` | Segurança & Normas | `#f87171` |
| `ai` | IA & Edge AI | `#c084fc` |
| `career` | Carreira | `#f472b6` |
A cor nunca é o único sinal: o chip sempre tem rótulo e ícone.

### 5.3 Fases (11) e tópicos (77) — lista fechada
Colunas: **#** ordem global · **id** (slug; hash `#topico-<id>`) · trilha · prioridade (E = essencial, D = diferencial, A = avançado) · **h** · **sub** (nº-alvo de subtópicos, mínimo absoluto 5) · pré-requisitos · **leg** (sucessor de) · lacuna R01 A.6 coberta.

**FASE 0 — Preparação e base científica** (`fase-0`, 83 h). Objetivo: aprender a aprender, matemática/física mínimas, bancada segura.
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 1 | `como-estudar-engenharia` | Como estudar engenharia (e usar este roadmap) | fund | E | 6 | 6 | — | — | 14, 15 |
| 2 | `matematica-para-engenharia` | Matemática para engenharia | fund | E | 30 | 8 | — | — | 1 |
| 3 | `fisica-da-eletricidade` | Física da eletricidade | fund | E | 20 | 7 | matematica-para-engenharia | — | 1 |
| 4 | `estatistica-e-probabilidade-aplicadas` | Estatística e probabilidade aplicadas | fund | E | 15 | 6 | matematica-para-engenharia | — | 1, 17 |
| 5 | `seguranca-de-bancada` | Segurança de bancada | hw | E | 6 | 6 | fisica-da-eletricidade | — | 9 |
| 6 | `kit-de-bancada-e-simuladores` | Kit de bancada mínimo e simuladores | hw | E | 6 | 6 | como-estudar-engenharia | — | 10 |

**FASE 1 — Fundamentos de computação e ferramentas** (`fase-1`, 185 h)
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 7 | `estruturas-de-dados-e-memoria` | Lógica, estruturas de dados e memória | core | E | 30 | 7 | matematica-para-engenharia | t1 | — |
| 8 | `linux-e-terminal` | Linux e terminal na prática | core | E | 25 | 7 | — | t2 | — |
| 9 | `git-e-github` | Git, GitHub e engenharia colaborativa | core | E | 15 | 6 | linux-e-terminal | t3 | — |
| 10 | `python-para-engenharia` | Python para engenharia e bancada | core | E | 30 | 8 | linux-e-terminal | — | 5 |
| 11 | `sistemas-operacionais-e-concorrencia` | Sistemas operacionais e concorrência | core | E | 20 | 7 | estruturas-de-dados-e-memoria, linux-e-terminal | — | 6 |
| 12 | `redes-de-computadores` | Redes de computadores (TCP/IP) | core | E | 20 | 7 | linux-e-terminal | — | 6 |
| 13 | `apis-e-bancos-de-dados` | APIs, protocolos web e bancos de dados | core | E | 25 | 6 | redes-de-computadores, python-para-engenharia | t4 | — |
| 14 | `ingles-tecnico-e-datasheets` | Inglês técnico e leitura de datasheets | core | E | 20 | 6 | — | t5 | — |

**FASE 2 — Eletrônica e bancada** (`fase-2`, 147 h)
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 15 | `analise-de-circuitos` | Análise de circuitos CC e CA | hw | E | 25 | 7 | fisica-da-eletricidade, matematica-para-engenharia | — | 1 |
| 16 | `eletronica-essencial-para-firmware` | Eletrônica analógica e digital essencial para firmware | hw | E | 30 | 7 | analise-de-circuitos | t6 | — |
| 17 | `logica-digital` | Lógica digital e circuitos sequenciais | hw | E | 20 | 7 | estruturas-de-dados-e-memoria | — | — |
| 18 | `amplificadores-operacionais-e-condicionamento` | Amplificadores operacionais e condicionamento de sinais | hw | D | 20 | 7 | eletronica-essencial-para-firmware | — | — |
| 19 | `fontes-de-alimentacao-e-potencia` | Fontes de alimentação, baterias e eletrônica de potência | hw | E | 20 | 7 | eletronica-essencial-para-firmware | — | 4 |
| 20 | `instrumentacao-e-diagnostico` | Instrumentação e diagnóstico de hardware | hw | E | 20 | 6 | seguranca-de-bancada, eletronica-essencial-para-firmware | t8 | — |
| 21 | `soldagem-e-montagem` | Soldagem, retrabalho e montagem | hw | D | 12 | 6 | instrumentacao-e-diagnostico | — | 8, 9 |

**FASE 3 — Arquitetura de MCUs e programação de baixo nível** (`fase-3`, 145 h)
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 22 | `arquitetura-de-computadores-e-mcus` | Arquitetura de computadores e microcontroladores | hw | E | 25 | 7 | logica-digital, estruturas-de-dados-e-memoria | t7 | — |
| 23 | `c-para-embarcados` | Linguagem C moderna para embarcados | emb | E | 40 | 8 | estruturas-de-dados-e-memoria | t10 | — |
| 24 | `toolchain-build-e-linker` | Toolchain, build (Make/CMake) e linker | emb | E | 20 | 7 | c-para-embarcados, linux-e-terminal | — | — |
| 25 | `arm-cortex-m-em-profundidade` | ARM Cortex-M em profundidade | emb | D | 20 | 7 | arquitetura-de-computadores-e-mcus, c-para-embarcados | — | — |
| 26 | `risc-v-e-outras-arquiteturas` | RISC-V e outras arquiteturas | emb | A | 10 | 6 | arquitetura-de-computadores-e-mcus | — | — |
| 27 | `cpp-embarcado-e-rust` | C++ embarcado e panorama de Rust `no_std` | emb | D | 30 | 6 | c-para-embarcados | t11 | — |

**FASE 4 — Firmware bare-metal e periféricos** (`fase-4`, 159 h)
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 28 | `microcontroladores-na-pratica` | Microcontroladores na prática (STM32, ESP32, RP2040) | emb | E | 35 | 7 | c-para-embarcados, toolchain-build-e-linker, arquitetura-de-computadores-e-mcus | t12 | — |
| 29 | `protocolos-de-comunicacao-embarcada` | Protocolos de comunicação embarcada (UART, I2C, SPI) | emb | E | 30 | 6 | microcontroladores-na-pratica | t13 | — |
| 30 | `arquitetura-de-firmware` | Arquitetura de firmware (camadas, HAL, FSM, eventos) | emb | E | 20 | 7 | microcontroladores-na-pratica | — | — |
| 31 | `sensores-e-atuadores` | Sensores e atuadores | hw | E | 20 | 7 | microcontroladores-na-pratica, eletronica-essencial-para-firmware | — | — |
| 32 | `barramentos-industriais-e-automotivos` | Barramentos industriais e automotivos (RS-485, Modbus, CAN) | emb | D | 15 | 6 | protocolos-de-comunicacao-embarcada | — | — |
| 33 | `usb-essencial` | USB essencial para dispositivos | emb | A | 12 | 6 | protocolos-de-comunicacao-embarcada | — | — |
| 34 | `baixo-consumo-de-energia` | Projeto para baixo consumo de energia | emb | D | 15 | 6 | microcontroladores-na-pratica, fontes-de-alimentacao-e-potencia | — | 4 |
| 35 | `memoria-flash-e-armazenamento` | Memória flash, sistemas de arquivos e armazenamento | emb | D | 12 | 6 | microcontroladores-na-pratica | — | — |

**FASE 5 — Sinais, controle e projeto de placas** (`fase-5`, 137 h)
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 36 | `sinais-e-sistemas` | Sinais e sistemas (amostragem, Nyquist, frequência) | sinais | E | 20 | 7 | matematica-para-engenharia, analise-de-circuitos | — | 2 |
| 37 | `dsp-pratico` | Processamento digital de sinais na prática | sinais | D | 25 | 7 | sinais-e-sistemas, c-para-embarcados | — | 2 |
| 38 | `controle-e-pid` | Controle em malha fechada e PID | sinais | D | 20 | 7 | sinais-e-sistemas | — | 3 |
| 39 | `motores-e-acionamentos` | Motores e acionamentos (DC, passo, BLDC, encoders) | sinais | D | 20 | 7 | controle-e-pid, fontes-de-alimentacao-e-potencia, sensores-e-atuadores | — | 3 |
| 40 | `esquematicos-e-pcb-kicad` | Esquemáticos e PCB com KiCad | hw | D | 25 | 6 | eletronica-essencial-para-firmware, fontes-de-alimentacao-e-potencia | t9 | — |
| 41 | `pcb-avancado-e-integridade-de-sinal` | PCB avançado e integridade de sinal | hw | A | 15 | 6 | esquematicos-e-pcb-kicad | — | — |
| 42 | `emc-e-projeto-para-conformidade` | EMC e projeto para conformidade | hw | A | 12 | 6 | pcb-avancado-e-integridade-de-sinal | — | 8 |

**FASE 6 — RTOS e conectividade IoT** (`fase-6`, 132 h)
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 43 | `rtos-freertos-e-zephyr` | RTOS na prática (FreeRTOS e Zephyr) | emb | E | 30 | 7 | sistemas-operacionais-e-concorrencia, arquitetura-de-firmware | t14 | — |
| 44 | `zephyr-rtos-em-profundidade` | Zephyr RTOS em profundidade (devicetree, Kconfig, west) | emb | D | 20 | 7 | rtos-freertos-e-zephyr | — | — |
| 45 | `conectividade-iot-e-telemetria` | Conectividade IoT e telemetria resiliente | emb | E | 25 | 6 | rtos-freertos-e-zephyr, redes-de-computadores | t15 | — |
| 46 | `bluetooth-low-energy` | Bluetooth Low Energy em profundidade | emb | D | 15 | 6 | conectividade-iot-e-telemetria | — | — |
| 47 | `lora-e-lpwan` | LoRa, LoRaWAN e outras LPWAN | emb | A | 12 | 6 | conectividade-iot-e-telemetria | — | — |
| 48 | `mqtt-coap-e-protocolos-iot` | MQTT, CoAP e protocolos de aplicação IoT | emb | E | 15 | 7 | conectividade-iot-e-telemetria, apis-e-bancos-de-dados | — | — |
| 49 | `tls-e-certificados-em-dispositivos` | TLS e certificados em dispositivos | sec | E | 15 | 6 | redes-de-computadores, conectividade-iot-e-telemetria | — | 7 |

**FASE 7 — Embedded Linux** (`fase-7`, 129 h)
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 50 | `embedded-linux` | Embedded Linux (SBCs, boot, kernel, rootfs) | emb | D | 35 | 6 | linux-e-terminal, toolchain-build-e-linker, sistemas-operacionais-e-concorrencia | t16 | — |
| 51 | `programacao-de-sistemas-linux` | Programação de sistemas Linux (C, IPC, sockets) | emb | D | 20 | 7 | linux-e-terminal, c-para-embarcados, sistemas-operacionais-e-concorrencia | — | 6 |
| 52 | `buildroot-e-yocto` | Buildroot e Yocto Project | emb | A | 25 | 6 | embedded-linux | — | — |
| 53 | `device-tree-e-drivers-de-kernel` | Device Tree e drivers de kernel | emb | A | 25 | 7 | embedded-linux, programacao-de-sistemas-linux | — | — |
| 54 | `atualizacao-e-operacao-de-linux-embarcado` | Atualização e operação de Linux embarcado | emb | A | 12 | 6 | buildroot-e-yocto | — | — |
| 55 | `linux-de-tempo-real-e-desempenho` | Linux de tempo real e desempenho | emb | A | 12 | 6 | embedded-linux, rtos-freertos-e-zephyr | — | — |

**FASE 8 — Qualidade, segurança e normas** (`fase-8`, 136 h)
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 56 | `debug-profissional` | Debugging profissional (SWD/JTAG, GDB, falhas) | emb | E | 20 | 7 | microcontroladores-na-pratica, toolchain-build-e-linker | **t17 (primário)** | — |
| 57 | `testes-de-firmware` | Testes de firmware (unitários no host, mocks, TDD) | emb | E | 20 | 7 | c-para-embarcados, arquitetura-de-firmware | t17 (sub) | 15 |
| 58 | `hil-e-automacao-de-testes` | Hardware-in-the-loop e automação de testes | emb | D | 15 | 6 | python-para-engenharia, testes-de-firmware, instrumentacao-e-diagnostico | — | — |
| 59 | `ci-cd-para-firmware` | CI/CD para firmware | core | D | 12 | 6 | git-e-github, testes-de-firmware | — | — |
| 60 | `padroes-de-codigo-e-analise-estatica` | Padrões de código (MISRA C, CERT C) e análise estática | sec | D | 12 | 6 | c-para-embarcados | — | 8 |
| 61 | `bootloaders-e-ota` | Bootloaders e atualização OTA | emb | E | 15 | 6 | microcontroladores-na-pratica, memoria-flash-e-armazenamento | t17 (sub) | — |
| 62 | `seguranca-de-firmware` | Segurança de firmware (secure boot, criptografia de flash, assinatura) | sec | E | 15 | 6 | bootloaders-e-ota, modelagem-de-ameacas-e-criptografia | t17 (sub) | 7 |
| 63 | `modelagem-de-ameacas-e-criptografia` | Modelagem de ameaças e criptografia aplicada | sec | E | 15 | 7 | tls-e-certificados-em-dispositivos | — | 7 |
| 64 | `normas-e-regulamentacao` | Normas e regulamentação (panorama) | sec | D | 12 | 7 | seguranca-de-bancada | — | 7, 8 |

**FASE 9 — IA na engenharia e Edge AI** (`fase-9`, 148 h)
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 65 | `ia-como-copiloto-de-engenharia` | IA como copiloto de engenharia (sem vibe coding) | ai | E | 20 | 6 | c-para-embarcados, git-e-github | t18 | — |
| 66 | `fundamentos-de-machine-learning` | Fundamentos de machine learning | ai | E | 25 | 8 | estatistica-e-probabilidade-aplicadas, python-para-engenharia | — | 17 |
| 67 | `dados-e-avaliacao-de-modelos` | Dados, métricas e avaliação de modelos | ai | E | 15 | 6 | fundamentos-de-machine-learning | — | 17 |
| 68 | `etica-privacidade-e-lgpd-com-ia` | Ética, privacidade e LGPD no uso de IA | ai | E | 8 | 6 | ia-como-copiloto-de-engenharia | — | 17 |
| 69 | `integracao-de-ia-e-automacao` | Integração de IA e automação com sistemas | ai | D | 25 | 6 | apis-e-bancos-de-dados, ia-como-copiloto-de-engenharia, dados-e-avaliacao-de-modelos | t19 | — |
| 70 | `edge-ai-e-tinyml` | Edge AI e TinyML em hardware real | ai | A | 35 | 6 | dsp-pratico, fundamentos-de-machine-learning, microcontroladores-na-pratica | t20 | — |
| 71 | `visao-computacional-na-borda` | Visão computacional na borda | ai | A | 20 | 6 | fundamentos-de-machine-learning, embedded-linux | — | — |

**FASE 10 — Carreira e conquista da vaga** (`fase-10`, 83 h)
| # | id | título | trilha | P | h | sub | pré-requisitos | leg | lacuna |
|---|---|---|---|---|---|---|---|---|---|
| 72 | `portfolio-prova-de-trabalho` | Portfólio "prova de trabalho" | career | E | 20 | 6 | git-e-github | t21 | — |
| 73 | `comunicacao-tecnica-e-documentacao` | Comunicação técnica e documentação | career | E | 10 | 6 | git-e-github, ingles-tecnico-e-datasheets | — | 14 |
| 74 | `curriculo-ats-e-linkedin` | Posicionamento, currículo ATS e LinkedIn técnico | career | E | 15 | 6 | portfolio-prova-de-trabalho | t22 | — |
| 75 | `simulacao-de-entrevistas` | Simulação de entrevistas técnicas | career | E | 20 | 6 | portfolio-prova-de-trabalho | t23 | 16 |
| 76 | `carreira-no-brasil` | Carreira no Brasil (estágio, trainee, editais, primeira vaga) | career | E | 8 | 6 | curriculo-ats-e-linkedin | — | 18 |
| 77 | `comunidades-e-open-source` | Comunidades, open source e ética de colaboração | career | D | 10 | 6 | git-e-github | — | 14 |

**Totais-alvo:** 77 tópicos · 1.484 h · ~499 subtópicos · 45 essenciais (904 h) · 21 diferenciais · 11 avançados.
Lacunas R01 A.6 sem tópico próprio e onde estão cobertas: **11** (glossário em `glossary.ts` + `prerequisites` + exibição "depende de / libera") · **12** (gerador de plano) · **13** (`resources` em todo tópico) · **16** (perguntas, §5.6).
Notas de escopo de conteúdo por tópico novo (o executor detalha):
- #1: método de estudo, prática deliberada, revisão espaçada, caderno de engenharia, pedir ajuda com exemplo mínimo reproduzível, regras básicas de IA como tutor.
- #2: álgebra, funções, trigonometria, exponencial/log/dB, números complexos, noções de derivada/integral, vetores/matrizes.
- #5: ESD, tensão de rede (não trabalhar energizado; transformador isolador), baterias de lítio, ferro de solda/fumaça de fluxo, incêndio.
- #6: kit **sem preços** (multímetro, fonte com limite de corrente, protoboard, placa dev, analisador lógico com firmware livre `fx2lafw` + PulseView); Wokwi, Falstad, ngspice, Renode, QEMU.
- #19: LDO × buck/boost, dissipação/térmica, Li-ion e carregadores, proteção de polaridade reversa, fusível/eFuse, medição de consumo.
- #64: IPC-A-610/J-STD-001, EMC, segurança elétrica, homologação Anatel, RoHS, MISRA C, IEC 61508/ISO 26262, EU Cyber Resilience Act 🔍 e ETSI EN 303 645. Sempre como panorama, com link para a página oficial e sem prometer conformidade.

### 5.4 Mapeamento legado → v2 (resumo; tabela índice→id é do Agente 3)
- **Tópicos:** sucessor primário 1:1 (recebe `status` e `notes`).
  t1 → `estruturas-de-dados-e-memoria` · t2 → `linux-e-terminal` · t3 → `git-e-github` · t4 → `apis-e-bancos-de-dados` · t5 → `ingles-tecnico-e-datasheets` · t6 → `eletronica-essencial-para-firmware` · t7 → `arquitetura-de-computadores-e-mcus` · t8 → `instrumentacao-e-diagnostico` · t9 → `esquematicos-e-pcb-kicad` · t10 → `c-para-embarcados` · t11 → `cpp-embarcado-e-rust` · t12 → `microcontroladores-na-pratica` · t13 → `protocolos-de-comunicacao-embarcada` · t14 → `rtos-freertos-e-zephyr` · t15 → `conectividade-iot-e-telemetria` · t16 → `embedded-linux` · t17 → `debug-profissional` · t18 → `ia-como-copiloto-de-engenharia` · t19 → `integracao-de-ia-e-automacao` · t20 → `edge-ai-e-tinyml` · t21 → `portfolio-prova-de-trabalho` · t22 → `curriculo-ats-e-linkedin` · t23 → `simulacao-de-entrevistas`. **23/23.**
- **Subtópicos (120):** cada índice v1 vira **exatamente um** subtópico v2 com id estável, cujo texto preserva o sentido (texto corrigido, quando necessário, conforme §5.8). Regra: o subtópico fica no sucessor primário. **Única exceção, `t17`:** `#0` → `debug-profissional`, `#1` → `testes-de-firmware`, `#2` e `#3` → `bootloaders-e-ota`, `#4` → `seguranca-de-firmware`.
  Cada subtópico v2 vindo da v1 carrega `legacyRef: "tN#i"`, o que permite ao teste conferir 120/120.
- **Checklist:** `ats1`..`ats7` mantêm **o mesmo id** na v2 (textos revistos, §5.7).
- **Projetos:** v1 #1 → `p02`, #2 → `p03`, #3 → `p07`, #4 → `p10`, #5 → `p12`. A v1 não tinha estado de projeto, então nada migra (só o `legacyIndex`, como referência).
- **Perguntas:** as 14 da v1 entram corrigidas, com `legacyIndex` 1–14. A v1 não tinha estado de pergunta.
- **Ritmo:** `pace` (20 ou 10) → `plan.hoursPerWeek`.

### 5.5 Projetos de portfólio (12, progressivos; todos com caminho sem hardware)
| id | nível | título | fases | tópicos-chave | h |
|---|---|---|---|---|---|
| `p01-blink-profissional-e-cli-serial` | iniciante | Blink profissional: timer por hardware, sem `delay`, e CLI serial | 3–4 | c-para-embarcados, microcontroladores-na-pratica | 10 |
| `p02-controlador-ambiental-fsm` | iniciante | Controlador ambiental bare-metal com FSM (leg. 1) | 4 | arquitetura-de-firmware, sensores-e-atuadores | 20 |
| `p03-driver-i2c-spi-do-zero` | intermediario | Driver I2C/SPI do zero + diagnóstico no analisador lógico (leg. 2) | 4 | protocolos-de-comunicacao-embarcada, testes-de-firmware | 25 |
| `p04-bancada-automatizada-python` | intermediario | Bancada automatizada em Python (pyserial, coleta, gráficos, relatório) | 1–4 | python-para-engenharia, instrumentacao-e-diagnostico | 15 |
| `p05-placa-de-sensores-kicad` | intermediario | Placa de sensores em KiCad (regulador, proteção, conector, DRC, Gerber) | 2, 5 | esquematicos-e-pcb-kicad, fontes-de-alimentacao-e-potencia | 30 |
| `p06-controle-pid-de-motor` | intermediario | Controle PID de velocidade de motor DC com encoder | 5 | controle-e-pid, motores-e-acionamentos | 25 |
| `p07-gateway-iot-freertos-mqtt-tls` | avancado | Gateway IoT com FreeRTOS, MQTT sobre TLS e resiliência offline (leg. 3) | 6 | rtos-freertos-e-zephyr, tls-e-certificados-em-dispositivos | 40 |
| `p08-no-ble-baixo-consumo-zephyr` | avancado | Nó BLE de baixo consumo em Zephyr com medição de energia | 4, 6 | zephyr-rtos-em-profundidade, bluetooth-low-energy, baixo-consumo-de-energia | 30 |
| `p09-imagem-linux-buildroot` | avancado | Imagem Linux mínima com Buildroot + serviço systemd + acesso a GPIO/I2C (QEMU ou SBC) | 7 | buildroot-e-yocto, programacao-de-sistemas-linux | 30 |
| `p10-manutencao-preditiva-tinyml` | avancado | Manutenção preditiva na borda com TinyML (leg. 4) | 5, 9 | edge-ai-e-tinyml, dsp-pratico | 40 |
| `p11-ota-seguro-e-ci` | avancado | OTA assinado com rollback + pipeline de CI com testes no host | 8 | bootloaders-e-ota, seguranca-de-firmware, ci-cd-para-firmware | 30 |
| `p12-produto-end-to-end` | contratacao | Produto end-to-end: PCB + firmware OTA + telemetria + diagnóstico assistido por IA (leg. 5) | 5–9 | integracao-de-ia-e-automacao, esquematicos-e-pcb-kicad | 60 |
Cada projeto tem ≥ 3 componentes, 3 itens de arquitetura, ≥ 3 entregáveis com id, `proves` e ≥ 2 `stretchGoals`. Exigência para P03/P07: usar broker local (Mosquitto em Docker) ou alertar que broker público expõe dados. Não dizer "100% gratuito" para o gateway Wokwi→backend local 🔍 (R01 A.5; conferir em docs.wokwi.com).

### 5.6 Perguntas de entrevista (~60 em 11 categorias; mínimo 50)
| categoria | qtd | temas (cada um vira 1 pergunta com id slug) |
|---|---|---|
| `c-memoria` | 8 | volatile × `_Atomic` (leg. 1, corrigida); stack × heap e `malloc` (leg. 2, corrigida); manipular bits (leg. 3); padding (leg. 4); `const` e ponteiros; `static` em escopos; comportamento indefinido; ring buffer sem lock (SPSC) |
| `arquitetura-mcu` | 6 | MMIO; ciclo de vida de uma interrupção e NVIC; DMA; Harvard modificada; sequência de boot e startup (`.data`/`.bss`); endianness |
| `eletronica` | 6 | pull-ups I2C (leg. 5); desacoplamento (leg. 7); MOSFET como chave e RDS(on) × VGS; diodo flyback; divisor para ADC e impedância; LDO × buck |
| `protocolos-perifericos` | 6 | UART/I2C/SPI com modos e GND comum (leg. 6, corrigida); diagnóstico de I2C sem resposta (leg. 8); CPOL/CPHA; CAN e arbitragem; RS-485 e terminação; watchdog |
| `rtos-concorrencia` | 6 | mutex × semáforo e inversão de prioridade (leg. 9); o que não fazer em ISR (leg. 10); dimensionar stack de task; deadlock; filas × notificações; superloop × RTOS |
| `linux` | 5 | 4 componentes do Embedded Linux (leg. 11); device tree; cross-compilation; systemd/journalctl; permissões e grupos para `/dev` |
| `redes-iot` | 5 | TCP × UDP; MQTT QoS e LWT; reconexão com backoff; TLS no MCU (memória, tempo, certificados); BLE GATT |
| `seguranca` | 4 | OTA segura contra queda de energia (leg. 12); secure boot; armazenamento de segredos; modelagem de ameaças de um dispositivo |
| `qualidade-git` | 4 | testar firmware sem hardware; merge × rebase; o que um CI de firmware roda; análise estática e MISRA |
| `ia-edge` | 5 | quantização INT8 (leg. 13, corrigida); qualidade com LLM em firmware crítico (leg. 14); overfitting e validação; matriz de confusão/recall; Nyquist e aliasing na coleta |
| `comportamental` | 5 | STAR com bug difícil; erro que você cometeu; aprender algo novo rápido; discordar em code review; perguntas ao entrevistador |
Cada pergunta tem ≥ 1 parágrafo de resposta, ≥ 1 follow-up e ≥ 1 `topicId`. Autoavaliação por pergunta: `nao-vista` / `revisando` / `confiante`.

### 5.7 Carreira: cargos e checklist
**Cargos (8, sem salário):**
| id | nome | tag |
|---|---|---|
| `firmware-jr` | Dev de Firmware Júnior | C / RTOS / MCU |
| `embarcados-iot` | Dev de Sistemas Embarcados / IoT | MCU + nuvem |
| `embedded-linux-jr` | Engenheiro(a) de Embedded Linux Júnior | Linux / C / Yocto |
| `edge-ai` | Engenheiro(a) de Edge AI / Visão | TinyML / Python / C++ |
| `qa-hil` | QA / Automação de Testes de Hardware (HIL) | Python / instrumentação |
| `hardware-jr` | Projetista de Hardware Júnior | KiCad / analógica / bancada |
| `validacao-hw` | Técnico(a)/Eng. de Validação e Testes de Hardware | bancada / normas / relatórios |
| `estagio-embarcados` | Estágio em Embarcados/Eletrônica | fundamentos + portfólio |

**Checklist (21 itens, ids estáveis):**
- `curriculo`: `ats1`, `ats2`, `ats3`, `ats7`, `cv-palavras-da-vaga`, `cv-pdf-texto-selecionavel`.
- `linkedin`: `ats5`, `ats6`, `li-sobre-tecnico`, `li-projetos-em-destaque`, `li-recomendacoes-reais`.
- `github`: `ats4`, `gh-readme-perfil`, `gh-licenca-e-ci`, `gh-sem-segredos`, `gh-issues-e-commits-claros`.
- `candidatura`: `cand-ler-a-vaga`, `cand-registro-de-candidaturas`, `cand-abordagem-respeitosa`, `cand-preparar-perguntas`, `cand-pos-entrevista`.

Textos legados a revisar: `ats1` (tirar "robôs ATS não leem bem" absoluto e falar em "layouts complexos podem ser mal interpretados por sistemas de triagem") e `ats3` (o exemplo de métrica fica explicitamente marcado como **hipotético**: "use números que você realmente mediu").

### 5.8 Glossário (~150 termos; mínimo 120; id = slug do termo)
- **Eletrônica:** tensão, corrente, resistência, impedância, lei-de-ohm, leis-de-kirchhoff, divisor-de-tensao, pull-up-pull-down, capacitor-de-desacoplamento, esr, mosfet, bjt, rds-on, diodo-flyback, tvs, ldo, conversor-buck, conversor-boost, ripple, amplificador-operacional, histerese, filtro-rc, frequencia-de-corte, decibel, open-drain, nivel-logico, esd.
- **Instrumentação:** multimetro, osciloscopio, trigger, analisador-logico, ponta-de-prova-10x, fonte-de-bancada, limite-de-corrente, largura-de-banda.
- **Arquitetura/MCU:** cpu, mcu, soc, isa, harvard-modificada, von-neumann, registrador, mmio, memoria-flash, sram, eeprom, endianness, interrupcao, isr, nvic, tabela-de-vetores, dma, pll, watchdog, gpio, timer, pwm, adc, dac, mpu-protecao-de-memoria, mmu.
- **C/software:** ponteiro, volatile, atomic, secao-critica, condicao-de-corrida, bitfield, padding, linker-script, arquivo-map, secoes-data-bss-text, toolchain, compilacao-cruzada, abi, stack-overflow, heap, comportamento-indefinido.
- **Protocolos:** uart, baud-rate, i2c, clock-stretching, spi, cpol-cpha, can, can-fd, rs-485, modbus-rtu, usb, crc.
- **RTOS:** rtos, escalonador-preemptivo, task, fila, semaforo, mutex, inversao-de-prioridade, heranca-de-prioridade, deadlock, tick, tempo-real-hard-soft.
- **Redes/IoT:** tcp, udp, ip, dns, mqtt, qos-mqtt, lwt, broker, tls, certificado-x509, coap, ble, gatt, lorawan, wifi-sta-ap, ota.
- **Linux:** kernel, bootloader, u-boot, device-tree, rootfs, buildroot, yocto, systemd, libgpiod, dmesg.
- **Qualidade/segurança:** swd, jtag, gdb, openocd, teste-unitario, mock, hil, integracao-continua, analise-estatica, misra-c, secure-boot, criptografia-de-flash, assinatura-de-firmware, modelagem-de-ameacas, cve, sbom.
- **Sinais/controle:** amostragem, nyquist, aliasing, fft, janelamento, filtro-fir, filtro-iir, pid, encoder, bldc.
- **IA:** machine-learning, dataset, feature, overfitting, matriz-de-confusao, precisao-e-recall, quantizacao-int8, pruning, tensor-arena, tinyml, inferencia, llm, rag, alucinacao, saida-estruturada, eval.
- **Carreira:** ats, metodo-star, portfolio, readme, pull-request, open-source.

### 5.9 Erros técnicos da v1 que o conteúdo novo DEVE corrigir (R01 A.5)
| Item | Correção obrigatória |
|---|---|
| t5 "datasheets de 500 a 1500 páginas" | Distinguir datasheet (elétrico/físico, tipicamente bem menor) de reference manual (registradores, pode ter milhares de páginas), **sem números exatos** |
| t10 "C99/C11" | C11/C17 como base prática; C23 (ISO/IEC 9899:2024) como padrão atual; mencionar o suporte variável dos compiladores |
| t10 "90% dos testes técnicos" | Remover |
| Pergunta volatile | `volatile` = acessos a MMIO e flags de ISR de tamanho atômico; **não** garante atomicidade nem ordenação entre threads → `_Atomic`/seção crítica/primitivas do RTOS |
| Pergunta stack/heap | Fragmentação ocorre com ou sem MMU; sem MMU não há remapeamento e a falta de memória costuma ser fatal → alocação estática ou pools |
| Pergunta UART/I2C/SPI | I2C: Standard 100 kHz, Fast 400 kHz, Fast-mode Plus 1 MHz, High-speed 3,4 MHz, Ultra Fast-mode 5 MHz (unidirecional); GND comum; terminologia controlador/alvo (UM10204 rev. 7, NXP); SPI com nomes SDO/SDI/CS citados junto de MOSI/MISO |
| Pergunta quantização | Perda de acurácia "geralmente pequena, **medir sempre**"; aceleração SIMD inteira depende da extensão DSP (Cortex-M4/M7/M33 com DSP, M55 com Helium), ausente no M0/M0+ |
| t7 Harvard × Von Neumann | M3/M4/M7: barramentos separados num mapa de memória unificado ("Harvard modificada"); M0/M0+: Von Neumann |
| t7 modos de baixo consumo | Separar por fabricante (ex.: Sleep/Stop/Standby na ST; Light-sleep/Deep-sleep na Espressif) |
| t6 prompt "MOSFET logic-level" | Exigir RDS(on) especificado no VGS que o MCU fornece (≤ 3,3 V) ou usar driver de gate |
| t20 prompt 100 Hz | Taxa de amostragem compatível com o fenômeno (vibração de máquina: da ordem de kHz; ex.: ADXL345 até 3,2 kHz); explicar aliasing e filtro anti-aliasing |
| t8 "Saleae clone" | "Analisador baseado em FX2 com firmware livre (`fx2lafw`) + sigrok/PulseView" |
| Afirmações de mercado (t11, t15, t16, t18, t20, t22) e "recalls milionários" (t17) | Reescrever como orientação técnica, sem números, ranking ou promessa |
| Projeto 3 "100% gratuito" | Retirar a afirmação; indicar broker local; 🔍 conferir docs.wokwi.com sobre gateway privado |
| t9 "KiCad 8/9", t12 "ESP-IDF v5.x", t20 nome LiteRT Micro, t23 "Pramp" | 🔍 Conferir na fonte oficial no momento da escrita. Usar "versão estável vigente" e o nome atual; remover serviço não verificável |
| "Edição 2026" / "Diferencial 2026" | Prioridade `diferencial` sem ano; revisão do conteúdo em `CONTENT_REVISION` |

---

## 6. Design system (ADR 0003)

### 6.1 Princípios
Escuro único (`color-scheme: dark`), brilho difuso de baixa saturação, vidro **só em cartões e elementos flutuantes** sobre fundo sólido (nunca uma folha translúcida em página inteira; Livro `fullpage-vidro-translucido`), bordas iridescentes finas, tipografia geométrica, números grandes e leves. Inspiração, não cópia: sem marca, sem pixel-art e sem layout literal.

### 6.2 Tokens (`@theme` em `globals.css`)
**Cores**
| token | valor | uso |
|---|---|---|
| `--color-bg` | `#07060b` | fundo da página |
| `--color-bg-2` | `#0b0a12` | faixas/seções |
| `--color-surface` | `#120e1a` | cards |
| `--color-surface-2` | `#1a1526` | card elevado, inputs |
| `--color-surface-3` | `#231c33` | hover, barras do Gantt |
| `--color-line` | `rgba(255,255,255,.08)` | bordas |
| `--color-line-strong` | `rgba(255,255,255,.14)` | bordas em foco/hover |
| `--color-text` | `#f3f1f7` | texto principal (≈ 17:1 sobre surface) |
| `--color-text-muted` | `#b4adc4` | texto secundário (≈ 8:1) |
| `--color-text-subtle` | `#8f88a3` | rótulos (≈ 5:1; nunca abaixo de 13px) |
| `--color-primary` | `#8b5cf6` | marca, anéis, bordas ativas |
| `--color-primary-strong` | `#7c3aed` | fundo de botão primário (texto branco ≈ 5,7:1) |
| `--color-primary-text` | `#c4b5fd` | links e texto em roxo (≈ 9:1) |
| `--color-magenta` | `#ee5bea` | anel 2, destaques |
| `--color-blue` | `#4c74f4` | anel 3, gráficos |
| `--color-blue-text` | `#9db4fb` | texto azul |
| `--color-success` | `#4ac58e` | concluído |
| `--color-warning` | `#fd9e61` | em andamento |
| `--color-danger` | `#f87171` | erro, reset |
| trilhas | §5.2 | chips/faixas |
Todos os pares texto/fundo são verificados por teste de contraste (§7): AA 4.5:1 para texto normal e 3:1 para elementos gráficos e foco.

**Gradientes e efeitos**
- `--gradient-brand: linear-gradient(135deg, #4c74f4 0%, #a14cef 50%, #ee5bea 100%)` (barras de progresso de destaque, ícone em círculo, borda iridescente).
- `--gradient-iridescent: linear-gradient(90deg, #7dd3fc, #c084fc, #f0abfc, #fdba74)` (borda de 1px do CTA e da "janela" do herói, aplicada via `background-clip` com padding-box/border-box).
- `--glow-mesh`: `radial-gradient(55% 45% at 12% 8%, rgba(19,37,97,.60), transparent 70%), radial-gradient(35% 40% at 6% 42%, rgba(119,57,48,.40), transparent 70%), radial-gradient(45% 45% at 88% 0%, rgba(161,76,239,.28), transparent 70%)` sobre `--color-bg`, fixo no topo da Início.
- Vidro: `--glass-bg: rgba(255,255,255,.04)`, `--glass-blur: 16px`, `backdrop-filter: blur(var(--glass-blur)) saturate(140%)`, borda `--color-line`. Com `@supports not (backdrop-filter: blur(1px))`, fundo sólido `#15111e`.
- Brilho interno de card: `radial-gradient(80% 60% at 50% 120%, rgba(77,39,116,.55), transparent 70%)`.

**Raios:** `--radius-sm 8px` · `--radius-md 12px` · `--radius-lg 16px` · `--radius-xl 20px` · `--radius-2xl 28px` · `--radius-pill 999px`. O CTA principal tem **canto chanfrado** via `clip-path` num canto (só decorativo; o foco usa `outline`, sem ser cortado).
**Sombras:** `--shadow-card: inset 0 1px 0 rgba(255,255,255,.04), 0 20px 40px -24px rgba(0,0,0,.7)` · `--shadow-glow: 0 0 0 1px rgba(161,76,239,.35), 0 10px 30px -10px rgba(161,76,239,.45)` · `--shadow-dialog: 0 30px 80px -20px rgba(0,0,0,.8)`.
**Espaçamento** (base 4px): 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96. Gutter de página: 16px (< 480), 24px (< 1024), 32px.
**Tipografia.** Escala sobrescrita no `@theme`, com nada abaixo de 13px:
| token Tailwind | tamanho | uso |
|---|---|---|
| `text-xs` | 13px (0.8125rem) | rótulos mono maiúsculos, legenda |
| `text-sm` | 14px | metadados, tabela |
| `text-base` | 16px (17px a partir de 768px, via `html{font-size}` responsivo ou token) | corpo |
| `text-lg` | 18px | título de card |
| `text-xl` | 20px | subtítulos |
| `text-2xl` | 24px | título de seção |
| `text-3xl` | 30px | título de view |
| `text-4xl` | 36px | números grandes |
| `text-display` | `clamp(2.5rem, 6vw, 4rem)` | herói |
Line-height de 1.6 no corpo e 1.15 nos títulos. Rótulos mono com `letter-spacing: .08em`.

**Fontes** (`next/font/google`, self-hosted no build): **Manrope** (variável, 400–800; títulos e corpo) → `--font-sans`; **JetBrains Mono** (400–600; rótulos e código) → `--font-mono`. `subsets: ["latin", "latin-ext"]`, `display: "swap"`, `adjustFontFallback` (padrão). Fallbacks: `ui-sans-serif, system-ui, "Segoe UI", Roboto, sans-serif` e `ui-monospace, "SFMono-Regular", Menlo, monospace`. Se o build ficar sem rede, trocar para `next/font/local` com os `.woff2` baixados das próprias fontes do Google (licença OFL) para `src/app/fonts/` (registrar no 04).

**Movimento:** durações de 150/250/400 ms, `cubic-bezier(.2,.8,.2,1)`. Toda animação fica dentro de `@media (prefers-reduced-motion: no-preference)`. Não animar `scale` em alvos interativos (Livro `keyframe-escala-encolhe-alvo`): usar opacidade, cor ou `translate`.

### 6.3 Componentes
| Componente | Especificação |
|---|---|
| **Sidebar de ícones** (≥ 1024) | pílula vertical de 72px, `surface`, ícones lucide 22px com traço de 1.75; item ativo em círculo `primary-strong` de 44px com `aria-current="page"`; rótulo como tooltip **e** `aria-label`; "Dados" no pé |
| **BottomNav** (< 1024) | fixa, vidro, 5 itens de 44px+ com rótulo visível de 13px; `padding-bottom: env(safe-area-inset-bottom)` |
| **Header** | título da view (h1), busca em pílula `surface-2` (ícone à direita, combobox), botão "Dados" |
| **GlassCard** | raio xl, vidro, borda line, `shadow-card`, título 18px e ação em `IconButton` circular com contorno |
| **ProgressRing** | SVG de 3 anéis concêntricos (geral por horas = blue; essenciais = magenta; projetos = primary), `stroke-linecap: round`, valor central grande e leve, legenda com dot + nome + % ; `role="img"` + `aria-label` com os 3 valores |
| **Timeline de fases (Gantt)** | eixo = fases em ordem, comprimento proporcional às horas, barra `surface-3` com faixa colorida de 4px à esquerda (cor da trilha predominante) e preenchimento de progresso; linhas verticais tracejadas por marco; < 700px vira lista vertical; cada barra é link para `#roadmap` com a fase filtrada (estado local) |
| **Tabela de tópicos** | `<table>` com `<caption>` e cabeçalho 14px `text-subtle`; colunas tópico, fase, trilha, horas, progresso (mini barra + %), status; linhas clicáveis via link no título; < 640px vira lista de cards (sem rolagem horizontal da página) |
| **TopicCard** | `<a href="#topico-id">` (teclado nativo), chip de trilha, prioridade, horas, barra de progresso, contagem de subtópicos; foco visível |
| **Drawer** | `<dialog>` aberto com `showModal()` (inerte por trás, Esc nativo via evento `cancel`), lateral direita ≥ 768px (largura de 560px) e folha inferior em tela cheia < 768px; `height: 100dvh` (não `100vh`); `aria-labelledby` = título; foco inicial no título; ao fechar, devolve o foco ao gatilho e restaura o hash |
| **ConfirmDialog** | `<dialog>` com título, texto e botões "Cancelar" (foco inicial) / ação destrutiva em `danger` |
| **Chips de status** | "A fazer", "Em andamento", "Concluído": texto + ícone (círculo, meia-lua, check), cor como reforço |
| **SegmentedControl** | status do tópico e ritmo: `role="radiogroup"` com setas; alvos de 44px |
| **Tabs** | categorias de perguntas: padrão WAI-ARIA (tablist/tab/tabpanel, roving tabindex, Home/End) |
| **Disclosure** | pergunta/resposta e autoavaliação: `<button aria-expanded aria-controls>`; o estado não se perde ao filtrar (chave por id) |
| **Toast/Toaster** | região `role="status" aria-live="polite"` (erros em `role="alert"`), empilhamento máximo de 3, 5 s, botão fechar de 44px; o erro de storage é banner persistente, não toast repetido |
| **CopyButton** | `onClick` → `copyText`; estado "Copiado" só após sucesso; fallback com textarea |
| **Checkbox de subtópico** | `<label>` inteiro é o alvo (≥ 44px de altura) com o `input` visualmente customizado, sem `display:none` nem 1px como alvo (Livro `input-oculto-alvo-pequeno`) |
| **HeroBoard** (ilustração herói) | SVG original isométrico: placa de desenvolvimento roxo-escura com MCU QFN central (pinos e marcação), trilhas com gradiente de marca, cristal, conector USB e header de pinos; à direita, tela de osciloscópio com grade e traço (senoide + onda quadrada) com animação de `stroke-dashoffset` (desligada em reduced-motion); cartões de vidro flutuantes ("UART 115200 8N1", "I2C 0x76 ACK", "ADC 12 bits"); esferas decorativas verde e roxa. Ocupa ≥ 45% da largura da primeira dobra no desktop e 100% abaixo do título no mobile. `role="img"`, `<title>` e `<desc>` em pt-BR. Sem texto essencial dentro do SVG |

### 6.4 Layout responsivo
Breakpoints: 360 (base) · 480 · 700 (painel ao lado do chat) · 1024 (sidebar) · 1280 · 1536. Container máximo de 1280px.
- Início desktop: herói em 2 colunas (texto | ilustração), depois um grid de 12 colunas: anéis (4), números (4), "continuar" (4), Gantt (8), próximos passos (4) e tabela (12).
- Em 700px: 1–2 colunas.
- Em 360px: 1 coluna e herói empilhado.

---

## 7. Acessibilidade e qualidade

### 7.1 Regras de UI
- Tudo operável por teclado: cards são links; drawer e diálogos são `<dialog>`; abas e segmentados com setas; busca como combobox. **Foco visível** global: `:focus-visible { outline: 2px solid #c4b5fd; outline-offset: 2px }`, nunca removido.
- Semântica: `<html lang="pt-BR">`, um `<h1>` por view, landmarks (`nav`, `main`, `header`), link "Pular para o conteúdo", `aria-current` na nav, `aria-live` nos toasts e `aria-expanded` nas disclosures.
- Contraste AA (tokens da §6.2). Alvos ≥ 44×44. Fonte ≥ 13px. `prefers-reduced-motion` respeitado. Zoom de 200% sem perda de conteúdo.
- `<noscript>` com mensagem e um resumo das fases (corrige "todo o conteúdo depende de JS").
- **Proibido:** `innerHTML`, `dangerouslySetInnerHTML` (lint), `eval`, emojis como ícone, `alert/confirm/prompt/print` direto, `document.execCommand`, `100vh` em overlays e `overflow-x:hidden` no `body`.

### 7.2 Testes mínimos exigidos (Vitest, exceto onde indicado)
| Arquivo | O que prova |
|---|---|
| `src/content/content.test.ts` | ids únicos (tópicos, subtópicos **globalmente**, projetos, entregáveis por projeto, perguntas, termos, checklist); `SLUG_RE`/`SUBTOPIC_ID_RE`; pré-requisitos existentes, na mesma fase ou anteriores e sem ciclos; ≥ 5 subtópicos, ≥ 2 recursos, ≥ 2 ferramentas, ≥ 3 critérios de domínio e ≥ 2 autoavaliações por tópico; URLs `https` na allowlist; nenhuma ocorrência de preço nem de `%` em `why`/`summary`/`proves`; nenhum "2026" em prioridade/título; **contagens mínimas** (§8.2); `legacyId` t1..t23 únicos e completos; **120/120 `legacyRef`** únicos; `ats1..ats7` presentes; todo `topicIds` de perguntas, termos, cargos e projetos existe |
| `src/infrastructure/migration/migrateV1.test.ts` | (do Agente 3) v1 completo, parcial, arrays curtos e longos, status e pace inválidos, notas preservadas, ATS preservado, `t17` realocado, **v1 nunca apagada**, idempotência |
| `src/infrastructure/transfer/importState.test.ts` | envelope v2, v2 bruto, v1 exportado, JSON inválido, `{"topics":1}`, `{"topics":{"t1":{}}}` (aviso, não crash), `__proto__` descartado, > 1 MB, versão 3, ids órfãos preservados, notas truncadas |
| `src/infrastructure/storage/persistence.test.ts` | storage ausente ou lançando erro → estado em memória + status `memoria`; v2 corrompida → cópia `_corrupt` + fallback; debounce/flush; backup antes de importar e resetar; a chave v1 nunca é escrita |
| `src/application/progress/reducer.test.ts` + `selectors.test.ts` | regras de status automático, datas, ponderação por horas, progresso por fase/trilha, estimativa de semanas |
| `src/application/filters/filters.test.ts` + `search/searchIndex.test.ts` | combinações de filtros; busca sem acento ("eletronica" acha "Eletrônica"); ordenação da pontuação; `<stdint.h>` buscável |
| `src/application/plan/weeklyPlan.test.ts` | 5/10/20 h; respeita pré-requisitos; ignora concluídos; inclui pré-requisito fora do escopo; máx 2 tópicos por semana; revisões +1/+3/+8; marcos de fase com projetos; determinismo |
| `src/application/routing/hashRoute.test.ts` | parse/format de todas as rotas; hash inválido → início; sem `#/` nem query |
| `src/components/views/views.test.tsx` | render das 8 views sem erro; drawer abre por teclado (Enter no card) e devolve o foco; `<stdint.h>` aparece como texto; copiar com clipboard rejeitado → fallback; dialog de importação mostra a prévia |
| `src/test/a11y-tokens.test.ts` | contraste dos pares de tokens ≥ AA; varredura de `src/**/*.{css,tsx}` sem `font-size` < 13px nem `text-[..px]` < 13 |
| `scripts/relativize-lib.test.mjs` | regras HTML/CSS/JS, payload RSC escapado, profundidade, idempotência |
| `npm run verify:export` | §2.4 A |
| `e2e/export.spec.ts` (Playwright) | §2.4 B: subdiretório, iframe sandbox, storage bloqueado, 360/700/1280 sem overflow, zero erro de console, alvos de 44px |

---

## 8. Plano de execução e aceite

### 8.1 Passos (em ordem; cada um termina com o check indicado verde)
| # | Passo | Check de saída |
|---|---|---|
| E0 | Conferir branch `feature/roadmap-nextjs` e `git status`; ler 01/02/03 | — |
| E1 | **Spike do export (risco nº 1):** `package.json` manual com versões exatas, `npm install`, `next.config.ts`, `tsconfig`, `biome.json`, `layout.tsx` com fontes, `page.tsx` com 1 Client Component e `app/icon.svg`; `scripts/relativize-lib.mjs` + `relativize-export.mjs` + `serve-out.mjs` + `verify-export.mjs` + testes do relativize | `build` + `verify:export` verdes num app mínimo. Se falhar, registrar no 04 e ajustar o script antes de seguir |
| E2 | Vitest (config, setup com cleanup e polyfill de dialog) + Playwright mínimo (subdiretório + iframe) | `test`, `test:e2e` verdes |
| E3 | `domain/*` (tipos), `content/tracks.ts`, `phases.ts`, `linkPolicy.ts`, `meta.ts`, 1 tópico de exemplo + `content.test.ts` (com contagens mínimas atrás de uma flag `STRICT_COUNTS` desligada até E11) | `typecheck`, `test` |
| E4 | Infra: `safeStorage`, `persistence`, `validateState`, `importState`, `exportState` + testes | `test` |
| E5 | Migração v1→v2 conforme `03-mudanca-migracao.md` + fixtures + testes | `test` |
| E6 | Aplicação: store/reducer/selectors, filtros, busca, plano semanal, hash route + testes | `test` |
| E7 | Design system: tokens `@theme`, `globals.css`, primitivas `ui/*`, ícones, `HeroBoard` + teste de tokens | `lint`, `test` |
| E8 | Shell (Sidebar/BottomNav/Header/busca) + roteador + as 8 views em esqueleto + teste de render | `test`, `build`, `verify:export` |
| E9 | Roadmap: filtros, cards/tabela, `TopicDrawer` completo (status, checklist, notas com debounce, recursos, prompt, autoavaliação) | `test` |
| E10 | Início (herói, anéis, Gantt, próximos passos, tabela); Projetos; Carreira (cargos, checklist, perguntas em abas); Glossário; Plano; Sobre (exportar/importar/reset/imprimir condicional) | `test` |
| E11 | **Conteúdo completo**, um arquivo por fase (`fase-00.ts` … `fase-10.ts`), mais `projects`, `interview`, `glossary`, `roles` e `checklist`. Paralelizável em subagentes, **um escritor por arquivo**. Ligar `STRICT_COUNTS`. Conferir os itens 🔍 nas fontes oficiais e rodar `links:check` manualmente | `test` (contagens), `lint` |
| E12 | E2E completo (§2.4 B) + revisão visual em 360/700/1280 | `test:e2e` |
| E13 | `npm run check` completo; revisar o `git diff`; escrever `docs/pipeline/04-execucao.md` (o que foi feito, desvios do 02 com justificativa, contagens reais, pendências 🔍) | `check` verde |

### 8.2 Critérios objetivos de aceite
**Checks**
- 🟢 `npm run lint`, `typecheck`, `test`, `build`, `verify:export` e `test:e2e` sem erro (equivalente a `npm run check` verde).
- 🟢 `verify:export`: 0 referências absolutas, 0 assets externos e 100% dos assets resolvidos sob `/x/y/` e `/x/y/index.html`.
- 🟢 E2E: 0 `console.error`/`pageerror`/`requestfailed` no subdiretório e no iframe sandbox; render com `localStorage` bloqueado; `scrollWidth ≤ clientWidth` em 360/700/1280.

**Conteúdo**
- 11 fases (todas com `description` e `outcomes` exibidos).
- ≥ 75 tópicos (alvo 77), cada um com ≥ 5 subtópicos, e ≥ 480 subtópicos no total.
- ≥ 12 projetos; ≥ 50 perguntas (alvo 60) em 11 categorias; ≥ 120 termos de glossário; 8 cargos; ≥ 21 itens de checklist com `ats1..ats7`.

**Migração**
- 23/23 tópicos legados com sucessor; 120/120 subtópicos legados com id sucessor (`legacyRef`).
- Fixture v1 real migrada sem perda de status, checks, notas, ATS e ritmo.
- A chave v1 continua intacta após carregar a v2.

**Correção**
- Os itens da §5.9 corrigidos (verificação por leitura no 05-auditoria).
- `<stdint.h>` visível; nenhum `innerHTML`/`dangerouslySetInnerHTML`.
- Importar `{"topics":1}` não quebra o app.

**Design/a11y**
- Nenhuma fonte < 13px; alvos ≥ 44px; foco visível; reduced-motion respeitado.
- Ilustração SVG original na primeira dobra; sem emojis como ícone.
- Tema escuro único com `colorScheme: 'dark'` nos testes.

**Processo**
- Nenhum commit, push ou deploy.
- Nenhuma pasta `.claude/` ou `.agents/` criada; nenhum `AGENTS.md`/`CLAUDE.md` gerado por scaffold. Se o `next dev` gerar um, registrar no 04 e não versionar sem decisão humana.
- Nenhum segredo nem dado pessoal.

---

## 9. Entrada para o Agente 3 (dev-mudanca)

**Onde está o que você precisa:**
- Contrato v1: R01 §A.3 (`legado:2268-2314`). Textos dos 120 subtópicos: `legado:1682-2077` (blocos `subtopics: [...]`).
- Mapeamento de tópicos e regra dos subtópicos: **§5.4** deste documento. Tipos de destino: **§4** (`AppStateV2`, `TopicProgress`, `orphaned`, `migratedFrom`).
- Pontos de integração: `src/infrastructure/migration/legacyMap.ts` (dados) e `migrateV1.ts` (função), chamados por `persistence.ts` (carga) e por `importState.ts` (arquivo exportado pela v1).

**O seu artefato (`docs/pipeline/03-mudanca-migracao.md`) deve entregar:**
1. A **tabela de 120 linhas** `tN#i → (topicIdV2, subtopicIdV2, texto v2)`, com os ids no formato `<topicId>--<slug>` (ex.: `c-para-embarcados--tipos-de-tamanho-fixo`). Essa tabela é **vinculante** para o executor: os ids entram no conteúdo com `legacyRef`.
2. A assinatura e a semântica de `migrateV1(raw: unknown, content: ContentBundle, now: string): { state: AppStateV2; report: MigrationReport }`.

**O que você precisa decidir (e registrar):**
- **`t17` realocado:** se o status v1 `done` de `t17` deve marcar como concluídos os subtópicos realocados (recomendação do arquiteto: **não**; status e notas vão só para `debug-profissional`, e cada subtópico leva apenas o próprio booleano).
- Status v1 `done` com subtópicos desmarcados: manter `done` (recomendado, fiel ao usuário) ou rebaixar para `doing`.
- `completedAt`/`startedAt` na migração: ausentes (a v1 não tem datas; recomendado) ou `now`.
- Arrays v1 mais longos que o conteúdo v1 (índices ≥ tamanho): ir para `orphaned.subtopics` (recomendado) ou descartar com aviso.
- Gatilho da migração: v2 ausente e v1 presente → migra e grava a v2, nunca toca a v1. Se **ambas** existirem: v2 vence (recomendado), mais a opção "reimportar do v1" em Sobre.
- Rollback: como voltar ao HTML v1 (a chave v1 intacta basta) e como reverter a v2 (apagar `roadmap_ti_2026_state_v2` pela UI de reset, com backup).
- Fixtures: uma v1 "real" (23 tópicos preenchidos, formato do export `legado:2794-2805`), uma parcial (0 a 23 entradas, criação preguiçosa) e uma malformada.

---

## 10. Decisões registradas (ADRs)
| ADR | Decisão |
|---|---|
| `docs/adr/0001-export-estatico-relativo.md` | `output: 'export'` + pós-processamento relativo + verificadores estático e e2e |
| `docs/adr/0002-typescript-5-9-e-biome.md` | TS 5.9.3 + Biome 2.6.11 no lugar de TS 7/ESLint |
| `docs/adr/0003-tailwind-4-e-tokens.md` | Tailwind 4 com `@theme` e escala tipográfica mínima de 13px; tema escuro único |
| `docs/adr/0004-ids-estaveis-e-estado-v2.md` | ids slug estáveis (subtópicos incluídos), nova chave v2, v1 somente leitura, sucessor 1:1 |
| `docs/adr/0005-validacao-de-importacao-manual.md` | validador escrito à mão, tolerante, com issues tipadas; sem Zod |
| `docs/adr/0006-rota-unica-e-hash.md` | uma rota + views por `#hash`; `next/link`/`next/dynamic`/`next/image` proibidos via lint |
| `docs/adr/0007-politica-de-conteudo-e-links.md` | allowlist de domínios canônicos, sem preços/estatísticas sem fonte, versões não fixas no texto |

## Limitações
- Não rodei `next build` (escopo do arquiteto: sem instalar nada). A estratégia de relativização é deduzida do formato conhecido do export e fica **provada ou refutada no passo E1**, antes de qualquer UI. Se o runtime do Turbopack montar o caminho dos chunks de forma que a regra de JS não cubra, o executor ajusta `relativize-lib` (o verificador aponta o arquivo exato) e registra no 04.
- 🔍 Comportamento da Vercel com o `out/` pós-processado (§2.3) e os itens de conteúdo 🔍 (§5.9) dependem de checagem na fonte oficial pelo executor.
- Horas por tópico são estimativas didáticas para planejamento, não medições. A UI deve dizer isso em "Sobre".
