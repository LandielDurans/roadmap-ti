# ADR 0004 — Ids estáveis e estado v2

- Status: aceito · Data: 2026-12-18

## Contexto
A v1 guarda o progresso de subtópicos **por posição** (`subtopics: boolean[]`) em `roadmap_ti_2026_state_v1`. Reordenar ou editar o conteúdo atribui progresso ao item errado.

## Decisão
- Todo item com estado tem id slug estável: tópico (`c-para-embarcados`), subtópico (`<topicId>--<slug>`, que não muda se o subtópico for movido), projeto, entregável, pergunta, termo e item de checklist (`ats1..ats7` preservados).
- Nova chave `roadmap_ti_2026_state_v2` com `version: 2`; progresso por **conjunto de ids**; ids desconhecidos vão para `orphaned` (nunca descartados em silêncio).
- A chave v1 é **somente leitura** (nunca apagada nem sobrescrita). Há slot de backup antes de importar ou resetar.
- Os 23 tópicos v1 têm sucessor primário 1:1. Os 120 subtópicos v1 têm um subtópico v2 cada (`legacyRef`). Única realocação: `t17` dividido em 4 tópicos.

## Consequências
A migração é determinística e testável (tabela do Agente 3). O conteúdo pode evoluir sem quebrar progresso.

## Atualizações
- 2026-12-18 (fechamento, agente 8):
  - **Padrão blueprint + corpo (04 §4.2).** Os metadados de cada item (id, fase, horas, pré-requisitos, `legacyId`) ficam em `src/content/blueprint.ts` e `src/content/projectBlueprint.ts`. O texto fica nos arquivos de fase e em `projects.ts`, unidos por `defineTopic`/`defineProject`, que lançam erro para id fora do blueprint.
  - Entregáveis de projeto com id desconhecido também vão para `orphaned`, em `projeto:<id>:entregaveis` (05 #6).
  - As regras da migração estão consolidadas no [ADR 0008](0008-migracao-v1-v2.md).
