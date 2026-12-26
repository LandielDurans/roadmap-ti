import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-engenharia-de-contexto",
  opening:
    "Você digita doze palavras: `a prova mudou para o dia 26, refaça o cronograma até lá`. Antes de chegar nelas, o modelo lê o edital inteiro do concurso, que fala em dia 12, os dois cronogramas que terminam no dia 12 e as 40 mensagens em que vocês discutiram isso. Quantas vezes ele encontrou cada data?",
  goal: "No fim você calcula o que ocupa a janela de uma conversa, escolhe o que entra nela e escreve uma passagem de bastão confiável.",
  chapters: [
    {
      id: "o-que-ele-le-antes",
      title: "O que ele lê antes de você",
      covers: [
        "ia-engenharia-de-contexto--o-que-ocupa-a-janela",
        "ia-engenharia-de-contexto--degradacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "O modelo não guarda a conversa em algum canto da memória. A cada mensagem sua, ele recebe tudo de novo, do começo, e escreve a partir daquilo. Pense numa mesa de trabalho: só existe para ele o que está em cima dela. O nome técnico é janela de contexto. Na sua, `12 de abril` aparece no edital, nos dois cronogramas e em boa parte das mensagens. `26 de abril` aparece em duas. Você corrige, ele agradece, e daí a pouco o cronograma volta a terminar no dia 12.",
        },
        {
          k: "diagrama",
          caption: "O que divide a janela numa conversa com arquivos",
          diagram: {
            type: "camadas",
            layers: [
              {
                label: "Instruções",
                text: "Do aplicativo, do projeto e as suas regras gerais.",
              },
              { label: "Ferramentas e memória", text: "A descrição de cada ferramenta ligada." },
              { label: "Arquivos", text: "O edital inteiro, em todas as mensagens.", accent: true },
              {
                label: "Histórico",
                text: "Cada pergunta e cada resposta, inclusive as erradas.",
                accent: true,
              },
              { label: "A resposta", text: "O que está sendo escrito também ocupa lugar." },
            ],
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "peso-da-decima-primeira",
            kind: "numero",
            level: "aquecimento",
            title: "O peso da 11ª pergunta",
            prompt:
              "O texto se mede em tokens, pedaços de palavra. As instruções têm 1.000 tokens e o edital, 30.000. Cada par de pergunta e resposta soma 600. Você já fez 10 perguntas e agora manda a 11ª, com 100 tokens. Quantos tokens o modelo recebe para responder?",
            answer: 37100,
            tolerance: 0,
            unit: "tokens",
            hints: [
              "Some tudo o que está na janela: instruções, edital, os dez pares antigos e a pergunta nova.",
              "1.000 mais 30.000 mais 10 vezes 600 mais 100.",
            ],
            explain:
              "A sua pergunta é menos de 1% do que chega. O edital ocupa quatro quintos da janela em todas as mensagens, mesmo quando a dúvida é sobre outra coisa. Quando ela enche, alguns aplicativos resumem ou descartam o começo da conversa, e quem escolhe o que some não é você.",
          },
        },
        {
          k: "texto",
          text: "Dá para olhar o que está lá. No Claude Code, o comando `/context` mostra quanto cada parte ocupa. Num aplicativo de chat, faça a lista de memória: que arquivos anexei, quantas idas e vindas já houve, que ferramentas estão ligadas. Se você se espantar com a lista, o modelo também está lendo tudo aquilo.",
        },
        {
          k: "texto",
          text: "Encher a janela piora a resposta, e isso começa antes do limite. Conforme o contexto cresce, cai a precisão para achar e usar uma informação que está ali. A Anthropic chama o efeito de context rot, em português algo como deterioração do contexto. Ele aparece em todos os modelos, em uns mais que em outros, e vem aos poucos, sem mensagem de erro. O lugar também influencia: num estudo com modelos de 2023, a informação do começo e do fim era bem usada, e a do meio se perdia.",
        },
        {
          k: "pense",
          question:
            "A sua conversa usa 37 mil tokens, e o modelo aceita centenas de milhares. Dá para descartar o contexto como causa do cronograma errado?",
          answer:
            "Não. Falta de espaço é só um dos problemas. O seu é outro: há duas datas para a mesma prova, e a errada aparece mais vezes. Uma janela maior receberia as mesmas duas datas.",
        },
      ],
    },
    {
      id: "o-que-entra-na-janela",
      title: "O que entra na janela",
      covers: [
        "ia-engenharia-de-contexto--sinal-e-ruido",
        "ia-engenharia-de-contexto--organizacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "A pergunta é `que documento eu levo no dia da prova?`. A resposta está em 3 das 90 páginas do edital. As outras 87 não são neutras: falam de documento para inscrição, para posse e para recurso, e parecem responder. O pior ruído é o que se parece com a resposta. Por isso a versão antiga de um arquivo atrapalha mais que um arquivo sobre outro assunto.",
        },
        {
          k: "texto",
          text: "A meta é o menor conjunto que resolve a tarefa. Menor não quer dizer curto. Se a decisão depende de 40 páginas, são 40. Mas o log de 4.000 linhas em que o erro ocupa uma vira vinte linhas ao redor dele. Cortar demais também engana. A regra que responde pode ter uma exceção logo abaixo, e o modelo não avisa sobre a linha que não recebeu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "recorte-em-volta",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "A exceção mora perto",
            prompt:
              "O programa procura uma frase no edital e recorta só a linha dela. Com esse recorte, a resposta às duas perguntas sai errada, porque o que muda cada regra está algumas linhas antes ou depois. Aumente as duas margens, uma de cada vez, até o recorte trazer o que faltava, e pare aí:\n- `margem_documento`: posso levar só o documento digital?\n- `margem_horario`: moro no Acre; a que horas os portões fecham no meu relógio?\nA margem é o número de linhas antes e depois da linha encontrada.",
            setup: `EDITAL = [
    "9.1 Os horários deste capítulo seguem o relógio de Brasília.",
    "9.2 Leve caneta azul ou preta.",
    "9.3 Não é permitido usar boné.",
    "9.4 Os portões fecham às 8h.",
    "9.5 Vale o documento digital, aberto no aplicativo oficial.",
    "9.6 Cópia do documento não vale.",
    "9.7 Nos prédios sem internet, só vale o documento em papel.",
    "9.8 A prova dura quatro horas.",
    "9.9 Quem sair antes de uma hora de prova é eliminado.",
    "9.10 O caderno de questões fica com o fiscal.",
]


def recortar(alvo, margem):
    for i, linha in enumerate(EDITAL):
        if alvo in linha:
            return EDITAL[max(0, i - margem) : i + margem + 1]
    return []


def mostrar(titulo, linhas):
    print(titulo, "-", len(linhas), "de", len(EDITAL), "linhas")
    for linha in linhas:
        print("  ", linha)
`,
            starter: `margem_documento = 0
margem_horario = 0

mostrar("Documento", recortar("documento digital", margem_documento))
mostrar("Horário", recortar("portões", margem_horario))
`,
            solution: `margem_documento = 2
margem_horario = 3

mostrar("Documento", recortar("documento digital", margem_documento))
mostrar("Horário", recortar("portões", margem_horario))
`,
            tests: [
              {
                name: "o recorte do documento traz a condição que muda a resposta",
                hint: "Aumente `margem_documento` de um em um. Pare quando aparecer uma linha que limita o documento digital.",
                expr: 'any("em papel" in linha for linha in recortar("documento digital", margem_documento))',
                expect: "True",
              },
              {
                name: "e nenhuma linha além do necessário",
                hint: "A condição já tinha aparecido com uma margem menor.",
                expr: 'len(recortar("documento digital", margem_documento)) <= 5',
                expect: "True",
              },
              {
                name: "o recorte do horário diz de que relógio se fala",
                hint: "Aumente `margem_horario` até aparecer o nome de uma cidade.",
                expr: 'any("Brasília" in linha for linha in recortar("portões", margem_horario))',
                expect: "True",
              },
              {
                name: "e o do horário também para na hora certa",
                hint: "Assim que a cidade aparece, não precisa de mais linhas.",
                expr: 'len(recortar("portões", margem_horario)) <= 7',
                expect: "True",
              },
            ],
            hints: [
              "Troque o primeiro 0 por 1, rode e leia o recorte. A resposta à pergunta mudou?",
              "As duas margens são diferentes, e nenhuma passa de 3.",
              "`margem_documento = 2` e `margem_horario = 3`.",
            ],
            explain:
              "Com a linha 9.5 sozinha, a resposta seria `pode levar só o digital`, e quem fizesse a prova num prédio sem internet ficaria de fora. Cresça o recorte aos poucos, até a resposta parar de mudar. É mais barato que mandar o edital inteiro, e mais seguro que mandar uma linha.",
          },
        },
        {
          k: "texto",
          text: "O que ficou precisa de etiqueta. Cada documento com nome, data e origem; material longo primeiro, pergunta por último; e o pedido do trecho usado, que você já conhece do tópico sobre formato. A novidade aqui é a data: é ela que decide qual documento vale quando dois discordam.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A janela arrumada",
          code: '<documento nome="retificacao-1.pdf" data="2 de março">\n(página 2, com a nova data da prova)\n</documento>\n<documento nome="edital.pdf" data="3 de fevereiro">\n(páginas 41 a 43, sobre o dia da prova)\n</documento>\n\nA retificação vale mais que o edital quando os dois discordam.\nCopie o trecho que responde e diga de qual documento ele veio.\nSe os trechos não responderem, diga isso.\n\nQue documento eu levo no dia da prova?',
          notes: [
            { from: 1, text: "Nome e data permitem dizer qual vale quando há conflito." },
            { from: 5, text: "Três páginas das noventa." },
            {
              from: 8,
              text: "A regra de desempate. Sem ela, o modelo escolhe um dos dois calado.",
            },
          ],
        },
        {
          k: "texto",
          text: "Como saber se o corte ajudou ou tirou algo que fazia falta? Escolha seis perguntas cuja resposta você já conferiu no edital. Faça as seis com o edital inteiro e depois só com as páginas escolhidas, em conversas novas. Se o recorte acerta igual ou mais, ele está bom. Se o modelo diz que os trechos não respondem, faltou uma página, e agora você sabe qual pergunta sentiu a falta.",
        },
      ],
    },
    {
      id: "quando-recomecar",
      title: "Quando recomeçar",
      covers: [
        "ia-engenharia-de-contexto--contexto-envenenado",
        "ia-engenharia-de-contexto--conversa-nova-e-resumo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Volte à conversa do cronograma, já com 40 mensagens. Cada correção sua acrescentou texto e não tirou nada. Continuam lá o plano errado, a sua bronca, o pedido de desculpas e o plano errado seguinte. Um erro aceito no começo vira premissa de tudo o que vem depois. Isso se chama contexto envenenado, e discutir com ele só acrescenta mais texto sobre o erro.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "terceira-correcao",
            kind: "quiz",
            level: "aquecimento",
            title: "A terceira correção",
            prompt:
              "Você já corrigiu a data duas vezes e o dia 12 voltou. Qual é o próximo passo com mais chance de resolver?",
            options: [
              {
                text: "Corrigir de novo, em maiúsculas: `A PROVA É DIA 26`",
                correct: false,
                feedback:
                  "Seria mais uma menção ao dia 26 numa conversa em que o dia 12 continua em maioria. Repetir não apaga o que está escrito antes.",
              },
              {
                text: "Perguntar por que ele insiste no erro",
                correct: false,
                feedback:
                  "Vem uma explicação plausível e mais texto sobre o dia 12. O cronograma continua errado.",
              },
              {
                text: "Abrir uma conversa nova, já com a data certa",
                correct: true,
                feedback:
                  "A conversa nova só tem uma data. E o pedido fica melhor, porque você já sabe onde ele tropeça e pode incluir a regra que faltava.",
              },
              {
                text: "Trocar por um modelo com janela maior",
                correct: false,
                feedback: "Espaço não estava em falta. O modelo novo leria as mesmas duas datas.",
              },
            ],
            hints: [
              "Qual das opções muda o que o modelo vai ler, em vez de só acrescentar?",
              "A documentação do Claude Code sugere o mesmo depois de duas correções sem sucesso.",
            ],
            explain:
              "Se o aplicativo deixa editar uma mensagem antiga, voltar ao ponto do erro e reescrever dali também funciona: o que vinha depois sai da janela. O princípio é o mesmo nos dois casos, remover em vez de discutir.",
          },
        },
        {
          k: "texto",
          text: "Recomeçar não é jogar fora o que se decidiu. Antes de sair, peça ao modelo uma passagem de bastão, como a que um plantonista deixa para o seguinte. Cada item dela evita um tropeço conhecido:",
        },
        {
          k: "lista",
          items: [
            "O objetivo, para a conversa nova saber aonde chegar.",
            "As decisões com o motivo. Sem o porquê, alguém reabre a discussão.",
            "Os fatos com a origem: arquivo, página, mensagem.",
            "O que foi tentado e não deu, para não voltar como sugestão.",
            "O que falta, com o próximo passo, e os arquivos a anexar de novo.",
          ],
        },
        {
          k: "texto",
          text: "Depois confira linha por linha contra a conversa, porque resumo também inventa e também arredonda. O erro mais comum é discreto: uma suposição sua volta promovida a fato. E não espere o desastre para fazer isso. Mudou de assunto, mudou de conversa. O cronograma de estudos não precisa ouvir a sua dúvida sobre a taxa de inscrição.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "suposicao-promovida",
            kind: "achar-linha",
            level: "pratica",
            title: "A suposição promovida",
            prompt:
              "As quatro primeiras linhas são o que aconteceu na conversa. As outras são a nota que você levaria para a próxima. Marque a linha da nota que envenenaria a conversa nova.",
            lang: "texto",
            code: "Conversa: a retificação 1, página 2, mudou a prova de 12 para 26 de abril.\nConversa: você comentou que a prova deve ser de manhã, mas não conferiu.\nConversa: português ficou para terça e quinta, quando você tem mais tempo.\nConversa: faltou distribuir os 9 temas de legislação.\n\nObjetivo: fechar o cronograma de estudos até a véspera da prova.\nFato: a prova é em 26 de abril (retificação 1, página 2).\nFato: a prova é de manhã.\nDecisão: português na terça e na quinta, porque há mais tempo.\nPendente: distribuir os 9 temas de legislação.\nAnexar: retificação 1 e as páginas 41 a 43 do edital.",
            lines: [8],
            hints: [
              "Compare cada `Fato` da nota com o que foi dito na conversa.",
              "Um dos fatos não traz a origem. Por quê?",
            ],
            explain:
              "Você achava, e a nota afirma. Na conversa nova ninguém lembraria da dúvida, e o plano inteiro contaria com a tarde livre. O certo é `A confirmar: a prova seria de manhã`. Pedir a origem de cada fato faz esse erro aparecer sozinho: ali não havia o que citar.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "escreva-a-passagem",
            kind: "texto",
            level: "pratica",
            title: "Escreva a passagem de bastão",
            prompt:
              "Outra conversa longa, sobre a reforma da sua cozinha. Escreva a nota para continuar numa conversa nova. Comece pelo objetivo e separe o que é certo do que não é. Isto é tudo o que aconteceu:\n- ficou decidido o piso cinza, porque o branco mancha;\n- a bancada tem 2,40 m, medida com trena;\n- você acha que o fogão tem 76 cm, mas não mediu;\n- passar o fio pela laje foi tentado e não deu;\n- falta escolher a torneira.\nA nota cabe em meia página, de 200 a 1.200 caracteres.",
            starter: "Estamos reformando a cozinha, já decidimos várias coisas e falta pouco.",
            rules: [
              {
                name: "Abre com o objetivo",
                must: [
                  "(?<![\\s\\S])\\s*(?:[^\\n]*\\n\\s*)?[^\\n]*(objetivo|\\bmeta\\b|queremos|quero|precisamos|preciso|falta decidir|terminar|concluir|fechar|acabar|finalizar|escolher)",
                ],
                fix: "Comece dizendo aonde a conversa nova precisa chegar.",
              },
              {
                name: "Leva a decisão com o motivo",
                must: ["cinza", "(porque|\\bpois\\b|já que|por causa|mancha|encard|suja)"],
                fix: "Sem o motivo, alguém vai sugerir o piso branco de novo.",
              },
              {
                name: "Copia a medida da bancada como ela é, com a origem",
                must: [
                  "^(?=[^\\n]*(2[,.]40?\\s?m|240))[^\\n]*(trena|medid|medimos|\\bmedi\\b|conferid)",
                ],
                fix: "Escreva 2,40 m, sem arredondar, e diga na mesma linha que foi medido.",
              },
              {
                name: "Marca os 76 cm do fogão como não confirmados",
                must: [
                  "^(?=[^\\n]*76)[^\\n]*(a confirmar|palpite|ach(o|amos|ei|ava)\\s|estima|incert|talvez|provavel|supo(nho|si|st)|(não|ninguém) (foi |está |foram )?(medi|conferi|confirm|verific|cheq)|sem (medi|conferi|confirma)|(falta|precis[aeo]|tem que|temos de|temos que) (medir|conferir|confirmar|checar)|\\b(medir|conferir|checar|verificar)\\b|mais ou menos|cerca de|aproximad|parece|deve ter|teria|chute|de cabeça|de memória|dúvida|\\?)",
                ],
                fix: "Os 76 cm são um palpite. Diga isso na mesma linha do número.",
              },
              {
                name: "Registra o que não deu certo",
                must: [
                  "^(?=[^\\n]*laje)[^\\n]*(não|nem|sem|tent|falh|impossível|descart|inviável)",
                ],
                fix: "Se a tentativa da laje não estiver na nota, ela volta como sugestão.",
              },
              {
                name: "Diz o que falta",
                must: ["torneira"],
                fix: "Falta a pendência, que é o próximo passo.",
              },
              {
                name: "Cabe em meia página",
                minChars: 200,
                maxChars: 1200,
                fix: "Entre 200 e 1.200 caracteres. É uma nota, sem a história da conversa.",
              },
            ],
            model:
              "Objetivo: terminar as escolhas da reforma da cozinha.\nDecidido: piso cinza, porque o branco mancha.\nFato: a bancada tem 2,40 m, medida com trena.\nA confirmar: o fogão teria 76 cm. Ninguém mediu ainda, então nada depende desse número.\nTentado sem sucesso: passar o fio pela laje. Não sugerir de novo.\nPendente: escolher a torneira. É o próximo passo, junto com medir o fogão.",
            hints: [
              "Uma linha para cada coisa: objetivo, decisão, fato, dúvida, tentativa, pendência.",
              "A nota do exercício anterior tem a forma certa. Troque o conteúdo.",
            ],
            explain:
              "O teste de uma boa passagem é entregá-la a quem não viu a conversa e perguntar qual é o próximo passo. Se a pessoa responde sem consultar você, o modelo também consegue. A regra de um assunto por conversa existe por isso: quanto mais assuntos misturados, mais difícil fica escrever a nota.",
          },
        },
      ],
    },
    {
      id: "sempre-as-vezes-agora",
      title: "Sempre, às vezes, agora",
      covers: [
        "ia-engenharia-de-contexto--contexto-permanente",
        "ia-engenharia-de-contexto--buscar-na-hora",
      ],
      blocks: [
        {
          k: "texto",
          text: "Repetir as mesmas regras em toda conversa cansa, e a tentação é despejar tudo nas instruções permanentes. Só que elas ocupam a janela sempre, até quando não servem. A pergunta que separa é quando aquilo importa.",
        },
        {
          k: "tabela",
          caption: "Três lugares, conforme o tempo de validade",
          head: ["Quando importa", "Onde fica", "Exemplo"],
          rows: [
            [
              "Sempre",
              "Instruções do projeto, ou `CLAUDE.md` no Claude Code",
              "Citar a página do edital em toda resposta",
            ],
            [
              "Às vezes",
              "Uma skill, ou um documento aberto só quando o assunto aparece",
              "O roteiro para montar um simulado",
            ],
            ["Agora", "A mensagem", "Hoje só há 40 minutos para estudar"],
          ],
        },
        {
          k: "texto",
          text: "A documentação do Claude Code sugere manter cada `CLAUDE.md` com menos de 200 linhas, porque arquivo longo gasta contexto e é menos obedecido. Quando uma seção vira passo a passo, ela muda para uma skill, cujo texto só entra na janela quando é usado. Em outro assistente os nomes mudam, e a separação vale igual.",
        },
        {
          k: "texto",
          text: "Dá para ir mais longe e não carregar nem o que talvez sirva. Em vez de pôr 300 questões de provas antigas na janela, você diz onde elas estão e deixa o modelo buscar as cinco de que precisa. Quem trabalha com código faz isso o tempo todo: o agente lê a lista de arquivos, abre dois e fecha. A busca em documentos chamada RAG segue a mesma ideia.",
        },
        {
          k: "diagrama",
          caption: "Só o trecho chega à janela. O acervo fica do lado de fora.",
          diagram: {
            type: "sequencia",
            actors: ["Você", "Modelo", "Acervo"],
            messages: [
              { from: 0, to: 1, label: "Cinco questões sobre crase" },
              { from: 1, to: 2, label: "busca: crase" },
              { from: 2, to: 1, label: "5 questões de 300", dashed: true },
              { from: 1, to: 0, label: "Lista com a prova de origem", dashed: true },
            ],
          },
        },
        {
          k: "texto",
          text: "O preço é que buscar demora, e a busca pode falhar. Ela depende de pistas boas. `prova-2024-portugues.pdf` diz ao modelo o que tem dentro. `documento final 2 (novo).pdf` obriga a abrir para saber.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cada-um-no-seu-lugar",
            kind: "associar",
            level: "pratica",
            title: "Cada um no seu lugar",
            prompt: "Quatro informações do seu projeto de estudos. Ligue cada uma ao melhor lugar.",
            pairs: [
              {
                left: "Responder em português e citar a página",
                right: "Instruções do projeto, presentes em toda conversa",
              },
              {
                left: "O roteiro de doze passos para corrigir uma redação",
                right: "Uma skill, aberta só quando o assunto aparece",
              },
              {
                left: "Hoje estou com dor de cabeça, quero algo leve",
                right: "A mensagem de agora, e só ela",
              },
              {
                left: "Mil páginas de provas antigas",
                right: "Fora da janela, com um jeito de buscar",
              },
            ],
            hints: [
              "Para cada uma, pergunte: ela importa em todas as conversas, em algumas ou só nesta?",
              "Entre as que importam às vezes, uma é um procedimento curto e a outra é um acervo.",
            ],
            explain:
              "O erro caro é promover o temporário. Uma instrução permanente que diz `quero algo leve` estaria valendo daqui a dois meses, sem ninguém lembrar por que os simulados ficaram fáceis.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-que-fica-de-fora",
    kind: "achar-linha",
    level: "desafio",
    title: "O que fica de fora",
    prompt:
      "Conversa nova, com o pedido `monte o cronograma das três últimas semanas até a prova, com os temas que faltam`. Estes dez itens podem ir para a janela, e o tamanho de cada um está em tokens. Marque os quatro que ficam de fora. Antes de decidir, pergunte de cada um:\n- ele responde a este pedido?\n- ele traz uma data vencida?\n- outra linha já diz o mesmo com menos?\n- ele pode ficar fora e ser buscado?",
    lang: "texto",
    code: "Regra do projeto: citar a página do edital em toda resposta (50)\nEdital completo, 90 páginas, de fevereiro (30.000)\nEdital, páginas 60 a 64: conteúdo da prova (2.000)\nRetificação 1, página 2: a prova passa para 26 de abril (300)\nAs 40 mensagens da conversa antiga (18.000)\nNota de passagem: decisões com motivo, pendências e origem de cada fato (400)\nÚltimo cronograma da conversa antiga, que termina em 12 de abril (1.500)\nTemas que faltam e horas livres por semana (300)\nTrezentas questões de provas antigas, por tema (90.000)\nO pedido (30)",
    lines: [2, 5, 7, 9],
    hints: [
      "Compare o edital completo com as páginas 60 a 64. O que ele traz a mais, e com que data?",
      "A nota de passagem existe para substituir uma das linhas.",
      "O cronograma velho termina no dia errado, e as questões podem ser buscadas por tema quando você for treinar.",
    ],
    explain:
      "Ficam pouco mais de 3 mil tokens dos 142 mil, com uma data só para a prova. O edital completo traria o dia 12 de volta. O cronograma antigo também, com cara de decisão tomada. A nota faz o papel das 40 mensagens, e as questões esperam do lado de fora até alguém pedir cinco sobre crase. Se a resposta sair fraca, acrescente um item por vez e veja qual fazia falta.",
  },
  recap: [
    "O modelo relê tudo a cada mensagem: instruções, arquivos, histórico e ferramentas.",
    "Mais contexto pode piorar a resposta, mesmo longe do limite. Procure o menor conjunto que resolve.",
    "Versão antiga e texto parecido com a resposta são o pior tipo de ruído.",
    "Depois de duas correções sem efeito, recomece com um pedido melhor. Remova em vez de discutir.",
    "Na passagem de bastão, todo fato leva a origem, e suposição continua sendo suposição.",
    "Separe o que vale sempre, o que vale às vezes e o que vale agora. Acervo grande fica de fora, com um jeito de buscar.",
  ],
};
