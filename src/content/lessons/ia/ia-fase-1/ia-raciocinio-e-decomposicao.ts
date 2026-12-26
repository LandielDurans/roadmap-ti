import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-raciocinio-e-decomposicao",
  opening:
    "A formatura é em 19 de março, e faltam 480 camisetas. Três gráficas mandaram proposta. Você colou as três num pedido só e recebeu uma recomendação firme: feche com a Fio Certo, a mais barata, que entrega no dia 16. Uma colega lê por cima do seu ombro e pergunta: `esses 15 dias são úteis?` São. A camiseta chegaria no dia 22.",
  goal: "No fim você divide um problema em etapas que dá para conferir, aponta em qual delas um erro nasceu e deixa a conta com o código.",
  chapters: [
    {
      id: "onde-o-erro-nasceu",
      title: "Onde o erro nasceu",
      covers: [
        "ia-raciocinio-e-decomposicao--dividir-por-tipo-de-trabalho",
        "ia-raciocinio-e-decomposicao--encadeamento",
      ],
      blocks: [
        {
          k: "texto",
          text: "O pedido único misturava quatro trabalhos: achar o prazo no texto, somar dias a uma data, comparar as três propostas e escrever a recomendação. A resposta trouxe só o último. Se ela está errada, você não sabe se o problema foi de leitura, de conta ou de julgamento, e a única saída é refazer tudo.",
        },
        {
          k: "texto",
          text: "Separe por tipo de trabalho, porque cada tipo erra de um jeito e se confere de outro. Extrair se confere contra o documento. Calcular se confere refazendo a conta. Julgar não tem gabarito, então depende de os dois anteriores estarem certos.",
        },
        {
          k: "tabela",
          caption: "O mesmo problema em etapas, cada uma com a sua prova",
          head: ["Etapa", "O que sai", "Como conferir"],
          rows: [
            [
              "Extrair",
              "Prazo, unidade, custo e o trecho de onde saíram",
              "O trecho existe na proposta?",
            ],
            ["Normalizar", "Todos os prazos ditos do mesmo jeito", "Dia útil virou dia útil?"],
            ["Calcular", "Uma data de entrega por gráfica", "Rodar o código com um caso conhecido"],
            ["Comparar", "Quem chega a tempo e por quanto", "Olhar as datas lado a lado"],
            ["Recomendar", "Uma escolha e o risco dela", "Você, que responde pela festa"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-primeiro-erro",
            kind: "achar-linha",
            level: "aquecimento",
            title: "O primeiro passo errado",
            prompt:
              "Com as etapas registradas, dá para voltar pelo caminho. Compare cada linha com o texto da proposta e marque a linha em que o erro nasceu. As linhas seguintes só o carregam adiante.",
            lang: "texto",
            code: 'Proposta da Fio Certo: "Entregamos as 480 peças em 15 dias úteis após o pedido."\nPedido feito na segunda-feira, 1º de março.\nExtrair: quantidade = 480\nExtrair: prazo = 15 dias\nCalcular: 1º de março + 15 dias = 16 de março\nComparar: 16 de março vem antes de 19 de março\nRecomendar: fechar com a Fio Certo',
            lines: [4],
            hints: [
              "A conta da linha 5 está certa para o número que ela recebeu.",
              "Procure a palavra da proposta que sumiu na passagem de uma etapa para outra.",
            ],
            explain:
              "A extração perdeu a palavra `úteis`. Dali em diante tudo foi feito direito com um dado errado, e por isso a recomendação parecia tão firme. Se a etapa pedisse o trecho original ao lado do valor, `15 dias úteis` ao lado de `15 dias` chamaria a atenção em segundos.",
          },
        },
        {
          k: "texto",
          text: "Encadear prompts é isto: a saída conferida de uma etapa vira a entrada da próxima. A palavra que importa é `conferida`. Entre a extração e a conta existe um portão, e nada passa por ele sem prova.",
        },
        {
          k: "diagrama",
          caption: "O portão fica logo depois da extração, porque todo o resto depende dela",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "textos", label: "Propostas" },
              { id: "extrair", label: "Extrair", hint: "valor e trecho" },
              { id: "portao", label: "O trecho existe?", accent: true },
              { id: "calcular", label: "Calcular", hint: "código" },
              { id: "decidir", label: "Comparar e decidir" },
            ],
            edges: [
              { from: "textos", to: "extrair" },
              { from: "extrair", to: "portao" },
              { from: "portao", to: "calcular", label: "sim" },
              { from: "portao", to: "extrair", label: "não" },
              { from: "calcular", to: "decidir" },
            ],
          },
        },
        {
          k: "texto",
          text: "Etapa custa tempo seu. Modelos atuais resolvem bem muita coisa de vários passos numa chamada só, e a documentação do Claude reserva o encadeamento para quando você precisa inspecionar o meio do caminho ou impor uma sequência. Mais dois casos valem o esforço: as etapas pedem materiais diferentes, ou uma delas vai ser reaproveitada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "encadear-ou-nao",
            kind: "quiz",
            level: "pratica",
            title: "Vale encadear?",
            prompt:
              "Marque as tarefas em que dividir em etapas com conferência entre elas compensa.",
            options: [
              {
                text: "Comparar 12 contratos de aluguel, tirando de cada um a multa, o reajuste e o prazo",
                correct: true,
                feedback:
                  "A comparação só vale se os 36 dados estiverem certos. Confira a extração antes, e ainda guarde a tabela para outras perguntas.",
              },
              {
                text: "Reescrever um parágrafo num tom mais leve",
                correct: false,
                feedback:
                  "Você confere o resultado lendo. Não há nada no meio do caminho que precise ser visto.",
              },
              {
                text: "Decidir se cabe um curso no orçamento, com gastos espalhados em seis faturas",
                correct: true,
                feedback:
                  "Extrair das faturas, somar por código e só então decidir. Um gasto lido errado mudaria a resposta sem deixar rastro.",
              },
              {
                text: "Sugerir nomes para a turma da formatura",
                correct: false,
                feedback:
                  "Não existe erro a localizar, e refazer é barato. Um pedido único resolve.",
              },
            ],
            hints: [
              "Pergunte: se o resultado final vier errado, eu consigo perceber só de olhar para ele?",
              "As duas que compensam têm dados extraídos de vários documentos antes da decisão.",
            ],
            explain:
              "O sinal mais claro é um dado intermediário que decide tudo e não aparece no fim. Quando a conferência final é fácil, a etapa extra só atrasa.",
          },
        },
      ],
    },
    {
      id: "conta-e-com-codigo",
      title: "A conta sai do modelo",
      covers: ["ia-raciocinio-e-decomposicao--codigo-para-calculo"],
      blocks: [
        {
          k: "texto",
          text: "Um modelo de linguagem escreve o resultado de uma soma do mesmo jeito que escreve uma frase: um pedaço de texto por vez. Muitas vezes acerta. O problema é que o acerto e o erro têm a mesma aparência, e para distinguir você teria de refazer a conta. Um programa pequeno resolve de vez: a regra fica à vista, e o mesmo dado dá sempre a mesma resposta.",
        },
        {
          k: "texto",
          text: "Na prática, peça ao assistente que escreva e execute um script e mostre o código junto com o resultado, se ele tiver essa ferramenta. Se não tiver, leve os dados extraídos para uma planilha. A divisão é boa para os dois lados: o modelo é ótimo para transformar `15 dias úteis` em regra, e o código é ótimo para aplicar a regra 480 vezes sem se cansar.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O Python conhece o calendário",
          code: "from datetime import date, timedelta\n\npedido = date(2027, 3, 1)\nprint(pedido.weekday())\nprint(pedido + timedelta(days=15))\nprint((pedido + timedelta(days=5)).weekday())",
          notes: [
            { from: 4, text: "`weekday()` numera os dias a partir da segunda, que é 0." },
            { from: 5, text: "Soma dias corridos. É a conta que a recomendação errada fez." },
            {
              from: 6,
              text: "Sábado é 5 e domingo é 6. Dia útil é todo dia com número menor que 5.",
            },
          ],
          output: "0\n2027-03-16\n5",
        },
        {
          k: "exercicio",
          exercise: {
            id: "dias-uteis",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Quinze dias úteis",
            prompt:
              "Complete `somar_uteis(inicio, dias)`: ela recebe uma data e devolve a data que fica `dias` dias úteis depois. O dia do pedido não conta. Sábado e domingo são pulados. Feriado fica de fora desta versão. Com 0 dias, devolve a própria data.",
            starter: `from datetime import date, timedelta


def somar_uteis(inicio, dias):
    dia = inicio
    contados = 0
    while contados < dias:
        dia = dia + timedelta(days=1)
        # só conta se não for sábado nem domingo
        contados = contados + 1
    return dia


print(somar_uteis(date(2027, 3, 1), 15))
`,
            solution: `from datetime import date, timedelta


def somar_uteis(inicio, dias):
    dia = inicio
    contados = 0
    while contados < dias:
        dia = dia + timedelta(days=1)
        if dia.weekday() < 5:
            contados = contados + 1
    return dia


print(somar_uteis(date(2027, 3, 1), 15))
`,
            tests: [
              {
                name: "15 dias úteis depois de 1º de março é 22 de março",
                hint: "Se deu 16 de março, os fins de semana foram contados.",
                expr: "str(somar_uteis(date(2027, 3, 1), 15))",
                expect: "'2027-03-22'",
              },
              {
                name: "um dia útil depois da sexta é segunda",
                hint: "O laço continua andando no sábado e no domingo, só não conta.",
                expr: "str(somar_uteis(date(2027, 3, 5), 1))",
                expect: "'2027-03-08'",
              },
              {
                name: "pedido feito no sábado começa a contar na segunda",
                expr: "str(somar_uteis(date(2027, 3, 6), 1))",
                expect: "'2027-03-08'",
              },
              {
                name: "dentro da mesma semana não há o que pular",
                expr: "str(somar_uteis(date(2027, 3, 1), 4))",
                expect: "'2027-03-05'",
              },
              {
                name: "zero dias devolve a própria data",
                expr: "str(somar_uteis(date(2027, 3, 1), 0))",
                expect: "'2027-03-01'",
              },
            ],
            hints: [
              "O laço já anda um dia por vez. Falta decidir em quais dias o contador sobe.",
              "`dia.weekday()` devolve 5 no sábado e 6 no domingo.",
              "Ponha `contados = contados + 1` dentro de `if dia.weekday() < 5:`.",
            ],
            explain:
              "O segundo e o terceiro testes valem mais que o primeiro: eles olham a virada do fim de semana, onde esse tipo de conta quebra. O código também deixa à mostra o que ele não sabe. Feriado municipal é um dado que alguém precisa informar, e agora você sabe perguntar por ele.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-faz-melhor",
            kind: "associar",
            level: "aquecimento",
            title: "Quem faz melhor?",
            prompt: "Ligue cada parte do trabalho das camisetas a quem deve cuidar dela.",
            pairs: [
              {
                left: "Achar o prazo no meio de três páginas de proposta",
                right: "O modelo, com o trecho de origem ao lado",
              },
              {
                left: "Transformar o prazo numa data de entrega",
                right: "O código, com a regra à vista",
              },
              {
                left: "Aceitar ou não o risco de receber na véspera",
                right: "Você, que responde pelo resultado",
              },
              {
                left: "Escrever a recusa às outras duas gráficas",
                right: "O modelo, com a sua leitura antes do envio",
              },
            ],
            hints: [
              "Qual parte tem uma resposta exata, igual todas as vezes?",
              "Só uma delas depende de quanto risco alguém topa correr.",
            ],
            explain:
              "Leitura e redação ficam com o modelo, conta fica com o código e risco fica com gente. Quando uma etapa parece difícil de atribuir, em geral são duas etapas coladas.",
          },
        },
      ],
    },
    {
      id: "pensar-antes-de-responder",
      title: "Pensar antes de responder",
      covers: [
        "ia-raciocinio-e-decomposicao--raciocinio-explicito",
        "ia-raciocinio-e-decomposicao--thinking-do-modelo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Cada palavra que o modelo escreve entra no que ele lê para escrever a seguinte. Se a primeira linha já é a conclusão, o resto do texto trabalha para justificá-la. Se as etapas vêm antes, a conclusão se apoia nelas. Por isso pedir o passo a passo ajuda em lógica, conta e planejamento. A técnica ficou conhecida como cadeia de pensamento, ou chain of thought.",
        },
        {
          k: "texto",
          text: "Modelos recentes já fazem isso por conta própria: pensam antes de responder, numa parte separada da resposta. Aí o seu controle passa a ser o nível de esforço. No Claude, ele fica no menu do modelo, dentro do aplicativo, e no parâmetro `effort` da API. Mais esforço gasta mais tempo e mais tokens, e nem sempre melhora. Suba quando um problema difícil estiver saindo raso.",
        },
        {
          k: "texto",
          text: "Para saber se o esforço extra valeu, use um problema com resposta conhecida. A data de entrega da Fio Certo serve: é 22 de março, e você já conferiu com código. Rode nos dois níveis, em conversas novas, e compare. Se os dois acertam, fique com o mais rápido. Se os dois erram do mesmo jeito, o que falta provavelmente é informação no pedido, e pensar mais tempo sobre o dado errado só produz um erro mais bem explicado.",
        },
        {
          k: "comparacao",
          left: {
            title: "Ditar cada passo mental",
            verdict: "evite",
            code: {
              lang: "texto",
              code: "Primeiro leia a proposta 1.\nDepois pense no prazo.\nDepois pense no custo.\nDepois leia a proposta 2...",
            },
            text: "Prende um modelo que pensa a um caminho que talvez seja pior que o dele.",
          },
          right: {
            title: "Dar objetivo e prova",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Escolha a gráfica mais barata que\nentrega até 19 de março.\nAntes de concluir, confira se cada\nprazo está em dias úteis ou corridos.",
            },
            text: "Diz aonde chegar e o que conferir. O caminho fica por conta dele.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Peça o motivo, não a transcrição do pensamento",
          text: "Em alguns modelos atuais do Claude, um pedido para copiar o raciocínio interno, palavra por palavra ou num campo `<thinking>`, pode ser recusado. O que você precisa é outra coisa, e isso ele dá: uma explicação curta e as evidências por trás do resultado.",
        },
        {
          k: "texto",
          text: "E a explicação, quando vem, não prova nada. Ela é um texto sobre a resposta, e pode ser convincente com um erro no meio. O valor dela está em virar lista de conferência: este dado está no documento? Esta conta fecha? Esta regra vale para o meu caso? Pratique com uma.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "explicacao-com-furo",
            kind: "achar-linha",
            level: "pratica",
            title: "Convincente e errada",
            prompt:
              "Esta explicação foi escrita para a aula, sobre outra gráfica, a Ponto a Ponto. O pedido é de 480 peças, feito em 1º de março, uma segunda. Marque o passo em que o raciocínio quebra. Os dados dos passos 1 e 2 estão mesmo na proposta.",
            lang: "texto",
            code: "1. A gráfica começa a produzir 2 dias úteis depois do pedido.\n2. Ela faz 40 peças por dia útil, então 480 peças levam 12 dias úteis.\n3. Somando os dois prazos, são 14 dias úteis.\n4. Uma semana tem 7 dias, então 14 dias úteis são duas semanas.\n5. Duas semanas depois de 1º de março é 15 de março.\n6. A entrega chega com quatro dias de folga para a formatura.",
            lines: [4],
            hints: [
              "Refaça cada passo usando só o que veio antes dele. Os três primeiros fecham.",
              "Quantos dias úteis cabem numa semana?",
            ],
            explain:
              "Uma semana tem 5 dias úteis, então 14 dias úteis são duas semanas e mais quatro dias: a entrega cai em 19 de março, no dia da festa. Os passos 5 e 6 estão certos a partir do 4, e é isso que torna a explicação bonita. A folga de quatro dias não existe.",
          },
        },
      ],
    },
    {
      id: "quem-escreveu-nao-revisa",
      title: "Quem escreveu não revisa",
      covers: [
        "ia-raciocinio-e-decomposicao--rascunho-critica-revisao",
        "ia-raciocinio-e-decomposicao--perguntas-que-abrem-o-problema",
      ],
      blocks: [
        {
          k: "texto",
          text: "A recomendação está pronta e você escreve, na mesma conversa: `revise e veja se está certo`. O modelo relê o próprio texto junto com todos os argumentos que ele deu para chegar ali. Fica mais fácil defender do que reprovar. Em conversa nova ele recebe só o texto, o critério e a fonte, como um revisor que acabou de entrar na sala.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O pedido para o revisor, em conversa nova",
          code: "<propostas>(os três textos originais)</propostas>\n<recomendacao>(o rascunho, sem dizer quem escreveu)</recomendacao>\n\nReprove ou aprove a recomendação por estes critérios:\n- todo prazo citado aparece igual na proposta, com a unidade;\n- a data de entrega bate com o prazo;\n- o risco da opção escolhida está dito.\nPara cada falha, copie o trecho da recomendação e o da proposta.\nNão reescreva o texto. Se não houver falha, diga isso.",
          notes: [
            { from: 1, text: "A fonte vai junto. Sem ela, o revisor só avalia estilo." },
            {
              from: 4,
              to: 7,
              text: "O critério escrito. Sem ele, a crítica vira lista de sugestões de gosto.",
            },
            {
              from: 9,
              text: "Crítica e correção em passos separados: você decide quais falhas procedem antes de alguém mexer no texto.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "ordem-da-revisao",
            kind: "ordenar",
            level: "pratica",
            title: "Do rascunho à versão final",
            prompt:
              "Ponha em ordem o ciclo de rascunho, crítica e revisão. O critério é escrito antes de existir qualquer texto, para ninguém ajustar a régua ao resultado.",
            items: [
              "Escrever o critério de aprovação",
              "Pedir o rascunho",
              "Levar rascunho, critério e fonte para uma conversa nova",
              "Receber as falhas, cada uma com o trecho que a mostra",
              "Decidir quais falhas procedem",
              "Pedir a correção só dessas falhas",
            ],
            hints: [
              "A primeira etapa não depende de nenhum texto pronto.",
              "Entre receber a crítica e corrigir, falta alguém julgar a própria crítica.",
            ],
            explain:
              "O passo de decidir costuma ser pulado. Um revisor a quem se pede defeito encontra defeito, e parte deles é implicância. Corrigir tudo às cegas troca um texto com um erro por um texto com outro.",
          },
        },
        {
          k: "texto",
          text: "O revisor confere o que foi escrito. O que ninguém escreveu pede outra pergunta, e ela vem antes de aceitar a primeira linha de raciocínio: que premissas esta recomendação usa sem dizer? Que opção ficou de fora? Qual é o argumento mais forte contra ela? A última rende mais que `tem certeza?`, que só convida o modelo a trocar de opinião ou a repetir a mesma.",
        },
        {
          k: "pense",
          question:
            "A Ponto a Ponto entrega em 19 de março, no dia da festa. Que premissa, se cair, derruba a escolha dela?",
          answer:
            "A de que nada atrasa. São 14 dias úteis exatos, sem um de folga. Se alguém demora um dia para aprovar a arte, se há um feriado no meio ou se uma máquina para, a camiseta chega depois da formatura. A conta estava certa e a decisão continuava frágil. Só a pergunta sobre premissas mostra isso.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-cadeia-inteira",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "A cadeia inteira",
    prompt:
      "O modelo já extraiu os dados, e o resto da cadeia é seu. Cada proposta é um dicionário com `nome`, `texto`, `trecho`, `prazo` (número), `uteis` (`True` ou `False`) e `custo`. Escreva `extracao_ok(p)`: verdadeira se o `trecho` está no `texto`, se o número do prazo é uma das palavras do `trecho` e se `uteis` combina com a presença de `úteis` no `texto`. Depois escreva `decidir(propostas, pedido, limite)`, que devolve um dicionário com `refazer` (nomes com extração reprovada), `atrasadas` (nomes que chegam depois do limite) e `escolha` (o nome da mais barata entre as que chegam até o limite, ou `None`; em empate, a que veio antes). As listas seguem a ordem recebida. `somar_uteis` já está pronta, e `timedelta(days=n)` soma dias corridos.",
    setup: `from datetime import date, timedelta


def somar_uteis(inicio, dias):
    dia = inicio
    while dias > 0:
        dia = dia + timedelta(days=1)
        if dia.weekday() < 5:
            dias = dias - 1
    return dia


def proposta(nome, texto, trecho, prazo, uteis, custo):
    return {
        "nome": nome,
        "texto": texto,
        "trecho": trecho,
        "prazo": prazo,
        "uteis": uteis,
        "custo": custo,
    }
`,
    starter: `def extracao_ok(p):
    # o trecho está no texto? o número é uma palavra do trecho? a unidade combina?
    return True


def decidir(propostas, pedido, limite):
    refazer = []
    atrasadas = []
    escolhida = None
    for p in propostas:
        if not extracao_ok(p):
            refazer.append(p["nome"])
            continue
        entrega = pedido + timedelta(days=p["prazo"])
        # e quando o prazo é em dias úteis?
        # e se passar do limite?
        # e se for mais barata que a escolhida até aqui?
    return {
        "refazer": refazer,
        "atrasadas": atrasadas,
        "escolha": escolhida["nome"] if escolhida else None,
    }


propostas = [
    proposta("Fio Certo", "Entrega em 15 dias úteis.", "15 dias", 15, False, 900),
    proposta("Ponto a Ponto", "Prazo: 14 dias úteis.", "14 dias úteis", 14, True, 1100),
    proposta("Estampa Boa", "Em 15 dias corridos.", "15 dias corridos", 15, False, 1300),
]
print(decidir(propostas, date(2027, 3, 1), date(2027, 3, 19)))
`,
    solution: `def extracao_ok(p):
    return (
        p["trecho"] in p["texto"]
        and str(p["prazo"]) in p["trecho"].split()
        and p["uteis"] == ("úteis" in p["texto"])
    )


def decidir(propostas, pedido, limite):
    refazer = []
    atrasadas = []
    escolhida = None
    for p in propostas:
        if not extracao_ok(p):
            refazer.append(p["nome"])
            continue
        if p["uteis"]:
            entrega = somar_uteis(pedido, p["prazo"])
        else:
            entrega = pedido + timedelta(days=p["prazo"])
        if entrega > limite:
            atrasadas.append(p["nome"])
        elif escolhida is None or p["custo"] < escolhida["custo"]:
            escolhida = p
    return {
        "refazer": refazer,
        "atrasadas": atrasadas,
        "escolha": escolhida["nome"] if escolhida else None,
    }


propostas = [
    proposta("Fio Certo", "Entrega em 15 dias úteis.", "15 dias", 15, False, 900),
    proposta("Ponto a Ponto", "Prazo: 14 dias úteis.", "14 dias úteis", 14, True, 1100),
    proposta("Estampa Boa", "Em 15 dias corridos.", "15 dias corridos", 15, False, 1300),
]
print(decidir(propostas, date(2027, 3, 1), date(2027, 3, 19)))
`,
    tests: [
      {
        name: "trecho cortado antes de `úteis` é barrado",
        hint: 'A extração disse que são dias corridos, e o texto fala em `úteis`. Compare `p["uteis"]` com `"úteis" in p["texto"]`.',
        expr: 'extracao_ok(proposta("A", "Entrega em 15 dias úteis.", "15 dias", 15, False, 1))',
        expect: "False",
      },
      {
        name: "trecho que não existe no texto é barrado",
        expr: 'extracao_ok(proposta("A", "Entrega em 15 dias.", "em até 15 dias", 15, False, 1))',
        expect: "False",
      },
      {
        name: "prazo 5 não passa com um trecho que diz 15",
        hint: "O texto `5` está dentro de `15`. Compare com as palavras: `trecho.split()`.",
        expr: 'extracao_ok(proposta("A", "Entrega em 15 dias úteis.", "15 dias úteis", 5, True, 1))',
        expect: "False",
      },
      {
        name: "extração fiel passa",
        expr: 'extracao_ok(proposta("A", "Entrega em 14 dias úteis.", "14 dias úteis", 14, True, 1))',
        expect: "True",
      },
      {
        name: "a mais barata não ganha se a extração falhou",
        hint: "Proposta reprovada vai para `refazer` e não concorre.",
        expr: 'decidir([proposta("Fio", "Em 15 dias úteis.", "15 dias", 15, False, 900), proposta("Ponto", "Em 14 dias úteis.", "14 dias úteis", 14, True, 1100)], date(2027, 3, 1), date(2027, 3, 19))',
        expect: "{'refazer': ['Fio'], 'atrasadas': [], 'escolha': 'Ponto'}",
      },
      {
        name: "dia útil e dia corrido dão datas diferentes",
        hint: "Use `somar_uteis` quando `uteis` for verdadeiro e `timedelta` quando não for.",
        expr: 'decidir([proposta("Fio", "Em 15 dias úteis.", "15 dias úteis", 15, True, 900), proposta("Boa", "Em 15 dias corridos.", "15 dias corridos", 15, False, 1300)], date(2027, 3, 1), date(2027, 3, 19))',
        expect: "{'refazer': [], 'atrasadas': ['Fio'], 'escolha': 'Boa'}",
      },
      {
        name: "chegar no próprio dia do limite ainda vale",
        hint: "Atrasada é a que chega depois do limite: `entrega > limite`.",
        expr: 'decidir([proposta("Ponto", "Em 14 dias úteis.", "14 dias úteis", 14, True, 1)], date(2027, 3, 1), date(2027, 3, 19))["escolha"]',
        expect: "'Ponto'",
      },
      {
        name: "se ninguém chega a tempo, não há escolha",
        expr: 'decidir([proposta("A", "Em 30 dias.", "30 dias", 30, False, 1)], date(2027, 3, 1), date(2027, 3, 19))',
        expect: "{'refazer': [], 'atrasadas': ['A'], 'escolha': None}",
      },
      {
        name: "entre as que chegam, ganha a mais barata",
        hint: "Guarde a primeira que serve e troque só quando aparecer uma de custo menor.",
        expr: 'decidir([proposta("A", "Em 3 dias.", "3 dias", 3, False, 50), proposta("B", "Em 9 dias.", "9 dias", 9, False, 20), proposta("C", "Em 1 dias.", "1 dias", 1, False, 30)], date(2027, 3, 1), date(2027, 3, 19))["escolha"]',
        expect: "'B'",
      },
    ],
    hints: [
      "Comece por `extracao_ok`: são três condições ligadas por `and`. Rode e veja se os quatro primeiros testes passam.",
      'Em `decidir`, a data depende da unidade: um `if p["uteis"]` com `somar_uteis` e um `else` com `timedelta`.',
      'Para a escolha: `elif escolhida is None or p["custo"] < escolhida["custo"]: escolhida = p`.',
    ],
    explain:
      "A gráfica mais barata foi barrada na extração, antes de qualquer conta, que é onde o erro da abertura nasceu. Se `refazer` não está vazia, a escolha ainda é provisória: volte ao texto, corrija o dado e rode de novo. No seu projeto, o modelo preenche o dicionário, este código confere e calcula, e a recomendação escrita vem por último, com o argumento mais forte contra ela.",
  },
  recap: [
    "Divida por tipo de trabalho: extrair, calcular e julgar erram de jeitos diferentes.",
    "Ponha a conferência logo depois da extração, com o trecho de origem ao lado de cada valor.",
    "Conta vai para o código, que mostra a regra e dá sempre a mesma resposta.",
    "Com um modelo que pensa antes de responder, dê o objetivo e a prova, e ajuste o esforço.",
    "Explicação convincente não prova a resposta. Use cada passo como item de conferência.",
    "Crítica rende mais em conversa nova, com critério escrito e a fonte junto.",
  ],
};
