# 05 · Auditoria independente (Agente 5, dev-auditor, somente leitura)

Data: 2026-12-18 · Branch `feature/roadmap-nextjs` (tudo não rastreado; `git status` igual ao do 04) · Auditor sem participação na escrita do código.

**Veredito: 🔴 Bloqueado até corrigir #1.** O resto é 🟡/⚪ e não bloqueia. Pode ser corrigido no mesmo passe.

Contagem: **Total 27 · 🔴 1 · 🟡 12 · ⚪ 14**. Todos os checks obrigatórios foram rodados por mim e passaram (§1). O núcleo da migração v1→v2 está correto e bem testado. O defeito bloqueador fica fora da migração: é a persistência das anotações.

---

## 1. Escopo auditado e o que eu rodei

**Li:**
- Docs: `00-briefing`, contrato, modo auditor, `02-arquitetura` (aceite §8.2 e §5.9), `03-mudanca-migracao` (D1–D20, §3.3–3.6, §6) e `04-execucao`.
- Código de `src/infrastructure/**`: `migrateV1`, `legacyMap`, `safeJson`, `issues`, `importState`, `validateState`, `persistence`, `safeStorage` e `browser/*`.
- Código de `src/application/progress/*` (`ProgressProvider`, `reducer`, `store`) e de `src/application/routing/*`.
- Componentes: `App.tsx`, `TopicDrawer.tsx` (NotesField), `DataPanel.tsx`, `AboutView.tsx`, `HomeView.tsx` (avisos), `Controls.tsx` (ExternalLink) e `globals.css`.
- Configuração: `next.config.ts`, `package.json`, `.gitignore`, `playwright.config.ts`, `e2e/*` e `scripts/serve-out|verify-export|check-links`.
- Testes de migração, persistência, importação, conteúdo e views.

**Conteúdo:** a revisão técnica foi feita em paralelo por um subagente revisor, também somente leitura. A amostra está em §4. Conferi pessoalmente os achados 🟡 dele (ex.: `fase-03.ts:243-245`).

| Comando | Resultado real |
|---|---|
| `npm run lint` | `Checked 111 files … No fixes applied.` |
| `npm run typecheck` | exit 0, sem saída |
| `npm test` | `11 files, 160 passed` |
| `npm run build` | exit 0; `relativize: 23 arquivos analisados, 13 alterados` |
| `npm run verify:export` | `Total 145 · OK 145 · Falhas 0 (estáticas 0)` |
| `npm run test:e2e` | `17 passed (6.5s)` |
| `node docs/pipeline/migracao/verify-legacy-map.mjs` | `OK: 23/23 tópicos, 120/120 subtópicos, 7/7 ATS; fixtures coerentes.` |
| `npm run links:check` (com rede) | `270 URLs únicas · OK 261 · bloqueio de robô 8 · a revisar 1` (`gov.br/anatel/pt-br`, ver #25) |
| Varredura manual de `out/` por `"/_next`, `url(/`, `src="/"`, `href="/"` | nenhum asset absoluto. Única ocorrência: `window.location.href="/"` no botão "Back" da página de erro padrão do Next (`_next/static/chunks/0uyl-*.js`, ver #20) |
| `serve-out` sob o subdiretório arbitrário `/qualquer/sub/pasta/` (porta 3212) + Playwright em 360/700/1280, 8 rotas | 0 `console.error`, 0 `pageerror`, 0 respostas ≥ 400. Servidor encerrado ao final (`ss` sem nada em 3210–3219) |
| Sondas Playwright próprias (`/tmp/audit05/*.cjs`, fora do repo) | tamanho mínimo de fonte computado, ordem de Tab/foco, abas com setas/End, voltar do navegador, hashes inválidos, render sem JS e persistência ao fechar a aba |

Capturas: `docs/pipeline/auditoria-capturas/`, com 26 PNGs: `{360,700,1280}-{inicio,roadmap,topico-c-para-embarcados,projetos,carreira,plano,glossario,sobre}.png`, `1280-inicio-dobra2.png` e `1280-sem-js.png`.

---

## 2. Achados

| # | Sev. | Onde (arquivo:linha) | Problema | Evidência | Correção sugerida |
|---|---|---|---|---|---|
| 1 | 🔴 | `src/components/topic/TopicDrawer.tsx:48-108` (NotesField) + `src/application/progress/ProgressProvider.tsx:123-125,141-142` | **A anotação some em silêncio ao fechar a aba ou trocar de app logo depois de digitar.** O texto fica num `useRef` local e só é despachado ao store depois de 400 ms (`setTimeout`, linha 63) ou no `blur`. O `flush` em `pagehide`/`visibilitychange` do provider só grava o que já chegou ao store, e o desmonte do React não roda no unload. No celular, o `visibilitychange:hidden` seguido de suspensão da página perde o trecho pendente. | Sonda Playwright: digitar "nota rapida" e fechar a página na hora (`page.close({runBeforeUnload:true})`) resultou em `notes` = **null** no `roadmap_ti_2026_state_v2`. Com 500 ms de espera antes de fechar, a nota foi salva. No mesmo cenário, marcar um subtópico e fechar na hora **salvou**, porque passa direto pelo store. Nenhum teste cobre o caso (o `persistence.test` testa só o `createPersister`). | **Opção recomendada:** remover o debounce do NotesField. `onChange` despacha `SET_TOPIC_NOTES` a cada tecla, o reducer é barato e o debounce de 400 ms do `createPersister` já evita gravar a cada tecla. Manter o estado local `value` só se precisar de IME. **Alternativa:** registrar no NotesField `pagehide` e `visibilitychange` (hidden) que façam `act(SET_TOPIC_NOTES, pending)` e em seguida chamem um `flushNow()` exposto pelo provider (o `act` despacha de forma síncrona, então basta chamar `persister.flush()` depois). **Teste:** e2e que digita e fecha a página na hora, esperando a nota no storage. Aplicar a mesma regra a qualquer campo futuro com debounce local (ex.: notas de projeto, ver #23). |
| 2 | 🟡 | `src/infrastructure/storage/persistence.ts:83` | O resultado de `writeKey(V2_CORRUPT, raw)` é ignorado. Se a cópia falhar (cota: a V2 corrompida pode ser grande), o fluxo segue como se ela existisse, e a primeira gravação seguinte **sobrescreve a V2 corrompida, que era a única cópia**. Além disso, o slot `_corrupt` é único: uma segunda corrupção apaga a primeira. | Leitura do código. O banner diz "uma cópia foi guardada" (`HomeView.tsx:60-73`) sem conferir. | Se `writeKey(V2_CORRUPT)` falhar, hidratar com `persistence: "erro"` e um aviso próprio ("não conseguimos guardar a cópia; exporte antes de editar"). Não fazer autosave enquanto o usuário não confirmar. Só sobrescrever `_corrupt` se ele não existir, ou nomear o slot com a data. |
| 3 | 🟡 | `persistence.ts:83` + `HomeView.tsx:60-73` | A cópia em `roadmap_ti_2026_state_v2_corrupt` **não tem caminho na UI** para ser exportada ou restaurada. O aviso manda "importe em Sobre", mas o usuário não tem o arquivo. Na prática a cópia só é acessível pelo DevTools. | Busca: `STORAGE_KEY_V2_CORRUPT` só aparece em `persistence.ts`, `state.ts` e nos testes. | Em Sobre → Backup, mostrar "Cópia danificada encontrada" quando a chave existir, com **Copiar JSON bruto** (CopyButton + textarea), para o usuário recuperar à mão. |
| 4 | 🟡 | `src/components/views/HomeView.tsx:199` | Os avisos de carga (`migracao-concluida`, `v1-ilegivel`, `v2-corrompida*`) **só aparecem na view Início**. Quem entra por um link salvo (`#roadmap`, `#topico-…`) nunca vê que a migração rodou ou que a V2 estava corrompida. Na carga seguinte o aviso some, porque a V2 já foi regravada. Fere a regra "nada em silêncio" (R02 §3.3, D15). | Leitura: `meta.notices` só é renderizado em `HomeView`. | Renderizar os `NoticeBanner` no `Shell` (`App.tsx`, logo acima de `{view}` no `<main>`, junto dos banners de persistência), independentemente da view. |
| 5 | 🟡 | `src/application/progress/ProgressProvider.tsx:158-197` | `replace`, `reset` e `restore` não chamam `persister.cancel()`. Uma gravação pendente (≤ 400 ms) de uma edição anterior pode disparar **depois** e sobrescrever na V2 o estado importado, zerado ou restaurado. O `onStorage` (linha 137) já cancela. O padrão `skipSave` também é frágil: se o `REPLACE_STATE` não mudar a referência, `skipSave` fica `true` e a próxima ação do usuário não é salva. | Leitura. O risco é baixo porque a confirmação por diálogo leva mais de 400 ms, mas existe. Com #1 corrigido pela opção recomendada, a janela aumenta. | Guardar o `persister` num `useRef` e chamar `persisterRef.current?.cancel()` antes de `replaceState`, `resetState` e `restoreBackup`. Trocar `skipSave` por comparação de referência: `lastSavedApp = state` depois de gravar e, no subscribe, ignorar se `s.app === lastSavedApp`. |
| 6 | 🟡 | `src/infrastructure/transfer/validateState.ts:185` | Entregáveis de projeto com id desconhecido são **descartados em silêncio**, sem aviso e sem `orphaned`. O resto do validador preserva tudo. Isso afeta revisões futuras de conteúdo que renomeiem entregáveis. | Código: `deliverables.filter((d) => known.has(d))`. | Os desconhecidos vão para `orphaned.topics["projeto:<id>:entregaveis"]` (lista) com aviso `id_desconhecido` em `projects.<id>.deliverables:<d>`, como já é feito com `checked`. |
| 7 | 🟡 | `src/app/globals.css:368` (`.code-inline { font-size: 0.92em }`) | **Fonte abaixo de 13px**, o que fere o briefing e R02 §8.2. Dentro de `text-sm` ou `text-xs`, o código inline computa **12,88 px em 360 px** (cards do roadmap, Carreira e cards de projeto) e **12,71 px em 1280 px** (ferramentas no drawer). O teste `a11y-tokens` só varre classes estáticas e não pega `em`. | Sonda: `getComputedStyle` em 360 px. `#topico-c-para-embarcados` tem 13 nós < 13 px (`CODE.code-inline '.gitignore'`, pai `line-clamp-3 text-sm`). Em `#carreira`, 5 nós (`volatile`, `BR2_EXTERNAL` …). | `font-size: max(0.92em, 0.8125rem)` (13px), ou `font-size: 1em` no código dentro de `.text-xs`/`.text-sm`. Somar ao e2e uma checagem de fonte computada ≥ 13 px nas 10 rotas já usadas no teste de overflow. |
| 8 | 🟡 | `playwright.config.ts:21` (`--cors`) + `scripts/serve-out.mjs:46-68` | **Risco no destino (b):** o e2e do iframe sandbox só fica sem erros porque o servidor de teste manda `Access-Control-Allow-Origin: *`. Sem ACAO, a origem opaca bloqueia os `.woff2`: o próprio teste `host-sem-cors` prova isso e tolera os erros. Não se sabe se o host do Claude manda ACAO. Se não mandar, haverá `console.error` de fonte e queda para as fontes do sistema. O 04 registra o risco, mas o critério "0 erros no iframe" depende de premissa. | `e2e/export.spec.ts:224-244`. | Decisão do humano/RUNBOOK (Agente 6). (a) Aceitar o fallback e registrar. (b) Usar `next/font/google` sem self-host só para o destino Claude: o briefing permite Google Fonts, que mandam ACAO. Exige liberar `fonts.gstatic.com` no `verify-export` com uma flag de build. Registrar a opção escolhida no RUNBOOK. Não é bloqueador. |
| 9 | 🟡 | `src/content/topics/fase-03.ts:243-245` (selfCheck) | A resposta sobre `packed` no Cortex-M0 dá a entender que acessar o campo já causa a falha. Acessar pelo nome do membro é seguro, porque o compilador gera acessos byte a byte. A falha vem de pegar o endereço do membro (ou fazer cast de buffer) e acessar por `uint32_t *`. Nos M3/M4/M7, `LDRD/LDM/STM` desalinhados também falham. O texto contradiz `interview.ts:92-98`, que está certo. | Trecho conferido no arquivo. | Substituir a resposta por: "Porque `packed` remove o padding e campos de 16/32 bits podem ficar desalinhados. Acessar pelo nome do campo é seguro (o compilador gera acessos byte a byte), mas pegar o endereço de um membro empacotado e usá-lo como `uint32_t *` comum gera acesso desalinhado: no Cortex-M0/M0+ isso é HardFault; no M3/M4/M7 `LDR`/`STR` simples toleram (mais lentos), mas `LDRD`/`LDM`/`STM` ainda falham. O GCC avisa com `-Waddress-of-packed-member`; prefira `memcpy` para uma variável alinhada." |
| 10 | 🟡 | `src/content/topics/fase-02.ts:700` | Diz que o analisador lógico mede "tempos de subida". Ele só vê transições digitais, e o próprio conteúdo diz isso em `fase-00.ts:721` e `interview.ts:460`. | Revisor de conteúdo. | "…preferindo 10 vezes ou mais para resolver com folga a relação entre as bordas de SCL e SDA (setup e hold); tempo de subida se mede com osciloscópio." |
| 11 | 🟡 | `src/content/topics/fase-04.ts:155`, `src/content/glossary.ts:1424`, `src/content/interview.ts:439` | SDO/SDI aparecem como meros novos nomes de MOSI/MISO. Falta dizer que são **relativos a cada dispositivo**. O iniciante pode ligar SDO em SDO. | Revisor de conteúdo. | Acrescentar nos três pontos: "SDO/SDI são relativos a cada dispositivo: o SDO do controlador liga no SDI do alvo (alguns documentos usam COPI/CIPO ou PICO/POCI)." |
| 12 | 🟡 | `src/infrastructure/storage/persistence.test.ts` (ausência), `src/application/progress/*` | **Lacunas de teste.** (a) Não há teste explícito de **S10** (a segunda carga não chama `migrateV1`) nem de **S15** (o evento `storage` ignora a chave V1), ambos exigidos em 03 §6.3 e §3.6. (b) Nenhum teste de integração do `ProgressProvider`: flush em `pagehide`/`visibilitychange`, `onStorage`, cancelamento na importação e `skipSave`. Foi aí que #1 e #5 passaram. (c) Não há teste de fonte computada (#7). Fora isso, os testes de migração e importação são **comportamentais de verdade**: storage em memória com spies de `setItem/removeItem/clear`, invariante "V1 intacta" em cada cenário, spy de console para o marcador sensível, fixtures do Agente 3 comparadas com `toEqual`, pureza (`deepFreeze`), determinismo e idempotência (C5/C6), ida e volta (C7) e 120/120 `legacyRef` em `content.test.ts:166-191`. | `grep "it(" persistence.test.ts`: S1–S9, S11–S14, writeKey e debounce. Não há S10 nem S15. | Adicionar: S10 (`loadState` duas vezes com um spy em `migrateV1` via injeção, ou checando `migrateCalled === false` na 2ª carga); S15 (render do provider, disparar `StorageEvent` com `key: V1` e esperar o estado inalterado); testes do provider com `@testing-library/react` + `dispatchEvent(new Event("pagehide"))`; e2e de #1. |
| 13 | 🟡 | `src/components/views/HomeView.tsx:234-240` × `PlanView` | **Duas estimativas de semanas diferentes.** A Início mostra "Semanas estimadas **149** a 10 h/sem" (1.484 h de todo o roadmap, sem revisão). O Plano mostra "**108** semanas" (escopo essencial, 916 h, 85 % de capacidade). O rótulo da Início não diz qual escopo usa. | Sonda e captura `700-plano.png`; texto da Início lido pela sonda. | Na Início, usar o mesmo `buildWeeklyPlan` do Plano (escopo e ritmo do `app.plan`) e escrever "no escopo Só essenciais (ajuste em Plano)". Ou rotular explicitamente "roadmap completo, sem revisão". |
| 14 | ⚪ | `src/components/App.tsx:77-88` | Fechar o drawer (Esc/X) faz `location.hash = "#roadmap"`, o que cria uma entrada nova no histórico. Depois disso, "Voltar" **reabre o drawer**. | Sonda: Esc → `#roadmap`. Em seguida `goBack()` → `#topico-c-para-embarcados`, com dialog aberto. | Se o drawer foi aberto por navegação interna (guardar uma flag ao abrir), fechar com `history.back()`. Se veio de link direto, usar `location.replace(base + "#roadmap")` em `try/catch`. |
| 15 | ⚪ | `src/components/layout/DataPanel.tsx:80` | O texto "aviso(s): **nada foi perdido**" é absoluto. Alguns avisos indicam valor descartado: chave proibida, status fora do domínio que vira `todo`, chaves extras (D14). O original continua no arquivo ou na V1, mas não no estado novo. | Leitura + D14 do 03. | "{n} aviso(s): valores estranhos foram ajustados ou guardados à parte; o arquivo original não é alterado. Veja os detalhes." Mostrar também "+N avisos" quando houver mais de 30 (hoje há `slice(0,30)` sem indicação). |
| 16 | ⚪ | `src/components/views/HomeView.tsx:41-48` | O aviso da migração diz "sem perda de dados" quando há avisos. Tem o mesmo problema de #15. | Leitura. | "…{n} aviso(s); itens não reconhecidos foram guardados à parte e a versão anterior continua intacta." |
| 17 | ⚪ | Drawer em 360 px (`360-topico-c-para-embarcados.png`) | O SegmentedControl de status quebra em 2 linhas ("Concluído" sozinho na segunda). Funciona, mas fica desalinhado. | Captura. | `grid grid-cols-3` com rótulos que quebram dentro do segmento, ou rótulos curtos ("A fazer / Fazendo / Feito") abaixo de 400 px. |
| 18 | ⚪ | `src/application/routing/hashRoute.ts:28` | `#ROADMAP` (maiúsculas) cai no Início em vez de abrir o Roadmap. É inofensivo e não gera erro. | Sonda. | `hash.trim().toLowerCase()` antes do regex. |
| 19 | ⚪ | Carga direta de `#roadmap` / `#topico-…` | Há um **flash** do HTML pré-renderizado da Início antes da hidratação trocar de view: rota única, snapshot do servidor = início. Não há mismatch de hidratação (o e2e tem zero `console.error`), mas há um breve salto visual. | Desenho da arquitetura (R02 §3.1). Captura sem JS (`1280-sem-js.png`) mostra o `<noscript>` e o herói. | Aceitável. Se incomodar: script inline mínimo no `<head>` que põe `data-initial-hash` no `<html>` e CSS que esconde `main` até `data-hydrated` quando o hash ≠ início. Registrar no RUNBOOK como comportamento conhecido. |
| 20 | ⚪ | `src/app/` (sem `error.tsx`/`global-error.tsx`) | Num erro de render, aparece a tela padrão do Next em inglês ("Reload"/"Back"), e o "Back" sem histórico faz `location.href="/"`. Isso leva à **raiz do host**, não ao subdiretório: é o único caminho absoluto remanescente em `out/`. | `out/_next/static/chunks/0uyl-*.js` contém `window.location.href="/"`. | Criar `src/app/global-error.tsx` ("use client") em pt-BR com botão "Recarregar" (`location.reload()`) e link `./#inicio`. Isso também tira o `"/"` absoluto do bundle. |
| 21 | ⚪ | `src/content/topics/fase-09.ts:623` | "`DWT->CYCCNT` (M3 em diante)". O Cortex-M23 (Armv8-M Baseline) não tem CYCCNT. | Revisor de conteúdo. | "(Armv7-M e Armv8-M Mainline: M3/M4/M7/M33/M55/M85; ausente no M0/M0+/M23)". |
| 22 | ⚪ | `fase-08.ts:37`; `fase-04.ts:54` | O ITM é opcional na implementação. A lista de núcleos STM32 omite o M55 (STM32N6). | Revisor de conteúdo. | "ITM/SWO (opcional, normalmente presente em M3/M4/M7/M33…)". "STM32 (Cortex-M0 a M7, M33 e M55)". |
| 23 | ⚪ | `src/application/progress/reducer.ts:119-123`, `actions.ts:19` | A ação `SET_PROJECT_NOTES` e o campo `ProjectProgress.notes` não têm UI: é código morto. | `grep SET_PROJECT_NOTES src/components` não retorna nada. | Remover, ou criar o campo de notas no drawer de projeto já com a correção de #1. |
| 24 | ⚪ | `fase-01.ts:920`; `fase-02.ts:476` | Restos qualitativos: "pode passar de mil páginas" e "boa parte dos defeitos de campo começa na alimentação", sem fonte. Não violam a regra de números, mas a §5.9 pede que não haja contagem de páginas. | Revisor de conteúdo. | "reference manuals costumam ser muito mais longos que o datasheet". "Muitos defeitos de campo em produtos embarcados começam na alimentação". |
| 25 | ⚪ | Links (`links:check`) | `https://www.gov.br/anatel/pt-br` deu **erro** na minha execução (`fase-05/06/08`). No 04, o mesmo link respondia 429. Há 8 bloqueios 403 de robô (analog.com, raspberrypi.com, iso.org, nordic academy, wiki.linuxfoundation), que são esperados. Duas URLs suspeitas segundo o revisor passaram no `links:check` (seguem redirect; pode ser soft-404): `fase-09.ts:650` (`developers.google.com/edge/litert/conversion/…/post_training_quantization`, domínio diferente do `ai.google.dev` usado em `fase-09.ts:629`) e `fase-04.ts:813` (`esp-idf/…/api-guides/low-power-mode/`). | Saída do `links:check`. | Abrir as 3 no navegador. Se `fase-09.ts:650` redirecionar para uma página genérica, trocar pela página LiteRT de quantização em `ai.google.dev`. Em `fase-04.ts:813`, usar `…/api-reference/system/sleep_modes.html`, que o arquivo já cita. Manter o gov.br/anatel (é a raiz canônica). |
| 26 | ⚪ | `README.md` (95 bytes) | Está desatualizado: "(em construção)", sem scripts, portas, estrutura, hospedagem dupla nem migração. | `cat README.md`. | Para o **Agente 8**: README com stack, `npm run check`, portas 3210/3211, os dois destinos, caminho manual de migração da v1 e política de conteúdo. |
| 27 | ⚪ | Vercel × `out/` pós-processado (R02 §2.3 🔍) | **Não verificável sem deploy.** O script `build` (`next build && node scripts/relativize-export.mjs`) roda inteiro antes de a Vercel coletar a saída. Com `output: "export"`, o preset Next.js publica `out/`, então deve publicar o `out/` **já relativizado**. Na raiz, `./_next/` resolve para `/_next/`, o que é equivalente. Riscos: (a) se o projeto na Vercel tiver "Build Command" sobrescrito para `next build`, o pós-processamento não roda (na raiz funciona do mesmo jeito); (b) não há `vercel.json`. | Leitura de `package.json:10` e `next.config.ts`. | RUNBOOK (Agente 6): no projeto Vercel, deixar Build Command = `npm run build` (padrão) e Output Directory padrão/`out`. Depois do primeiro deploy de preview, abrir o HTML e conferir `./_next/`. Nenhum agente faz deploy. |

---

## 3. Conferências que passaram (com evidência)

**Migração v1→v2 (D1–D20)**
- `migrateV1.ts` segue o algoritmo normativo do 03 §3.3: ordem t1..t23 e depois `sort()`, no máximo 1 issue por caminho (`IssueList`), D1 (t17 só com o booleano, destinos `doing`), D2 (status literal), D3 (sem datas), D4/D5 (arrays longos marcados vão para `orphaned.subtopics["v1:tN"]`; curtos completam), D7 (prefixo `v1:`; tipos errados, notas objeto e `subtopics` não-array preservados), D9 (ritmo, 22 casos), D10–D14 e D18 (`sortedUnique`).
- Nenhum ramo descarta valor sem `orphaned` ou aviso.
- **A chave v1 nunca é escrita.** A única porta de escrita é `writeKey` (`persistence.ts:43-46`), com `throw` para V1. `setItem/removeItem` só aparecem em `safeStorage.ts`. O teste com spy confirma o invariante em S1–S14, e o e2e "migração automática da v1 preserva a chave antiga intacta" também.
- **Idempotência:** a migração automática só roda sem V2 válida (S3). Aplicar `migrateV1` à própria saída resulta em `rejeitado` (C6). O resultado é determinístico (`JSON.stringify` idêntico) e a função não muta a entrada (C5).
- **Importação:** limite de 1 MB verificado antes de ler o arquivo (`DataPanel.tsx:173`, `file.size`) e de novo no parse. `JSON.parse` fica só em `safeJson.ts`. `__proto__/constructor/prototype` são descartados em qualquer nível e o protótipo fica intacto (fixture 07). A profundidade é limitada a 32. `{"topics":1}` dá erro sem crash (unitário + e2e). Versão 3 resulta em `versao_nao_suportada`. Tipos errados viram aviso + padrão.
- Reset (D17): faz backup e grava o padrão sem remover a V2 (S13). Restaurar troca V2 ↔ backup (S14).

**Hidratação e rotas**
- O store usa `useSyncExternalStore` com snapshot do servidor = padrão, e o hash usa snapshot do servidor = `""`. O e2e não registra `console.error`, ou seja, não há mismatch.
- A Início mostra "…" até `hydrated`, em vez de "0 %".
- Hash inexistente ou malformado (`#topico-nao-existe`, `#/roadmap`, `#projeto-p99`, `…?x=1`) cai no Início sem erro.
- Abrir tópico e voltar fecha o drawer corretamente.

**Segurança**
- Nenhum `innerHTML`/`dangerouslySetInnerHTML`/`eval`/`execCommand`. `RichText` monta nós React.
- O único `target="_blank"` (`Controls.tsx:200`) tem `rel="noopener noreferrer"`.
- Não há `javascript:`: as URLs vêm só do conteúdo estático, com allowlist `https` testada, sem usuário/senha (`linkPolicy.ts:172`).
- Dados importados nunca viram markup (notas ficam em `<textarea>`; mensagens de issue não incluem valores do usuário).
- `window.print` só fora do iframe (`AboutView.tsx:32-33,203`). Clipboard tem `try/catch` e fallback.
- Dependências de runtime enxutas: next, react, react-dom, lucide-react.

**Export**
- `out/` não tem `"/_next`, `url(/`, `src="/` nem asset externo.
- Funciona sob `/qualquer/sub/pasta/` sem nenhum 4xx.

**Acessibilidade e design**
- Foco visível: outline sólido de 2px `#c4b5fd` em todos os stops de Tab medidos.
- Abas: setas e `End` funcionam, com `aria-selected`.
- O drawer é um `<dialog>` que fecha com Esc e devolve o foco ao card (e2e).
- Sem rolagem horizontal em 360/700/1280 (e2e com controle negativo). Alvos ≥ 44px (e2e).
- `prefers-reduced-motion`: nenhuma animação roda com a preferência ativa (e2e).
- `<meta name="claude:search">` vem imediatamente depois de `<title>` (conferido no `out/index.html` e no e2e).
- O `<noscript>` existe.
- Direção visual fiel à inspiração sem copiá-la: escuro com roxo/azul/magenta, vidro, sidebar em pílula, herói com SVG isométrico original (placa, MCU, osciloscópio, cartões UART/I2C/ADC). Ver `1280-inicio.png` × `referencias/*.png`.

**Higiene**
- `.gitignore` cobre `node_modules`, `.next`, `out`, `test-results`, `playwright-report`, `*.tsbuildinfo`, `next-env.d.ts` e `.env*`.
- Não há `.claude/`, `.agents/`, `AGENTS.md`, `CLAUDE.md` nem `.env`.
- A busca por e-mail, caminhos `/home/` e chaves de API não achou nada fora dos docs.

---

## 4. Conteúdo: amostra e §5.9

Amostra (revisor somente leitura + conferência pontual minha):
- **~47 tópicos de todas as 11 fases.** Inclui todos os tópicos das fases 03, 04, 06 e 07, além de seleções nas fases 00, 01, 02, 05, 08, 09 e 10.
- **As 60 perguntas.**
- **~69 termos do glossário:** eletrônica, C, RTOS, protocolos, Linux, segurança e IA.
- **Os 12 projetos e os 8 cargos.**

Os cálculos numéricos das selfChecks conferiram (PWM, pull-up I2C, autonomia de bateria, LDO, UART 8,68 µs, LSB do ADC, Q15, FIR, alias, bins da FFT, padding, terminação CAN, Tsym LoRa, datas do CRA e leis brasileiras de estágio e aprendiz).

**§5.9: as 15 correções estão PRESENTES:**

| Correção | Onde |
|---|---|
| Datasheet × reference manual | `fase-01.ts:920-961` (ressalva #24) |
| C11/C17/C23, sem "90%" | `fase-03.ts:169` |
| `volatile` | `fase-03.ts:154,219`; `interview.ts:27-30` |
| Stack/heap com e sem MMU | `interview.ts:53-54` |
| I2C 100k/400k/1M/3,4M/5M UFm, GND, controlador/alvo, SDO/SDI | `fase-04.ts:150-174`; `interview.ts:438-440`. Ressalva #11. "rev. 7" não aparece por extenso |
| Quantização "medir sempre" + DSP/Helium | `fase-09.ts:583-687`; `interview.ts:1038` |
| Harvard modificada × Von Neumann | `fase-03.ts:12,105,121` |
| Baixo consumo por fabricante | `fase-04.ts:758,850` |
| RDS(on) no VGS do MCU | conteúdo da fase-02 |
| ADXL345 3,2 kHz + anti-aliasing | `fase-09.ts:603,670`; `projects.ts:429` |
| FX2 + `fx2lafw` + sigrok (nenhum "Saleae") | — |
| Sem mercado, salário ou "recall milionário" | — |
| Sem "100% gratuito"; broker local ou aviso | `fase-06.ts:302,346`; `projects.ts:114,299` |
| Versões "estável vigente", LiteRT, sem Pramp | — |
| Sem "Edição 2026" | — |

**Varreduras sem ocorrência:**
- Preços (`R$`, `US$`, `€`, `$n`), lorem/TODO/FIXME/TBD/placeholder e texto truncado.
- Depoimentos, credenciais falsas e salários.
- Percentuais: só físicos/técnicos, com contexto.
- Segurança elétrica e de bateria presente onde cabe (p02, p05, p06, p08, p10, p12). Todos os projetos têm caminho sem hardware.

**Nenhum erro técnico 🔴 no conteúdo.** As imprecisões estão em #9–#11 e #21–#24.

---

## 5. Pedido de correção ao Executor (ordem sugerida)
1. **#1 (bloqueador)**, com o e2e "digitar e fechar na hora".
2. #5 (cancelar o persister em replace/reset/restore). Fazer junto com #1, porque mexem no mesmo provider.
3. #2, #3 e #4 (cópia danificada acessível e avisos globais).
4. #7 (fonte ≥ 13px) e #6.
5. #12 (S10, S15, testes do provider).
6. Conteúdo #9–#11 e #21–#24.
7. ⚪ restantes, a critério.

Depois disso, rodar `npm run check` e devolver para revalidação, que deve focar em #1, #5 e #12.

## 6. Limitações / Não conferido
- **Destino Claude real:** não testei no host real. Não se sabe se ele manda ACAO para as fontes (#8), qual é a CSP exata, nem se a página preserva a origem da v1 (03 §3.9 🔍). Tudo foi simulado com `serve-out` + `host.html`.
- **Vercel:** sem deploy (proibido), então #27 é dedução a partir da configuração.
- **Navegadores:** só Chromium headless. Firefox, Safari/WebKit e navegadores móveis reais não foram testados. #1 tende a ser pior no celular, porque a página é suspensa depois de oculta, mas isso não foi medido em aparelho.
- **Leitor de tela real** (NVDA/VoiceOver) não foi usado. Conferi só a semântica, `aria-*` e a navegação por teclado com Playwright.
- **Contraste:** não medi com ferramenta externa sobre as capturas. Confiei no teste de tokens (`a11y-tokens.test.ts`) e na inspeção visual.
- **Conteúdo:** amostragem, não leitura integral dos 77 tópicos e 198 termos. Não houve conferência ao vivo de versões (KiCad, ESP-IDF) nem do nome LiteRT em fonte oficial.
- **`links:check`:** HEAD/GET com redirect não detecta soft-404 (#25). Não abri os links bloqueados (403) no navegador.
- **Carga e desempenho:** bundle e TTI não foram medidos (o `out/` tem 1,9 MB, segundo o 04).
- **Sondas:** as minhas ficaram em `/tmp/audit05/`, fora do repositório, e não fazem parte da suíte.

---

## Revalidação, rodada 2 (2026-12-18)

**Veredito final: 🟡 Aprovado com ressalvas.** Nenhum 🔴 em aberto. O #1 foi corrigido e eu mesmo o reproduzi.

Ressalvas que continuam abertas:
- **#8, #19, #27:** vão para o RUNBOOK (Agente 6).
- **#26:** README (Agente 8).
- **#20:** corrigido em parte, resto aceito.
- **N1 e N2:** dois ⚪ novos, abaixo. Nenhum bloqueia.

### O que rodei
- **`npm run check` completo** → exit 0.
  - lint: `Checked 115 files … No fixes applied`.
  - typecheck: exit 0.
  - testes: `12 files, 176 passed`.
  - build: exit 0, `relativize: 26 arquivos analisados, 13 alterados`.
  - verify:export: `Total 158 · OK 158 · Falhas 0 (estáticas 0)`.
  - e2e: `19 passed`.
- **Sondas Playwright próprias** (`/tmp/audit05/reval.cjs`, `hold.cjs`, fora do repo), com `out/` servido em `/outra/pasta/`, porta 3213. Servidor encerrado no fim; `ss` não mostra nada em 3210–3219. Nenhum `pageerror`/`console.error`.
- **Novas capturas:** `auditoria-capturas/r2-360-topico-c-para-embarcados.png` e `r2-360-inicio.png`.

### Status por achado

| # | Status | Evidência própria |
|---|---|---|
| 1 🔴 | ✅ Corrigido | **Fechamento imediato da aba**, 3 de 3 tentativas: "nota rapida 0/1/2" estava no storage depois de `page.close({runBeforeUnload:true})` sem nenhuma espera.<br>**`visibilitychange:hidden` simulado, sem espera:** "oculta" foi gravada.<br>**Código:** `TopicDrawer.tsx:48-55` não tem mais estado local nem debounce; o valor vem do store. Testes: `ProgressProvider.test.tsx:90,101`, e2e novo e `views.test.tsx`. |
| 2 🟡 | ✅ Corrigido | **Código:** `persistence.ts` `preserveCorrupt` não sobrescreve uma cópia diferente. Se a cópia falhar, não migra, não grava e entra em `holdWrites` com o aviso `v2-corrompida-sem-copia`.<br>**Sonda A** (slot `_corrupt` ocupado por cópia antiga): banner de erro presente; editar não grava nada (a V2 segue `{corrompido-2`).<br>**Sonda B** (cota simulada no `_corrupt`): mesmo comportamento. |
| 3 🟡 | ✅ Corrigido | Sobre → "Cópia danificada encontrada" com "Copiar cópia danificada", "Copiar progresso danificado" e "Já copiei, liberar gravação". Conferido na sonda A. |
| 4 🟡 | ✅ Corrigido | `Notices.tsx` renderizado no Shell (`App.tsx`). O aviso `sem-copia` não pode ser dispensado enquanto a gravação está suspensa. Teste: `views.test.tsx:85` (abre em `#roadmap`). |
| 5 🟡 | ✅ Corrigido | **Código:** `ProgressProvider.tsx:182-245`. `adopt()` faz `persisterRef.cancel()` e define a linha de base por referência; o `skipSave` foi removido. O `onStorage` usa o mesmo mecanismo.<br>**Testes:** `ProgressProvider.test.tsx:141,157,169`, incluindo "a próxima ação volta a ser salva".<br>Ver N1 (⚪). |
| 6 🟡 | ✅ Corrigido | `validateState.ts:183-187`: entregáveis desconhecidos vão para `orphaned.subtopics["projeto:<id>:entregaveis"]` com aviso. Teste: `importState.test.ts:116`. |
| 7 🟡 | ✅ Corrigido | **Código:** `globals.css:368` `max(0.92em, 0.8125rem)`.<br>**Sonda em 360 px:** 0 nós < 13 px em `#topico-c-para-embarcados`, `#carreira`, `#roadmap` e `#projeto-p01-…`.<br>**Teste:** o e2e passou a checar a fonte computada. |
| 8 🟡 | ⏸ Adiado | É decisão de hospedagem. Vai para o RUNBOOK (Agente 6). |
| 9–11 🟡 | ✅ Corrigido | **#9:** `fase-03.ts:245` traz o texto sugerido.<br>**#10:** `fase-02.ts:700` remete ao osciloscópio.<br>**#11:** "relativo a cada dispositivo" está em `fase-04.ts`, `glossary.ts` e `interview.ts`. |
| 12 🟡 | ✅ Corrigido | S10 em `persistence.test.ts:197`. `ProgressProvider.test.tsx`, que é novo, tem 8 testes: S15 em `:112`, flush, outra aba, cancelamentos e gravação suspensa com liberação em `:185`. Os testes exercitam o provider real com storage injetado, não só mocks. |
| 13 🟡 | ✅ Corrigido | A Início mostra "Semanas estimadas **108** a 10 h/sem", o mesmo `buildWeeklyPlan` do Plano. |
| 14 ⚪ | ✅ Corrigido | **Navegação interna:** Esc volta para `#roadmap` e "Voltar" depois disso **não** reabre o drawer.<br>**Link direto:** Esc faz `location.replace` para `#roadmap`. Código: `App.tsx:76-100`. |
| 15–16 ⚪ | ✅ Corrigido | Textos revistos (`DataPanel.tsx:80`, `Notices.tsx`). |
| 17 ⚪ | ✅ Corrigido | Captura `r2-360-topico-c-para-embarcados.png`: os 3 segmentos de status ficam numa linha só. |
| 18 ⚪ | ✅ Corrigido | `hashRoute.ts:33` normaliza para minúsculas. |
| 19 ⚪ | ⏸ Aceito | Comportamento conhecido da rota única. Vai para o RUNBOOK. |
| 20 ⚪ | ◐ Parcial, aceito | **Feito:** `src/app/error.tsx` e `global-error.tsx`, em pt-BR, com link `./#inicio`.<br>**Resíduo:** `location.href="/"` continua no chunk do framework, como o próprio 04 declara. Esse código não é mais renderizado. |
| 21–24 ⚪ | ✅ Corrigido | Conteúdo conferido por amostragem: `fase-09.ts:623` cita o M23; as demais linhas estão como descrito no 04. |
| 25 ⚪ | ✅ Verificado | O 04 registra HTTP 200 e o título de página para as duas URLs suspeitas. Não refiz com rede. |
| 26–27 ⚪ | ⏸ Adiado | Agentes 8 e 6. |

### Regressões procuradas
- **Estado preso com gravação suspensa:** não encontrei. A suspensão se desfaz por 4 caminhos explícitos:
  - "Já copiei, liberar gravação";
  - importar;
  - zerar ou restaurar;
  - V2 válida vinda de outra aba.

  Na sonda A, as edições feitas **durante** a suspensão ficaram em memória e foram gravadas ao liberar (`c-para-embarcados` apareceu no storage). As ações seguintes voltaram a ser salvas (`git-e-github`) e sobreviveram ao recarregar. O banner `persistence: "erro"` continua visível enquanto a gravação está suspensa, porque nenhuma gravação ocorre.
- **Cancelamento da gravação pendente:** não encontrei perda na operação bem-sucedida. Há o efeito colateral menor N1.
- **NotesField controlado pelo store:** a atualização é síncrona (`useSyncExternalStore`) e não houve perda de caracteres na digitação com `pressSequentially`.

### Novos achados (rodada 2)

| # | Sev. | Onde | Problema | Correção sugerida |
|---|---|---|---|---|
| N1 | ⚪ | `ProgressProvider.tsx:204,223,239` | `replace`, `reset` e `restore` chamam `persister.cancel()` **antes** de gravar o backup. **Efeito 1:** o backup não inclui as edições dos últimos ≤ 400 ms. **Efeito 2:** se `restoreBackup` falhar (backup inválido), a gravação pendente foi descartada. O estado em memória ainda tem as edições, e a próxima ação as grava, mas se a aba fechar antes disso o `pagehide` não tem nada para gravar. A janela é pequena. | No início das três funções, trocar `cancel()` por `if (!holdRef.current) persisterRef.current?.flush()`. Assim a V2 fica atualizada antes do backup. Depois, seguir com o `adopt()`, que já cancela. |
| N2 | ⚪ | `persistence.ts` (`preserveCorrupt`) + `AboutView.tsx` (`DamagedCopies`) | Não há como descartar o slot `_corrupt`. Depois de uma recuperação, o cartão "Cópia danificada encontrada" fica para sempre em Sobre. Qualquer corrupção futura volta a suspender a gravação, porque o slot está ocupado por uma cópia diferente e exige ação manual a cada vez. Não é estado preso, já que a liberação funciona; é atrito recorrente. | Botão "Descartar cópia danificada", só quando `!writesHeld`, com `ConfirmDialog`. Ele remove `STORAGE_KEY_V2_CORRUPT` por uma função `removeKey` que tenha a mesma guarda anti-V1 do `writeKey`. Teste unitário de que a V1 continua intocada. |

### Limitações da revalidação
- Valem as mesmas limitações da §6: só Chromium, sem host real do Claude e sem deploy na Vercel.
- Não reli o conteúdo inteiro: conferi só as linhas citadas em #9–#11 e #21–#24.
- Não rodei `links:check` de novo.
