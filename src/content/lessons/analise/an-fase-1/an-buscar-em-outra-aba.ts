import type { Lesson } from "@/domain/lesson";
import { comDados, formulas } from "../planilha";

const SOCIOS = `"Sócios": tabela(["código", "nome", "casa"], ["S-01", "Ana", "Centro"], ["S-03", "Bento", "Ilha"], ["S-07", "Caio", "Barra"], ["S-09", "Dora", "Mirante"])`;

export const lesson: Lesson = {
  topicId: "an-buscar-em-outra-aba",
  opening:
    "Na lista de cobrança de março, quatro empréstimos saíram com multa zero. Dois eram máscaras de solda, que a rede empresta sem multa mesmo. Os outros dois eram de uma ferramenta comprada na véspera, que ninguém pôs no catálogo. Na tela, os quatro zeros são iguais. Quem cobra não tem como saber quais são de verdade. Onde a diferença se perdeu?",
  goal: "No fim você traz de outra aba a informação que falta, pelo código, classifica valores em faixas e mostra quem não foi achado em vez de escondê-lo.",
  chapters: [
    {
      id: "a-chave-que-liga-as-duas",
      title: "A chave que liga as duas",
      covers: ["an-buscar-em-outra-aba--chave"],
      blocks: [
        {
          k: "texto",
          text: "Um arquivo de planilha pode ter várias folhas, chamadas de abas. No dia do mutirão, a rede anota só o código de quem chegou. O nome e a casa de cada pessoa ficam noutra aba, `Sócios`, porque ninguém quer reescrever isso a cada mutirão:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "As duas abas",
          code: `Mutirão                     Sócios
  | A     | B     | C        | A      | B     | C
1 | ficha | sócio | casa   1 | código | nome  | casa
2 | 1     | S-03  |        2 | S-01   | Ana   | Centro
3 | 2     | S-07  |        3 | S-03   | Bento | Ilha
4 | 3     | S-01  |        4 | S-07   | Caio  | Barra
5 | 4     | S-20  |        5 | S-09   | Dora  | Mirante`,
        },
        {
          k: "texto",
          text: "O que liga uma aba à outra é a chave: a mesma informação, escrita do mesmo jeito, nos dois lugares. Aqui é o código. Nome seria uma chave ruim. Há duas pessoas chamadas Ana na mesma rede, e “Bento S.” numa aba e “Bento Souza” na outra são, para o programa, duas pessoas diferentes.",
        },
        {
          k: "texto",
          text: "Para apontar uma célula de outra aba, escreva o nome dela antes do endereço: `Sócios!A2` no Excel, no Google Planilhas e nesta página. No LibreOffice, `$Sócios.A2`, com ponto.",
        },
        {
          k: "texto",
          text: "Antes da primeira busca, confira a aba que vai ser consultada: cada código pode aparecer uma vez só. Se aparecer duas, a busca vai escolher uma sem avisar. A conta que descobre isso você já sabe fazer: contar quantas vezes o código da linha existe na coluna inteira.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "o-codigo-que-se-repete",
            title: "O código que se repete",
            level: "aquecimento",
            prompt:
              "A coluna A tem os códigos do cadastro, da linha 2 à 7. Em `D2` até `D7`, escreva quantas vezes o código daquela linha aparece na coluna. Onde der mais de 1, há repetição. O ponto de partida está quase certo, e erra na última linha.",
            setup: comDados(
              `ABAS = {"Sócios": tabela(["código", "nome", "casa", "vezes"], ["S-01", "Ana", "Centro"], ["S-07", "Caio", "Barra"], ["S-03", "Bento", "Ilha"], ["S-09", "Dora", "Mirante"], ["S-12", "Ana", "Serra"], ["S-07", "Caio", "Centro"])}`,
            ),
            starter: formulas("D2 até D7: =CONT.SE(A2:A7;A2)"),
            solution: formulas("D2 até D7: =CONT.SE($A$2:$A$7;A2)"),
            tests: [
              {
                name: "o S-07 aparece duas vezes, nas duas linhas dele",
                hint: "Leia a fórmula que ficou em `D7`. Ela ainda enxerga a linha 3?",
                expr: `ver("D2 D3 D4 D5 D6 D7")`,
                expect: "'D2 = 1; D3 = 2; D4 = 1; D5 = 1; D6 = 1; D7 = 2'",
              },
              {
                name: "quando outro código se repete, a conta acompanha",
                hint: "Aqui a linha 5 passa a ter o código S-01, igual ao da linha 2.",
                expr: `ver("D2 D3 D5 D7", {"A5": "S-01"})`,
                expect: "'D2 = 2; D3 = 2; D5 = 2; D7 = 2'",
              },
            ],
            hints: [
              "Ao arrastar, a lista em que se conta também andou. O que a prende no lugar?",
              "`=CONT.SE($A$2:$A$7;A2)`: a lista fica, e o código da linha anda.",
            ],
            explain:
              "Caio mudou de casa, e alguém criou uma linha nova em vez de corrigir a antiga. Já as duas Anas têm códigos diferentes e não são repetição. Se a chave fosse o nome, a conta acusaria as duas e deixaria você em dúvida.",
          },
        },
      ],
    },
    {
      id: "procx-com-quatro-partes",
      title: "PROCX, com as quatro partes",
      covers: ["an-buscar-em-outra-aba--procx"],
      blocks: [
        {
          k: "codigo",
          lang: "texto",
          title: "A casa de cada pessoa",
          code: `C2 até C5: =PROCX(B2;Sócios!$A$2:$A$5;Sócios!$C$2:$C$5;"não cadastrado")`,
          notes: [
            {
              from: 1,
              text: "Procure B2 na primeira faixa, devolva o que está na mesma linha da segunda e, se não achar, escreva o último texto.",
            },
          ],
          output: `  | A     | B     | C
1 | ficha | sócio | casa
2 | 1     | S-03  | Ilha
3 | 2     | S-07  | Barra
4 | 3     | S-01  | Centro
5 | 4     | S-20  | não cadastrado`,
        },
        {
          k: "texto",
          text: "São quatro partes: o que se procura, onde procurar, de onde trazer e o que dizer quando não houver. Sem a quarta parte, a ausência aparece como `#N/D`, que também serve, mas assusta quem recebe. A busca só aceita valor igual, sem você pedir. No Google Planilhas o nome é `XLOOKUP`, com as mesmas partes na mesma ordem. O Excel 2016 e o 2019 não têm essa função.",
        },
        {
          k: "texto",
          text: "As duas faixas precisam ter o mesmo tamanho e ficar presas. Veja o que sai quando os `$` faltam:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A mesma busca, com as faixas soltas",
          code: `C2 até C5: =PROCX(B2;Sócios!A2:A5;Sócios!C2:C5;"não cadastrado")`,
          output: `  | A     | B     | C
1 | ficha | sócio | casa
2 | 1     | S-03  | Ilha
3 | 2     | S-07  | Barra
4 | 3     | S-01  | não cadastrado
5 | 4     | S-20  | não cadastrado`,
        },
        {
          k: "texto",
          text: "Ana virou “não cadastrada”. Em `C4` a fórmula já procurava de `A4` em diante, e Ana está em `A2`. É um defeito traiçoeiro: as primeiras linhas saem certas, nenhuma célula fica vermelha, e o texto educado que você escreveu dá uma explicação falsa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-faixa-que-andou",
            title: "A faixa que andou",
            level: "pratica",
            prompt:
              "O catálogo tem quatro ferramentas, e a primeira linha abaixo diz em que linha está cada código. A fórmula foi escrita em `C2` sem prender nada e arrastada. Marque as células que não vão achar um código que existe.",
            lang: "texto",
            code: `Catálogo: T-4 na linha 2, T-1 na linha 3, T-9 na linha 4, T-2 na linha 5
C2, procura T-9: =PROCX(B2;Catálogo!A2:A5;Catálogo!B2:B5)
C3, procura T-1: =PROCX(B3;Catálogo!A3:A6;Catálogo!B3:B6)
C4, procura T-4: =PROCX(B4;Catálogo!A4:A7;Catálogo!B4:B7)
C5, procura T-2: =PROCX(B5;Catálogo!A5:A8;Catálogo!B5:B8)
C6, procura T-9: =PROCX(B6;Catálogo!A6:A9;Catálogo!B6:B9)`,
            lines: [4, 6],
            hints: [
              "Para cada célula, compare a linha em que o código está com a linha em que a faixa começa.",
              "Em `C6`, a faixa começa na linha 6. O T-9 está na 4.",
            ],
            explain:
              "Três das cinco células dão a resposta certa com a fórmula errada. Conferir só as primeiras linhas não basta: olhe a última célula da coluna, que é onde a faixa andou mais.",
          },
        },
        {
          k: "texto",
          text: "Faixa presa tem um limite próprio: ela não cresce. `Sócios!$A$2:$A$5` cobre quatro pessoas, e a quinta, cadastrada amanhã na linha 6, vai sair como ausente. Duas saídas: marcar até uma linha bem além do fim, como `$A$2:$A$500`, ou usar a coluna inteira, `Sócios!A:A` e `Sócios!C:C`. Na coluna inteira os `$` são dispensáveis, porque não há número de linha para andar para baixo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quem-a-faixa-nao-ve",
            title: "Quem a faixa não vê",
            level: "aquecimento",
            prompt:
              "O cadastro tem o cabeçalho na linha 1 e, logo abaixo, 71 sócios, um por linha. A busca, feita no ano passado, procura em `Sócios!$A$2:$A$60`. Quantos sócios ela nunca vai achar?",
            answer: 12,
            tolerance: 0,
            unit: "sócios",
            hints: [
              "Em que linha está o último sócio, se o primeiro está na linha 2?",
              "O último está na linha 72, e a faixa acaba na 60. Conte as linhas de 61 a 72.",
            ],
            explain:
              "Os 12 são os mais novos, justamente os que ainda vão dar trabalho para reconhecer de cabeça. A planilha funcionou bem durante um ano e passou a errar sem que ninguém mexesse nela. Quem subtrai 60 de 71 esquece que a primeira linha é o cabeçalho.",
          },
        },
      ],
    },
    {
      id: "as-duas-buscas-antigas",
      title: "As duas buscas antigas",
      covers: ["an-buscar-em-outra-aba--procv", "an-buscar-em-outra-aba--indice-corresp"],
      blocks: [
        {
          k: "texto",
          text: "Muita planilha que chega às suas mãos usa `PROCV`. Ela recebe um bloco inteiro, procura na primeira coluna dele e devolve a coluna cujo número você disser: `=PROCV(B2;Sócios!$A$2:$C$5;3;FALSO)` traz a terceira, a casa. São dois cuidados.",
        },
        {
          k: "texto",
          text: "O primeiro é o `FALSO` do fim, que pede valor igual. Sem ele, a busca é aproximada: supõe os códigos em ordem crescente e, na falta do procurado, fica com o anterior. No nosso mutirão, a ficha 4, de um código que não existe, sairia com a casa Mirante, a de Dora. Nenhum aviso.",
        },
        {
          k: "texto",
          text: "O segundo é o número da coluna. Alguém insere uma coluna de telefone entre o nome e a casa. O programa corrige sozinho os endereços das fórmulas, e o bloco passa a ir até a coluna D. O 3 continua 3:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Depois da coluna nova",
          code: `C2 até C5: =PROCV(B2;Sócios!$A$2:$D$5;3;FALSO)`,
          output: `  | A     | B     | C
1 | ficha | sócio | casa
2 | 1     | S-03  | ramal 14
3 | 2     | S-07  | ramal 18
4 | 3     | S-01  | ramal 11
5 | 4     | S-20  | #N/D`,
        },
        {
          k: "texto",
          text: "A outra busca antiga usa duas funções, e não tem esse problema. `CORRESP` diz em que posição da lista o código está, e `ÍNDICE` pega o que há naquela posição em outra lista. Feitas em colunas separadas, dá para ver o passo do meio:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Primeiro a posição, depois o conteúdo",
          code: `C2 até C5: =CORRESP(B2;Sócios!$A$2:$A$5;0)
D2 até D5: =ÍNDICE(Sócios!$C$2:$C$5;C2)`,
          notes: [{ from: 1, text: "O zero do fim pede valor igual, como o `FALSO` do `PROCV`." }],
          output: `  | A     | B     | C       | D
1 | ficha | sócio | posição | casa
2 | 1     | S-03  | 2       | Ilha
3 | 2     | S-07  | 3       | Barra
4 | 3     | S-01  | 1       | Centro
5 | 4     | S-20  | #N/D    | #N/D`,
        },
        {
          k: "texto",
          text: 'S-03 é o segundo da lista, e a segunda casa é Ilha. Quando entender o par, encaixe um no outro: `=ÍNDICE(Sócios!$C$2:$C$5;CORRESP(B2;Sócios!$A$2:$A$5;0))`. Ele funciona em planilha antiga e traz coluna que esteja à esquerda da chave, o que `PROCV` não faz. Para trocar o `#N/D` por um texto, nas duas buscas antigas, ponha `SEERRO` por fora: `=SEERRO(…;"não cadastrado")` devolve a conta ou, se ela der erro, o texto.',
        },
        {
          k: "pense",
          question:
            "Um cadastro antigo tem o nome na coluna A e o código na coluna C. Você tem o código e quer o nome. Qual das três buscas não serve, e o que alguém faria para forçá-la?",
          answer:
            "`PROCV`: ela procura sempre na primeira coluna do bloco e só devolve o que está dali para a direita. Quem insiste copia a coluna de código para o começo do cadastro, e a partir daí há duas cópias para manter iguais. `PROCX` e `ÍNDICE` com `CORRESP` recebem as duas listas em separado, e a ordem delas não importa.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "entrou-uma-coluna",
            title: "Entrou uma coluna no meio",
            level: "pratica",
            prompt:
              "No catálogo, A é o código, B é o nome e C é a multa. As quatro fórmulas abaixo trazem a multa, e os códigos do catálogo estão fora de ordem. Alguém vai inserir a coluna “marca” entre o nome e a multa. Marque as que continuam trazendo a multa certa depois disso.",
            options: [
              {
                text: '`=PROCX(B2;Catálogo!$A$2:$A$9;Catálogo!$C$2:$C$9;"sem ficha")`',
                correct: true,
                feedback:
                  "A faixa de resposta é um endereço, e o programa o corrige para a coluna D quando a multa muda de lugar.",
              },
              {
                text: "`=PROCV(B2;Catálogo!$A$2:$C$9;3;FALSO)`",
                correct: false,
                feedback:
                  "O bloco cresce, mas o 3 é um número solto, e o programa não sabe que ele queria dizer “multa”. A fórmula passa a trazer a marca.",
              },
              {
                text: "`=ÍNDICE(Catálogo!$C$2:$C$9;CORRESP(B2;Catálogo!$A$2:$A$9;0))`",
                correct: true,
                feedback:
                  "As duas listas são endereços, e os dois são corrigidos. Nada aqui depende de contar colunas.",
              },
              {
                text: "`=PROCV(B2;Catálogo!$A$2:$C$9;3)`",
                correct: false,
                feedback:
                  "Já estava errada antes: sem `FALSO` e com códigos fora de ordem, pode trazer a linha de outra ferramenta. E a coluna nova a atinge também.",
              },
            ],
            hints: [
              "O programa corrige endereços. Ele não corrige um número digitado.",
              "São duas. Procure as que não contam colunas.",
            ],
            explain:
              "Se você encontrar `PROCV` numa planilha herdada, não precisa trocar tudo. Confira o `FALSO`, anote que ninguém pode inserir coluna naquele bloco e troque quando for mexer.",
          },
        },
      ],
    },
    {
      id: "parecem-iguais",
      title: "Parecem iguais, e a busca não acha",
      covers: [
        "an-buscar-em-outra-aba--espaco-e-maiuscula",
        "an-buscar-em-outra-aba--o-primeiro-de-varios",
      ],
      blocks: [
        {
          k: "texto",
          text: "O código está na lista, você está vendo, e a busca jura que não. O culpado comum é um espaço no fim, que não aparece na tela. `=NÚM.CARACT(B2)` conta os caracteres da célula: se `S-03` der 5, há um a mais. `ARRUMAR` tira os espaços do começo e do fim e deixa um só entre palavras. Veja as três contas lado a lado:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Três perguntas a uma célula suspeita",
          code: `B2 guarda S-03 com um espaço no fim. A3, no cadastro, guarda S-03.

=NÚM.CARACT(B2)
=B2=Sócios!A3
=ARRUMAR(B2)=Sócios!A3`,
          output: `5
FALSO
VERDADEIRO`,
          notes: [
            {
              from: 4,
              text: "Um sinal de igual no meio da fórmula pergunta se os dois lados são iguais.",
            },
          ],
        },
        {
          k: "texto",
          text: "`ARRUMAR` pode ir dentro da busca, no lugar do código: `=PROCX(ARRUMAR(B2);…)`. Assim a lista continua como chegou, e a limpeza se repete sozinha na próxima.",
        },
        {
          k: "texto",
          text: "Outro desencontro é o tipo. De um lado a ferramenta é o texto `007`, do outro é o número 7. Para a busca, são coisas diferentes. `VALOR` transforma texto em número e `TEXTO` faz o contrário, mas o melhor conserto é na origem, guardando código sempre como texto. Já maiúscula e minúscula, em geral, não atrapalham: `s-03` acha `S-03`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "codigo-com-espaco",
            title: "O espaço que ninguém vê",
            level: "pratica",
            prompt:
              "A lista do mutirão veio digitada do celular, e alguns códigos têm espaço sobrando antes ou depois. A aba `Sócios` está limpa. Em `C2` até `C5`, traga o nome de cada pessoa. Quem não existe no cadastro continua como `não cadastrado`. Conserte a fórmula, e não a coluna B: no mês que vem chega outra lista igual.",
            setup: comDados(
              `ABAS = {"Mutirão": tabela(["ficha", "sócio", "nome"], [1, "S-03 "], [2, " S-07"], [3, "S-01"], [4, "S-20 "]), ${SOCIOS}}`,
            ),
            starter: formulas(
              'C2 até C5: =PROCX(B2;Sócios!$A$2:$A$5;Sócios!$B$2:$B$5;"não cadastrado")',
            ),
            solution: formulas(
              'C2 até C5: =PROCX(ARRUMAR(B2);Sócios!$A$2:$A$5;Sócios!$B$2:$B$5;"não cadastrado")',
            ),
            tests: [
              {
                name: "Bento, Caio e Ana são achados, e o S-20 não existe",
                hint: "Três destas pessoas estão no cadastro. O que há em volta do código delas?",
                expr: `ver("C2 C3 C4 C5")`,
                expect: "'C2 = “Bento”; C3 = “Caio”; C4 = “Ana”; C5 = “não cadastrado”'",
              },
              {
                name: "a lista do mês seguinte também funciona",
                hint: "Aqui os códigos são outros, com espaços em lugares diferentes. A coluna B não pode ter sido redigitada.",
                expr: `ver("C2 C3 C4 C5", {"B2": "  S-09", "B3": "S-44", "B4": " S-07  ", "B5": "s-01 "})`,
                expect: "'C2 = “Dora”; C3 = “não cadastrado”; C4 = “Caio”; C5 = “Ana”'",
              },
            ],
            hints: [
              "O que se procura é o conteúdo de B2 sem os espaços sobrando. Que função os tira?",
              "Troque o primeiro `B2` por `ARRUMAR(B2)`.",
            ],
            explain:
              "O `S-20` continua de fora, e é o certo: depois de limpar o espaço, sobra a ausência de verdade. Sem a limpeza, os três sócios e o desconhecido apareceriam com o mesmo aviso, e você iria cadastrar gente que já existe.",
          },
        },
        {
          k: "texto",
          text: "O caso contrário é achar demais. Lembra do S-07 com duas linhas no cadastro, uma da Barra e outra do Centro? A busca para na primeira de cima para baixo e devolve Barra, a casa antiga, sem dizer que havia outra. `PROCX` aceita procurar de baixo para cima, com `-1` na sexta parte. Só que isso troca “a primeira” por “a última”, e continua sendo sorte. Resolva a repetição no cadastro.",
        },
        {
          k: "texto",
          text: "Às vezes a repetição é legítima. Um sócio com cinco devoluções no mês aparece cinco vezes, e está certo. Aí a pergunta não é de busca. “Quanto ele pagou ao todo?” pede `SOMASE`, e “quantas vezes devolveu?” pede `CONT.SE`.",
        },
      ],
    },
    {
      id: "em-que-faixa-cai",
      title: "Em que faixa o valor cai",
      covers: ["an-buscar-em-outra-aba--faixa-de-valor"],
      blocks: [
        {
          k: "texto",
          text: "Há uma situação em que a busca aproximada é a certa. A rede separa os atrasos em faixas: sem atraso, de 1 a 7 dias leve, de 8 a 30 médio, de 31 em diante grave. Um atraso de 12 dias não está escrito em tabela nenhuma. O que se quer é o maior limite que não passa de 12.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A aba Faixas guarda só onde cada uma começa",
          code: `  | A           | B
1 | a partir de | faixa
2 | 0           | no prazo
3 | 1           | leve
4 | 8           | médio
5 | 31          | grave`,
        },
        {
          k: "texto",
          text: "Repare no que a tabela não tem: o fim de cada faixa. Ele está subentendido, porque uma acaba onde a próxima começa. Se você escrevesse começo e fim, um dia alguém mudaria só um dos dois, e sobraria um valor sem faixa nenhuma ou com duas.",
        },
        {
          k: "texto",
          text: "Com os limites em ordem crescente, `=PROCV(B2;Faixas!$A$2:$B$5;2;VERDADEIRO)` responde “médio” para 12. O `VERDADEIRO` pede a busca aproximada: valor igual ou, se não houver, o imediatamente menor. Em `PROCX`, o mesmo se pede com `-1` na quinta parte: `=PROCX(B2;Faixas!$A$2:$A$5;Faixas!$B$2:$B$5;;-1)`.",
        },
        {
          k: "texto",
          text: "Teste os valores exatos dos limites e os vizinhos: 0, 1, 7, 8, 30 e 31. É na borda que a regra se decide, e “de 8 a 30” deixa claro que o 8 já é médio. Teste também um negativo, que deve dar `#N/D`, porque não há faixa abaixo de zero. A vantagem sobre uma pilha de `SE` aparece depois: quando a direção mudar o 8 para 10, muda-se uma célula, e nenhuma fórmula.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "o-brinde-do-mutirao",
            title: "O brinde do mutirão",
            level: "pratica",
            prompt:
              "A aba `Brindes` diz a partir de quantas horas de mutirão no ano cada brinde é dado: 0 horas, `nada`; 4, `caneca`; 10, `camiseta`; 25, `jantar`. Em `C2` até `C7`, traga o brinde de cada sócio. Quem fez exatamente o limite já ganha.\nO teste muda os limites na aba, e a sua fórmula tem de acompanhar. Nesta página, `PROCX` e `CORRESP` só procuram valor igual: para a faixa, use `PROCV` com `VERDADEIRO`.",
            setup: comDados(
              `ABAS = {"Horas": tabela(["sócio", "horas", "brinde"], ["Ana", 4], ["Bento", 3], ["Caio", 24.5], ["Dora", 0], ["Elis", 40], ["Fábio", 10]), "Brindes": tabela(["a partir de", "brinde"], [0, "nada"], [4, "caneca"], [10, "camiseta"], [25, "jantar"])}`,
            ),
            starter: formulas("C2 até C7: =PROCV(B2;Brindes!$A$2:$B$5;2;FALSO)"),
            solution: formulas("C2 até C7: =PROCV(B2;Brindes!$A$2:$B$5;2;VERDADEIRO)"),
            tests: [
              {
                name: "cada sócio cai na sua faixa, inclusive nos limites",
                hint: "Ana fez 4 horas certas e ganha caneca. Caio fez 24,5 e ainda não chegou ao jantar.",
                expr: `ver("C2 C3 C4 C5 C6 C7")`,
                expect:
                  "'C2 = “caneca”; C3 = “nada”; C4 = “camiseta”; C5 = “nada”; C6 = “jantar”; C7 = “camiseta”'",
              },
              {
                name: "quando a direção muda os limites, os brindes mudam",
                hint: "Aqui a caneca passa a pedir 5 horas, e o jantar, 20. Os números precisam vir da aba `Brindes`.",
                expr: `ver("C2 C4 C7", {"Brindes!A3": 5, "Brindes!A5": 20})`,
                expect: "'C2 = “nada”; C4 = “jantar”; C7 = “camiseta”'",
              },
            ],
            hints: [
              "O ponto de partida exige valor igual, e por isso só responde a quem fez 0, 4, 10 ou 25 horas.",
              "Troque a última parte: `VERDADEIRO` aceita o limite imediatamente menor.",
            ],
            explain:
              'Escrever `=SE(B2>=25;"jantar";…)` daria a mesma tela hoje, com os limites presos dentro da fórmula. Aqui a regra mora numa tabela que qualquer pessoa lê. Só um detalhe não pode falhar: a coluna dos limites tem de estar em ordem crescente.',
          },
        },
      ],
    },
    {
      id: "a-lista-de-quem-faltou",
      title: "A lista de quem faltou",
      covers: ["an-buscar-em-outra-aba--quem-nao-foi-achado"],
      blocks: [
        {
          k: "texto",
          text: "Volte aos quatro zeros da abertura. Alguém embrulhou a busca com `SEERRO(…;0)`, para a planilha não ficar cheia de erros. A partir daí, “não tem multa” e “não sabemos a multa” viraram o mesmo número. O total de março saiu menor, e a média também.",
        },
        {
          k: "texto",
          text: "A ausência é um resultado, e dá trabalho para alguém. Conte quantos são com `CONT.SE` sobre o texto que você escolheu, filtre e olhe um por um. A mesma ausência tem causas que pedem consertos diferentes:",
        },
        {
          k: "tabela",
          caption: "O que uma ausência pode ser",
          head: ["O que você acha ao olhar", "O que fazer"],
          rows: [
            ["`F-21`, e no catálogo só há `F-12`", "Perguntar a quem anotou e corrigir a lista"],
            ["Uma ferramenta comprada na véspera", "Cadastrar, com a multa que a direção definir"],
            [
              "Uma ferramenta que saiu do catálogo no ano passado",
              "Decidir que multa vale para quem ainda está com ela",
            ],
            ["Um código certo com espaço sobrando", "Limpar na fórmula, com `ARRUMAR`"],
          ],
        },
        {
          k: "texto",
          text: "Só a segunda é falta de cadastro. Cadastrar às pressas o `F-21` da primeira criaria uma ferramenta que não existe, e a busca nunca mais acusaria o engano.",
        },
        {
          k: "texto",
          text: "Mande a contagem junto do total: “147 reais, com 2 empréstimos ainda sem multa definida”. Quem lê sabe que o número pode subir e a quem cobrar a resposta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "a-media-sem-zero-inventado",
            title: "A média sem zero inventado",
            level: "aquecimento",
            prompt:
              "Cinco empréstimos têm multa buscada no catálogo: 6, 9, 0 (a máscara, que não tem multa) e dois sem cadastro. Com os ausentes trocados por zero, a média sai 3. Qual é a média de quem tem multa cadastrada?",
            answer: 5,
            tolerance: 0,
            unit: "reais",
            hints: [
              "Quantos dos cinco têm uma multa cadastrada? A máscara tem: a dela é zero.",
              "15 dividido por 3.",
            ],
            explain:
              "Quem tira todos os zeros acha 7,5 e apaga a máscara, que é um caso de verdade. Com o texto `sem cadastro` na célula, `MÉDIA` já faz a conta certa sozinha, porque ignora texto e aproveita o zero.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-funcao-para-o-caso",
            title: "Qual função para o caso?",
            level: "pratica",
            prompt: "Ligue cada situação à fórmula que a resolve melhor.",
            pairs: [
              {
                left: "Excel 2016, e o nome que se quer fica à esquerda do código",
                right: "`ÍNDICE` com `CORRESP`",
              },
              {
                left: "Trazer o fornecedor e escrever “ver com a gerente” quando ele faltar, sem outra função por fora",
                right: "`PROCX` com a quarta parte",
              },
              {
                left: "Dizer a categoria de um sócio pelos anos de casa",
                right: "`PROCV` com `VERDADEIRO`",
              },
              {
                left: "Saber quanto um sócio, que aparece em nove linhas, já pagou",
                right: "`SOMASE`",
              },
              {
                left: "Descobrir se o cadastro tem um código em duas linhas",
                right: "`CONT.SE`",
              },
            ],
            hints: [
              "Duas das situações não são busca: uma soma várias linhas, e a outra conta.",
              "Anos de casa é um valor que cai entre dois limites.",
            ],
            explain:
              "O sinal de que não é busca é a palavra “várias”: quando mais de uma linha interessa, uma função que devolve só uma está respondendo outra coisa.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "achar-e-dizer-que-nao-achou",
    title: "A cobrança que diz o que não sabe",
    level: "desafio",
    prompt:
      "Refaça a lista de cobrança da abertura. Ela tem os empréstimos e os códigos; a multa por dia está na aba `Catálogo`, com o código em A, a ferramenta em B e a multa em C, nas linhas 2 a 5.\n- Em `C2` até `C6`, traga a multa por dia de cada código.\n- Código que não está no catálogo mostra `sem cadastro`.\n- Multa zero é um valor de verdade e continua aparecendo como 0.\n- Em `C8`, conte quantos ficaram sem cadastro.",
    setup: comDados(
      `ABAS = {"Saídas": tabela(["empréstimo", "código", "multa por dia"], ["E-1", "F2"], ["E-2", "A9"], ["E-3", "B1"], ["E-4", "Z7"], ["E-5", "C3"]) | {"B8": "sem cadastro"}, "Catálogo": tabela(["código", "ferramenta", "multa"], ["F2", "furadeira", 1.5], ["B1", "betoneira", 9], ["A9", "máscara", 0], ["C3", "escada", 2])}`,
    ),
    starter: formulas("C2 até C6: =PROCX(B2;Catálogo!A2:A5;Catálogo!C2:C5)\nC8: "),
    solution: formulas(
      'C2 até C6: =PROCX(B2;Catálogo!$A$2:$A$5;Catálogo!$C$2:$C$5;"sem cadastro")\nC8: =CONT.SE(C2:C6;"sem cadastro")',
    ),
    tests: [
      {
        name: "cada código traz a sua multa, e o que falta diz que falta",
        hint: "Só o Z7 não está no catálogo. Se outro sumiu, veja se a faixa andou ao arrastar.",
        expr: `ver("C2 C3 C4 C5 C6")`,
        expect: "'C2 = 1,5; C3 = 0; C4 = 9; C5 = “sem cadastro”; C6 = 2'",
      },
      {
        name: "a contagem acompanha a lista",
        hint: "Com um código desconhecido a mais, são dois. Com todos cadastrados, zero. Escreva a conta, e não o resultado.",
        expr: `" / ".join([ver("C8"), ver("C8", {"B3": "Q0"}), ver("C8", {"B5": "F2"})])`,
        expect: "'C8 = 1 / C8 = 2 / C8 = 0'",
      },
      {
        name: "quando o catálogo muda, a multa muda",
        hint: "Aqui a escada passa a 4 por dia, e a máscara passa a 3.",
        expr: `ver("C3 C6", {"Catálogo!C5": 4, "Catálogo!C4": 3})`,
        expect: "'C3 = 3; C6 = 4'",
      },
    ],
    hints: [
      "Faltam duas coisas na fórmula da partida: prender as faixas e dizer o que escrever quando não achar.",
      "Em `C8`, conte quantas células da coluna C têm o texto que você mesmo escolheu.",
      '`C2 até C6: =PROCX(B2;Catálogo!$A$2:$A$5;Catálogo!$C$2:$C$5;"sem cadastro")`',
    ],
    explain:
      "O zero da máscara e a ausência do Z7 agora são duas coisas diferentes na tela. A contagem em `C8` é o que transforma o aviso em tarefa: enquanto ela não chegar a zero, a cobrança sai com ressalva.",
  },
  recap: [
    "Busque por código, e antes confira se ele aparece uma vez só na aba consultada.",
    "Prenda as faixas com `$` e leia a última célula da coluna, onde a faixa solta aparece.",
    "`PROCV` pede `FALSO` no fim e quebra calada quando entra uma coluna; `PROCX` e `ÍNDICE` com `CORRESP`, não.",
    "Espaço sobrando e número no lugar de texto fazem a busca não achar o que está lá.",
    "Para faixa de valor, a busca aproximada é a certa: limites em ordem e bordas testadas.",
    "Ausência se escreve, se conta e se resolve. Zero é resposta, e não disfarce.",
  ],
};
