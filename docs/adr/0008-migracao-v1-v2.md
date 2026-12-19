# ADR 0008 — Migração do progresso v1 → v2

- Status: aceito · Data: 2026-12-18 · Autor: dev-concluido (pipeline, agente 8), consolidando 03 §3 e a execução do 04
- Complementa o [ADR 0004](0004-ids-estaveis-e-estado-v2.md) (ids estáveis e estado v2) e o [ADR 0005](0005-validacao-de-importacao-manual.md) (validação tolerante)

## Contexto
Os amigos que usam o HTML v1 têm progresso em `roadmap_ti_2026_state_v1`, guardado por posição. A v2 guarda por id. Esse progresso não pode se perder, e a v1 precisa continuar funcionando como rollback. O contrato detalhado está em `docs/pipeline/03-mudanca-migracao.md` §3–§4, com a tabela e as fixtures em `docs/pipeline/migracao/`.

## Decisão
- **A v1 é somente leitura, para sempre.** A única porta de escrita no storage é `writeKey` (`src/infrastructure/storage/persistence.ts`), que lança erro se a chave for a v1. Nenhum código chama `removeItem`/`clear` na v1.
- **A função de migração é pura:** `migrateV1(raw, content, now, opts?) → { state, report }` (`src/infrastructure/migration/migrateV1.ts`). Ela é determinística e não muta a entrada. A mesma função faz a migração automática, a importação de arquivo v1 e o dry-run da prévia.
- **Precedência:**
  - V2 válida sempre vence.
  - Sem V2 e com V1 presente, migra e grava a V2 uma única vez.
  - Reimportar a v1 depois disso só por ação explícita em Sobre, com prévia, confirmação e backup.
- **Princípio de desempate F:** o estado v2 reproduz o que a v1 **mostrava** ao usuário, incluindo marcação por truthiness e status desconhecido contado como "a fazer".
- **Nada é descartado em silêncio.** Todo valor que não vira progresso vai para `orphaned` (prefixo `v1:`) ou gera um aviso. Notas nunca entram em relatório, log ou mensagem.
- **Resumo das regras D1–D20** (fonte normativa: 03 §3.2):
  - `t17` é dividido em 4 destinos. Status e notas vão só para `debug-profissional`. Os destinos com subtópico marcado entram como `doing`.
  - O status da v1 é mantido literalmente.
  - A v1 não tem datas. Nenhuma data é inventada: não há `startedAt`/`completedAt`.
  - Arrays longos: os índices marcados além do fim vão para `orphaned`. Arrays curtos são completados.
  - `pace` vira `plan.hoursPerWeek` (faixa 2–60, padrão 20 para origem v1).
  - Tipos errados geram aviso. Notas acima de 20.000 caracteres são truncadas, com aviso.
  - Uma entrada igual ao padrão não cria registro.
  - Chaves extras geram aviso. `__proto__`/`constructor`/`prototype` são descartadas em qualquer nível.
  - V1 ilegível: hidrata o padrão sem gravar a V2 e mostra um aviso.
  - O reset da v2 faz backup e grava o padrão sem remover a V2, para não re-migrar.
  - Os subtópicos fora do `t17` ficam no sucessor primário.
- **Importar sempre substitui, nunca mescla**, com prévia, confirmação e backup.
- **Origem:** o `localStorage` é por origem. Fora da origem da v1 não há migração automática. O caminho manual (exportar na v1 → importar ou colar na v2) fica na tela Sobre e no README.

## Alternativas
- Mesclar v1 com v2 na importação: descartado. Sem datas por item, o conflito não tem resolução segura.
- Apagar a v1 depois de migrar: descartado. Perde o rollback em 1 passo (abrir o HTML v1).

## Consequências
- Rollback: abrir o HTML v1, ou, em suporte, remover só a chave v2 no console e recarregar. A tabela completa está em 03 §3.8.
- Os ids e `legacyRef` do mapa legado ficam congelados. `src/content/content.test.ts` e `node docs/pipeline/migracao/verify-legacy-map.mjs` acusam divergência.
- 🔍 Não foi verificado se publicar o `out/` na mesma página hospedada da v1 preserva a origem. Não prometer migração automática.
