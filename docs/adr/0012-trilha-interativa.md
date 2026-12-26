---
situacao: rascunho
---

# ADR 0012 — Trilha interativa: etapas na horizontal, um fio por trilha

- Status: rascunho até a validação humana · Data: 2026-12-26

## Contexto
A aba Trilhas (`#<área>-trilhas`) mostrava uma lista de trilhas que abriam e fechavam. Não dava para ver como uma trilha atravessa as fases nem o que um tópico exige antes. O pedido é uma visualização interativa, com desenho próprio: sem o layout, as cores, os ícones ou a árvore de outros sites de roadmap, sem caixa de borda grossa, sem seta tracejada e sem coluna central.

## Decisão
- **Etapa é coluna, trilha é fio.** Cada fase ocupa uma coluna e a rolagem é lateral. Cada `Track` é uma linha contínua, na cor dela, que passa pela marca dos tópicos e, onde não tem tópico, corre entre os cartões. Nenhum fio passa por cima de um cartão.
- **Pré-requisito só aparece quando é pedido.** Escolher um tópico acende todos os que vêm antes, em cadeia, e os que ele libera. O resto apaga. Uma ligação que outra já explica não é desenhada, menos as do próprio tópico. Ao atravessar uma etapa, a ligação passa pelo vão entre dois cartões, como os fios: nenhuma risca um título. Desenhada por trás dos cartões, ela virava pedaços soltos, com cara de tracejado.
- **O painel é ação, não só leitura:** estado do tópico, o que vem antes e o que ele libera (clicáveis) e a entrada da aula. Fica ao lado em telas largas e, no celular, sobe de baixo até 62% da altura, com o cartão escolhido à vista acima dele. É a variante `sheet` do `Dialog`.
- **Nenhum dado novo salvo.** `src/application/trail/` deriva tudo de `CONTENT` e do `TopicStatus`. "Pronto para estudar" é conta: a fazer, com tudo o que vem antes concluído, em cadeia. É a mesma conta do "faltam N antes", então a tela nunca diz as duas coisas do mesmo tópico.
- **Geometria pura** em `src/components/trail/geometry.ts`: recebe a altura medida dos cartões, com a fração de pixel, e devolve vãos e curvas. Os cartões seguem o fluxo da página, então texto maior ou fonte diferente não tira o fio do centro das marcas.
- **Nada escrito por área.** Cores e cantos vêm dos tokens do tema. Área nova ganha a trilha sem código.

## Alternativas
- Uma faixa horizontal por trilha: com 8 a 12 trilhas e poucos tópicos por célula, a tela fica alta e quase vazia.
- Biblioteca de grafos: pesa no pacote, desenha em `canvas` ou posiciona por conta própria, e perde a lista que o leitor de tela lê.

## Consequências
- A tela mostra de três a quatro etapas em 1440 px e uma em 360 px. Quem quer a área inteira de uma vez usa o mapa.
- Em áreas onde cada trilha vive numa fase só, quase não há fio atravessando a tela. É o conteúdo, não um defeito.
- Tópico do fim da área pode ter dezenas de anteriores: o caminho acende inteiro, e o painel lista só os diretos.
- Os testes cobram, nas seis áreas e em três larguras, que cartões não se cubram, que o fio passe por todos os tópicos dele e que nenhum fio nem ligação cruze um cartão. No navegador, em 360 e 1440 px, que o fio passe a no máximo 1 px do centro de cada marca.

## Limites aceitos
- **Seis tópicos aparecem acima do próprio pré-requisito, na mesma etapa** (três em Hardware, três em Linux). Na etapa, os tópicos ficam juntos por trilha, para o fio ser uma linha só. Trocar a ordem das trilhas resolveria dois dos seis; os outros dependem de duas trilhas que se alternam, e para isso o fio teria de sair e voltar na mesma coluna, por cima da marca da outra. A ligação acesa e o painel mostram a ordem certa.
- **Com o painel aberto, o primeiro clique fora só o fecha.** O véu leve mostra que a trilha está em espera. Abrir direto o cartão sob o clique exigiria adivinhar o que está embaixo de uma área que o navegador trata como inerte.
- **Em tela com menos de 480 px de altura, o painel rola inteiro e cobre a trilha.** Não há altura para os dois.
