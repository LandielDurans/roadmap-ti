import type { Lesson } from "@/domain/lesson";
import { comDados, formulas } from "../planilha";

export const lesson: Lesson = {
  topicId: "an-planilha-que-calcula",
  opening:
    "Na quinta, a direção subiu a ajuda de custo do mutirão de 4 para 5 reais por hora. Na sexta, metade da planilha já pagava 5 e a outra metade continuava em 4. Nenhuma mensagem de erro, nenhuma linha faltando, e o total no pé da folha com cara de certo. Como a mesma planilha obedece pela metade?",
  goal: "No fim você escreve uma fórmula, arrasta para as outras linhas, prende a célula que não pode andar, deixa cada regra num lugar só e lê uma mensagem de erro até achar a célula que a causou.",
  chapters: [
    {
      id: "o-que-esta-escrito-na-celula",
      title: "O que se vê e o que está escrito",
      covers: [
        "an-planilha-que-calcula--celula-intervalo-formula",
        "an-planilha-que-calcula--endereco-e-formula",
      ],
      blocks: [
        {
          k: "texto",
          text: "Abra uma planilha de verdade ao lado desta aula. No navegador, `sheets.google.com` pede uma conta do Google; instalado no computador, o LibreOffice Calc faz o mesmo sem conta. Clique numa célula, digite e aperte Enter. Para marcar várias, clique num canto e arraste até o canto oposto. O Google salva sozinho; no LibreOffice, use Ctrl+S.",
        },
        {
          k: "texto",
          text: "Você já conhece o endereço, como `B3`: coluna B, linha 3. Um bloco de células se chama intervalo e se escreve com os dois cantos: `B2:B9` são oito células numa coluna, e `B2:D3` são seis, em duas linhas. Uma fórmula começa com `=` e pode usar os quatro sinais de conta: `+`, `-`, `*` para multiplicar e `/` para dividir.",
        },
        {
          k: "tabela",
          caption: "Horas do mutirão, com as letras e os números da planilha",
          head: ["Linha", "A", "B", "C", "D"],
          rows: [
            ["1", "nome", "horas por dia", "dias", "horas ao todo"],
            ["2", "Ana", "2", "5", "10"],
            ["3", "Bento", "3", "4", "12"],
            ["4", "Caio", "1", "6", "6"],
          ],
        },
        {
          k: "texto",
          text: "O que se vê em `D2` é 10. O que está escrito nela é `=B2*C2`. Essa diferença explica muito susto com planilha. Clique em `D2` e olhe a barra de fórmulas, a faixa acima da grade: ali aparece o que está escrito. Um 10 calculado e um 10 digitado têm a mesma cara. Só que, se Ana passar a vir 6 dias, o calculado vira 12, e o digitado continua 10. E sem o `=` na frente não há conta nenhuma: a célula guarda o texto `B2*C2` e pronto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "siga-os-enderecos",
            title: "Siga os endereços",
            level: "aquecimento",
            prompt:
              "Na planilha das horas do mutirão, logo acima, alguém escreveu em `D6` a fórmula `=D3-B4*C2`. A multiplicação é feita antes da subtração, como na escola. Que número aparece em `D6`?",
            answer: 7,
            tolerance: 0,
            unit: "em D6",
            hints: [
              "Troque cada endereço pelo que está nele: a letra é a coluna, o número é a linha.",
              "`D3` é 12, `B4` é 1 e `C2` é 5.",
            ],
            explain:
              "12 menos 1 vezes 5 dá 7. Trocar endereço por valor, um de cada vez, é o que você vai fazer sempre que uma fórmula der um resultado estranho. Vale mais do que olhar para ela esperando que o erro apareça.",
          },
        },
      ],
    },
    {
      id: "a-formula-que-anda",
      title: "A fórmula que anda",
      covers: ["an-planilha-que-calcula--arrastar"],
      blocks: [
        {
          k: "texto",
          text: "Ninguém digita a mesma conta cem vezes. Ao selecionar uma célula, aparece no canto de baixo, à direita, um quadradinho: é a alça. Clique nela e arraste para baixo. A fórmula é copiada para cada linha, e os endereços andam junto: `=B2*C2` em `D2` vira `=B3*C3` em `D3` e `=B4*C4` em `D4`.",
        },
        {
          k: "texto",
          text: "Parece que a planilha adivinhou, mas ela só guarda distâncias. Para ela, `=B2*C2` escrita em `D2` quer dizer “a célula duas colunas à esquerda, vezes a célula ao lado”. Uma linha abaixo, essas vizinhas são outras. O nome disso é referência relativa.",
        },
        {
          k: "texto",
          text: "Isso vale também para o lado. Copiada uma coluna para a direita, `=B2*C2` vira `=C2*D2`: a linha fica, e as letras andam. E se alguém enfiar uma coluna nova no meio da tabela, o programa ajusta os endereços sozinho, porque ele sabe quem são as vizinhas que você escolheu.",
        },
        {
          k: "texto",
          text: "Aqui no site não há alça. Em vez de arrastar, você escreve de onde até onde a fórmula vai: `D2 até D4: =B2*C2`. O efeito é o mesmo: a fórmula é a da primeira célula, e nas outras os endereços andam.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "uma-formula-para-todas",
            title: "Uma fórmula para todas",
            level: "aquecimento",
            prompt:
              "O Centro vai pintar quatro paredes e precisa da área de cada uma: largura vezes altura. Escreva a conta da frente em `D2` e leve até `D5` com uma linha só.",
            setup: comDados(
              `ABAS = {"Planilha": tabela(["parede", "largura em m", "altura em m", "área em m²"], ["frente", 6, 2.5], ["fundo", 4, 2.5], ["lateral", 8, 3], ["muro", 10, 1.5])}`,
            ),
            starter: formulas("D2 até D5: "),
            solution: formulas("D2 até D5: =B2*C2"),
            tests: [
              {
                name: "cada parede com a sua área",
                hint: "Escreva a fórmula como se fosse só para a linha 2. O `até` cuida das outras.",
                expr: `ver("D2 D3 D4 D5")`,
                expect: "'D2 = 15; D3 = 10; D4 = 24; D5 = 15'",
              },
              {
                name: "medir de novo refaz a área",
                hint: "Aqui o fundo passa a ter 5 metros de largura. Use endereços, e não as medidas.",
                expr: `ver("D2 D3 D4 D5", {"B3": 5})`,
                expect: "'D2 = 15; D3 = 12,5; D4 = 24; D5 = 15'",
              },
            ],
            hints: [
              "Na linha 2, a largura está em `B2` e a altura, em `C2`. O sinal de multiplicar é `*`.",
              "`D2 até D5: =B2*C2`",
            ],
            explain:
              "Você escreveu uma fórmula e a planilha fez quatro. Num programa de verdade, clique na última célula depois de arrastar e leia o que ficou nela. Se em `D5` estiver `=B5*C5`, as do meio também estão certas.",
          },
        },
      ],
    },
    {
      id: "a-celula-que-nao-pode-andar",
      title: "A célula que não pode andar",
      covers: ["an-planilha-que-calcula--prender"],
      blocks: [
        {
          k: "texto",
          text: "Agora a ajuda de custo. O valor por hora mora numa célula só, `F1`, e vale para todo mundo. Em `C2` escreve-se `=B2*F1`, que dá 40 para Ana. Certo. Arraste até `C4` e veja:",
        },
        {
          k: "tabela",
          caption: "Depois de arrastar `=B2*F1`. Em `F1` está o valor por hora, 4",
          head: ["Linha", "A", "B", "C", "O que ficou em C"],
          rows: [
            ["1", "nome", "horas", "ajuda", "o cabeçalho"],
            ["2", "Ana", "10", "40", "`=B2*F1`"],
            ["3", "Bento", "12", "0", "`=B3*F2`"],
            ["4", "Caio", "6", "0", "`=B4*F3`"],
          ],
        },
        {
          k: "texto",
          text: "O B andou, como se queria, e o F também. `F2` está vazia, e célula vazia vale zero na multiplicação. Bento trabalhou 12 horas e recebe zero, sem erro nenhum na tela. O remédio é o cifrão, que aqui não tem nada a ver com dinheiro. Ele prende o que vem logo depois: `$F$1` não anda para lado nenhum. Com `=B2*$F$1`, a coluna vira 40, 48 e 24.",
        },
        {
          k: "tabela",
          caption:
            "O que cada forma vira ao ser copiada uma linha para baixo e uma coluna para a direita",
          head: ["Escrito", "Para baixo", "Para a direita", "Prende"],
          rows: [
            ["`F1`", "`F2`", "`G1`", "nada"],
            ["`$F$1`", "`$F$1`", "`$F$1`", "coluna e linha"],
            ["`F$1`", "`F$1`", "`G$1`", "só a linha"],
            ["`$F1`", "`$F2`", "`$F1`", "só a coluna"],
          ],
        },
        {
          k: "texto",
          text: "Antes de arrastar, passe por cada endereço da fórmula e faça uma pergunta: na linha de baixo, eu quero o vizinho ou o mesmo? As horas de Bento são de Bento, então `B2` anda. O valor por hora é um só, então `F1` fica. A resposta vem do assunto, e não da planilha, e por isso nenhum programa consegue pôr o cifrão por você.",
        },
        {
          k: "texto",
          text: "Na dúvida entre as quatro, pergunte para que lado você vai arrastar. Só para baixo, `F$1` já resolve, e `$F$1` também. Com o cursor em cima do endereço, a tecla `F4` troca de uma forma para a outra no Google Planilhas e no LibreOffice; em alguns teclados é `Fn` junto com `F4`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "o-que-chega-la-embaixo",
            title: "O que chega lá embaixo",
            level: "pratica",
            prompt:
              "Cada linha mostra uma fórmula, a célula em que foi escrita e a célula até onde foi arrastada. Escreva a fórmula que fica na célula de chegada, com o sinal de igual.",
            lang: "texto",
            template: `escrita em D2, vai até D5
=B2+C2      ->  {{1}}
=B2*$H$1    ->  {{2}}
=C2/C$9     ->  {{3}}

escrita em C2, vai até D2, uma coluna à direita
=$B2*C$1    ->  {{4}}`,
            blanks: [
              { accept: ["=B5+C5", "= B5+C5", "=B5 + C5", "= B5 + C5"], ignoreCase: true },
              { accept: ["=B5*$H$1", "= B5*$H$1", "=B5 * $H$1", "= B5 * $H$1"], ignoreCase: true },
              { accept: ["=C5/C$9", "= C5/C$9", "=C5 / C$9", "= C5 / C$9"], ignoreCase: true },
              { accept: ["=$B2*D$1", "= $B2*D$1", "=$B2 * D$1", "= $B2 * D$1"], ignoreCase: true },
            ],
            hints: [
              "De D2 a D5 são três linhas. Some três aos números que não têm cifrão na frente.",
              "Andando para a direita, quem muda são as letras. A que tem cifrão na frente fica.",
              "Na última, o `$B` fica parado e o `C` vira `D`. As linhas não mudam, porque você não desceu.",
            ],
            explain:
              "A terceira é a forma de dividir cada parte por um total que está no pé da coluna, em `C9`: cada linha usa a sua célula, e todas usam o mesmo total. A quarta serve para tabuada, em que uma regra está na coluna B e a outra, na linha 1.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "duas-que-nao-acompanham",
            title: "Duas que não acompanham",
            level: "pratica",
            prompt:
              "Alguém consertou esta coluna à mão. Em `F1` está o valor por hora, e a coluna B tem as horas de cada pessoa. Hoje todos os resultados estão certos. Marque as linhas que ficarão erradas quando `F1` ou as horas mudarem.",
            lang: "texto",
            code: `C2: =B2*$F$1
C3: =B3*F$1
C4: =B4*4
C5: =$F$1*B5
C6: =B5*$F$1
C7: =$B7*$F$1`,
            lines: [3, 5],
            hints: [
              "Em cada linha, confira duas coisas: usa as horas da própria pessoa? Usa `F1`?",
              "A ordem da multiplicação não importa, e um cifrão a mais na coluna B não atrapalha.",
            ],
            explain:
              "`C4` tem o 4 escrito dentro. `C6` usa as horas da linha 5, e só acerta hoje porque as duas pessoas trabalharam o mesmo tanto. As outras quatro estão escritas de jeitos diferentes e todas acompanham. Resultado certo hoje não prova fórmula certa.",
          },
        },
      ],
    },
    {
      id: "a-regra-num-lugar-so",
      title: "A regra num lugar só",
      covers: ["an-planilha-que-calcula--regra-numa-celula"],
      blocks: [
        {
          k: "texto",
          text: "Aí está a planilha que obedece pela metade. Parte das linhas lia o valor de `F1`. Nas outras, alguém tinha escrito o 4 dentro da fórmula. Quando `F1` passou a 5, só as primeiras souberam.",
        },
        {
          k: "comparacao",
          left: {
            title: "O número escondido na fórmula",
            verdict: "evite",
            code: { lang: "texto", code: "C2: =B2*4\nC3: =B3*4" },
            text: "Para mudar o valor, é preciso achar cada 4 da planilha, e pular os que significam outra coisa.",
          },
          right: {
            title: "O número numa célula com rótulo",
            verdict: "prefira",
            code: { lang: "texto", code: "E1: reais por hora\nF1: 4\nC2 até C3: =B2*$F$1" },
            text: "Muda-se uma célula, e quem abre a planilha lê o que o 4 quer dizer.",
          },
        },
        {
          k: "texto",
          text: "Uma folha separada, com o nome Regras, costuma ser um bom lugar quando elas passam de duas ou três. Escreva o rótulo por extenso e, se puder, a data da decisão: “reais por hora, desde 12 de março”. Quem abrir a planilha em julho vai saber se o valor ainda é aquele sem ligar para ninguém.",
        },
        {
          k: "texto",
          text: "Vale para tudo o que alguém decidiu e pode decidir de novo: prazo, multa, meta, limite. O rótulo ao lado faz parte da regra, porque um 7 sozinho numa célula não diz se é dia, real ou sócio. Fica dentro da fórmula só o número que nunca muda por decisão, como o 7 de “dias por semana” ou o 100 de uma porcentagem.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "qual-numero-sai-da-formula",
            title: "Qual número sai da fórmula?",
            level: "pratica",
            prompt:
              "Quatro fórmulas da rede têm um número escrito dentro. Três estão bem assim. Em qual delas o número deveria ir para uma célula com rótulo?",
            options: [
              {
                text: "`=B2/60`, que passa minutos de uso para horas",
                correct: false,
                feedback: "Uma hora tem 60 minutos por definição. Ninguém vai votar outro valor.",
              },
              {
                text: "`=B2*7`, que passa semanas de curso para dias",
                correct: false,
                feedback: "A semana tem 7 dias, qualquer que seja a regra da rede. Pode ficar.",
              },
              {
                text: "`=B2-7`, que tira o prazo do total de dias fora",
                correct: true,
                feedback:
                  "O prazo de 7 dias foi decidido pela rede e pode passar a 10. O 7 desta fórmula é regra, embora o algarismo seja igual ao da semana.",
              },
              {
                text: "`=B2/2`, que acha a metade da largura de uma parede",
                correct: false,
                feedback: "Metade é dividir por dois. O 2 é da própria conta.",
              },
            ],
            hints: [
              "Pergunte de cada número: a assembleia dos sócios poderia mudá-lo?",
              "Há dois 7 nas opções, e eles não querem dizer a mesma coisa.",
            ],
            explain:
              "É por isso que “procurar e trocar todos os 7” é perigoso: o prazo mudaria, e a semana também. Com o prazo em célula própria, a troca é num lugar só, e nada mais se mexe.",
          },
        },
      ],
    },
    {
      id: "cinco-contas-prontas",
      title: "Cinco contas prontas",
      covers: [
        "an-planilha-que-calcula--cinco-funcoes",
        "an-planilha-que-calcula--ponto-e-virgula",
      ],
      blocks: [
        {
          k: "texto",
          text: "Função é uma conta com nome. Você já usou `CONT.VALORES`. Estas cinco bastam para esta fase:",
        },
        {
          k: "tabela",
          caption: "Funções para começar",
          head: ["Função", "O que devolve", "Cuidado"],
          rows: [
            ["`=SOMA(B2:B9)`", "O total", "Não inclua a própria célula do resultado"],
            [
              "`=MÉDIA(B2:B9)`",
              "Soma dividida pela quantidade de números",
              "Célula vazia não entra na divisão",
            ],
            ["`=MÍNIMO(B2:B9)`", "O menor", "Zero digitado conta como número"],
            ["`=MÁXIMO(B2:B9)`", "O maior", "Um erro de digitação aparece aqui"],
            ['`=SE(B2>10;"longo";"curto")`', "Um de dois resultados", "O 10 exato cai em “curto”"],
          ],
        },
        {
          k: "texto",
          text: "O que vai entre os parênteses são os argumentos, separados por ponto e vírgula. `SE` tem três: a pergunta, o que responder quando for verdade e o que responder quando não for. Texto dentro de fórmula vai entre aspas; número e endereço, não. Os sinais de comparação são `>`, `<`, `=`, `>=` (maior ou igual), `<=` e `<>` (diferente).",
        },
        {
          k: "texto",
          text: "Leia o `SE` como uma frase: se `B2` for maior que 10, escreva “longo”; se não for, escreva “curto”. E experimente sempre o valor que fica em cima da linha. Com `>`, o 10 exato é “curto”; com `>=`, vira “longo”. Quem decide é a regra da rede, e a diferença só aparece para quem está exatamente ali.",
        },
        {
          k: "texto",
          text: "Por que ponto e vírgula? Porque em português a vírgula já tem serviço: separa os centavos. `=ARRED(B2/C2;1)` divide e arredonda para uma casa decimal. Num arquivo configurado em inglês, o decimal é ponto e os argumentos se separam por vírgula. Uma fórmula copiada de um tutorial pode falhar só por isso, e a configuração regional diz qual dos dois ele espera. No Google, ela fica em Arquivo, Configurações, Localidade; no LibreOffice, em Ferramentas, Opções, Idiomas e localidades.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "o-resumo-da-semana",
            title: "O resumo da semana",
            level: "pratica",
            prompt:
              "A Ilha quer um resumo dos dias que cada ferramenta passou fora. A plaina ainda não voltou, por isso a célula dela está vazia.\n- Em `F1`, a média de dias.\n- Em `F2`, o maior número de dias.\n- Em `F4`, a palavra `ligar` se o maior passou do limite que está em `F3`, ou `esperar` se não passou. Igual ao limite ainda não passou.",
            setup: comDados(
              `ABAS = {"Planilha": tabela(["ferramenta", "dias fora"], ["furadeira", 4], ["escada", 11], ["plaina", None], ["lixadeira", 6], ["betoneira", 3]) | {"D1": "média", "D2": "maior", "D3": "limite", "F3": 10, "D4": "o que fazer"}}
def resumo_da_semana(muda=None): return re.sub("ligar|esperar", lambda m: m[0].lower(), ver("F1 F2 F4", muda), flags=re.I)`,
            ),
            starter: formulas('F1: \nF2: \nF4: =SE(F2>10;"ligar";"")'),
            solution: formulas(
              'F1: =MÉDIA(B2:B6)\nF2: =MÁXIMO(B2:B6)\nF4: =SE(F2>F3;"ligar";"esperar")',
            ),
            tests: [
              {
                name: "a média é 6, o maior é 11, e é preciso ligar",
                hint: "A função da média já deixa a célula vazia de fora. Você não precisa dividir nada.",
                expr: "resumo_da_semana()",
                expect: "'F1 = 6; F2 = 11; F4 = “ligar”'",
              },
              {
                name: "se a escada voltar no limite exato, pode esperar",
                hint: "Aqui a escada ficou 10 dias. A regra diz que igual ao limite ainda não passou.",
                expr: `resumo_da_semana({"B3": 10})`,
                expect: "'F1 = 5,75; F2 = 10; F4 = “esperar”'",
              },
              {
                name: "mudar o limite em F3 muda a decisão",
                hint: "Aqui o limite sobe para 15. Ele não pode estar escrito dentro da fórmula.",
                expr: `resumo_da_semana({"F3": 15})`,
                expect: "'F1 = 6; F2 = 11; F4 = “esperar”'",
              },
            ],
            hints: [
              "As duas primeiras são funções da tabela acima, com o intervalo `B2:B6`.",
              "Em `F4`, compare `F2` com `F3`, e não com 10.",
              '`F4: =SE(F2>F3;"ligar";"esperar")`',
            ],
            explain:
              "A média dividiu 24 por 4, e não por 5, porque a plaina não tem número. Se alguém pusesse 0 no lugar do vazio, a média cairia para 4,8, como se a plaina tivesse voltado no mesmo dia.",
          },
        },
      ],
    },
    {
      id: "a-planilha-reclama",
      title: "Quando a planilha reclama",
      covers: [
        "an-planilha-que-calcula--mensagens-de-erro",
        "an-planilha-que-calcula--nomes-em-duas-linguas",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma célula com `#` e letras maiúsculas é um recado, e ele diz o que procurar. Pior é o zero do Bento, que não reclamou. Leia a mensagem, abra a célula e siga os endereços um a um, como você fez no primeiro exercício. A célula que mostra o erro nem sempre é a culpada: ela pode só ter lido outra que já estava quebrada.",
        },
        {
          k: "tabela",
          caption: "Três fórmulas tortas e o que cada uma mostra",
          head: ["Fórmula", "Mostra", "Por quê"],
          rows: [
            [
              "`=A2/B2`, com `B2` vazia",
              "`#DIV/0!`",
              "Dividir por célula vazia é dividir por zero",
            ],
            ["`=SOM(A2:A3)`", "`#NOME?`", "Não existe função com esse nome"],
            [
              "`=A4*B4`, com “dois” em `B4`",
              "`#VALOR!`",
              "Entrou um texto onde a conta esperava número",
            ],
          ],
        },
        {
          k: "texto",
          text: "Um exemplo de caçada. O total em `C9` mostra `#VALOR!`. Ele soma `C2:C8`, e uma dessas células, a `C6`, também mostra `#VALOR!`. Em `C6` está `=B6*$F$1`. `F1` tem um número. Em `B6` alguém escreveu “três”. Foram quatro passos, e nenhum exigiu adivinhar: cada célula apontou para a seguinte. Corrigida a `B6`, as outras duas se acertam sozinhas.",
        },
        {
          k: "texto",
          text: "Há outros três recados. `#REF!` aparece quando a fórmula apontava para uma célula que foi apagada. `#N/D` diz que algo procurado não foi achado. Referência circular é a fórmula que depende dela mesma, como a soma que inclui a própria célula, e cada programa avisa do seu jeito. Já `###` nem erro é: a coluna está estreita demais para o número. Alargue e ele volta.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "leia-o-recado",
            title: "Leia o recado",
            level: "pratica",
            prompt:
              "Cinco células da planilha de compras pararam de mostrar número. Ligue o que aparece em cada uma ao que você faria primeiro.",
            pairs: [
              { left: "`#DIV/0!` em `=C4/D4`", right: "Ver se `D4` está vazia ou com zero" },
              { left: "`#NOME?` em `=MEDIO(C2:C9)`", right: "Conferir como se escreve a função" },
              {
                left: "`#VALOR!` em `=C6*D6`",
                right: "Procurar uma palavra onde devia haver quantidade",
              },
              {
                left: "`#REF!` numa soma que ontem funcionava",
                right: "Perguntar quem apagou uma coluna",
              },
              { left: "`#####` numa célula de total", right: "Alargar a coluna" },
            ],
            hints: [
              "Comece pela que não é erro de conta nenhum.",
              "`#REF!` vem de “referência”: o endereço para onde a fórmula apontava deixou de existir.",
            ],
            explain:
              "Para o `#REF!`, desfazer a exclusão costuma ser mais rápido que reescrever a fórmula. Nos outros, a mensagem já diz a que célula ir.",
          },
        },
        {
          k: "texto",
          text: "Não esconda o erro antes de entender. Existe uma função que troca qualquer mensagem por um texto ou por zero, a `SEERRO`, e ela aparece na próxima aula com o cuidado que merece. Usada cedo demais, transforma um recado útil num zero mudo, como o do Bento.",
        },
        {
          k: "texto",
          text: "O `#NOME?` tem uma segunda causa: o idioma. `SOMA` e `SUM` são a mesma função, e o arquivo espera uma delas. No Google Planilhas, a lista oficial em português mistura as duas línguas, e há nas configurações uma opção para escolher. O caminho seguro é digitar `=` e as primeiras letras e aceitar a sugestão que aparece: ela traz o nome que aquele programa entende e a ordem dos argumentos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "do-tutorial-para-a-planilha",
            title: "Do tutorial para a planilha",
            level: "pratica",
            prompt:
              "Você achou três fórmulas num tutorial em inglês, para um arquivo configurado em inglês. Reescreva para um arquivo em português do Brasil: nome da função, separador e vírgula decimal.",
            lang: "texto",
            template: `=ROUND(B2/C2,1)
={{1}}(B2/C2{{2}}1)

=AVERAGE(B2:B9)
={{3}}(B2:B9)

=IF(B2>1.5,"longo","curto")
={{4}}(B2>{{5}}{{6}}"longo";"curto")`,
            blanks: [
              { accept: ["ARRED"], ignoreCase: true },
              { accept: [";"] },
              { accept: ["MÉDIA", "MEDIA"], ignoreCase: true },
              { accept: ["SE"], ignoreCase: true },
              { accept: ["1,5"] },
              { accept: [";"] },
            ],
            hints: [
              "Os dois-pontos do intervalo não mudam. O que muda é a vírgula que separa argumentos.",
              "`ROUND` arredonda, `AVERAGE` faz a média e `IF` escolhe. As três têm nome em português nesta aula.",
            ],
            explain:
              "A vírgula do tutorial faz dois papéis diferentes nesta conversão: a que separa argumentos vira ponto e vírgula, e o ponto do 1.5 vira vírgula. Trocar tudo de uma vez, com localizar e substituir, estragaria a fórmula.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "o-cifrao-que-prende",
    title: "A multa que se refaz",
    level: "desafio",
    prompt:
      "A direção vai votar hoje o valor da multa, e a planilha precisa se refazer na hora. O valor por dia de atraso está em `F1`.\n- Em `C2`, escreva a multa do primeiro sócio, e leve até `C6` com uma linha só.\n- Em `C7`, some a coluna.\nA fórmula que está lá funciona para o S-1. Rode e veja os outros.",
    setup: comDados(
      `ABAS = {"Planilha": tabela(["sócio", "dias de atraso", "multa"], ["S-1", 3], ["S-2", 0], ["S-3", 10], ["S-4", 1], ["S-5", 6]) | {"A7": "total", "E1": "multa por dia", "F1": 1.5}}`,
    ),
    starter: formulas("C2 até C6: =B2*F1\nC7: "),
    solution: formulas("C2 até C6: =B2*$F$1\nC7: =SOMA(C2:C6)"),
    tests: [
      {
        name: "cada sócio paga os seus dias",
        hint: "Que fórmula ficou em `C3`? Ela aponta para `F1` ou para `F2`?",
        expr: `ver("C2 C3 C4 C5 C6")`,
        expect: "'C2 = 4,5; C3 = 0; C4 = 15; C5 = 1,5; C6 = 9'",
      },
      {
        name: "se a votação der 2 reais por dia, tudo se refaz",
        hint: "O valor da multa não pode estar escrito dentro da fórmula, e o total não pode ser digitado.",
        expr: `ver("C4 C6 C7", {"F1": 2})`,
        expect: "'C4 = 20; C6 = 12; C7 = 40'",
      },
      {
        name: "o total vai do primeiro ao último sócio",
        hint: "Aqui o S-1 tem 1 dia e o S-5, nenhum. A soma precisa ir de `C2` até `C6`.",
        expr: `ver("C7", {"B2": 1, "B6": 0})`,
        expect: "'C7 = 18'",
      },
    ],
    hints: [
      "Ao descer, `B2` precisa virar `B3`, e `F1` precisa continuar `F1`.",
      "O cifrão prende o que vem depois dele: `$F$1`.",
      "`C2 até C6: =B2*$F$1`. O total usa uma das cinco funções, com o intervalo `C2:C6`.",
    ],
    explain:
      "Três coisas foram postas à prova: a fórmula acompanha a linha, a regra mora num lugar só e o total é calculado. Uma multa que sai zero para quem atrasou dez dias não dispara alarme, então faça sempre o teste barato: leia a última célula da coluna e mude um valor para ver o resto se mexer.",
  },
  recap: [
    "Um 10 calculado e um 10 digitado têm a mesma cara. A barra de fórmulas mostra qual é qual.",
    "Ao arrastar, os endereços andam. O cifrão prende o que vem logo depois dele.",
    "O que alguém decidiu e pode mudar fica em célula própria, com rótulo.",
    "Célula vazia vale zero na multiplicação e fica de fora da média.",
    "A mensagem de erro diz o que procurar. O zero indevido não diz nada, por isso leia a última linha.",
  ],
};
