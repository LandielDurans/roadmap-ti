# ADR 0005 — Validação de importação escrita à mão

- Status: aceito · Data: 2026-12-18

## Decisão
O validador fica em `src/infrastructure/transfer/` e é escrito à mão, sem Zod:
- tolerante: campo inválido vira aviso e recebe o padrão; só estrutura raiz inválida é erro;
- reviver que descarta `__proto__`, `constructor` e `prototype`;
- limite de 16 MB (era 1 MB até a 2.0.0; com cinco roadmaps e anotações longas o próprio export passava disso, e a carga usa o mesmo limite); notas truncadas em 20.000 caracteres;
- detecção de formato (envelope v2, v2 bruto, v1 → `migrateV1`).

Retorno: `ImportResult` com `ImportIssue { path, code, severity, message(pt-BR) }`. O mesmo validador vale para o estado lido do storage.

## Alternativas
Zod 4 (ou `zod/mini`): schema declarativo, mas o parsing tolerante da v1 e a proteção de protótipo exigiriam código manual de qualquer forma, e a lib aumenta o bundle.

## Consequências
Mais código próprio, compensado por testes de fixtures (válidas, parciais e maliciosas).

## Atualizações
- 2026-12-18 (fechamento, agente 8):
  - Na implementação, o parse seguro (`safeJson.ts`) faz `JSON.parse` sem reviver e depois sanitiza, descartando as chaves proibidas e limitando a profundidade a 32. Isso dá o caminho exato no aviso, como recomenda 03 §3.4.
  - O comportamento do validador quando o estado lido do storage está corrompido segue o [ADR 0009](0009-recuperacao-do-armazenamento.md).
