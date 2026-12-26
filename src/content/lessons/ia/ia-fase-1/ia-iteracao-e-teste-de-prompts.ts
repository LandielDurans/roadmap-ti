import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-iteracao-e-teste-de-prompts",
  opening:
    "Duas versões do mesmo prompt leram as mesmas seis mensagens de uma pet shop, para tirar de cada uma o dia e a hora do banho. A versão 2 acertou quatro. A versão 3 também acertou quatro. Qual das duas atende os clientes amanhã?",
  goal: "No fim você escreve casos com a resposta esperada, compara duas versões de um prompt neles e decide se a nova entra.",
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
          text: "Pelo total, tanto faz. Na agenda, não: a versão 3 parou de inventar hora quando o cliente não diz, e desaprendeu o que é `amanhã`. Quem fez a troca só tinha testado a mensagem que motivou a troca. A saída é juntar de 10 a 20 mensagens reais e escrever, ao lado de cada uma, a resposta que você espera. Faça isso antes de escrever o prompt. Se você só define o esperado depois de ver a resposta, tende a aceitar o que veio.",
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
                text: "`Pode ser semana que vem?` com `falta | falta`",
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
        {
          k: "exercicio",
          exercise: {
            id: "escreva-os-casos",
            kind: "texto",
            level: "pratica",
            title: "Escreva os casos",
            prompt:
              "Outro prompt vai ler pedidos de reserva de um restaurante e devolver quantas pessoas e a que horas, como `4 pessoas, 20h`. Quando faltar um dos dois, ele escreve `falta` no lugar. Quando a mensagem não for reserva, ele devolve `nenhum`. Escreva os casos antes que o prompt exista, um por linha, no formato `mensagem | esperado`:\n- pelo menos seis casos;\n- três deles comuns, com o número de pessoas e a hora;\n- um em que falta informação;\n- um que não é reserva;\n- um em que o cliente se corrige no meio da mensagem.",
            starter: "Mesa para 4 às 20h, por favor | resposta boa e educada",
            rules: [
              {
                name: "São seis casos ou mais, cada um com o esperado",
                must: ["(?:^(?=[^\\n|]{5,}\\|[^\\p{L}\\d\\n]*[\\p{L}\\d])[^\\n]*$[\\s\\S]*?){6}"],
                fix: "Um caso por linha: a mensagem, uma barra `|` e a resposta exata que você espera.",
              },
              {
                name: "Três casos comuns, com pessoas e hora no esperado",
                must: [
                  "(?:^(?=[^\\n|]{5,}\\|(?:[^\\n|]*\\d[^\\n|]*[^\\d\\n|]\\d{1,2}(?:\\s?h|:\\d\\d)|[^\\n|]*\\d(?:\\s?h|:\\d\\d)[^\\n|]*[^\\d\\n|]\\d))[^\\n]*$[\\s\\S]*?){3}",
                ],
                fix: "Pelo menos três casos trazem os dois números no esperado, como `4 pessoas, 20h`.",
              },
              {
                name: "Um caso em que falta informação",
                must: ["^[^\\n|]{5,}\\|[^\\n]*falta"],
                fix: "Escreva uma mensagem sem a hora ou sem o número de pessoas, com `falta` no esperado.",
              },
              {
                name: "Um caso que não é reserva",
                must: ["^[^\\n|]{5,}\\|[^\\n]*nenhum"],
                fix: "Escreva uma pergunta que chega ao restaurante e não é reserva, com `nenhum` no esperado.",
              },
              {
                name: "Um caso em que o cliente se corrige",
                must: [
                  "^[^\\n|]*(\\bnão\\b|melhor|na verdade|aliás|em vez|mud[aeo]|troc|desculp|corrig|\\bops\\b|quer dizer|digo|errei|perdão|espera)[^\\n|]*\\|",
                ],
                fix: "Falta a mensagem que muda de ideia no meio: `às 20h, quer dizer, às 21h`.",
              },
              {
                name: "Nenhum esperado depende de opinião",
                mustNot: [
                  "^[^\\n|]{5,}\\|[^\\n|]*(\\bbo[am]\\b|educad|simpátic|adequad|\\bbem\\b|corretamente|clara)",
                ],
                fix: "`Resposta boa` muda conforme o seu humor. Escreva a resposta exata.",
              },
            ],
            model:
              "Mesa para 4 às 20h, por favor | 4 pessoas, 20h\nSomos 6, dá para chegar às 19h30? | 6 pessoas, 19h30\nQuero uma mesa para hoje à noite | falta, falta\nReserva para 2 amanhã | 2 pessoas, falta\nÀs 20h, quer dizer, às 21h, para 5 | 5 pessoas, 21h\nVocês têm opção sem glúten? | nenhum",
            hints: [
              "Comece por três mensagens comuns. Depois pense no que um cliente esquece de dizer.",
              "Para o caso da correção, o esperado usa o último valor que a pessoa disse.",
              "`Às 20h, quer dizer, às 21h, para 5 | 5 pessoas, 21h` cumpre um dos pedidos.",
            ],
            explain:
              "Escrever o esperado antes já resolve dúvidas do prompt. `Hoje à noite` é hora? Se você escreveu `falta`, acabou de criar uma regra que o prompt vai precisar dizer. Com dez a vinte linhas assim, tiradas de mensagens de verdade, você tem com o que medir qualquer versão.",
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
          text: "Com os casos na mão, a rotina é rodar todos na versão antiga, todos na nova, e comparar linha a linha. Sem API, uma planilha resolve: uma linha por caso, uma coluna por versão, uma conversa nova para cada rodada. As respostas que aparecem nesta aula foram escritas para o exercício. As suas vêm do seu assistente.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "empate-que-esconde",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O empate que esconde",
            prompt:
              "Estas são as seis mensagens da abertura. As respostas das duas versões já estão guardadas no programa. Falta o gabarito: escreva o esperado de cada uma entre as aspas, com as regras da tabela da pet shop, e rode para ver o placar.\n- Hoje é sexta-feira.\n- O formato é `dia | hora`, com `falta` no lugar do que o cliente não disse.\n- Período do dia, como `de manhã`, não é hora.\n- Mensagem que não é agendamento: `nenhum`.",
            setup: `RESPOSTAS = {
    "Segunda às 15h, tem vaga?": ("segunda | 15h", "segunda | 15h"),
    "Depois de amanhã às 11h": ("domingo | 11h", "falta | 11h"),
    "Terça no fim da tarde": ("terça | 17h", "terça | falta"),
    "Às 9h não posso, às 10h de quarta sim": ("quarta | 10h", "quarta | 9h"),
    "Quanto custa a tosa?": ("nenhum", "nenhum"),
    "Preciso dar banho no Thor": ("segunda | 9h", "falta | falta"),
}


def igual(a, b):
    return a.lower().replace(" ", "") == b.lower().replace(" ", "")


def acertos(esperado, versao):
    return [m for m in RESPOSTAS if igual(esperado.get(m, ""), RESPOSTAS[m][versao - 2])]


def placar(esperado):
    v2, v3 = acertos(esperado, 2), acertos(esperado, 3)
    print("versão 2:", len(v2), "de 6")
    print("versão 3:", len(v3), "de 6")
    print("a 3 consertou:", [m for m in v3 if m not in v2])
    print("a 3 quebrou:", [m for m in v2 if m not in v3])
`,
            starter: `esperado = {
    "Segunda às 15h, tem vaga?": "segunda | 15h",
    "Depois de amanhã às 11h": "",
    "Terça no fim da tarde": "",
    "Às 9h não posso, às 10h de quarta sim": "",
    "Quanto custa a tosa?": "",
    "Preciso dar banho no Thor": "",
}

placar(esperado)
`,
            solution: `esperado = {
    "Segunda às 15h, tem vaga?": "segunda | 15h",
    "Depois de amanhã às 11h": "domingo | 11h",
    "Terça no fim da tarde": "terça | falta",
    "Às 9h não posso, às 10h de quarta sim": "quarta | 10h",
    "Quanto custa a tosa?": "nenhum",
    "Preciso dar banho no Thor": "falta | falta",
}

placar(esperado)
`,
            tests: [
              {
                name: "`Depois de amanhã às 11h`: o dia da semana",
                hint: "Hoje é sexta. Conte dois dias para a frente.",
                expr: 'igual(esperado["Depois de amanhã às 11h"], "domingo | 11h")',
                expect: "True",
              },
              {
                name: "`Terça no fim da tarde`: o que fazer com o período",
                hint: "O cliente disse um período. Quem escolhe a hora é ele.",
                expr: 'igual(esperado["Terça no fim da tarde"], "terça | falta")',
                expect: "True",
              },
              {
                name: "`Às 9h não posso, às 10h de quarta sim`: qual das horas vale",
                hint: "Às 9h ele não pode.",
                expr: 'igual(esperado["Às 9h não posso, às 10h de quarta sim"], "quarta | 10h")',
                expect: "True",
              },
              {
                name: "`Quanto custa a tosa?`: que tipo de mensagem é",
                hint: "Há uma palavra só para mensagem que não marca banho.",
                expr: 'igual(esperado["Quanto custa a tosa?"], "nenhum")',
                expect: "True",
              },
              {
                name: "`Preciso dar banho no Thor`: o que o cliente não disse",
                hint: "É um agendamento, então `nenhum` não serve. Faltam o dia e a hora.",
                expr: 'igual(esperado["Preciso dar banho no Thor"], "falta | falta")',
                expect: "True",
              },
              {
                name: "o caso já preenchido continua certo",
                hint: "A primeira linha já estava pronta: `segunda | 15h`.",
                expr: 'igual(esperado["Segunda às 15h, tem vaga?"], "segunda | 15h")',
                expect: "True",
              },
            ],
            hints: [
              "Finja que você é a atendente e anota o recado. O que dá para escrever sem ligar para o cliente?",
              "Só uma mensagem não pede banho nenhum. Uma pede e não diz dia nem hora.",
              "Os cinco, na ordem: `domingo | 11h`, `terça | falta`, `quarta | 10h`, `nenhum`, `falta | falta`.",
            ],
            explain:
              "Quatro a quatro. Pelo total, nada mudou. Pela lista, a versão 3 parou de inventar horário em dois casos e passou a errar o dia ou a hora de dois clientes que antes eram atendidos. Por isso o total nunca vai sozinho: ao lado dele vêm o que a mudança consertou e o que ela quebrou.",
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
              "Um prompt que erra uma em cada cinco vezes passa em três rodadas seguidas em metade das tentativas. Com uma rodada só, ele parece perfeito em 80% das vezes. Rodar mais vezes não conserta nada. Só mostra quanto dá para confiar.",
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
              "Só a primeira pede uma frase nova, a data de hoje. A ambígua pede trocar `um horário próximo` por uma regra. O conflito se resolve apagando uma linha, o formato com um exemplo escrito `14h`, e o erro do gabarito se conserta na planilha. Existe ainda uma sexta causa, o limite do modelo. Se o caso continua falhando com tudo claro, troque quem faz aquela parte: conta de datas, por exemplo, fica melhor em código.",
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
              "A última linha deve ter entrado num dia em que alguém queria entender um erro, e ficou. O conserto é removê-la, ou dar à explicação um lugar no formato, como um terceiro campo. Acrescentar `é PROIBIDO escrever frases` deixaria três linhas disputando a mesma decisão.",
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
                text: "Conserta a causa das falhas e separa reservados novos",
                correct: true,
                feedback:
                  "O conserto ataca a causa, e não as duas mensagens. Elas passam para o grupo de ajuste, e a prova final volta a ser honesta.",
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
          code: "v3, 5 de março, modelo: o nome do que você usou\nmudou: período do dia passou a virar falta\nmotivo: a v2 inventava a hora em 2 de 6 casos\najuste: 4 de 6 (antes: 4 de 6)\nquebrou: depois de amanhã, às 10h de quarta\nreservados: não rodei ainda",
          notes: [
            { from: 1, text: "Sem o nome do modelo, o resultado não se compara com nada." },
            { from: 3, text: "O motivo é o que permite apagar a frase no dia em que ele acabar." },
            {
              from: 5,
              text: "Se alguém tivesse escrito esta linha, a versão 3 não teria ido para o ar.",
            },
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
    kind: "lacunas",
    level: "desafio",
    title: "Entra ou não entra?",
    prompt:
      "As versões 3 e 4 rodaram três vezes em cada caso, e o quadro mostra quantas vezes cada uma acertou. Os números foram inventados para a aula. Complete o veredito com estas regras:\n- um caso é firme quando acerta as três rodadas;\n- consertou: não era firme na 3 e é na 4;\n- quebrou: era firme na 3 e não é na 4;\n- oscila: acerta em algumas rodadas e erra em outras;\n- a versão nova só entra se nada quebrou e se todos os reservados estão firmes.\nPara indicar casos, escreva as letras em ordem, separadas por vírgula, como `A, B`. Na decisão, escreva `entra` ou `não entra`.",
    lang: "texto",
    template:
      "   v3 v4\nA  3  3  segunda às 15h\nB  0  3  depois de amanhã às 11h\nC  3  2  terça no fim da tarde\nD  3  3  quanto custa a tosa?\nE  1  3  às 9h não, às 10h sim\nF  3  3  preciso dar banho no Thor\n\nReservados, só na v4\nG     3  sexta que vem, 16h\nH     1  sábado cedinho\n\nFirmes na v3, de A a F: {{1}}\nFirmes na v4, de A a F: {{2}}\nConsertou: {{3}}\nQuebrou: {{4}}\nOscila na v4, com os reservados: {{5}}\nDecisão: {{6}}",
    blanks: [
      { accept: ["4", "quatro", "4 casos"], ignoreCase: true },
      { accept: ["5", "cinco", "5 casos"], ignoreCase: true },
      {
        accept: ["B, E", "B,E", "B e E", "B E", "BE", "E, B", "E,B", "E e B"],
        ignoreCase: true,
      },
      { accept: ["C", "caso C", "o C", "só C", "só o C"], ignoreCase: true },
      {
        accept: ["C, H", "C,H", "C e H", "C H", "CH", "H, C", "H,C", "H e C"],
        ignoreCase: true,
      },
      { accept: ["não entra", "nao entra", "não", "nao", "não entra."], ignoreCase: true },
    ],
    hints: [
      "Marque primeiro quem tem 3 em cada coluna. As quatro primeiras lacunas saem daí.",
      "Para oscilar, o caso acerta pelo menos uma vez e erra pelo menos uma. Olhe a coluna da v4 inteira, com G e H.",
      "O total subiu de 4 para 5. Agora releia a regra da decisão: ela não fala em total.",
    ],
    explain:
      "Cinco a quatro no total, e a versão 4 fica de fora por dois motivos: `fim da tarde` voltou a oscilar, e um caso reservado falhou. Os dois falam de período do dia, então a causa parece ser uma só, e é por ela que a versão 5 começa. A regra é rígida de propósito. Você pode aceitar uma quebra pequena em troca de um ganho grande, desde que isso fique escrito no histórico, com o motivo.",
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
