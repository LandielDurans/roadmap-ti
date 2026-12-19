# 08 · Fechamento e documentação canônica (Agente 8, dev-concluido)

Data: 2026-12-18 · Branch `feature/roadmap-nextjs` (nada commitado) · Modo Pipeline Completo: tudo gravado como `situacao: rascunho`. Só o humano promove para `validada`.

**Status: 🟢.**
- Total: 4 entregas. Feito: 4. Falta: 0 (do lado dos agentes). Erros: 0.
- Não alterei código, `docs/RUNBOOK.md` (Agente 6), o Livro de Ocorrências nem o `07-colheita.md` (Agente 7).
- Não houve commit, push nem deploy.

## 1. O que mudou

| Arquivo | Seção | O que mudou |
|---|---|---|
| `README.md` | inteiro | Reescrito; antes era um placeholder de 3 linhas, achado #26. Seções: o que é e para quem; contagens reais do conteúdo; como usar (progresso, plano, exportar/importar, backup); vindo do HTML v1; stack; rodar localmente com tabela de scripts; estrutura de pastas; contribuir com conteúdo (arquivos de `src/content/`, ADR 0007, ids estáveis, mapa legado); links para RUNBOOK, ADRs e pipeline; licença ainda não definida. Formatado com `biome format`, porque o Biome 2.6 também formata Markdown (ver §4) |
| `docs/adr/0008-migracao-v1-v2.md` | novo | Migração v1→v2: v1 somente leitura, função pura, precedência, princípio F, resumo de D1–D20, importar substitui e não mescla, risco de origem, rollback |
| `docs/adr/0009-recuperacao-do-armazenamento.md` | novo | Decisões da rodada 2: o store é a única fonte de edição pendente; `adopt()` cancela a gravação pendente; o slot `_corrupt` nunca é sobrescrito; sem cópia, a gravação fica suspensa até liberar; avisos de carga em qualquer tela. Ressalvas N1/N2 do 05 |
| `docs/adr/0001-export-estatico-relativo.md` | `## Atualizações` (acréscimo) | Reescrita do RSC/Turbopack; `error.tsx`/`global-error.tsx`; clipboard × Permissions Policy; fallback de fontes no sandbox sem CORS (decisão no RUNBOOK §3.4); Vercel no RUNBOOK §3.5 |
| `docs/adr/0002-typescript-5-9-e-biome.md` | `## Atualizações` | `"preset": "recommended"`; `docs/` e `referencias/` fora do lint |
| `docs/adr/0003-tailwind-4-e-tokens.md` | `## Atualizações` | Código inline com `max(0.92em, 0.8125rem)`; e2e de fonte computada |
| `docs/adr/0004-ids-estaveis-e-estado-v2.md` | `## Atualizações` | Padrão blueprint + `defineTopic`/`defineProject`; entregáveis desconhecidos vão para `orphaned`; ponteiro para o ADR 0008 |
| `docs/adr/0005-validacao-de-importacao-manual.md` | `## Atualizações` | Parse sem reviver + sanitização (caminho exato); ponteiro para o ADR 0009 |
| `docs/adr/0006-rota-unica-e-hash.md` | `## Atualizações` | `#pergunta-<id>`; hash normalizado em minúsculas; fechamento do drawer por `history.back`/`location.replace`; skip-link como botão |
| `docs/adr/0007-politica-de-conteudo-e-links.md` | `## Atualizações` | Allowlist com 151 domínios; `links:check` manual |
| `<vault>/01 - Projetos/Roadmap TI 2026.md` | nova nota (vault) | Projeto pessoal, `situacao: rascunho`, `atualizado: 2026-12-18`. Inclui: resumo, caminho do repo, stack, decisões com os caminhos dos ADRs, status, pendências humanas (commits/gitflow, publicação, deploy Vercel, licença), próximos passos, links para `[[Livro de Ocorrencias - Engenharia]]`, `[[00 - Orquestrador - Modos de Engenharia e Aplicacoes]]` e `[[MOC - Projetos Dev]]`, e `## Histórico` |
| `docs/pipeline/08-fechamento.md` | novo | Este arquivo |

Os ADRs existentes não foram reescritos: só ganharam a seção `## Atualizações` no fim.

## 2. Permanente × transitório

**Permanente (foi para README, ADR ou nota):**
- Regras da migração v1→v2 (ADR 0008).
- Regras de gravação e recuperação (ADR 0009).
- Desvios do executor que viraram contrato (04 §4: blueprint + corpo, `#pergunta-`, allowlist ampliada, preset do Biome, skip-link, clipboard).
- Política de ids e mapa legado para quem contribui.
- Scripts e portas (3210 dev; 3211 preview/e2e, que não podem rodar juntos).
- Os dois destinos de hospedagem, linkados ao RUNBOOK.
- Contagens do conteúdo, rotuladas pela revisão `2026-12`, porque mudam junto com o conteúdo.

**Transitório (ficou só nos relatórios 04/05 e neste arquivo, fora do README e dos ADRs):**
- Número de testes por rodada (160 → 176 unitários; 17 → 19 e2e).
- Saídas de `verify:export` (145 → 158).
- Resultados do `links:check` de cada dia.
- Tabela de achados da auditoria.
- Screenshots em `docs/pipeline/auditoria-capturas/`.
- Arquivos temporários em `/tmp`.

A nota do vault diz só que o check está verde e aponta para 04/05.

**Aberto e registrado como pendência** (nota do vault e ADR 0009, sem virar regra):
- ⚪ N1 e N2 do 05.
- Testes em Firefox e WebKit.
- 🔍 Primeiro deploy na Vercel (auditoria #27).
- Licença.

## 3. Checagens feitas antes de escrever

| Checagem | Como | Resultado |
|---|---|---|
| Contagens do README vêm do código | Script em `/tmp` (fora do repo) com `jiti` importando `CONTENT` de `src/content/index.ts` | 11 fases, 8 trilhas, 77 tópicos (6/8/7/6/8/7/7/6/9/7/6), 699 subtópicos, 120 `legacyRef`, 1.484 h (904 h essenciais), 226 autoavaliações, 12 projetos com 45 entregáveis, 60 perguntas em 11 categorias, 198 termos, 8 cargos, 21 itens de checklist, 331 links (270 URLs únicas, 124 domínios). `ALLOWED_DOMAINS` = 151. **Divergência:** o 04 dizia 271 URLs únicas; hoje são 270, depois da troca do link da Anatel na rodada 1. O README usa 270 |
| Arquivos, scripts e símbolos citados existem | Extração de todos os caminhos entre crases e links dos arquivos escritos, testados com `-e` | Todos existem. Menções intencionais a itens que **não** devem existir: `vercel.json` ("não criar"), `AGENTS.md` ("apagar se o `next dev` criar") e `index.html` (arquivo de `out/`). Scripts conferidos em `package.json`; textos de UI (Baixar/Copiar JSON, Trazer progresso da versão anterior, Já copiei, liberar gravação, Restaurar backup, Zerar progresso, status "Em andamento") conferidos em `AboutView.tsx`, `DataPanel.tsx` e `Chips.tsx`; rota `#pergunta-` em `hashRoute.ts`; `holdWrites`/`preserveCorrupt`/`v2-corrompida-sem-copia` em `persistence.ts`; `CONTENT_PARTIAL` em `content.test.ts`; porta e base do preview em `serve-out.mjs`/`package.json` |
| Mapa legado coerente | `node docs/pipeline/migracao/verify-legacy-map.mjs` | `OK: 23/23 tópicos, 120/120 subtópicos, 7/7 ATS; fixtures coerentes.` |
| Lint continua verde com o README novo | `biome check .` | Primeiro acusou a formatação do `README.md`. Depois de `biome format --write README.md`: `Checked 115 files … No fixes applied.` |
| Zero segredos e dados pessoais | `grep -Ei` por api key, token, secret, password, senha, e-mail, `/home/`, `sk-` em `README.md` e `docs/adr/*` | Só a palavra "tokens", no sentido de design tokens. Nenhum e-mail, caminho pessoal ou credencial. A nota do vault cita o caminho local do repo, como as outras notas de projeto |
| Links do vault resolvem | Busca dos alvos no vault e das 3 chaves citadas no Livro | `Livro de Ocorrencias - Engenharia`, `00 - Orquestrador - Modos de Engenharia e Aplicacoes` e `MOC - Projetos Dev` existem. As chaves `next-export-subcaminho-next-absoluto`, `iframe-sandbox-opaco-fontes-cors` e `debounce-local-perde-edicao-no-unload` estão no Livro |
| Responsabilidade única | README → RUNBOOK para publicação, rollback e problemas. ADR 0008 → 03 §3 para detalhes normativos. Nota → README/RUNBOOK/ADRs | Nenhum procedimento operacional duplicado no README |

`npm run check` completo não foi rodado nesta etapa. A última execução verde está no 04 (rodada 2) e na revalidação do 05. Evitei build e e2e enquanto o Agente 6 usava as portas 3210–3211 em paralelo. Esta etapa não mudou código: só Markdown, e o lint foi rodado.

## 4. Observações para outros donos (não alterei)

- **Biome 2.6 formata Markdown.** Qualquer `.md` na raiz (fora de `docs/` e `referencias/`) entra no `npm run lint` e quebra o `check` se não estiver formatado. Sugestão: o RUNBOOK §7 ganhar a linha "lint falha em README.md → `npm run format`", e o Livro de Ocorrências ganhar a entrada correspondente (Agentes 6 e 7).
- **Comentário desatualizado no código:** o cabeçalho de `src/infrastructure/migration/legacyMap.ts` cita um `legacyMap.test.ts` que não existe. A conferência `.ts` × JSON é feita por `src/infrastructure/migration/migrateV1.test.ts` (`describe("legacyMap.ts × legacy-map.json")`), e conteúdo × JSON por `src/content/content.test.ts`. Corrigir na próxima mudança de código.
- **Ambiente:** `ls` (alias de `eza`) trava sem TTY, como o 04 §5.9 já registra. Usei `/bin/ls`.
