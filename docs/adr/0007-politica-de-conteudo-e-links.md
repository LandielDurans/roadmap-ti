# ADR 0007 — Política de conteúdo e links

- Status: aceito · Data: 2026-12-18

## Decisão
- Links só `https` e só de domínios em `src/content/linkPolicy.ts`: documentação oficial, fabricantes, organismos de norma e governo, instituições educacionais abertas. Ampliar a lista exige justificativa de uma linha no arquivo.
- Proibido: preços, estatísticas sem fonte, promessas de salário ou emprego, depoimentos, rótulos datados ("Edição 2026") e versões de software fixas no texto. Exceção: nas aulas, a versão aparece quando explica um comportamento que mudou ou identifica onde uma medida foi feita.
- Código inline com `backticks`, renderizado sem `innerHTML`.
- Testes de conteúdo impõem a allowlist, os padrões proibidos e as contagens mínimas. `npm run links:check` (com rede, manual) confere se as URLs respondem.

## Consequências
Conteúdo verificável e estável. Itens 🔍 do relatório 01 são conferidos na fonte oficial durante a escrita.

## Atualizações
- 2026-12-18 (fechamento, agente 8):
  - A allowlist em `src/content/linkPolicy.ts` foi para 151 domínios (cerca de 70 além da lista inicial), todos de fabricante, norma, projeto oficial ou universidade, com a justificativa no arquivo (04 §4.4).
  - O `npm run links:check` continua manual e fora do `check`, porque alguns sites oficiais respondem 403 a robôs.
