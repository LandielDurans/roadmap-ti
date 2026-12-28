---
situacao: rascunho
---

# ADR 0015 — Exercício de planilha é corrigido por uma peça em Python, sem motor novo

- Status: rascunho até a validação humana · Data: 2026-12-28

## Contexto
As primeiras aulas de Análise de dados ensinam fórmula, busca e tabela dinâmica a quem nunca programou. O site só tem motores de Python, SQL, terminal, Java e web. Pedir Python a quem está aprendendo planilha ensinaria outra coisa.

## Decisão
- **Uma peça de conteúdo em Python puro** lê a fórmula em português (`=SOMASE(...)`, ponto e vírgula, vírgula decimal, `$`, outra aba e arraste) e roda no motor de Python que já existe.
- **A pessoa escreve só fórmula, campo de dinâmica ou escolha de importação.** O Python fica no preparo do exercício.
- **Dono único:** um arquivo só, junto das aulas da área e na carga tardia dela. As aulas importam; nenhuma copia.
- **A peça aceita o nome da função em português e em inglês**, porque o Google Planilhas mistura os dois.

## Alternativas
- **Biblioteca de planilha em JavaScript:** mais funções, mas mais um pacote, uma licença a cuidar e um motor a manter.
- **Tabela na tela, no motor web:** só daria para provar no navegador.

## Consequências
- A peça cobre as funções que as aulas usam, e não o Excel inteiro. Função nova entra na peça com prova.
- Foi comparada com o LibreOffice 26.8: 139 fórmulas e 9 arrastadas, com 5 diferenças esperadas entre Excel e Calc. Excel e Google Planilhas foram conferidos só na documentação.
