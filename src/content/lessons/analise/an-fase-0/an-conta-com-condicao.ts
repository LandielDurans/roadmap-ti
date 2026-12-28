import type { Lesson } from "@/domain/lesson";
import { comDados, formulas } from "../planilha";

export const lesson: Lesson = {
  topicId: "an-conta-com-condicao",
  opening:
    "Duas pessoas contam as ferramentas que ficaram mais de dez dias no conserto. Mesma planilha, mesma pergunta, as duas com fórmula. Uma acha 9 e a outra, 11. Nenhuma mensagem apareceu, e nenhuma das duas digitou número à mão. A diferença inteira cabe num único sinal. Qual?",
  goal: "No fim você conta e soma só as linhas que cumprem uma ou mais condições, decide de que lado cai o valor que fica em cima do limite e confere cada resultado com uma segunda conta.",
  chapters: [
    {
      id: "contar-so-estas",
      title: "Contar só estas",
      covers: ["an-conta-com-condicao--contar-se"],
      blocks: [
        {
          k: "texto",
          text: "Dá para filtrar a tabela na tela: no menu Dados, Criar um filtro (no LibreOffice, Autofiltro), e depois a seta que aparece no cabeçalho. Você olha quantas linhas sobraram e anota. Funciona uma vez. No mês que vem, alguém filtra de novo, esquece uma opção marcada e anota outro número. Uma função com condição guarda a escolha dentro da conta, e a conta se refaz sozinha.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Saídas de ferramenta",
          code: ` |A      |B         |C
1|casa   |ferramenta|dias
2|Ilha   |escada    |3
3|Ilha   |furadeira |12
4|Mirante|escada    |
5|ilha   |escada    |10
6|Centro |plaina    |1
7|Ilha   |escada    |15`,
        },
        {
          k: "tabela",
          caption: "Duas contagens sobre a tabela",
          head: ["Fórmula", "Mostra", "O que entrou"],
          rows: [
            [
              '`=CONT.SE(A2:A7;"Ilha")`',
              "4",
              "As linhas da Ilha, inclusive a que está com inicial minúscula",
            ],
            [
              '`=CONT.SES(A2:A7;"Ilha";B2:B7;"escada")`',
              "3",
              "Só as que cumprem as duas condições",
            ],
          ],
        },
        {
          k: "texto",
          text: "`CONT.SE` recebe um intervalo e um critério, que é o que procurar. `CONT.SES`, com S no fim, recebe quantos pares quiser: intervalo, critério, intervalo, critério. Ela anda linha a linha e só conta a que passar em todos. Por isso os intervalos precisam começar na mesma linha e ter o mesmo tamanho.",
        },
        {
          k: "texto",
          text: "“E” e “ou” pedem contas diferentes. “Saídas da Ilha e do Centro”, na fala de todo dia, quer dizer uma casa ou a outra. Só que `CONT.SES` com os dois nomes sobre a coluna A devolve 0, porque nenhuma linha é das duas casas ao mesmo tempo. Quando a pergunta for “uma ou outra”, some duas contagens: 4 da Ilha mais 1 do Centro, 5.",
        },
        {
          k: "texto",
          text: "No Google Planilhas, a segunda aparece na lista como `COUNTIFS`. Aqui no site valem os dois nomes. E note que o critério `Ilha` pede a célula inteira: uma linha com “Ilha do Meio” não entraria.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "conte-antes-da-maquina",
            title: "Conte antes da máquina",
            level: "aquecimento",
            prompt:
              "Use a tabela de saídas do começo do capítulo. Escreva o número que cada fórmula devolve, contando as linhas você mesmo.",
            lang: "texto",
            template: `=CONT.SE(B2:B7;"escada")
{{1}}

=CONT.SES(A2:A7;"Mirante";B2:B7;"escada")
{{2}}

=CONT.SES(A2:A7;"Ilha";B2:B7;"plaina")
{{3}}`,
            blanks: [
              { accept: ["4", "quatro"], ignoreCase: true },
              { accept: ["1", "uma", "um"], ignoreCase: true },
              { accept: ["0", "zero", "nenhuma"], ignoreCase: true },
            ],
            hints: [
              "Na primeira, a casa não importa. Procure escada na coluna B inteira.",
              "Na terceira, há plaina e há Ilha, mas a pergunta é se elas aparecem na mesma linha.",
            ],
            explain:
              "Contar à mão numa tabela pequena é o jeito de saber se a fórmula grande está certa. Antes de aplicar a 400 linhas, teste em seis que você consegue conferir com o dedo.",
          },
        },
      ],
    },
    {
      id: "somar-so-estas",
      title: "Somar só estas",
      covers: ["an-conta-com-condicao--somar-se"],
      blocks: [
        {
          k: "texto",
          text: 'Para somar, a ideia é a mesma: testar uma coluna e somar outra. Os dias da Ilha, na tabela das saídas, são 40: `=SOMASE(A2:A7;"Ilha";C2:C7)`: onde a coluna A diz Ilha, some a C. Só os de escada na Ilha são 28, e pedem duas condições: `=SOMASES(C2:C7;A2:A7;"Ilha";B2:B7;"escada")`.',
        },
        {
          k: "texto",
          text: "A Ilha tem quatro linhas, e uma delas é de furadeira. Por isso a segunda conta dá 12 a menos: são os dias da furadeira. Subtrair um resultado do outro e reconhecer a diferença na tabela é uma conferência que leva dez segundos.",
        },
        {
          k: "texto",
          text: "Olhe onde está `C2:C7` em cada uma. Em `SOMASE`, o que se soma vem no fim. Em `SOMASES`, vem no começo, e depois os pares. É uma troca que ninguém adivinha. Fora de ordem, a conta pode dar erro ou um número sem sentido, conforme o programa. Um jeito de lembrar: a que aceita muitas condições não sabe onde a lista acaba, então pede o que somar antes de tudo. No Google Planilhas, `SOMASES` aparece na lista como `SUMIFS`, e a média com condições, que vem adiante, como `AVERAGEIFS`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "fora-de-ordem",
            title: "Fora de ordem",
            level: "pratica",
            prompt:
              "Seis fórmulas sobre a mesma tabela de saídas: casa em A, ferramenta em B, dias em C, linhas de 2 a 7. Marque as que não respondem ao que está escrito ao lado.",
            lang: "texto",
            code: `dias da Ilha:              =SOMASE(A2:A7;"Ilha";C2:C7)
dias de escada na Ilha:    =SOMASES(C2:C7;A2:A7;"Ilha";B2:B7;"escada")
dias de escada no Centro:  =SOMASES(A2:A7;"Centro";B2:B7;"escada";C2:C7)
dias do Centro:            =SOMASE(C2:C7;A2:A7;"Centro")
dias de plaina:            =SOMASES(C2:C7;B2:B7;"plaina")
dias da Ilha, outra vez:   =SOMASES(C2:C7;A2:A6;"Ilha")`,
            lines: [3, 4, 6],
            hints: [
              "Em `SOMASES`, o primeiro lugar é da coluna que se soma. Em `SOMASE`, é da que se testa.",
              "Numa delas a ordem está certa. O defeito é o tamanho de um dos intervalos.",
            ],
            explain:
              "A terceira pôs os dias no fim de `SOMASES`, e a quarta, no começo de `SOMASE`: cada uma usou a ordem da outra. Na sexta, um intervalo vai até a linha 7 e o outro para na 6. A quinta está certa: `SOMASES` funciona com um par só.",
          },
        },
      ],
    },
    {
      id: "maior-menor-diferente",
      title: "Maior, menor, diferente",
      covers: ["an-conta-com-condicao--criterio-com-sinal"],
      blocks: [
        {
          k: "texto",
          text: 'O critério pode trazer um sinal, e aí tudo vai entre aspas: `=CONT.SE(C2:C7;">10")`. Na tabela das saídas dá 2, a de 12 dias e a de 15. Com `">=10"` dá 3, porque entra também a de 10 exatos. Aí está a briga da abertura: 9 para quem escreveu `>10`, 11 para quem escreveu `>=10`, e duas ferramentas com exatamente dez dias no meio.',
        },
        {
          k: "texto",
          text: "“Mais de dez dias” é `>10`. “Dez dias ou mais” é `>=10`. A frase da regra decide, e não o costume de quem digita. Antes de escrever o sinal, procure na tabela uma linha com o valor exato e pergunte de que lado ela cai. Se a regra não disser, volte a quem a fez.",
        },
        {
          k: "texto",
          text: 'Dois sinais juntos fazem uma faixa. “De 3 a 10 dias” são duas condições sobre a mesma coluna, `">=3"` e `"<=10"`, num `CONT.SES`. E `"<>Ilha"` conta tudo o que não é Ilha, 2 naquela tabela, inclusive casas que você nem lembrava que existiam. Às vezes é assim que se descobre um nome estranho no meio dos dados.',
        },
        {
          k: "texto",
          text: 'O limite, você já sabe, mora numa célula. Só que `">G1"` não serve: entre aspas, G1 vira texto, e a conta procura as letras. É preciso juntar o sinal ao que está na célula com `&`, que cola duas coisas uma na outra: `">"&G1`. Com 10 em `G1`, o critério fica `>10`.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "quem-entra-na-conta",
            title: "Quem entra na conta",
            level: "aquecimento",
            prompt:
              "Cada critério abaixo está dentro de um `CONT.SE`. Ligue-o às linhas que ele conta. Em `G1` está o número 7.",
            pairs: [
              { left: '`">10"`', right: "Onze dias entra; dez, não" },
              { left: '`">=10"`', right: "Dez dias entra; nove, não" },
              { left: '`">"&G1`', right: "Oito dias entra; sete, não" },
              { left: '`"<>Centro"`', right: "Todas as casas, menos uma" },
              { left: '`"<"&DATA(2026;4;1)`', right: "Março e o que veio antes dele" },
            ],
            hints: [
              "Ponha o número que está em `G1` no lugar dele e leia o critério de novo.",
              "`DATA(2026;4;1)` é ano, mês e dia: 1º de abril de 2026.",
            ],
            explain:
              "Testar o valor da borda e o vizinho dele é o jeito rápido de ler qualquer critério. Dois valores bastam para saber se o sinal está certo.",
          },
        },
      ],
    },
    {
      id: "so-marco",
      title: "Só março",
      covers: ["an-conta-com-condicao--datas-como-criterio"],
      blocks: [
        {
          k: "texto",
          text: 'Um período são duas condições sobre a mesma coluna: não antes do começo e antes do fim. Para fevereiro de 2026: `=CONT.SES(A2:A40;">="&DATA(2026;2;1);A2:A40;"<"&DATA(2026;3;1))`. O intervalo aparece duas vezes, e é assim mesmo.',
        },
        {
          k: "texto",
          text: 'As duas datas podem morar em células, como qualquer regra: com o primeiro dia do mês em `H1` e o do mês seguinte em `H2`, os critérios ficam `">="&H1` e `"<"&H2`. Em abril, você troca duas células, e o relatório inteiro passa a falar de abril.',
        },
        {
          k: "texto",
          text: "Por que “menor que 1º de março”, e não “até 28 de fevereiro”? Porque assim você nunca precisa lembrar se o mês tem 28, 29, 30 ou 31 dias. E há um motivo escondido: se a coluna guardar data com hora, uma saída às 15h do dia 28 é maior que “28 de fevereiro”, que para a planilha é meia-noite, e ficaria de fora.",
        },
        {
          k: "texto",
          text: "Tudo isso só vale se a data for data. Para testar, digite uma com dia maior que 12, como `25/03/2026`. Se ela encostar à esquerda da célula, entrou como texto, ou o arquivo está configurado para outro país, e nenhum critério de período vai achá-la. “5 de março” também é texto, por mais claro que seja para você.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "as-saidas-de-marco",
            title: "As saídas de março",
            level: "pratica",
            prompt:
              "A coluna A tem o dia em que cada ferramenta saiu, e a B, qual foi.\n- Em `E1`, conte todas as saídas de março de 2026. A fórmula que está lá deixa um dia de fora: conserte.\n- Em `E2`, conte só as saídas de escada em março.",
            setup: comDados(
              `_d = _dt.date
ABAS = {"Planilha": tabela(["saiu em", "ferramenta"], [_d(2026, 2, 28), "escada"], [_d(2026, 3, 1), "escada"], [_d(2026, 3, 14), "plaina"], [_d(2026, 3, 31), "escada"], [_d(2026, 4, 1), "furadeira"], [_d(2026, 4, 2), "escada"]) | {"D1": "em março", "D2": "escadas em março"}}`,
            ),
            starter: formulas(
              'E1: =CONT.SES(A2:A7;">"&DATA(2026;3;1);A2:A7;"<"&DATA(2026;4;1))\nE2: ',
            ),
            solution: formulas(
              'E1: =CONT.SES(A2:A7;">="&DATA(2026;3;1);A2:A7;"<"&DATA(2026;4;1))\nE2: =CONT.SES(A2:A7;">="&DATA(2026;3;1);A2:A7;"<"&DATA(2026;4;1);B2:B7;"escada")',
            ),
            tests: [
              {
                name: "três saídas em março, duas delas de escada",
                hint: "O dia 1º e o dia 31 são de março. O dia 1º de abril, não.",
                expr: `ver("E1 E2")`,
                expect: "'E1 = 3; E2 = 2'",
              },
              {
                name: "se a saída de 28 de fevereiro for de 30 de março, entra nas duas",
                hint: "As duas contas precisam olhar a coluna das datas.",
                expr: `ver("E1 E2", {"A2": _d(2026, 3, 30)})`,
                expect: "'E1 = 4; E2 = 3'",
              },
              {
                name: "outra ferramenta em março entra só na primeira conta",
                hint: "Aqui a saída de 1º de março é de uma furadeira, e a última escada saiu em 30 de março. `E2` precisa olhar a data e a ferramenta.",
                expr: `ver("E1 E2", {"B3": "furadeira", "A7": _d(2026, 3, 30)})`,
                expect: "'E1 = 4; E2 = 2'",
              },
            ],
            hints: [
              "O dia que falta é o primeiro. O sinal deixa de fora quem é igual.",
              "Para `E2`, copie a fórmula de `E1` já certa e acrescente mais um par antes do último parêntese.",
              'O par que falta em `E2` é `B2:B7;"escada"`.',
            ],
            explain:
              "Três condições, três pares, um atrás do outro. As datas da borda, 28 de fevereiro, 1º e 31 de março e 1º de abril, foram postas na tabela de propósito: são elas que mostram se o sinal está certo.",
          },
        },
      ],
    },
    {
      id: "vazio-zero-e-texto",
      title: "Vazio, zero e número disfarçado",
      covers: [
        "an-conta-com-condicao--vazio-e-nao-vazio",
        "an-conta-com-condicao--numero-como-texto",
        "an-conta-com-condicao--media-sem-ninguem",
      ],
      blocks: [
        {
          k: "texto",
          text: "Na tabela das saídas, a escada do Mirante não tem dias, porque ainda está fora. Isso é diferente de zero, que diria “voltou no mesmo dia”. Três funções separam os casos: `CONTAR.VAZIO` conta as células vazias (pare na última linha com dado, porque as em branco lá embaixo também contam), `CONT.VALORES` conta as preenchidas e `CONT.NÚM` conta só as que têm número.",
        },
        {
          k: "texto",
          text: "E a média? `=MÉDIA(C2:C7)` pula a célula vazia e divide por cinco, e não por seis. É o que se quer aqui, porque a escada do Mirante ainda não tem duração. Quem preenche o vazio com zero “para não ficar feio” derruba a média sem perceber.",
        },
        {
          k: "texto",
          text: "As duas últimas, lado a lado, fazem um teste de uma linha. Numa coluna que deveria ter só números, elas precisam dar igual. Se `CONT.VALORES` disser 38 e `CONT.NÚM` disser 36, há duas células que parecem número e são texto. Acontece com dado copiado de mensagem ou exportado de outro programa. E a planilha não avisa: `SOMA` pula essas células, e um critério `>7` também.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "o-numero-que-a-soma-pulou",
            title: "O número que a soma pulou",
            level: "pratica",
            prompt:
              "Uma coluna tem os dias que cinco ferramentas ficaram paradas: 14, 8, 21, 6 e 3. `SOMA` mostra 31, `CONT.VALORES` mostra 5 e `CONT.NÚM` mostra 4. Um deles chegou como texto. Qual?",
            answer: 21,
            tolerance: 0,
            unit: "dias",
            hints: [
              "Some os cinco na calculadora e compare com o que a planilha mostrou.",
              "14 + 8 + 21 + 6 + 3 dá 52. Quanto falta para chegar lá a partir de 31?",
            ],
            explain:
              "O 21 é texto, e por isso ficou de fora. Para consertar, apague a célula, confira se o formato dela não é o de texto e digite o número de novo. Nos outros casos, em que faltam vários, procure os que estão encostados à esquerda.",
          },
        },
        {
          k: "texto",
          text: 'Há ainda a célula com cara de vazia. Se alguém escreveu nela `=SE(D4>0;D4;"")`, a fórmula devolve um texto sem nenhuma letra: a tela não mostra nada, e a célula não está vazia de verdade. Cada função pode contá-la de um jeito, conforme o programa. Se as suas contagens não fecharem por causa disso, clique numa célula “vazia” e olhe a barra de fórmulas.',
        },
        {
          k: "texto",
          text: 'A média também tem a sua versão com condição: `=MÉDIASES(C2:C7;A2:A7;"Ilha")` dá 10, na ordem de `SOMASES`. Agora peça a média da Serra, que não aparece naquela tabela. Sai `#DIV/0!`, porque não há por quem dividir. É tentador cobrir isso com `SEERRO`, que troca um erro por outra coisa: `=SEERRO(MÉDIASES(…);0)`. Só que zero dia é uma informação, e das boas.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-serra-sem-casos",
            title: "A Serra sem casos",
            level: "pratica",
            prompt:
              "O relatório mostra a média de dias de atraso por casa: Centro 3,2, Barra 2,8, Mirante 4,1, Ilha 3,0. Na Serra ninguém devolveu nada em março, e a célula mostra `#DIV/0!`. A folha vai para o mural. O que escrever ali?",
            options: [
              {
                text: "`0`, para a coluna ficar toda preenchida e fácil de comparar",
                correct: false,
                feedback:
                  "A Serra viraria a melhor casa da rede, sem ter recebido nenhuma ferramenta de volta.",
              },
              {
                text: "`sem devoluções no mês`, com a contagem de zero ao lado",
                correct: true,
                feedback:
                  "Diz o que houve. `SEERRO` serve para isso: o segundo argumento pode ser esse texto.",
              },
              {
                text: "`3,3`, a média das outras quatro, para não deixar um buraco",
                correct: false,
                feedback:
                  "Inventa um atraso que não existiu. Ninguém que lesse saberia que o número não é da Serra.",
              },
              {
                text: "`#DIV/0!`, porque esconder uma mensagem de erro é sempre errado",
                correct: false,
                feedback:
                  "É honesto e não ajuda quem lê o mural. O problema é esconder o motivo, e não a mensagem.",
              },
            ],
            hints: [
              "Leia cada opção como um vizinho que passa pelo mural e quer saber qual casa atrasa menos.",
              "Uma delas conta o que aconteceu, em palavras.",
            ],
            explain:
              "A média não existe, e a contagem existe: é zero. Pôr a quantidade ao lado de cada média resolve este caso e outro, o da casa cuja média veio de duas devoluções.",
          },
        },
      ],
    },
    {
      id: "a-segunda-conta",
      title: "A segunda conta",
      covers: ["an-conta-com-condicao--soma-das-partes"],
      blocks: [
        {
          k: "texto",
          text: "Estas funções erram caladas. Um critério que não acha nada devolve 0, e 0 é uma resposta possível. Por isso, ponha do lado uma segunda conta que daria diferente se a primeira estivesse errada. A mais barata é a soma das partes: conte por casa, some as contagens e compare com o total de linhas preenchidas.",
        },
        {
          k: "texto",
          text: "Se faltar, alguém não entrou em casa nenhuma: um nome digitado errado, um espaço sobrando no fim, uma casa que você esqueceu. Se sobrar, alguém entrou em duas. Isso acontece com o asterisco, que num critério vale por qualquer texto: `Barra*` conta Barra e também Barra do Sul, um ponto de retirada novo que fica em outro bairro.",
        },
        {
          k: "texto",
          text: "Outra segunda conta está no menu: filtre a tabela pela mesma condição, selecione a coluna e leia o resumo que o programa mostra no canto de baixo da janela. É o filtro do começo da aula, agora no papel certo. Ele não substitui a fórmula, mas chega ao número por outro caminho, e dois caminhos raramente erram do mesmo jeito.",
        },
        {
          k: "texto",
          text: "A soma das partes não pega tudo. Se alguém anotou uma saída da Ilha como sendo da Barra, a conta fecha, e as duas casas estão erradas. Ela prova que nenhuma linha se perdeu, e não que cada uma está no lugar certo. Para isso, abra três linhas ao acaso e confira com quem anotou.",
        },
        {
          k: "texto",
          text: "Deixe a comparação numa célula que mostre a diferença. Zero quer dizer que fechou. Qualquer outro número é um convite para procurar, e já diz quantas linhas procurar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "a-conta-que-fecha",
            title: "A conta que fecha",
            level: "pratica",
            prompt:
              "A coluna A tem a casa de cada saída, e a C, os nomes das cinco casas.\n- De `D2` a `D6`, conte as saídas de cada casa com uma linha só. O critério é a célula ao lado, na coluna C.\n- Em `D7`, a diferença: linhas preenchidas em A menos a soma das cinco contagens.\n- Em `D8`, copie o que está escrito na célula que ficou fora da conta.",
            setup: comDados(
              `ABAS = {"Planilha": tabela(["casa"], *[[x] for x in ("Ilha", "Barra", "Iha", "Centro", "Barra", "Ilha", "Mirante", "Centro", "Barra")]) | {f"C{i}": c for i, c in enumerate(["casa", "Centro", "Barra", "Mirante", "Ilha", "Serra", "diferença", "fora da conta"], 1)} | {"D1": "saídas"}}
def fora_da_conta(): return _simples(valor("D8") or "nada escrito").strip("“”\\"' .")`,
            ),
            starter: formulas("D2 até D6: =CONT.SE(A2:A10;C2)\nD7: \nD8: "),
            solution: formulas(
              "D2 até D6: =CONT.SE($A$2:$A$10;C2)\nD7: =CONT.VALORES(A2:A10)-SOMA(D2:D6)\nD8: Iha",
            ),
            tests: [
              {
                name: "cada casa com as suas saídas",
                hint: "Ao descer, o intervalo da coluna A também andou. Ele não podia.",
                expr: `ver("D2 D3 D4 D5 D6")`,
                expect: "'D2 = 2; D3 = 3; D4 = 1; D5 = 2; D6 = 0'",
              },
              {
                name: "a diferença acusa uma linha perdida, e some quando ela é consertada",
                hint: "Use `CONT.VALORES` na coluna A inteira, sem o cabeçalho, e tire dela a soma das cinco.",
                expr: `ver("D7") + ", e depois do conserto " + ver("D5 D7", {"A4": "Ilha"})`,
                expect: "'D7 = 1, e depois do conserto D5 = 3; D7 = 0'",
              },
              {
                name: "com outra lista, as seis contas se refazem",
                hint: "Aqui há oito casas anotadas, todas com o nome certo, e uma célula vazia. Nenhum número pode estar digitado.",
                expr: `ver("D2 D3 D4 D5 D6 D7", {"A2": None, "A3": "Centro", "A4": "Serra"})`,
                expect: "'D2 = 3; D3 = 2; D4 = 1; D5 = 1; D6 = 1; D7 = 0'",
              },
              {
                name: "o nome que nenhuma contagem pegou",
                hint: "Leia a coluna A letra por letra. Um dos nomes não está na lista de casas.",
                expr: "fora_da_conta()",
                expect: "'iha'",
              },
            ],
            hints: [
              "O intervalo da coluna A é o mesmo para todas as casas: prenda com `$`. O critério, `C2`, tem de andar.",
              "`D7: =CONT.VALORES(A2:A10)-SOMA(D2:D6)`",
              "São nove linhas e só oito contadas. Procure uma ilha escrita às pressas.",
            ],
            explain:
              "Sem a diferença, a Ilha teria ficado com 2 saídas em vez de 3, e a rede perderia uma sem ninguém notar. A Serra com zero passou sem alarde, porque zero ali é verdade. A segunda conta serve para separar os dois casos.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "so-a-casa-da-barra",
    title: "Só a casa da Barra",
    level: "desafio",
    prompt:
      "A Barra quer saber quanto os atrasos renderam em multa. O prazo é de 7 dias, e devolver no sétimo ainda é no prazo. `Barra do Sul` é outro ponto de retirada e não conta.\n- Em `G2`, quantos empréstimos da `Barra` passaram do prazo.\n- Em `G3`, a soma das multas só desses empréstimos. Há multa por estrago em quem devolveu cedo, e ela não entra.\n- Em `G4`, quantos empréstimos ainda não voltaram, em qualquer casa: a coluna `dias` está vazia.",
    setup: comDados(
      `ABAS = {"Planilha": tabela(["casa", "dias", "multa", "sócio"], ["Barra", 8, 1.5, "S-1"], ["Centro", 12, 7.5, "S-2"], ["Barra", 7, 0, "S-3"], ["Barra do Sul", 20, 19.5, "S-4"], ["Barra", None, None, "S-5"], ["Barra", 15, 12, "S-6"], ["Centro", None, None, "S-7"], ["Barra", 2, 3, "S-8"]) | {"F2": "passaram do prazo", "F3": "multa deles", "F4": "ainda fora"}}`,
    ),
    starter: formulas('G2: =CONT.SES(A2:A9;"Barra")\nG3: =SOMA(C2:C9)\nG4: '),
    solution: formulas(
      'G2: =CONT.SES(A2:A9;"Barra";B2:B9;">7")\nG3: =SOMASES(C2:C9;A2:A9;"Barra";B2:B9;">7")\nG4: =CONTAR.VAZIO(B2:B9)',
    ),
    tests: [
      {
        name: "dois empréstimos da Barra passaram do prazo",
        hint: "Confira de que lado ficou o de 7 dias exatos, e se Barra do Sul entrou.",
        expr: `ver("G2")`,
        expect: "'G2 = 2'",
      },
      {
        name: "a multa é só desses dois",
        hint: "Use as mesmas duas condições da contagem. O empréstimo de 2 dias tem multa por estrago.",
        expr: `ver("G3")`,
        expect: "'G3 = 13,5'",
      },
      {
        name: "dois ainda estão fora",
        hint: "Conte as células vazias da coluna `dias`. Vazio e zero são coisas diferentes.",
        expr: `ver("G4") + ", e quem devolveu no mesmo dia não conta: " + ver("G4", {"B9": 0})`,
        expect: "'G4 = 2, e quem devolveu no mesmo dia não conta: G4 = 2'",
      },
      {
        name: "mais um fora aumenta a contagem",
        hint: "Aqui a célula de dias do S-8 fica vazia, e a multa por estrago continua lá. A conta precisa olhar a coluna `dias`.",
        expr: `ver("G4", {"B9": None})`,
        expect: "'G4 = 3'",
      },
      {
        name: "um empréstimo que cruza o limite entra nas duas contas",
        hint: "Aqui o S-8 passa de 2 para 9 dias. A contagem e a soma precisam olhar a coluna `dias`.",
        expr: `ver("G2 G3", {"B9": 9})`,
        expect: "'G2 = 3; G3 = 16,5'",
      },
    ],
    hints: [
      "Todas as três contas olham a coluna B. Só as duas primeiras olham a casa.",
      '“Passaram de 7” é `">7"`. Em `CONT.SES` isso é mais um par: intervalo e critério.',
      'Em `G3`, o que se soma vem primeiro: `=SOMASES(C2:C9;A2:A9;"Barra";B2:B9;">7")`.',
    ],
    explain:
      "A tabela tinha quatro armadilhas: o sétimo dia exato, um nome parecido, uma multa que não era de atraso e duas células vazias. Cada uma só aparece para quem procura. Na sua planilha, uma segunda conta ajuda: some as multas da Barra que ficaram de fora, 3 reais, e veja se 13,50 mais 3 dá o total da casa.",
  },
  recap: [
    "`SOMASE` termina pelo que se soma; `SOMASES` começa por ele.",
    "“Mais de 10” e “10 ou mais” são sinais diferentes. Teste com uma linha no valor exato.",
    'Para usar o limite que está numa célula, cole o sinal com `&`: `">"&G1`.',
    "Período é “a partir do primeiro dia” e “antes do primeiro dia do mês seguinte”.",
    "Vazio não é zero, e média de ninguém também não.",
    "Deixe à vista uma segunda conta que daria diferente se a primeira estivesse errada.",
  ],
};
