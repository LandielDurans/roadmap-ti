---
tipo: recurso
categoria: runbook
situacao: rascunho
atualizado: 2026-12-28
revisar_ate: 2027-03-26
tags: [runbook, ops, deploy, nextjs, export-estatico]
---
# Runbook — Roadmap TI 2026 (Next.js, export estático relativo)

> Todos os comandos deste documento existem no repositório (`package.json`, `scripts/*.mjs`) ou são ferramentas padrão (`node`, `npm`, `npx`, `curl`, `grep`, `ss`).
> As saídas "esperadas" foram copiadas de execuções reais (Node 26.15.0, npm 12.2.3, Linux), sem as linhas `npm notice`. A data está junto de cada bloco; onde não há data, é 2026-12-18.
> **Nenhum agente faz commit, push ou deploy.** Publicar é decisão do humano.

## 1. Visão rápida

| Item | Valor |
|---|---|
| O que é | Roadmaps interativos em pt-BR, agrupados por família, com aulas e exercícios corrigidos no navegador. Quais estão no ar e os números de cada um: [README](../README.md#o-que-tem-dentro), gerado do conteúdo por `npm run readme:contagens`. O progresso de todos fica junto, no `localStorage` do navegador. |
| Stack | Next.js 16.5.3 (App Router, Turbopack), React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.5, Biome 2.6.11, Vitest 5.1.2, Playwright 1.66.1 e npm (`package.json`). |
| Saída | `output: "export"` + `trailingSlash: true` (`next.config.ts:6-7`) geram `out/`, que o pós-build `scripts/relativize-export.mjs` deixa com caminhos **relativos** (`./_next/…`). Isso funciona em qualquer subcaminho. |
| Entrypoint | `src/app/layout.tsx` (`RootLayout`: fontes, `<title>`, `<meta name="claude:search">`, `<noscript>`) → `src/app/page.tsx` (`<App />`) → `src/components/App.tsx` (`App`: providers + Shell). Rotas só por hash: `src/application/routing/hashRoute.ts`. |
| Backend / segredos | **Nenhum.** O app é 100% estático: sem API, sem `.env`, sem variáveis de ambiente. Só os testes e scripts leem variáveis (§3.2). Em uso, o navegador baixa do próprio site as aulas (um arquivo por fase) e os motores dos exercícios (`motores/`), só quando a pessoa chega neles. Os dados do usuário nunca saem do navegador. |
| Chaves do navegador | `roadmap_ti_2026_state_v2` (atual), `…_v2_backup`, `…_v2_corrupt` e `roadmap_ti_2026_state_v1` (HTML antigo, **somente leitura**) (`src/domain/state.ts:12-16`). |
| Portas | `3210` = `npm run dev`. `3211` = `npm run preview`, `verify:export` e o servidor do Playwright para `out/`. `3212` = servidor do Playwright para `dist-claude/`. `3213` = `verify:claude`. Use **apenas 3210–3219**: a 3000 e a 5432 são de outros serviços da máquina. |
| Destinos | **A)** página hospedada no Claude, publicada a partir de `dist-claude/` (pacote derivado de `out/` sem segmentos de caminho iniciados por `_`; iframe sandbox, subcaminho desconhecido). **B)** Vercel, a partir de `out/`, por decisão e ação do humano. Projeto pessoal: **não usar as VPS da Limen nem da JusMed**. |

## 2. Pré-requisitos e health check

| # | Item | Comando de checagem | Saída esperada (real) | Se falhar |
|---|---|---|---|---|
| 1 | Node ≥ `engines` (`>=20.9.0`, `package.json:7`) | `node -v` | `v26.15.0` (qualquer ≥ 20.9.0 serve) | Instalar Node LTS ≥ 20.9 (o agente pode fazer). |
| 2 | npm | `npm -v` | `12.2.3` | Vem com o Node. |
| 3 | Dependências travadas | `npm ci` | `added 133 packages, and audited 140 packages in 5s` … `found 0 vulnerabilities` | Precisa de rede até o registro npm. Não use `npm install` para "consertar": ele altera o `package-lock.json`. |
| 4 | Chromium do Playwright (só para `test:e2e`/`check`) | `npx playwright install --dry-run chromium` | `Chrome for Testing 161.0.8219.4 (playwright chromium v1260)` / `Install location: …/ms-playwright/chromium-1260` | `npx playwright install chromium` (download, o agente pode fazer). Se a pasta não existir, o e2e falha com "Executable doesn't exist". |
| 5 | Rede para `next/font` no build | `curl -s -o /dev/null -w "%{http_code}\n" "https://fonts.googleapis.com/css2?family=Manrope"` | `200` | Sem rede, o `next build` falha (§6). Liberar o acesso ou configurar `HTTPS_PROXY`. Os arquivos de fonte vão para dentro de `out/`, então o **navegador** nunca acessa o Google. |
| 6 | Portas livres | `ss -ltn \| grep -E ":321[0-9]\b"` | nada em 3211–3213 antes do `check` (e em 3210 antes do `dev`) | Encerrar só o processo **que você mesmo iniciou**. Se um processo alheio ocupar a 3213, o `verify:claude` falha: rode com `VERIFY_PORT=<porta livre 3214–3219>`. |
| 7 | Nenhuma variável de teste parcial no terminal | `node scripts/check-env.mjs; echo $?` | `0` | `unset AREA AREA_PARTIAL CONTENT_PARTIAL FREEZE_IDS GOLDEN TOPIC`. O app não usa variável nenhuma (sem `.env.example`; `.gitignore` bloqueia `.env*`). |

## 3. Como subir, verificar e publicar

### 3.1 Desenvolvimento local
```bash
cd roadmap-ti-2026      # raiz do repositório
npm ci
npm run dev            # next dev -p 3210
```
Saída esperada:
```
▲ Next.js 16.5.3 (Turbopack)
- Local:         http://localhost:3210
✓ Ready in 202ms
```
Abra `http://localhost:3210/` e encerre com `Ctrl+C`.

⚠️ O `next dev` 16.5 **cria `AGENTS.md`** na raiz ("✓ Generated AGENTS.md for AI agents"). O projeto proíbe esse arquivo (briefing). Apague-o antes de qualquer commit. Para que ele não volte, a alternativa é o humano decidir pôr `agentRules: false` e `experimental: { agentUpgrade: false }` no `next.config.ts`, como sugere a própria mensagem do Next. Isso ainda **não** foi aplicado. O `next build` não cria o arquivo.

### 3.2 Cadeia de verificação (gate antes de qualquer publicação)
```bash
npm run check
```
O `check` roda, em ordem e parando no primeiro erro, `check-env → lint → typecheck → test → verify:web → build → verify:size → verify:lessons → verify:export → package:claude → verify:claude → test:e2e` (`package.json`, script `check`). O que cada etapa prova:

| Etapa | Comando | Prova | Saída esperada (real, 2026-12-28) |
|---|---|---|---|
| ambiente | `node scripts/check-env.mjs` | Recusa `AREA`, `AREA_PARTIAL`, `CONTENT_PARTIAL`, `FREEZE_IDS`, `GOLDEN` e `TOPIC`. Elas afrouxam ou regravam a conferência do conteúdo: uma delas esquecida no terminal deixaria a suíte verde à toa. | exit 0, sem saída |
| lint | `biome check .` | Formatação e regras recomendadas em código **e em Markdown fora de `docs/`** (ex.: `README.md`). Bloqueia `next/link`, `next/image`, `next/dynamic`, `next/script` e `next/navigation` (rota única + hash, ADR 0006). | `Checked 1362 files in 4s. No fixes applied.` |
| typecheck | `tsc --noEmit` | TS estrito + `noUncheckedIndexedAccess`. | exit 0, sem saída |
| test | `vitest run` | Migração v1→v2, persistência (S1–S15), importação segura, integridade do conteúdo das áreas publicadas, aulas e provas dos exercícios, motores (ids, deps, 120/120 `legacyRef`, allowlist de links), ids salvos que não podem sumir (`src/content/areas/<área>/saved-ids.json`), plano semanal, perda na importação, tokens de a11y, views, provider, relativização e empacotador do Claude (com controle negativo). | `Test Files 88 passed (88)` / `Tests 6852 passed | 9 skipped (6861)` |
| verify:web | `node scripts/verify-web-lessons.mjs` | Roda no Chromium os exercícios de HTML, CSS e JavaScript, com as provas de cada um, e confere o isolamento da moldura (laço infinito, rede, saída da página). Com ids, só as aulas pedidas. | `verify:web: 74 exercício(s) web · Total 1249 · OK 1249 · Falhas 0` |
| build | `next build && node scripts/relativize-export.mjs` | Gera `out/` e reescreve `/_next/` absoluto (HTML, payload RSC, `TURBOPACK_CHUNK_BASE_PATH`, `url()` de CSS) para relativo. | `✓ Generating static pages using 6 workers (12/12)` … `relativize: 152 arquivos analisados, 13 alterados em …/out`. `out/` fica com 32 MB (`du -sh out`); quase tudo são os motores, baixados só no uso. |
| verify:size | `node scripts/verify-size.mjs` | Mede em `out/` o que a página baixa ao abrir (gzip) e reprova acima de 430.000 + 16.000 B por área publicada, com texto de aula ou de qualquer coleção de uma área nos arquivos iniciais, com uma área acima de 340.000 B ou se a medida não achar os scripts da página. | `527.239  total · teto 551.500 com 9 áreas` … `verify:size: OK` |
| verify:lessons | `node scripts/verify-lessons.mjs` | Abre `out/` no Chromium com CSP e resolve os exercícios de código, web e terminal como uma pessoa faria: a partida reprova, a solução passa. `-- --capturas <pasta>` grava as telas; `-- --url <endereço>` confere um site já no ar. | `verify:lessons: 213 aula(s) · 589 de 589 exercício(s) conferido(s) · problemas 0` |
| verify:export | `node scripts/verify-export.mjs` | Varredura estática (sem `/_next` absoluto, sem asset externo, sem Google Fonts) e servidor real só sob `/x/y/`, onde toda referência precisa resolver com 200. | `verify-export: Total 570 · OK 570 · Falhas 0 (estáticas 0)` / `0 referências absolutas, 0 assets externos, 100% dos assets resolvidos sob /x/y/ e /x/y/index.html` |
| package:claude | `node scripts/package-claude-page.mjs` | Gera `dist-claude/` a partir de `out/`: só `index.html` e o que ele referencia (fecho transitivo), com `_next/` renomeado para `assets/`. Sai com erro se sobrar caminho ou referência com segmento iniciado por `_`. | `package:claude: 153 arquivos, 34717.1 KiB em dist-claude/ · descartados 16 de out/: 404.html, 404/index.html, __next.__PAGE__.txt, …` |
| verify:claude | `node scripts/verify-claude.mjs` | Zero caminhos/referências com `_`; reempacotar dá os mesmos bytes; servido sob `/qualquer/sub/pasta/` (porta 3213), todo asset responde 200. | `verify:claude: Total 1206 · OK 1206 · Falhas 0 · 153 arquivos, 34717.1 KiB, 1 envio(s)` / `0 caminhos/referências com "_", reempacotamento idêntico, 100% dos assets resolvidos sob /qualquer/sub/pasta/` |
| test:e2e | `node scripts/package-claude-page.mjs && playwright test` | Reempacota e roda o Chromium. **`out/` sob `/x/y/`** (porta 3211, CSP de teste): zero erros, todas as áreas publicadas (cartão, tema, troca de área, trilha), cursos com filtro, links antigos abrindo Hardware, hash, drawer, teclado, busca, import inválido, clipboard negado, migração automática, nota salva ao fechar a aba, storage bloqueado, iframe sandbox com e sem CORS, toda tela de cada área em 360/700/1280 sem rolagem horizontal e com fonte ≥ 13px, alvos ≥ 44px. **`dist-claude/` sob `/pagina/claude/`** (porta 3212, `e2e/claude-page.spec.ts:32` e `:61`): hash, marcar, recarregar e iframe sandbox, com zero erros e **zero requisições com segmento `_`**. | `191 passed` |

O Vitest imprime um aviso inofensivo sobre `__dirname` em `vitest.config.mts:8` (configLoader nativo do Vite). Ele não falha nada.

**Testar uma área só, enquanto escreve conteúdo.** Ponha a variável na mesma linha do comando, sem `export`, para ela não sobrar no terminal:
```bash
AREA=ia npx vitest run src/content/areas                       # área pronta, modo estrito: 12 passed
AREA=ia AREA_PARTIAL=1 npx vitest run src/content/areas        # área pela metade
npx vitest run src/content/content.test.ts                     # Hardware, modo estrito: 14 passed
CONTENT_PARTIAL=1 npx vitest run src/content/content.test.ts   # Hardware pela metade
```
`AREA` aceita qualquer área publicada, menos Hardware. `TOPIC=<id>` roda uma aula só: `TOPIC=lx-permissoes npx vitest run src/content/lessons/linux.test.ts`. `AREA=hardware` falha de propósito: Hardware tem o próprio teste. Depois de criar um id, rode `npm run ids:freeze`, que o acrescenta a `src/content/areas/<área>/saved-ids.json`. Verde numa área só não substitui o `npm run check`.

**Links, fora do `check`, manual e com rede:** `npm run links:check`. Rodada completa de 2026-12-25: `links:check: 1384 URLs únicas · OK 1365 · bloqueio de robô 10 · a revisar 9`.
- Os bloqueios (403, 429) são esperados (analog.com, raspberrypi.com, iso.org…).
- Os 9 a revisar são todos de Espressif, GNU e MISRA, que oscilam entre rodadas. O comando sai com 1 sempre que há algo a revisar, então o exit 1 sozinho não prova link quebrado.
- Antes de trocar um link, repita só os arquivos que a saída cita, com menos concorrência e mais tempo (o padrão é 6 e 15000 ms):
  ```bash
  LINKS_CONCURRENCY=3 LINKS_TIMEOUT=30000 node scripts/check-links.mjs src/content/topics/fase-04.ts src/content/topics/fase-08.ts
  ```
- Só troque o link que continuar `QUEBRADO` e também não abrir no navegador.

### 3.3 Pré-visualizar o `out/` num subcaminho
```bash
npm run build
npm run preview        # serve out/ só sob /preview/sub/ na porta 3211
```
Saída: `serve-out: http://127.0.0.1:3211/preview/sub/ (raiz out)`. Conferência real:

| URL | HTTP |
|---|---|
| `/preview/sub/` | 200 |
| `/preview/sub/index.html` | 200 |
| `/preview/sub` (sem barra) | 301 → `/preview/sub/` |
| `/` | 404 (fora do subcaminho, de propósito) |

**Encerre o preview (`Ctrl+C`) antes de rodar `npm run check`.** Os dois usam a porta 3211 (§6).

### 3.4 Publicação A — página hospedada no Claude (descontinuada)
> **Descontinuada em 2026-12-18 por decisão do humano: nada deste projeto é publicado como página no Claude.** A página criada naquele dia (slug abaixo) não existe mais. Para validar e usar, rode localmente: container (§3.6) ou `npm run preview` (§3.3). O texto abaixo fica só como registro técnico do `package:claude`.

**O `out/` não pode ir direto.** O servidor de páginas do Claude recusa qualquer caminho com segmento iniciado por `_`: `manifest path "_next/static/media/...woff2": the _ prefix is reserved for server-owned names`. Por isso existe o pacote separado `dist-claude/` (gerado, no `.gitignore`), com `_next/` renomeado para `assets/`. O `out/` da Vercel não muda.

**A página já existe:** privada ao dono, criada em 2026-12-18, slug `278a2d68-f885-4c7f-a502-3bedb7e76b1b`. Quem republica é o orquestrador, como **nova versão da mesma página**. Republicar exige o slug **e a versão atual** (consultar a página antes, porque um envio com versão desatualizada é recusado por conflito). O compartilhamento é feito **pelo dono no claude.ai**. Nenhum agente compartilha.

1. Gerar e verificar, em ordem (ou `npm run check`, que já inclui tudo):
   ```bash
   npm run build            # out/ relativizado
   npm run package:claude   # out/ → dist-claude/
   npm run verify:claude    # gate do pacote (porta 3213)
   ```
   Saída esperada (real, 2026-12-25):
   ```
   package:claude: 24 arquivos, 4656.2 KiB em dist-claude/ · descartados 16 de out/: 404.html, 404/index.html, __next.__PAGE__.txt, __next._index.txt, __next._tree.txt, _next/static/<buildId>/_buildManifest.js, … , index.txt
   verify:claude: Total 470 · OK 470 · Falhas 0
   verify:claude: 0 caminhos/referências com "_", reempacotamento idêntico, 100% dos assets resolvidos sob /qualquer/sub/pasta/
   ```
2. Publicar **todos os 24 arquivos de `dist-claude/`**, mantendo a estrutura e com `index.html` na raiz (4656.2 KiB no total). Para listar: `find dist-claude -type f | sort`.
   - `index.html` e `icon.svg`;
   - `assets/static/chunks/*.js` (9) e `*.css` (1). Os nomes mudam a cada build; alguns têm `_` **no meio** (ex.: `0cz1d0mv5g_q7.js`), o que a regra permite;
   - `assets/static/media/*.woff2` (12 fontes Manrope/JetBrains Mono).

   Na republicação, **substitua** o conjunto inteiro (modo "replace"): os chunks de builds anteriores têm outros nomes e não devem ficar sobrando. Os 16 arquivos descartados de `out/` (páginas 404, `*.txt` do RSC, manifests, um chunk órfão) não são requisitados pelo app, porque o roteamento é por hash. O e2e registra todas as requisições e prova isso.
3. A URL da página precisa terminar em `/` ou `/index.html`. Num endereço `…/pasta` sem barra final, os caminhos relativos resolvem para o diretório pai.
4. **O que não funciona lá (por desenho; o app degrada sozinho):**

   | Recurso | Comportamento no iframe sandbox |
   |---|---|
   | Imprimir | O botão **some** (`isFramed()`, `src/infrastructure/browser/environment.ts:2`). `window.print` é bloqueado. |
   | Baixar JSON | O `<a download>` pode ser bloqueado. A UI diz "O download foi bloqueado aqui. Use Copiar JSON." |
   | Copiar | Se a Permissions Policy negar o clipboard, aparece um campo de texto já selecionado para `Ctrl+C`. |
   | `localStorage` | Sem `allow-same-origin` a origem é opaca e o storage lança erro. Aparece o banner "Seu progresso não será salvo neste ambiente…", o app funciona em memória e é preciso **exportar antes de sair**. 🔍 Não se sabe se o host do Claude libera storage. |
   | Importar | Funciona por arquivo (`<input type="file">`) ou colando o JSON. Sem storage, a importação vale só para aquela aba ("Importado só nesta aba…"). |
   | Links externos | Abrem em nova aba (`rel="noopener noreferrer"`). 🔍 Depende de o host permitir popups. |

5. **Risco #8 da auditoria: fontes sob CORS no iframe.**
   - O que acontece: as fontes são arquivos próprios (`next/font/google` baixa no build; no pacote do Claude ficam em `assets/static/media/`). Num iframe sandbox sem `allow-same-origin`, a origem é opaca e o `@font-face` exige o cabeçalho `Access-Control-Allow-Origin`. Se o host do Claude não mandar esse cabeçalho, o console mostra erros de CORS/`requestfailed` para os `.woff2` e o texto cai para as fontes do sistema.
   - Fallback já implementado: `--font-sans: var(--font-manrope), ui-sans-serif, system-ui, "Segoe UI", Roboto, sans-serif` e `--font-mono: var(--font-jetbrains), ui-monospace, "SFMono-Regular", Menlo, monospace` (`src/app/globals.css:67-68`). O `next/font` ainda gera uma fallback com `size-adjust`, que reduz o salto de layout.
   - Prova: e2e "sem CORS nas fontes: só erros de fonte e app usável com fallback" (`e2e/export.spec.ts:411`), servido em `/host-sem-cors.html`. Falham **apenas** as fontes; o resto não tem erro. O e2e de `dist-claude/` roda com CORS, como o de `out/`.
   - **Decisão registrada (opção a da auditoria): aceitar o fallback.** Não precisa de mudança de código e o app continua legível (corpo ≥ 16px, código ≥ 13px). A opção b (Google Fonts direto, que manda ACAO) exigiria build com flag e liberar `fonts.gstatic.com` no `verify-export`. Se o visual sem as fontes incomodar, isso vira ADR novo.
   - Como conferir depois de publicar: abra a página, DevTools → Network → filtro `woff2`. Com status 200, as fontes carregaram. Com bloqueio/CORS, está valendo o fallback, o que é aceitável.

### 3.5 Publicação B — Vercel (decisão e ação do humano)
O que a documentação da Vercel confirma (vercel.com/docs/builds/configure-a-build, consultada em 2026-12-18): *"With Next.js, Vercel runs the `build` script in `package.json` if it exists and falls back to `next build` otherwise."* Portanto, com o Build Command padrão, a Vercel roda `npm run build`, que inclui o `relativize-export.mjs`. O `out/` coletado já sai pós-processado. Na raiz do domínio, `./_next/` resolve para `/_next/`, o que é equivalente.

**`vercel.json` não é necessário. Não crie.** A configuração exata do projeto na Vercel (Settings → Build and Deployment):

| Campo | Valor | Observação |
|---|---|---|
| Escopo/conta | conta **pessoal** | Projeto pessoal: fora de times e infraestrutura de empresas. |
| Framework Preset | **Next.js** (autodetectado) | — |
| Root Directory | `./` (raiz do repositório) | — |
| Build Command | **padrão, sem Override** (= `npm run build`) | Se ligar Override, o valor tem de ser **`npm run build`**. `next build` sozinho pula a relativização: funcionaria na raiz, mas quebra o gate e diverge do `out/` verificado. O `package:claude` não é necessário na Vercel: `_next/` é permitido lá. |
| Output Directory | **padrão, sem Override** | Com `output: "export"`, o preset publica o `out/`. 🔍 Não verificado sem deploy (auditoria #27). Plano B, se o deploy não servir o export: preset **Other**, Build Command `npm run build`, Output Directory `out` (02 §2.3). |
| Install Command | padrão | Detecta `package-lock.json` e instala as `devDependencies` (o build precisa delas). |
| Node.js Version | 22.x ou mais nova | `engines` exige ≥ 20.9.0. Localmente foi testado com 26.15.0. |
| Environment Variables | **nenhuma** | Não há segredos. |
| Production Branch | `main` | Gitflow: `develop`/`feature/*` geram previews. |

Pré-condições humanas: fazer o merge até `main` (confira a versão em `git tag --sort=-creatordate | head -1`) e conectar o repositório à Vercel. O build da Vercel tem internet, então o `next/font` funciona.

### 3.6 Container (Docker) — localhost e rede local
Imagem em 3 etapas (`Dockerfile`): `npm ci` → `npm run build && npm run verify:export` (Node 26.15.1-alpine) → `out/` servido por `nginxinc/nginx-unprivileged:1.31.7-alpine` (nginx sem root, porta interna 8080, config em `docker/nginx.conf`). O compose (`compose.yaml`) publica a porta **8095** em todas as interfaces, roda com sistema de arquivos somente leitura, `cap_drop: ALL`, `no-new-privileges`, `restart: unless-stopped` e health check em `/healthz`.

| Variável | Padrão | Para quê |
|---|---|---|
| `ROADMAP_PORT` | `8095` | Porta no host (ex.: `ROADMAP_PORT=9000 docker compose up -d`). |
| `ROADMAP_BIND` | `0.0.0.0` | `127.0.0.1` deixa acessível só nesta máquina (sem rede local). |

As variáveis também podem ir num arquivo `.env` na raiz do projeto (já está no `.gitignore`).

```bash
docker compose up -d --build     # build (precisa de internet por causa do next/font) + sobe
docker compose ps                # esperado: STATUS "Up … (healthy)", PORTS 0.0.0.0:8095->8080/tcp
curl -s http://localhost:8095/healthz   # esperado: ok
```

Endereços:
- nesta máquina: `http://localhost:8095/`;
- na rede local: `http://<IP-da-máquina>:8095/`. O IP sai de `ip -4 -o addr show scope global` (interface física, ex.: `enp6s0`; ignore `docker0`/`br-*`). O IP costuma vir do DHCP do roteador e pode mudar.

Atualizar depois de mudar o código: `docker compose up -d --build`. Parar: `docker compose down`. Logs: `docker compose logs -f`.

Saída real em 2026-12-26, com a versão 2.1.0 (Docker 29.10.2): imagem de 127 MB, `healthz 200`, `healthy`, motores servidos como `application/wasm` e os 105 exercícios de código, web e terminal resolvidos com `npm run verify:lessons -- --url http://127.0.0.1:<porta>/`.

Saída real em 2026-12-18, com a versão 2.0.0 (Compose 5.8.1; o `index` da 2.1.0 tem outro tamanho): build OK com `verify:export` dentro da imagem; `Up (healthy)`; `curl` em `localhost` e no IP da rede deu `index 200 68016B`, `healthz 200`; CSS com `Content-Encoding: gzip` e `Cache-Control: public, max-age=31536000, immutable`; HTML com `Cache-Control: no-cache`; rota inexistente 404. Smoke test com Chromium nas duas URLs (navegar por hash, marcar subtópico, recarregar): progresso mantido, 0 erros de console, 0 requisições falhas, sem rolagem horizontal em 1280 e 360 px.

> **Progresso é por endereço.** O `localStorage` é separado por origem: `localhost:8095`, `<IP-da-máquina>:8095`, o `preview` (3211) e o `dev` (3210) têm progressos **independentes**. Para levar de um para outro: Sobre → Exportar/Copiar JSON → Importar no outro endereço. Cada amigo na rede tem o próprio progresso no próprio navegador.

## 4. Verificação pós-publicação (smoke test, vale para A e B)
Faça em janela normal (não anônima). No destino A, faça dentro da página do claude.ai; no Network, nenhuma requisição deve ter segmento iniciado por `_` (todas vão para `assets/…`).

1. **Abrir** a URL terminada em `/` ou `/index.html`. Esperado: a escolha de roadmap ("Escolha seu roadmap"), com os cartões agrupados por família. DevTools → Console sem erros. No destino A são tolerados apenas os erros de `.woff2` do §3.4.
2. **Navegar por hash:** acrescente `#roadmap` (link antigo: abre Hardware), depois `#topico-c-para-embarcados` (abre a página da aula, com `<stdint.h>` literal), `#projetos` e `#sobre`. O botão Voltar do navegador volta para a tela anterior. Um hash inválido (`#xyz`) cai na escolha de roadmap, sem erro. Na carga direta por hash, um breve flash da escolha antes de hidratar é **comportamento conhecido** (auditoria #19).
3. **Resolver um exercício e marcar um subtópico** na página do tópico e **recarregar** (F5). Esperado: continua marcado. Conferência no console: `localStorage.getItem('roadmap_ti_2026_state_v2')` diferente de `null`. Se aparecer o banner "Seu progresso não será salvo neste ambiente…", o storage está bloqueado (esperado em sandbox, ver §3.4). Nesse caso pule para o passo 4 e recomende aos amigos a URL da Vercel para uso contínuo.
4. **Exportar/importar:** clique em **Backup** (cabeçalho) → **Copiar JSON**, ou **Baixar JSON** fora do iframe. Depois cole em "Ou cole o JSON aqui" → **Analisar texto colado** → confira a prévia → **Importar e substituir meu progresso**. Esperado: toast "Progresso importado. O anterior ficou no backup." e, em Sobre → Backup e recomeço, **Restaurar backup** habilitado.
5. **Largura:** DevTools em 360px e em ~700px, sem rolagem horizontal.
6. **Só Vercel:** confirme que o HTML publicado é o relativizado:
   ```bash
   curl -s https://<url-do-deploy>/ | grep -o '\./_next/static/[^"]*' | head -3   # deve listar caminhos ./_next/…
   curl -s https://<url-do-deploy>/ | grep -c '"/_next/'                          # deve ser 0
   ```

### 4.1 As áreas e o plano
Use janela anônima: a tabela supõe progresso zerado e o plano no padrão (10 h por semana, "Só essenciais").

1. Abra cada endereço de início. Esperado: o título da tabela, com cores e ilustração próprias da área.
2. Abra o plano da área e escolha a trilha em **Priorizar trilha (opcional)**. Esperado: aparece "Os pré-requisitos desta trilha vêm junto, antes do resto.", o total de semanas não muda e o tópico da tabela adianta. Para achá-lo, clique em **Mostrar todas as N semanas** e use `Ctrl+F`.

| Início | O título contém | Plano | Trilha a priorizar | Tópico que adianta | Semana (sem → com trilha) | Total de semanas |
|---|---|---|---|---|---|---|
| `#hardware` | Sistemas Embarcados | `#hardware-plano` | IA & Edge AI | Fundamentos de machine learning | 94 → 18 | 108 |
| `#backend` | Back-end com Java | `#backend-plano` | Nuvem & Operação | Docker para aplicações Java | 85 → 28 | 121 |
| `#frontend` | telas com intenção | `#frontend-plano` | IA na interface | Briefing de tela | 39 → 17 | 64 |
| `#ia` | Claude, RAG & GraphRAG | `#ia-plano` | RAG | RAG do zero | 54 → 15 | 87 |
| `#ciber` | Cibersegurança | `#ciber-plano` | Ofensiva autorizada (Red Team) | Metodologia de pentest | 32 → 17 | 81 |
| `#linux` | Linux | `#linux-plano` | Segurança | Endurecer o servidor | 48 → 23 | 67 |

3. **Trilha fora do escopo:** em `#ia-plano`, priorize **Modelos por dentro**. Esperado: "Esta trilha não tem tópico pendente neste escopo: escolha um escopo maior para ela entrar no plano." Mude o escopo para **Tudo** e o aviso some.
4. **Cursos:** `#ia-carreira` mostra "Cursos e certificações" com filtros. Hardware ainda não tem cursos.

As semanas vêm do próprio gerador do app (`buildWeeklyPlan`), rodado fora do navegador em 2026-12-26. Elas mudam quando mudam as horas, as prioridades ou os pré-requisitos do conteúdo.

## 5. Migração para amigos que usavam o HTML v1
A chave `roadmap_ti_2026_state_v1` **nunca é escrita nem apagada** pela v2. O `localStorage` é isolado por origem (esquema + host + porta), por isso há dois casos.

**Caso automático: mesma origem.** Vale quando a v2 é aberta no mesmo endereço em que o amigo usava a v1. Na primeira visita, a v2 lê a v1, migra (23 tópicos, 120 subtópicos e 7 itens ATS por id estável) e grava a v2. Tudo entra na área Hardware; as outras começam do zero. Aparece o aviso de migração, e Sobre → "Onde fica o seu progresso" mostra "Este progresso veio da versão anterior em DD/MM/AAAA: N item(ns) mapeados…". 🔍 Não prometa esse caso: abrir a v1 como arquivo local (`file://`) ou em outro endereço **não** é a mesma origem que Vercel ou claude.ai (03 §3.9).

**Caminho manual: origem diferente (o caso mais comum).** O mesmo passo a passo aparece em Sobre → "Trazer o progresso do HTML antigo (Hardware)":
1. Abra o **HTML v1** onde você sempre o usou e clique em **Exportar JSON**, no topo da página. O download sai como `roadmap-ti-2026-progresso.json`.
2. Se o download for bloqueado (a v1 não tem botão Copiar): abra o console **na página da v1** (F12 → Console) e rode o comando abaixo. Ele só lê e copia o JSON para a área de transferência:
   ```js
   copy(localStorage.getItem('roadmap_ti_2026_state_v1'))
   ```
3. Na v2: **Sobre → Exportar e importar** (ou **Backup** no cabeçalho). Use **Escolher arquivo JSON** ou cole em "Ou cole o JSON aqui" → **Analisar texto colado**. Limite: 16 MB. A prévia avisa, por roadmap, o que sai do progresso atual.
4. Confira a prévia (contagens e avisos) e confirme. O progresso atual da v2 vai para o backup antes. ⚠️ **Importar substitui todas as áreas**, e o JSON da v1 só tem Hardware: quem já estuda outra área na v2 perde o que fez nela. Traga a v1 **antes** de começar as outras áreas, ou cancele se a prévia listar perda.
5. ⚠️ O JSON contém as **anotações pessoais**. Não compartilhe nem cole em sites de terceiros.

Se o amigo continuou usando a v1 depois da migração e o progresso ainda está na mesma origem, use Sobre → **Trazer progresso da versão anterior**. O botão só aparece se existir a chave v1 naquela origem. Ele também substitui todas as áreas, com a mesma prévia de perda e backup antes.

## 6. Rollback

| Situação | Passo a passo | Por que é seguro |
|---|---|---|
| Página do Claude (A) com versão ruim | Volte o código para o commit/tag anterior e rode `npm ci`, `npm run build`, `npm run package:claude` e `npm run verify:claude`. Depois peça ao orquestrador para republicar esse `dist-claude/` (modo replace) na **mesma** página (slug `278a2d68-f885-4c7f-a502-3bedb7e76b1b`), como nova versão com o conteúdo antigo. Como `out/` e `dist-claude/` não são versionados (`.gitignore`), commitar e criar uma tag antes de cada publicação é o que torna o rollback reprodutível (decisão do humano). O pacote é determinístico para o mesmo `out/`. | O app é estático e o progresso fica no navegador de cada um, sem relação com a versão publicada. |
| Container com versão ruim | Volte o código para o commit/tag anterior e rode `docker compose up -d --build`. A imagem anterior também pode ser reutilizada se tiver sido marcada com outra tag (ex.: `docker tag roadmap-ti-2026:2.0.0 roadmap-ti-2026:2.0.0-ok` antes de rebuildar). ⚠️ O `compose.yaml` ainda usa a tag `2.0.0`: o primeiro `--build` com os cinco roadmaps toma esse nome da imagem antiga. | Imagem estática, sem volume nem dado no servidor. |
| Deploy na Vercel (B) com versão ruim | Dashboard → projeto → **Deployments** → deployment anterior em estado *Ready* → **Instant Rollback** (ou *Promote to Production*). | Nenhum dado no servidor, nenhuma migração de banco. Se a versão anterior for a 2.0.0, veja a linha "Volta do site de vários roadmaps". |
| Amigo quer voltar ao HTML v1 | Abrir o HTML v1 no mesmo endereço de antes. A chave v1 está **intacta**. | A v2 nunca escreve na v1. O que foi feito **na v2** depois da migração **não** volta para a v1; para levar isso junto, exporte da v2 antes. |
| Importação substituiu algo por engano | Sobre → **Restaurar backup** (troca a v2 atual pelo backup). | O backup é gravado antes de importar, zerar ou reimportar, e guarda todas as áreas. Só existe um: restaure **antes** de importar ou zerar de novo. |
| Migração automática saiu errada (bug) | Corrigir o código, republicar e pedir ao amigo **Sobre → Trazer progresso da versão anterior**. | A função é pura e roda de novo sobre a v1 intacta, com backup da v2. |
| Volta do site de vários roadmaps para a 2.0.0 | Peça para **exportar antes**. Volte o código para a tag `v2.0.0` como nas linhas acima. Enquanto isso, o site mostra só Hardware. Ao publicar de novo a versão com vários roadmaps, o progresso das áreas novas reaparece sozinho. | A 2.0.0 guarda os ids que não conhece em `orphaned`, e a versão nova os devolve ao lugar. Perdas conhecidas: ritmo e opções do plano das áreas novas; e a 2.0.0 não abre nem importa estado acima de 1 MB (abre vazio e guarda uma cópia danificada). Nesse caso, o arquivo exportado antes é o caminho de volta: importe-o na versão nova (limite de 16 MB). |
| Rollback técnico total (suporte) | No console da página da v2: `localStorage.removeItem('roadmap_ti_2026_state_v2')` e recarregar. **Exporte antes**, porque o progresso feito na v2 se perde **em todas as áreas**. | Sem v2, a carga re-migra a partir da v1 intacta (03 §3.8), e só Hardware volta. Sem chave v1, tudo começa do zero. |

## 7. O que costuma dar errado

| Sintoma / log | Causa provável | Ação imediata |
|---|---|---|
| Página em branco ou sem estilo no subcaminho; 404 em `_next/static/chunks/*.js` | `out/` gerado só com `next build` (sem relativização) ou Build Command sobrescrito para `next build`. Além do HTML, o payload RSC e o `TURBOPACK_CHUNK_BASE_PATH` levam `/_next/` absoluto (04 §5 bug 1). | `npm run build` e depois `npm run verify:export`. Esperado: `0 referências absolutas`. |
| Mesmos 404, mas com o `out/` correto | URL `…/pasta` sem barra final. | Usar `…/pasta/` ou `…/pasta/index.html`. |
| Publicação no Claude recusada: `manifest path "_next/static/media/...woff2": the _ prefix is reserved for server-owned names` | Tentou-se publicar o `out/` direto. O host reserva nomes cujo segmento começa com `_` (`_next/`, `_not-found/`, `__next.*.txt`). | Publicar o `dist-claude/`: `npm run build && npm run package:claude && npm run verify:claude` (§3.4). Se o host passar a recusar também `_` no meio do nome (ex.: `24l_zyjxxnm1g.js`), o empacotador terá de renomear os chunks (limitação registrada no 04, Rodada 3). |
| `package:claude` ou `verify:claude` sai com erro citando caminho/referência com `_` ou arquivo inexistente | `out/` velho ou gerado sem `npm run build`, ou uma mudança no Next passou a emitir outro padrão de caminho. | `npm run build` e repetir. Se persistir, é bug do empacotador (`scripts/claude-page-lib.mjs`): não publique. |
| `verify:claude` falha com `EADDRINUSE` em 3213 | Outro processo na porta 3213. | `VERIFY_PORT=3214 npm run verify:claude`. |
| `check: remova AREA do ambiente. A verificação completa é sempre estrita.` (ou outra variável) | Sobrou no terminal uma variável de teste parcial (§3.2). | `unset AREA AREA_PARTIAL CONTENT_PARTIAL FREEZE_IDS GOLDEN TOPIC` e rodar de novo. |
| `saved-ids.test.ts` falha em "nenhum id já gravado sumiu ou mudou de nome" | Um id publicado foi renomeado ou removido: quem já estudou perderia esse progresso. | Voltar o id antigo (ADR 0004). Não edite o `saved-ids.json` da área para passar. Para tirar do ar uma área inteira, reverta o merge dela em vez de trocar o conteúdo por `null`. Se a falha for em "todo id atual está na lista", rode `npm run ids:freeze`. |
| `npm run check` para no lint apontando `README.md` (ou outro `.md` fora de `docs/`); com stdin: `× The contents aren't fixed. Use the --write flag to fix them.` | O Biome 2.6 também formata e valida Markdown. `docs/` está fora (`biome.json`), mas o `README.md` da raiz entra (reproduzido com `biome check --stdin-file-path=README.md`). | `npm run format` (= `biome format --write .`), revisar o diff e rodar `npm run check` de novo. |
| Console: erros de CORS / `requestfailed` em `*.woff2`; texto em fonte do sistema | Iframe sandbox com origem opaca e host sem `Access-Control-Allow-Origin` (auditoria #8). | Esperado e aceito: fallback de fontes (§3.4). Nada a fazer. |
| "Copiar" não copia; aparece um campo de texto selecionado | Clipboard negado pela Permissions Policy do iframe. O app consulta a policy antes de chamar a API, para evitar o "Permissions policy violation" (04 §5 bug 3). | `Ctrl+C` no campo selecionado. É o fallback previsto. |
| "O download foi bloqueado aqui. Use Copiar JSON." | `<a download>` bloqueado no sandbox. | Usar **Copiar JSON**. |
| Banner "Seu progresso não será salvo neste ambiente…" | `localStorage` indisponível ou lançando erro (sandbox, modo restrito, cota). | Exportar o JSON antes de sair. Para uso contínuo, usar a URL da Vercel. |
| Botão "Imprimir" não aparece | Página dentro de iframe: o botão some de propósito. | Abrir fora do iframe (Vercel) e usar o botão ou `Ctrl+P`. |
| Progresso da v1 não apareceu na v2 | Origem diferente (`file://` ou outro host). | Caminho manual do §5. |
| `localhost:3000` abre outro sistema / `EADDRINUSE` em 3000 | A porta 3000 é de outro serviço da máquina. | Sempre `npm run dev` (fixa a 3210). Nunca `npx next dev` sem `-p`. |
| `Error: listen EADDRINUSE: address already in use 127.0.0.1:3211` no `verify:export`; `Error: Process from config.webServer was not able to start. Exit code: 1` no e2e | `npm run preview` (ou outro `serve-out`) ainda ocupa a 3211. | Encerrar o preview que **você** iniciou. Só o verificador aceita outra porta: `VERIFY_PORT=3214 npm run verify:export` (testado: `Total 158 · OK 158`). O Playwright é fixo em 3211. |
| `Error: next/font: error: Failed to fetch Manrope from Google Fonts.` no build | Build sem rede ou atrás de proxy (reproduzido em sandbox sem rede). | Liberar `fonts.googleapis.com`/`fonts.gstatic.com` ou exportar `HTTPS_PROXY`. Health check #5. |
| `AGENTS.md` aparece no `git status` | Criado pelo `next dev` 16.5 (§3.1). | Apagar antes do commit, ou o humano decide desligar via `agentRules: false` / `experimental.agentUpgrade: false`. |
| `npm ERESOLVE` de peer `typescript` ao adicionar ESLint / typescript-eslint, ou ao subir para TS 7 | Armadilha TS7 × typescript-eslint: o typescript-eslint 8 não aceita TS 7 (Livro `typescript-eslint-peer-ts7`). 🔍 Texto exato não reproduzido aqui. | Não adicionar ESLint. Manter TS 5.9.3 + Biome (ADR 0002). Subir o TS exige ADR novo com `npm run check` verde. |
| `docker compose up` falha com `Bind for 0.0.0.0:8095 failed: port is already allocated` | Outro serviço usa a 8095. | `ROADMAP_PORT=<outra> docker compose up -d` (ou fixe no `.env`). |
| Abre em `localhost:8095` mas não pelo IP em outro aparelho | Aparelho em outra rede/VLAN ou Wi-Fi de convidados com isolamento; `ROADMAP_BIND=127.0.0.1` ativo; ou firewall do host ligado (em 2026-12-18 firewalld/ufw/nftables estavam inativos). O IP do DHCP pode ter mudado. | Conferir o IP atual (`ip -4 -o addr show scope global`), `docker compose ps` (precisa mostrar `0.0.0.0:8095`) e se o aparelho está na mesma rede. Com firewall: liberar a porta 8095/tcp. |
| Progresso "sumiu" ao trocar de `localhost` para o IP (ou vice-versa) | `localStorage` é por origem (§3.6). | Exportar no endereço antigo e importar no novo. |
| Container fica `unhealthy` | nginx não subiu ou `/healthz` não responde. | `docker compose logs --tail 50`. A linha `10-listen-on-ipv6-by-default.sh: info: can not modify /etc/nginx/conf.d/default.conf (read-only file system?)` é **esperada** (a config já escuta IPv6). |
| `Executable doesn't exist at …/ms-playwright/…` no e2e | Chromium do Playwright não instalado. | `npx playwright install chromium`. |
| `Test timed out in 15000ms` em teste de `src/engines/shell/` | Máquina ocupada (build ou navegador rodando junto). | Rodar o arquivo sozinho: `npx vitest run <arquivo>`. |
| `links:check` com 403 | Sites oficiais bloqueiam robôs. | Esperado. O script é manual e fica fora do `check`. |
| `links:check` sai com 1 e lista Espressif, GNU ou MISRA como `QUEBRADO` | Esses sites oscilam entre rodadas. | Repetir só os arquivos citados, com menos concorrência (§3.2). |
| `verify:size` falha em "primeira carga passou do teto" | Um texto longo de área, uma tela ou uma biblioteca entrou no que a página baixa ao abrir. | A saída lista os arquivos do maior para o menor. Conteúdo de área só entra por `src/content/areas/loaders.ts`; telas de área, por `src/components/area/screens.ts`. |
| "O conteúdo deste roadmap não chegou" ao abrir uma área | Rede caiu, ou a aba estava aberta durante uma publicação e o arquivo antigo não existe mais. | **Tentar de novo**; se for a segunda causa, **Recarregar a página**. |
| A busca mostra "Busca só por título em: …" | O arquivo `busca/<área>.<hash>.js` não chegou. | **Tentar de novo** na própria busca. Se for sempre, confira se a hospedagem serve a pasta `busca/`. |
| Erro de render mostra a tela "Algo deu errado nesta tela" | Boundary próprio (`src/app/error.tsx`, `global-error.tsx`) com link `./#inicio`. Ainda há a string `location.href="/"` no chunk do framework, que não é mais renderizado (auditoria #20). | Recarregar. Se o erro se repetir, abrir issue com o passo a passo, **sem** colar o JSON pessoal. |

## 8. Conteúdo que envelhece
Nenhum teste avisa quando uma data passa. Reveja nestas datas:

| Quando | O que rever | Onde |
|---|---|---|
| Janeiro de 2027 | Calendário da ESR. O texto cita turmas em abril, maio e agosto de 2027. | `cs-curso-esr-analise-forense` |
| 2027-01-14 | GPT-4o e GPT-4o mini saem da API da OpenAI. A frase está no futuro. | `src/content/areas/prompts/topics/pc-fase-12.ts` |
| 2027-01-19 | A prova SC-200 em inglês muda; as traduções costumam vir cerca de oito semanas depois. | `cs-cert-microsoft-sc-200` |
| 2027-01-22 | Sai do ar o modelo da Claude citado como exemplo de descontinuação: troque o exemplo ou o tempo do verbo. | aula `ae-modelo-como-dependencia` |
| 2027-02-08 | Fecha a consulta do rascunho SI RMF 2.0 do NIST. | `src/content/areas/engia/topics/ae-fase-10.ts` |
| 2027-02-28 | Fim do suporte do Kubernetes 1.35 e, no mesmo mês, da correção de segurança do Helm 3. | `src/content/areas/devops/topics/dv-fase-08.ts` e `dv-fase-07.ts` |
| 2027-04-15 | O conteúdo da prova CISSP muda. | `cs-cert-isc2-cissp` |
| 2027-06-11 e 2027-08-13 | A SY0-701 (Security+) sai do ar em inglês e em português. | `cs-cert-comptia-security-plus` |
| 2027-06-30 | Fim da edição atual do CS50 AI. | `ia-curso-cs50-ai` |
| 2027-11-12 | Fim do prazo de adequação da Resolução CNE/CP 1/2026. | `src/content/areas/prompts/topics/pc-fase-08.ts` |
| 2027-12-02 e 2028-08-02 | Obrigações de alto risco do AI Act (Anexos III e I). Já foram adiadas uma vez. | `src/content/areas/engia/topics/ae-fase-10.ts` |
| A cada revisão deste arquivo | Limites do plano gratuito do GitHub (segredo de ambiente e proteção de ramo só em repositório público) e regras de repetição de webhook do Mercado Pago e do Stripe. | `src/content/areas/fullstack/topics/fs-fase-09.ts` e `fs-fase-07.ts` |
| A cada revisão deste arquivo | Orientações da ANPD: medição de audiência e prazos de agente de pequeno porte. | `src/content/areas/fullstack/topics/fs-fase-10.ts` e `fs-fase-05.ts` |
| A cada versão nova de Node, Next.js ou PostgreSQL | O texto usa Node 26, Next.js 16 e PostgreSQL 19, com as datas de suporte de cada um. | `src/content/areas/fullstack/topics/fs-fase-11.ts` e `fs-fase-12.ts` |
| A cada versão nova do PostgreSQL | O texto usa a 19 e marca o que é "desde a 18" e "desde a 19"; revisar também as versões mantidas. | `src/content/areas/banco/topics/`, com peso em `bd-fase-10.ts` |
| A cada revisão deste arquivo | PgBouncer: a versão mínima citada por causa das falhas corrigidas (1.26.2, lista consultada em 28/12/2026). | `src/content/areas/banco/topics/bd-fase-07.ts` |
| A cada revisão deste arquivo | Prazos da ANPD para comunicar incidente (Resolução CD/ANPD 15/2024), licenças de MongoDB, Redis e Valkey e certificações de banco. | `src/content/areas/banco/topics/bd-fase-11.ts` e `bd-fase-12.ts`, e `courses.ts` |
| A partir de 01/03/2027 (Anatel 6 GHz) | Vigência obrigatória do Ato nº 10.400/2026 (subfaixa inferior 5.925–6.425 MHz para Wi-Fi 6E/7) e eventuais atualizações de AFC/outdoor. | `src/content/areas/redes/topics/rd-fase-08.ts` |
| A cada revisão deste arquivo | Versões de exame CCNA 200-301 v1.1, CompTIA Network+ N10-009, JNCIA-Junos (JN0-106) e RFCs vigentes de DHCPv6 (RFC 9915) e DNSSEC (RFC 9364), consultadas em 28/12/2026. | `src/content/areas/redes/topics/rd-fase-04.ts`, `rd-fase-05.ts` e `rd-fase-13.ts` |
| A cada versão nova do pandas, do DuckDB ou do Metabase | O texto usa o pandas 3 e mostra o que mudou da 2; no Metabase, o comando do contêiner e a base SQLite montada. | `src/content/areas/analise/topics/an-fase-07.ts` e `an-fase-06.ts` |
| A cada revisão deste arquivo | Menus e nomes de função do Google Planilhas, do Excel e do LibreOffice em português. | `src/content/areas/analise/topics/an-fase-00.ts` a `an-fase-02.ts` e `src/content/lessons/analise/` |
| A cada revisão deste arquivo | Licença dos conjuntos abertos citados, prazos da Lei de Acesso à Informação e artigos da LGPD (consultados em 28/12/2026). | `src/content/areas/analise/topics/an-fase-03.ts`, `an-fase-09.ts` e `an-fase-12.ts` |
| A cada versão nova do Kubernetes | O texto diz quais versões estão mantidas, a distância aceita entre as peças do cluster e a versão cobrada na prova CKA. | `src/content/areas/devops/topics/dv-fase-08.ts` e `dv-fase-13.ts` |
| A cada revisão deste arquivo | GitHub Actions: arquivo de trava das dependências do fluxo, regra do `pull_request_target` e o que o plano gratuito oferece. | `src/content/areas/devops/topics/dv-fase-03.ts` |
| A cada revisão deste arquivo | Origem e segredo: cosign, SOPS, OpenBao e o aviso sobre o Trivy. | `src/content/areas/devops/topics/dv-fase-05.ts` |
| A cada revisão deste arquivo | Turmas do Hackers do Bem (retrato de dezembro de 2026), provas Java mais novas e turma do MIT (o ano está no link). | `cs-formacao-hackers-do-bem`, `be-cert-oracle-java-se-developer-professional`, `ia-curso-mit-ia-eficiente` |
| A cada revisão deste arquivo | Normas de IA: PL 2338/2023 (aguardava o Plenário da Câmara em 21/12/2026), CNJ 615/2025, CFM 2.454/2026 e recomendação da OAB. | `src/content/areas/prompts/topics/pc-fase-08.ts` |
| A cada revisão deste arquivo | Produtos de IA: fim dos GPTs personalizados e dos Gems de conta pessoal, e prazos de guarda de dados de OpenAI, Google e Anthropic. | `pc-fase-06.ts` e `pc-fase-00.ts`, na mesma pasta |
| A cada revisão deste arquivo | [Issue 201560 do PyTorch](https://github.com/pytorch/pytorch/issues/201560). Se foi fechada, reescreva o trecho do desafio que cita o defeito e o contorno `TORCH_DISABLE_SHARE_RDZV_TCP_STORE=1`. | `src/content/areas/ia/topics/ia-fase-13.ts:339` |

Os ids de curso estão em `src/content/areas/<área>/courses.ts`. Para listar as datas escritas ali:
```bash
grep -nE "20(26|27|28)" src/content/areas/*/courses.ts
```
Mude só o texto, nunca o id. Depois rode `npm run check` e, se trocou link, `npm run links:check`.

## 9. Histórico
- 2026-12-18: criação inicial (rascunho) pelo Agente 6 (runbook), com saídas reais de `npm ci`, `npm run check` (176 unitários, 158/158 no verify-export, 19 e2e), `npm run preview`, `npm run dev` e build sem rede.
- 2026-12-18: Publicação A passa a usar `dist-claude/` (`package:claude` + `verify:claude`; o host recusa segmentos com `_`), com o slug da página existente. Registradas a cadeia nova (182 unitários, verify:claude 140/140, 21 e2e) e a armadilha do Biome com Markdown.
- 2026-12-18: humano decide não publicar nada como página no Claude (§3.4 descontinuada; a página foi removida). Novo §3.6: container Docker (nginx sem root, porta 8095, acesso por localhost e rede local), com saídas reais de build, `curl` e smoke test no navegador.
- 2026-12-29: versão 2.18.0, roadmap Engenharia de redes (branch `feature/area-redes`): décima terceira área, com 13 aulas, e as datas dela em §8. As saídas do `check` em §3.2 ainda são as da 2.14.0.
- 2026-12-28: versão 2.17.0, roadmap Análise de dados (branch `feature/area-analise`): décima segunda área, com 14 aulas, e as datas dela em §8. As saídas do `check` em §3.2 ainda são as da 2.14.0.
- 2026-12-28: versão 2.16.0, roadmap Banco de dados (branch `feature/area-banco`): décima primeira área, com 14 aulas, e as datas dela em §8. As saídas do `check` em §3.2 ainda são as da 2.14.0.
- 2026-12-28: versão 2.15.0, roadmap DevOps (branch `feature/area-devops`): décima área, com 14 aulas, e as datas dela em §8. As saídas do `check` em §3.2 ainda são as da 2.14.0.
- 2026-12-28: versão 2.14.0, 13 aulas de Spring e de skills (branch `feature/aulas-rodada-8`). Saídas do `check` em §3.2 refeitas.
- 2026-12-28: versão 2.13.0, licença AGPL-3.0, guia de contribuição e links na tela Sobre (branch `feature/licenca-e-contribuicao`). Saídas do `check` em §3.2 refeitas.
- 2026-12-28: versão 2.12.1, manutenção do repositório, sem mudança no site. Só a linha do lint em §3.2 foi refeita.
- 2026-12-28: versão 2.12.0, 10 aulas de Linux e de Claude Code (branch `feature/aulas-rodada-7`). Saídas do `check` em §3.2 refeitas, já com 9 áreas. Com a máquina carregada, 5 testes estouraram o tempo; os três arquivos passaram inteiros ao rodar de novo.
- 2026-12-28: versão 2.11.0, roadmap Full Stack (branch `feature/area-fullstack`): nona área, com 14 aulas, e as datas dela em §8. As saídas do `check` em §3.2 ainda são as da 2.10.0.
- 2026-12-28: versão 2.10.0, 12 aulas de Front-end e Hardware (branch `feature/aulas-rodada-6`). Saídas do `check` em §3.2 refeitas.
- 2026-12-28: versão 2.9.0, 18 aulas de Back-end, Linux e Cibersegurança (branch `feature/aulas-2.9.0`). Saídas do `check` em §3.2 refeitas.
- 2026-12-28: versão 2.8.1, correções de Prompts (branch `feature/area-prompts`): a segunda fase fica com as 7 aulas.
- 2026-12-28: versão 2.8.0, 12 aulas de Front-end e IA & Claude (branch `feature/aulas-rodada-4`). Saídas do `check` em §3.2 refeitas. `package:claude` e `verify:export` deixam de tomar texto de aula por referência de arquivo.
- 2026-12-28: versão 2.7.0, 15 aulas de Back-end e Hardware e consertos do simulador de terminal (branch `feature/aulas-rodada-3`). Saídas do `check` em §3.2 refeitas, já com oito áreas. O caso de `/dev/urandom` leva uns 9 s e tem prazo próprio em `src/engines/shell/defects.test.ts`.
- 2026-12-27: versão 2.6.0, roadmap Prompts (branch `feature/area-prompts`): oitava área, com 8 aulas, e as datas dela em §8. As saídas do `check` em §3.2 ainda são as da 2.5.0.
- 2026-12-27: versão 2.5.0, 18 aulas de IA & Claude, Hardware e Front-end (branch `feature/aulas-rodada-2`). Saídas do `check` em §3.2 refeitas, já com sete áreas.
- 2026-12-27: versão 2.4.0, roadmap Engenharia de IA (branch `feature/area-engia`): sétima área, com 10 aulas, e as datas dela em §8. As saídas do `check` em §3.2 ainda são as da 2.3.0.
- 2026-12-27: versão 2.3.0, base para 20 áreas (branch `feature/areas-sob-demanda`): conteúdo por área sob demanda, `verify:size`, ids salvos por área e contagens do README geradas. Os textos deste documento deixam de fixar quantas áreas existem. Saídas do `check` refeitas sobre a 2.2.0.
- 2026-12-26: versão 2.2.0, com 81 aulas, trilha interativa e correções dos motores Java e de terminal (branch `feature/aulas-rodada-1`). Atualizadas as contagens e as saídas do `check`.
- 2026-12-26: Linux, página por tópico, 39 aulas e motores de exercício (branch `feature/aulas-interativas`). Atualizados visão geral, cadeia e saídas do `check` (2480 unitários, 55 e2e, 105 exercícios resolvidos no site exportado), `verify:web` e `verify:lessons`, smoke test e tabela do plano com seis áreas. Container da 2.1.0 construído e conferido numa porta local.
- 2026-12-25: cinco roadmaps (branch `feature/multi-roadmaps`, integrada em `develop` e `main` no mesmo dia). Atualizados visão geral, saídas do `check` (356 unitários, 47 e2e, pacote de 4656.2 KiB), `check-env` e teste por área, `links:check` (1384 URLs), smoke test das cinco áreas e do plano (§4.1), importação e rollback com cinco áreas e conteúdo que envelhece (§8).
