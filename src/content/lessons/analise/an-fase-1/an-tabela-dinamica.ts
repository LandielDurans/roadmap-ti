import type { Lesson } from "@/domain/lesson";
import { campos, comDados } from "../planilha";

/** O resumo da pessoa numa frase, na mesma ordem para quem pôs a casa em linhas ou em colunas. */
const QUADRO = `
def quadro(mais=(), so=None):
    partes = []
    for k, v in resumo(mais, so).items():
        k = k if isinstance(k, tuple) else (k,)
        partes.append(" em ".join(sorted(map(str, k), key=lambda x: x[0].isdigit())) + " = " + (mostrar(v) or "vazio"))
    return "; ".join(sorted(partes, key=lambda p: (p.startswith("total"), p)))
`;

const CONSERTOS = `${QUADRO}
_COL = ("conserto", "casa", "ferramenta", "mês", "situação", "horas")
def linha(*v): return dict(zip(_COL, v))
DADOS = [linha(*l) for l in [
  (1, "Barra", "lixadeira", "2026-02", "feito", 2), (2, "Barra", "extensão", "2026-02", "cancelado", None),
  (3, "Mirante", "lixadeira", "2026-02", "feito", 4), (4, "Mirante", "extensão", "2026-02", "feito", 1),
  (5, "Barra", "lixadeira", "2026-03", "feito", 3), (6, "Barra", "extensão", "2026-03", "feito", 2),
  (7, "Barra", "lixadeira", "2026-03", "em andamento", 1), (8, "Mirante", "extensão", "2026-03", "em andamento", None),
  (9, "Mirante", "lixadeira", "2026-03", "cancelado", 1)]]
`;

export const lesson: Lesson = {
  topicId: "an-tabela-dinamica",
  opening:
    "A gerente da Barra montou um resumo em dois minutos e mandou a novidade para a direção: 52 sócios usaram a casa em março. A direção abriu o cadastro. A Barra tem 31 inscritos. O programa não mostrou erro nenhum, a soma fecha, o quadro está bonito. O que ele contou?",
  goal: "No fim você monta um resumo por casa e por mês preenchendo quatro caixas, escolhe a conta que responde à pergunta, conta pessoas sem repetir e confere o número abrindo as linhas que o formaram.",
  chapters: [
    {
      id: "quatro-caixas-no-lugar-de-trinta-formulas",
      title: "Quatro caixas no lugar de trinta fórmulas",
      covers: ["an-tabela-dinamica--quatro-caixas"],
      blocks: [
        {
          k: "texto",
          text: "Cinco casas e seis meses dão trinta células. Com `CONT.SES` você escreveria trinta contagens e, em julho, mais cinco. A tabela dinâmica faz esse cruzamento sozinha: você diz qual coluna da lista vai para cada caixa, e ela descobre quais casas e quais meses existem. Comece com uma lista curta, de oito empréstimos, para poder conferir tudo com o dedo.",
        },
        {
          k: "tabela",
          caption: "A lista de origem",
          head: ["número", "casa", "sócio", "ferramenta", "mês", "dias", "situação"],
          rows: [
            ["1", "Centro", "Ana", "escada", "2026-02", "3", "devolvido"],
            ["2", "Centro", "Ana", "furadeira", "2026-02", "5", "devolvido"],
            ["3", "Ilha", "Ana", "escada", "2026-02", "2", "devolvido"],
            ["4", "Centro", "Bento", "escada", "2026-03", "7", "devolvido"],
            ["5", "Centro", "Dora", "furadeira", "2026-03", "", "cancelado"],
            ["6", "Ilha", "Caio", "furadeira", "2026-03", "10", "devolvido"],
            ["7", "Ilha", "Caio", "escada", "2026-03", "", "fora"],
            ["8", "Ilha", "Ana", "furadeira", "2026-03", "1", "devolvido"],
          ],
        },
        {
          k: "tabela",
          caption: "As caixas, para a pergunta “quantos empréstimos cada casa fez em cada mês?”",
          head: ["Caixa", "O que ela faz", "Aqui"],
          rows: [
            ["Linhas", "Cada valor diferente vira uma linha do resumo", "`casa`"],
            ["Colunas", "Cada valor diferente abre uma coluna", "`mês`"],
            ["Valores", "O que se calcula em cada cruzamento", "contar `número`"],
            ["Filtro", "Quem nem chega a entrar na conta", "`situação` diferente de cancelado"],
          ],
        },
        {
          k: "codigo",
          lang: "texto",
          title: "As caixas preenchidas e o que sai",
          code: `linhas: casa
colunas: mês
valores: contar número
filtro: situação <> cancelado`,
          output: `Centro / 2026-02: 2
Centro / 2026-03: 1
Ilha / 2026-02: 1
Ilha / 2026-03: 3
total: 7`,
        },
        {
          k: "texto",
          text: "O empréstimo 5, cancelado, sumiu antes da contagem. Por isso o total é 7, e não 8. O sinal `<>` você já conhece dos critérios: quer dizer diferente.",
        },
        {
          k: "texto",
          text: "No Google Planilhas, no LibreOffice e no Excel, marque a lista com o cabeçalho e vá em Inserir, Tabela dinâmica. Aparece um painel com os nomes das colunas, e você os leva para as caixas. A lista precisa estar limpa: um nome em cada coluna, nenhuma linha vazia, nenhuma linha de total no meio. Uma linha de subtotal entraria na conta como se fosse mais um empréstimo.",
        },
        {
          k: "texto",
          text: "Nos exercícios desta página, em vez de arrastar, você escreve uma caixa por linha: o nome dela, dois-pontos e o que vai dentro. Caixa que você não usa fica vazia ou nem aparece. As contas são `contar`, `somar`, `média`, `maior` e `menor`, seguidas do nome da coluna. No filtro, `ou` aceita mais de um valor: `casa = Centro ou Ilha`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "consertos-por-casa-e-mes",
            title: "Consertos por casa e mês",
            level: "aquecimento",
            prompt:
              "A lista agora é a de consertos, com as colunas `conserto` (o número dele), `casa`, `ferramenta`, `mês`, `situação` (feito, em andamento ou cancelado) e `horas`, vazia quando ninguém anotou. A direção quer saber quantos consertos cada casa teve em cada mês, sem os cancelados. O ponto de partida só separa por casa. Complete as caixas.",
            setup: comDados(CONSERTOS),
            starter: campos("linhas: casa\ncolunas: \nvalores: contar conserto\nfiltro: "),
            solution: campos(
              "linhas: casa\ncolunas: mês\nvalores: contar conserto\nfiltro: situação <> cancelado",
            ),
            tests: [
              {
                name: "cada casa em cada mês, sem os cancelados",
                hint: "São duas separações, casa e mês, e um filtro. Conte `conserto`, que está preenchido em toda linha.",
                expr: "quadro()",
                expect:
                  "'Barra em 2026-02 = 1; Barra em 2026-03 = 3; Mirante em 2026-02 = 2; Mirante em 2026-03 = 1; total = 7'",
              },
              {
                name: "um mês novo aparece sem mexer nas caixas",
                hint: "Aqui chegam três consertos de abril, e um deles foi cancelado. O filtro diz quem fica de fora, e não quem entra num mês só.",
                expr: `quadro(so=[linha(20, "Ilha", "lixadeira", "2026-03", "feito", 1), linha(21, "Ilha", "extensão", "2026-04", "em andamento", None), linha(22, "Ilha", "lixadeira", "2026-04", "cancelado", 2), linha(23, "Ilha", "lixadeira", "2026-04", "feito", 2)])`,
                expect: "'Ilha em 2026-03 = 1; Ilha em 2026-04 = 2; total = 3'",
              },
            ],
            hints: [
              "O mês é a segunda separação do quadro. Em que caixa ele entra, se `casa` já está em linhas?",
              "`colunas: mês` e `filtro: situação <> cancelado`",
            ],
            explain:
              "Casa em colunas e mês em linhas daria os mesmos números, com o quadro deitado. Ponha nas linhas o que tem mais valores, porque uma lista comprida se lê melhor de cima para baixo. O mês novo entrou sozinho: é essa a vantagem sobre as trinta fórmulas.",
          },
        },
      ],
    },
    {
      id: "que-conta-ele-escolheu",
      title: "Que conta ele escolheu por você?",
      covers: ["an-tabela-dinamica--contar-somar-media"],
      blocks: [
        {
          k: "texto",
          text: "Volte à lista de empréstimos. O campo `dias` serve para três contas, e as três estão certas, cada uma para a sua pergunta:",
        },
        {
          k: "tabela",
          caption: "O mesmo campo `dias`, na lista de oito empréstimos",
          head: ["Conta", "Centro", "Ilha", "A pergunta que ela responde"],
          rows: [
            ["Somar `dias`", "15", "13", "Quantos dias de empréstimo houve, juntando tudo?"],
            ["Contar `dias`", "3", "3", "Quantos empréstimos têm os dias anotados?"],
            ["Média de `dias`", "5", "4,3", "Quanto dura um empréstimo?"],
            ["Contar `número`", "4", "4", "Quantas linhas há na lista?"],
          ],
        },
        {
          k: "texto",
          text: "Repare na segunda e na quarta linha. A Ilha tem quatro empréstimos e só três com `dias` preenchido, porque um ainda está fora. Contar uma coluna conta as células preenchidas dela. Se a pergunta é “quantos empréstimos?”, conte uma coluna que nunca fica vazia, como o número do empréstimo.",
        },
        {
          k: "texto",
          text: "O programa não espera você decidir. Quando um campo cai em Valores, ele já põe uma conta, e costuma somar o que é número e contar o que é texto. Arraste `número` para lá e pode aparecer 24 na Ilha: é 3 mais 6 mais 7 mais 8, a soma dos números de registro, que não quer dizer nada. O título da coluna entrega a escolha, com palavras como `SUM de número`. Leia esse título antes de ler o resultado, e troque a operação ali mesmo, no campo de valor. Duas pessoas com a mesma lista e as mesmas caixas podem mandar números diferentes só porque uma delas não olhou para isso.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "a-conta-de-cada-pergunta",
            title: "A conta de cada pergunta",
            level: "aquecimento",
            prompt:
              "Na mesma lista, `número` está preenchido em toda linha, e `dias` fica vazio enquanto a ferramenta não volta. Ligue cada pergunta ao que vai na caixa Valores.",
            pairs: [
              { left: "Quantos empréstimos já terminaram?", right: "Contar `dias`" },
              { left: "Quantas vezes alguém levou alguma coisa?", right: "Contar `número`" },
              {
                left: "Quem planeja um conserto deve esperar a ferramenta por quanto tempo?",
                right: "Média de `dias`",
              },
              {
                left: "Juntando todas as saídas, quanto tempo as ferramentas ficaram na rua?",
                right: "Somar `dias`",
              },
              { left: "Qual foi a ausência mais comprida?", right: "Maior valor de `dias`" },
            ],
            hints: [
              "Duas das respostas são contagens. A diferença entre elas é o que acontece com quem ainda está fora.",
              "Uma pergunta fala de um empréstimo típico, e outra, do conjunto inteiro.",
            ],
            explain:
              "As duas contagens se confundem porque dão o mesmo resultado enquanto não falta nada. No dia em que uma ferramenta estiver fora, elas se separam, e quem contou `dias` vai achar que o movimento caiu.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "quanto-leva-um-conserto",
            title: "Quanto leva um conserto?",
            level: "pratica",
            prompt:
              "De volta à lista de consertos (`conserto`, `casa`, `ferramenta`, `mês`, `situação` e `horas`). Quem recebe um sócio com a lixadeira quebrada quer responder: em média, quantas horas leva o conserto de cada ferramenta? Só entram os consertos já feitos, porque os outros têm horas pela metade. Preencha as caixas.",
            setup: comDados(CONSERTOS),
            starter: campos("linhas: casa\nvalores: somar horas\nfiltro: "),
            solution: campos("linhas: ferramenta\nvalores: média horas\nfiltro: situação = feito"),
            tests: [
              {
                name: "a média de horas de cada ferramenta, só com os feitos",
                hint: "Três consertos de lixadeira foram feitos, com 2, 4 e 3 horas. O em andamento e o cancelado têm horas anotadas, e não entram.",
                expr: "quadro()",
                expect: "'extensão = 1,5; lixadeira = 3; total = 2,4'",
              },
              {
                name: "o conserto demorado que chega depois muda a média",
                hint: "Um conserto feito de 9 horas entra na média. Um em andamento, com 20 horas, não.",
                expr: `quadro([linha(30, "Ilha", "extensão", "2026-04", "feito", 9), linha(31, "Ilha", "lixadeira", "2026-04", "em andamento", 20)])`,
                expect: "'extensão = 4; lixadeira = 3; total = 3,5'",
              },
            ],
            hints: [
              "“De cada ferramenta” diz o que vai em linhas. “Em média” diz a conta.",
              "Para deixar só um tipo de situação, o filtro usa o sinal de igual: `situação = feito`.",
            ],
            explain:
              "A soma de horas da lixadeira daria 9, e alguém prometeria ao sócio um dia inteiro. Repare no total: 2,4 não é a média de 1,5 e 3. A linha do total refaz a conta com os cinco consertos, e a lixadeira pesa mais porque tem mais.",
          },
        },
      ],
    },
    {
      id: "gente-nao-e-visita",
      title: "Gente não é visita",
      covers: ["an-tabela-dinamica--gente-distinta", "an-tabela-dinamica--total-que-nao-soma"],
      blocks: [
        {
          k: "texto",
          text: "Agora dá para explicar os 52 sócios da Barra. A gerente pôs `sócio` em Valores, e o programa contou as células preenchidas. Quem foi três vezes entrou três vezes. Ela contou visitas e chamou de sócios.",
        },
        {
          k: "comparacao",
          left: {
            title: "Contar sócio",
            verdict: "neutro",
            text: "Na lista de oito, sem o cancelado: 3 no Centro, 4 na Ilha, 7 no total. São visitas.",
          },
          right: {
            title: "Contar sócio sem repetir",
            verdict: "neutro",
            text: "2 no Centro (Ana e Bento), 2 na Ilha (Ana e Caio), 3 no total. São pessoas.",
          },
        },
        {
          k: "texto",
          text: "O total da direita parece errado. Dois mais dois não dão três. Só que Ana usou as duas casas: ela conta uma vez no Centro, uma vez na Ilha e uma vez só na rede. A soma das partes fecha quando cada linha da lista cai num grupo só e a conta é contar ou somar. Com pessoas sem repetição, média ou porcentagem, em geral não fecha, e está certo que não feche.",
        },
        {
          k: "texto",
          text: "Quando um total não bater com a soma, pergunte primeiro qual foi a conta. Corrigir “na mão”, somando as casas, é pôr de volta a repetição que deu trabalho tirar.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "usaram-as-duas-casas",
            title: "Usaram as duas casas",
            level: "pratica",
            prompt:
              "Um resumo de março cobre só duas casas e conta sócios sem repetir: 26 no Mirante, 19 na Ilha e 38 no total. Quantos sócios usaram as duas casas?",
            answer: 7,
            tolerance: 0,
            unit: "sócios",
            hints: [
              "Some 26 e 19. Quem está sendo contado duas vezes nessa soma?",
              "São 45 na soma e 38 pessoas de verdade.",
            ],
            explain:
              "A diferença entre a soma e o total não é um defeito: é informação. Sete pessoas circulam entre as duas casas, e cada uma foi contada uma vez a mais na soma. A subtração só dá direto o número de pessoas porque são duas casas; com três, alguém pode aparecer três vezes.",
          },
        },
        {
          k: "texto",
          text: "Nem toda ferramenta oferece essa contagem no resumo. No Google Planilhas, ela aparece entre as operações do campo de valor com o nome `COUNTUNIQUE`. Onde não houver, há um caminho em dois passos: com `ÚNICO` (`UNIQUE` no Google), liste os pares de casa e sócio sem repetição numa área livre e, depois, conte essa lista por casa com `CONT.SE`. Para o total da rede, refaça a lista só com a coluna do sócio. Aqui na página, basta terminar a caixa com `sem repetir`, como em `valores: contar ferramenta sem repetir`.",
        },
        {
          k: "texto",
          text: "Para conferir, escolha um nome que você sabe que aparece muitas vezes e siga só ele. Se Ana foi duas vezes ao Centro, o número do Centro não pode mudar quando você apaga, numa cópia, uma das duas linhas dela. Se mudou, o resumo está contando visitas.",
        },
      ],
    },
    {
      id: "porcentagem-de-que",
      title: "Porcentagem de quê?",
      covers: ["an-tabela-dinamica--porcentagem"],
      blocks: [
        {
          k: "texto",
          text: "O campo de valor também pode aparecer como porcentagem. No Google Planilhas, a escolha fica em “Mostrar como”, dentro da caixa de valores. São três possibilidades: da linha, da coluna e do total. O nome diz qual número fica embaixo na divisão. Tome este quadro de retiradas:",
        },
        {
          k: "tabela",
          caption: "Retiradas por casa e mês (números inventados)",
          head: ["Casa", "Janeiro", "Fevereiro", "Total"],
          rows: [
            ["Mirante", "28", "12", "40"],
            ["Serra", "7", "33", "40"],
            ["Total", "35", "45", "80"],
          ],
        },
        {
          k: "lista",
          items: [
            "Da linha: 28 de 40, 70%. Do movimento do Mirante, que parte foi em janeiro?",
            "Da coluna: 28 de 35, 80%. Do movimento de janeiro, que parte foi do Mirante?",
            "Do total: 28 de 80, 35%. De tudo o que saiu nos dois meses, que parte foi no Mirante em janeiro?",
          ],
        },
        {
          k: "texto",
          text: "São três frases verdadeiras sobre a mesma célula, e trocar uma pela outra muda a conversa. “O Mirante concentra 80% das retiradas” só vale para janeiro. Um jeito de não errar é escrever a pergunta começando por “de tudo o que…”: o que vem logo depois é o que fica embaixo.",
        },
        {
          k: "pense",
          question:
            "As porcentagens da linha do Mirante, 70% e 30%, somam 100%. E as porcentagens da coluna, 80% em janeiro e 26,7% em fevereiro: somá-las quer dizer alguma coisa?",
          answer:
            "Não. Cada uma tem um número diferente embaixo: 35 num caso, 45 no outro. Porcentagens da coluna fecham 100% de cima para baixo: 80% do Mirante e 20% da outra casa, dentro de janeiro. Olhar em que direção os 100% fecham é o jeito rápido de descobrir qual das três está na tela.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "fevereiro-da-casa-serra",
            title: "O fevereiro da Serra",
            level: "aquecimento",
            prompt:
              "No quadro acima, do movimento todo da casa Serra nos dois meses, que porcentagem foi em fevereiro? Responda com uma casa decimal.",
            answer: 82.5,
            tolerance: 0.05,
            unit: "%",
            hints: [
              "“Do movimento da casa” diz o que fica embaixo: o total daquela linha.",
              "33 dividido por 40, vezes 100.",
            ],
            explain:
              "Dividir por 45 daria 73,3%, a parte dela dentro de fevereiro. Dividir por 80 daria 41,3%. As três contas saem do mesmo 33, e só a primeira responde o que foi perguntado.",
          },
        },
      ],
    },
    {
      id: "marco-de-que-ano",
      title: "Março de que ano?",
      covers: ["an-tabela-dinamica--agrupar-data"],
      blocks: [
        {
          k: "texto",
          text: 'Na nossa lista o mês já vinha pronto. Em geral vem a data, e a data arrastada crua para as linhas cria uma linha para cada dia. Há duas saídas. Uma é mandar o resumo agrupar por mês: no Google Planilhas, clique com o botão direito numa das datas do resumo e crie a regra de grupo. Só funciona quando a coluna é de datas de verdade, e não de texto com cara de data. A outra é criar na lista uma coluna de mês com `=TEXTO(B2;"AAAA-MM")`, que transforma 5 de março de 2026 em `2026-03`.',
        },
        {
          k: "texto",
          text: "A segunda tem dois méritos. O ano vai junto, então março de 2025 e março de 2026 ficam separados. E a ordem alfabética coincide com a do calendário, o que não acontece com os nomes: abril viria antes de janeiro.",
        },
        {
          k: "texto",
          text: "Sobra o mês que não acabou. No dia 12 de abril, abril tem doze dias de movimento, e o quadro mostra uma queda enorme que não houve. Deixe o mês fora com o filtro ou escreva “até dia 12” no título da coluna.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "marco-dobrou",
            title: "Março dobrou",
            level: "pratica",
            prompt:
              "A lista de retiradas do Centro vai de 1º de março de 2025 a 31 de março de 2026. O resumo por mês mostra perto de 100 retiradas em cada mês e 207 em março. O que você verifica primeiro?",
            options: [
              {
                text: "Se houve mutirão em março, que explique tanta gente a mais na casa",
                correct: false,
                feedback:
                  "Pode até ter havido. Antes de explicar um número, confira se ele existe: a lista tem dois meses de março.",
              },
              {
                text: "Se o resumo juntou os dois meses de março da lista numa linha só",
                correct: true,
                feedback:
                  "Março é o único mês que aparece duas vezes no período. Agrupado só pelo nome, ele recebe os dois anos.",
              },
              {
                text: "Se a caixa Valores está somando os dias em vez de contar retiradas",
                correct: false,
                feedback:
                  "Essa troca mudaria todos os meses, e os outros onze estão no tamanho esperado.",
              },
              {
                text: "Se a lista tem retiradas repetidas, coladas duas vezes no arquivo",
                correct: false,
                feedback:
                  "É a segunda coisa a olhar. Mas só março dobrou, e o período da lista já traz uma explicação mais simples.",
              },
            ],
            hints: [
              "Quantas vezes cada mês do calendário cabe no período da lista?",
              "Escreva os meses com o ano: 2025-03, 2025-04… até 2026-03. São treze.",
            ],
            explain:
              "Com o mês escrito como `2025-03` e `2026-03`, o resumo teria treze linhas em vez de doze, e nenhuma com 207. Março chamou atenção por ser o único em dobro. Numa lista de dois anos completos, todos dobrariam por igual, e ninguém desconfiaria.",
          },
        },
      ],
    },
    {
      id: "abra-a-celula-antes-de-enviar",
      title: "Abra a célula antes de enviar",
      covers: ["an-tabela-dinamica--abrir-a-celula", "an-tabela-dinamica--atualizar"],
      blocks: [
        {
          k: "texto",
          text: "Atrás de cada célula do resumo há linhas da lista. No Google Planilhas e no Excel, um clique duplo na célula cria uma aba nova só com elas. No LibreOffice, selecione a célula e vá em Dados, Esquema, Mostrar detalhes. Abra três: a maior, a menor e a que mais surpreender. É ali que aparecem o registro de teste, o repetido e a casa escrita de outro jeito. Se ninguém consegue abrir um número até chegar aos casos, ele ainda não está pronto para sair.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "a-celula-aberta",
            title: "A célula aberta",
            level: "pratica",
            prompt:
              "O resumo dizia “Barra, março: 7 retiradas”. Você clicou duas vezes na célula e apareceu esta aba. Marque as linhas que não deveriam ter sido contadas. Se um registro estiver repetido, marque a segunda aparição dele.",
            lang: "texto",
            code: `número | casa  | sócio | ferramenta | saiu       | situação
41     | Barra | Caio  | escada     | 02/03/2026 | devolvido
42     | Barra | TESTE | escada     | 02/03/2026 | devolvido
47     | Barra | Dora  | lixadeira  | 09/03/2026 | devolvido
51     | Barra | Ana   | escada     | 14/03/2026 | fora
47     | Barra | Dora  | lixadeira  | 09/03/2026 | devolvido
55     | Barra | Caio  | escada     | 16/03/2026 | devolvido
58     | Barra | Dora  | lixadeira  | 23/03/2026 | fora`,
            lines: [3, 6],
            hints: [
              "Um sócio pode voltar e pegar a mesma ferramenta. O que não pode se repetir é o número da retirada.",
              "Há uma linha que não é de ninguém e um número que aparece duas vezes.",
            ],
            explain:
              "Caio levou a escada duas vezes, com números e dias diferentes: são duas retiradas. A de número 47 é a mesma linha colada em dobro. Sem ela e sem o teste, a Barra teve 5 retiradas. O conserto se faz na lista, e nunca digitando 5 por cima do resumo.",
          },
        },
        {
          k: "texto",
          text: "Falta saber se o resumo está lendo a lista de hoje. No Google Planilhas ele se refaz quando as células mudam. No LibreOffice, não: é preciso mandar atualizar, com o botão direito sobre a tabela. No Excel, depende da versão: as mais novas ganharam uma atualização automática, que pode estar desligada. Na dúvida, mande atualizar. Os dois casos têm o mesmo ponto fraco, o intervalo. Se você marcou até a linha 200 e a lista cresceu para 248, as 48 novas podem ficar fora sem nenhum aviso.",
        },
        {
          k: "texto",
          text: "A conferência cabe numa fórmula. Conte a lista com `CONT.VALORES` numa coluna sempre preenchida e compare com o total geral do resumo. Lembre que o cabeçalho é uma célula preenchida e que o filtro tira linhas de propósito.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "quantas-ficaram-fora",
            title: "Quantas ficaram fora?",
            level: "pratica",
            prompt:
              "`=CONT.VALORES(A:A)` conta a coluna A inteira, com o cabeçalho, e devolve 249. O resumo filtra os cancelados, que são 11, e mostra 229 no total geral. Quantas linhas da lista ficaram fora do resumo sem ninguém ter mandado?",
            answer: 8,
            tolerance: 0,
            unit: "linhas",
            hints: [
              "Primeiro descubra quantas linhas de dados a lista tem. O cabeçalho não é um empréstimo.",
              "São 248 empréstimos. Tirando os 11 cancelados, o resumo deveria mostrar 237.",
            ],
            explain:
              "Oito linhas entraram na lista depois de o intervalo ter sido marcado. São poucas, e o quadro continua parecido com o do mês passado: por isso a conta é necessária. Ajuste o intervalo de origem, atualize e compare de novo.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "gente-e-nao-visita",
    title: "Quantas pessoas, afinal?",
    level: "desafio",
    prompt:
      "Chegou a sua vez de responder à direção: quantos sócios diferentes usaram cada casa? A lista tem as colunas `casa`, `sócio`, `situação` (devolvido, fora ou cancelado) e `dias`.\n- O resumo separa por casa, e só por casa.\n- Cada sócio conta uma vez em cada casa que usou.\n- Pedido cancelado não é uso. Quem ainda está com a ferramenta usou a casa.",
    setup: comDados(`${QUADRO}
_COL = ("casa", "sócio", "situação", "dias")
def linha(*v): return dict(zip(_COL, v))
DADOS = [linha(*l) for l in [
  ("Barra", "S-1", "devolvido", 3), ("Barra", "S-1", "devolvido", 5), ("Barra", "S-2", "cancelado", None),
  ("Centro", "S-1", "fora", None), ("Centro", "S-3", "devolvido", 7), ("Centro", "S-4", "cancelado", None),
  ("Centro", "S-3", "devolvido", 2), ("Barra", "S-5", "devolvido", 9), ("Centro", "S-6", "fora", None)]]
`),
    starter: campos("linhas: casa\nvalores: contar sócio"),
    solution: campos(
      "linhas: casa\nvalores: contar sócio sem repetir\nfiltro: situação <> cancelado",
    ),
    tests: [
      {
        name: "duas pessoas na Barra, três no Centro, quatro na rede",
        hint: "O S-1 foi duas vezes à Barra e uma ao Centro. O S-2 e o S-4 cancelaram.",
        expr: "quadro()",
        expect: "'Barra = 2; Centro = 3; total = 4'",
      },
      {
        name: "casa nova aparece, quem ainda está com a ferramenta conta, e quem cancelou não",
        hint: "Aqui o S-9 cancela na Barra e retira no Mirante, e ainda não devolveu.",
        expr: `quadro([linha("Barra", "S-9", "cancelado", None), linha("Mirante", "S-9", "fora", None), linha("Mirante", "S-9", "devolvido", 1)])`,
        expect: "'Barra = 2; Centro = 3; Mirante = 1; total = 5'",
      },
    ],
    hints: [
      "Falta mexer em duas caixas: o que se conta e quem entra.",
      "Em `valores`, a contagem ganha `sem repetir` no fim. O filtro é o mesmo do primeiro exercício.",
      "`valores: contar sócio sem repetir` e `filtro: situação <> cancelado`",
    ],
    explain:
      "O total de 4 é menor que 2 mais 3, porque o S-1 usou as duas casas. Mande o número com as duas decisões escritas: pessoas sem repetição, e cancelado de fora. Assim, quem fizer a conta de outro jeito vai saber por que o número dele é diferente.",
  },
  recap: [
    "Linhas e colunas separam, Valores calcula, Filtro diz quem nem entra.",
    "O programa escolhe uma conta sozinho: leia o título da coluna de valores antes do resultado.",
    "Contar um campo conta células preenchidas. Para pessoas, conte sem repetir, e não espere que o total seja a soma.",
    "Porcentagem da linha, da coluna e do total respondem a perguntas diferentes: veja o que fica embaixo.",
    "Mês leva o ano junto, e mês que não acabou vai marcado.",
    "Antes de enviar, atualize, compare o total com a lista e abra três células.",
  ],
};
