import type { Lesson } from "@/domain/lesson";

/** Procura `miolo` entre o rótulo e o próximo rótulo, mesmo que a pessoa use mais de uma linha. */
const parte = (rotulo: string, miolo: string) =>
  `^[-*• \\t]*${rotulo}\\**:(?:(?!\\n[-*• \\t]*(?:leitor|sempre|nunca|pergunte antes|pronto quando)\\**:)[\\s\\S])*?${miolo}`;

export const lesson: Lesson = {
  topicId: "ia-claude-app-projetos-e-artefatos",
  opening:
    "O Rodrigo tem uma marcenaria com três pessoas. Toda segunda ele abre o Claude e digita, de novo, que o cliente é leigo, que ninguém promete prazo antes de medir e que o preço sai da tabela de materiais. Na segunda em que esqueceu a segunda frase, uma proposta saiu com `entregamos em 15 dias`. O cliente assinou.",
  goal: "No fim você separa conversas por assunto, escreve instruções de Projeto em que cada linha evita um erro, limpa uma base de conhecimento, põe cada regra no lugar dela e testa um artefato antes de mandar o link.",
  chapters: [
    {
      id: "a-conversa-que-virou-gaveta",
      title: "A conversa que virou gaveta",
      covers: ["ia-claude-app-projetos-e-artefatos--uma-conversa-por-assunto"],
      blocks: [
        {
          k: "texto",
          text: "O Rodrigo usava uma conversa só, chamada `Nova conversa`, para tudo. Lá dentro moravam o orçamento de uma cozinha, um anúncio de emprego e uma dúvida sobre feriado. A cada mensagem o Claude relê esse monte inteiro, e o que não tem relação com o pedido atrapalha e gasta limite.",
        },
        {
          k: "texto",
          text: "A regra é curta: um assunto, uma conversa, com um nome que você reconheça em março. `Cozinha da Célia, orçamento` serve. Quando o assunto muda, abra outra. Quando a resposta saiu torta porque o seu pedido estava incompleto, edite o pedido e envie de novo, em vez de empilhar três correções embaixo dele.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Editar pode apagar o que veio depois",
          text: "Editar serve para a mensagem que você acabou de mandar. Se voltar dez mensagens e editar uma antiga, a nova pode substituir aquela e tudo o que veio depois, e a ajuda oficial avisa que talvez não dê para recuperar. Para tentar outro caminho e guardar o trabalho, mande uma mensagem nova e peça uma versão separada.",
        },
        {
          k: "texto",
          text: "Há um sinal de que a conversa ficou grande demais: você começa a escrever `como eu disse lá em cima`. Nesse ponto, peça um resumo do que ficou decidido, confira, e cole o resumo numa conversa nova. Você leva três linhas de decisão e deixa para trás quarenta de tentativa.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "editar-continuar-ou-abrir",
            kind: "associar",
            level: "aquecimento",
            title: "Editar, continuar ou abrir outra",
            prompt: "Quatro momentos na conversa do Rodrigo. O que ele faz em cada um?",
            pairs: [
              {
                left: "Acabou de enviar, e percebeu que não disse quem vai ler",
                right: "Edita o pedido e envia de novo",
              },
              {
                left: "A proposta está boa, falta trocar a cor do puxador",
                right: "Continua onde está, com um pedido pequeno",
              },
              {
                left: "Fechou o orçamento e agora quer escrever o anúncio de emprego",
                right: "Começa outra conversa, com nome próprio",
              },
              {
                left: "Fez dez ajustes bons e quer testar um caminho bem diferente",
                right: "Manda mensagem nova e pede uma versão à parte",
              },
            ],
            hints: [
              "Pergunte duas coisas: o assunto mudou? Existe trabalho pronto depois desse ponto que você não quer perder?",
              "Só num dos casos nada foi construído ainda. É nele que editar não custa nada.",
            ],
            explain:
              "Editar vale enquanto não há nada de bom depois. Com dez ajustes prontos, voltar ao começo é arriscado. E o anúncio de emprego dentro da conversa da cozinha faria o Claude reler o orçamento inteiro para escrever sobre uma vaga.",
          },
        },
      ],
    },
    {
      id: "o-que-o-projeto-guarda",
      title: "O que o Projeto guarda",
      covers: ["ia-claude-app-projetos-e-artefatos--o-que-e-um-projeto"],
      blocks: [
        {
          k: "texto",
          text: "Conversa separada resolve a bagunça e deixa outro problema: cada uma começa sem saber de nada. O Projeto cobre essa falta. É um espaço com as suas próprias conversas, uma base de documentos e um texto de instruções que entra em todas elas. Em dezembro de 2026 existia também na conta gratuita, com até cinco Projetos.",
        },
        {
          k: "diagrama",
          caption: "O que chega ao Claude numa conversa de dentro do Projeto",
          diagram: {
            type: "camadas",
            layers: [
              { label: "Instruções da conta", text: "Valem em qualquer conversa sua" },
              { label: "Instruções do Projeto", text: "Valem só ali dentro" },
              { label: "Base de conhecimento", text: "Os documentos que você enviou" },
              { label: "Esta conversa", text: "O que foi dito aqui", accent: true },
            ],
          },
        },
        {
          k: "texto",
          text: "Duas surpresas moram nesse desenho. A primeira: não conte com o que você combinou na conversa ao lado, mesmo dentro do Projeto. A memória dele pode anotar, ou não. Se a decisão vale para todas, ela precisa ir para as instruções ou para um documento da base. A segunda: o nome e a descrição do Projeto são só para você se achar. O Claude não lê nenhum dos dois.",
        },
        {
          k: "texto",
          text: "Crie um Projeto por tipo de trabalho que se repete, e não por tarefa. `Propostas` dura anos. `Cozinha da Célia` acaba em um mês e cabe numa conversa dentro de `Propostas`. Se uma conversa solta cresceu e virou parte desse trabalho, dá para movê-la para o Projeto. E, quando um Projeto ficar parado, arquive. Arquivar guarda tudo; excluir apaga as conversas de vez.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-regra-que-ninguem-leu",
            kind: "quiz",
            level: "pratica",
            title: "A regra que ninguém leu",
            prompt:
              "O Rodrigo criou o Projeto `Propostas` e escreveu na descrição: `Nunca prometer prazo antes da medição`. Em três conversas novas, o Claude prometeu 15 dias. Qual é o conserto?",
            options: [
              {
                text: "Repetir a descrição em maiúsculas, para o Claude dar mais importância",
                correct: false,
                feedback: "Maiúscula não ajuda num campo que ele não recebe.",
              },
              {
                text: "Passar a frase para as instruções do Projeto, que ele de fato lê",
                correct: true,
                feedback:
                  "Isso. A descrição serve às pessoas que abrem o Projeto. As instruções é que entram em cada conversa.",
              },
              {
                text: "Escolher um modelo mais capaz, que costuma seguir melhor as regras",
                correct: false,
                feedback: "Nenhum modelo segue uma regra que não chegou até ele.",
              },
              {
                text: "Dizer a regra na primeira conversa, para as outras aprenderem com ela",
                correct: false,
                feedback:
                  "A memória do Projeto pode anotar isso, ou não. Regra que vale sempre não depende dela.",
              },
            ],
            hints: [
              "Antes de culpar o modelo, confira se a informação chegou até ele.",
              "Volte ao desenho das camadas. A descrição aparece em alguma?",
            ],
            explain:
              "Para testar em um minuto, abra uma conversa nova no Projeto e peça uma proposta sem dizer nada sobre prazo. Se o prazo aparecer, a regra não chegou. É o mesmo raciocínio de sempre: primeiro a informação, depois o resto.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Confira qual versão você tem",
          text: "Em dezembro de 2026 havia uma versão nova em beta, liberada aos poucos: nela o Projeto é uma conversa só, que se divide em tarefas paralelas na nuvem. Esta aula descreve a versão clássica. Instruções e arquivos existem nas duas, então o que você aprender sobre eles continua servindo.",
        },
      ],
    },
    {
      id: "uma-linha-um-erro",
      title: "Uma linha, um erro",
      covers: ["ia-claude-app-projetos-e-artefatos--instrucoes-do-projeto"],
      blocks: [
        {
          k: "texto",
          text: "As instruções entram em toda conversa do Projeto. Cada linha inútil é relida sempre e divide a atenção com as úteis. O teste para uma linha é direto: que erro ela evita? Se você não lembra de nenhum, ela sai.",
        },
        {
          k: "comparacao",
          left: {
            title: "Frase de parede",
            verdict: "evite",
            code: {
              lang: "texto",
              code: "Seja profissional e cordial.\nCapriche nas propostas.\nCuidado com os prazos.",
            },
            text: "Serve para uma clínica, uma padaria ou um banco. O Claude já tentaria tudo isso.",
          },
          right: {
            title: "Frase que nasceu de um erro",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Quem lê nunca encomendou um móvel sob medida:\nexplique `ferragem` e `perda` na primeira vez.\nNão prometa prazo antes da medição no local.",
            },
            text: "Diz para quem, o que fazer e quando. Dá para olhar a proposta e saber se foi cumprida.",
          },
        },
        {
          k: "texto",
          text: "Quatro perguntas rendem quase tudo de que você precisa. Quem lê o resultado? O que vale sempre, e o que não pode acontecer nunca? O que ele deve perguntar antes de seguir? E como você sabe que ficou pronto? O que é de um pedido só, como a data da Célia, fica na mensagem daquele pedido.",
        },
        {
          k: "texto",
          text: "Para achar as regras que você aplica sem perceber, peça ao Claude que entreviste você: `Vou criar um Projeto para propostas. Faça até seis perguntas, uma por vez, só as que mudariam as instruções.` Depois corte. Ele tende a devolver uma página inteira, e você quer umas dez linhas em que cada uma tenha um erro por trás.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "que-linha-nao-faz-falta",
            kind: "achar-linha",
            level: "pratica",
            title: "Que linha não faz falta",
            prompt:
              "As instruções do Projeto `Propostas`, primeira versão. Marque as três linhas que devem sair: as que não evitam erro nenhum e a que só vale para um pedido.",
            lang: "texto",
            code: "Quem lê é morador, e nunca encomendou móvel sob medida.\nSeja sempre profissional e atencioso.\nPreço de material sai do arquivo precos-por-chapa-2026-11.pdf.\nDesta vez, inclua o nicho do micro-ondas que a Célia pediu.\nNão prometa prazo antes da medição no local.\nEscreva propostas de alta qualidade.\nSe faltar altura, largura ou profundidade, pergunte antes de calcular.\nPronto quando cada valor aponta a linha da tabela de onde saiu.",
            lines: [2, 4, 6],
            hints: [
              "Para cada linha, imagine a proposta que sairia sem ela. O que daria errado?",
              "Duas valeriam em qualquer empresa do mundo. Uma perde o sentido assim que a cozinha da Célia ficar pronta.",
            ],
            explain:
              "A linha da Célia parece útil porque é concreta. Na semana seguinte ela faria aparecer um nicho de micro-ondas no guarda-roupa de outro cliente. O caminho inverso também vale: se você digitou a mesma frase em três conversas, ela pertence às instruções.",
          },
        },
      ],
    },
    {
      id: "poucos-arquivos-uma-versao",
      title: "Poucos arquivos, uma versão",
      covers: ["ia-claude-app-projetos-e-artefatos--base-de-conhecimento"],
      blocks: [
        {
          k: "texto",
          text: "Na base entram os documentos que respondem às perguntas de sempre: a tabela de materiais, o modelo de proposta, a garantia. Enquanto ela é pequena, o Claude recebe tudo. Em planos pagos, quando a base chega perto do limite da conversa, ele passa a buscar trechos e a ler só os que parecem combinar com a pergunta.",
        },
        {
          k: "texto",
          text: "Aí mora o defeito mais comum. Três versões da mesma tabela combinam igualmente bem com a pergunta, e as três sobem juntas. O documento que trazia a exceção, escrito com outras palavras, fica de fora. O Claude responde com o que recebeu, e nada na resposta avisa que faltou um arquivo.",
        },
        {
          k: "lista",
          items: [
            "Uma versão de cada documento. A antiga sai da base e fica numa pasta sua.",
            "Nome que diz o assunto e a data: `precos-por-chapa-2026-11.pdf` ganha de `tabela FINAL (2).pdf`.",
            "Na pergunta, cite o arquivo: `segundo o garantia-ferragem`. E peça o trecho de onde veio a resposta.",
            "Dúvida que não pode falhar: anexe o documento direto na conversa.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "arrume-a-base",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Arrume a base",
            prompt:
              "Este programa imita uma base que entrega só três trechos por pergunta. Ele conta palavras em comum; a busca de verdade é mais esperta, e sofre do mesmo mal. Rode, leia o que chegou ao Claude e corrija:\n- em `manter`, tire as versões antigas e o que vale para um cliente só, e deixe o resto;\n- em `nome_novo`, rebatize o arquivo 3 no padrão dos vizinhos: as palavras `garantia` e `ferragem`, depois ano e mês.",
            setup: `BASE = {
    1: ("garantia.pdf", "de 2024", "A garantia da ferragem é de 90 dias."),
    2: ("garantia nova.pdf", "de 2025", "A garantia da ferragem é de 180 dias."),
    3: ("garantia FINAL (2).pdf", "de novembro de 2026, vale hoje", "A garantia da ferragem é de 1 ano."),
    4: ("garantia-exclusoes-2026-11.pdf", "vale hoje", "A garantia não cobre infiltração nem móvel remontado por outra pessoa."),
    5: ("modelo-de-proposta-2026-06.docx", "vale hoje", "Medidas, material, ferragem, condições e assinatura."),
    6: ("precos-por-chapa-2026-11.pdf", "vale hoje", "Preço de cada chapa e a perda no corte."),
    7: ("proposta da Celia.docx", "só dela", "Cozinha da Célia: ferragem com garantia de 2 anos, combinado à parte."),
}
PERGUNTA = "qual é a garantia da ferragem"


def palavras(texto):
    limpo = "".join(c if c.isalnum() else " " for c in texto.lower())
    return {p for p in limpo.split() if len(p) > 3}


def busca(manter):
    pedido = palavras(PERGUNTA)
    ficam = [n for n in BASE if n in manter]
    ordem = sorted(ficam, key=lambda n: -len(pedido & palavras(BASE[n][2])))
    return ordem[:3]


def mostrar(manter, nome_novo):
    print("ARQUIVOS")
    for n, (nome, quando, _) in BASE.items():
        nome = nome_novo if n == 3 else nome
        print(" ", n, "fica " if n in manter else "sai  ", nome, f"({quando})")
    print("PERGUNTA:", PERGUNTA)
    print("TRECHOS QUE CHEGAM AO CLAUDE")
    for n in busca(manter):
        print(" ", n, BASE[n][2])
`,
            starter: `manter = [1, 2, 3, 4, 5, 6, 7]
nome_novo = "garantia FINAL (2).pdf"

mostrar(manter, nome_novo)
`,
            solution: `manter = [3, 4, 5, 6]
nome_novo = "garantia-ferragem-2026-11.pdf"

mostrar(manter, nome_novo)
`,
            tests: [
              {
                name: "saíram as versões antigas e o que é de um cliente só",
                hint: "Leia o que está entre parênteses em cada arquivo.",
                expr: "[n for n in (1, 2, 7) if n in manter]",
                expect: "[]",
              },
              {
                name: "o que vale hoje para todos continua na base",
                hint: "Limpar demais também quebra: o modelo de proposta e os preços ainda serão usados.",
                expr: "[n for n in (3, 4, 5, 6) if n not in manter]",
                expect: "[]",
              },
              {
                name: "a pergunta sobre garantia agora traz a exceção",
                hint: "O arquivo 4 só sobe quando as cópias da garantia deixam de ocupar os três lugares.",
                expr: "4 in busca(manter)",
                expect: "True",
              },
              {
                name: "o nome novo diz o assunto e a data, e perdeu o `FINAL`",
                hint: "Copie o padrão do arquivo 4: palavras, ano e mês, com hífen no meio.",
                expr: `[p for p in ("garantia", "ferragem", "2026-11") if p not in nome_novo.lower()] + [p for p in ("final", "(2)") if p in nome_novo.lower()]`,
                expect: "[]",
              },
            ],
            hints: [
              "Rode uma vez sem mexer. Chegam três prazos de garantia diferentes, e nenhuma palavra sobre infiltração.",
              "Saem três números de `manter`: dois são versões velhas do arquivo 3, e um é da Célia.",
              'O nome fica `"garantia-ferragem-2026-11.pdf"`.',
            ],
            explain:
              "Antes, o Claude recebia 90 dias, 180 dias e 1 ano, sem saber qual vale. Depois, recebe 1 ano e a lista do que a garantia não cobre. Nada mudou no modelo nem na pergunta. O arquivo da Célia saía por outro motivo: exceção de um cliente vira regra para todos quando mora na base.",
          },
        },
      ],
    },
    {
      id: "onde-mora-cada-regra",
      title: "Onde mora cada regra",
      covers: ["ia-claude-app-projetos-e-artefatos--tom-e-estilo"],
      blocks: [
        {
          k: "texto",
          text: "Tom, formato e regra podem morar em quatro lugares, e a pergunta que decide é: quando isto deve valer? Sempre, em tudo o que você faz: instruções da conta. Só num trabalho: instruções do Projeto. De vez em quando, em qualquer lugar, sempre do mesmo jeito: uma skill, que é um procedimento guardado que o Claude abre quando o pedido combina. Só hoje: a mensagem.",
        },
        {
          k: "texto",
          text: "Regra no lugar errado aparece como teimosia. `Responda em tópicos` nas instruções da conta estraga a carta para a sua avó. E a regra repetida em dois lugares cria outro defeito: você corrige num, esquece o outro, e o Claude recebe duas ordens que brigam. Escolha um lugar só. Se você achar um tutorial que manda abrir um menu de estilos, confira a data dele: em dezembro de 2026, a ajuda oficial falava em instruções e skills, e o seu menu pode não ter esse item.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-guardar",
            kind: "lacunas",
            level: "pratica",
            title: "Onde guardar",
            prompt:
              "O Rodrigo anotou quatro regras. Diga onde cada uma deve morar, com uma destas palavras: `conta`, `projeto`, `skill` ou `mensagem`. Cada uma aparece uma vez.",
            lang: "texto",
            template:
              "Escreva para mim em português simples, em qualquer assunto.\nGuardar em: {{1}}\n\nToda proposta usa a tabela de preços por chapa.\nGuardar em: {{2}}\n\nCarta de garantia: seis passos, sempre iguais. Sai duas vezes\npor mês, às vezes numa proposta, às vezes numa conversa avulsa.\nGuardar em: {{3}}\n\nEste cliente viaja amanhã: resuma a proposta em cinco linhas.\nGuardar em: {{4}}",
            blanks: [
              {
                accept: ["conta", "instruções da conta", "na conta", "instrucoes da conta"],
                ignoreCase: true,
              },
              {
                accept: ["projeto", "instruções do projeto", "no projeto", "instrucoes do projeto"],
                ignoreCase: true,
              },
              { accept: ["skill", "skills", "uma skill", "na skill"], ignoreCase: true },
              { accept: ["mensagem", "na mensagem", "a mensagem"], ignoreCase: true },
            ],
            hints: [
              "Para cada regra, pergunte: em quantos dos meus trabalhos isto vale, e com que frequência?",
              "A carta tem passos fixos e aparece em lugares diferentes. Nas instruções, ela pesaria todos os dias para servir em dois.",
            ],
            explain:
              "A carta de garantia é o caso que engana. Dentro das instruções do Projeto ela funcionaria nas propostas e faltaria na conversa avulsa. Como skill, fica fora do caminho até alguém pedir uma carta. A aula de skills mostra como escrever uma.",
          },
        },
      ],
    },
    {
      id: "o-que-sai-da-conversa",
      title: "O que sai da conversa",
      covers: [
        "ia-claude-app-projetos-e-artefatos--artefatos",
        "ia-claude-app-projetos-e-artefatos--iterar-em-artefato",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma resposta no chat some no histórico. Um artefato abre ao lado da conversa e vira coisa: um documento, uma apresentação, um painel, uma calculadora. Dá para editar, retomar na semana que vem e mandar para alguém. Peça um quando o resultado for ser usado. Para `qual a diferença entre compensado e aglomerado?`, a resposta no chat basta.",
        },
        {
          k: "texto",
          text: "O próprio Claude decide abrir um artefato quando o conteúdo é grande, para usar fora dali e se entende sozinho. Se ele não abriu, peça: `faça disso um documento`. Em dezembro de 2026 havia artefatos em todos os planos, e criar um pelo chat exigia a execução de código ligada nas configurações.",
        },
        {
          k: "texto",
          text: "O artefato pede outro jeito de corrigir. `Melhore a proposta` autoriza mexer em tudo, e o parágrafo que você já tinha aprovado volta diferente. Diga onde mexer e o que fica parado: `encurte só a seção Garantia; não altere prazo, medidas nem materiais`. Depois compare as duas versões. O texto novo é bem escrito, e por isso a mudança que ninguém pediu passa despercebida. Num documento, você também pode destacar o trecho e pedir a edição só dali.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-mudou-sem-pedir",
            kind: "achar-linha",
            level: "pratica",
            title: "O que mudou sem pedir",
            prompt:
              "O pedido foi: `Encurte só a garantia. O resto fica como está.` Compare as versões e marque as duas linhas da VERSÃO 2 que mudaram sem ninguém pedir. (Exemplo escrito para a aula.)",
            lang: "texto",
            code: "VERSÃO 1\nArmário de cozinha com 3 portas de 60 por 210 cm.\nMaterial: compensado naval de 18 mm.\nO prazo é combinado depois da medição no local.\nA garantia da ferragem é de 1 ano, contado da entrega,\ne não cobre infiltração.\nPagamento: metade no pedido, metade na entrega.\n\nVERSÃO 2\nArmário de cozinha com 3 portas de 60 por 210 cm.\nMaterial: compensado de 18 mm.\nPrazo de 30 dias depois da medição no local.\nFerragem: 1 ano desde a entrega, exceto infiltração.\nPagamento: metade no pedido, metade na entrega.",
            lines: [11, 12],
            hints: [
              "Leia as versões em paralelo, um item por vez: portas, material, prazo, garantia, pagamento.",
              "A garantia mudou porque foi pedido. Em outra linha sumiu uma palavra só, e ela decide o que o cliente vai receber.",
            ],
            explain:
              "Sem `naval`, o material é outro, menos resistente à umidade, numa cozinha. E `30 dias` é a promessa que o Rodrigo proibiu. As duas linhas soam melhor que as originais. Num documento longo, uma ferramenta de comparar textos acha isso em segundos.",
          },
        },
        {
          k: "texto",
          text: "Ferramenta interativa se testa com um caso de resposta conhecida. O Claude fez uma calculadora de chapa: você digita largura, altura e quantidade de portas, e ela devolve metros quadrados. Ela abre, tem botão, mostra um número. Nada disso prova que o número está certo. Faça uma conta à mão antes e compare.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "derrube-a-calculadora",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Derrube a calculadora",
            prompt:
              "Aqui estão quatro versões da calculadora, e só uma está certa. A conta é largura vezes altura vezes quantidade, em centímetros, dividido por 10.000. O caso de exemplo é redondo, e as quatro passam. Em `casos`, troque ou acrescente linhas com a resposta calculada por você, até sobrar uma. O decimal leva ponto, como em `1.5`. Escreva a letra dela em `certa`.",
            setup: `CALCULADORAS = {
    "A": lambda l, a, q: l * a / 10000,
    "B": lambda l, a, q: float(round(l * a * q / 10000)),
    "C": lambda l, a, q: l * a * q / 10000,
    "D": lambda l, a, q: l * min(a, 200) * q / 10000,
}


def passa(letra, casos):
    return all(abs(CALCULADORAS[letra](l, a, q) - m2) < 0.006 for l, a, q, m2 in casos)


def mostrar(casos):
    for l, a, q, m2 in casos:
        print(f"{q} porta(s) de {l} por {a} cm. Você espera {m2} m2.")
        for letra, conta in CALCULADORAS.items():
            valor = round(conta(l, a, q), 3)
            print("  ", letra, "responde", valor, "" if abs(valor - m2) < 0.006 else "  <- diferente")
    sobram = [letra for letra in CALCULADORAS if passa(letra, casos)]
    print("Passaram em todos os casos:", *sobram or ["nenhuma"])
`,
            starter: `# largura, altura, quantidade, metros quadrados que você espera
casos = [
    (100, 100, 1, 1.0),
]
certa = "A"

mostrar(casos)
`,
            solution: `# largura, altura, quantidade, metros quadrados que você espera
casos = [
    (100, 100, 1, 1.0),
    (60, 210, 3, 3.78),
]
certa = "C"

mostrar(casos)
`,
            tests: [
              {
                name: "a resposta que você espera está certa em todos os casos",
                hint: "Refaça a conta: 60 vezes 210 vezes 3, dividido por 10.000. O decimal leva ponto.",
                expr: "len(casos) > 0 and all(abs(l * a * q / 10000 - m2) < 0.006 for l, a, q, m2 in casos)",
                expect: "True",
              },
              {
                name: "seus casos derrubam as três calculadoras erradas",
                hint: "Use mais de uma porta, uma altura de porta de verdade e uma conta que não dê número inteiro.",
                expr: `[letra for letra in "ABD" if passa(letra, casos)]`,
                expect: "[]",
              },
              {
                name: "a letra é a da calculadora que sobrou",
                hint: "Leia a última linha da saída.",
                expr: "str(certa).strip().upper()",
                expect: "'C'",
              },
            ],
            hints: [
              "Pense no que o caso `100, 100, 1` não experimenta. Com uma porta só, dá para saber se a quantidade entra na conta?",
              "Use a porta da proposta: 60 por 210 centímetros, três unidades. Calcule antes de rodar.",
              "A linha nova fica `(60, 210, 3, 3.78),` com a vírgula no fim.",
            ],
            explain:
              "A versão A esquecia a quantidade, a B arredondava e a D ignorava o que passa de 2 metros de altura. Com o caso redondo, todas acertavam. Um bom teste usa números da vida real, e a resposta vem de você: se pedir ao Claude o resultado esperado, ele pode repetir o erro da calculadora.",
          },
        },
      ],
    },
    {
      id: "antes-do-link",
      title: "Antes do link",
      covers: ["ia-claude-app-projetos-e-artefatos--antes-de-compartilhar"],
      blocks: [
        {
          k: "texto",
          text: "Um artefato começa privado, só seu. Para compartilhar, você escolhe quem abre: pessoas convidadas, gente da sua organização ou qualquer um com o link, conforme o plano. Link anda sozinho. O cliente repassa para a cunhada, e a cunhada para o grupo do prédio. Escreva o artefato pensando na última pessoa dessa fila. O cuidado vale na outra direção também: se alguém mandar a você um artefato com campos para preencher, quem o criou pode ver o que você envia.",
        },
        {
          k: "texto",
          text: "Quatro checagens cabem num minuto. Quem vai abrir? Sobrou dado de alguém, inclusive no exemplo preenchido? Os números foram conferidos por uma pessoa? E quem lê precisa saber que foi feito com IA? Numa calculadora que decide um pagamento, precisa. Num cartão de aniversário, tanto faz.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "antes-de-mandar-o-link",
            kind: "quiz",
            level: "pratica",
            title: "O que precisa sair",
            prompt:
              "A calculadora vai para os clientes por link aberto. Marque tudo o que o Rodrigo precisa tirar antes de compartilhar.",
            options: [
              {
                text: "O exemplo preenchido com nome e telefone de uma cliente",
                correct: true,
                feedback:
                  "Sai. É dado pessoal dela, exposto a estranhos. Um exemplo inventado mostra a mesma coisa.",
              },
              {
                text: "A linha `Feita com IA e conferida pelo Rodrigo em 12/12`",
                correct: false,
                feedback:
                  "Fica. O cliente usa o número para decidir, e tem direito de saber como ele nasceu e quem responde por ele.",
              },
              {
                text: "A observação `margem de 35%, dá para baixar se reclamar`",
                correct: true,
                feedback:
                  "Sai. É informação interna, e está à vista de quem vai negociar com você.",
              },
              {
                text: "O aviso de que a medida final depende da visita ao local",
                correct: false,
                feedback: "Fica. Ele evita que a estimativa seja lida como preço fechado.",
              },
            ],
            hints: [
              "Imagine o link aberto por alguém que não é cliente e não gosta do Rodrigo.",
              "Duas informações protegem quem lê. As outras duas prejudicam alguém.",
            ],
            explain:
              "O que ficou visível para você durante a conversa continua lá para os outros: exemplo de teste, comentário, nota interna. Abra o link como um estranho abriria, numa janela sem a sua conta, e leia tudo antes de enviar.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "as-instrucoes-do-projeto",
    kind: "texto",
    level: "desafio",
    title: "As instruções do Projeto",
    prompt:
      "Termine as instruções do Projeto `Orçamentos`, de uma oficina de bicicletas. A linha `Leitor:` já está pronta. O que se sabe:\n- o preço das peças está no arquivo `pecas-2026-12.pdf`;\n- já prometeram a data de entrega antes de abrir a bicicleta para a revisão;\n- um orçamento saiu errado porque ninguém perguntou o tamanho do aro;\n- a bicicleta do Davi precisa sair até sexta.\nEscreva `Sempre:`, `Nunca:`, `Pergunte antes:` e `Pronto quando:`. Em `Nunca:`, use as palavras `data` e `revisão`. Em `Pronto quando:`, diga como conferir cada `preço` com o arquivo. Deixe de fora o que não é regra, e pare em 900 caracteres.",
    starter: `Leitor: o ciclista, que nunca viu uma peça pelo nome técnico.
Sempre: seja profissional.
Nunca:
Pergunte antes:
Pronto quando:`,
    rules: [
      {
        name: "`Sempre:` aponta o arquivo de preços pelo nome",
        must: [parte("sempre", "pe[çc]as-2026-12")],
        fix: "Diga de onde sai o preço e escreva o nome do arquivo, `pecas-2026-12.pdf`.",
      },
      {
        name: "`Nunca:` proíbe a data antes da revisão",
        must: [parte("nunca", "\\b(datas?|prazos?)\\b"), parte("nunca", "revis(ão|ao|ar|ada|ado)")],
        fix: "Ligue as duas coisas: qual `data` não pode ser dita, e que ela espera a `revisão`.",
      },
      {
        name: "`Pergunte antes:` cobre a informação que faltou",
        must: [parte("pergunte antes", "\\b(aros?|rodas?)\\b")],
        fix: "O orçamento saiu errado por causa do `aro`. Diga que ele pergunta quando o pedido não informar.",
      },
      {
        name: "`Pronto quando:` descreve uma conferência de preço",
        must: [
          parte("pronto quando", "pre[çc]os?\\b"),
          parte(
            "pronto quando",
            "(pe[çc]as-2026-12|arquivo|documento|tabela|lista|p[áa]gina|linha|c[óo]digo|pdf|origem|fonte|conf[ei]r)",
          ),
        ],
        fix: "Diga o que você olharia para aprovar: cada `preço` e o lugar dele no arquivo.",
      },
      {
        name: "só regra: nem recado de um dia, nem frase que serve para qualquer empresa",
        mustNot: [
          "\\bdavi\\b",
          "\\bseja (sempre |muito |bem )?(profissional|clar[oa]|cordial|objetiv[oa]|educad[oa]|atencios[oa]|criativ[oa])\\b",
        ],
        maxChars: 900,
        fix: "A bicicleta do Davi vai na mensagem daquele dia. Tire também `seja profissional` e parentes, e fique em até 900 caracteres.",
      },
    ],
    model: `Leitor: o ciclista, que nunca viu uma peça pelo nome técnico. Explique cada peça na primeira vez que ela aparecer.
Sempre: tire o preço das peças do arquivo pecas-2026-12.pdf, e não da memória.
Nunca: prometa data de entrega antes da revisão com a bicicleta aberta. Escreva "a combinar depois da revisão".
Pergunte antes: qual é o tamanho do aro, se o pedido não disser.
Pronto quando: cada preço do orçamento vem com o código da peça no arquivo, para eu conferir.`,
    hints: [
      "Cada linha responde a um item da lista. Um item da lista não deve aparecer em linha nenhuma: qual?",
      "`Pronto quando:` precisa ser algo que você consiga olhar e dizer sim ou não. `Pronto quando estiver bom` não ajuda ninguém.",
      "Um começo possível: `Nunca: prometa data de entrega antes da revisão com a bicicleta aberta.`",
    ],
    explain:
      "O corretor confere se cada queixa virou regra e se o recado do Davi ficou de fora. O que ele não consegue ver é se funciona. Para isso, crie o Projeto e faça três pedidos: um comum, um sem o tamanho do aro e um que implore pela data. O segundo precisa terminar em pergunta. E, daqui a um mês, apague a linha que nunca fez diferença.",
  },
  recap: [
    "Um assunto por conversa. Editar serve para o pedido que acabou de sair, antes de haver trabalho embaixo dele.",
    "O Claude lê as instruções e a base do Projeto. Nome e descrição, não. Com as conversas vizinhas, não conte.",
    "Cada linha das instruções evita um erro que já aconteceu. O que é de um pedido só vai na mensagem.",
    "Na base, uma versão de cada documento, com assunto e data no nome.",
    "Num artefato, diga onde mexer e o que fica parado, compare as versões e teste com uma conta feita por você.",
    "Antes do link, leia tudo como um estranho leria.",
  ],
};
