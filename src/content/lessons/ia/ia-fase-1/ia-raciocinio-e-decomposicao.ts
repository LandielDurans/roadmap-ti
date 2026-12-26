import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-raciocinio-e-decomposicao",
  opening:
    "A formatura é em 19 de março, e faltam 480 camisetas. Três gráficas mandaram proposta. Você colou as três num pedido só e recebeu uma recomendação firme: feche com a Fio Certo, a mais barata, que entrega no dia 16. Uma colega lê por cima do seu ombro e pergunta: `esses 15 dias são úteis?` São. A camiseta chegaria no dia 22.",
  goal: "No fim você divide um problema em etapas que dá para conferir, aponta em qual delas um erro nasceu e tira a conta das mãos do modelo.",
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
            ["Extrair", "Prazo, unidade e custo", "Bate com a proposta, palavra por palavra?"],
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
              "A extração perdeu a palavra `úteis`. Dali em diante tudo foi feito direito com um dado errado, e por isso a recomendação parecia tão firme. Quem confere a extração com a proposta aberta vê a palavra que falta em segundos. Quem confere só a recomendação não tem como ver.",
          },
        },
        {
          k: "texto",
          text: "Encadear prompts é isto: a saída conferida de uma etapa vira a entrada da próxima. A palavra que importa é `conferida`. Entre a extração e a conta existe um portão. O campo com o trecho copiado, do tópico anterior, ajuda nele, desde que o trecho venha com a unidade.",
        },
        {
          k: "diagrama",
          caption: "O portão fica logo depois da extração, porque todo o resto depende dela",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "textos", label: "Propostas" },
              { id: "extrair", label: "Extrair", hint: "valor e unidade" },
              { id: "portao", label: "Bate com o original?", accent: true },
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
                text: "Comparar a multa e o prazo de 12 contratos de aluguel",
                correct: true,
                feedback:
                  "A comparação só vale se os 24 dados estiverem certos. Confira a extração antes, e ainda guarde a tabela para outras perguntas.",
              },
              {
                text: "Reescrever um parágrafo do convite da formatura num tom mais leve",
                correct: false,
                feedback:
                  "Você confere o resultado lendo. Não há nada no meio do caminho que precise ser visto.",
              },
              {
                text: "Ver se um curso cabe no mês, com os gastos em seis faturas",
                correct: true,
                feedback:
                  "Extrair das faturas, somar por código e só então decidir. Um gasto lido errado mudaria a resposta sem deixar rastro.",
              },
              {
                text: "Sugerir dez nomes divertidos para a turma pôr na camiseta",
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
          text: "Na prática, peça ao assistente que escreva e execute um script e mostre o código junto com o resultado, se ele tiver essa ferramenta. Se não tiver, leve os dados extraídos para uma planilha. A divisão é boa para os dois lados: o modelo é ótimo para transformar `15 dias úteis` em regra, e o código é ótimo para aplicar a regra mil vezes sem se cansar.",
        },
        {
          k: "texto",
          text: "Pôr a regra no papel também revela o que ela não dizia. `Dia útil` parece claro até alguém perguntar se a gráfica abre no sábado. Um modelo pode responder sem perguntar. O programa do exercício está pronto, e ele obriga você a decidir.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "dias-uteis",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Que dias contam?",
            prompt:
              "O programa conta 15 dias a partir do pedido e chega a 16 de março, o erro da abertura, porque conta todos os dias da semana. Mude só as duas listas, deixando em cada uma os números dos dias em que a gráfica trabalha:\n- a Fio Certo trabalha de segunda a sexta;\n- a Estampa Boa trabalha de segunda a sábado.\nRode e compare as datas com o dia 19, o da formatura.",
            starter: `from datetime import date, timedelta

# 0 segunda, 1 terça, 2 quarta, 3 quinta, 4 sexta, 5 sábado, 6 domingo
fio_certo = [0, 1, 2, 3, 4, 5, 6]
estampa_boa = [0, 1, 2, 3, 4, 5, 6]


# daqui para baixo está pronto
def entrega(pedido, prazo, trabalha):
    dia = pedido
    while prazo > 0:
        dia = dia + timedelta(days=1)
        if dia.weekday() in trabalha:
            prazo = prazo - 1
    return dia


pedido = date(2027, 3, 1)
print("Fio Certo:", entrega(pedido, 15, fio_certo))
print("Estampa Boa:", entrega(pedido, 15, estampa_boa))
`,
            solution: `from datetime import date, timedelta

# 0 segunda, 1 terça, 2 quarta, 3 quinta, 4 sexta, 5 sábado, 6 domingo
fio_certo = [0, 1, 2, 3, 4]
estampa_boa = [0, 1, 2, 3, 4, 5]


# daqui para baixo está pronto
def entrega(pedido, prazo, trabalha):
    dia = pedido
    while prazo > 0:
        dia = dia + timedelta(days=1)
        if dia.weekday() in trabalha:
            prazo = prazo - 1
    return dia


pedido = date(2027, 3, 1)
print("Fio Certo:", entrega(pedido, 15, fio_certo))
print("Estampa Boa:", entrega(pedido, 15, estampa_boa))
`,
            tests: [
              {
                name: "a Fio Certo entrega em 22 de março, depois da festa",
                hint: "Sábado é 5 e domingo é 6. Se deu dia 16, os dois ainda estão na lista.",
                expr: "str(entrega(date(2027, 3, 1), 15, fio_certo))",
                expect: "'2027-03-22'",
              },
              {
                name: "a Estampa Boa entrega em 18 de março, na véspera",
                hint: "Ela só folga no domingo.",
                expr: "str(entrega(date(2027, 3, 1), 15, estampa_boa))",
                expect: "'2027-03-18'",
              },
              {
                name: "na Fio Certo, um dia depois da sexta é segunda",
                hint: "A lista da Fio Certo vai de 0 a 4.",
                expr: "str(entrega(date(2027, 3, 5), 1, fio_certo))",
                expect: "'2027-03-08'",
              },
              {
                name: "na Estampa Boa, um dia depois da sexta é sábado",
                hint: "Sábado é o número 5, e ele fica na lista dela.",
                expr: "str(entrega(date(2027, 3, 5), 1, estampa_boa))",
                expect: "'2027-03-06'",
              },
            ],
            hints: [
              "Cada número é um dia da semana. Quais são os dias de folga de cada gráfica?",
              "Apague o 5 e o 6 de uma lista e só o 6 da outra.",
              "`fio_certo = [0, 1, 2, 3, 4]` e `estampa_boa = [0, 1, 2, 3, 4, 5]`.",
            ],
            explain:
              "O mesmo `15 dias úteis` dá duas datas, uma depois da festa e outra na véspera, conforme o sábado conte ou não. O código deixa essa pergunta à mostra, e a resposta vem de um telefonema para a gráfica. Feriado é outra: esta versão não conhece nenhum, e agora você sabe perguntar por ele.",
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
                right: "O modelo, com o original aberto para conferir",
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
        {
          k: "exercicio",
          exercise: {
            id: "divida-o-problema",
            kind: "texto",
            level: "pratica",
            title: "Divida este problema",
            prompt:
              "Você quer alugar um apartamento e tem três anúncios. Cada um diz, espalhados no texto, o aluguel e o condomínio por mês e o IPTU por ano. O limite é de 1.600 reais por mês, somando tudo. Divida a escolha em etapas, uma por linha, no formato `etapa | o que sai dela | como confiro`:\n- pelo menos quatro etapas, na ordem em que acontecem;\n- uma que copia os dados dos anúncios;\n- uma que põe todos os valores na mesma unidade;\n- uma conta feita fora do modelo, dizendo onde;\n- a decisão no fim, dizendo quem decide.\nPerguntar ao modelo se está certo não conta como conferência.",
            starter:
              "Pedir para a IA ler os três anúncios e dizer qual é o melhor apartamento para mim.",
            rules: [
              {
                name: "São quatro etapas ou mais, com as três partes",
                must: [
                  "(?:^[ \\t]*\\|?[^\\n|]{3,}\\|[^\\n|]{3,}\\|[^\\n|]{3,}\\|?[ \\t]*$[\\s\\S]*?){4}",
                ],
                fix: "Uma etapa por linha, com duas barras `|`: a etapa, o que sai dela e como você confere.",
              },
              {
                name: "Uma etapa tira os dados dos anúncios",
                must: [
                  "^(?=[^\\n]*(anúncio|aluguel|condom|iptu|valor|preço|dados))[^\\n]*(extra|copi|tir[ao]|anot|list|levant|\\bler\\b|leitura|leio|peg|separ|colet|ach[ao]|localiz|transcre|junt)",
                ],
                fix: "A primeira etapa copia o aluguel, o condomínio e o IPTU de cada anúncio.",
              },
              {
                name: "Uma etapa põe tudo na mesma unidade",
                must: [
                  "(\\b12\\b|doze|mesma (unidade|medida|base)|normaliz|convert|^(?=[^\\n]*(iptu|anua(l|is)|por ano|ao ano|tudo|todos os))[^\\n]*(mensal|mensais|por mês|ao mês|para o mês))",
                ],
                fix: "O IPTU vem por ano e o resto por mês. Que etapa resolve isso?",
              },
              {
                name: "A conta é feita fora do modelo",
                must: [
                  "^(?=[^\\n]*(\\bsom|calcul(ar|o|e|amos)\\b|cálculo|\\bconta|total))[^\\n]*(código|planilha|script|programa|calculadora|excel|fórmula|python|no papel|à mão)",
                  "(extra|copi|tir[ao]|anot|list|levant|\\bler\\b|leitura|leio|peg|separ|colet|localiz|transcre|junt)[^\\n]*\\n[\\s\\S]*(código|planilha|script|programa|calculadora|excel|fórmula|python|no papel|à mão)",
                ],
                fix: "Na linha da conta, diga onde ela é feita: planilha, calculadora ou código. Ela vem depois de copiar os dados.",
              },
              {
                name: "A decisão vem depois da conta e tem dono",
                must: [
                  "(som|calcul|conta|total)[\\s\\S]*\\n[^\\n]*(decid|decis|escolh|optar|fico com)",
                  "^(?=[^\\n]*(decid|decis|escolh|optar|fico com))[^\\n]*(\\beu\\b|decido|escolho|fico|nós|família|casal|quem (vai|mora|paga)|minha|meu|mim|comigo)",
                ],
                fix: "A última etapa é a decisão. Diga na linha dela quem decide.",
              },
              {
                name: "Nenhuma conferência é perguntar ao modelo se está certo",
                mustNot: [
                  "(pergunt|ped[ie])[^\\n|]{0,20}(ia|modelo|chat|assistente)[^\\n|]{0,20}se[^\\n|]{0,12}cert[ao]",
                ],
                fix: "O modelo que errou também pode aprovar o erro. Confira contra o anúncio ou refaça a conta.",
              },
            ],
            model:
              "Extrair os valores | aluguel, condomínio e IPTU de cada anúncio | leio os três anúncios ao lado da tabela, número por número\nNormalizar | tudo em reais por mês, com o IPTU dividido por 12 | refaço uma das divisões na calculadora\nSomar na planilha | o total por mês de cada apartamento | testo a fórmula com valores fáceis, como 1.000 + 100 + 10\nComparar com o limite | quais ficam em até 1.600 reais | olho os três totais lado a lado\nDecidir | um apartamento e o motivo | eu decido, depois de visitar os que sobraram",
            hints: [
              "Pense no que precisa existir antes de cada coisa: não há soma sem os valores, nem comparação sem a soma.",
              "Aluguel e condomínio são por mês, e o IPTU é por ano. Há uma etapa escondida aí.",
              "Comece com `Extrair os valores | aluguel, condomínio e IPTU de cada anúncio | ...`.",
            ],
            explain:
              "O teste da divisão é imaginar um erro em cada linha. Se o IPTU entrou inteiro num mês, em que etapa você perceberia? Se a resposta for `só no fim`, falta uma conferência antes. As duas primeiras linhas podem ficar com o modelo. A terceira fica com a planilha, e a última com você.",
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
              "Esta explicação foi escrita para a aula, sobre outra gráfica, a Ponto a Ponto. O pedido é de 480 peças, feito em 1º de março, uma segunda. Marque a linha em que o raciocínio quebra. Os dados das linhas 1 e 2 estão mesmo na proposta.",
            lang: "texto",
            code: "A gráfica começa a produzir 2 dias úteis depois do pedido.\nEla faz 40 peças por dia útil, então 480 peças levam 12 dias úteis.\nSomando os dois prazos, são 14 dias úteis.\nUma semana tem 7 dias, então 14 dias úteis são duas semanas.\nDuas semanas depois de 1º de março é 15 de março.\nA entrega chega com quatro dias de folga para a formatura.",
            lines: [4],
            hints: [
              "Refaça cada linha usando só o que veio antes dela. As três primeiras fecham.",
              "Quantos dias úteis cabem numa semana?",
            ],
            explain:
              "Uma semana tem 5 dias úteis, então 14 dias úteis são duas semanas e mais quatro dias: a entrega cai em 19 de março, no dia da festa. As linhas 5 e 6 estão certas a partir da 4, e é isso que torna a explicação bonita. A folga de quatro dias não existe.",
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
          title: "O pedido para o revisor",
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
    kind: "numero",
    level: "desafio",
    title: "A cadeia inteira",
    prompt:
      "Uma excursão leva 43 pessoas por dois dias e roda 500 km no total. Chegaram três propostas:\n- Rota Sul: `Ônibus de 46 lugares, 800 reais por diária, com 150 km incluídos em cada uma. Quilômetro a mais: 4 reais.`\n- Via Leste: `Ônibus de 44 lugares, dois deles reservados à nossa equipe. 750 reais por diária, sem limite de quilômetros.`\n- Bom Caminho: `Van com motorista para 22 passageiros. 500 reais por diária, cada van, sem limite de quilômetros.`\nA etapa de extração devolveu isto, numa ilustração escrita para a aula: `Rota Sul, 46 lugares, 800 por diária. Via Leste, 44 lugares, 750 por diária. Bom Caminho, 22 lugares, 500 por diária.`\nRefaça a cadeia:\n1. confira a extração contra as propostas;\n2. calcule o total da viagem em cada empresa, na calculadora ou numa planilha;\n3. descarte quem não leva as 43 pessoas.\nQuanto custa, no total, a mais barata que serve?",
    answer: 2000,
    tolerance: 0,
    unit: "reais",
    hints: [
      "Cada proposta tem uma condição que sumiu na extração. Procure o que limita e o que multiplica.",
      "Quantos lugares sobram para passageiros na Via Leste? Quantos quilômetros passam dos incluídos na Rota Sul? Quantas vans são necessárias?",
      "A Rota Sul fica em 2.400 reais, e a Via Leste só leva 42 pessoas. Falta a conta de duas vans por dois dias.",
    ],
    explain:
      "Com os dados da extração, a Via Leste ganharia por 1.500 reais e deixaria uma pessoa na calçada. A Rota Sul pareceria custar 1.600, sem os 200 km a mais, e a Bom Caminho 1.000, com uma van só. Três erros, todos nascidos na primeira etapa, e nenhuma conta errada depois dela. Por isso a conferência fica ali, antes de qualquer soma.",
  },
  recap: [
    "Divida por tipo de trabalho: extrair, calcular e julgar erram de jeitos diferentes.",
    "Ponha a conferência logo depois da extração, com o original aberto ao lado.",
    "Conta vai para o código ou para a planilha, que mostram a regra e dão sempre a mesma resposta.",
    "Com um modelo que pensa antes de responder, dê o objetivo e a prova, e ajuste o esforço.",
    "Explicação convincente não prova a resposta. Use cada passo como item de conferência.",
    "Crítica rende mais em conversa nova, com critério escrito e a fonte junto.",
  ],
};
