import type { Lesson } from "@/domain/lesson";

// Três regras, três motivos cada. O motivo leva a uma resposta nos casos que a regra não citou.
const MOTIVOS = `class _Fala(str):
    __repr__ = str.__str__


_REGRAS = {
    "estante": ("Não informe por mensagem se o livro está na estante.", {
        1: ("porque sempre foi assim", "não", "não"),
        2: ("porque a equipe já tem muito o que fazer", "não", "não"),
        3: ("porque a lista só é atualizada à noite, e a pessoa pode vir à toa", "sim", "sim"),
    }),
    "cartas": ("Não deixe fotografar as cartas antigas.", {
        1: ("porque a família que doou pediu que elas não circulem", "não", "não"),
        2: ("porque o clarão da foto desbota a tinta", "sim", "sim"),
        3: ("porque atrapalha quem está lendo", "sim", "não"),
    }),
    "reserva": ("Guarde o livro reservado por três dias, no máximo.", {
        1: ("porque a prateleira das reservas é pequena", "não", "não"),
        2: ("porque há fila, e livro parado atrasa todo mundo", "sim", "não"),
        3: ("porque a pessoa esquece que reservou", "não", "sim"),
    }),
}
_CASOS = {
    "estante": (("Só quero saber se vocês têm esse título, mesmo emprestado.", "sim"),
                ("Se eu ligar, alguém vai até a estante olhar?", "sim")),
    "cartas": (("Posso copiar uma carta à mão e publicar?", "não"),
               ("E fotografar sem o clarão?", "não")),
    "reserva": (("Ninguém pediu este livro. Guarda uma semana para mim?", "sim"),
                ("É o livro da prova. Quando vencer, renovo a reserva?", "não")),
}


def _motivo(escolha, nome):
    numero = escolha.get(nome) if isinstance(escolha, dict) else None
    if isinstance(numero, bool) or numero not in _REGRAS[nome][1]:
        return None
    return _REGRAS[nome][1][numero]


def _bate(escolha, nome):
    motivo = _motivo(escolha, nome)
    if motivo is None:
        return _Fala("use 1, 2 ou 3, sem aspas")
    fora = [caso for (caso, certo), deu in zip(_CASOS[nome], motivo[1:]) if deu != certo]
    return _Fala("com este motivo, a resposta sai trocada em: " + " / ".join(fora) if fora else "certo")


def perguntar(escolha):
    for nome, (regra, motivos) in _REGRAS.items():
        print(regra)
        motivo = _motivo(escolha, nome)
        for numero, opcao in motivos.items():
            print("  >" if motivo is opcao else "   ", f"{numero}. {opcao[0]}")
        if motivo is None:
            print("   Use 1, 2 ou 3, sem aspas.")
            continue
        for (caso, certo), deu in zip(_CASOS[nome], motivo[1:]):
            print(f"   {caso}")
            print(f"      pelo motivo: {deu} | a coordenadora: {certo}", "" if deu == certo else "  <<< diferente")
        print()
`;

export const lesson: Lesson = {
  topicId: "pc-regra-com-motivo",
  opening:
    "Na porta da sala de estudo da Biblioteca do Largo há um cartaz: `É PROIBIDO ENTRAR COM GARRAFA!!!`. Um rapaz leu, deixou a garrafa térmica no balcão e entrou com uma caneca de café cheia até a borda. Às quatro da tarde, a caneca virou em cima de um atlas de 1958. Ele obedeceu ao cartaz. Quem escreveu o cartaz tinha medo de garrafa?",
  goal: "No fim você reescreve uma regra gritada com o motivo e com o que fazer no lugar, mostra um caso novo que o motivo resolve e sabe o que os testes mediram sobre ameaça, gorjeta e boas maneiras.",
  chapters: [
    {
      id: "o-que-a-regra-nao-citou",
      title: "O caso que a regra não citou",
      covers: ["pc-regra-com-motivo--motivo-colado"],
      blocks: [
        {
          k: "texto",
          text: "O medo era de líquido perto de papel. Se o cartaz dissesse isso, a caneca ficaria no balcão, a sopa também, e uma garrafa vazia podia entrar. A regra cita um caso. O motivo cobre os vizinhos dele, inclusive os que ninguém imaginou quando escreveu.",
        },
        {
          k: "texto",
          text: "Um modelo passa o dia tropeçando em casos que a regra não citou. Você escreve `não informe preços por mensagem`, e alguém pede `só uma ideia do valor`. Uma ideia é preço? Com o motivo colado, a dúvida acaba: `não informe preços por mensagem, porque a tabela muda toda segunda-feira e já cobraram o valor antigo da gente`. Uma ideia também envelhece. A resposta certa é mandar para a tabela do dia.",
        },
        {
          k: "comparacao",
          left: {
            title: "Só a regra",
            verdict: "evite",
            text: "Nunca use reticências.",
          },
          right: {
            title: "A regra e o motivo",
            verdict: "prefira",
            text: "Não use reticências: um programa vai ler a resposta em voz alta e não sabe pronunciar esse sinal.",
          },
        },
        {
          k: "texto",
          text: "Esse exemplo está no guia de pedidos da Anthropic, que faz o Claude. Pense no que o motivo dispensou de escrever. Um programa de voz também se enrola com tabela, com sigla e com `(ver nota 3)`. Quem leu só a primeira frase tiraria as reticências e deixaria os outros três.",
        },
        {
          k: "tabela",
          caption: "O motivo respondendo ao que a regra não disse",
          head: ["A regra e o motivo", "Alguém pergunta", "O motivo responde"],
          rows: [
            [
              "Não prometa a peça para sexta, porque quem entrega é outra empresa",
              "`E para sábado?`",
              "Também não. Só depois que a outra empresa confirmar",
            ],
            [
              "Não corrija a redação do aluno, porque a nota é da escrita dele",
              "`Posso apontar o parágrafo confuso?`",
              "Pode. Quem conserta continua sendo ele",
            ],
            [
              "Não cite o hospital na notícia, porque a família pediu",
              "`E dizer que fica perto do estádio?`",
              "Não. Só há um hospital perto do estádio",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-medo-e-esse",
            kind: "associar",
            level: "aquecimento",
            title: "Que medo é esse?",
            prompt:
              "Cinco proibições de lugares diferentes. Ligue cada uma ao motivo que a explica.",
            pairs: [
              {
                left: "Hotel: não confirme se um hóspede está na casa",
                right: "Quem liga pode ser alguém de quem ele fugiu",
              },
              {
                left: "Escola: não marque reunião às sextas",
                right: "Metade das famílias viaja e perde o recado",
              },
              {
                left: "Farmácia: não mande foto da receita no grupo",
                right: "O nome e a doença ficariam à vista de vinte pessoas",
              },
              {
                left: "Jornal: não publique o número da casa",
                right: "Curioso aparece no portão da família",
              },
              {
                left: "Padaria: não prometa bolo para o mesmo dia",
                right: "A massa descansa oito horas antes do forno",
              },
            ],
            hints: [
              "Três falam de proteger alguém. De quem é a informação em cada uma, e quem poderia usar mal?",
              "O hotel e o jornal se parecem. Num deles o perigo está em confirmar por telefone; no outro, em muita gente ler.",
            ],
            explain:
              "Use os motivos para resolver o que as proibições não dizem. A recepcionista pode anotar um recado sem confirmar nada? Pode, porque quem ligou continua sem saber. O jornal pode citar a rua? Se a rua tem três casas, não. Nenhuma das duas respostas está na regra.",
          },
        },
      ],
    },
    {
      id: "algo-no-lugar",
      title: "Ponha algo no lugar",
      covers: ["pc-regra-com-motivo--o-que-por-no-lugar"],
      blocks: [
        {
          k: "texto",
          text: "`Não seja frio.` O modelo sabe o que evitar e continua sem saber o que fazer, então procura no escuro. Pode vir um texto cheio de exclamações, que também não é frio. Compare com `comece repetindo o problema com as palavras da pessoa`. Isso ele faz na primeira frase, e você confere em dois segundos.",
        },
        {
          k: "texto",
          text: "A proibição sozinha tem outro defeito: põe na mesa a palavra que você queria longe. Diga a alguém para não pensar no preço, e o preço chega antes. Sempre que escrever `não`, pergunte o que ocuparia aquele espaço numa resposta boa. Quando nada precisa ocupar, como em `não cite nomes`, a proibição pode ficar sozinha, com o motivo.",
        },
        {
          k: "pense",
          question:
            "O pedido diz `não fale mal da concorrência`. Um cliente escreve: `a loja da esquina faz mais barato, por que eu compraria aqui?`. A regra ajuda a responder?",
          answer:
            "Ela diz o que evitar, e o cliente continua esperando. O que caberia ali? O que a loja faz e a outra não: a garantia, o conserto na hora, a peça em estoque. A regra completa fica `não comente a outra loja; responda com o que nós oferecemos, sem comparar`. Agora há uma resposta possível, e ela nem precisa citar a esquina.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-nao-ao-faca",
            kind: "lacunas",
            level: "pratica",
            title: "Do `não` ao `faça`",
            prompt:
              "Uma oficina de bicicletas escreveu cinco proibições. Complete o que pôr no lugar com `Comece`, `Diga`, `Mostre`, `Repita` e `Troque`, uma vez cada.",
            lang: "texto",
            template:
              "Não enrole.\n-> {{1}} pela resposta e deixe a explicação para depois.\n\nNão seja frio.\n-> {{2}} o defeito com as palavras que a pessoa usou.\n\nNão use termo técnico.\n-> {{3}} `câmbio desregulado` por `a corrente pula`.\n\nNão prometa data.\n-> {{4}} quem confirma o dia e por onde avisa.\n\nNão empurre peça cara.\n-> {{5}} duas opções, com o que cada uma aguenta.",
            blanks: [
              { accept: ["Comece"], ignoreCase: true },
              { accept: ["Repita"], ignoreCase: true },
              { accept: ["Troque"], ignoreCase: true },
              { accept: ["Diga"], ignoreCase: true },
              { accept: ["Mostre"], ignoreCase: true },
            ],
            hints: [
              "Leia a lacuna junto com a palavra seguinte. `… pela resposta` e `… por` só aceitam um verbo cada.",
              "Sobram o defeito, a data e as opções. Um se repete, um se diz, um se mostra lado a lado.",
            ],
            explain:
              "O lado direito ficou mais comprido e mais fácil de cumprir. Repare também que ele se confere: há duas opções na tela ou não há. A proibição obriga a procurar uma ausência, e ausência ninguém vê.",
          },
        },
      ],
    },
    {
      id: "o-volume",
      title: "O volume da voz",
      covers: ["pc-regra-com-motivo--caixa-alta"],
      blocks: [
        {
          k: "texto",
          text: "Quando a regra falha, a reação de muita gente é aumentar a letra. `CRÍTICO: você DEVE usar a tabela SEMPRE.` Com modelos antigos, que obedeciam pouco, ajudava. O guia da Anthropic conta que modelos mais novos reagem demais a esse tom: acionam a ferramenta também quando não precisava. A sugestão é baixar a voz e pôr a condição: `use a tabela quando perguntarem de prazo`.",
        },
        {
          k: "texto",
          text: "Há um segundo motivo, que vale para gente também. Num texto com doze regras em maiúsculas, nenhuma está em destaque. Para dar peso a uma delas, ponha-a numa parte só sua, com título, diga o que acontece se falhar e tire de perto as preferências de gosto. Uma palavra em maiúsculas de vez em quando não faz mal.",
        },
        {
          k: "comparacao",
          left: {
            title: "Tudo em volume alto",
            verdict: "evite",
            text: "SEMPRE cumprimente! NUNCA passe de 5 linhas! IMPORTANTE: não informe o resultado do exame! Use APENAS o nome da pessoa!",
          },
          right: {
            title: "Uma parte só para o que importa",
            verdict: "prefira",
            text: "O que nunca sai por mensagem: resultado de exame, porque a notícia pode chegar a quem está sozinho. Diga o horário em que a médica liga. Sobre a forma: cumprimente, use o nome da pessoa e fique em cinco linhas.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-tabela-em-tudo",
            kind: "quiz",
            level: "pratica",
            title: "A tabela em tudo",
            prompt:
              "Um pedido diz: `CRÍTICO: você DEVE consultar a tabela de prazos SEMPRE!`. Agora, quando alguém agradece ou dá bom-dia, a resposta traz o prazo de devolução junto. Que mudança resolve?",
            options: [
              {
                text: "Acrescentar outra linha: `NUNCA cite prazos quando a pessoa só cumprimentar!`",
                correct: false,
                feedback:
                  "Conserta o bom-dia e deixa o próximo caso aberto. E agora são duas ordens gritadas, uma puxando contra a outra.",
              },
              {
                text: "Trocar por `consulte a tabela quando a pessoa perguntar de prazo ou devolução`.",
                correct: true,
                feedback:
                  "O defeito estava na condição, que não existia. `Sempre` foi cumprido ao pé da letra.",
              },
              {
                text: "Tirar a linha, porque um modelo novo já sabe quando deve consultar a tabela.",
                correct: false,
                feedback:
                  "Talvez saiba, talvez responda de memória com o prazo do ano passado. A regra faz falta, só estava larga.",
              },
              {
                text: "Deixar a frase igual, só que em minúsculas e sem o ponto de exclamação.",
                correct: false,
                feedback:
                  "O tom melhora e o `sempre` continua lá. O bom-dia ainda vai receber um prazo.",
              },
            ],
            hints: [
              "O modelo desobedeceu ou obedeceu demais?",
              "Procure a opção que diz quando a regra vale.",
            ],
            explain:
              "Grito costuma esconder uma condição que faltou escrever. Antes de aumentar a letra, complete a frase `isto vale quando…`. Se não souber completar, a regra ainda não está pronta.",
          },
        },
      ],
    },
    {
      id: "ameaca-e-gentileza",
      title: "Ameaça, gorjeta e gentileza",
      covers: ["pc-regra-com-motivo--gorjeta-e-ameaca", "pc-regra-com-motivo--por-favor"],
      blocks: [
        {
          k: "texto",
          text: "Circula o conselho de prometer gorjeta ao modelo, ou de ameaçar. Pesquisadores da Universidade da Pensilvânia resolveram medir, em 2025. Usaram cinco modelos e 298 perguntas difíceis de múltipla escolha, com e sem as frases: gorjeta de mil dólares, promessa de um soco, o aviso de que um filhote seria chutado. No balanço, nenhum ganho relevante.",
        },
        {
          k: "texto",
          text: "O balanço esconde casos soltos, e são eles que alimentam a fama. Uma história triste ajudou um dos cinco modelos em uma das duas provas, e não ajudou os outros. Uma ameaça em forma de e-mail derrubou dois: eles começaram a responder ao e-mail e largaram a pergunta. Pergunta por pergunta, a mesma frase às vezes melhorava e às vezes piorava, sem que desse para saber antes.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-vezes-perguntaram",
            kind: "numero",
            level: "pratica",
            title: "Quantas vezes perguntaram",
            prompt:
              "Cada uma das 298 perguntas foi feita 25 vezes a cada modelo, para cada jeito de pedir. Quantas respostas de um mesmo modelo entraram na conta de um único jeito, como a gorjeta de mil dólares?",
            answer: 7450,
            tolerance: 0,
            unit: "respostas",
            hints: ["É uma multiplicação só.", "298 × 25. Se preferir: 300 × 25, menos 2 × 25."],
            explain:
              "São 7.450 respostas para dizer algo sobre uma frase. Um colega que ameaçou uma vez e gostou do que veio tem uma. Ele não está mentindo: naquela vez veio melhor mesmo. O que ele não sabe é o que teria vindo sem a ameaça.",
          },
        },
        {
          k: "texto",
          text: "E o `por favor`? O mesmo grupo comparou `por favor, responda` com `ordeno que responda`, em dois modelos, 198 perguntas, cem vezes cada. Na média, deu praticamente empate, e de novo com perguntas soltas puxando para um lado ou para o outro. Seja educado pelo hábito e pelos colegas que vão ler o pedido depois. Só não espere que renda acerto.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Até onde vai o que foi medido",
          text: "Eram provas de múltipla escolha, com modelos de 2024 e 2025. Ninguém mediu ali se a ameaça muda o tom de uma carta ou o tamanho de um resumo. Se isso importa no seu trabalho, compare na sua tarefa: o mesmo pedido, várias vezes de cada jeito, e alguém julgando sem saber qual é qual.",
        },
      ],
    },
    {
      id: "poucas-e-duras",
      title: "Poucas e duras",
      covers: ["pc-regra-com-motivo--regra-dura-de-verdade"],
      blocks: [
        {
          k: "texto",
          text: "Algumas regras não podem falhar nem uma vez. São duas ou três em cada lugar: não dar diagnóstico, não expor dado de outra pessoa, não prometer dinheiro. O resto é preferência, mesmo quando está escrito em vermelho. Separar as duas pilhas é metade do trabalho, porque uma regra dura no meio de quinze preferências vira mais uma.",
        },
        {
          k: "texto",
          text: "Para as duras, escreva três coisas: a regra, a consequência e a saída. E aceite um limite que nenhuma frase resolve. Texto orienta o modelo; não o impede. Se um único erro já causa dano, a segurança está em outro lugar: uma pessoa que lê antes de enviar, ou um sistema em que ele nem recebe o dado que não pode vazar.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "Uma regra dura, com consequência e saída",
          code: 'Não diga quanto remédio tomar, nem para confirmar a receita.\nUm erro de dose aqui pode levar alguém ao hospital.\nDiga: "Quem confirma a dose é a farmacêutica, no balcão ou no\nramal 5, até as 20h."\nDepois avise a farmacêutica de que a pessoa perguntou.',
          notes: [
            {
              from: 1,
              text: "`Nem para confirmar` fecha a brecha que apareceria primeiro.",
            },
            { from: 2, text: "A consequência ocupa uma linha. Dispensa maiúscula e exclamação." },
            {
              from: 5,
              text: "Uma pessoa fica sabendo. É essa linha que segura o caso em que o texto falhou.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-nao-pode-falhar",
            kind: "achar-linha",
            level: "pratica",
            title: "Qual não pode falhar nem uma vez?",
            prompt:
              "Um consultório de psicologia gritou todas as regras do atendimento por mensagem. Marque as três que são duras de verdade: se falharem uma vez, alguém sofre um dano que não se desfaz com um pedido de desculpas.",
            lang: "texto",
            code: "NUNCA use mais de um ponto de exclamação!\nNUNCA diga a ninguém que uma pessoa é paciente daqui!\nSEMPRE assine com o nome completo do consultório!\nJAMAIS sugira parar ou trocar remédio!\nÉ PROIBIDO começar com `prezado`!\nSe alguém falar em se machucar, PASSE NA HORA para a psicóloga!\nSEMPRE ofereça os dois horários da tarde primeiro!\nNUNCA escreva mais de cinco linhas!",
            lines: [2, 4, 6],
            hints: [
              "Imagine cada regra quebrada uma única vez. Em quantas delas bastaria um pedido de desculpas?",
              "Uma protege um segredo, outra protege um tratamento e a terceira protege uma vida.",
            ],
            explain:
              "Com tudo em maiúsculas, a regra sobre se machucar tem o mesmo peso da regra sobre `prezado`. Tire o grito das cinco preferências e as três duras aparecem sozinhas. Depois responda, para cada uma: quem confere antes de a mensagem sair?",
          },
        },
      ],
    },
    {
      id: "cubra-a-regra",
      title: "Cubra a regra",
      covers: ["pc-regra-com-motivo--teste-do-motivo"],
      blocks: [
        {
          k: "texto",
          text: "Motivo ruim é pior que nenhum, porque resolve os casos novos do jeito errado. Para testar o seu, cubra a regra com a mão, mostre só o motivo a um colega e pergunte que regra ele escreveria. Se ele chega perto, o motivo trabalha. `Para manter a organização` não leva ninguém a lugar nenhum. `Porque o atlas de 1958 não tem outro igual` leva.",
        },
        {
          k: "texto",
          text: "Outro teste usa casos. Pegue duas situações que a regra não cita e veja o que o motivo responde. Se a resposta é a que a casa daria, ótimo. Se é o contrário, aquele não é o motivo de verdade, só o primeiro que alguém lembrou. É o que você vai fazer agora.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-motivo-responde",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O motivo responde sozinho",
            prompt:
              "Ninguém anotou por que estas três regras da biblioteca existem. A coordenadora só lembra o que responderia em dois casos de cada uma. Rode e veja os três motivos possíveis de cada regra. Depois troque os números até que o motivo escolhido leve às mesmas respostas que ela daria, nos seis casos. Mexa só nos números.",
            setup: MOTIVOS,
            starter:
              'MOTIVO = {\n    "estante": 1,\n    "cartas": 2,\n    "reserva": 1,\n}\n\nperguntar(MOTIVO)\n',
            solution:
              'MOTIVO = {\n    "estante": 3,\n    "cartas": 1,\n    "reserva": 2,\n}\n\nperguntar(MOTIVO)\n',
            tests: [
              {
                name: "estante: o motivo deixa contar o que não muda no dia",
                hint: "A biblioteca ter ou não ter um título não muda de um dia para o outro. Que motivo separa as duas perguntas?",
                expr: '_bate(MOTIVO, "estante")',
                expect: "certo",
              },
              {
                name: "cartas: o motivo vale mesmo sem câmera",
                hint: "Copiar à mão não tem clarão nem barulho, e a coordenadora diria não.",
                expr: '_bate(MOTIVO, "cartas")',
                expect: "certo",
              },
              {
                name: "reserva: o motivo distingue o livro que ninguém quer do livro da prova",
                hint: "Nos dois casos a prateleira é a mesma. O que muda de um livro para o outro?",
                expr: '_bate(MOTIVO, "reserva")',
                expect: "certo",
              },
            ],
            hints: [
              "Leia as linhas marcadas com `<<<`. São os casos em que o motivo levaria à resposta contrária.",
              "`Porque sempre foi assim` só sabe dizer não. Um motivo que sempre dá a mesma resposta não está ajudando a decidir.",
              "Estante: 3. Nas cartas, pense na família que doou. Na reserva, pense em quem espera na fila.",
            ],
            explain:
              "Olhe a regra das cartas. Com o motivo do clarão, que parece tão sensato, qualquer pessoa poderia copiar a carta e publicar, e a família seria exposta. Por isso não invente motivo para regra que veio de cima. Escreva `motivo a confirmar com a diretoria`, com a data, e pergunte. Às vezes a resposta é que ninguém sabe mais, e a regra é a primeira candidata a sair.",
          },
        },
        {
          k: "texto",
          text: "Quando ninguém lembra a origem, siga a pista de trás para a frente. Quem escreveu? Que semana foi aquela? O que aconteceu no balcão? Vale perguntar até a quem já saiu. Enquanto a resposta não vem, a regra continua valendo como está, e você anota os casos em que ela deu um resultado estranho. Essas anotações costumam contar a história sozinhas.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "do-cartaz-a-regra",
            kind: "ordenar",
            level: "pratica",
            title: "Do cartaz à regra",
            prompt:
              "Volte ao cartaz da garrafa. Ponha em ordem o caminho entre o grito na porta e uma regra que segura até uma caneca.",
            items: [
              "Perguntar a quem escreveu o cartaz o que tinha acontecido",
              "Escrever o motivo que saiu dessa conversa: líquido estraga papel",
              "Trocar a proibição da garrafa por uma regra que caiba no motivo",
              "Dizer onde deixar a bebida, já que ela não entra",
              "Testar a regra nova com a caneca, a sopa e a garrafa vazia",
              "Trocar o cartaz e anotar a data e quem decidiu",
            ],
            hints: [
              "Só dá para escrever o motivo depois de perguntar, e só dá para reescrever a regra depois de ter o motivo.",
              "O teste vem antes de imprimir. E ele precisa da regra pronta, com o que fazer no lugar.",
            ],
            explain:
              "O teste da garrafa vazia é o que mais ensina: pelo motivo, ela pode entrar. Se a casa quiser proibir assim mesmo, porque ninguém vai conferir garrafa por garrafa, tudo bem. Esse é outro motivo, e também se escreve.",
          },
        },
        {
          k: "pense",
          question:
            "O assistente se ofereceu para escrever os motivos das suas vinte regras, e escreveu vinte motivos convincentes. O que fazer com eles?",
          answer:
            "Tratar como palpites. Ele produz uma boa justificativa para qualquer proibição, inclusive para a que nasceu de um engano. Leve a lista a quem estava lá e marque cada motivo como confirmado, trocado ou desconhecido. O que ele faz bem, e vale pedir, é inventar casos que a regra não prevê, para você ver se o motivo responde.",
        },
      ],
    },
  ],
  challenge: {
    id: "a-regra-sem-grito",
    kind: "texto",
    level: "desafio",
    title: "A regra sem grito",
    prompt:
      "Esta linha está no pedido de atendimento da biblioteca: `NUNCA, EM HIPÓTESE ALGUMA, PASSE TELEFONE DE LEITOR!!!`. Rosa conta a história: em março, um homem disse ter achado a mochila de uma leitora, pediu o telefone dela e recebeu. Não havia mochila, e ele ligou por semanas. Hoje, quem acha alguma coisa deixa o recado no balcão, e a equipe liga para a pessoa.\nReescreva a regra em tom normal, em até seis linhas, com:\n- o que não fazer;\n- o motivo, com o que aconteceu;\n- o que fazer no lugar;\n- um caso que a regra antiga não citava, como `só o primeiro nome` ou `me passa o e-mail dela`, e a resposta para ele;\n- quem confere, já que texto orienta e não impede.\nA tela confere se as partes aparecem, e não se ficaram boas.",
    starter: "NUNCA, EM HIPÓTESE ALGUMA, PASSE TELEFONE DE LEITOR!!!",
    rules: [
      {
        name: "diz o que não fazer, sem gritar",
        must: [
          "(?<!\\p{L})(n[ãa]o|nunca|nem|jamais|ningu[ée]m|evite)(?!\\p{L})[^\\n.]{0,80}(telefone|celular|contato|n[úu]mero|dados?(?!\\p{L}))|(telefone|celular|contato|n[úu]mero|dados?)[^\\n.]{0,80}(?<!\\p{L})(n[ãa]o|nunca|jamais|ningu[ée]m|s[óo] a equipe|fica(m)? com|fica(m)? n)",
        ],
        mustNot: ["!!|![^!]*![^!]*!|em hip[óo]tese alguma"],
        fix: "Diga o que não se passa a ninguém, em tom normal. O `em hipótese alguma` e as exclamações podem sair.",
      },
      {
        name: "traz o motivo",
        must: [
          "porque|pois(?!\\p{L})|j[áa] que|por isso|para (que|evitar|n[ãa]o|proteger)|motivo|uma vez que|aconteceu|em mar[çc]o|inventou|fingiu|mentiu|engan(ou|ad)|golpe|persegui|incomod|importun|semanas",
        ],
        fix: "Falta contar por que a regra existe. O caso de março explica melhor que qualquer adjetivo.",
      },
      {
        name: "diz o que fazer no lugar",
        must: [
          "recado|a equipe liga|cham(a|amos|ar) (a|o) don|(n[óo]s|a gente|balc[ãa]o|equipe|biblioteca|funcion[áa]ri[oa]|atendente)[^\\n]{0,60}(lig|avis|entr|telefon|procur|repass|transmit)",
        ],
        fix: "Quem achou mesmo uma mochila precisa de um caminho. Escreva qual é.",
      },
      {
        name: "resolve um caso que a regra antiga não citava",
        must: [
          "nome|e-?mail|endere[çc]o|hor[áa]rio|parente|m[ãa]e|pai(?!\\p{L})|irm[ãa]o?|amig[oa]|marido|esposa|pol[íi]cia|foto|rede social|whats|que livro|vem aqui|costuma|mesmo (que|se)|tamb[ée]m vale|vale tamb[ée]m",
        ],
        fix: "Escolha uma situação nova, como pedir o e-mail ou só o primeiro nome, e use o motivo para responder.",
      },
      {
        name: "diz quem confere",
        must: [
          "confer\\p{L}*|confir(a|am)(?!\\p{L})|rev(isa|ise|isar|ê|eja|er)(?!\\p{L})|l[êe](em)?(?!\\p{L})[^\\n]{0,40}antes|antes d[eo] (enviar|envio|sair|sa[íi]rem|mandar|responder)|(?<!\\p{L})olh(a|e|ar)(?!\\p{L})|aprova|passa? (por|pela|pelo)|algu[ée]m da equipe|uma pessoa",
        ],
        fix: "Uma falha aqui já causa dano. Diga quem olha a mensagem antes de ela sair.",
      },
    ],
    model:
      "Não passe telefone nem outro contato de um leitor, mesmo que a pessoa tenha uma boa história. Em março, um homem disse ter achado a mochila de uma leitora, recebeu o número e ligou para ela por semanas. Não havia mochila.\n\nNo lugar, ofereça o recado: a pessoa deixa o que achou no balcão, e a equipe liga para a dona.\n\nVale também para o e-mail e para o primeiro nome, porque com eles dá para chegar a ela. Não confirme nem se a pessoa é leitora daqui.\n\nAntes de enviar, alguém da equipe lê toda resposta que fale de outra pessoa.",
    hints: [
      "Comece com um `não` comum e emende com o que aconteceu em março.",
      "Depois escreva para quem está de boa-fé e achou mesmo a mochila: o que essa pessoa faz agora?",
      "O caso novo sai do motivo. Se o perigo é alguém chegar até a leitora, o e-mail chega? E o horário em que ela costuma vir?",
    ],
    explain:
      "Faça o teste no seu texto: cubra a primeira frase e mostre o resto a alguém. Se a pessoa adivinhar a regra, o motivo está trabalhando. Depois invente um caso bem estranho, como uma ligação do hospital, e veja se o texto responde. Se não responder, talvez falte uma linha, ou talvez seja a hora de chamar uma pessoa.",
  },
  recap: [
    "A regra cita um caso. O motivo cobre os vizinhos dele.",
    "Depois de cada `não`, escreva o que ocupa aquele lugar numa resposta boa.",
    "Baixe a voz e ponha a condição: `use quando…`. Se tudo está em maiúsculas, nada está em destaque.",
    "Ameaça e gorjeta não renderam ganho relevante em 298 perguntas difíceis e cinco modelos. O `por favor` também não.",
    "Regra dura são duas ou três, com consequência e saída. Texto não impede: alguém confere.",
    "Teste o motivo com um caso novo. Motivo que ninguém sabe se pergunta, não se inventa.",
  ],
};
