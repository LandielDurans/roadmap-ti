import type { Lesson } from "@/domain/lesson";
import { comDados, formulas } from "../planilha";

export const lesson: Lesson = {
  topicId: "an-porcentagem-sem-tropeco",
  opening:
    "Na Serra, a parte dos inscritos que faltou ao mutirão foi de 12% para 15%. Alguém escreve no mural: “as faltas subiram 3%”. Outra pessoa risca e corrige: “subiram 25%”. Uma terceira risca as duas: “subiram 3 pontos”. Duas dessas frases estão certas, e uma assusta oito vezes mais que a outra. Qual você deixaria no mural?",
  goal: "No fim você diz sobre o que é cada porcentagem, calcula a subida em pontos e em relação ao começo, junta grupos sem somar porcentagens e deixa o arredondamento para o último passo.",
  chapters: [
    {
      id: "por-cento-de-que",
      title: "Por cento de quê?",
      covers: [
        "an-porcentagem-sem-tropeco--parte-de-que",
        "an-porcentagem-sem-tropeco--tres-formas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma porcentagem é uma divisão com o total escondido. O caderno do Mirante diz que, em março, 9 de 45 empréstimos tiveram multa, e que esses 9 são de 3 dos 30 sócios que passaram por lá. Então 20% dos empréstimos tiveram multa, e 10% dos sócios pagaram alguma. “Multa: 20%” e “multa: 10%” saem do mesmo caderno, e só a palavra depois do “dos” diz qual é qual.",
        },
        {
          k: "texto",
          text: "Por isso, ao escrever, complete sempre: tantos por cento de quê. E conte o número de baixo com o mesmo cuidado do de cima. Se os 45 incluírem empréstimos que ainda nem voltaram, a parte com multa vai parecer menor do que é.",
        },
        {
          k: "texto",
          text: "Faça a prova com a frase do vizinho: “30% faltaram”. Trinta por cento dos inscritos, dos sócios ou dos que tinham prometido ir? Se a casa tem 200 sócios e 40 se inscreveram, estamos falando de 60 pessoas ou de 12. A frase é a mesma, e o tamanho do problema, não.",
        },
        {
          k: "texto",
          text: "O mesmo valor se escreve de três jeitos: 0,2, 20% ou 1 em cada 5. Na planilha, `=9/45` mostra 0,2, e o formato de porcentagem só muda a roupa: a célula passa a mostrar 20%, e o que está guardado continua sendo 0,2. Escolha um caminho. Se você multiplicar por 100 e também aplicar o formato, vai ler 2000%.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "tres-roupas",
            title: "Três roupas do mesmo número",
            level: "aquecimento",
            prompt:
              "Cada grupo de linhas é um só valor, escrito de três jeitos. Complete. Use vírgula nos decimais.",
            lang: "texto",
            template: `7 de 28
  na planilha: 0,25
  por cento: {{1}} %
  em palavras: 1 em cada {{2}}

6 de 120
  na planilha: {{3}}
  por cento: 5 %
  em palavras: 1 em cada {{4}}

9 de 30
  na planilha: 0,3
  por cento: {{5}} %
  em palavras: {{6}} em cada 10`,
            blanks: [
              { accept: ["25", "25,0"] },
              { accept: ["4", "quatro"], ignoreCase: true },
              { accept: ["0,05", "0.05", ",05"] },
              { accept: ["20", "vinte"], ignoreCase: true },
              { accept: ["30", "30,0"] },
              { accept: ["3", "três", "tres"], ignoreCase: true },
            ],
            hints: [
              "Da planilha para o por cento, multiplique por 100: a vírgula anda duas casas para a direita.",
              "Para “1 em cada”, divida o total pela parte: 28 por 7, 120 por 6.",
            ],
            explain:
              "Repare no 0,05: um zero a menos, e 5% viraria 50%. Para quem não lida com porcentagem todo dia, “1 em cada 20” costuma dizer mais que “5%”, porque dá para imaginar vinte pessoas numa sala.",
          },
        },
      ],
    },
    {
      id: "quanto-mudou",
      title: "Quanto mudou",
      covers: ["an-porcentagem-sem-tropeco--variacao"],
      blocks: [
        {
          k: "texto",
          text: "Quando uma quantidade muda, a variação em porcentagem compara a diferença com o ponto de partida: novo menos antigo, dividido pelo antigo. O Centro tinha 120 sócios e agora tem 150. A diferença é 30, a partida é 120, e 30 dividido por 120 dá 0,25: subiu 25%. Na planilha, com o antigo em `B2` e o novo em `C2`, fica `=(C2-B2)/B2`. Os parênteses mandam fazer a subtração primeiro.",
        },
        {
          k: "texto",
          text: "Há um atalho que dá no mesmo: 150 dividido por 120 é 1,25. O 1 é o que já existia, e o 0,25 que passa dele é a subida. Serve também para ler uma alta grande: de 20 para 60 é 3 vezes, ou seja, 200% a mais, e não 300%. Se partir de zero, não há conta possível. Diga só “de 0 para 12”.",
        },
        {
          k: "texto",
          text: "Resultado negativo quer dizer queda. Uma casa que vai de 200 para 150 sócios dá -0,25, e se escreve “caiu 25%”, sem o sinal, porque “caiu” já fez o serviço dele. E escreva os dois números junto: “de 120 para 150, alta de 25%”. Sem a partida, ninguém refaz a conta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "os-carrinhos-do-centro",
            title: "Os carrinhos do Centro",
            level: "aquecimento",
            prompt:
              "Em fevereiro, o Centro emprestou o carrinho de mão 50 vezes. Em março, 65. Quantos por cento subiu?",
            answer: 30,
            tolerance: 0,
            unit: "%",
            hints: [
              "Primeiro a diferença. Depois divida pelo mês de onde se partiu.",
              "15 dividido por 50.",
            ],
            explain:
              "15 é a diferença e 50 é a partida: 0,3, ou 30%. Quem divide por 65 acha 23%, que responde a outra pergunta: quanto seria preciso cair, a partir de março, para voltar a fevereiro.",
          },
        },
      ],
    },
    {
      id: "ponto-ou-por-cento",
      title: "Ponto ou por cento",
      covers: ["an-porcentagem-sem-tropeco--ponto-percentual"],
      blocks: [
        {
          k: "texto",
          text: "O nó aparece quando a coisa que mudou já era uma porcentagem, como as faltas da Serra. Agora há duas contas possíveis, e as duas são úteis.",
        },
        {
          k: "tabela",
          caption: "As faltas foram de 12% para 15%",
          head: ["Conta", "Resultado", "Como se diz"],
          rows: [
            ["15 menos 12", "3", "Subiu 3 pontos percentuais"],
            ["3 dividido por 12", "0,25", "Subiu 25% em relação a antes"],
            ["12 mais 3% de 12", "12,36", "Ninguém mediu isso"],
          ],
        },
        {
          k: "texto",
          text: "Ponto percentual é a subtração de duas porcentagens. Por cento é a divisão pelo valor de partida. “Subiu 3%” usa o nome da segunda com o número da primeira, e lido ao pé da letra levaria de 12% a 12,36%. Assim, no mural da Serra, a frase riscada estava errada mesmo, e as outras duas estão certas.",
        },
        {
          k: "texto",
          text: "Repare que a escolha entre as duas costuma seguir o interesse de quem escreve. Quem quer verba diz 25%. Quem quer sossego diz 3 pontos. Quando você ler uma variação sem a partida, desconfie do que ficou de fora, sem precisar supor má-fé.",
        },
        {
          k: "texto",
          text: "Certas, e com efeitos bem diferentes. “25%” sozinho soa como um quarto dos inscritos faltando. A frase que não deixa ninguém se enganar traz de onde e para onde: “as faltas foram de 12% para 15% dos inscritos”. Quem lê faz qualquer uma das duas contas sozinho.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "frases-de-jornal",
            title: "Frases de jornal",
            level: "pratica",
            prompt:
              "Em fevereiro, 8 dos 40 pedidos de betoneira foram recusados: 20%. Em março, 12 de 40: 30%. O boletim da rede recebeu sete frases sobre isso. Marque as que estão erradas.",
            lang: "texto",
            code: `A recusa de betoneira subiu 10 pontos percentuais
A recusa de betoneira subiu 10%
A parte recusada cresceu 50% em relação a fevereiro
Houve 4 recusas a mais que no mês anterior
Em março, 30% dos sócios ficaram sem betoneira
Três em cada dez pedidos de março foram recusados
A parte recusada em março é uma vez e meia a de fevereiro`,
            lines: [2, 5],
            hints: [
              "Para cada frase com porcentagem, refaça a conta: 30 menos 20, ou 10 dividido por 20?",
              "Uma das erradas tem o número certo. O que está trocado é a palavra depois do “dos”.",
            ],
            explain:
              "A linha 2 chamou pontos de por cento. A linha 5 trocou pedidos por sócios: 12 pedidos recusados podem ser de cinco pessoas insistentes, e a rede tem muito mais sócios do que 40. As linhas 1, 3 e 7 dizem a mesma mudança com três tamanhos de susto.",
          },
        },
      ],
    },
    {
      id: "o-caminho-de-volta",
      title: "O caminho de volta é outro",
      covers: ["an-porcentagem-sem-tropeco--ida-e-volta"],
      blocks: [
        {
          k: "texto",
          text: "Suba 25% e depois caia 25%: você não volta para casa. Oitenta sócios com mais 25% são 100. Cem com menos 25% são 75. A subida foi calculada sobre 80 e a queda, sobre 100, que é maior. A porcentagem é a mesma, e o pedaço que ela tira, não.",
        },
        {
          k: "texto",
          text: "Para voltar de 100 a 80 é preciso cair 20 em 100, ou 20%. A regra que evita o tropeço cabe num gesto: antes de escrever a porcentagem, circule no papel o número que está embaixo da divisão. Se ele mudou entre uma frase e outra, as duas porcentagens não se comparam nem se cancelam.",
        },
        {
          k: "pense",
          question:
            "Uma casa tinha 200 empréstimos por mês, perdeu metade no inverno e depois cresceu 50%. Ela se recuperou?",
          answer:
            "Não. De 200, a metade é 100, e 100 com mais 50% são 150. Quem perde metade precisa dobrar, isto é, crescer 100%, para voltar ao que era.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "sobe-e-desce",
            title: "Sobe e desce",
            level: "pratica",
            prompt:
              "A Ilha fez 200 empréstimos em janeiro. Em fevereiro foram 10% a mais. Em março, 10% a menos que em fevereiro. Quantos empréstimos houve em março?",
            answer: 198,
            tolerance: 0,
            unit: "empréstimos",
            hints: [
              "Ache fevereiro primeiro. A segunda porcentagem é sobre ele, e não sobre janeiro.",
              "Fevereiro teve 220. Dez por cento de 220 são 22.",
            ],
            explain:
              "200, 220, 198. O relatório que diz “subiu 10% e depois caiu 10%” está certo, e o leitor que conclui “então está igual” está errado. A diferença aqui é pequena. Com 50%, viraria um quarto do total.",
          },
        },
      ],
    },
    {
      id: "juntar-grupos",
      title: "Juntar grupos sem somar porcentagens",
      covers: ["an-porcentagem-sem-tropeco--nao-somar"],
      blocks: [
        {
          k: "texto",
          text: "No último mutirão, foram 45 dos 50 sócios da Barra, 90%, e 60 dos 150 do Centro, 40%. E das duas casas juntas? Somar dá 130%, que nem existe. A média das duas dá 65%, que parece razoável e está errada.",
        },
        {
          k: "texto",
          text: "Parece razoável porque está entre as duas. Mas pense em gente: no Centro faltaram 90 sócios, e na Barra, só 5. Dizer que 65% da turma toda apareceu seria imaginar 130 pessoas num mutirão que teve 105.",
        },
        {
          k: "texto",
          text: "Volte às contagens. Foram 105 pessoas, de 200 sócios: 52,5%. O Centro tem o triplo do tamanho e puxa o resultado para perto dele, o que a média simples ignora ao dar o mesmo peso às duas casas. Some os de cima, some os de baixo e só então divida. A média das porcentagens só acerta com garantia quando os grupos são do mesmo tamanho.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "a-parte-da-rede",
            title: "A parte da rede",
            level: "pratica",
            prompt:
              "Três casas mandaram quantas ferramentas têm e quantas estão paradas.\n- De `D2` a `D4`, calcule a parte parada de cada casa.\n- Em `D5`, a parte parada das três juntas. A fórmula que está lá faz a média das porcentagens: troque.\nPode deixar como fração (0,08) ou multiplicar por 100, desde que use o mesmo jeito nas quatro.",
            setup: comDados(
              `ABAS = {"Planilha": tabela(["casa", "paradas", "ferramentas", "parte parada"], ["Centro", 12, 150], ["Mirante", 9, 30], ["Serra", 3, 20]) | {"A5": "as três"}}`,
            ),
            starter: formulas("D2 até D4: =B2/C2\nD5: =MÉDIA(D2:D4)"),
            solution: formulas("D2 até D4: =B2/C2\nD5: =SOMA(B2:B4)/SOMA(C2:C4)"),
            tests: [
              {
                name: "12 em cada 100 ferramentas das três casas estão paradas",
                hint: "O Centro tem 150 das 200 ferramentas. Some as paradas, some as ferramentas e divida uma soma pela outra.",
                expr: `fracoes("D2 D3 D4 D5", (0.08, 0.3, 0.15, 0.12))`,
                expect: "'D2 = 0,08; D3 = 0,3; D4 = 0,15; D5 = 0,12'",
              },
              {
                name: "vale também com outras quantidades",
                hint: "Aqui o Mirante passa a ter 15 paradas. As contas precisam partir das células.",
                expr: `fracoes("D2 D3 D4 D5", (0.08, 0.5, 0.15, 0.15), {"B3": 15})`,
                expect: "'D2 = 0,08; D3 = 0,5; D4 = 0,15; D5 = 0,15'",
              },
            ],
            hints: [
              "Para `D5`, esqueça a coluna D. Use as colunas B e C.",
              "`D5: =SOMA(B2:B4)/SOMA(C2:C4)`",
            ],
            explain:
              "A média das três porcentagens daria perto de 18%, porque o Mirante, com 30 ferramentas, pesaria tanto quanto o Centro, com 150. São 24 paradas em 200: 12%. Guarde as contagens junto das porcentagens, ou essa conta fica impossível depois.",
          },
        },
      ],
    },
    {
      id: "pouco-e-redondo",
      title: "Pouca gente, muitas casas decimais",
      covers: [
        "an-porcentagem-sem-tropeco--base-pequena",
        "an-porcentagem-sem-tropeco--arredondar-no-fim",
      ],
      blocks: [
        {
          k: "texto",
          text: "Com poucos casos, uma pessoa a mais move a porcentagem inteira. Na Serra, de 1 quebra em 50 saídas para 2 em 50, a parte dobra. É verdade, e é uma ferramenta. Um mês alto depois de um baixo pode ser só acaso, e com números assim não dá para saber. O remédio é mostrar a quantidade ao lado: “2 de 50, contra 1 de 50”. O leitor pesa sozinho.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-manchete-da-ilha",
            title: "A manchete da Ilha",
            level: "pratica",
            prompt:
              "Em fevereiro, a Ilha teve 1 reclamação em 28 visitas. Em março, 3 em 30. O boletim quer uma frase sobre isso. Qual informa sem assustar nem esconder?",
            options: [
              {
                text: "As reclamações da Ilha triplicaram de um mês para o outro",
                correct: false,
                feedback:
                  "A conta está certa, e o leitor imagina uma crise. Faltou dizer que são três pessoas.",
              },
              {
                text: "Foram 3 reclamações em 30 visitas, contra 1 em 28 no mês anterior",
                correct: true,
                feedback:
                  "Quantidade, base e comparação. Quem lê percebe que são poucos casos, e que vale olhar de novo em abril.",
              },
              {
                text: "As reclamações subiram 6,4 pontos percentuais, chegando a 10,0%",
                correct: false,
                feedback:
                  "Também está certa, e a casa decimal dá ar de precisão a uma conta de três casos.",
              },
              {
                text: "O número de reclamações segue baixo e estável na casa da Ilha",
                correct: false,
                feedback:
                  "“Estável” não é o que os números mostram, e o leitor não tem como conferir.",
              },
            ],
            hints: [
              "Qual delas deixa você refazer a conta?",
              "Duas usam uma conta certa e dão a impressão errada. Uma quarta não traz número nenhum.",
            ],
            explain:
              "Base pequena não proíbe a notícia. Ela pede que a base apareça. Com 300 e 280 visitas, as mesmas proporções seriam um problema sério, e só as quantidades mostram a diferença entre os dois casos.",
          },
        },
        {
          k: "texto",
          text: "Arredondar também tem hora: a última. Um terço é 0,3333 e segue sem fim. Se você guarda 0,33 e multiplica por 600, obtém 198. Com o valor inteiro, obtém 200. Na planilha, diminuir as casas pelo formato só muda o que se vê. `ARRED` muda o que fica guardado, e tudo o que vier depois parte do valor já cortado.",
        },
        {
          k: "texto",
          text: "Vale também para a frase. Se a conta deu 33,3333%, escreva 33% ou “um terço”, e deixe a planilha com o valor inteiro. O leitor ganha um número que cabe na cabeça, e quem for refazer a conta não perde nada.",
        },
        {
          k: "texto",
          text: "Uma consequência que assusta à toa: três partes iguais aparecem como 33% cada, e a soma na tela dá 99%. Ninguém errou. Escreva “as partes podem não somar 100% por causa do arredondamento” no pé da tabela. E escolha as casas pela base: com centenas de casos, uma casa decimal costuma bastar; com dezenas, nenhuma.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "arredonde-so-no-fim",
            title: "Arredonde só no fim",
            level: "pratica",
            prompt:
              "Em março, 8 de 24 pedidos de furadeira ficaram sem. Se a parte for a mesma em abril, quantos ficarão sem entre os pedidos previstos em `B4`? Alguém arredondou cedo demais, e a conta dá 198.\n- Em `B5`, deixe a parte sem arredondar.\n- Em `B6`, calcule os que ficarão sem, arredondados para um número inteiro com `ARRED(…;0)`.",
            setup: comDados(
              `ABAS = {"Planilha": {"A1": "furadeira", "B1": "quantidade", "A2": "ficaram sem em março", "B2": 8, "A3": "pedidos em março", "B3": 24, "A4": "pedidos previstos para abril", "B4": 600, "A5": "parte que fica sem", "A6": "devem ficar sem em abril"}}`,
            ),
            starter: formulas("B5: =ARRED(B2/B3;2)\nB6: =B5*B4"),
            solution: formulas("B5: =B2/B3\nB6: =ARRED(B5*B4;0)"),
            tests: [
              {
                name: "são 200, e não 198",
                hint: "Tire o `ARRED` de `B5` e ponha-o em volta da conta de `B6`.",
                expr: `ver("B6")`,
                expect: "'B6 = 200'",
              },
              {
                name: "a parte fica guardada inteira",
                hint: "Aqui a parte é bem pequena ou os pedidos são milhões, e qualquer corte aparece. `B5` deve guardar a divisão como ela é.",
                expr: `fracoes("B5", (0.005,), {"B2": 1, "B3": 200}) + "; " + ver("B6", {"B2": 1, "B3": 3, "B4": 6000000})`,
                expect: "'B5 = 0,005; B6 = 2000000'",
              },
              {
                name: "com outros números, sai um inteiro",
                hint: "Aqui foram 2 de 7, com 100 pedidos previstos. O resultado precisa vir arredondado.",
                expr: `ver("B6", {"B2": 2, "B3": 7, "B4": 100})`,
                expect: "'B6 = 29'",
              },
            ],
            hints: [
              "São duas mudanças: uma célula perde o `ARRED` e a outra ganha.",
              "`B6: =ARRED(B5*B4;0)`. O zero pede nenhuma casa decimal.",
            ],
            explain:
              "Dois pedidos de diferença não mudam a compra. Mas o mesmo corte numa conta com milhares de linhas, ou repetido em cinco etapas, muda. Guardar inteiro e arredondar na hora de mostrar não custa nada.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "oito-para-dez",
    title: "Atrasos: quanto subiu, afinal?",
    level: "desafio",
    prompt:
      "O boletim quer publicar a mudança no atraso das devoluções do Mirante, de fevereiro para março. Calcule:\n- em `D2` e `D3`, a taxa de cada mês, isto é, a parte das devoluções que atrasou;\n- em `B5`, quantos pontos percentuais a taxa subiu (escreva a conta de modo que 1 queira dizer um ponto);\n- em `B6`, quanto a taxa subiu em relação a fevereiro;\n- em `B7`, quanto ela precisa cair, a partir de março, para voltar ao que era (com ou sem o sinal de menos).\nEm `B6` e `B7`, tanto faz 0,5 ou 50 para dizer 50%, desde que as duas usem o mesmo jeito.",
    setup: comDados(
      `ABAS = {"Planilha": tabela(["mês", "atrasos", "devoluções", "taxa"], ["fevereiro", 20, 250], ["março", 30, 300]) | {"A5": "subiu, em pontos", "A6": "subiu, em relação a fevereiro", "A7": "queda para voltar"}}
def subida_e_queda(sobe, cai, muda=None):
    m = fracoes("B6 B7", (sobe, -cai), muda)
    return m.replace("B7 = -", "B7 = ") if "B7 = -" in m else fracoes("B6 B7", (sobe, cai), muda)`,
    ),
    starter: formulas("D2 até D3: =B2/C2\nB5: =D3-D2\nB6: =D3-D2\nB7: "),
    solution: formulas("D2 até D3: =B2/C2\nB5: =(D3-D2)*100\nB6: =(D3-D2)/D2\nB7: =(D3-D2)/D3"),
    tests: [
      {
        name: "a taxa foi de 8% para 10%",
        hint: "Atrasos divididos por devoluções, em cada linha.",
        expr: `fracoes("D2 D3", (0.08, 0.1))`,
        expect: "'D2 = 0,08; D3 = 0,1'",
      },
      {
        name: "subiu dois pontos percentuais",
        hint: "De 8% para 10% são dois pontos. Se a taxa está como 0,08 e 0,1, a diferença ainda precisa virar pontos.",
        expr: `ver("B5")`,
        expect: "'B5 = 2'",
      },
      {
        name: "subiu um quarto, e precisa cair um quinto para voltar",
        hint: "A diferença é a mesma nas duas. O que muda é o número que vai embaixo: a taxa de onde se parte.",
        expr: `subida_e_queda(0.25, 0.2)`,
        expect: "'B6 = 0,25; B7 = 0,2'",
      },
      {
        name: "vale para outros números",
        hint: "Aqui a taxa vai de 10% para 20%: dez pontos, o dobro, e a metade para voltar. Parta das células.",
        expr: `ver("B5", {"B2": 25, "B3": 60}) + "; " + subida_e_queda(1, 0.5, {"B2": 25, "B3": 60})`,
        expect: "'B5 = 10; B6 = 1; B7 = 0,5'",
      },
    ],
    hints: [
      "Uma das três é subtração, e as outras duas são divisões. Só a subtração se mede em pontos.",
      "Para os pontos, `=(D3-D2)*100`, porque a planilha guarda 8% como 0,08.",
      "`B6` divide a diferença por `D2`, a partida. Em `B7` a partida é março. Não esqueça os parênteses na subtração.",
    ],
    explain:
      "Os atrasos foram de 20 para 30, e isso é 50% a mais. A taxa subiu 25%, porque as devoluções também cresceram. E são 2 pontos. Três números certos para a mesma mudança. No boletim, escreva de onde para onde: “de 8% (20 de 250) para 10% (30 de 300) das devoluções”.",
  },
  recap: [
    "Toda porcentagem responde “de quê?”. Escreva a resposta na frase.",
    "Variação é a diferença dividida pela partida. Dê os dois números junto.",
    "Entre duas porcentagens, a subtração se mede em pontos percentuais, e a divisão, em por cento.",
    "Subir e cair a mesma porcentagem não devolve o começo, porque a base mudou.",
    "Para juntar grupos, some as contagens e divida depois.",
    "Com poucos casos, mostre a quantidade. Em qualquer caso, arredonde por último.",
  ],
};
