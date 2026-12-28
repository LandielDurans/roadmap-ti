---
situacao: rascunho
---

# ADR 0017 — Análise de dados repete o mínimo de SQL, por tradução

- Status: rascunho até a validação humana · Data: 2026-12-28

## Contexto
Banco de dados ensina a linguagem SQL. Análise precisa dela a partir da fase 2, e quem chega ali só conhece planilha. Mandar a pessoa a outra área no meio da trilha quebraria o caminho.

## Decisão
- **Análise ensina o mínimo pela tradução da tabela dinâmica** que a pessoa já montou: contar, agrupar, filtrar, dividir e dizer quem ficou de fora. Só leitura.
- **Ela não define comando que Banco já define.** Mostra a tradução, usa e leva por ponte a `bd-perguntar-a-uma-tabela`, `bd-juntar-tabelas` e `bd-resumir-em-grupos`.
- Gravar, índice, plano, trava e modelo do sistema continuam só em Banco.

## Alternativas
- **Pré-requisito em outra área:** o [ADR 0014](0014-area-em-vaga-reservada.md) usa ponte, e não pré-requisito, entre áreas.
- **Análise sem SQL:** a área terminaria sem a ferramenta com que a pergunta chega ao banco.

## Consequências
- Há assunto parecido em duas áreas, com ângulos diferentes. O teste de texto repetido entre áreas segura a cópia, e a auditoria confere a repetição de sentido.
