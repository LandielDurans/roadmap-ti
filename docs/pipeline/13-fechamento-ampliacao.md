# 13 · Fechamento da ampliação: cinco roadmaps (Agente 8, dev-concluido)

Data: 2026-12-25 · Situação: rascunho · Branch `feature/multi-roadmaps`, integrada em `develop` e `main` no mesmo dia. Só o humano promove para validada.

**Status: 🟢.** Verificação final completa em 25/12/2026 (seção 4). Falta a validação humana.

## 1. O que foi entregue
Lista em [CHANGELOG](../../CHANGELOG.md), seção `[Não lançado]`. Contagens por roadmap no [README](../../README.md#o-que-tem-dentro). Decisões no [ADR 0010](../adr/0010-multiplas-areas.md).

## 2. Documentos atualizados

| Arquivo | O que mudou |
|---|---|
| `README.md` | Passa de um para cinco roadmaps: apresentação, tabela de contagens por área, telas, cursos, plano por área, prévia de perda na importação, rotas, pastas e guia para contribuir com conteúdo |
| `CHANGELOG.md` | Seção `[Não lançado]`, sem versão nem data |
| `docs/adr/0010-multiplas-areas.md` | Camadas de IA, lista corrigida do que mexer para criar uma área, e tempo de carga medido com a melhoria sugerida |
| `docs/pipeline/13-fechamento-ampliacao.md` | Este arquivo |

O `docs/RUNBOOK.md` foi atualizado por outro agente (dev-runbook).

**Permanente** (README e ADR): como criar uma área, ids com prefixo, cursos fora da política de links dos tópicos, custo do pacote único.
**Transitório** (só aqui e nos relatórios): achados, situação das correções, resultado dos checks e limitações desta rodada.

## 3. Auditoria independente
Onze relatórios em [`auditoria/`](auditoria/), com **242 achados: 17 🔴, 157 🟡 e 68 ⚪**.

| Relatório | 🔴 | 🟡 | ⚪ | Total |
|---|---:|---:|---:|---:|
| `estado.md` | 1 | 7 | 4 | 12 |
| `backend.md` | 1 | 14 | 13 | 28 |
| `ciber.md` | 0 | 11 | 10 | 21 |
| `cursos.md` | 1 | 18 | 1 | 20 |
| `frontend-fases-0-a-2.md` | 1 | 20 | 4 | 25 |
| `frontend-fases-3-a-5.md` | 3 | 17 | 5 | 25 |
| `frontend-fases-6-a-9.md` | 3 | 16 | 6 | 25 |
| `ia.md` | 0 | 18 | 12 | 30 |
| `ia-ampliacao.md` | 3 | 13 | 5 | 21 |
| `ia-modelos-do-zero.md` | 2 | 7 | 6 | 15 |
| `ia-skills.md` | 2 | 16 | 2 | 20 |

**Como contei:** cada linha numerada das tabelas de achados vale um, com a severidade da própria linha (em `backend.md`, a do título da seção). Não juntei achados parecidos de relatórios diferentes. Ficaram de fora as três suspeitas sem número de `estado.md` e o defeito descrito no adendo de `ia-skills.md`.

**Situação das correções:**
- **17 🔴:** achei no código o texto ou a função que corrige cada um. Foi busca e leitura: não refiz os testes dos auditores.
- **🟡 e ⚪:** não conferi um a um.
- Não há relatório de segunda rodada: nenhum auditor releu o conteúdo depois das correções.

## 4. Verificação final

| Check | Comando | Resultado |
|---|---|---|
| Ambiente sem variáveis de teste parcial | `node scripts/check-env.mjs` | 🟢 sem variáveis de teste parcial |
| Lint | `npm run lint` | 🟢 266 arquivos, nada a corrigir |
| Tipos | `npm run typecheck` | 🟢 sem erros |
| Testes unitários e de integração | `npm test` | 🟢 356 testes em 20 arquivos |
| Build | `npm run build` | 🟢 `out/` com 4,9 MB |
| Export em subcaminho | `npm run verify:export` | 🟢 158 de 158 |
| Pacote do Claude | `npm run package:claude` e `npm run verify:claude` | 🟢 24 arquivos, 4656,2 KiB; 140 de 140 |
| E2e | `npm run test:e2e` | 🟢 47 de 47 (Chromium) |
| Cadeia completa | `npm run check` | 🟢 código 0, em 1min34s |
| Links, com rede | `npm run links:check` | 🟡 1384 URLs: 1365 OK, 10 com bloqueio de robô e 9 instáveis (Espressif, GNU e MISRA), todas no conteúdo antigo de Hardware |
| Mapa legado da v1 | `node docs/pipeline/migracao/verify-legacy-map.mjs` | 🟢 23/23 tópicos, 120/120 subtópicos, 7/7 itens |
| Capturas das cinco áreas em 360, 768 e 1440 px | manual (aceite do documento 11) | 🟡 revisão por amostra: Front-end, IA e a tela de escolha em 1440 px e parte em 360 px; Back-end, Cibersegurança e plano em 1280 px, sobre o site exportado e sem erro de console |

As contagens vêm de um script que lê o `CONTENT`. A verificação foi rodada pelo orquestrador.

## 5. Limitações declaradas

**Lido na documentação ou no código, não executado**
- Agentes: LangGraph, CrewAI, smolagents e LlamaIndex.
- Modelos: Triton, vLLM, llama.cpp, TRL, Transformers, PEFT e datatrove. Nada foi medido em GPU. O pré-treino de cerca de uma hora, a série de leis de escala e o pós-treinamento não rodaram por inteiro.
- App do Claude, API, Cypher e GraphRAG, na auditoria da área de IA. As páginas foram lidas em inglês; a versão em português pode estar defasada.
- Desafios, projetos e prompts de Back-end e de Cibersegurança.

**Não medido**
- Prompts de direção de arte do Front-end: que melhorem a tela é inferência.
- Roteiro de teste de skills: rodou de verdade com um caso e uma rodada por braço. Prova que funciona, não quanto economiza.
- Horas de estudo: estimativa didática, ninguém cronometrou.
- Tempo de carga: simulação, não aparelho real (números no ADR 0010).

**Cobertura dos testes**
- Só Chromium. Faltam Firefox, Safari e leitor de tela real.
- A aba antiga aberta junto com a nova foi simulada em jsdom, com o código da 2.0.0.

**Fontes não conferidas**
- Cursos: dos 94 itens auditados, 5 só em parte, e nada atrás de login ou pagamento foi visto. Dois entraram depois da auditoria e não passaram por ela: `ia-curso-fluencia-bradesco` e `fe-curso-react-documentacao-oficial`.
- Leis: na área de IA, LGPD, Lei 9.610 e AI Act não foram comparados com o texto oficial. Em Cibersegurança, a página da Resolução CD/ANPD nº 15/2024 deu erro 404.
- Cada relatório lista o resto na seção "Não conferido".

## 6. Pendências

**Resolvidas depois da primeira versão deste arquivo (orquestrador)**
- Descrições de `layout.tsx`, `meta.ts`, `package.json` e `Dockerfile` citam os cinco roadmaps.
- Ids salvos congelados em `src/content/saved-ids.json`, com teste e `npm run ids:freeze` (suspeita de `estado.md`).
- Plano semanal: a verificação final achou que priorizar uma trilha não adiantava os pré-requisitos dela. Em RAG, a posição média ia de 42,2 para 42; agora vai para 13. Teste novo nas cinco áreas falha com o código antigo.

**Em aberto**
- `AGENTS.md` está na raiz, criado pelo `next dev`. O RUNBOOK §3.1 manda apagar antes do commit.

**Para o humano**
- Validar os rascunhos e decidir versão e data do lançamento.
- Decidir se o conteúdo será dividido por roadmap (ADR 0010).
