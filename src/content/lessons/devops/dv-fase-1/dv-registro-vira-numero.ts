import type { Lesson } from "@/domain/lesson";

/** A função do primeiro exercício, pronta para os seguintes. */
const SEPARAR = `
def separar(linha):
    partes = linha.split()
    if len(partes) != 4 or not (partes[2].isdecimal() and partes[3].isdecimal()):
        return None
    return {"hora": partes[0], "rota": partes[1], "codigo": int(partes[2]), "demora": int(partes[3])}
`;

export const lesson: Lesson = {
  topicId: "dv-registro-vira-numero",
  opening:
    "A Nair, do guichê, diz que a compra está travando desde cedo. O Leo abre o registro do `bilhete`, calcula a média e responde: 345 milissegundos, está ótimo. Os dois têm razão, e é por isso que a conversa não anda. No meio daquelas linhas há uma pessoa que esperou mais de quatro segundos, e a média do Leo é um tempo que ninguém esperou. Que número mostraria o que a Nair vê?",
  goal: "No fim você transforma um registro em pedidos, falhas e p95 por minuto, aponta o minuto em que a piora começou e diz o que ficou fora da conta.",
  chapters: [
    {
      id: "uma-linha-por-pedido",
      title: "Quatro campos em cada linha",
      covers: [
        "dv-registro-vira-numero--uma-linha-por-fato",
        "dv-registro-vira-numero--separar-campos",
      ],
      blocks: [
        {
          k: "texto",
          text: "O `bilhete` escreve uma linha por pedido atendido, sempre com os mesmos campos na mesma ordem. Isso é o que permite contar: se a história de um pedido estivesse espalhada por três linhas, você não saberia onde um acaba e o outro começa.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Um pedaço do registro (inventado, como todos os números desta aula)",
          code: "07:01:03 /comprar 200 80\n07:01:09 /comprar 503 900\n07:02:14 /bilhetes/77 404 30\nTraceback (most recent call",
          notes: [
            { from: 1, text: "Hora, rota, código da resposta e demora em milissegundos." },
            { from: 2, text: "503: o serviço avisou que não conseguiu atender." },
            { from: 4, text: "Não segue o formato. O programa estava com pressa de cair." },
          ],
        },
        {
          k: "texto",
          text: "Rota é o caminho que o cliente pediu. Milissegundo é um milésimo de segundo, então 900 é quase um segundo inteiro. Antes de calcular, leia vinte linhas com os olhos. É assim que você descobre o que o formato promete e o que ele não cumpre, como na última linha ali em cima.",
        },
        {
          k: "texto",
          text: "`linha.split()`, sem nada entre os parênteses, corta nos espaços e devolve os quatro textos. São textos, inclusive o código e a demora, e o Python não vai avisar quando você os comparar. Tudo o que vem a seguir são três passos curtos e um desafio que os junta: separar uma linha, somar por minuto, achar o começo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-demorou-mais",
            kind: "prever",
            lang: "python",
            level: "aquecimento",
            title: "Qual demorou mais?",
            prompt:
              "`max` devolve o maior de uma lista. Entre textos, a comparação é letra por letra, da esquerda para a direita, como no dicionário. Escreva as três linhas que aparecem.",
            code: 'demoras = ["80", "4200", "900"]\nprint(max(demoras))\nprint("900" > "4200")\nprint(max([int(d) for d in demoras]))',
            accept: ["900\nTrue\n4200"],
            hints: [
              "Na ordem do dicionário, só a primeira letra diferente decide. Qual destes começa pelo algarismo maior?",
              "A última linha transforma cada texto em número antes de procurar o maior.",
            ],
            explain:
              "`[int(d) for d in demoras]` é um laço escrito em uma linha: monta uma lista com o `int` de cada item. Sem ele, o pior pedido do relatório seria o de 900, e o de 4200 ficaria escondido no meio. Não há mensagem de erro. Por isso a conversão acontece na entrada, uma vez.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "de-linha-a-pedido",
            kind: "codigo",
            runtime: "python",
            level: "aquecimento",
            title: "Passo 1: de linha a pedido",
            prompt:
              "Escreva `separar(linha)`, que devolve um dicionário com `hora` e `rota` em texto e `codigo` e `demora` em número. Se a linha não tem exatamente quatro campos, ou se o código ou a demora não são só algarismos, devolva `None`, sem quebrar.",
            starter: `def separar(linha):
    hora, rota, codigo, demora = linha.split()
    return {"hora": hora, "rota": rota, "codigo": codigo, "demora": demora}


print(separar("07:01:03 /comprar 200 80"))
`,
            solution: `def separar(linha):
    partes = linha.split()
    if len(partes) != 4:
        return None
    hora, rota, codigo, demora = partes
    if not codigo.isdecimal() or not demora.isdecimal():
        return None
    return {"hora": hora, "rota": rota, "codigo": int(codigo), "demora": int(demora)}


print(separar("07:01:03 /comprar 200 80"))
`,
            tests: [
              {
                name: "hora e rota são texto; código e demora, número",
                hint: "Se o número apareceu entre aspas, faltou `int`.",
                expr: '[separar("23:59:58 /bilhetes/77 404 30")[c] for c in ("hora", "rota", "codigo", "demora")]',
                expect: "['23:59:58', '/bilhetes/77', 404, 30]",
              },
              {
                name: "espaços a mais e a quebra no fim não atrapalham",
                expr: 'separar("  07:01:09   /comprar 503 900\\n")["demora"]',
                expect: "900",
              },
              {
                name: "campos de menos ou de mais dão None",
                hint: "Confira a quantidade antes de dar nome aos quatro.",
                expr: '[separar("07:01:03 /comprar 200"), separar("07:01:03 /comprar 200 80 ms"), separar("")]',
                expect: "[None, None, None]",
              },
              {
                name: "código ou demora que não é número dá None",
                expr: '[separar("07:01:03 /comprar OK 80"), separar("07:01:03 /comprar 200 80ms")]',
                expect: "[None, None]",
              },
            ],
            hints: [
              "Guarde o resultado do `split()` numa variável e pergunte pelo `len` dela antes de separar em quatro nomes.",
              "Para conferir os algarismos, `codigo.isdecimal()`. Só depois use `int`.",
            ],
            explain:
              "Devolver `None` empurra a decisão para quem chamou, que é quem sabe contar as ilegíveis. Toda conferência tem um buraco, e convém saber qual é o seu: esta não olha para a hora, então `falha interna 500 12` passaria como um pedido.",
          },
        },
      ],
    },
    {
      id: "uma-gaveta-por-minuto",
      title: "Uma gaveta para cada minuto",
      covers: [
        "dv-registro-vira-numero--agrupar-por-minuto",
        "dv-registro-vira-numero--de-quem-e-o-erro",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um total do dia inteiro esconde a hora do problema. Separe os pedidos em gavetas, uma por minuto. `hora[:5]` pega os cinco primeiros caracteres: de `07:01:03` sobra `07:01`, e esse é o nome da gaveta. O dicionário guarda as gavetas, e `setdefault` abre uma nova quando o minuto aparece pela primeira vez.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Abrir a gaveta, se precisar, e somar",
          code: 'gavetas = {}\nfor hora in ["07:01:03", "07:01:09", "07:02:14"]:\n    g = gavetas.setdefault(hora[:5], {"total": 0})\n    g["total"] = g["total"] + 1\nprint(gavetas)',
          output: "{'07:01': {'total': 2}, '07:02': {'total': 1}}",
          notes: [
            {
              from: 3,
              text: "Se `07:01` já existe, devolve a gaveta que está lá. Se não, guarda esta, com zero, e a devolve.",
            },
          ],
        },
        {
          k: "texto",
          text: "O tamanho da gaveta é uma escolha. Com dez segundos, cada gaveta tem três pedidos e o número pula à toa. Com uma hora, dois minutos de pane somem no meio de cinquenta e oito calmos. Um minuto é um bom começo para um serviço como este.",
        },
        {
          k: "texto",
          text: "Cuidado com o nome da gaveta quando o registro atravessa a meia-noite. `07:01` de ontem e `07:01` de hoje caem no mesmo lugar, e as duas manhãs viram uma só. Enquanto a linha não traz a data, use um arquivo por dia. No último capítulo aparece o formato que resolve isso.",
        },
        {
          k: "texto",
          text: "Agora, que resposta conta como falha? Os códigos de 400 a 499 dizem que havia algo errado no pedido: 404 é um endereço que não existe. Os de 500 a 599 dizem que o serviço falhou. Só estes entram na conta de falhas do `bilhete`.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "O 404 também conta uma história",
          text: "Não jogue os 400 fora: conte-os à parte. Um salto de 404 logo depois de uma publicação costuma ser um endereço que sumiu na versão nova. O código aponta para quem pediu, e o defeito é seu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "falhas-por-minuto",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Passo 2: falhas por minuto",
            prompt:
              '`separar` já está pronta, igual à do passo 1. Escreva `por_minuto(linhas)`, que devolve um dicionário com uma gaveta por minuto, no formato `{"07:01": {"total": 2, "erros": 1}}`. Em `erros` entram só os códigos de 500 a 599. Linhas que `separar` não entendeu ficam de fora, por enquanto.',
            setup: SEPARAR,
            starter: `def por_minuto(linhas):
    gavetas = {}
    for linha in linhas:
        pedido = separar(linha)
        print(pedido)
    return gavetas


print(por_minuto(["07:01:03 /comprar 200 80", "07:01:09 /comprar 503 900"]))
`,
            solution: `def por_minuto(linhas):
    gavetas = {}
    for linha in linhas:
        pedido = separar(linha)
        if pedido is None:
            continue
        minuto = pedido["hora"][:5]
        g = gavetas.setdefault(minuto, {"total": 0, "erros": 0})
        g["total"] = g["total"] + 1
        if 500 <= pedido["codigo"] <= 599:
            g["erros"] = g["erros"] + 1
    return gavetas


print(por_minuto(["07:01:03 /comprar 200 80", "07:01:09 /comprar 503 900"]))
`,
            tests: [
              {
                name: "soma os pedidos e as falhas de um minuto",
                expr: 'por_minuto(["07:01:03 /comprar 200 80", "07:01:09 /comprar 503 900", "07:01:59 /comprar 500 12"])["07:01"] == {"total": 3, "erros": 2}',
                expect: "True",
              },
              {
                name: "minutos diferentes, gavetas diferentes, mesmo fora de ordem",
                hint: "O nome da gaveta são os cinco primeiros caracteres da hora.",
                expr: 'sorted((m, g["total"]) for m, g in por_minuto(["08:10:00 /a 200 1", "18:10:30 /a 200 1", "08:11:00 /a 200 1", "08:10:59 /a 200 1"]).items())',
                expect: "[('08:10', 2), ('08:11', 1), ('18:10', 1)]",
              },
              {
                name: "404 e 499 entram no total e não nas falhas",
                hint: "A falha do serviço começa em 500.",
                expr: 'por_minuto(["09:00:00 /x 404 3", "09:00:01 /x 499 3", "09:00:02 /x 302 3"])["09:00"] == {"total": 3, "erros": 0}',
                expect: "True",
              },
              {
                name: "linha ilegível não derruba nem entra na conta",
                hint: "`separar` devolve None nesses casos. Pergunte antes de usar.",
                expr: 'por_minuto(["Traceback (most recent call", "", "09:00:02 /x 200 3"]) == {"09:00": {"total": 1, "erros": 0}}',
                expect: "True",
              },
            ],
            hints: [
              'Primeiro, `if pedido is None: continue`. Depois, o nome da gaveta: `pedido["hora"][:5]`.',
              'Abra a gaveta com `setdefault(minuto, {"total": 0, "erros": 0})`, some um no total e teste o código.',
            ],
            explain:
              "O `setdefault` troca quatro linhas de “se ainda não existe” por uma. Repare que o total inclui os 404: eles são pedidos que o serviço atendeu bem, dizendo não. Tirá-los do total faria a taxa subir sem que nada tivesse piorado.",
          },
        },
      ],
    },
    {
      id: "dois-em-quatro",
      title: "Dois em quatro é pior que cinco em cem?",
      covers: [
        "dv-registro-vira-numero--taxa-e-quantidade",
        "dv-registro-vira-numero--linha-ilegivel",
      ],
      blocks: [
        {
          k: "texto",
          text: "Num minuto, 5 falhas em 100 pedidos. Em outro, 2 falhas em 4. A quantidade diz quantas pessoas sofreram, e o primeiro minuto é o pior. A taxa, que é falhas dividido pelo total, diz o quanto o serviço está doente: 5% contra 50%, e o pior é o segundo. São perguntas diferentes, então mostre as duas respostas, com o total ao lado.",
        },
        {
          k: "texto",
          text: "O total é o que diz quanto confiar. Metade de quatro pedidos pode ser uma pessoa com a internet ruim tentando duas vezes. Metade de quatrocentos não é. E um minuto sem nenhum pedido não tem taxa zero: não tem taxa. Zero falhas em zero pedidos não é saúde, e a conta nem existe, porque o Python para com `ZeroDivisionError`.",
        },
        {
          k: "tabela",
          caption: "Como fica o relatório: as três colunas juntas, e a taxa por último",
          head: ["Minuto", "Pedidos", "Falhas", "Taxa"],
          rows: [
            ["07:00", "100", "5", "5%"],
            ["07:01", "4", "2", "50%"],
            ["07:02", "0", "0", "sem pedidos"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-minuto-mostrar",
            kind: "quiz",
            level: "pratica",
            title: "Qual minuto mostrar?",
            prompt:
              "O normal do `bilhete` é menos de 1% de falha. Você quer dizer à equipe em que minuto o serviço adoeceu, com um dado que se sustente. Qual destes você leva?\n- 06:58, com 1 falha em 2 pedidos\n- 07:01, com 36 falhas em 180 pedidos\n- 07:30, com 40 falhas em 5000 pedidos",
            options: [
              {
                text: "O das 07:01, porque 20% de falha em 180 pedidos é taxa alta com base larga",
                correct: true,
                feedback:
                  "Vinte vezes o normal, e em pedidos suficientes para não ser azar de um cliente.",
              },
              {
                text: "O das 06:58, porque 50% é a maior taxa das três e começou antes das outras",
                correct: false,
                feedback:
                  "É a maior taxa e a menor evidência: um pedido a menos e ela seria zero. Vale olhar os minutos vizinhos, e não abrir a reunião com ele.",
              },
              {
                text: "O das 07:30, porque 40 falhas é o maior número de pessoas prejudicadas",
                correct: false,
                feedback:
                  "Foi o minuto com mais gente. 40 em 5000 dá 0,8%, dentro do normal deste serviço.",
              },
            ],
            hints: ["Calcule as três taxas e, ao lado de cada uma, olhe o total."],
            explain:
              "Os outros dois minutos não são lixo. O das 06:58 é uma pista de que a piora talvez tenha começado antes, e o das 07:30 é quem mais teve gente com erro na tela. O relatório honesto traz taxa, quantidade e total na mesma linha, e o leitor escolhe a pergunta.",
          },
        },
        {
          k: "texto",
          text: "Falta a linha que você não entendeu. Serviço que está caindo escreve pela metade, porque a máquina o interrompe no meio da frase. Se o seu programa pula essas linhas calado, ele fica mais otimista justamente na hora em que tudo piora. Conte as ilegíveis e mostre o número junto do resultado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-relatorio-do-leo",
            kind: "achar-linha",
            lang: "python",
            level: "pratica",
            title: "O relatório do Leo",
            prompt:
              "O Leo quer saber quantas falhas foram do `bilhete`. O programa roda sem erro e tem dois defeitos: uma linha acusa o serviço do que não é dele, e outra some com um dado sem avisar. Marque as duas.",
            code: 'falhas = 0\nfor linha in linhas:\n    partes = linha.split()\n    if len(partes) != 4:\n        continue\n    codigo = int(partes[2])\n    if codigo >= 400:\n        falhas = falhas + 1\nprint("falhas do bilhete:", falhas)',
            lines: [5, 7],
            hints: [
              "Que códigos querem dizer que o problema estava no pedido?",
              "O que acontece com uma linha de três campos? Quem fica sabendo?",
            ],
            explain:
              "Os dois defeitos puxam para lados opostos: um aumenta as falhas com 404 dos outros, o outro esconde as falhas que saíram cortadas. O resultado pode até parecer razoável, e é assim que um número errado passa numa reunião.",
          },
        },
      ],
    },
    {
      id: "um-tempo-que-ninguem-esperou",
      title: "O tempo que ninguém esperou",
      covers: [
        "dv-registro-vira-numero--media-e-percentil",
        "dv-registro-vira-numero--regra-do-percentil",
      ],
      blocks: [
        {
          k: "texto",
          text: "Volte à média do Leo. Vinte pedidos: dezoito levaram 100 milissegundos, um levou 900 e um levou 4200. A soma dá 6900, e a média, 345. Ninguém esperou 345. O número fica longe de quem foi bem atendido e mais longe ainda de quem travou.",
        },
        {
          k: "texto",
          text: "O percentil responde outra coisa. O percentil 95, ou p95, é o valor que 95 em cada 100 pedidos não passaram. A conta cabe no papel: ponha as demoras em ordem, da menor para a maior; multiplique a quantidade por 0,95; arredonde para cima; leia o valor que está nessa posição. Com vinte, 20 vezes 0,95 dá 19, e a 19ª demora é 900. Já dá para ver que alguém esperou perto de um segundo ou mais.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "p95-no-papel",
            kind: "numero",
            level: "pratica",
            title: "Um p95 no papel",
            prompt:
              "Num minuto houve 30 pedidos. Vinte e seis levaram menos de 200 milissegundos. Os outros quatro levaram 1800, 240, 3100 e 950. Qual é o p95, em milissegundos, pela regra da aula?",
            answer: 1800,
            tolerance: 0,
            unit: "ms",
            hints: [
              "30 vezes 0,95 dá 28,5. A regra manda arredondar para cima.",
              "Os quatro demorados ocupam as posições 27 a 30. Ponha-os em ordem primeiro.",
            ],
            explain:
              "Em ordem, as últimas posições são 240, 950, 1800 e 3100, e a 29ª é 1800. Quem arredonda para baixo lê 950 e apresenta metade da espera. Quem lê a última responde com o pior caso, que é outra medida: basta um pedido azarado para mudá-la.",
          },
        },
        {
          k: "codigo",
          lang: "python",
          title: "A mesma lista, três respostas",
          code: 'import math\nimport statistics\n\ndemoras = [100] * 18 + [900, 4200]\nem_ordem = sorted(demoras)\nposicao = math.ceil(0.95 * len(em_ordem))\nprint("média:", statistics.mean(demoras))\nprint("p95 da aula:", em_ordem[posicao - 1])\nprint("p95 do statistics:", statistics.quantiles(demoras, n=20)[18])',
          output: "média: 345\np95 da aula: 900\np95 do statistics: 4035.0",
          notes: [
            { from: 4, text: "Dezoito vezes o 100 e mais dois valores." },
            { from: 6, text: "`math.ceil` arredonda para cima." },
            { from: 8, text: "Menos um, porque a lista começa a contar do zero." },
            {
              from: 9,
              text: "Esta função cria valores entre um item e outro. Não está errada, segue outra regra.",
            },
          ],
        },
        {
          k: "texto",
          text: "Com vinte pedidos, 900 e 4035 são respostas possíveis para a mesma pergunta. Por isso escreva a regra que você usou, e não compare o p95 de dois programas sem conferir a de cada um. Com milhares de pedidos por minuto, a diferença entre as regras quase some.",
        },
        {
          k: "texto",
          text: "O p95 também tem ponto cego. Com menos de vinte pedidos, a posição arredondada cai sempre na última, e o p95 é igual ao pior caso: um cliente com a internet ruim decide o número do minuto. E, com qualquer quantidade, 5 em cada 100 pedidos podem ter esperado mais do que ele, sem que você saiba quanto. Ponha o total ao lado, como na taxa, e olhe as maiores demoras uma vez antes de fechar o relatório.",
        },
        {
          k: "pense",
          question:
            "Você tem o p95 de cada um dos 60 minutos da hora. Dá para somar tudo, dividir por 60 e apresentar o p95 da hora?",
          answer:
            "Não. A média trata igual um minuto com dois pedidos e outro com dois mil. O p95 da hora sai de todas as demoras juntas, postas em ordem. Se você só guardou os sessenta resumos, a informação que faltava foi embora, e não há conta que a traga de volta.",
        },
      ],
    },
    {
      id: "quando-comecou",
      title: "Quando começou, e em que relógio",
      covers: ["dv-registro-vira-numero--fuso-e-comeco"],
      blocks: [
        {
          k: "texto",
          text: "O pior minuto chama atenção, mas quem investiga quer o primeiro: aquele em que a taxa saiu do normal e não voltou. É essa hora que se compara com a da última publicação. Um pico sozinho às 06:40, que passou, fica de fora, embora mereça uma olhada depois.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "saiu-e-nao-voltou",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Passo 3: saiu do normal e não voltou",
            prompt:
              'Escreva `comeco(taxas, normal)`. `taxas` é uma lista de pares em ordem de hora, como `("07:01", 0.2)`, e `normal` é a maior taxa aceitável. Devolva o minuto a partir do qual todas as taxas, até o fim da lista, ficaram acima do normal. Se o último minuto está dentro do normal, ou se a lista está vazia, devolva `None`. Uma taxa igual a `normal` ainda é normal.',
            starter: `def comeco(taxas, normal):
    for minuto, taxa in taxas:
        if taxa > normal:
            return minuto


print(comeco([("06:40", 0.3), ("06:41", 0.0), ("07:01", 0.2), ("07:02", 0.4)], 0.01))
`,
            solution: `def comeco(taxas, normal):
    desde = None
    for minuto, taxa in taxas:
        if taxa <= normal:
            desde = None
        elif desde is None:
            desde = minuto
    return desde


print(comeco([("06:40", 0.3), ("06:41", 0.0), ("07:01", 0.2), ("07:02", 0.4)], 0.01))
`,
            tests: [
              {
                name: "ignora o pico que passou e acha o que ficou",
                hint: "Se veio 06:40, a função parou no primeiro minuto ruim, sem ver que a taxa voltou.",
                expr: 'comeco([("06:40", 0.3), ("06:41", 0.0), ("07:01", 0.2), ("07:02", 0.4)], 0.01)',
                expect: "'07:01'",
              },
              {
                name: "o começo é o primeiro da sequência, e não o pior nem o último",
                expr: 'comeco([("08:00", 0.0), ("08:01", 0.05), ("08:02", 0.9), ("08:03", 0.1)], 0.02)',
                expect: "'08:01'",
              },
              {
                name: "se voltou ao normal no fim, não há começo",
                hint: "O que deve acontecer com a sua anotação quando aparece um minuto bom?",
                expr: '[comeco([("08:00", 0.5), ("08:01", 0.6), ("08:02", 0.0)], 0.02), comeco([], 0.02)]',
                expect: "[None, None]",
              },
              {
                name: "taxa igual ao normal é normal",
                expr: '[comeco([("08:00", 0.02)], 0.02), comeco([("08:00", 0.02), ("08:01", 0.03)], 0.02)]',
                expect: "[None, '08:01']",
              },
              {
                name: "ruim desde a primeira linha",
                expr: 'comeco([("08:00", 0.5), ("08:01", 0.4)], 0.02)',
                expect: "'08:00'",
              },
            ],
            hints: [
              "Guarde numa variável, que começa em `None`, o minuto em que a sequência ruim atual se iniciou.",
              "A cada minuto: se a taxa é normal, a variável volta a `None`. Se é ruim e a variável está em `None`, anote este minuto. No fim, devolva a variável.",
            ],
            explain:
              "`for minuto, taxa in taxas` dá nome às duas partes de cada par. O desenho é o do contador, com uma novidade: um minuto bom apaga a anotação. É essa linha que separa um soluço de uma piora.",
          },
        },
        {
          k: "texto",
          text: "Só que `07:01:03` não diz de que dia nem de que relógio. Muitos servidores gravam em UTC, a hora de referência mundial, que está três horas à frente de Brasília. Compare uma hora em UTC com uma daqui e a publicação que causou o problema parece ter acontecido três horas depois dele. O formato completo acaba com a dúvida: `2026-06-03T07:01:03-03:00` traz o dia, a hora e a distância até a UTC. Quando termina em `Z`, a hora está em UTC.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "antes-ou-depois-da-publicacao",
            kind: "numero",
            level: "pratica",
            title: "Antes ou depois da publicação?",
            prompt:
              "A esteira anotou a publicação em `2026-06-03T10:04:00Z`. O seu resumo diz que a piora começou em `2026-06-03T07:07:00-03:00`. Quantos minutos depois da publicação a piora começou? Se foi antes, responda com número negativo.",
            answer: 3,
            tolerance: 0,
            unit: "min",
            hints: [
              "Ponha as duas horas no mesmo relógio. `-03:00` quer dizer três horas atrás da UTC.",
              "07:07 em Brasília são 10:07 em UTC.",
            ],
            explain:
              "Três minutos depois: a publicação é a primeira suspeita. Lendo só os algarismos, a piora viria quase três horas antes, e a versão nova seria inocentada por um erro de relógio. Na sua máquina, `journalctl -o short-iso` já mostra a data com a distância no fim.",
          },
        },
        {
          k: "texto",
          text: "Três minutos depois não é prova de culpa. É uma suspeita com hora marcada, e ela diz onde olhar primeiro: o que entrou naquela versão. No mesmo minuto pode ter chegado o ônibus da excursão, e o total de pedidos ao lado da taxa mostraria isso. Escreva o que você mediu e o que você supõe em frases separadas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-numero-responde",
            kind: "associar",
            level: "pratica",
            title: "Que número responde?",
            prompt:
              "Cinco perguntas que chegam a você na mesma manhã. Ligue cada uma ao número que a responde.",
            pairs: [
              {
                left: "Quantos passageiros viram erro às sete?",
                right: "Falhas de 500 a 599 naquele minuto",
              },
              { left: "O serviço está doente ou só cheio?", right: "Taxa, com o total ao lado" },
              { left: "Quanto espera quem dá azar?", right: "p95 das demoras" },
              { left: "A versão nova perdeu algum endereço?", right: "Contagem de 404 por rota" },
              { left: "Dá para acreditar neste resumo?", right: "Quantidade de linhas ilegíveis" },
            ],
            hints: [
              "Uma pergunta é sobre gente, outra sobre proporção, outra sobre tempo.",
              "Uma delas não é sobre o serviço, e sim sobre o seu próprio programa.",
            ],
            explain:
              "Nenhuma dessas perguntas é respondida pela média do Leo. Escolha o número depois de ouvir a pergunta, e desconfie de painel que mostra um só para todas.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-minuto-em-que-piorou",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "O minuto em que piorou",
    prompt:
      'Escreva duas funções. `separar`, a do passo 1, já está pronta, e `math` já foi importado.\n\n`resumir(linhas)` devolve `{"minutos": {...}, "ilegiveis": n}`:\n- em `minutos`, uma gaveta por minuto, com `total`, `erros` (só de 500 a 599) e `p95` das demoras;\n- o p95 segue a regra da aula: em ordem, na posição da quantidade vezes 0,95, arredondada para cima;\n- em `ilegiveis`, quantas linhas `separar` não entendeu. Linha vazia, ou só com espaços, não conta.\n\n`pior(minutos)` recebe essas gavetas e devolve o minuto com a maior taxa de falha. No empate, vale o que vem antes na hora. Sem nenhuma gaveta, devolve `None`.',
    setup: `import math\n${SEPARAR}`,
    starter: `def resumir(linhas):
    minutos = {}
    ilegiveis = 0
    return {"minutos": minutos, "ilegiveis": ilegiveis}


def pior(minutos):
    return None


REGISTRO = """07:01:03 /comprar 200 80
07:01:09 /comprar 503 900
07:02:14 /bilhetes/77 404 30
Traceback (most recent call"""

resumo = resumir(REGISTRO.split("\\n"))
print(resumo)
print("pior minuto:", pior(resumo["minutos"]))
`,
    solution: `def resumir(linhas):
    minutos = {}
    ilegiveis = 0
    demoras = {}
    for linha in linhas:
        if not linha.strip():
            continue
        pedido = separar(linha)
        if pedido is None:
            ilegiveis = ilegiveis + 1
            continue
        minuto = pedido["hora"][:5]
        g = minutos.setdefault(minuto, {"total": 0, "erros": 0, "p95": 0})
        g["total"] = g["total"] + 1
        if 500 <= pedido["codigo"] <= 599:
            g["erros"] = g["erros"] + 1
        demoras.setdefault(minuto, []).append(pedido["demora"])
    for minuto in minutos:
        em_ordem = sorted(demoras[minuto])
        posicao = math.ceil(0.95 * len(em_ordem))
        minutos[minuto]["p95"] = em_ordem[posicao - 1]
    return {"minutos": minutos, "ilegiveis": ilegiveis}


def pior(minutos):
    escolhido = None
    maior = -1
    for minuto in sorted(minutos):
        taxa = minutos[minuto]["erros"] / minutos[minuto]["total"]
        if taxa > maior:
            maior = taxa
            escolhido = minuto
    return escolhido


REGISTRO = """07:01:03 /comprar 200 80
07:01:09 /comprar 503 900
07:02:14 /bilhetes/77 404 30
Traceback (most recent call"""

resumo = resumir(REGISTRO.split("\\n"))
print(resumo)
print("pior minuto:", pior(resumo["minutos"]))
`,
    tests: [
      {
        name: "total e falhas por minuto, com o 404 só no total",
        expr: '[[resumir(["07:01:03 /comprar 200 80", "07:02:14 /b 404 30", "07:01:09 /comprar 503 900"])["minutos"][m][c] for c in ("total", "erros")] for m in ("07:01", "07:02")]',
        expect: "[[2, 1], [1, 0]]",
      },
      {
        name: "p95 de quarenta demoras fora de ordem",
        hint: "Quarenta vezes 0,95 dá 38. Se veio 40, você leu a maior; se veio 39, esqueceu que a lista começa do zero.",
        expr: 'resumir([f"08:00:{i:02d} /b 200 {(i * 7) % 40 + 1}" for i in range(40)])["minutos"]["08:00"]["p95"]',
        expect: "38",
      },
      {
        name: "p95 compara números, e a posição é arredondada para cima",
        hint: "30 vezes 0,95 dá 28,5, e a posição é a 29ª.",
        expr: 'resumir([f"08:00:{i:02d} /b 200 90" for i in range(26)] + ["08:00:40 /b 200 1800", "08:00:41 /b 200 240", "08:00:42 /b 200 3100", "08:00:43 /b 200 950"])["minutos"]["08:00"]["p95"]',
        expect: "1800",
      },
      {
        name: "cada minuto usa só as suas demoras",
        expr: '[resumir(["09:00:01 /b 200 5000", "09:01:01 /b 200 20", "09:01:02 /b 200 10"])["minutos"][m]["p95"] for m in ("09:00", "09:01")]',
        expect: "[5000, 20]",
      },
      {
        name: "ilegíveis são contadas, e linha vazia não é ilegível",
        hint: "Pergunte pelo vazio antes de chamar `separar`.",
        expr: '[resumir(["lixo", "", "09:00:01 /b 200 5", "   ", "09:00:02 /b 200"])["ilegiveis"], resumir(["lixo"])["minutos"], resumir([])["ilegiveis"]]',
        expect: "[2, {}, 0]",
      },
      {
        name: "o pior é pela taxa, e não pela quantidade de falhas",
        hint: "Divida as falhas pelo total de cada minuto.",
        expr: 'pior({"07:01": {"total": 100, "erros": 5, "p95": 900}, "07:02": {"total": 4, "erros": 2, "p95": 90}})',
        expect: "'07:02'",
      },
      {
        name: "no empate, o que vem antes na hora",
        hint: "A ordem em que as gavetas foram criadas pode não ser a do relógio.",
        expr: 'pior({"07:05": {"total": 2, "erros": 1, "p95": 1}, "07:03": {"total": 4, "erros": 2, "p95": 1}, "07:04": {"total": 9, "erros": 0, "p95": 1}})',
        expect: "'07:03'",
      },
      {
        name: "nenhuma falha em minuto nenhum: empate, e vale o primeiro na hora",
        hint: "Taxa zero também é uma taxa. De que valor a sua comparação parte?",
        expr: 'pior({"07:05": {"total": 2, "erros": 0, "p95": 1}, "07:04": {"total": 9, "erros": 0, "p95": 1}})',
        expect: "'07:04'",
      },
      {
        name: "sem gaveta nenhuma, None",
        expr: "pior({})",
        expect: "None",
      },
    ],
    hints: [
      "`resumir` é o passo 2 com duas novidades: contar as ilegíveis e guardar as demoras de cada minuto numa lista, para calcular o p95 depois do laço.",
      "Para juntar as demoras, use outro dicionário: `demoras.setdefault(minuto, []).append(...)`. Depois, um segundo laço põe cada lista em ordem com `sorted` e lê a posição `math.ceil(0.95 * len(lista)) - 1`.",
      "Em `pior`, percorra `sorted(minutos)`, que devolve os minutos na ordem do relógio, e troque o escolhido só quando a taxa for maior que a maior até ali.",
    ],
    explain:
      "Agora dá para responder à Nair com três números e um aviso: quantos falharam, quanto esperou quem ficou no fim da fila, em que minuto começou, e quantas linhas ficaram fora da conta. Rode o seu programa num registro que você mesmo inventou, sabendo onde escondeu o problema. É o único jeito de saber se ele o encontra.",
  },
  recap: [
    "Separe os campos, confira a quantidade e transforme em número na entrada: entre textos, 900 é maior que 4200.",
    "Uma gaveta por minuto, com total, falhas e demoras. Falha do serviço é código de 500 a 599.",
    "Taxa mostra o quanto o serviço está doente; quantidade, quantas pessoas sofreram; o total, quanto confiar nas duas.",
    "A média descreve um pedido que pode não existir. O p95 é lido na lista em ordem, e a regra usada vai escrita junto.",
    "Linha ilegível é contada e mostrada, porque serviço caindo escreve torto.",
    "O começo é o primeiro minuto que saiu do normal e não voltou, comparado com a publicação no mesmo relógio.",
  ],
};
