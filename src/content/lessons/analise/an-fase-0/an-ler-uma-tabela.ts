import type { Lesson } from "@/domain/lesson";
import { comDados, formulas } from "../planilha";

export const lesson: Lesson = {
  topicId: "an-ler-uma-tabela",
  opening:
    "O Mirante manda a planilha de janeiro e fevereiro com um recado: “Somei a coluna, deu 280 empréstimos”. Nenhuma célula está errada, e quem somou foi o programa. Só que a casa emprestou metade disso. O que está escrito naquela tabela que ninguém leu antes de somar?",
  goal: "No fim você diz em uma frase o que é cada linha de uma tabela, reconhece o tipo de cada coluna, acha a linha que não devia entrar na conta e conta itens, empréstimos e pessoas sem confundir uns com os outros.",
  chapters: [
    {
      id: "cada-linha-e-um",
      title: "Cada linha é um…",
      covers: ["an-ler-uma-tabela--uma-linha-em-uma-frase"],
      blocks: [
        {
          k: "texto",
          text: "Tabela é uma grade. Cada coluna guarda um tipo de informação, cada linha guarda um caso, e o quadradinho onde as duas se cruzam é a célula. A primeira linha costuma ser o cabeçalho, com o nome das colunas. Boa parte disso apareceu na primeira aula. O que muda agora é a ordem das coisas: antes de contar, complete em voz alta a frase “cada linha é um…”.",
        },
        {
          k: "texto",
          text: "Parece bobo até a frase não sair. No caderno do conserto, cada linha é uma ida ao conserto, e a mesma furadeira pode aparecer três vezes. Numa lista de presença, cada linha pode ser uma pessoa num dia. Na primeira aula, a tabela do mutirão tinha uma linha para cada casa. Quando a frase travar, pegue duas linhas bem parecidas e veja o que as separa. O que muda de uma para a outra faz parte da resposta.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma tabela que chegou sem explicação",
          code: `ferramenta | casa  | mês       | pedidos
furadeira  | Ilha  | fevereiro | 12
furadeira  | Ilha  | março     | 15
furadeira  | Barra | fevereiro | 20
escada     | Ilha  | fevereiro | 9`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "complete-a-frase",
            title: "Complete a frase",
            level: "aquecimento",
            prompt:
              "Olhe a tabela que chegou sem explicação, logo acima. Compare as duas primeiras linhas de furadeira, depois a primeira com a terceira. Cada linha é um quê?",
            options: [
              {
                text: "Um pedido de ferramenta feito por um sócio da casa",
                correct: false,
                feedback:
                  "Se fosse, não haveria uma coluna dizendo 12 pedidos. A linha já é um resumo de vários.",
              },
              {
                text: "Uma ferramenta, com o total de pedidos que ela teve",
                correct: false,
                feedback:
                  "A furadeira ocupa três linhas. Uma ferramenta só não explica o que as diferencia.",
              },
              {
                text: "Uma casa, com as ferramentas mais pedidas em cada mês",
                correct: false,
                feedback:
                  "A Ilha também se repete. E a tabela não diz que essas foram as mais pedidas.",
              },
              {
                text: "Uma ferramenta, numa casa, durante um certo mês",
                correct: true,
                feedback:
                  "As duas primeiras linhas só diferem no mês; a primeira e a terceira, na casa. As três peças entram na frase.",
              },
            ],
            hints: [
              "Uma peça da resposta aparece quando você compara a primeira linha com a segunda.",
              "Nenhuma coluna sozinha basta: furadeira, Ilha e fevereiro se repetem.",
            ],
            explain:
              "Saber isso evita dois erros. Contar as linhas não diz quantos pedidos houve, e somar a coluna `pedidos` diz. Se cada linha fosse um pedido, seria o contrário.",
          },
        },
      ],
    },
    {
      id: "que-coluna-e-essa",
      title: "Que coluna é essa?",
      covers: ["an-ler-uma-tabela--tipos-de-coluna", "an-ler-uma-tabela--codigo-que-parece-numero"],
      blocks: [
        {
          k: "texto",
          text: "Nesta fase, cinco tipos de coluna bastam. Nome identifica para gente ler. Código identifica sem confusão, mesmo que duas pessoas tenham o mesmo nome. Categoria tem poucos valores, que se repetem. Quantidade faz sentido somar. Dia faz sentido pôr em ordem e subtrair, para saber quanto tempo passou.",
        },
        {
          k: "texto",
          text: "Os tipos se misturam no mesmo arquivo, e às vezes na mesma palavra. A coluna `casa` traz Centro e Barra, poucos valores que se repetem: categoria. A coluna `sócio` pode trazer “Ana”, que é nome, ou `S-012`, que é código. Se houver duas Anas na rede, só o código separa uma da outra, e contar pelo nome junta as duas numa pessoa só.",
        },
        {
          k: "texto",
          text: "Na dúvida, pergunte o que a soma da coluna quer dizer. Somar dias parados dá o total de dias parados: é quantidade. Somar o número dos sócios não dá nada: é código, mesmo feito só de algarismos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "o-tipo-de-cada-coluna",
            title: "O tipo de cada coluna",
            level: "aquecimento",
            prompt:
              "A rede tem uma lista das ferramentas que possui. Veja dois valores de cada coluna e ligue a coluna ao seu tipo.",
            pairs: [
              { left: "`patrimonio`: 0418, 0419", right: "Código" },
              { left: "`situacao`: disponível, parada", right: "Categoria" },
              { left: "`idas_ao_conserto`: 0, 3", right: "Quantidade" },
              { left: "`comprada_em`: 12/05/2024, 03/02/2025", right: "Dia" },
              { left: "`quem_doou`: Dora Lins, Caio Reis", right: "Nome" },
            ],
            hints: [
              "Teste a soma: em qual delas o total das linhas responderia a uma pergunta?",
              "0418 e 0419 são duas ferramentas seguidas na prateleira. A soma delas não é nada.",
            ],
            explain:
              "O tipo diz o que se pode fazer com a coluna. Categoria se conta por valor, quantidade se soma, dia se põe em ordem. Código e nome servem para achar e para não contar a mesma coisa duas vezes.",
          },
        },
        {
          k: "texto",
          text: "O código feito de algarismos merece cuidado, porque a planilha tenta adivinhar o que você digitou. Se a célula recebe `007` e o programa entende número, guarda 7, e os zeros da frente somem. Aí a ferramenta 7 da planilha não combina com a `007` do catálogo, e a busca volta sem nada.",
        },
        {
          k: "texto",
          text: "Uma pista rápida é o lado: número costuma ficar encostado à direita da célula, e texto, à esquerda. É só uma pista, porque alguém pode ter mudado o alinhamento. Para evitar o estrago, marque a coluna e escolha o formato de texto antes de digitar os códigos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-zero-que-sumiu",
            title: "O zero que sumiu",
            level: "pratica",
            prompt:
              "No catálogo, todo código tem três algarismos:\n- `007`, furadeira\n- `012`, escada\n- `070`, lixadeira\n- `120`, betoneira\nMarque as linhas de empréstimo cujo código não será achado no catálogo.",
            lang: "texto",
            code: `dia         | código | quem pegou
2 de março  | 007    | Ana
3 de março  | 12     | Bento
3 de março  | 070    | Caio
4 de março  | 120    | Dora
5 de março  | 7      | Ana
6 de março  | 70     | Bento
7 de março  | 012    | Caio`,
            lines: [3, 6, 7],
            hints: [
              "Compare letra por letra, como o programa faz. `70` e `070` são escritas diferentes.",
              "São três. O `120` parece número, mas não tinha zero na frente para perder.",
            ],
            explain:
              "O sinal foi o tamanho: um código de três algarismos que apareceu com um ou dois. E repare que as linhas certas e as erradas convivem no mesmo arquivo, porque foram digitadas em dias diferentes. Olhar só o começo da coluna não teria mostrado.",
          },
        },
      ],
    },
    {
      id: "linhas-que-nao-sao-casos",
      title: "Linhas que não são casos",
      covers: ["an-ler-uma-tabela--linha-de-total"],
      blocks: [
        { k: "texto", text: "Aqui está o arquivo do Mirante, o dos 280 empréstimos:" },
        {
          k: "codigo",
          lang: "texto",
          title: "Mirante, janeiro e fevereiro",
          code: `mês                | ferramenta | empréstimos
janeiro            | escada     | 26
janeiro            | furadeira  | 39
total de janeiro   |            | 65
fevereiro          | escada     | 31
fevereiro          | furadeira  | 44
total de fevereiro |            | 75`,
          notes: [
            {
              from: 4,
              text: "Esta linha não é uma ferramenta num mês. É a soma das duas de cima, e a célula do meio está vazia.",
            },
          ],
        },
        {
          k: "texto",
          text: "Faça a frase: cada linha é uma ferramenta num mês. Agora leia a quarta linha em voz alta. Ela não cabe na frase. Quem soma a coluna inteira conta cada empréstimo uma vez na linha dele e outra no total, e chega a 280 em vez de 140.",
        },
        {
          k: "texto",
          text: "Percebeu que o erro não deixou rastro? Nenhuma mensagem apareceu, e 280 é um número perfeitamente possível para dois meses. O que acusa a falha é a frase, ou uma segunda conta: 65 mais 75 dá 140, e não bate com o total que veio no recado.",
        },
        {
          k: "texto",
          text: "Para quem lê no papel, o subtotal ajuda. Para a conta, atrapalha. Procure a palavra “total”, linhas em branco separando blocos e células mescladas, que são várias células unidas numa só para fazer título. O nome pode ser outro, como “geral” ou “resumo do mês”. Antes de apagar qualquer linha, faça uma cópia do arquivo e mexa na cópia: o original é a sua prova do que recebeu. Nela, deixe só os casos e faça os totais em outro lugar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantos-pedidos-mesmo",
            title: "Quantos pedidos, mesmo?",
            level: "pratica",
            prompt:
              "A Ilha mandou os pedidos de março deste jeito:\n- 1 a 7 de março: 14\n- 8 a 14 de março: 9\n- primeira parte do mês: 23\n- 15 a 21 de março: 17\n- 22 a 31 de março: 11\n- segunda parte do mês: 28\nQuantos pedidos houve em março?",
            answer: 51,
            tolerance: 0,
            unit: "pedidos",
            hints: [
              "Complete a frase “cada linha é uma…” e veja quais linhas não cabem nela.",
              "Some só as quatro linhas de semana. Confira com as outras duas.",
            ],
            explain:
              "14, 9, 17 e 11 dão 51, e os dois subtotais, 23 e 28, também. A soma das seis linhas daria 102, exatamente o dobro. Resultado que sai o dobro do esperado é um bom motivo para procurar subtotal.",
          },
        },
      ],
    },
    {
      id: "larga-ou-comprida",
      title: "Larga ou comprida",
      covers: ["an-ler-uma-tabela--larga-e-comprida"],
      blocks: [
        {
          k: "texto",
          text: "Os mesmos números podem vir em duas formas. Na larga, cada mês é uma coluna: a gente lê de relance e compara março com fevereiro na mesma linha. Na comprida, cada linha diz uma coisa só, e o mês vira valor de uma coluna chamada `mês`.",
        },
        {
          k: "texto",
          text: "A comprida é melhor para contar e filtrar. Quando abril chega, ela ganha linhas, e as contas que já olhavam aquelas colunas continuam servindo. Na larga, abril é uma coluna nova, e cada fórmula precisa ser avisada de que ela existe. Saber converter de uma para a outra, nem que seja no papel, resolve muita planilha recebida. A regra é simples: cada célula de número da larga vira uma linha da comprida, levando junto o nome da linha e o nome da coluna de onde saiu.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "da-larga-para-a-comprida",
            title: "Da larga para a comprida",
            level: "pratica",
            prompt:
              "Em cima está a tabela larga dos pedidos de duas casas. Complete a comprida com os mesmos dados. Na última lacuna, diga quantas linhas ela ganha quando chegarem os números de abril das duas casas.",
            lang: "texto",
            template: `casa   | jan | fev | mar
Centro | 31  | 28  | 40
Ilha   | 12  | 15  | 9

casa   | mês | pedidos
Centro | jan | 31
Centro | {{1}} | 28
Centro | mar | {{2}}
{{3}} | jan | 12
Ilha   | fev | {{4}}
Ilha   | {{5}} | 9

linhas novas em abril: {{6}}`,
            blanks: [
              { accept: ["fev", "fevereiro"], ignoreCase: true },
              { accept: ["40"] },
              { accept: ["Ilha"], ignoreCase: true },
              { accept: ["15"] },
              { accept: ["mar", "março", "marco"], ignoreCase: true },
              { accept: ["2", "duas"], ignoreCase: true },
            ],
            hints: [
              "Ache o 28 na tabela de cima. O nome da coluna dele é o que falta.",
              "Em abril, cada casa manda um número, e cada número é uma linha.",
            ],
            explain:
              "Seis números na larga, seis linhas na comprida: a contagem serve de conferência. As duas guardam o mesmo. A larga fica melhor num mural, e a comprida, na planilha em que se calcula.",
          },
        },
      ],
    },
    {
      id: "o-que-falta-perguntar",
      title: "O que falta perguntar",
      covers: ["an-ler-uma-tabela--unidade-no-nome", "an-ler-uma-tabela--o-que-nao-esta-ali"],
      blocks: [
        {
          k: "texto",
          text: "Uma coluna chamada `tempo` traz 90, 45 e 120. Minutos? Dias? O palpite “deve ser minuto, porque é alto” pode multiplicar o erro por sessenta. Nome bom carrega a unidade: `dias_parada`, `multa_por_dia`, `valor_em_reais`. Se não carrega, procure o dicionário de dados, o texto que explica cada coluna, ou pergunte a quem preenche. E escreva a resposta ao lado, para não ter de perguntar outra vez.",
        },
        {
          k: "texto",
          text: "Na lista de ferramentas da rede há outro exemplo: `prazo`, com valor 7. Pode ser o dia 7 do mês ou sete dias de empréstimo. Quem criou a coluna nem percebe a dúvida, porque para ela só existe uma leitura. Por isso a pergunta não ofende: “prazo aqui é uma data ou uma quantidade de dias?”.",
        },
        {
          k: "texto",
          text: "Pergunte também pelo que ficou de fora. Uma tabela de empréstimos não tem quem pediu e saiu sem nada, porque aquilo não virou empréstimo. Uma célula vazia na coluna `devolvido em` pode querer dizer “ainda está fora” ou “devolveram e ninguém anotou”. E há o recorte: se o arquivo traz quatro das cinco casas, o total dele não é o da rede, por mais que a soma esteja perfeita.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "o-que-o-arquivo-sustenta",
            title: "O que o arquivo sustenta",
            level: "pratica",
            prompt:
              "Chega um arquivo com 212 linhas. Cada linha é um empréstimo de março, com as colunas `casa`, `ferramenta`, `saiu em`, `devolvido em` e `tempo`. As casas que aparecem são Centro, Barra, Ilha e Serra. Marque as frases que ele permite escrever, sem perguntar nada a ninguém.",
            options: [
              {
                text: "Estas quatro casas anotaram 212 empréstimos em março",
                correct: true,
                feedback: "É o que há nas linhas, com o recorte dito na própria frase.",
              },
              {
                text: "A rede fez 212 empréstimos ao longo de março",
                correct: false,
                feedback:
                  "Falta o Mirante. Ele pode não ter emprestado nada ou não ter mandado os dados.",
              },
              {
                text: "Há 9 linhas com `devolvido em` vazio, logo 9 ferramentas estão fora",
                correct: false,
                feedback:
                  "Vazio também pode ser devolução que ninguém anotou. Só quem preenche sabe dizer.",
              },
              {
                text: "Mais da metade das linhas do arquivo é da casa do Centro, com 118",
                correct: true,
                feedback:
                  "118 de 212 passa da metade, e a frase fala das linhas do arquivo, não do mundo.",
              },
              {
                text: "O `tempo` médio de 4 mostra que as ferramentas ficam 4 dias fora",
                correct: false,
                feedback:
                  "O nome não diz a unidade. Pode ser dia, semana ou hora de uso. Pergunte antes.",
              },
            ],
            hints: [
              "Para cada frase, veja se ela fala do arquivo ou de algo além dele.",
              "Conte as casas. A rede tem cinco.",
            ],
            explain:
              "As frases que ficam de pé falam do que está escrito. As outras três podem até ser verdade: basta uma pergunta a quem preenche. O erro está em publicar antes da resposta.",
          },
        },
      ],
    },
    {
      id: "tres-contagens",
      title: "Três contagens, três números",
      covers: ["an-ler-uma-tabela--tres-contagens"],
      blocks: [
        {
          k: "texto",
          text: "A mesma tabela responde a contagens diferentes, e a planilha conta por você. São duas funções, que são contas prontas com nome. `CONT.VALORES` conta as células preenchidas. `ÚNICO` devolve a lista sem repetição. Entre os parênteses vai o pedaço da coluna: `B2:B6` quer dizer de `B2` até `B6`.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O caderno do conserto, com duas contagens",
          code: `  | A           | B          | C             | D | E           | F
1 | dia         | ferramenta | defeito       |   | consertos   | 5
2 | 2 de março  | furadeira  | mandril preso |   | ferramentas | 3
3 | 5 de março  | escada     | pé solto      |   |             |
4 | 9 de março  | furadeira  | cabo rompido  |   |             |
5 | 16 de março | plaina     | lâmina cega   |   |             |
6 | 23 de março | furadeira  | mandril preso |   |             |`,
          notes: [
            {
              from: 2,
              text: "Em `F1` está `=CONT.VALORES(B2:B6)`. Começa em `B2` porque `B1` é o cabeçalho.",
            },
            {
              from: 3,
              text: "Em `F2` está `=CONT.VALORES(ÚNICO(B2:B6))`: primeiro tira as repetidas, depois conta o que sobrou.",
            },
          ],
        },
        {
          k: "texto",
          text: "Repare em quem faz o quê. `ÚNICO(B2:B6)` sozinho não dá um número: dá a lista furadeira, escada, plaina, uma embaixo da outra. É `CONT.VALORES`, do lado de fora, que transforma essa lista em 3. Uma função dentro da outra se lê de dentro para fora.",
        },
        {
          k: "texto",
          text: "Cinco consertos, três ferramentas. Se a conta usasse a coluna C, daria quatro, o número de defeitos diferentes. A função não sabe qual deles você queria: quem escolhe a coluna escolhe a pergunta. No Google Planilhas, a segunda função se escreve `UNIQUE`; aqui no site valem os dois nomes.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "presencas-e-pessoas",
            title: "Presenças e pessoas",
            level: "pratica",
            prompt:
              "Esta é a lista de presença do mutirão de fim de semana. Cada linha é uma pessoa num dia. Escreva em `F1` quantas presenças houve e em `F2` quantas pessoas diferentes foram.",
            setup: comDados(
              `ABAS = {"Planilha": tabela(["dia", "quem foi", "tarefa"], ["sábado", "Ana", "capina"], ["sábado", "Bento", "pintura"], ["sábado", "Dora", "capina"], ["domingo", "Ana", "pintura"], ["domingo", "Caio", "capina"], ["domingo", "Dora", "pintura"]) | {"E1": "presenças", "E2": "pessoas"}}`,
            ),
            starter: formulas("F1: =CONT.VALORES(\nF2: "),
            solution: formulas("F1: =CONT.VALORES(B2:B7)\nF2: =CONT.VALORES(ÚNICO(B2:B7))"),
            tests: [
              {
                name: "seis presenças de quatro pessoas",
                hint: "Os nomes vão de `B2` a `B7`. Para as pessoas, tire as repetidas antes de contar.",
                expr: `ver("F1 F2")`,
                expect: "'F1 = 6; F2 = 4'",
              },
              {
                name: "se Eva for no lugar de Ana no domingo, são cinco pessoas",
                hint: "As presenças continuam seis. As duas células precisam ser contas sobre a coluna B.",
                expr: `ver("F1 F2", {"B5": "Eva"})`,
                expect: "'F1 = 6; F2 = 5'",
              },
            ],
            hints: [
              "Complete a primeira com o pedaço da coluna e feche o parêntese: `=CONT.VALORES(B2:B7)`.",
              "Na segunda, ponha `ÚNICO(B2:B7)` dentro dos parênteses de `CONT.VALORES`. São dois parênteses para fechar.",
            ],
            explain:
              "“Quanta gente foi ao mutirão?” é quatro. “Quantos lanches servir?” é seis, um por pessoa em cada dia. As duas contas saem da mesma coluna.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "o-que-e-uma-linha",
    title: "Itens, empréstimos e sócios",
    level: "desafio",
    prompt:
      "Um sócio pode levar vários itens de uma vez, e tudo isso é um empréstimo só. A tabela tem uma linha para cada item que saiu. Escreva:\n- em `F2`, quantos itens saíram;\n- em `F3`, quantos empréstimos houve;\n- em `F4`, quantos sócios pegaram alguma coisa.",
    setup: comDados(
      `ABAS = {"Planilha": tabela(["empréstimo", "sócio", "item"], ["E-01", "S-7", "furadeira"], ["E-01", "S-7", "broca 8 mm"], ["E-02", "S-3", "escada"], ["E-03", "S-7", "lixadeira"], ["E-03", "S-7", "máscara"], ["E-03", "S-7", "extensão"], ["E-04", "S-9", "plaina"]) | {"E2": "itens", "E3": "empréstimos", "E4": "sócios"}}`,
    ),
    starter: formulas("F2: =CONT.VALORES(C2:C8)\nF3: =CONT.VALORES(A2:A8)\nF4: "),
    solution: formulas(
      "F2: =CONT.VALORES(C2:C8)\nF3: =CONT.VALORES(ÚNICO(A2:A8))\nF4: =CONT.VALORES(ÚNICO(B2:B8))",
    ),
    tests: [
      {
        name: "sete itens, quatro empréstimos e três sócios",
        hint: "Olhe o empréstimo E-03: quantas linhas ele ocupa? E o sócio S-7?",
        expr: `ver("F2 F3 F4")`,
        expect: "'F2 = 7; F3 = 4; F4 = 3'",
      },
      {
        name: "um empréstimo a mais do mesmo sócio muda só os empréstimos",
        hint: "Aqui a broca passa a ter saído no empréstimo E-09. Conte a coluna que identifica o que você quer contar.",
        expr: `ver("F2 F3 F4", {"A3": "E-09"})`,
        expect: "'F2 = 7; F3 = 5; F4 = 3'",
      },
      {
        name: "um sócio a menos muda só os sócios",
        hint: "Aqui a escada foi levada pelo S-9, que já aparece no fim da lista, e o S-3 sai. As contas precisam partir das colunas, e não de números digitados.",
        expr: `ver("F2 F3 F4", {"B4": "S-9"})`,
        expect: "'F2 = 7; F3 = 4; F4 = 2'",
      },
    ],
    hints: [
      "Diga a frase: cada linha é um item. Só uma das três perguntas se responde contando linhas.",
      "O empréstimo E-03 ocupa três linhas e deve contar uma vez. Que função tira a repetição?",
      "`F3: =CONT.VALORES(ÚNICO(A2:A8))`. Para os sócios, a coluna é outra.",
    ],
    explain:
      "“Saíram 7” está certo para itens e errado para tudo o mais. O S-7 sozinho responde por cinco dos sete itens e por dois dos quatro empréstimos, e é uma pessoa só. Quando alguém disser um número desta tabela, pergunte: 7 o quê?",
  },
  recap: [
    "Antes de contar, complete a frase “cada linha é um…”. O que não couber nela sai da conta.",
    "Se a soma da coluna não quer dizer nada, ela não é quantidade, mesmo feita de algarismos.",
    "Código fica como texto: `007` e 7 não se encontram.",
    "Resultado com o dobro do esperado pede uma busca por subtotal.",
    "Para saber quem ou o quê, tire a repetição antes de contar: `CONT.VALORES(ÚNICO(…))`.",
  ],
};
