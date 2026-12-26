import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-anatomia-de-um-prompt",
  opening:
    "A caixa d'água do prédio vai ser lavada, e você pede à IA: `escreva um aviso sobre a falta de água`. Volta um texto educado, sem um erro de português, pedindo que todos economizem água nos próximos dias. Só que ninguém precisa economizar nada: a água para na quinta, das 9h às 15h. De onde saiu esse aviso?",
  goal: "No fim você transforma um pedido de uma linha num pedido que outra pessoa executaria sem perguntar nada, e sabe dizer o que cada frase dele resolve.",
  chapters: [
    {
      id: "decisoes-que-sobraram",
      title: "As decisões que sobraram para ele",
      covers: [
        "ia-anatomia-de-um-prompt--objetivo-e-uso",
        "ia-anatomia-de-um-prompt--contexto-que-falta",
      ],
      blocks: [
        {
          k: "texto",
          text: "O modelo recebeu oito palavras e tinha de entregar um aviso inteiro. Para escrever, alguém precisava decidir por que falta água, quando, quem vai ler e o que a pessoa faz depois. Você não decidiu, então ele decidiu, com o que é mais comum em avisos desse assunto: seca, racionamento, economia. O texto saiu certo para um prédio que não é o seu.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "As respostas desta aula são ilustrações",
          text: "Este site não chama nenhum modelo. O aviso da abertura foi escrito para a aula, e o seu assistente daria outro texto. Seria outro palpite para preencher o mesmo buraco. O que você vai conferir aqui é o pedido, que é a parte que depende de você.",
        },
        {
          k: "tabela",
          caption: "O pedido de oito palavras, visto como lista de decisões",
          head: ["Decisão", "O pedido dizia", "Só você sabia"],
          rows: [
            ["Por que falta água", "Nada", "É a lavagem da caixa, já marcada"],
            ["Quando", "Nada", "Quinta, das 9h às 15h"],
            ["Quem lê e onde", "Nada", "Moradores, em pé, no elevador"],
            ["O que fazer depois de ler", "Nada", "Encher um balde na véspera"],
          ],
        },
        {
          k: "texto",
          text: "Comece pelo uso, porque ele resolve várias linhas da tabela de uma vez. `Resuma este relatório` aceita mil resumos diferentes. `Resuma este relatório para a diretora decidir hoje se renova o contrato` já diz o que entra: o prazo de aviso, o custo de sair, o que deu errado no último ano. O histórico da empresa cai fora sem você mandar cortar.",
        },
        {
          k: "texto",
          text: "Depois vem o contexto que está só na sua cabeça: a situação, o público, o que já foi tentado, a sigla que a sua equipe inventou. Ele é difícil de enxergar justamente porque você já sabe. Para achar o que falta, entregue o pedido a um colega que não conhece o caso e não explique nada. Cada pergunta dele é uma frase que faltou. A documentação do Claude sugere o mesmo teste: se o colega ficaria confuso, o modelo também fica.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-o-colega-pergunta",
            kind: "quiz",
            level: "aquecimento",
            title: "O que o colega vai perguntar?",
            prompt:
              "O pedido é `escreva uma mensagem para os pais avisando da mudança no passeio de sexta`. Marque tudo o que falta e que o modelo não tem como descobrir sozinho.",
            options: [
              {
                text: "O que mudou: o dia, o horário ou o lugar",
                correct: true,
                feedback:
                  "É o centro da mensagem. Sem isso, o modelo inventa uma mudança ou escreve um texto vago que gera vinte perguntas no grupo.",
              },
              {
                text: "Que mensagem para pais deve ser educada",
                correct: false,
                feedback:
                  "Ele já escreve assim. A frase ocupa espaço no pedido e não muda o resultado.",
              },
              {
                text: "O que os pais precisam fazer depois de ler",
                correct: true,
                feedback:
                  "Assinar outra autorização? Mandar lanche? Nada? A ação decide como a mensagem termina.",
              },
              {
                text: "Que ontem saiu um aviso com o horário errado",
                correct: true,
                feedback:
                  "É o tipo de contexto que só existe na sua cabeça. Com ele, a mensagem corrige o aviso anterior em vez de criar uma segunda versão dos fatos.",
              },
              {
                text: "O que é um passeio escolar",
                correct: false,
                feedback:
                  "Conhecimento geral ele tem. Gaste as palavras com o que é específico do seu caso.",
              },
            ],
            hints: [
              "Imagine um colega inteligente que chegou hoje à escola. O que ele já sabe por ser adulto, e o que não tem como saber?",
              "São três: um fato, uma ação e algo que já aconteceu.",
            ],
            explain:
              "Repare que nenhuma das certas é sobre escrever bem. O modelo entra com a redação, e você entra com os fatos, a consequência e o histórico.",
          },
        },
      ],
    },
    {
      id: "regra-com-motivo",
      title: "A regra que sabe por que existe",
      covers: ["ia-anatomia-de-um-prompt--restricoes-com-motivo"],
      blocks: [
        {
          k: "texto",
          text: "O aviso também vai tocar no alto-falante da portaria, lido por uma voz sintética. No primeiro teste, a voz tropeçou nas reticências. A vontade é escrever uma proibição em maiúsculas e seguir em frente.",
        },
        {
          k: "comparacao",
          left: {
            title: "Só a ordem",
            verdict: "evite",
            code: { lang: "texto", code: "NUNCA use reticências." },
            text: "Somem as reticências. Continuam no texto `apto. 302`, `9h-15h` e a tabela de ramais, que a voz também lê mal.",
          },
          right: {
            title: "A ordem e o motivo",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "O texto será lido em voz alta por um\nsintetizador, que não sabe pronunciar\nreticências. Escreva para o ouvido.",
            },
            text: "A situação está descrita. Dela dá para deduzir a abreviação, o traço entre os horários e a tabela.",
          },
        },
        {
          k: "texto",
          text: "Por que o motivo funciona? O modelo escreve a partir de tudo o que está na frente dele. A ordem seca põe um caso ali. O motivo põe uma situação, e junto com ela vem o que o modelo aprendeu sobre textos feitos para serem ouvidos. A regra passa a valer para casos que você não listou. Com pessoas é igual: quem sabe o porquê acerta na exceção.",
        },
        {
          k: "texto",
          text: "O motivo também serve de peneira. Se você tenta escrever o `porque` e não sai nada, a regra talvez seja um costume antigo que ninguém revisou. E maiúscula não é motivo: ela aumenta o volume da ordem sem acrescentar informação.",
        },
        {
          k: "pense",
          question:
            "Uma lanchonete põe no pedido do cardápio: `não cite marcas de refrigerante`. Pense em dois motivos possíveis. O texto sairia igual com os dois?",
          answer:
            "Não. Se o motivo é um contrato com uma marca, citar a parceira é até bom, e só as concorrentes ficam de fora. Se o motivo é que a bebida muda toda semana, nem a parceira pode aparecer, e o suco do dia também não. A ordem seca é a mesma nos dois casos e acerta em um só.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "motivo-que-generaliza",
            kind: "quiz",
            level: "pratica",
            title: "O motivo que cobre o resto",
            prompt:
              "O aviso do elevador precisa ser curto. Você também quer que ele evite frase comprida e bloco único de texto, mas não quer listar tudo isso. Qual versão dá ao modelo como deduzir o resto?",
            options: [
              {
                text: "`Até 60 palavras. É OBRIGATÓRIO respeitar o limite.`",
                correct: false,
                feedback:
                  "O limite será respeitado, talvez com uma frase única de 60 palavras. Nada ali diz em que situação a pessoa lê.",
              },
              {
                text: "`Até 60 palavras, porque é lido em pé, entre um andar e outro.`",
                correct: true,
                feedback:
                  "Quem lê em pé, com pressa, precisa de frase curta e do horário logo no começo. Tudo isso sai da mesma razão.",
              },
              {
                text: "`Até 60 palavras, porque textos curtos são melhores.`",
                correct: false,
                feedback:
                  "Tem a forma de um motivo e não traz informação. Melhores para quem, fazendo o quê?",
              },
              {
                text: "`Seja breve, direto, claro, objetivo e conciso.`",
                correct: false,
                feedback:
                  "Cinco adjetivos para a mesma ideia, e nenhum diz quanto é breve. O modelo decide sozinho.",
              },
            ],
            hints: [
              "Procure a versão que descreve uma cena, com alguém lendo.",
              "Um motivo útil deixa você prever outra regra que não foi escrita.",
            ],
            explain:
              "Dá para testar qualquer motivo assim: a partir dele, você consegue prever outra decisão? De `lido entre um andar e outro` sai `o horário vem primeiro`. De `textos curtos são melhores` não sai nada.",
          },
        },
      ],
    },
    {
      id: "como-saber-que-acabou",
      title: "Como saber que acabou",
      covers: [
        "ia-anatomia-de-um-prompt--criterio-de-pronto",
        "ia-anatomia-de-um-prompt--formato-de-saida",
      ],
      blocks: [
        {
          k: "texto",
          text: "`Quero um aviso claro e profissional.` Você e o síndico leem o resultado, um aprova, o outro devolve, e os dois têm razão. O critério de pronto acaba com isso: é a condição que você usaria para aceitar ou devolver o trabalho, escrita de um jeito que qualquer pessoa chega à mesma resposta olhando só o texto.",
        },
        {
          k: "tabela",
          caption: "Trocar o adjetivo por uma pergunta de sim ou não",
          head: ["Adjetivo", "Pergunta que dá para responder"],
          rows: [
            ["Claro", "Diz o dia, a hora em que a água para e a hora em que volta?"],
            ["Curto", "Tem no máximo 60 palavras?"],
            ["Útil", "Diz o que fazer na véspera?"],
            ["Prudente", "Evita prometer que a água volta antes das 15h?"],
          ],
        },
        {
          k: "texto",
          text: "O formato de saída entra na mesma conta: que tipo de texto é, qual o tamanho, em que ordem as coisas aparecem, o que fica de fora. Prefira dizer o que fazer. `Sem lista` deixa em aberto o que vem no lugar da lista. `Dois parágrafos curtos, o primeiro com o dia e a hora` não deixa. É recomendação da documentação do Claude, e a lógica vale para qualquer modelo.",
        },
        {
          k: "texto",
          text: "Existe uma prova rápida de que o critério é verificável: um programa conseguiria conferir pelo menos parte dele. No exercício você faz esse programa. A primeira conferência já está escrita, e as outras seguem a mesma forma.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "criterio-vira-teste",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O critério vira teste",
            prompt:
              'Complete `pendencias(aviso)`, que devolve a lista do que falta para aceitar o aviso, nesta ordem: `"dia e horário"` (pronto), `"tamanho"` se passar de 60 palavras e `"o que fazer antes"` se o texto não tiver `véspera` nem `quarta`. Aviso aceito devolve lista vazia. `texto.split()` separa o texto em palavras, e `len(...)` conta quantas são.',
            starter: `def pendencias(aviso):
    texto = aviso.lower()
    faltas = []
    if "quinta" not in texto or "9h" not in texto or "15h" not in texto:
        faltas.append("dia e horário")
    # se tiver mais de 60 palavras, acrescente "tamanho"

    # se não falar da véspera nem de quarta, acrescente "o que fazer antes"

    return faltas


print(pendencias("Economizem água nos próximos dias."))
`,
            solution: `def pendencias(aviso):
    texto = aviso.lower()
    faltas = []
    if "quinta" not in texto or "9h" not in texto or "15h" not in texto:
        faltas.append("dia e horário")
    if len(texto.split()) > 60:
        faltas.append("tamanho")
    if "véspera" not in texto and "quarta" not in texto:
        faltas.append("o que fazer antes")
    return faltas


print(pendencias("Economizem água nos próximos dias."))
`,
            tests: [
              {
                name: "o aviso bom é aceito",
                expr: 'pendencias("Quinta, das 9h às 15h, não haverá água: a caixa será lavada. Encha um balde na véspera.")',
                expect: "[]",
              },
              {
                name: "o aviso da abertura falha em dois critérios",
                hint: "Ele é curto, mas não diz quando nem o que fazer antes.",
                expr: 'pendencias("Economizem água nos próximos dias.")',
                expect: "['dia e horário', 'o que fazer antes']",
              },
              {
                name: "`quarta` vale tanto quanto `véspera`",
                hint: "Só há pendência se as duas palavras faltarem. Isso pede `and`.",
                expr: 'pendencias("Na quarta à noite, encha um balde. Quinta, das 9h às 15h, sem água.")',
                expect: "[]",
              },
              {
                name: "exatamente 60 palavras ainda passa",
                hint: "O critério diz no máximo 60. Compare com `>`.",
                expr: 'pendencias("quinta 9h 15h véspera " + "a " * 56)',
                expect: "[]",
              },
              {
                name: "com 61 palavras, falta o tamanho",
                expr: 'pendencias("quinta 9h 15h véspera " + "a " * 57)',
                expect: "['tamanho']",
              },
            ],
            hints: [
              "Copie a forma do primeiro `if`: uma condição e, embaixo, um `faltas.append(...)`.",
              "Para contar as palavras: `len(texto.split())`.",
              '`if len(texto.split()) > 60:` e `if "véspera" not in texto and "quarta" not in texto:`',
            ],
            explain:
              "Com o critério escrito assim, você confere dez versões do aviso em um segundo. Mas o teste também tem furo: `9h` está dentro de `19h`, então um aviso com a hora errada passaria. E nenhum programa diz se o tom está bom. Essa parte continua sendo leitura sua.",
          },
        },
      ],
    },
    {
      id: "do-fraco-ao-corrigido",
      title: "Do fraco ao corrigido",
      covers: [
        "ia-anatomia-de-um-prompt--fraco-e-corrigido",
        "ia-anatomia-de-um-prompt--permissao-para-perguntar",
      ],
      blocks: [
        {
          k: "texto",
          text: "Agora junte as partes num caso novo. Uma cliente espera uma encomenda atrasada, e o rascunho da resposta está ruim. O pedido fraco seria `melhore este e-mail`. Melhorar em quê? No pedido corrigido, cada linha tira uma decisão da mão do modelo. As notas dizem qual.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O pedido com as decisões",
          code: "Reescreva o e-mail abaixo para uma cliente irritada com a entrega atrasada.\nEla já escreveu duas vezes e ninguém respondeu.\nReconheça o erro e não prometa data, porque a transportadora não confirmou.\nOfereça os dois próximos passos que já estão no texto.\nEscreva até 120 palavras, em tom de conversa, sem lista.\nSe faltar alguma informação para responder, me pergunte antes de escrever.",
          notes: [
            {
              from: 1,
              text: "Quem lê e em que estado. Decide a abertura: um pedido de desculpas vem antes de qualquer explicação.",
            },
            {
              from: 2,
              text: "Contexto que só você tinha. Sem ele, o texto trataria a mensagem como a primeira.",
            },
            {
              from: 3,
              text: "Restrição com motivo. Sem ela, uma promessa de data é o final mais natural para um e-mail desses.",
            },
            {
              from: 4,
              text: "Diz de onde vem o conteúdo e impede a oferta que você não pode cumprir.",
            },
            { from: 5, text: "Tamanho e forma, de um jeito que dá para conferir." },
            { from: 6, text: "A saída para o buraco que você ainda não viu." },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-decisao-ela-tira",
            kind: "associar",
            level: "pratica",
            title: "Que decisão cada frase toma?",
            prompt:
              "O pedido fraco era `faça o roteiro do meu vídeo sobre a horta da escola`. Ligue cada acréscimo à decisão que ele tira do modelo.",
            pairs: [
              {
                left: "Para famílias que nunca entraram na horta",
                right: "Quanto explicar e que palavra traduzir",
              },
              {
                left: "Até 90 segundos falados",
                right: "O que cortar quando o assunto não couber",
              },
              {
                left: "Sem rosto de aluno, porque não temos autorização",
                right: "Que cenas sugerir para a câmera",
              },
              {
                left: "Termina com o convite para o mutirão de sábado",
                right: "O que a pessoa faz quando o vídeo acaba",
              },
            ],
            hints: [
              "Imagine o roteiro sem aquela frase. Que parte dele o modelo teria de inventar?",
              "O limite de tempo decide o que sai. O público decide o que precisa ser explicado.",
            ],
            explain:
              "Se um acréscimo não elimina decisão nenhuma, ele pode sair. Essa ligação entre frase e decisão é o que você explica a um colega quando ele pergunta por que o pedido tem tantas linhas.",
          },
        },
        {
          k: "texto",
          text: "A última linha do pedido corrigido merece atenção. Quase todo pedido tem um buraco, e um assistente é treinado para entregar resposta. Se você não combina outra saída, ele completa. Combine duas: perguntar antes de começar, quando algo está ambíguo, e escrever que o dado falta, quando o material não traz. A Anthropic recomenda essa permissão contra informação inventada, e avisa que ela reduz o problema sem acabar com ele. Nome, número e telefone você confere sempre.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "telefone-que-nao-existe",
            kind: "achar-linha",
            level: "pratica",
            title: "O telefone que não existe",
            prompt:
              "Imagine que o aviso voltou com um telefone de aparência normal que ninguém no prédio conhece. O pedido está completo abaixo, sem anexo nenhum. Marque a linha que empurrou o modelo a inventar.",
            lang: "texto",
            code: "Escreva um aviso para os moradores do prédio.\nA água será cortada na quinta, das 9h às 15h, para lavar a caixa.\nPeça que encham um balde na véspera, porque há idosos no 3º andar.\nInclua o telefone da empresa que fará a lavagem.\nUse frases curtas, porque o aviso será lido no elevador.",
            lines: [4],
            hints: [
              "Compare o que cada linha pede com o que o pedido informa.",
              "Uma das linhas exige um dado que não está escrito em lugar nenhum.",
            ],
            explain:
              "A linha 4 exige um dado e não o entrega. Restavam duas saídas, desobedecer ou inventar. O conserto é informar o número ou acrescentar `se o telefone não estiver aqui, escreva [telefone a confirmar]`. Quando aparecer algo inventado numa resposta, procure no pedido quem exigiu aquilo.",
          },
        },
      ],
    },
    {
      id: "quando-uma-linha-basta",
      title: "Quando uma linha basta",
      covers: ["ia-anatomia-de-um-prompt--quando-um-pedido-curto-basta"],
      blocks: [
        {
          k: "texto",
          text: "Você não precisa de nada disso para pedir `dez nomes para um grupo de corrida`. O resultado se julga num olhar, o erro não custa nada e o pedido morre ali. Dois fatores dizem quanto capricho um pedido merece: quanto custa um erro e quantas vezes ele será usado. O aviso do elevador é usado uma vez, mas o erro deixa um andar inteiro sem água. A resposta padrão da loja tem erro barato, e roda trezentas vezes por mês. Os dois merecem estrutura.",
        },
        {
          k: "texto",
          text: "Pedido longo também não é sinônimo de pedido bom. Depois de escrever, faça a poda: cubra uma frase com o dedo e pergunte se a resposta mudaria sem ela. Elogio ao modelo, `capriche` e ordem repetida costumam cair. Na dúvida, rode as duas versões em conversas novas e compare. Frase que não muda nada disputa atenção com as que mudam, e regra sobrando um dia contradiz outra.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "podar-o-pedido",
            kind: "achar-linha",
            level: "pratica",
            title: "A poda",
            prompt:
              "Este pedido funciona, mas carrega peso morto. Marque as duas linhas que podem sair sem que nenhuma decisão volte para o modelo.",
            lang: "texto",
            code: "Você é um redator incrível, o melhor da sua área.\nEscreva a legenda da foto do bolo de fubá para o perfil da padaria.\nQuem segue o perfil mora no bairro e compra antes do trabalho.\nO bolo sai do forno às 7h e costuma acabar às 9h.\nCapriche, porque isto é muito importante para mim.\nNão prometa reserva, porque não temos quem anote os pedidos.\nAté 30 palavras.",
            lines: [1, 5],
            hints: [
              "Para cada linha, pergunte: que decisão volta a ficar em aberto se ela sair?",
              "Uma delas tem `porque`, mas o motivo não informa nada sobre a legenda.",
            ],
            explain:
              "A linha 1 elogia e a linha 5 pressiona. Nenhuma diz algo sobre o bolo, o público ou o limite. Já o papel com uma função de verdade, como `você revisa contratos para quem aluga`, muda o que o modelo procura. É assunto do próximo tópico.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-pedido-inteiro",
    kind: "texto",
    level: "desafio",
    title: "O pedido inteiro",
    prompt:
      "Uma academia de bairro vai mudar de endereço. Os fatos: a partir de 3 de agosto ela atende na Rua das Palmeiras, 210. Os planos continuam iguais. O estacionamento ainda não foi confirmado. Muitos alunos têm mais de 60 anos e leem no celular. O pedido fraco era `faz uma mensagem avisando que a academia mudou`. Escreva o pedido que você mandaria à IA para ela redigir a mensagem aos alunos. Escreva o pedido, não a mensagem.",
    starter: "faz uma mensagem avisando que a academia mudou",
    rules: [
      {
        name: "Diz quem lê e o que essa pessoa precisa fazer ou saber",
        must: [
          "alun[oa]s?",
          "(para que|precisa|depois de ler|objetivo|devem|saibam|saber|não (apareçam|percam|vão))",
        ],
        fix: "Diga quem são os leitores e o que muda para eles depois de ler.",
      },
      {
        name: "Entrega os fatos que só você tem",
        must: ["palmeiras", "(3 de agosto|0?3/0?8)"],
        fix: "O endereço novo e a data precisam estar no pedido.",
      },
      {
        name: "Explica o motivo de uma restrição",
        must: ["(porque|\\bpois\\b|já que|por causa d|por isso|então)"],
        fix: "Escolha uma restrição e escreva o porquê dela.",
      },
      {
        name: "Dá um limite que se mede",
        must: [
          "(\\d+|duas|três|quatro|cinco|seis|sete|oito|dez)\\s+(palavras|linhas|frases|parágrafos|caracteres)",
        ],
        fix: "Troque `curta` por um número de palavras, linhas ou frases.",
      },
      {
        name: "Diz como você vai aceitar ou devolver",
        must: ["(pront[oa]|critério|aceito|aceitar|devolvo|devolver)"],
        fix: "Falta o critério de pronto. Comece com `Pronto quando:`.",
      },
      {
        name: "Trata o estacionamento, que não está confirmado",
        must: ["estacionamento"],
        fix: "Os alunos vão perguntar do estacionamento. Diga ao modelo o que fazer com esse assunto.",
      },
      {
        name: "Permite perguntar ou dizer que falta dado",
        must: [
          "(pergunt|a confirmar|não invent|sem inventar|avis[ea] (que|se)|diga que|escreva que)",
        ],
        fix: "Combine uma saída: perguntar antes, ou escrever que o dado falta.",
      },
      {
        name: "Não gasta palavra com elogio nem pressão",
        mustNot: ["capriche", "do mundo", "incrível", "muito importante", "perfeit[oa]"],
        fix: "Tire o elogio ou a pressão. Isso não decide nada.",
      },
      {
        name: "Tem tamanho de pedido, não de bilhete nem de manual",
        minChars: 300,
        maxChars: 1500,
        fix: "Fique entre 300 e 1.500 caracteres.",
      },
    ],
    model:
      "Escreva a mensagem que a academia vai mandar aos alunos sobre a mudança de endereço. Eles precisam saber onde e a partir de quando treinar, para ninguém aparecer na porta antiga.\n\nFatos:\n- A partir de 3 de agosto, atendemos na Rua das Palmeiras, 210.\n- Os planos continuam iguais.\n- O estacionamento ainda não foi confirmado.\n\nMuitos alunos têm mais de 60 anos e leem no celular. Por isso use frases curtas e ponha a data e o endereço logo no começo.\nNão prometa vaga de estacionamento, porque ainda não temos resposta. Diga que avisaremos quando houver.\nEscreva um texto corrido de até 80 palavras, sem lista.\n\nPronto quando: a data e o endereço estão na primeira frase, a mensagem diz que os planos não mudam e não há nenhuma informação além das que estão aqui.\nSe algo estiver ambíguo, me pergunte antes de escrever.",
    hints: [
      "Percorra as partes na ordem da aula: uso, contexto, restrição com motivo, critério, formato e saída para o que falta.",
      "O estacionamento é o buraco deste caso. Diga o que fazer com ele, senão alguém vai prometer vaga.",
      "Comece com `Escreva a mensagem que a academia vai mandar aos alunos sobre...`, liste os fatos e termine com `Pronto quando:`.",
    ],
    explain:
      "A plataforma conferiu as partes. A qualidade quem confere é você, com o teste do capítulo 1: mande o pedido a alguém que não conhece o caso e conte as perguntas. Zero perguntas é um bom pedido. Depois rode num assistente e passe a resposta pelo seu próprio critério de pronto. Se ela falhar, a primeira suspeita é uma decisão que ficou em aberto.",
  },
  recap: [
    "Tudo o que o pedido não decide, o modelo decide, com o que é mais comum.",
    "Diga para que o resultado serve. O uso corta mais coisa que uma lista de proibições.",
    "Restrição com motivo cobre casos que você não listou.",
    "Critério de pronto é uma pergunta de sim ou não que outra pessoa responderia igual.",
    "Combine o que fazer quando faltar informação. Sem essa saída, sobra inventar.",
    "Corte a frase que não elimina decisão. Se o erro é barato e o uso é único, uma linha basta.",
  ],
};
