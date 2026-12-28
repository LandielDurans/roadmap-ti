import type { Lesson } from "@/domain/lesson";

/** A `mediana` do passo 1, pronta para o passo 2, e uma publicação de exemplo para os testes. */
const MEDIANA = `
def mediana(valores):
    v = sorted(valores)
    if not v:
        return None
    meio = len(v) // 2
    if len(v) % 2 == 1:
        return v[meio]
    return (v[meio - 1] + v[meio]) / 2
`;
const PUBLICACAO = `
def _pub(horas, falhou=False, recuperou=None, planejada=True):
    return {"horas": horas, "planejada": planejada, "falhou": falhou, "recuperou": recuperou}


def _campos(pubs, *nomes):
    r = medidas(pubs)
    return [r.get(n, "(falta)") for n in nomes]
`;

export const lesson: Lesson = {
  topicId: "dv-medir-a-entrega",
  opening:
    "Reunião de segunda. O Leo diz que a equipe publica rápido: a última saiu em duas horas. A Nair diz que toda publicação quebra alguma coisa: na sexta o guichê parou. Cada um lembra de uma publicação, e as duas aconteceram. O caderno do `bilhete` tem outras quatro do mesmo mês, das quais ninguém falou. O que dá para afirmar com ele aberto na mesa?",
  goal: "No fim você calcula as cinco medidas da entrega a partir de uma lista de publicações, aplica uma definição de falha escrita antes e aponta a conclusão que os números não sustentam.",
  chapters: [
    {
      id: "cinco-perguntas-sobre-a-entrega",
      title: "Cinco perguntas sobre a mesma lista",
      covers: ["dv-medir-a-entrega--cinco-medidas", "dv-medir-a-entrega--falha-escrita-antes"],
      blocks: [
        {
          k: "texto",
          text: "O DORA, programa de pesquisa do Google Cloud, usa cinco medidas para falar de entrega. Três são de vazão, que é o quanto passa pelo caminho e com que demora: o tempo até o ar, a frequência de publicação e o tempo de recuperação de uma publicação que falhou. Duas são de instabilidade: a taxa de falha e a taxa de retrabalho.",
        },
        {
          k: "texto",
          text: "Todas saem do mesmo caderno, uma linha por publicação: quando saiu, que commits levou, se era planejada, se falhou, quando voltou ao normal. Não é preciso comprar painel nenhum para começar. É preciso que alguém escreva a linha no dia em que a publicação acontece. A frequência é a mais simples das cinco: conte as linhas de um período e diga o período junto, como 6 publicações em 30 dias.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-medida-responde",
            kind: "associar",
            level: "aquecimento",
            title: "Que medida responde?",
            prompt: "Ligue cada pergunta da reunião à medida que a responde.",
            pairs: [
              { left: "Do commit até o passageiro usar, demora quanto?", right: "Tempo até o ar" },
              { left: "Quantas vezes por mês a gente publica?", right: "Frequência" },
              { left: "De cada dez que saem, quantas obrigam a correr?", right: "Taxa de falha" },
              {
                left: "De cada dez, quantas só existem para consertar outra?",
                right: "Taxa de retrabalho",
              },
              { left: "Quando quebra, em quanto tempo volta ao normal?", right: "Recuperação" },
            ],
            hints: [
              "Duas perguntas são sobre proporção. Uma fala da publicação que quebrou, a outra da que veio depois.",
              "Só uma das medidas começa a contar no commit.",
            ],
            explain:
              "O Leo falava da primeira e a Nair, da terceira. Nenhum contradiz o outro. Se você achar um texto que fala em quatro medidas e chama a recuperação de MTTR, ele é mais antigo, e o sentido mudou. Ao citar, diga a definição e a data da página.",
          },
        },
        {
          k: "texto",
          text: "Antes de contar, escreva o que é falha. Uma frase: publicação que exigiu ação imediata, como voltar ou corrigir às pressas. Sem ela, a conta muda com o humor da semana. E combine os casos de borda, porque eles vão aparecer. O script voltou sozinho antes de alguém perceber: conta? O defeito já existia há meses e só apareceu hoje: conta? Qualquer resposta serve, se for a mesma todo mês.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quais-falharam",
            kind: "achar-linha",
            lang: "texto",
            level: "pratica",
            title: "Quais destas falharam?",
            prompt:
              "A equipe escreveu: falha é publicação que exigiu ação imediata de alguém ou do script, como voltar ou corrigir às pressas. Defeito que já existia antes da publicação não conta. Aplique a frase ao caderno e marque as linhas de publicação que falhou.",
            code: "1.5.0  terça   no ar; na sexta a Nair pediu um botão maior\n1.6.0  quarta  não respondeu /saude; o script voltou em 20 segundos\n1.6.1  quinta  no ar; alguém notou um erro de escrita, corrigido na 1.7.0\n1.7.0  sexta   compra parou; o Davi voltou para a 1.6.1 às pressas\n1.7.1  sexta   no ar; traz o conserto da 1.7.0\n1.8.0  terça   no ar; apareceu um erro no troco que existe desde a 1.2.0",
            lines: [2, 4],
            hints: [
              "A frase diz “de alguém ou do script”. Que linha tem o script agindo?",
              "Pedido de melhoria não exige ação imediata. Defeito antigo ficou de fora pela regra.",
            ],
            explain:
              "Ninguém reclamou da 1.6.0, e ela conta: a equipe decidiu que volta automática é falha. Outra equipe poderia decidir o contrário e teria outro número, também correto. E a 1.7.1 não falhou, mas só existe por causa da 1.7.0. Ela pertence a outra medida.",
          },
        },
      ],
    },
    {
      id: "do-commit-ate-o-ar",
      title: "Do commit até o ar",
      covers: ["dv-medir-a-entrega--tempo-ate-o-ar", "dv-medir-a-entrega--mediana"],
      blocks: [
        {
          k: "texto",
          text: "O tempo até o ar começa no commit e acaba quando ele está em produção. Para cada publicação, `git log v1.4.0..v1.5.0` diz quais commits entraram, e cada um tem a sua hora. Decida qual hora vale, a de quando foi escrito ou a de quando foi juntado aos outros, porque a diferença pode ser de dias. E lembre o que fica de fora: o pedido que esperou dois meses até alguém começar a escrever não aparece aqui.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Os commits de uma publicação, com as duas horas",
          code: "git log --format='%h %aI %cI' v1.4.0..v1.5.0",
          notes: [
            {
              from: 1,
              text: "`%h` é o commit. `%aI` é a hora em que a mudança foi escrita. `%cI` é a hora em que este commit foi gravado, que muda se alguém o refez ao juntar.",
            },
          ],
        },
        {
          k: "texto",
          text: "Nenhuma das duas é a verdadeira. A primeira inclui a espera pela revisão. A segunda a deixa de fora quando o commit é refeito na hora de juntar. Escolha a que inclui a parte que incomoda vocês, escreva a escolha ao lado do número e não troque no meio do ano.",
        },
        {
          k: "texto",
          text: "Agora resuma. Cinco mudanças levaram 2, 3, 4, 5 e 96 horas. A média é 22, tempo que nenhuma levou. A mediana é o valor do meio na lista em ordem: 4. Com quantidade par não há um meio, e se tira a média dos dois centrais. A mediana descreve o caso comum e esconde o pior, então mostre os dois: as 96 horas são uma história que alguém precisa contar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-valor-do-meio",
            kind: "numero",
            level: "aquecimento",
            title: "O valor do meio",
            prompt: "Seis publicações levaram, em horas: 7, 2, 30, 4, 3 e 5. Qual é a mediana?",
            answer: 4.5,
            tolerance: 0,
            unit: "h",
            hints: [
              "Ponha em ordem primeiro. O meio da lista escrita não é o meio dos valores.",
              "São seis: os centrais são o terceiro e o quarto.",
            ],
            explain:
              "Em ordem: 2, 3, 4, 5, 7, 30. Os do meio são 4 e 5. Troque o 30 por 300 e a mediana não se mexe, enquanto a média salta de 8,5 para 53,5. É essa teimosia que a torna boa para o caso comum e ruim para avisar de um desastre.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "passo-1-a-mediana",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Passo 1: a mediana",
            prompt:
              "Escreva `mediana(valores)`. Com quantidade ímpar, devolve o valor do meio da lista em ordem; com quantidade par, a média dos dois do meio; com lista vazia, `None`. A lista recebida não pode ser alterada. Faça a conta você mesmo, sem o `statistics`. Duas ferramentas: `//` divide e joga fora o resto, e `%` devolve só o resto.",
            starter: `def mediana(valores):
    return sum(valores) / len(valores)


print(mediana([2, 3, 4, 5, 96]))
`,
            solution: `def mediana(valores):
    em_ordem = sorted(valores)
    n = len(em_ordem)
    if n == 0:
        return None
    meio = n // 2
    if n % 2 == 1:
        return em_ordem[meio]
    return (em_ordem[meio - 1] + em_ordem[meio]) / 2


print(mediana([2, 3, 4, 5, 96]))
`,
            tests: [
              {
                name: "quantidade ímpar, fora de ordem",
                hint: "Com cinco itens, `5 // 2` dá 2, e a posição 2 é a do terceiro.",
                expr: "[mediana([96, 3, 2, 5, 4]) == 4, mediana([8]) == 8, mediana([10, 9, 100]) == 10]",
                expect: "[True, True, True]",
              },
              {
                name: "quantidade par: média dos dois do meio",
                hint: "Com seis, os centrais estão nas posições 2 e 3.",
                expr: "[mediana([7, 2, 30, 4, 3, 5]) == 4.5, mediana([1, 2]) == 1.5, mediana([48, 1, 2, 5]) == 3.5]",
                expect: "[True, True, True]",
              },
              {
                name: "lista vazia dá None, e não erro nem zero",
                hint: "Pergunte pelo tamanho antes de procurar o meio.",
                expr: "mediana([])",
                expect: "None",
              },
              {
                name: "a lista recebida continua como estava",
                hint: "`sorted` devolve uma lista nova; `.sort()` mexe na original.",
                expr: "(lambda l: (mediana(l), l)[1])([3, 1, 2])",
                expect: "[3, 1, 2]",
              },
            ],
            hints: [
              "Ordene, guarde o tamanho em `n` e trate `n == 0` primeiro.",
              "`n % 2 == 1` quer dizer quantidade ímpar. O meio é `n // 2`.",
              "Na par: `(em_ordem[meio - 1] + em_ordem[meio]) / 2`.",
            ],
            explain:
              "No dia a dia, `statistics.median` faz isso. Escrever uma vez serve para saber o que perguntar a uma ferramenta pronta: o que ela responde quando não há dado nenhum?",
          },
        },
      ],
    },
    {
      id: "quebrar-consertar-voltar",
      title: "Quebrar, consertar, voltar",
      covers: ["dv-medir-a-entrega--falha-e-retrabalho", "dv-medir-a-entrega--recuperacao"],
      blocks: [
        {
          k: "texto",
          text: "A taxa de falha é a parte das publicações que exigiu ação imediata. A de retrabalho é a parte que não estava planejada e só saiu por causa de um problema no ar. São publicações diferentes: a 1.7.0 falhou, e a 1.7.1 foi o retrabalho. Uma falha difícil pode gerar três consertos seguidos. Aí a primeira taxa mal se mexe, e a segunda dispara.",
        },
        {
          k: "tabela",
          caption: "Uma semana ruim, contada nas duas taxas (inventada)",
          head: ["Publicação", "Planejada", "Falhou", "Conta em"],
          rows: [
            ["2.1.0", "sim", "sim", "falha"],
            ["2.1.1, primeiro conserto", "não", "sim", "falha e retrabalho"],
            ["2.1.2, segundo conserto", "não", "não", "retrabalho"],
            ["2.2.0", "sim", "não", "nenhuma"],
          ],
        },
        {
          k: "texto",
          text: "Quatro publicações, 50% de falha e 50% de retrabalho, e só uma delas trouxe alguma coisa nova sem susto. Repare na segunda linha: um conserto feito às pressas também pode falhar, e aí entra nas duas contas.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Marque na hora em que sai",
          text: "Anote se a publicação era planejada no momento em que ela vai ao ar. No fim do mês ninguém lembra, e toda memória melhora com o tempo. Uma coluna a mais no caderno resolve.",
        },
        {
          k: "texto",
          text: "A recuperação conta da publicação que falhou até o serviço voltar ao normal, seja voltando a versão, seja consertando. E aqui mora a armadilha do zero. Falha que ainda está aberta não tem tempo de recuperação: não entra como zero, e também não some. Aparece à parte, como “1 em aberto”. Se nada se recuperou no período, a medida não existe, e o programa diz isso. Quem lê `0 minutos` entende o melhor resultado possível.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "medidas-do-mes",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Passo 2: as medidas do mês",
            prompt:
              "`mediana` já está pronta. Escreva `medidas(pubs)`. Cada publicação é um dicionário: `horas` (do commit ao ar), `planejada` e `falhou` (`True` ou `False`) e `recuperou` (minutos até voltar ao normal; é `None` se não falhou ou se segue aberta). Devolva um dicionário com:\n- `publicacoes`: quantas foram;\n- `tempo`: a mediana das horas;\n- `falha` e `retrabalho`: porcentagem com uma casa, feita com `round(100 * parte / total, 1)`;\n- `recuperacao`: a mediana dos minutos, só das que falharam e já voltaram;\n- `em_aberto`: quantas falharam e ainda não voltaram.\nMedida sem dado vale `None`. Contagem sem dado vale 0.",
            setup: MEDIANA + PUBLICACAO,
            starter: `def medidas(pubs):
    tempos = [p["horas"] for p in pubs]
    return {"publicacoes": len(pubs), "tempo": mediana(tempos)}


JUNHO = [
    {"horas": 3, "planejada": True, "falhou": False, "recuperou": None},
    {"horas": 48, "planejada": True, "falhou": True, "recuperou": 40},
    {"horas": 4, "planejada": False, "falhou": False, "recuperou": None},
]
print(medidas(JUNHO))
`,
            solution: `def medidas(pubs):
    total = len(pubs)
    falhas = [p for p in pubs if p["falhou"]]
    consertos = [p for p in pubs if not p["planejada"]]
    voltaram = [p["recuperou"] for p in falhas if p["recuperou"] is not None]

    falha = None
    retrabalho = None
    if total > 0:
        falha = round(100 * len(falhas) / total, 1)
        retrabalho = round(100 * len(consertos) / total, 1)

    return {
        "publicacoes": total,
        "tempo": mediana([p["horas"] for p in pubs]),
        "falha": falha,
        "retrabalho": retrabalho,
        "recuperacao": mediana(voltaram),
        "em_aberto": len(falhas) - len(voltaram),
    }


JUNHO = [
    {"horas": 3, "planejada": True, "falhou": False, "recuperou": None},
    {"horas": 48, "planejada": True, "falhou": True, "recuperou": 40},
    {"horas": 4, "planejada": False, "falhou": False, "recuperou": None},
]
print(medidas(JUNHO))
`,
            tests: [
              {
                name: "conta as publicações e tira a mediana do tempo",
                expr: '_campos([_pub(3), _pub(5), _pub(2), _pub(48), _pub(4), _pub(1)], "publicacoes", "tempo") == [6, 3.5]',
                expect: "True",
              },
              {
                name: "falha e retrabalho são contas separadas",
                hint: "Falha olha `falhou`. Retrabalho olha `planejada`.",
                expr: '_campos([_pub(1, True, 30), _pub(1, planejada=False), _pub(1, planejada=False), _pub(1), _pub(1), _pub(1)], "falha", "retrabalho") == [16.7, 33.3]',
                expect: "True",
              },
              {
                name: "a recuperação é a mediana das que voltaram",
                hint: "Junte `recuperou` só das falhas em que ele não é None.",
                expr: '_campos([_pub(1, True, 10), _pub(1, True, 400), _pub(1, True, 20), _pub(1)], "recuperacao", "em_aberto") == [20, 0]',
                expect: "True",
              },
              {
                name: "falha aberta fica fora da mediana e dentro de `em_aberto`",
                hint: "Quem não falhou também tem `recuperou` igual a None. Não conte essas.",
                expr: '_campos([_pub(1, True, 40), _pub(1, True), _pub(1), _pub(1), _pub(1)], "falha", "recuperacao", "em_aberto") == [40, 40, 1]',
                expect: "True",
              },
              {
                name: "se nada voltou, ou nada falhou, a recuperação é None, e não 0",
                expr: '[_campos([_pub(1, True)], "recuperacao", "em_aberto"), _campos([_pub(1), _pub(2)], "recuperacao", "em_aberto")]',
                expect: "[[None, 1], [None, 0]]",
              },
              {
                name: "voltou em menos de um minuto conta como volta",
                hint: "0 é um tempo de verdade. Compare com `is not None`, e não com a verdade do número.",
                expr: '_campos([_pub(1, True, 0), _pub(1, True, 0)], "recuperacao", "em_aberto") == [0, 0]',
                expect: "True",
              },
              {
                name: "nenhuma falha é 0%, que é diferente de não ter dado",
                expr: '_campos([_pub(1), _pub(2)], "falha", "retrabalho") == [0, 0]',
                expect: "True",
              },
              {
                name: "mês sem publicação não quebra nem inventa",
                hint: "Dividir por zero para o programa. Só calcule as taxas se houver publicação.",
                expr: '_campos([], "publicacoes", "tempo", "falha", "retrabalho", "recuperacao", "em_aberto")',
                expect: "[0, None, None, None, None, 0]",
              },
            ],
            hints: [
              "Monte listas antes de contar: `falhas` com quem falhou, `consertos` com quem não era planejada, `voltaram` com os minutos de quem voltou.",
              "`mediana` já devolve `None` para lista vazia, então só as duas taxas precisam de um `if`.",
              "`em_aberto` é a quantidade de falhas menos a quantidade das que voltaram.",
            ],
            explain:
              "Três coisas diferentes ficam bem perto umas das outras aqui: zero por cento de falha, que é ótimo; zero minuto de recuperação, que é uma volta instantânea; e `None`, que é não saber. Um painel que mostra 0 nos três casos parabeniza a equipe no mês em que ela não publicou nada.",
          },
        },
      ],
    },
    {
      id: "o-que-cinco-publicacoes-nao-dizem",
      title: "O que cinco publicações não dizem",
      covers: ["dv-medir-a-entrega--amostra-pequena", "dv-medir-a-entrega--comparar-com-quem"],
      blocks: [
        {
          k: "texto",
          text: "Com cinco publicações no mês e uma falha, a taxa é 20%. Mais uma falha e ela vira 40%. Dobrou, e a diferença foi uma tarde ruim. Escreva sempre a quantidade junto da taxa, espere três meses antes de falar em tendência e, quando as falhas forem poucas, conte-as pelo nome. Ler duas falhas ensina mais que olhar 40%.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-peso-de-uma-falha",
            kind: "numero",
            level: "pratica",
            title: "O peso de uma falha",
            prompt:
              "O `aviso` fez 40 publicações no mês e 2 falharam, uma taxa de 5%. Se mais uma dessas 40 tivesse falhado, qual seria a taxa, em porcentagem?",
            answer: 7.5,
            tolerance: 0,
            unit: "%",
            hints: ["Três falhas divididas por quantas publicações? O total não mudou."],
            explain:
              "Uma falha a mais move a taxa 2,5 pontos em 40 publicações e 20 pontos em 5. O mesmo azar parece um tropeço num serviço e uma crise no outro. É por isso que porcentagem sem a quantidade ao lado não deveria sair da sua mesa.",
          },
        },
        {
          k: "texto",
          text: "O contrário também engana: três meses sem falha, com duas publicações em cada um, são seis publicações. Antes de comemorar, pergunte se a equipe ficou mais cuidadosa ou se passou a publicar menos por medo. A frequência ao lado ajuda a separar as duas histórias.",
        },
        {
          k: "texto",
          text: "Compare com quem? Com o mesmo serviço, três meses atrás. O `aviso`, que manda mensagem, publica dez vezes por semana. O programa do tablet, uma vez por mês, quando alguém pode ir até o cais. Os dois podem estar no ritmo certo. Pôr as equipes lado a lado numa tabela ensina todo mundo a escolher trabalho fácil, e a média da casa inteira não descreve nenhum dos serviços.",
        },
      ],
    },
    {
      id: "quando-o-numero-vira-meta",
      title: "Quando o número vira meta",
      covers: ["dv-medir-a-entrega--quando-vira-meta"],
      blocks: [
        {
          k: "texto",
          text: "Número que vira cobrança deixa de medir. Peça frequência, e aparecem publicações que não mudam nada. Peça taxa de falha baixa, e as falhas param de ser anotadas. Ninguém precisa estar mentindo: basta que, na dúvida, cada um passe a decidir a favor do número.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-meta-foi-batida",
            kind: "quiz",
            level: "pratica",
            title: "A meta foi batida",
            prompt:
              "A chefia pediu taxa de falha abaixo de 10%. Em dois meses ela caiu de 30% para 8%, com o mesmo número de publicações. No mesmo período, a taxa de retrabalho foi de 10% para 35%. O que você leva para a conversa?",
            options: [
              {
                text: "Que as duas juntas não fecham, e que é preciso ler essas publicações uma a uma",
                correct: true,
                feedback:
                  "Mais conserto às pressas com menos falha anotada pede explicação. Pode ser marcação, pode ser falha mais cara. A lista responde.",
              },
              {
                text: "Que a meta deu resultado, e que agora vale pôr outra igual para o retrabalho",
                correct: false,
                feedback:
                  "Com duas metas, param de ser anotadas as duas coisas. O serviço continua igual, e você perde o caderno.",
              },
              {
                text: "Que a equipe escondeu falhas, porque é a única explicação para esses números",
                correct: false,
                feedback:
                  "É uma explicação possível. Outra: quebram menos vezes, e cada quebra exige vários consertos. Acusar antes de ler fecha a conversa.",
              },
            ],
            hints: ["De onde vêm publicações não planejadas, se quase nada falha?"],
            explain:
              "Leia as cinco sempre juntas: enganar uma costuma aparecer em outra. E pergunte às pessoas o que nenhuma lista mostra: em que parte do caminho vocês perdem tempo? O que evitam publicar na sexta, e por quê?",
          },
        },
        {
          k: "texto",
          text: "Para que servem os números, então? Para escolher um pedaço do caminho e olhar para ele. Se o tempo até o ar é longo, siga uma mudança do começo ao fim e anote onde ela ficou parada. Se a recuperação demora, ensaie a volta numa terça calma. Mude uma coisa, espere algumas semanas e olhe de novo. Quem escolhe onde mexer é a equipe que faz o caminho todos os dias, e o número só diz se valeu.",
        },
        {
          k: "pense",
          question:
            "O tempo até o ar caiu de 20 horas para 3, e a Nair continua esperando o botão maior há dois meses. Alguém errou a conta?",
          answer:
            "Ninguém. A medida começa no commit, e o botão ainda não tem commit: está numa lista, esperando que alguém comece. A equipe acelerou a parte do caminho que ela mede. Se a espera que dói é a de antes, conte também do pedido até o ar, com outro nome, para não misturar as duas.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-frase-que-conclui-demais",
    kind: "achar-linha",
    lang: "texto",
    level: "desafio",
    title: "A frase que conclui demais",
    prompt:
      "O Leo vai mandar este resumo à diretoria. Os dados do `bilhete`:\n- maio: 5 publicações, 1 falhou;\n- junho: 6 publicações, com 3, 5, 2, 48, 4 e 1 horas do commit até o ar;\n- em junho, 2 falharam: uma voltou ao normal em 40 minutos e a outra segue aberta;\n- em junho, 1 das 6 não era planejada: foi o conserto da primeira falha.\n\nTodas as contas estão certas. Quatro frases afirmam mais do que esses dados sustentam. Marque as quatro.",
    code: "Em junho, o bilhete teve 6 publicações em 30 dias.\nA mediana do commit até o ar foi de 3,5 horas, e a pior levou 48.\nQuem pede uma mudança recebe pronta em 3,5 horas.\nChamamos de falha a publicação que exigiu ação imediata.\nEm junho falharam 2 de 6; em maio, 1 de 5.\nA qualidade está em queda: a falha subiu de 20% para 33%.\nUma falha foi resolvida em 40 minutos, e a outra segue aberta.\nQuando algo quebra, voltamos ao normal em 40 minutos.\nUma das 6 publicações foi um conserto não planejado.\nEstamos atrasados: o aviso publica dez vezes por semana.",
    lines: [3, 6, 8, 10],
    hints: [
      "Para cada frase, pergunte: que dado da lista eu mostraria a quem duvidasse dela?",
      "Uma confunde onde o relógio começa. Outra chama de tendência a diferença de uma falha.",
      "Outra faz uma regra a partir de um caso só e esquece o que está aberto. A última compara com quem não devia.",
    ],
    explain:
      "Reescritas: “do commit até o ar, 3,5 horas; não medimos a espera antes disso”. “2 de 6 contra 1 de 5: é cedo para falar em piora, e estas são as duas falhas”. “Uma voltou em 40 minutos, a outra ainda não voltou”. “O `bilhete` publicou 6 vezes em junho e 5 em maio”. O resumo fica menos animado e continua valendo no mês que vem.",
  },
  recap: [
    "As cinco: tempo até o ar, frequência, recuperação, taxa de falha e taxa de retrabalho. Leia-as juntas.",
    "Escreva o que é falha antes de contar, com os casos de borda, e use a mesma frase todo mês.",
    "Mediana para o caso comum, com o pior ao lado. O tempo até o ar começa no commit, e não no pedido.",
    "Falha aberta aparece à parte. Sem dado não é zero.",
    "A quantidade vai junto da taxa. Com poucas publicações, conte as falhas pelo nome.",
    "Compare o serviço com ele mesmo. Número que vira meta deixa de contar a verdade.",
  ],
};
