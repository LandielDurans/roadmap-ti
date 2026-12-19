---
tipo: recurso
categoria: runbook
situacao: rascunho
atualizado: 2026-12-18
revisar_ate: 2027-03-18
tags: [runbook, ops, deploy, nextjs, export-estatico]
---
# Runbook — Roadmap TI 2026 (Next.js, export estático relativo)

> Todos os comandos deste documento existem no repositório (`package.json`, `scripts/*.mjs`) ou são ferramentas padrão (`node`, `npm`, `npx`, `curl`, `grep`, `ss`).
> As saídas "esperadas" foram copiadas de execuções reais em 2026-12-18 (Node 26.15.0, npm 12.2.3, Linux), sem as linhas `npm notice`.
> **Nenhum agente faz commit, push ou deploy.** Publicar é decisão do humano.

## 1. Visão rápida

| Item | Valor |
|---|---|
| O que é | Roadmap interativo de Hardware, Sistemas Embarcados e IA, em pt-BR: 11 fases, 77 tópicos, 699 subtópicos marcáveis, 12 projetos, 60 perguntas e 198 termos. O progresso fica no `localStorage` do navegador. |
| Stack | Next.js 16.5.3 (App Router, Turbopack), React 19.3.1, TypeScript 5.9.3, Tailwind 4.3.5, Biome 2.6.11, Vitest 5.1.2, Playwright 1.66.1 e npm (`package.json`). |
| Saída | `output: "export"` + `trailingSlash: true` (`next.config.ts:6-7`) geram `out/`, que o pós-build `scripts/relativize-export.mjs` deixa com caminhos **relativos** (`./_next/…`). Isso funciona em qualquer subcaminho. |
| Entrypoint | `src/app/layout.tsx:31` (`RootLayout`: fontes, `<title>`, `<meta name="claude:search">`, `<noscript>`) → `src/app/page.tsx:4` (`<App />`) → `src/components/App.tsx:217` (`App`: providers + Shell). Rotas só por hash: `src/application/routing/hashRoute.ts`. |
| Backend / segredos | **Nenhum.** O app é 100% estático: sem API, sem fetch em runtime, sem `.env`, sem variáveis de ambiente. Os dados do usuário nunca saem do navegador. |
| Chaves do navegador | `roadmap_ti_2026_state_v2` (atual), `…_v2_backup`, `…_v2_corrupt` e `roadmap_ti_2026_state_v1` (HTML antigo, **somente leitura**) (`src/domain/state.ts:4-8`). |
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
| 7 | Variáveis de ambiente | — | não há (sem `.env.example`; `.gitignore` bloqueia `.env*`) | — |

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
O `check` roda, em ordem e parando no primeiro erro, `lint → typecheck → test → build → verify:export → package:claude → verify:claude → test:e2e` (`package.json:23`). O que cada etapa prova:

| Etapa | Comando | Prova | Saída esperada (real, 2026-12-18) |
|---|---|---|---|
| lint | `biome check .` | Formatação e regras recomendadas em código **e em Markdown fora de `docs/`** (ex.: `README.md`). Bloqueia `next/link`, `next/image`, `next/dynamic`, `next/script` e `next/navigation` (rota única + hash, ADR 0006). | `Checked 120 files in 32ms. No fixes applied.` |
| typecheck | `tsc --noEmit` | TS estrito + `noUncheckedIndexedAccess`. | exit 0, sem saída |
| test | `vitest run` | Migração v1→v2, persistência (S1–S15), importação segura, integridade do conteúdo (ids, deps, 120/120 `legacyRef`, allowlist de links), tokens de a11y, views, provider, relativização e empacotador do Claude (com controle negativo). | `Test Files 13 passed (13)` / `Tests 182 passed (182)` |
| build | `next build && node scripts/relativize-export.mjs` | Gera `out/` e reescreve `/_next/` absoluto (HTML, payload RSC, `TURBOPACK_CHUNK_BASE_PATH`, `url()` de CSS) para relativo. | `✓ Generating static pages using 5 workers (4/4)` … `relativize: 26 arquivos analisados, 13 alterados em …/out` |
| verify:export | `node scripts/verify-export.mjs` | Varredura estática (sem `/_next` absoluto, sem asset externo, sem Google Fonts) e servidor real só sob `/x/y/`, onde toda referência precisa resolver com 200. | `verify-export: Total 158 · OK 158 · Falhas 0 (estáticas 0)` / `0 referências absolutas, 0 assets externos, 100% dos assets resolvidos sob /x/y/ e /x/y/index.html` |
| package:claude | `node scripts/package-claude-page.mjs` | Gera `dist-claude/` a partir de `out/`: só `index.html` e o que ele referencia (fecho transitivo), com `_next/` renomeado para `assets/`. Sai com erro se sobrar caminho ou referência com segmento iniciado por `_`. | `package:claude: 24 arquivos, 1774.6 KiB em dist-claude/ · descartados 16 de out/: 404.html, 404/index.html, __next.__PAGE__.txt, …` |
| verify:claude | `node scripts/verify-claude.mjs` | Zero caminhos/referências com `_`; reempacotar dá os mesmos bytes; servido sob `/qualquer/sub/pasta/` (porta 3213), todo asset responde 200. | `verify:claude: Total 140 · OK 140 · Falhas 0 · 24 arquivos, 1774.6 KiB` / `0 caminhos/referências com "_", reempacotamento idêntico, 100% dos assets resolvidos sob /qualquer/sub/pasta/` |
| test:e2e | `node scripts/package-claude-page.mjs && playwright test` | Reempacota e roda o Chromium. **`out/` sob `/x/y/`** (porta 3211, CSP de teste): zero erros, hash, drawer, teclado, busca, import inválido, clipboard negado, migração automática, nota salva ao fechar a aba, storage bloqueado, iframe sandbox com e sem CORS, 360/700/1280 sem rolagem horizontal, fonte ≥ 13px, alvos ≥ 44px. **`dist-claude/` sob `/pagina/claude/`** (porta 3212, `e2e/claude-page.spec.ts:32` e `:60`): hash, marcar, recarregar e iframe sandbox, com zero erros e **zero requisições com segmento `_`**. | `21 passed (7.4s)` (19 de `out/` + 2 de `dist-claude/`) |

O Vitest imprime um aviso inofensivo sobre `__dirname` em `vitest.config.mts:8` (configLoader nativo do Vite). Ele não falha nada.

Fora do `check`, manual e com rede: `npm run links:check` → `links:check: 271 URLs únicas · OK 262 · bloqueio de robô 8 · a revisar 1`. Os 403 de robô são esperados (analog.com, raspberrypi.com, iso.org…).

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
   Saída esperada (real, 2026-12-18):
   ```
   relativize: 26 arquivos analisados, 13 alterados em …/out
   package:claude: 24 arquivos, 1774.6 KiB em dist-claude/ · descartados 16 de out/: 404.html, 404/index.html, __next.__PAGE__.txt, __next._index.txt, __next._tree.txt, _next/static/<buildId>/_buildManifest.js, … , index.txt
   verify:claude: Total 140 · OK 140 · Falhas 0 · 24 arquivos, 1774.6 KiB
   verify:claude: 0 caminhos/referências com "_", reempacotamento idêntico, 100% dos assets resolvidos sob /qualquer/sub/pasta/
   ```
2. Publicar **todos os 24 arquivos de `dist-claude/`**, mantendo a estrutura e com `index.html` na raiz (1,8 MB no total). Para listar: `find dist-claude -type f | sort`.
   - `index.html` e `icon.svg`;
   - `assets/static/chunks/*.js` (9) e `*.css` (1). Os nomes mudam a cada build; alguns têm `_` **no meio** (ex.: `24l_zyjxxnm1g.js`), o que a regra permite;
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
   - Fallback já implementado: `--font-sans: var(--font-manrope), ui-sans-serif, system-ui, "Segoe UI", Roboto, sans-serif` e `--font-mono: var(--font-jetbrains), ui-monospace, "SFMono-Regular", Menlo, monospace` (`src/app/globals.css:62-63`). O `next/font` ainda gera uma fallback com `size-adjust`, que reduz o salto de layout.
   - Prova: e2e "sem CORS nas fontes: só erros de fonte e app usável com fallback" (`e2e/export.spec.ts:279`), servido em `/host-sem-cors.html`. Falham **apenas** as fontes; o resto não tem erro. O e2e de `dist-claude/` roda com CORS, como o de `out/`.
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

Pré-condições humanas: commitar e fazer o push da branch (nada está commitado em 2026-12-18) e conectar o repositório à Vercel. O build da Vercel tem internet, então o `next/font` funciona.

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

Saída real em 2026-12-18 (Docker 29.10.2, Compose 5.8.1): build OK com `verify:export` dentro da imagem; `Up (healthy)`; `curl` em `localhost` e no IP da rede deu `index 200 68016B`, `healthz 200`; CSS com `Content-Encoding: gzip` e `Cache-Control: public, max-age=31536000, immutable`; HTML com `Cache-Control: no-cache`; rota inexistente 404. Smoke test com Chromium nas duas URLs (navegar por hash, marcar subtópico, recarregar): progresso mantido, 0 erros de console, 0 requisições falhas, sem rolagem horizontal em 1280 e 360 px.

> **Progresso é por endereço.** O `localStorage` é separado por origem: `localhost:8095`, `<IP-da-máquina>:8095`, o `preview` (3211) e o `dev` (3210) têm progressos **independentes**. Para levar de um para outro: Sobre → Exportar/Copiar JSON → Importar no outro endereço. Cada amigo na rede tem o próprio progresso no próprio navegador.

## 4. Verificação pós-publicação (smoke test, vale para A e B)
Faça em janela normal (não anônima). No destino A, faça dentro da página do claude.ai; no Network, nenhuma requisição deve ter segmento iniciado por `_` (todas vão para `assets/…`).

1. **Abrir** a URL terminada em `/` ou `/index.html`. Esperado: herói em SVG, anéis de progresso e lista de fases. DevTools → Console sem erros. No destino A são tolerados apenas os erros de `.woff2` do §3.4.
2. **Navegar por hash:** acrescente `#roadmap`, depois `#topico-c-para-embarcados` (abre o drawer com `<stdint.h>` literal), `#projetos` e `#sobre`. O botão Voltar do navegador fecha o drawer sem reabri-lo. Um hash inválido (`#xyz`) cai em Início sem erro. Na carga direta por hash, um breve flash da Início antes de hidratar é **comportamento conhecido** (auditoria #19).
3. **Marcar um subtópico** no drawer e **recarregar** (F5). Esperado: continua marcado. Conferência no console: `localStorage.getItem('roadmap_ti_2026_state_v2')` diferente de `null`. Se aparecer o banner "Seu progresso não será salvo neste ambiente…", o storage está bloqueado (esperado em sandbox, ver §3.4). Nesse caso pule para o passo 4 e recomende aos amigos a URL da Vercel para uso contínuo.
4. **Exportar/importar:** clique em **Dados** (cabeçalho) → **Copiar JSON**, ou **Baixar JSON** fora do iframe. Depois cole em "Ou cole o JSON aqui" → **Analisar texto colado** → confira a prévia → **Importar e substituir meu progresso**. Esperado: toast "Progresso importado. O anterior ficou no backup." e, em Sobre → Backup e recomeço, **Restaurar backup** habilitado.
5. **Largura:** DevTools em 360px e em ~700px, sem rolagem horizontal.
6. **Só Vercel:** confirme que o HTML publicado é o relativizado:
   ```bash
   curl -s https://<url-do-deploy>/ | grep -o '\./_next/static/[^"]*' | head -3   # deve listar caminhos ./_next/…
   curl -s https://<url-do-deploy>/ | grep -c '"/_next/'                          # deve ser 0
   ```

## 5. Migração para amigos que usavam o HTML v1
A chave `roadmap_ti_2026_state_v1` **nunca é escrita nem apagada** pela v2. O `localStorage` é isolado por origem (esquema + host + porta), por isso há dois casos.

**Caso automático: mesma origem.** Vale quando a v2 é aberta no mesmo endereço em que o amigo usava a v1. Na primeira visita, a v2 lê a v1, migra (23 tópicos, 120 subtópicos e 7 itens ATS por id estável) e grava a v2. Aparece o aviso de migração, e Sobre → "Onde fica o seu progresso" mostra "Este progresso veio da versão anterior em DD/MM/AAAA: N item(ns) mapeados…". 🔍 Não prometa esse caso: abrir a v1 como arquivo local (`file://`) ou em outro endereço **não** é a mesma origem que Vercel ou claude.ai (03 §3.9).

**Caminho manual: origem diferente (o caso mais comum).** O mesmo passo a passo aparece em Sobre → "Trazer o progresso do HTML antigo":
1. Abra o **HTML v1** onde você sempre o usou e clique em **Exportar JSON**, no topo da página. O download sai como `roadmap-ti-2026-progresso.json`.
2. Se o download for bloqueado (a v1 não tem botão Copiar): abra o console **na página da v1** (F12 → Console) e rode o comando abaixo. Ele só lê e copia o JSON para a área de transferência:
   ```js
   copy(localStorage.getItem('roadmap_ti_2026_state_v1'))
   ```
3. Na v2: **Sobre → Exportar e importar** (ou **Dados** no cabeçalho). Use **Escolher arquivo JSON** ou cole em "Ou cole o JSON aqui" → **Analisar texto colado**. Limite: 1 MB.
4. Confira a prévia (contagens e avisos) e confirme. O progresso atual da v2 vai para o backup antes.
5. ⚠️ O JSON contém as **anotações pessoais**. Não compartilhe nem cole em sites de terceiros.

Se o amigo continuou usando a v1 depois da migração e o progresso ainda está na mesma origem, use Sobre → **Trazer progresso da versão anterior**. O botão só aparece se existir a chave v1 naquela origem.

## 6. Rollback

| Situação | Passo a passo | Por que é seguro |
|---|---|---|
| Página do Claude (A) com versão ruim | Volte o código para o commit/tag anterior e rode `npm ci`, `npm run build`, `npm run package:claude` e `npm run verify:claude`. Depois peça ao orquestrador para republicar esse `dist-claude/` (modo replace) na **mesma** página (slug `278a2d68-f885-4c7f-a502-3bedb7e76b1b`), como nova versão com o conteúdo antigo. Como `out/` e `dist-claude/` não são versionados (`.gitignore`), commitar e criar uma tag antes de cada publicação é o que torna o rollback reprodutível (decisão do humano). O pacote é determinístico para o mesmo `out/`. | O app é estático e o progresso fica no navegador de cada um, sem relação com a versão publicada. |
| Container com versão ruim | Volte o código para o commit/tag anterior e rode `docker compose up -d --build`. A imagem anterior também pode ser reutilizada se tiver sido marcada com outra tag (ex.: `docker tag roadmap-ti-2026:2.0.0 roadmap-ti-2026:2.0.0-ok` antes de rebuildar). | Imagem estática, sem volume nem dado no servidor. |
| Deploy na Vercel (B) com versão ruim | Dashboard → projeto → **Deployments** → deployment anterior em estado *Ready* → **Instant Rollback** (ou *Promote to Production*). | Nenhum dado no servidor, nenhuma migração de banco. |
| Amigo quer voltar ao HTML v1 | Abrir o HTML v1 no mesmo endereço de antes. A chave v1 está **intacta**. | A v2 nunca escreve na v1. O que foi feito **na v2** depois da migração **não** volta para a v1; para levar isso junto, exporte da v2 antes. |
| Importação substituiu algo por engano | Sobre → **Restaurar backup** (troca a v2 atual pelo backup). | O backup é gravado antes de importar, zerar ou reimportar. |
| Migração automática saiu errada (bug) | Corrigir o código, republicar e pedir ao amigo **Sobre → Trazer progresso da versão anterior**. | A função é pura e roda de novo sobre a v1 intacta, com backup da v2. |
| Rollback técnico total (suporte) | No console da página da v2: `localStorage.removeItem('roadmap_ti_2026_state_v2')` e recarregar. **Exporte antes**, porque o progresso feito na v2 se perde. | Sem v2, a carga re-migra a partir da v1 intacta (03 §3.8). |

## 7. O que costuma dar errado

| Sintoma / log | Causa provável | Ação imediata |
|---|---|---|
| Página em branco ou sem estilo no subcaminho; 404 em `_next/static/chunks/*.js` | `out/` gerado só com `next build` (sem relativização) ou Build Command sobrescrito para `next build`. Além do HTML, o payload RSC e o `TURBOPACK_CHUNK_BASE_PATH` levam `/_next/` absoluto (04 §5 bug 1). | `npm run build` e depois `npm run verify:export`. Esperado: `0 referências absolutas`. |
| Mesmos 404, mas com o `out/` correto | URL `…/pasta` sem barra final. | Usar `…/pasta/` ou `…/pasta/index.html`. |
| Publicação no Claude recusada: `manifest path "_next/static/media/...woff2": the _ prefix is reserved for server-owned names` | Tentou-se publicar o `out/` direto. O host reserva nomes cujo segmento começa com `_` (`_next/`, `_not-found/`, `__next.*.txt`). | Publicar o `dist-claude/`: `npm run build && npm run package:claude && npm run verify:claude` (§3.4). Se o host passar a recusar também `_` no meio do nome (ex.: `24l_zyjxxnm1g.js`), o empacotador terá de renomear os chunks (limitação registrada no 04, Rodada 3). |
| `package:claude` ou `verify:claude` sai com erro citando caminho/referência com `_` ou arquivo inexistente | `out/` velho ou gerado sem `npm run build`, ou uma mudança no Next passou a emitir outro padrão de caminho. | `npm run build` e repetir. Se persistir, é bug do empacotador (`scripts/claude-page-lib.mjs`): não publique. |
| `verify:claude` falha com `EADDRINUSE` em 3213 | Outro processo na porta 3213. | `VERIFY_PORT=3214 npm run verify:claude`. |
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
| `links:check` com 403 | Sites oficiais bloqueiam robôs. | Esperado. O script é manual e fica fora do `check`. |
| Erro de render mostra a tela "Algo deu errado nesta tela" | Boundary próprio (`src/app/error.tsx`, `global-error.tsx`) com link `./#inicio`. Ainda há a string `location.href="/"` no chunk do framework, que não é mais renderizado (auditoria #20). | Recarregar. Se o erro se repetir, abrir issue com o passo a passo, **sem** colar o JSON pessoal. |

## 8. Histórico
- 2026-12-18: criação inicial (rascunho) pelo Agente 6 (dev-runbook), com saídas reais de `npm ci`, `npm run check` (176 unitários, 158/158 no verify-export, 19 e2e), `npm run preview`, `npm run dev` e build sem rede.
- 2026-12-18: Publicação A passa a usar `dist-claude/` (`package:claude` + `verify:claude`; o host recusa segmentos com `_`), com o slug da página existente. Registradas a cadeia nova (182 unitários, verify:claude 140/140, 21 e2e) e a armadilha do Biome com Markdown.
- 2026-12-18: humano decide não publicar nada como página no Claude (§3.4 descontinuada; a página foi removida). Novo §3.6: container Docker (nginx sem root, porta 8095, acesso por localhost e rede local), com saídas reais de build, `curl` e smoke test no navegador.
