import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-engenharia-de-contexto",
  opening:
    "Mensagem 40 da mesma conversa. De manhã a IA montou o seu plano de estudos a partir do edital do concurso. À tarde saiu uma retificação: a prova passou de 12 para 26 de abril. Você avisou, ela agradeceu e refez o plano. Duas mensagens depois, o cronograma volta a terminar no dia 12. Você corrige de novo, e ele volta de novo.",
  goal: "No fim você sabe dizer o que está ocupando a janela de uma conversa, escolhe o que fica, escreve uma passagem de bastão confiável e programa um montador de contexto que respeita um limite.",
  chapters: [
    {
      id: "a-mesa-de-trabalho",
      title: "A mesa de trabalho",
      covers: [
        "ia-engenharia-de-contexto--o-que-ocupa-a-janela",
        "ia-engenharia-de-contexto--degradacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "O modelo não guarda a conversa em algum canto da memória. A cada mensagem sua, ele recebe tudo de novo, do começo, e escreve a partir daquilo. Esse conjunto é a janela de contexto: uma mesa de trabalho com tudo o que ele enxerga naquele momento. Na sua mesa, `12 de abril` aparece no edital, no primeiro plano, no segundo e nos cronogramas errados. `26 de abril` aparece em duas mensagens.",
        },
        {
          k: "diagrama",
          caption: "O que divide a mesa numa conversa com arquivos",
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
              "Some tudo o que está na mesa: instruções, edital, os dez pares antigos e a pergunta nova.",
              "1.000 mais 30.000 mais 10 vezes 600 mais 100.",
            ],
            explain:
              "A sua pergunta é menos de 1% do que chega. O edital ocupa quatro quintos da mesa em todas as mensagens, mesmo quando a dúvida é sobre outra coisa. Quando a mesa enche, alguns aplicativos resumem ou descartam o começo da conversa, e quem escolhe o que some não é você.",
          },
        },
        {
          k: "texto",
          text: "Dá para olhar a mesa. No Claude Code, o comando `/context` mostra quanto cada parte ocupa. Num aplicativo de chat, faça a lista de memória: que arquivos anexei, quantas idas e vindas já houve, que ferramentas estão ligadas. Se você se espantar com a lista, o modelo também está lendo tudo aquilo.",
        },
        {
          k: "texto",
          text: "Mesa cheia trabalha pior, e isso começa muito antes do limite. Conforme o contexto cresce, cai a precisão para achar e usar uma informação que está ali. A Anthropic chama o efeito de context rot, o apodrecimento do contexto. Ele aparece em todos os modelos, em uns mais que em outros, e vem aos poucos, sem mensagem de erro. O lugar também influencia: num estudo com modelos de 2023, a informação do começo e do fim era bem usada, e a do meio se perdia.",
        },
        {
          k: "pense",
          question:
            "A sua conversa usa 37 mil tokens, e o modelo aceita centenas de milhares. Dá para descartar o contexto como causa do cronograma errado?",
          answer:
            "Não. Falta de espaço é só um dos problemas. O seu é outro: a mesa tem duas datas para a mesma prova, e a errada aparece mais vezes. Uma janela maior guardaria a contradição com mais conforto.",
        },
      ],
    },
    {
      id: "o-que-sobe-para-a-mesa",
      title: "O que sobe para a mesa",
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
          text: "A meta é o menor conjunto que resolve a tarefa. Menor não quer dizer curto. Se a decisão depende de 40 páginas, são 40. Mas o log de 4.000 linhas em que o erro ocupa uma vira vinte linhas ao redor dele. Isso é tão comum que vale ter uma função.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "recorte-em-volta",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Só as linhas em volta",
            prompt:
              "Complete `recortar(linhas, alvo, margem)`. Ela procura a primeira linha que contém `alvo` e devolve essa linha com até `margem` linhas antes e `margem` depois. Se o alvo não aparece, devolve lista vazia. O código de partida já funciona no meio do arquivo e falha numa das pontas.",
            starter: `def recortar(linhas, alvo, margem):
    for i, linha in enumerate(linhas):
        if alvo in linha:
            return linhas[i - margem : i + margem + 1]
    return []


log = ["início", "lendo inscrição", "ERRO: CPF vazio", "tentando de novo", "fim"]
print(recortar(log, "ERRO", 1))
print(recortar(log, "lendo", 3))
`,
            solution: `def recortar(linhas, alvo, margem):
    for i, linha in enumerate(linhas):
        if alvo in linha:
            comeco = max(0, i - margem)
            return linhas[comeco : i + margem + 1]
    return []


log = ["início", "lendo inscrição", "ERRO: CPF vazio", "tentando de novo", "fim"]
print(recortar(log, "ERRO", 1))
print(recortar(log, "lendo", 3))
`,
            tests: [
              {
                name: "no meio do arquivo, pega os dois lados",
                expr: 'recortar(["a", "b", "ERRO", "c", "d"], "ERRO", 1)',
                expect: "['b', 'ERRO', 'c']",
              },
              {
                name: "erro logo no começo não some",
                hint: "Quanto dá `i - margem` quando o erro está na linha 0? Em Python, índice negativo conta a partir do fim.",
                expr: 'recortar(["ERRO", "a", "b", "c", "d"], "ERRO", 2)',
                expect: "['ERRO', 'a', 'b']",
              },
              {
                name: "erro na última linha traz o que veio antes",
                expr: 'recortar(["a", "b", "c", "ERRO"], "ERRO", 2)',
                expect: "['b', 'c', 'ERRO']",
              },
              {
                name: "vale a primeira ocorrência",
                expr: 'recortar(["a", "ERRO 1", "b", "ERRO 2"], "ERRO", 0)',
                expect: "['ERRO 1']",
              },
              {
                name: "sem o alvo, lista vazia",
                expr: 'recortar(["a", "b"], "ERRO", 5)',
                expect: "[]",
              },
            ],
            hints: [
              "Rode e olhe a segunda linha impressa. O alvo existe, e o recorte vem vazio.",
              "O começo do recorte nunca pode ser menor que 0.",
              "`max(0, i - margem)` devolve o maior dos dois.",
            ],
            explain:
              "Vinte linhas em volta do erro costumam trazer a causa, porque ela aconteceu logo antes. Se não bastar, aumente a margem. É melhor crescer aos poucos do que começar com o arquivo inteiro e torcer para o modelo achar.",
          },
        },
        {
          k: "texto",
          text: "O que ficou precisa de etiqueta. Cada documento com nome, data e origem; material longo primeiro, pergunta por último; e um pedido para copiar o trecho usado. O trecho obriga o modelo a localizar a passagem antes de responder, e dá a você um lugar para conferir.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "A mesa arrumada",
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
          text: "Como saber se o corte ajudou ou tirou algo que fazia falta? Escolha seis perguntas cuja resposta você já conferiu no edital. Faça as seis com o edital inteiro e depois só com as páginas escolhidas, em conversas novas. Se a mesa menor acerta igual ou mais, o corte está bom. Se ela diz que os trechos não respondem, faltou uma página, e agora você sabe qual pergunta sentiu a falta.",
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
          text: "Volte à mensagem 40. Cada correção sua acrescentou texto à mesa e não tirou nada. Continuam lá o plano errado, a sua bronca, o pedido de desculpas e o plano errado seguinte. Um erro aceito no começo vira premissa de tudo o que vem depois. Isso se chama contexto envenenado, e discutir com ele só aumenta a dose.",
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
                  "Seria a terceira menção ao assunto numa mesa em que o dia 12 continua em maioria. O volume não apaga o que está escrito antes.",
              },
              {
                text: "Perguntar por que ele insiste no erro",
                correct: false,
                feedback:
                  "Vem uma explicação plausível e mais texto sobre o dia 12. O cronograma continua errado.",
              },
              {
                text: "Abrir uma conversa nova, com a data certa e a regra que faltava",
                correct: true,
                feedback:
                  "A mesa nova só tem uma data. E o pedido fica melhor, porque você já sabe onde ele tropeça.",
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
              "Se o aplicativo deixa editar uma mensagem antiga, voltar ao ponto do erro e reescrever dali também funciona: o que vinha depois sai da mesa. O princípio é o mesmo nos dois casos, remover em vez de discutir.",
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
              "Outra conversa longa, sobre a reforma da sua cozinha. Ficou decidido o piso cinza, porque o branco mancha. A bancada tem 2,40 m, medida com trena. Você acha que o fogão tem 76 cm, mas não mediu. Passar o fio pela laje foi tentado e não deu. Falta escolher a torneira. Escreva a nota para continuar numa conversa nova, separando o que é certo do que não é.",
            starter: "Estamos reformando a cozinha, já decidimos várias coisas e falta pouco.",
            rules: [
              {
                name: "Abre com o objetivo",
                must: [
                  "(objetivo|meta|queremos|precisamos|falta decidir|terminar|concluir|fechar)",
                ],
                fix: "Comece dizendo aonde a conversa nova precisa chegar.",
              },
              {
                name: "Leva a decisão com o motivo",
                must: ["cinza", "(porque|\\bpois\\b|já que|mancha)"],
                fix: "Sem o motivo, alguém vai sugerir o piso branco de novo.",
              },
              {
                name: "Copia a medida da bancada como ela é, com a origem",
                must: ["2,40", "(trena|medid|medimos|medi\\b)"],
                fix: "Escreva 2,40 m, sem arredondar, e diga que foi medido.",
              },
              {
                name: "Marca o fogão como não confirmado",
                must: [
                  "76",
                  "(a confirmar|confirmar|não (foi )?(medi|conferi|confirma)|sem medir|falta medir|suposição)",
                ],
                fix: "Os 76 cm são um palpite. Diga isso na nota.",
              },
              {
                name: "Registra o que não deu certo",
                must: ["laje"],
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
              "Objetivo: terminar as escolhas da cozinha para fazer o pedido de material.\nDecidido: piso cinza, porque o branco mancha.\nFato: a bancada tem 2,40 m, medida com trena.\nA confirmar: o fogão teria 76 cm. Ninguém mediu ainda.\nTentado sem sucesso: passar o fio pela laje. Não sugerir de novo.\nPendente: escolher a torneira. Próximo passo: comparar duas opções.\nAnexar: a foto da parede da pia.",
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
          text: "Repetir as mesmas regras em toda conversa cansa, e a tentação é despejar tudo nas instruções permanentes. Só que elas ocupam a mesa sempre, até quando não servem. A pergunta que separa é quando aquilo importa.",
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
          text: "A documentação do Claude Code sugere manter cada `CLAUDE.md` com menos de 200 linhas, porque arquivo longo gasta contexto e é menos obedecido. Quando uma seção vira passo a passo, ela muda para uma skill, cujo texto só entra na mesa quando é usado. Em outro assistente os nomes mudam, e a separação vale igual.",
        },
        {
          k: "texto",
          text: "Dá para ir mais longe e não carregar nem o que talvez sirva. Em vez de pôr 300 questões de provas antigas na mesa, você diz onde elas estão e deixa o modelo buscar as cinco de que precisa. Quem trabalha com código faz isso o tempo todo: o agente lê a lista de arquivos, abre dois e fecha. A busca em documentos chamada RAG segue a mesma ideia.",
        },
        {
          k: "diagrama",
          caption: "Só o trecho chega à mesa. O acervo fica do lado de fora.",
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
                right: "Uma skill, que entra quando há redação para corrigir",
              },
              {
                left: "Hoje estou com dor de cabeça, quero algo leve",
                right: "A mensagem de agora, e só ela",
              },
              {
                left: "Mil páginas de provas antigas",
                right: "Uma pasta com busca, de onde vem o trecho",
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
    id: "montador-de-contexto",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "O montador de contexto",
    prompt:
      'Escreva duas funções. `escolher(documentos, espaco)` recebe dicionários com `nome`, `versao`, `relevancia` (de 0 a 1) e `texto`, e devolve a lista dos que entram: só a maior versão de cada nome; nada com relevância 0; do mais relevante para o menos. Um documento entra se couber no espaço que resta; se não couber, pule para o próximo. `montar(instrucoes, documentos, pergunta, limite)` devolve o texto final: os documentos escolhidos, cada um passado por `etiquetar(doc)`, depois as instruções, depois a pergunta, tudo separado por `"\\n"`. O espaço dos documentos é o limite menos o tamanho das instruções e da pergunta. `tamanho(texto)` já conta as palavras, que aqui fazem o papel dos tokens. As etiquetas não entram na conta.',
    setup: `def tamanho(texto):
    return len(texto.split())


def etiquetar(doc):
    return f'<documento nome="{doc["nome"]}" versao="{doc["versao"]}">{doc["texto"]}</documento>'


def documento(nome, versao, relevancia, texto):
    return {"nome": nome, "versao": versao, "relevancia": relevancia, "texto": texto}
`,
    starter: `def escolher(documentos, espaco):
    # 1. fique só com a maior versão de cada nome
    # 2. tire os de relevância 0
    # 3. do mais relevante para o menos, inclua o que couber
    return documentos


def montar(instrucoes, documentos, pergunta, limite):
    # documentos primeiro, pergunta por último
    partes = [pergunta, instrucoes]
    return "\\n".join(partes)


docs = [
    documento("edital", 1, 0.9, "A prova será em 12 de abril"),
    documento("edital", 2, 0.9, "A prova será em 26 de abril"),
    documento("cantina", 1, 0, "O café abre às 7h"),
]
print(montar("Cite a fonte.", docs, "Quando é a prova?", 50))
`,
    solution: `def escolher(documentos, espaco):
    atuais = {}
    for doc in documentos:
        guardado = atuais.get(doc["nome"])
        if guardado is None or doc["versao"] > guardado["versao"]:
            atuais[doc["nome"]] = doc
    uteis = [doc for doc in atuais.values() if doc["relevancia"] > 0]
    uteis.sort(key=lambda doc: doc["relevancia"], reverse=True)
    escolhidos = []
    for doc in uteis:
        if tamanho(doc["texto"]) <= espaco:
            escolhidos.append(doc)
            espaco = espaco - tamanho(doc["texto"])
    return escolhidos


def montar(instrucoes, documentos, pergunta, limite):
    espaco = limite - tamanho(instrucoes) - tamanho(pergunta)
    partes = [etiquetar(doc) for doc in escolher(documentos, espaco)]
    partes.append(instrucoes)
    partes.append(pergunta)
    return "\\n".join(partes)


docs = [
    documento("edital", 1, 0.9, "A prova será em 12 de abril"),
    documento("edital", 2, 0.9, "A prova será em 26 de abril"),
    documento("cantina", 1, 0, "O café abre às 7h"),
]
print(montar("Cite a fonte.", docs, "Quando é a prova?", 50))
`,
    tests: [
      {
        name: "a versão antiga nunca entra, em qualquer ordem",
        hint: "Guarde um dicionário de nome para documento e troque só quando a versão for maior.",
        expr: '[[d["versao"] for d in escolher(l, 99)] for l in ([documento("e", 1, 1, "x"), documento("e", 2, 1, "y")], [documento("e", 2, 1, "y"), documento("e", 1, 1, "x")])]',
        expect: "[[2], [2]]",
      },
      {
        name: "relevância 0 fica de fora mesmo com espaço sobrando",
        hint: "Caber na mesa não é motivo para subir nela.",
        expr: '[d["nome"] for d in escolher([documento("a", 1, 0, "x"), documento("b", 1, 0.2, "y")], 99)]',
        expect: "['b']",
      },
      {
        name: "o mais relevante vem primeiro",
        expr: '[d["nome"] for d in escolher([documento("a", 1, 0.3, "x"), documento("b", 1, 0.9, "y"), documento("c", 1, 0.5, "z")], 99)]',
        expect: "['b', 'c', 'a']",
      },
      {
        name: "o que não cabe é pulado, e o próximo ainda tem chance",
        hint: "Não pare no primeiro que não couber. Desconte do espaço só o que entrou.",
        expr: '[d["nome"] for d in escolher([documento("a", 1, 0.9, "um dois"), documento("b", 1, 0.8, "um dois três quatro"), documento("c", 1, 0.1, "um")], 3)]',
        expect: "['a', 'c']",
      },
      {
        name: "documentos no começo e pergunta no fim",
        expr: 'montar("Cite.", [documento("e", 2, 1, "dia 26")], "Quando?", 10)',
        expect: '\'<documento nome="e" versao="2">dia 26</documento>\\nCite.\\nQuando?\'',
      },
      {
        name: "instruções e pergunta têm lugar garantido",
        hint: "Desconte o tamanho das duas do limite antes de escolher os documentos.",
        expr: 'montar("Cite a fonte.", [documento("e", 1, 1, "um dois três")], "Quando é?", 7)',
        expect: "'Cite a fonte.\\nQuando é?'",
      },
    ],
    hints: [
      "Faça `escolher` em três passos, com uma variável para cada resultado, e confira cada um com `print`.",
      'Para as versões: `guardado = atuais.get(doc["nome"])` e troque se for `None` ou se a versão nova for maior.',
      'Para ordenar: `uteis.sort(key=lambda doc: doc["relevancia"], reverse=True)`. No laço final, tire de `espaco` o tamanho de cada um que entrou.',
    ],
    explain:
      "Com a versão antiga fora da mesa, o erro da abertura não tem de onde vir. Num sistema real, a relevância sai de uma busca, e o tamanho vem da contagem de tokens do fornecedor, porque palavra e token não são a mesma coisa. O resto é igual: escolher, descartar o vencido, respeitar o limite e deixar a pergunta por último.",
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
