---
situacao: rascunho
---

# ADR 0016 — pandas não roda no site, e o texto diz isso

- Status: rascunho até a validação humana · Data: 2026-12-28

## Contexto
A fase 7 de Análise de dados ensina pandas. O motor de Python do site traz a biblioteca padrão; pandas, numpy e matplotlib respondem `nao-suportado`.

## Decisão
- **O site não carrega pandas.** O exercício faz a mesma operação em Python puro, e a leitura mostra código e saída reais do pandas, executados antes na versão citada.
- **O texto explica por que são duas coisas** e manda praticar no Jupyter ou no Colab.
- **Nenhuma imitação de pandas**, nem no preparo do exercício.

## Alternativas
- **Carregar pandas no navegador:** download de dezenas de megabytes por aluno (ordem de grandeza, não medida) e mudança no motor que todas as áreas usam.
- **Imitar a parte usada nas aulas:** ensinaria um pandas que não existe.

## Consequências
- Exercício de pandas não é corrigido no site. A prova fica no desafio, feito na máquina de quem estuda.
- Se o motor passar a trazer pandas, a fase 7 ganha exercício direto, com o custo de tamanho decidido de novo.
