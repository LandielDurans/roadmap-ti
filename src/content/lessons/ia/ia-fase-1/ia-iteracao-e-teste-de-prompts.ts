import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-iteracao-e-teste-de-prompts",
  opening:
    "O prompt da pet shop lê a mensagem do cliente e devolve o dia e a hora do banho. Na versão 3 você consertou `quinta de manhã`, que saía errado havia uma semana, e pôs no ar na mesma tarde. No sábado, dois cachorros chegam para o horário das 10h. `Amanhã às 10` funcionava na versão 2 e parou de funcionar na 3. Ninguém percebeu, porque ninguém olhou.",
  goal: "No fim você mede duas versões de um prompt nos mesmos casos, mostra o que a mudança consertou e o que quebrou, e decide com isso se a nova entra.",
  chapters: [
    {
      id: "os-casos-vem-antes",
      title: "Os casos vêm antes do prompt",
      covers: [
        "ia-iteracao-e-teste-de-prompts--casos-antes-do-prompt",
        "ia-iteracao-e-teste-de-prompts--criterio-mensuravel",
      ],
      blocks: [
        {
          k: "texto",
          text: "Você olhou um caso, o que estava quebrado. É assim que quase todo mundo ajusta prompt, e é por isso que o conserto de hoje vira a surpresa de sábado. A saída é juntar de 10 a 20 mensagens reais e escrever, ao lado de cada uma, a resposta que você espera. Faça isso antes de escrever o prompt. Se você só define o esperado depois de ver a resposta, tende a aceitar o que veio.",
        },
        {
          k: "tabela",
          caption: "Cinco casos da pet shop, para um prompt que devolve `dia | hora`",
          head: ["Mensagem", "Esperado", "Por que está no conjunto"],
          rows: [
            ["Quinta às 14h pode ser?", "`quinta | 14h`", "O caso comum"],
            [
              "Amanhã às 10 (escrita numa sexta)",
              "`sábado | 10h`",
              "Só se resolve sabendo que dia é hoje",
            ],
            ["Quinta de manhã", "`quinta | falta`", "Falta informação, e ninguém deve chutar"],
            ["Quinta não, melhor sexta às 9h", "`sexta | 9h`", "O primeiro dia citado é o errado"],
            ["Vocês dão banho em gato?", "`nenhum`", "Não é agendamento"],
          ],
        },
        {
          k: "texto",
          text: "Repare na coluna do meio: cada esperado se confere com um sim ou não. `Resposta boa` não serve de critério, porque a sua nota muda conforme o cansaço. Quando der, deixe a conferência para um programa: igual ou diferente, contém ou não contém, até tantas palavras. Sobra a parte que só gente julga, como o tom de uma resposta.",
        },
        {
          k: "texto",
          text: "Mesmo essa parte encolhe quando você a quebra em perguntas. Suponha que outro prompt responda à cliente do gato. Em vez de dar nota 7 à simpatia, pergunte: a primeira frase responde se dão banho em gato? A resposta promete algum serviço que a loja não tem? Cabe em três frases? As três têm resposta exata. Só a quarta, `eu mandaria isto a uma cliente?`, depende de você, e fica mais fácil depois das outras.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-caso-que-falta",
            kind: "quiz",
            level: "aquecimento",
            title: "O caso que falta",
            prompt:
              "Um colega montou 12 casos, todos tirados de mensagens reais, todos com dia e hora escritos com clareza. O prompt dele acertou os 12. O que você acrescentaria primeiro?",
            options: [
              {
                text: "Mais 12 mensagens com dia e hora claros, para ter volume",
                correct: false,
                feedback:
                  "O prompt já mostrou que sabe fazer isso. Doze repetições do caso fácil deixam a nota mais bonita e não contam nada novo.",
              },
              {
                text: "`Pode ser semana que vem?`, com o esperado `falta | falta`",
                correct: true,
                feedback:
                  "É o caso em que a resposta certa é admitir que falta dado. Sem ele, você não sabe se o prompt inventa horário.",
              },
              {
                text: "Cinquenta mensagens inventadas pela própria IA",
                correct: false,
                feedback:
                  "Ajudam a dar volume mais tarde. Agora faltam as confusões dos seus clientes, e essas a IA não conhece.",
              },
              {
                text: "Uma nota de 0 a 10 para cada resposta",
                correct: false,
                feedback:
                  "O dia está certo ou errado. A nota põe opinião onde já existia uma resposta exata.",
              },
            ],
            hints: [
              "Que tipo de mensagem nunca aparece nesses 12 casos?",
              "Pense no que o prompt faria se o cliente não dissesse a hora.",
            ],
            explain:
              "Um conjunto de casos vale pelo que ele consegue reprovar. O comum entra porque é o que mais chega. Os difíceis entram porque é neles que uma versão nova quebra sem avisar.",
          },
        },
      ],
    },
    {
      id: "o-placar-tem-dois-lados",
      title: "O placar tem dois lados",
      covers: ["ia-iteracao-e-teste-de-prompts--uma-mudanca-por-vez"],
      blocks: [
        {
          k: "texto",
          text: "Com os casos na mão, a rotina é rodar todos na versão antiga, todos na nova, e comparar linha a linha. Sem API, uma planilha resolve: uma linha por caso, uma coluna por versão, uma conversa nova para cada rodada. Os resultados que aparecem nesta aula foram inventados para o exercício; os seus vêm do seu assistente.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "empate-que-esconde",
            kind: "prever",
            level: "pratica",
            title: "O empate que esconde",
            prompt:
              "Estes são os resultados das duas versões nos mesmos quatro casos. Escreva exatamente o que o programa imprime, nas duas linhas. Em Python, somar valores `True` e `False` conta os verdadeiros.",
            lang: "python",
            code: 'v2 = {"quinta 14h": True, "amanhã 10h": True, "quinta cedo": False, "gato": True}\nv3 = {"quinta 14h": True, "amanhã 10h": False, "quinta cedo": True, "gato": True}\n\nprint(sum(v2.values()), sum(v3.values()))\nprint([caso for caso in v2 if v2[caso] and not v3[caso]])',
            accept: ["3 3\n['amanhã 10h']"],
            hints: [
              "Conte quantos `True` há em cada versão. O `print` com dois valores põe um espaço entre eles.",
              "A segunda linha lista os casos que passavam na v2 e não passam na v3, no formato de lista do Python.",
            ],
            explain:
              "Três a três. Pelo total, nada mudou. Pela lista, um cliente perdeu o horário. Por isso o total nunca vai sozinho: ao lado dele vêm o que a mudança consertou e o que ela quebrou.",
          },
        },
        {
          k: "texto",
          text: "A outra metade da disciplina é mudar uma coisa por vez. Se você troca a ordem do prompt, acrescenta dois exemplos e reescreve uma regra, e a nota sobe, qual das três ajudou? Talvez uma tenha ajudado muito e outra atrapalhado um pouco. Você vai carregar as três para sempre, porque não sabe qual tirar. Uma mudança, uma rodada, uma conclusão.",
        },
        {
          k: "pense",
          question:
            "Uma mudança por vez é lento. Quando dá para juntar duas sem perder a informação?",
          answer:
            "Quando elas mexem em casos que não se cruzam. Informar a data de hoje afeta `amanhã`; dizer o que fazer com pergunta sobre gato afeta `nenhum`. Se as duas entram juntas e só esses casos mudam, você ainda sabe quem fez o quê. Se um caso inesperado muda, separe as duas e rode de novo.",
        },
      ],
    },
    {
      id: "sorte-ou-melhora",
      title: "Sorte ou melhora?",
      covers: ["ia-iteracao-e-teste-de-prompts--variacao-entre-execucoes"],
      blocks: [
        {
          k: "texto",
          text: "O mesmo prompt com a mesma mensagem pode dar respostas diferentes, porque o modelo sorteia entre as continuações prováveis. Então um acerto isolado diz pouco. Quanto? Dá para calcular.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "tres-acertos-seguidos",
            kind: "numero",
            level: "pratica",
            title: "Três acertos seguidos",
            prompt:
              "Um caso acerta em 80% das execuções. Você roda três vezes, e as rodadas não influenciam uma à outra. Qual é a chance de as três saírem certas? Responda em porcentagem, com uma casa decimal.",
            answer: 51.2,
            tolerance: 0.3,
            unit: "%",
            hints: [
              "A chance de duas coisas independentes acontecerem juntas é uma vezes a outra.",
              "0,8 vezes 0,8 vezes 0,8. Depois multiplique por 100.",
            ],
            explain:
              "Um prompt que erra uma em cada cinco vezes passa em três rodadas seguidas em metade das tentativas. Com uma rodada só, ele parece perfeito em 80% das vezes. Rodar mais vezes não conserta nada, mas tira a venda dos seus olhos.",
          },
        },
        {
          k: "texto",
          text: "Na prática, rode cada caso de três a cinco vezes e separe três situações: passou em todas, falhou em todas, oscilou. A terceira é a mais interessante. Se `no fim da tarde` vira 17h numa rodada e 18h na outra, o pedido deixou essa decisão aberta. O remédio é uma frase que decida, e não uma nova rodada até sair o número que você queria.",
        },
        {
          k: "comparacao",
          left: {
            title: "Deixa margem",
            verdict: "evite",
            code: {
              lang: "texto",
              code: "Converta períodos do dia\nem um horário aproximado.",
            },
            text: "Cada rodada escolhe uma aproximação diferente, e todas obedecem ao pedido.",
          },
          right: {
            title: "Decide",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Se vier só o período (de manhã,\nfim da tarde), escreva falta na hora.\nA atendente vai confirmar.",
            },
            text: "Existe uma única resposta certa, e ela não inventa horário para o cliente.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "firme-oscila-falha",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Firme, oscila ou falha",
            prompt:
              'Complete `separar(resultados)`. A entrada liga cada caso à lista das rodadas dele, como `{"gato": [True, True, False]}`. Devolva um dicionário com três listas, nesta ordem: `"firme"` (passou em todas), `"oscila"` (passou em algumas) e `"falha"` (não passou em nenhuma). Mantenha a ordem dos casos. `all(lista)` é verdadeiro se todos forem, e `any(lista)`, se algum for.',
            starter: `def separar(resultados):
    grupos = {"firme": [], "oscila": [], "falha": []}
    for caso, rodadas in resultados.items():
        # decida o grupo olhando todas as rodadas, não só a primeira
        if rodadas[0]:
            grupos["firme"].append(caso)
        else:
            grupos["falha"].append(caso)
    return grupos


print(separar({
    "quinta 14h": [True, True, True],
    "fim da tarde": [True, False, True],
    "gato": [False, False, False],
}))
`,
            solution: `def separar(resultados):
    grupos = {"firme": [], "oscila": [], "falha": []}
    for caso, rodadas in resultados.items():
        if all(rodadas):
            grupos["firme"].append(caso)
        elif any(rodadas):
            grupos["oscila"].append(caso)
        else:
            grupos["falha"].append(caso)
    return grupos


print(separar({
    "quinta 14h": [True, True, True],
    "fim da tarde": [True, False, True],
    "gato": [False, False, False],
}))
`,
            tests: [
              {
                name: "um caso de cada tipo",
                expr: 'separar({"a": [True, True], "b": [True, False], "c": [False, False]})',
                expect: "{'firme': ['a'], 'oscila': ['b'], 'falha': ['c']}",
              },
              {
                name: "começar errando não quer dizer falhar sempre",
                hint: "Olhe a lista inteira: algum `True` já tira o caso de `falha`.",
                expr: 'separar({"b": [False, True, True]})',
                expect: "{'firme': [], 'oscila': ['b'], 'falha': []}",
              },
              {
                name: "um erro na última rodada já derruba o firme",
                expr: 'separar({"b": [True, True, True, True, False]})["oscila"]',
                expect: "['b']",
              },
              {
                name: "a ordem dos casos é mantida",
                expr: 'separar({"z": [True], "a": [True], "m": [True]})["firme"]',
                expect: "['z', 'a', 'm']",
              },
            ],
            hints: [
              "São três perguntas em ordem: todas passaram? alguma passou? então nenhuma.",
              "Troque a condição do `if` por `all(rodadas)` e acrescente um `elif` antes do `else`.",
              '`elif any(rodadas): grupos["oscila"].append(caso)`',
            ],
            explain:
              "Quem olha só a primeira rodada chama de firme um caso que falha às vezes. Com os três grupos, você sabe onde mexer: `falha` pede informação ou regra nova, e `oscila` pede uma decisão que o prompt deixou no ar.",
          },
        },
      ],
    },
    {
      id: "nome-antes-do-conserto",
      title: "Dê nome à falha antes de consertar",
      covers: ["ia-iteracao-e-teste-de-prompts--classificar-falhas"],
      blocks: [
        {
          k: "texto",
          text: "Diante de um erro, a mão vai direto para o fim do prompt e acrescenta uma regra: `se o cliente disser amanhã, preste atenção`. Vinte erros depois, o prompt é uma colcha de exceções que se contradizem. Antes de escrever, pergunte por que falhou. São poucas as causas, e cada uma tem um conserto diferente.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "nome-da-falha",
            kind: "associar",
            level: "pratica",
            title: "Qual é a causa?",
            prompt: "Cinco falhas do prompt da pet shop. Ligue cada uma à causa.",
            pairs: [
              {
                left: "`Amanhã` cai no dia errado, e o prompt não diz que dia é hoje",
                right: "Faltou informação",
              },
              {
                left: "O prompt pede `um horário próximo`, e a hora muda a cada rodada",
                right: "Instrução ambígua",
              },
              {
                left: "Pede `só uma linha` e, mais abaixo, `explique a escolha`",
                right: "Instruções em conflito",
              },
              {
                left: "Dia e hora certos, escritos `14:00` em vez de `14h`",
                right: "Formato",
              },
              {
                left: "Você anotou sexta, e a cliente tinha escrito sábado",
                right: "Erro do gabarito",
              },
            ],
            hints: [
              "Em qual delas o modelo acertou e quem errou foi você?",
              "Falta de informação se resolve com um dado. Ambiguidade se resolve com uma decisão.",
            ],
            explain:
              "Repare que só duas pedem uma frase nova. O conflito se resolve apagando uma linha, e o erro do gabarito se conserta na planilha. Existe ainda uma sexta causa, o limite do modelo. Se o caso continua falhando com tudo claro, troque quem faz aquela parte: conta de datas, por exemplo, fica melhor em código.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "linhas-que-brigam",
            kind: "achar-linha",
            level: "pratica",
            title: "As linhas que brigam",
            prompt:
              "O programa da agenda quebra porque, em algumas rodadas, a resposta traz uma frase depois do horário. Nas outras vem certa. Marque as duas linhas do prompt que não podem ser cumpridas ao mesmo tempo.",
            lang: "texto",
            code: "Você agenda banhos para uma pet shop.\nHoje é sexta-feira, 5 de março.\nLeia a mensagem e devolva uma única linha: dia | hora.\nSe faltar o dia ou a hora, escreva falta no lugar.\nSe a mensagem não for de agendamento, escreva nenhum.\nExplique numa frase como você chegou ao dia.",
            lines: [3, 6],
            hints: [
              "Oscilar entre dois comportamentos é sinal de duas ordens diferentes.",
              "Uma linha limita o tamanho da resposta. Outra pede algo que não cabe nesse tamanho.",
            ],
            explain:
              "A última linha deve ter entrado num dia em que alguém queria entender um erro, e ficou. O conserto é removê-la, ou dar à explicação um lugar no formato, como um terceiro campo. Acrescentar `é PROIBIDO escrever frases` deixaria as duas ordens brigando em volume mais alto.",
          },
        },
        {
          k: "texto",
          text: "Prefira a menor mudança que ataca a causa: corrigir uma frase, tirar uma frase e, só em último caso, somar outra. Desconfie do conserto que cita o próprio caso. `Se disserem amanhã às 10, responda sábado` passa no teste e está errado na segunda-feira. `Hoje é sexta-feira, 5 de março`, com a data trocada a cada dia, resolve esse caso, o `depois de amanhã` e o `semana que vem`.",
        },
        {
          k: "texto",
          text: "Uma mesma causa costuma explicar várias falhas. Por isso agrupe antes de consertar: liste os casos que falharam, escreva a causa ao lado de cada um e comece pelo grupo maior. Anote também quais casos aprovados dependem da frase em que você vai mexer. São eles que você olha primeiro na próxima rodada.",
        },
      ],
    },
    {
      id: "os-casos-que-voce-nao-olhou",
      title: "Os casos que você não olhou",
      covers: [
        "ia-iteracao-e-teste-de-prompts--casos-reservados",
        "ia-iteracao-e-teste-de-prompts--versionar-prompts",
      ],
      blocks: [
        {
          k: "texto",
          text: "Depois de cinco versões, o prompt passa nos 12 casos. Claro que passa: você mexeu nele até passar. Para saber se ele funciona com a mensagem de amanhã, separe alguns casos no começo, uns quatro em cada dezesseis, e não olhe para eles enquanto ajusta. Rode só no fim. Se a nota cair muito ali, o prompt decorou os seus exemplos.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "reservados-reprovaram",
            kind: "quiz",
            level: "pratica",
            title: "Os reservados reprovaram",
            prompt:
              "A versão 5 passa em 12 de 12 casos de ajuste e em 2 de 4 reservados. O que você faz?",
            options: [
              {
                text: "Põe no ar: 14 de 16 é uma nota boa",
                correct: false,
                feedback:
                  "A nota que imita a vida real é a dos quatro, e ela é metade. Os outros 12 participaram da escrita do prompt.",
              },
              {
                text: "Ajusta o prompt até os dois passarem e chama de versão 6",
                correct: false,
                feedback:
                  "Agora eles também moldaram o prompt. Você ficou sem nenhum caso que diga como ele se sai no que nunca viu.",
              },
              {
                text: "Procura a causa das duas falhas, faz um conserto que valha para outros casos e separa reservados novos",
                correct: true,
                feedback:
                  "As falhas viram aprendizado, os dois casos passam para o grupo de ajuste e a prova final volta a ser honesta.",
              },
              {
                text: "Troca os dois casos, porque eram difíceis demais",
                correct: false,
                feedback:
                  "Se vieram de clientes de verdade, outros parecidos vão chegar. Difícil não é motivo para sair do conjunto.",
              },
            ],
            hints: [
              "Um caso reservado que você usou para ajustar ainda é reservado?",
              "A boa resposta tem duas partes: uma sobre a causa e outra sobre a próxima prova.",
            ],
            explain:
              "Mensagens novas chegam todo dia, então repor os reservados custa pouco. É só separar quatro da semana, antes de olhar.",
          },
        },
        {
          k: "texto",
          text: "Guarde cada versão com o que você sabia na hora. Um arquivo de texto no Git basta, e uma pasta com arquivos numerados também. Daqui a três meses, a pergunta vai ser por que aquela frase estranha está ali.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "historico.txt (exemplo)",
          code: "v4, 8 de março, modelo: o nome do que você usou\nmudou: a data de hoje entrou na segunda linha\nmotivo: amanhã caía no dia errado em 2 de 12 casos\najuste: 11 firmes, 1 oscila (antes: 9 firmes, 3 falham)\nquebrou: nada\nreservados: não rodei ainda",
          notes: [
            { from: 1, text: "Sem o nome do modelo, o resultado não se compara com nada." },
            { from: 3, text: "O motivo é o que permite apagar a frase no dia em que ele acabar." },
            { from: 5, text: "A linha que faltava na versão 3 da abertura." },
          ],
        },
        {
          k: "texto",
          text: "Esse histórico rende mais quando o modelo muda. Rode os casos no novo antes de confiar, com o prompt igual. Depois teste o caminho contrário: tire uma regra antiga e rode de novo. Muita instrução existe para contornar a fraqueza de um modelo que você nem usa mais. Se tirar não piora nada, ela sai.",
        },
      ],
    },
  ],
  challenge: {
    id: "entra-ou-nao-entra",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "Entra ou não entra?",
    prompt:
      "Escreva `avaliar(antes, depois, reservados)`. Os três ligam cada caso à lista de rodadas (`True` ou `False`). `antes` e `depois` têm os mesmos casos, e `reservados` traz só rodadas da versão nova. Um caso está aprovado quando passou em todas as rodadas. Devolva um dicionário com `consertou` (não estava aprovado e agora está), `quebrou` (estava aprovado e agora não está), `oscila` (na versão nova, passou em algumas e falhou em outras) e `adotar`. As listas seguem a ordem de `antes`. `adotar` só é `True` se nada quebrou, se existe pelo menos um reservado e se todos os reservados estão aprovados.",
    starter: `def avaliar(antes, depois, reservados):
    consertou = []
    quebrou = []
    oscila = []
    for caso in antes:
        era = all(antes[caso])
        agora = all(depois[caso])
        # preencha as três listas

    return {
        "consertou": consertou,
        "quebrou": quebrou,
        "oscila": oscila,
        "adotar": sum(map(all, depois.values())) >= sum(map(all, antes.values())),
    }


v2 = {"quinta 14h": [True, True], "amanhã 10h": [True, True], "quinta cedo": [False, False]}
v3 = {"quinta 14h": [True, True], "amanhã 10h": [True, False], "quinta cedo": [True, True]}
print(avaliar(v2, v3, {"sábado 9h": [True, True]}))
`,
    solution: `def avaliar(antes, depois, reservados):
    consertou = []
    quebrou = []
    oscila = []
    for caso in antes:
        era = all(antes[caso])
        agora = all(depois[caso])
        if agora and not era:
            consertou.append(caso)
        if era and not agora:
            quebrou.append(caso)
        if any(depois[caso]) and not agora:
            oscila.append(caso)
    prova = len(reservados) > 0 and all(all(r) for r in reservados.values())
    return {
        "consertou": consertou,
        "quebrou": quebrou,
        "oscila": oscila,
        "adotar": prova and not quebrou,
    }


v2 = {"quinta 14h": [True, True], "amanhã 10h": [True, True], "quinta cedo": [False, False]}
v3 = {"quinta 14h": [True, True], "amanhã 10h": [True, False], "quinta cedo": [True, True]}
print(avaliar(v2, v3, {"sábado 9h": [True, True]}))
`,
    tests: [
      {
        name: "empate no total não autoriza a troca",
        hint: "`adotar` não olha o total. Basta um caso em `quebrou` para ser `False`.",
        expr: 'avaliar({"a": [True], "b": [False]}, {"a": [False], "b": [True]}, {"r": [True]})',
        expect: "{'consertou': ['b'], 'quebrou': ['a'], 'oscila': [], 'adotar': False}",
      },
      {
        name: "caso firme que passou a oscilar conta como quebrado",
        hint: "Um caso pode estar em `quebrou` e em `oscila` ao mesmo tempo. Use `if` separados.",
        expr: 'avaliar({"a": [True, True]}, {"a": [True, False]}, {"r": [True]})',
        expect: "{'consertou': [], 'quebrou': ['a'], 'oscila': ['a'], 'adotar': False}",
      },
      {
        name: "conserta sem quebrar e passa nos reservados: entra",
        expr: 'avaliar({"a": [True], "b": [False, True]}, {"a": [True], "b": [True, True]}, {"r": [True, True]})',
        expect: "{'consertou': ['b'], 'quebrou': [], 'oscila': [], 'adotar': True}",
      },
      {
        name: "reservado que oscila segura a troca",
        hint: "Cada reservado também precisa passar em todas as rodadas dele.",
        expr: 'bool(avaliar({"a": [False]}, {"a": [True]}, {"r": [True, False], "s": [True, True]})["adotar"])',
        expect: "False",
      },
      {
        name: "sem reservados não há prova, então não entra",
        hint: "`all` de uma lista vazia dá `True`. Confira antes se existe algum reservado.",
        expr: 'bool(avaliar({"a": [False]}, {"a": [True]}, {})["adotar"])',
        expect: "False",
      },
      {
        name: "tirar uma regra sem piorar nada também pode entrar",
        hint: "A lista `consertou` vazia não impede a troca.",
        expr: 'bool(avaliar({"a": [True]}, {"a": [True]}, {"r": [True]})["adotar"])',
        expect: "True",
      },
    ],
    hints: [
      "Comece pelas listas: três `if` independentes dentro do laço, usando `era` e `agora`.",
      "Oscila quer dizer que alguma rodada passou e nem todas: `any(depois[caso]) and not agora`.",
      "`adotar` junta três condições: `len(reservados) > 0`, `all(all(r) for r in reservados.values())` e `not quebrou`.",
    ],
    explain:
      "O ponto de partida decidia pelo total e aprovaria a versão que derrubou o `amanhã às 10`. A regra daqui é rígida de propósito. Na vida real você pode aceitar uma quebra pequena em troca de um ganho grande, mas aí é uma escolha escrita no histórico, com nome e motivo. Quando o prompt for para produção, esse mesmo quadro vira avaliação automática.",
  },
  recap: [
    "Junte os casos e o esperado antes de mexer no prompt, com pelo menos um em que falta informação.",
    "Compare caso a caso. O total esconde a troca de um acerto por outro.",
    "Mude uma coisa por rodada, senão você não sabe o que ajudou.",
    "Rode cada caso algumas vezes. Oscilar mostra uma decisão que o prompt deixou aberta.",
    "Descubra a causa da falha antes de escrever. Às vezes o conserto é apagar uma linha.",
    "Guarde casos que não participaram do ajuste e registre modelo, motivo e resultado de cada versão.",
  ],
};
