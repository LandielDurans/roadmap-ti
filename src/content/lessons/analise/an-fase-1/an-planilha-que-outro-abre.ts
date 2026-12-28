import type { Lesson } from "@/domain/lesson";
import { comDados, formulas } from "../planilha";

export const lesson: Lesson = {
  topicId: "an-planilha-que-outro-abre",
  opening:
    "Dora fechou o caixa da casa da Ilha por dois anos, sempre na mesma planilha, e saiu de férias. No terceiro dia Caio avisou que estava tudo certo: a taxa tinha subido de 4 para 5 reais e ele já trocara “em todas as linhas”. No fim do mês faltavam 38 reais. Ele trocou em quase todas. E, numa delas, digitou o resultado por cima da conta. O que a planilha poderia ter feito para isso não acontecer?",
  goal: "No fim você separa entrada, regra, conta e saída, tira os números escondidos das fórmulas, faz a planilha avisar quando falta dado e escreve a instrução para quem nunca a viu.",
  chapters: [
    {
      id: "quatro-lugares-quatro-papeis",
      title: "Quatro lugares, quatro papéis",
      covers: ["an-planilha-que-outro-abre--abas-com-papel"],
      blocks: [
        {
          k: "texto",
          text: "Dora sabia de cor onde se digita e onde não se encosta. Caio via uma grade só, com tudo misturado. A primeira ajuda é dar um lugar para cada tipo de coisa, com nome na aba:",
        },
        {
          k: "tabela",
          caption: "O que mora em cada aba",
          head: ["Aba", "O que tem", "Quem mexe"],
          rows: [
            ["Entrada", "Só o que se digita: quem, o quê, quando", "Todo mundo, todo dia"],
            [
              "Regras",
              "Taxa, prazo, limite, lista de casas, cada um com rótulo",
              "Quem decide a regra",
            ],
            ["Contas", "Só fórmulas", "Quem cuida da planilha"],
            ["Saída", "O que a direção lê: poucos números, com título e período", "Ninguém digita"],
          ],
        },
        {
          k: "diagrama",
          caption:
            "O caminho anda num sentido só. A saída lê as contas, as contas leem a entrada e as regras, e nada volta. Para conferir um número, siga as setas ao contrário.",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "e", label: "Entrada" },
              { id: "r", label: "Regras" },
              { id: "c", label: "Contas", accent: true },
              { id: "s", label: "Saída" },
            ],
            edges: [
              { from: "e", to: "c" },
              { from: "r", to: "c" },
              { from: "c", to: "s" },
            ],
          },
        },
        {
          k: "texto",
          text: "Se a planilha é pequena, quatro abas são exagero. Quatro blocos na mesma aba, separados por uma linha vazia e com o nome escrito em cima, cumprem o mesmo papel. O que não pode é um número digitado no meio de uma coluna de contas.",
        },
        {
          k: "texto",
          text: "A separação também muda o jeito de procurar um erro. Um total estranho na Saída manda você olhar as Contas. Se a fórmula está certa, o problema é um dado na Entrada ou um valor nas Regras, e são dois lugares pequenos. Na planilha antiga de Dora, a mesma dúvida pedia reler sessenta linhas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "mora-no-lugar-errado",
            title: "Mora no lugar errado",
            level: "aquecimento",
            prompt:
              "Estas sete células estão na aba `Contas`, que só deveria ter fórmulas. Marque as que precisam se mudar para outra aba.",
            lang: "texto",
            code: `A2: =Entrada!A2
B2: =Entrada!B2*Regras!$B$2
B9: 4, com o rótulo “taxa por saída”
C2: 12/03/2026, o dia em que Caio devolveu
B8: =SOMA(B2:B7)
E1: “Fechamento de março, para a direção”
E2: =CONT.NÚM(Entrada!B2:B60)`,
            lines: [3, 4, 6],
            hints: [
              "Uma fórmula que lê outra aba está no lugar certo: é para isso que `Contas` serve.",
              "Procure uma regra, um dado digitado e um texto feito para quem vai ler.",
            ],
            explain:
              "O 4 vai para `Regras`, a data para `Entrada` e o título para `Saída`. A célula `E2` engana, porque é um número só e parece resultado. Mas é uma conta: a `Saída` pode mostrá-la com `=Contas!E2`.",
          },
        },
      ],
    },
    {
      id: "o-quatro-que-se-esconde",
      title: "O 4 que se esconde",
      covers: ["an-planilha-que-outro-abre--numero-escondido"],
      blocks: [
        {
          k: "texto",
          text: "A taxa de 4 reais estava dentro das fórmulas: `=B2*4`, `=B3*4`, e assim por sessenta linhas. Mudar a regra virou uma caçada, e na caçada sempre sobra um. Com a taxa numa célula rotulada da aba `Regras`, a fórmula passa a ser `=B2*Regras!$B$2`. O endereço com cifrão você já conhece; o nome da aba na frente, também.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "a-taxa-sai-da-formula",
            title: "A taxa sai da fórmula",
            level: "aquecimento",
            prompt:
              "Na aba `Contas`, a coluna B tem quantas vezes cada sócio pegou ferramentas no mês. A aba `Regras` tem a taxa por saída em `B2`. Reescreva `C2` até `C4` para que nenhuma fórmula tenha a taxa digitada, e ponha em `C6` a soma das três.",
            setup: comDados(
              `ABAS = {"Contas": tabela(["sócio", "saídas", "taxa"], ["Ana", 3, "=B2*4"], ["Bento", 5, "=B3*4"], ["Caio", 2, "=B4*4"]) | {"A6": "total"}, "Regras": tabela(["regra", "valor"], ["taxa por saída", 4])}`,
            ),
            starter: formulas("C2 até C4: =B2*4\nC6: "),
            solution: formulas("C2 até C4: =B2*Regras!$B$2\nC6: =SOMA(C2:C4)"),
            tests: [
              {
                name: "com a taxa de hoje, nada muda",
                hint: "Ana pegou 3 ferramentas a 4 reais. Se as de baixo saíram 0, a célula da taxa andou ao arrastar.",
                expr: `ver("C2 C3 C4 C6")`,
                expect: "'C2 = 12; C3 = 20; C4 = 8; C6 = 40'",
              },
              {
                name: "mudar a taxa em um lugar muda tudo",
                hint: "Aqui a taxa em `Regras!B2` passa a 5. Quem não mudou ainda tem o 4 escondido.",
                expr: `ver("C2 C3 C4 C6", {"Regras!B2": 5})`,
                expect: "'C2 = 15; C3 = 25; C4 = 10; C6 = 50'",
              },
            ],
            hints: [
              "Troque o 4 pelo endereço da célula em que ele mora, com o nome da aba na frente.",
              "`C2 até C4: =B2*Regras!$B$2`",
            ],
            explain:
              "Caio teria mudado uma célula, e os 38 reais não faltariam. Some a isso um rótulo ao lado (“taxa por saída, desde abril”), e quem abrir a planilha em agosto sabe que valor vale e desde quando.",
          },
        },
        {
          k: "texto",
          text: "Para achar os escondidos numa planilha que já existe, use a busca do programa com a opção de procurar dentro das fórmulas. Digite o próprio número ou `*4`. No Excel, escreva `~*4`, porque lá o asterisco sozinho quer dizer “qualquer coisa”. Depois leia cada achado, porque nem todo número igual é a mesma regra.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "que-sete-e-o-prazo",
            title: "Qual 7 é o prazo?",
            level: "pratica",
            prompt:
              "O prazo da rede vai passar de 7 para 10 dias. A busca pelo 7 achou seis fórmulas. Entre aspas está o título de cada coluna. Marque as que usam o prazo e precisam passar a ler a aba `Regras`.",
            lang: "texto",
            code: `“situação”: =SE(B2>7;"atrasado";"em dia")
“semanas fora”: =B2/7
“devolver até”: =A2+7
“início do semestre”: =DATA(2026;7;1)
“dias de atraso”: =MÁXIMO(B2-7;0)
“fim do código”: =DIREITA(D2;7)`,
            lines: [1, 3, 5],
            hints: [
              "Leia o título da coluna e pergunte: se o prazo fosse 10, esta conta mudaria?",
              "Uma semana continua com sete dias, e julho continua sendo o mês 7.",
            ],
            explain:
              "Localizar e substituir todos os 7 por 10 jogaria o semestre para outubro e daria semanas de dez dias. O 7 da semana pode continuar na fórmula, porque ninguém vai decidir mudá-lo. Número de regra é o que uma reunião pode alterar.",
          },
        },
        {
          k: "texto",
          text: "Regra com limite também cabe em células. A taxa da Ilha nunca passa de 20 reais por mês, e o menor de dois valores resolve: `=MÍNIMO(B2*Regras!$B$2;Regras!$B$3)`. Quem pegou nove ferramentas deveria 36 e paga 20. Quem pegou três paga 12, que já é menor que o limite.",
        },
        {
          k: "texto",
          text: "Há uma armadilha em mudar a célula da regra: ela muda também o passado. Se a taxa subiu em abril e você troca o 4 por 5, o fechamento de março, já pago, passa a mostrar 5. Quando a regra tem data, guarde uma linha para cada valor, com o dia em que ele começou a valer, e busque o valor pela data da saída. É a tabela de faixas da aula anterior: a data cai entre dois começos, e vale o mais recente.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "ordenar",
            id: "arrumar-sem-quebrar",
            title: "Arrumar sem quebrar",
            level: "pratica",
            prompt:
              "Você vai tirar os números escondidos da planilha de Dora, que a casa usa toda semana. Ponha os passos na ordem que permite descobrir se algo quebrou.",
            items: [
              "Fazer uma cópia do arquivo e trabalhar só nela",
              "Anotar os totais que a planilha mostra hoje",
              "Buscar dentro das fórmulas e listar cada número que é regra",
              "Criar na aba Regras uma célula com rótulo para cada um",
              "Trocar os números das fórmulas pelos endereços dessas células",
              "Comparar os totais novos com os anotados, que devem ser iguais",
              "Mudar uma regra de propósito e ver se todos os totais acompanham",
            ],
            hints: [
              "Para saber se quebrou, você precisa de algo anotado antes de mexer.",
              "A fórmula só pode apontar para uma célula que já existe.",
            ],
            explain:
              "Os dois últimos passos testam coisas diferentes. Totais iguais mostram que nada quebrou. Mudar uma regra mostra que não sobrou número escondido, porque um 4 esquecido dá o total certo enquanto a taxa for 4.",
          },
        },
      ],
    },
    {
      id: "vazio-com-cara-de-zero",
      title: "O vazio com cara de zero",
      covers: ["an-planilha-que-outro-abre--entrada-vazia"],
      blocks: [
        {
          k: "texto",
          text: "Bento ainda não teve as saídas anotadas. A célula dele está vazia, e a fórmula de cima não reclama:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma conta que inventa um zero",
          code: `C2 até C5: =MÍNIMO(B2*Regras!$B$2;Regras!$B$3)
C7: =MÉDIA(C2:C5)`,
          output: `  | A     | B      | C
1 | sócio | saídas | taxa
2 | Ana   | 3      | 12
3 | Bento |        | 0
4 | Caio  | 9      | 20
5 | Dora  | 0      | 0
6 |       |        |
7 |       |        | 8`,
        },
        {
          k: "texto",
          text: "Dora não pegou nada, e o zero dela é um fato. O de Bento é um palpite do programa, que trata célula vazia como zero nas contas. A média de 8 reais conta os dois. A saída é perguntar primeiro se há dado, e deixar vazio o que é vazio:",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Vazio continua vazio",
          code: `C2 até C5: =SE(B2="";"";MÍNIMO(B2*Regras!$B$2;Regras!$B$3))
C7: =MÉDIA(C2:C5)`,
          notes: [
            {
              from: 1,
              text: "Aspas sem nada dentro são um texto vazio. A primeira dupla pergunta se B2 está vazia; a segunda é o que se mostra nesse caso.",
            },
          ],
          output: `  | A     | B      | C
1 | sócio | saídas | taxa
2 | Ana   | 3      | 12
3 | Bento |        |
4 | Caio  | 9      | 20
5 | Dora  | 0      | 0
6 |       |        |
7 |       |        | 10,6667`,
        },
        {
          k: "texto",
          text: "A média agora é de três pessoas, e a célula em branco chama atenção. Numa lista de sessenta linhas, porém, ninguém vê um buraco. Por isso ponha também um aviso em palavras, numa célula à parte, que apareça quando houver menos dados que sócios. Depois teste de propósito: apague uma entrada, ponha zero, ponha um texto, ponha 9000.",
        },
        {
          k: "texto",
          text: "Cada teste mostra uma coisa. O texto, como “três”, dá `#VALOR!`, e isso é bom: o erro aparece. O 9000 passa sem reclamar e paga o máximo, como se fosse um mês cheio. Para esse, a conta não basta, e é preciso impedir na entrada, assunto do próximo capítulo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "vazio-nao-e-zero",
            title: "Quem ainda não informou",
            level: "pratica",
            prompt:
              "Cada hora de mutirão dá um desconto na anuidade: a aba `Regras` tem o desconto por hora em `B2` e o desconto máximo em `B3`. Bento ainda não informou as horas.\n- Em `C2` até `C5`, calcule o desconto. Quem não informou fica com a célula em branco. Quem informou zero fica com 0.\n- Em `C7`, conte quantos faltam informar.",
            setup: comDados(
              `ABAS = {"Contas": tabela(["sócio", "horas", "desconto"], ["Ana", 4], ["Bento"], ["Caio", 12], ["Dora", 0]) | {"A7": "faltam informar"}, "Regras": tabela(["regra", "valor"], ["desconto por hora", 5], ["desconto máximo", 40])}`,
            ),
            starter: formulas("C2 até C5: =MÍNIMO(B2*Regras!$B$2;Regras!$B$3)\nC7: "),
            solution: formulas(
              'C2 até C5: =SE(B2="";"";MÍNIMO(B2*Regras!$B$2;Regras!$B$3))\nC7: =CONTAR.VAZIO(B2:B5)',
            ),
            tests: [
              {
                name: "Bento fica em branco, e Dora fica com zero",
                hint: "Uma célula em branco aparece aqui como `“”`. O zero de Dora foi informado, e continua.",
                expr: `ver("C2 C3 C4 C5")`,
                expect: "'C2 = 20; C3 = “”; C4 = 40; C5 = 0'",
              },
              {
                name: "a contagem de quem falta acompanha",
                hint: "Quando Bento informa, falta ninguém. Quando Ana e Caio ficam sem dado, faltam três. Zero hora não é falta.",
                expr: `" / ".join([ver("C7"), ver("C7", {"B3": 6}), ver("C7", {"B2": None, "B4": None})])`,
                expect: "'C7 = 1 / C7 = 0 / C7 = 3'",
              },
              {
                name: "o desconto continua seguindo a aba Regras",
                hint: "Aqui cada hora passa a valer 10, com máximo de 60.",
                expr: `ver("C2 C3 C4", {"Regras!B2": 10, "Regras!B3": 60})`,
                expect: "'C2 = 40; C3 = “”; C4 = 60'",
              },
            ],
            hints: [
              'Envolva a conta que já existe: `=SE(B2="";"";…)`.',
              "Para a contagem, olhe a coluna B, a que se digita. Uma função que você já viu conta células vazias.",
            ],
            explain:
              "Contar os vazios na coluna C também funcionaria hoje, mas dependeria de ninguém mexer nas fórmulas. O que falta é entrada, então conte na entrada.",
          },
        },
      ],
    },
    {
      id: "so-entra-o-que-existe",
      title: "Só entra o que existe",
      covers: [
        "an-planilha-que-outro-abre--lista-que-so-aceita",
        "an-planilha-que-outro-abre--proteger",
      ],
      blocks: [
        {
          k: "texto",
          text: "Caio escreveu “centro” numa linha e “Centro ” com espaço em outra. O resumo por casa passou a ter uma casa a mais. A validação evita isso: você marca as células e diz o que elas aceitam. Uma lista com as cinco casas, um número inteiro a partir de zero, uma data dentro do ano. No Google Planilhas e no LibreOffice, fica no menu Dados. Aponte a lista para a aba `Regras`, onde as casas estão escritas uma vez só.",
        },
        {
          k: "texto",
          text: "Você escolhe também o que acontece com quem digita outra coisa. No LibreOffice, `Parar` recusa e volta ao que estava na célula; `Aviso` pergunta e deixa a pessoa seguir. Recuse quando não existe exceção, como o nome da casa. Avise quando ela pode existir, como um empréstimo de 40 dias: estranho, mas talvez verdadeiro.",
        },
        {
          k: "texto",
          text: "Ela tem um limite que a própria ajuda do LibreOffice avisa: a regra vale para o que se digita. O que foi colado, arrastado ou já estava lá passa direto. Depois de colar um bloco, vá em Ferramentas, Detetive, Marcar dados inválidos, ou conte com `CONT.SE` quantas células têm um nome fora da lista.",
        },
        {
          k: "texto",
          text: "Proteger é outra coisa: impede que se escreva numa célula. Tranque as fórmulas e deixe livres só as de digitar. No LibreOffice e no Excel, todas as células já nascem marcadas como protegidas, e a marca só passa a valer quando você protege a aba. Desmarque antes as de entrada, ou ninguém consegue digitar nada. No Google Planilhas, o caminho é Dados, Proteger páginas e intervalos, e há uma opção mais leve, que só mostra um aviso a quem for editar.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Tranca de porta de armário",
          text: "Proteger evita acidente, e não curiosidade. Quem recebe o arquivo pode ler tudo e fazer uma cópia sem tranca. A ajuda do Google diz com todas as letras que isso não deve ser usado como segurança. Dado que a pessoa não pode ver, como documento e telefone de sócio, não vai no arquivo. E anote a senha onde alguém de confiança a ache: planilha que ninguém consegue corrigir morre na primeira mudança de regra.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "a-casa-que-nao-existe",
            title: "A casa que não existe",
            level: "pratica",
            prompt:
              "A coluna de casas só aceita as cinco da lista, e mesmo assim apareceu “Barra velha” em três linhas. Quais destas explicações são possíveis? Marque todas.",
            options: [
              {
                text: "Alguém colou um bloco de linhas que veio de outra planilha",
                correct: true,
                feedback: "Colar não passa pela regra. É a porta mais usada para isso.",
              },
              {
                text: "As três linhas já estavam lá quando a regra foi criada",
                correct: true,
                feedback: "A regra confere o que se digita daí em diante, e não o que já existe.",
              },
              {
                text: "Uma pessoa digitou o nome devagar, e a regra não percebeu",
                correct: false,
                feedback:
                  "O que é digitado passa pela conferência quando você aperta Enter, sem pressa nenhuma.",
              },
              {
                text: "O nome entrou na lista da aba `Regras`, e ninguém lembra",
                correct: true,
                feedback:
                  "Se a lista mudou, a regra aceita. Vale olhar: talvez a casa exista mesmo, com outro nome.",
              },
            ],
            hints: [
              "Pense nos caminhos que levam texto até uma célula sem ninguém digitar nela.",
              "São três. A errada fala de como a pessoa digita.",
            ],
            explain:
              "A validação diminui muito o erro e não substitui a conferência. O teste é barato: conte por casa, some as cinco e compare com o total de linhas. Se faltar, há nome fora da lista.",
          },
        },
      ],
    },
    {
      id: "e-se-a-taxa-fosse-outra",
      title: "E se a taxa fosse outra?",
      covers: ["an-planilha-que-outro-abre--e-se"],
      blocks: [
        {
          k: "texto",
          text: "Com as regras em células, a planilha passa a responder a perguntas que ninguém tinha feito. A direção quer saber quanto entraria com outro limite. Mude a célula, leia a saída e anote. Os cinco sócios da Ilha pegaram 3, 9, 0, 4 e 2 ferramentas:",
        },
        {
          k: "tabela",
          caption: "Cenários do mês, com uma mudança em cada linha",
          head: ["Cenário", "Taxa por saída", "Máximo no mês", "Total"],
          rows: [
            ["Hoje", "4", "20", "56"],
            ["Máximo maior", "4", "25", "61"],
          ],
        },
        {
          k: "texto",
          text: "Só quem pegou nove ferramentas sentiu a mudança: passou de 20 para 25. Anote o que mudou em cada linha e volte ao valor de hoje no fim, ou o cenário vira a regra por esquecimento. O LibreOffice e o Excel têm um gerenciador que guarda cenários com nome; uma tabelinha à mão já resolve.",
        },
        {
          k: "texto",
          text: "Mude uma coisa de cada vez. Se a taxa e o máximo mudam juntos, o total sobe e ninguém sabe qual das duas mudanças pesou. Para ver as duas, faça três linhas: só a primeira, só a segunda e as duas juntas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "e-se-fosse-cinco",
            title: "E se fosse 5?",
            level: "pratica",
            prompt:
              "Com as mesmas saídas (3, 9, 0, 4 e 2), a taxa sobe para 5 reais por saída, e o máximo continua em 20 reais por mês para cada sócio. Quanto entra no total?",
            answer: 65,
            tolerance: 0,
            unit: "reais",
            hints: ["Calcule sócio por sócio e corte em 20 quem passar.", "15, 20, 0, 20 e 10."],
            explain:
              "Quem aplica 25% de aumento sobre 56 acha 70 e se engana: a taxa subiu um quarto, e a arrecadação, só 16%. O limite segura quem pega muito. É para isso que se refaz a conta inteira em vez de esticar o total.",
          },
        },
        {
          k: "texto",
          text: "Falta dizer o que a planilha não sabe. Ela calcula 65 com as saídas do mês passado. Se a taxa maior fizer alguém pegar menos ferramentas, o total será outro. Leve o cenário com essa frase junto: “supondo que ninguém mude o que faz”.",
        },
      ],
    },
    {
      id: "a-primeira-aba-fala",
      title: "A primeira aba fala por você",
      covers: [
        "an-planilha-que-outro-abre--cor-e-comentario",
        "an-planilha-que-outro-abre--instrucao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Cor ajuda quando tem um significado só e está escrito qual é. Um fundo para célula de digitar, outro para célula de regra, nenhum para fórmula. Ponha a legenda na primeira aba e repita a informação em palavras, porque há quem não distinga duas cores e há quem imprima em preto e branco. Comentário de célula serve para a decisão, como “máximo combinado na reunião de março”. Repetir em palavras o que a fórmula faz não ajuda ninguém. E evite célula mesclada: ela atrapalha filtro, ordenação e quem usa leitor de tela, o programa que lê a planilha em voz alta.",
        },
        {
          k: "texto",
          text: "Na primeira aba vão cinco linhas: para que serve, onde digitar, onde mudar a regra, onde ler o resultado e quem procurar. Uma sexta, com a data da última mudança de regra e o que mudou, evita a pergunta de sempre. Caio teria lido isso em um minuto.",
        },
        {
          k: "texto",
          text: "Escreva pensando em quem está com pressa. “Preencha os dados” não diz onde. “Aba Entrada, uma linha por saída” diz. Dê o nome da aba, da célula ou da cor, e evite explicar como as contas funcionam: quem precisa disso vai abrir a aba Contas. Se a instrução passar de cinco linhas, desconfie da planilha antes de cortar o texto.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "texto",
            id: "cinco-linhas-para-o-caio",
            title: "Cinco linhas para o Caio",
            level: "pratica",
            prompt:
              "Escreva a instrução que vai na primeira aba do fechamento da casa da Ilha. A planilha tem as abas Entrada, Regras, Contas e Saída, e calcula a taxa que cada sócio deve no mês. Quem responde por ela é Dora. Escreva cinco linhas, começando por estes nomes: `Serve para:`, `Digite em:`, `Mude a regra em:`, `Leia em:` e `Procure:`.",
            starter:
              "Serve para: controle\nDigite em:\nMude a regra em:\nLeia em:\nProcure: quem fez",
            rules: [
              {
                name: "Serve para: diz o que a planilha calcula",
                must: [
                  "^[\\W\\d]{0,6}serve para[\\s*]*:[\\s*]*(?![\\W\\d]{0,6}(?:digite em|mude a regra|leia em|procure)).*(tax|mensalid|contas? d|quanto|fechar o caixa|cobr|val(or|ores)|dev(e|er|em|ido)|pag|arrecad|receb|acert)",
                ],
                fix: "Na linha `Serve para:`, diga o que sai dela: a taxa que cada sócio deve no mês.",
              },
              {
                name: "Digite em: aponta a aba de digitar",
                must: [
                  "^[\\W\\d]{0,6}digite em[\\s*]*:[\\s*]*(?![\\W\\d]{0,6}(?:digite em|mude a regra|leia em|procure)).*entrada",
                ],
                mustNot: [
                  "n[ãa]o\\s+(se\\s+)?(digit|escrev|preench|mex|toqu|alter)\\p{L}*\\s+(nada\\s+)?(na|em|a)\\s+(aba\\s+)?.?entrada",
                  "^[\\W\\d]{0,6}digite em[\\s*]*:[\\s*]*.*(?:n[ãa]o|nunca|jamais)\\s+(?:na|em|a)\\s+(?:aba\\s+)?.?entrada",
                ],
                fix: "Diga em que aba a pessoa digita. É a que só tem dado digitado.",
              },
              {
                name: "Mude a regra em: aponta a aba das regras",
                must: [
                  "^[\\W\\d]{0,6}mude a regra em[\\s*]*:[\\s*]*(?![\\W\\d]{0,6}(?:digite em|mude a regra|leia em|procure)).*regras?",
                ],
                mustNot: [
                  "n[ãa]o\\s+(se\\s+)?(mud|digit|escrev|mex|toqu|alter)\\p{L}*\\s+(nada\\s+)?(na|em|a)\\s+(aba\\s+)?.?regras",
                  "^[\\W\\d]{0,6}mude a regra em[\\s*]*:[\\s*]*.*(?:n[ãa]o|nunca|jamais)\\s+(?:na|em|a)\\s+(?:aba\\s+)?.?regras?",
                ],
                fix: "Diga em que aba ficam a taxa e o máximo.",
              },
              {
                name: "Leia em: aponta a aba do resultado",
                must: [
                  "^[\\W\\d]{0,6}leia em[\\s*]*:[\\s*]*(?![\\W\\d]{0,6}(?:digite em|mude a regra|leia em|procure)).*sa[íi]da",
                ],
                mustNot: [
                  "^[\\W\\d]{0,6}leia em[\\s*]*:[\\s*]*.*(?:n[ãa]o|nunca|jamais)\\s+(?:na|em|a)\\s+(?:aba\\s+)?.?sa[íi]da",
                ],
                fix: "Diga em que aba está o resultado pronto para ler.",
              },
              {
                name: "Procure: tem o nome de alguém",
                must: ["^[\\W\\d]{0,6}procure[\\s*]*:[\\s*]*.*dora"],
                fix: "Dê o nome de quem responde pela planilha. “Quem fez” não ajuda quem chegou agora.",
              },
            ],
            model:
              "Serve para: calcular a taxa que cada sócio da Ilha deve no mês.\nDigite em: aba Entrada, só nas células amarelas (sócio, dia e quantas ferramentas). Não escreva em Contas.\nMude a regra em: aba Regras, células B2 (taxa por saída) e B3 (máximo no mês). Última mudança: 3 de abril.\nLeia em: aba Saída. Se aparecer “falta dado”, volte à Entrada e complete.\nProcure: Dora, na casa da Ilha, às terças.",
            hints: [
              "Imagine Caio na frente da planilha, às oito da noite, sem poder ligar para ninguém.",
              "Em cada linha, dê o nome da aba. Se puder, dê também a célula ou a cor.",
            ],
            explain:
              "A plataforma confere só se cada linha aponta para o lugar certo. O teste de verdade é outro: entregue a planilha a alguém, diga apenas “registre uma devolução” e olhe sem ajudar. Onde a pessoa parar, mude a planilha, e não a explicação que você daria de boca.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "numero-escondido",
    title: "A multa que a direção pode mudar",
    level: "desafio",
    prompt:
      "Alguém escreveu a regra da multa dentro das fórmulas da aba `Contas`. Faça as contas lerem a aba `Regras`, que tem a tolerância em dias em `B2`, a multa por dia em `B3` e o teto em `B4`. A regra completa é:\n- Atraso até a tolerância, inclusive, não paga nada.\n- Passou da tolerância, paga por todos os dias de atraso, inclusive os da tolerância.\n- Ninguém paga mais que o teto.\n- Sócio sem dias preenchidos fica com a multa em branco.\nEscreva as fórmulas em `C2` até `C5`. Em `C7`, mostre `completo` se todo sócio tem os dias preenchidos e `falta dado` se não. Zero dia é um dado.",
    setup: comDados(
      `ABAS = {"Contas": tabela(["sócio", "dias de atraso", "multa"], ["S-1", 2, "=SE(B2>2;B2*1,5;0)"], ["S-2", 3, "=SE(B3>2;B3*1,5;0)"], ["S-3", 30, "=SE(B4>2;B4*1,5;0)"], ["S-4", 10, "=SE(B5>2;B5*1,5;0)"]) | {"A7": "situação"}, "Regras": tabela(["regra", "valor"], ["tolerância em dias", 2], ["multa por dia", 1.5], ["teto", 30])}`,
    ),
    starter: formulas("C2 até C5: =SE(B2>2;B2*Regras!B3;0)\nC7: "),
    solution: formulas(
      'C2 até C5: =SE(B2="";"";SE(B2>Regras!$B$2;MÍNIMO(B2*Regras!$B$3;Regras!$B$4);0))\nC7: =SE(CONTAR.VAZIO(B2:B5)=0;"completo";"falta dado")',
    ),
    tests: [
      {
        name: "a multa segue a regra de hoje",
        hint: "S-1 está no limite exato da tolerância e não paga. S-3 daria 45, acima do teto.",
        expr: `ver("C2 C3 C4 C5")`,
        expect: "'C2 = 0; C3 = 4,5; C4 = 30; C5 = 15'",
      },
      {
        name: "mudar a aba Regras muda as multas",
        hint: "Aqui a tolerância passa a 5 dias, a multa a 2 e o teto a 50. Algum número da regra ainda está digitado na fórmula?",
        expr: `ver("C2 C3 C4 C5", {"Regras!B2": 5, "Regras!B3": 2, "Regras!B4": 50})`,
        expect: "'C2 = 0; C3 = 0; C4 = 50; C5 = 20'",
      },
      {
        name: "sem dado, a multa fica em branco; com zero dia, a multa é zero",
        hint: "Aqui o S-2 está sem dias, e o S-4 tem zero. Célula em branco aparece como `“”`.",
        expr: `ver("C3 C5", {"B3": None, "B5": 0})`,
        expect: "'C3 = “”; C5 = 0'",
      },
      {
        name: "a situação avisa quando falta dado",
        hint: "Todos preenchidos, um vazio e um zero: só o do meio é falta.",
        expr: `" / ".join([ver("C7"), ver("C7", {"B4": None}), ver("C7", {"B4": 0})])`,
        expect: "'C7 = “completo” / C7 = “falta dado” / C7 = “completo”'",
      },
    ],
    hints: [
      "Monte por camadas: primeiro o vazio, depois a tolerância, por último o teto. Um `SE` pode ir dentro de outro.",
      "O teto é o menor entre a multa calculada e o limite: `MÍNIMO(B2*Regras!$B$3;Regras!$B$4)`.",
      '`=SE(B2="";"";SE(B2>Regras!$B$2;MÍNIMO(…);0))`, e em `C7` conte os vazios de `B2:B5`.',
    ],
    explain:
      "A direção agora muda a regra em três células, sem abrir uma fórmula. Repare que o texto da regra tinha uma decisão fácil de errar: pagar todos os dias ou só os que passam da tolerância. As duas são razoáveis e dão valores diferentes. Escreva a escolhida ao lado do rótulo, na aba `Regras`.",
  },
  recap: [
    "Entrada, regra, conta e saída em lugares separados, com o caminho num sentido só.",
    "Número que uma reunião pode mudar mora numa célula rotulada, e não dentro da fórmula.",
    "Vazio não é zero: mostre em branco e avise em palavras quantos faltam.",
    "Validação confere o que se digita; o que foi colado passa. Proteção evita acidente, e não guarda segredo.",
    "Um cenário muda uma célula e supõe que ninguém mude de comportamento.",
    "A primeira aba diz para que serve, onde digitar, onde mudar a regra, onde ler e quem procurar.",
  ],
};
