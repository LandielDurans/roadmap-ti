---
situacao: rascunho
---

# ADR 0012 — Trilha interativa: etapas na horizontal, um fio por trilha

- Status: rascunho até a validação humana · Data: 2026-12-26

## Contexto
A aba Trilhas (`#<área>-trilhas`) mostrava uma lista de trilhas que abriam e fechavam. Não dava para ver como uma trilha atravessa as fases nem o que um tópico exige antes. O pedido é uma visualização interativa, com desenho próprio: sem o layout, as cores, os ícones ou a árvore de outros sites de roadmap, sem caixa de borda grossa, sem seta tracejada e sem coluna central.

## Decisão
- **Etapa é coluna, trilha é fio.** Cada fase ocupa uma coluna e a rolagem é lateral. Cada `Track` é uma linha contínua, na cor dela, que passa pela marca dos tópicos e, onde não tem tópico, corre entre os cartões. Nenhum fio passa por cima de um cartão.
- **Pré-requisito só aparece quando é pedido.** Escolher um tópico acende todos os que vêm antes, em cadeia, e os que ele libera. O resto apaga. Uma ligação que outra já explica não é desenhada, menos as do próprio tópico.
- **O painel é ação, não só leitura:** estado do tópico, o que vem antes e o que ele libera (clicáveis) e a entrada da aula. Fica ao lado em telas largas e sobe de baixo no celular. É a variante `sheet` do `Dialog`.
- **Nenhum dado novo salvo.** `src/application/trail/` deriva tudo de `CONTENT` e do `TopicStatus`. "Pronto para estudar" é conta: a fazer, com os pré-requisitos concluídos.
- **Geometria pura** em `src/components/trail/geometry.ts`: recebe a altura medida dos cartões e devolve vãos e curvas. Os cartões seguem o fluxo da página, então texto maior ou fonte diferente não desalinha nada.
- **Nada escrito por área.** Cores e cantos vêm dos tokens do tema. Área nova ganha a trilha sem código.

## Alternativas
- Uma faixa horizontal por trilha: com 8 a 12 trilhas e poucos tópicos por célula, a tela fica alta e quase vazia.
- Biblioteca de grafos: pesa no pacote, desenha em `canvas` ou posiciona por conta própria, e perde a lista que o leitor de tela lê.

## Consequências
- A tela mostra de três a quatro etapas em 1440 px e uma em 360 px. Quem quer a área inteira de uma vez usa o mapa.
- Em áreas onde cada trilha vive numa fase só, quase não há fio atravessando a tela. É o conteúdo, não um defeito.
- Tópico do fim da área pode ter dezenas de anteriores: o caminho acende inteiro, e o painel lista só os diretos.
- Os testes cobram, nas seis áreas e em três larguras, que cartões não se cubram, que o fio passe por todos os tópicos dele e que nenhum fio cruze um cartão.
