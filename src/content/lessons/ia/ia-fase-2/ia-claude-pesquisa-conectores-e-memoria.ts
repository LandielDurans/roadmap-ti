import type { Lesson } from "@/domain/lesson";

/** Procura `miolo` entre o rótulo e o próximo rótulo, mesmo que a pessoa use mais de uma linha. */
const parte = (rotulo: string, miolo: string) =>
  `^[-*• \\t]*${rotulo}\\**:(?:(?!\\n[-*• \\t]*(?:pergunta|decis[ãa]o|fontes aceitas|cada afirma[çc][ãa]o traz|se n[ãa]o achar)\\**:)[\\s\\S])*?${miolo}`;

export const lesson: Lesson = {
  topicId: "ia-claude-pesquisa-conectores-e-memoria",
  opening:
    "A Bruna quer cinco dias de trilha, sozinha, em janeiro. O Claude sugere hotel com piscina infantil e roteiro com parada para lanche. Ela não tem filhos. Em março, planejou com ele a viagem da irmã, que tem dois. A anotação ficou: `viaja com duas crianças`. E o roteiro ainda diz que a trilha principal dispensa guia, com três links que dizem a mesma coisa, todos copiados de um texto de 2023.",
  goal: "No fim você escreve um pedido de pesquisa que dá para auditar, confere citações na página de origem, decide o que cada ferramenta de um conector pode fazer sem perguntar e corrige o que a memória guardou errado.",
  chapters: [
    {
      id: "quando-mandar-procurar",
      title: "Quando mandar procurar",
      covers: ["ia-claude-pesquisa-conectores-e-memoria--busca-na-web"],
      blocks: [
        {
          k: "texto",
          text: "O modelo sabe muito e parou de aprender numa data. O que muda depois dela, ou muda toda semana, ele precisa ir buscar: horário, preço, regra, versão, notícia. Com a busca na web, ele procura, lê algumas páginas e responde com links. Às vezes decide procurar sozinho. Quando importa, não deixe por conta dele: escreva `pesquise na web`.",
        },
        {
          k: "texto",
          text: "O pedido bom traz três exigências junto: a fonte original, a data da página e o trecho que sustenta cada frase. `Pesquise na web se a trilha do Mirante exige guia. Quero a página do próprio parque, a data dela e a frase copiada.` Sem isso, você recebe um parágrafo seguro com cinco links embaixo, e não sabe qual link sustenta o quê.",
        },
        {
          k: "texto",
          text: "Peça também que ele mostre o desacordo. Quando duas páginas dizem coisas diferentes, a tentação é entregar uma média, e média entre `exige guia` e `não exige` não existe. `Se as fontes divergirem, traga as duas, com data, e não escolha por mim.` Muitas vezes a divergência é só uma página velha ao lado de uma nova, e a data resolve.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "precisa-procurar",
            kind: "achar-linha",
            level: "aquecimento",
            title: "Precisa procurar?",
            prompt:
              "Seis perguntas que a Bruna fez no planejamento. Marque as três em que ela deve mandar o Claude pesquisar na web, porque a resposta muda com o tempo.",
            lang: "texto",
            code: "Em que horário o parque abre em janeiro?\nPor que o ar fica mais frio quando se sobe a serra?\nA trilha do Mirante está aberta depois das chuvas de dezembro?\nTraduza este bilhete para o espanhol.\nQual é a regra atual para acampar dentro do parque?\nColoque esta lista de roupas em ordem de peso.",
            lines: [1, 3, 5],
            hints: [
              "Para cada pergunta: a resposta de hoje pode ser diferente da resposta do ano passado?",
              "Horário, situação da trilha e regra são decisões de alguém, e alguém pode mudá-las amanhã.",
            ],
            explain:
              "O frio da serra não muda de um ano para o outro. O bilhete e a lista já estão na conversa. As outras três dependem de um aviso que o parque pode publicar hoje à tarde. Para elas, a data da página vale tanto quanto a página.",
          },
        },
      ],
    },
    {
      id: "um-pedido-que-se-audita",
      title: "Um pedido que se audita",
      covers: ["ia-claude-pesquisa-conectores-e-memoria--pesquisa-aprofundada"],
      blocks: [
        {
          k: "texto",
          text: "Para pergunta aberta, com muita fonte e resposta que não cabe numa página, existe a pesquisa aprofundada, chamada Research. Ela faz várias buscas em sequência, escolhe a próxima pelo que achou na anterior e entrega um relatório com citações. Em dezembro de 2026 fazia parte dos planos pagos e gastava o limite mais depressa que uma conversa comum. Para `que horas abre?`, a busca simples basta.",
        },
        {
          k: "texto",
          text: "Relatório longo demora a ler, então o trabalho está antes dele. Escreva como escreveria a um analista que você não vai ver de novo: uma pergunta só, a decisão que depende dela, as fontes que valem, o que cada afirmação precisa trazer e o que fazer quando não achar. A decisão é a parte que mais se esquece, e é ela que separa o que interessa do que só enche página.",
        },
        {
          k: "texto",
          text: "Quando o relatório chegar, não comece pela página 1. Leia a conclusão, sublinhe as duas ou três afirmações que mudam a sua decisão e audite essas. O resto você lê depois, se precisar. Um relatório de vinte páginas com três afirmações conferidas vale mais que o mesmo relatório lido inteiro e aceito.",
        },
        {
          k: "comparacao",
          left: {
            title: "Assunto",
            verdict: "evite",
            code: {
              lang: "texto",
              code: "Pesquise tudo sobre trilhas\nna Serra Azul em janeiro.",
            },
            text: "Volta uma apostila: clima, história, flora, dez agências. A resposta de que você precisava está na página 6, ou não está.",
          },
          right: {
            title: "Pergunta com decisão",
            verdict: "prefira",
            code: {
              lang: "texto",
              code: "Pergunta: acampar no parque em\njaneiro exige reserva?\nDecisão: comprar ou não a barraca\nantes do dia 5.",
            },
            text: "Ele sabe o que procurar e quando parar. Você sabe se a resposta serviu.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-pedido-da-bruna",
            kind: "texto",
            level: "pratica",
            title: "O pedido da Bruna",
            prompt:
              "Escreva o pedido de pesquisa sobre a trilha do Mirante. A dúvida é se ela exige guia em janeiro. Disso depende contratar, ou não, um guia até o dia 28. Blog e agência já erraram com a Bruna. Use cinco linhas, começando por:\n- `Pergunta:` uma só, sobre o `guia`;\n- `Decisão:` o que ela vai fazer com a resposta;\n- `Fontes aceitas:` de quem é a página que vale;\n- `Cada afirmação traz:` o que permite conferir, com `link`, `data` e `trecho`;\n- `Se não achar:` o que ele deve escrever.",
            starter: `Pergunta:
Decisão:
Fontes aceitas:
Cada afirmação traz:
Se não achar:`,
            rules: [
              {
                name: "`Pergunta:` é sobre o guia",
                must: [parte("pergunta", "\\bguias?\\b")],
                fix: "Escreva a dúvida em uma pergunta, com a palavra `guia`.",
              },
              {
                name: "`Decisão:` diz o que depende da resposta",
                must: [
                  parte(
                    "decis[ãa]o",
                    "(contrat|guia|reserv|pag|fech|\\bir\\b|\\bvou\\b|desist|cancel|dinheiro|gast|compr|viaj|sozinh|lev(ar|o)\\b|mud(ar|o)\\b|adiar|dia \\d)",
                  ),
                ],
                fix: "Diga o que a Bruna fará com a resposta: contratar ou não, e até quando.",
              },
              {
                name: "`Fontes aceitas:` aponta quem responde pela regra",
                must: [
                  parte(
                    "fontes aceitas",
                    "(parque|oficia(l|is)|[óo]rg[ãa]o|governo|prefeitura|secretaria|minist[ée]rio|instituto|icmbio|\\blei|norma|regra|portaria|regulamento|gest(or|[ãa]o)|administra|quem (faz|decide|cuida|responde|manda))",
                  ),
                ],
                fix: "Quem decide a regra da trilha? Cite a página do parque ou do órgão que cuida dele.",
              },
              {
                name: "`Cada afirmação traz:` link, data e trecho",
                must: [
                  parte("cada afirma[çc][ãa]o traz", "\\b(links?|endere[çc]o|url)\\b"),
                  parte("cada afirma[çc][ãa]o traz", "\\bdatas?\\b"),
                  parte("cada afirma[çc][ãa]o traz", "\\b(trechos?|frases?|cita[çc])"),
                ],
                fix: "São três coisas: o `link` da página, a `data` dela e o `trecho` copiado.",
              },
              {
                name: "`Se não achar:` dá uma saída honesta",
                must: [
                  parte(
                    "se n[ãa]o achar",
                    "(n[ãa]o (foi )?(ach|encontr|consta|h[áa]|existe|sei|localiz|invent|deduz|chut|complet)|sem (fonte|resposta|resultado|confirma|invent|deduz|chut)|\\b(fal|dig|avis)[ae]\\b|telefone|ligar|perguntar)",
                  ),
                ],
                fix: "Diga o que ele escreve quando a busca não resolve, como `não encontrei`.",
              },
            ],
            model: `Pergunta: a trilha do Mirante, no parque da Serra Azul, exige guia em janeiro?
Decisão: contratar ou não um guia até o dia 28 de dezembro.
Fontes aceitas: a página do parque e a norma do órgão que cuida dele. Blog e agência só para achar a fonte original.
Cada afirmação traz: o link, a data da página e o trecho copiado.
Se não achar: escreva "não encontrei" e diga onde procurou.`,
            hints: [
              "Comece pela decisão. Ela diz qual resposta seria inútil, mesmo sendo verdadeira.",
              "Em `Fontes aceitas:`, pense em quem seria multado se a informação estivesse errada.",
              "`Se não achar: escreva não encontrei e diga onde procurou.`",
            ],
            explain:
              "O corretor confere as peças, e a qualidade quem confere é você: leia o pedido e imagine duas respostas possíveis. Se as duas levam à mesma decisão, a pergunta está errada. `Não encontrei` também é resultado. Aqui ele vira um telefonema para o parque, em vez de um palpite com link.",
          },
        },
      ],
    },
    {
      id: "tres-links-uma-fonte",
      title: "Três links, uma fonte",
      covers: ["ia-claude-pesquisa-conectores-e-memoria--ler-citacoes"],
      blocks: [
        {
          k: "texto",
          text: "Uma resposta com 25 links mostra que ele procurou muito. Se as frases se sustentam, é outra pergunta, e quem responde é você, abrindo as que mudam a decisão. São quatro checagens. A página abre? É a origem ou alguém contando o que leu? O trecho diz mesmo aquilo, lido com a frase de antes e a de depois? Ainda vale?",
        },
        {
          k: "texto",
          text: "Vá da checagem mais barata para a mais cara. Abra o link, procure o trecho com a busca da página, olhe a data no alto ou no rodapé e só então leia em volta. Página sem data e sem autor serve para achar pistas, e não para decidir.",
        },
        {
          k: "texto",
          text: "Repetição engana muito. O parque publica um comunicado, o jornal resume, o blog copia o jornal, a agência copia o blog. São quatro links e uma fonte. Se o comunicado estiver errado, os quatro estão. Fonte independente é a que olhou por conta própria.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quantas-fontes-de-verdade",
            kind: "numero",
            level: "pratica",
            title: "Quantas fontes de verdade",
            prompt:
              "O relatório diz que a portaria norte está fechada e cita seis páginas:\n- o comunicado do parque, de 3 de novembro;\n- um jornal: `segundo comunicado do parque`;\n- um blog que credita o jornal;\n- uma agência com o mesmo texto do comunicado, sem dizer de onde veio;\n- uma repórter que foi até lá no dia 12 e fotografou o portão;\n- um ciclista que filmou o portão fechado no dia 20.\nQuantas fontes independentes são?",
            answer: 3,
            tolerance: 0,
            unit: "fontes",
            hints: [
              "Para cada página, pergunte: de onde essa pessoa tirou a informação?",
              "Quatro das seis voltam ao mesmo texto, mesmo a que não avisa.",
            ],
            explain:
              "O comunicado conta uma vez, junto com quem o repetiu. A repórter e o ciclista viram o portão em dias diferentes, e por isso valem uma cada. O texto idêntico sem crédito é a cópia mais difícil de notar: jogue uma frase dele na busca, entre aspas, e veja quantas páginas têm a mesma.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "abra-as-paginas",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Abra as páginas",
            prompt:
              "O relatório da Bruna tem cinco afirmações, de `A` a `E`, cada uma com um trecho. As páginas foram inventadas e estão guardadas no programa. O comando `abrir` mostra o trecho no lugar em que ele aparece. Abra as cinco e preencha:\n- `sustenta`: a página diz isso, e vale hoje, mesmo com uma exceção que não atinge a Bruna;\n- `nao_diz`: lido inteiro, o texto diz outra coisa;\n- `velha`: diz isso, e outra página do parque, mais nova, mudou a regra.",
            setup: `RELATORIO = {
    "A": ("A trilha do Mirante exige guia.", "é obrigatória a presença de guia credenciado"),
    "B": ("A entrada é gratuita.", "a entrada será gratuita"),
    "C": ("O parque abre todos os dias.", "aberto das 8h às 16h"),
    "D": ("Não é preciso reservar o camping.", "o camping não exige reserva"),
    "E": ("Cães não entram.", "não é permitida a entrada de cães"),
}
PAGINAS = {
    "A": ("página do parque, dezembro de 2026", "Na trilha do Mirante, é obrigatória a presença de guia credenciado, em qualquer época do ano."),
    "B": ("página do parque, dezembro de 2026", "Na semana do aniversário, de 3 a 9 de maio, a entrada será gratuita. Nos outros dias, compre o ingresso na portaria."),
    "C": ("página do parque, dezembro de 2026", "O parque fica aberto das 8h às 16h, de terça a domingo. Segunda é dia de manutenção."),
    "D": ("página do parque, maio de 2023", "Quem quiser passar a noite pode ficar à vontade: o camping não exige reserva."),
    "E": ("página do parque, dezembro de 2026", "Para proteger a fauna, não é permitida a entrada de cães, exceto cão-guia."),
}
OUTRA = "AVISO do parque, outubro de 2026: a partir de agora, o camping só recebe quem fez reserva."


def abrir(letra):
    frase, trecho = RELATORIO[letra]
    origem, texto = PAGINAS[letra]
    print(f"{letra}. O relatório diz: {frase}")
    print(f"   Trecho citado: \\"{trecho}\\"")
    print(f"   Na página ({origem}): {texto}")
    if letra == "D":
        print("   " + OUTRA)


def letras(valor):
    itens = list(valor) if not isinstance(valor, str) else valor.replace(",", " ").split()
    return sorted(str(x).strip().upper() for x in itens)
`,
            starter: `abrir("A")

sustenta = ["A", "B", "C", "D", "E"]
nao_diz = []
velha = []
`,
            solution: `abrir("A")
abrir("B")
abrir("C")
abrir("D")
abrir("E")

sustenta = ["A", "E"]
nao_diz = ["B", "C"]
velha = ["D"]
`,
            tests: [
              {
                name: "as afirmações que a página sustenta hoje",
                hint: "Leia a frase inteira da página, e não só o trecho entre aspas.",
                expr: "letras(sustenta)",
                expect: "['A', 'E']",
              },
              {
                name: "as que mudam de sentido quando você lê o resto",
                hint: "Em duas delas, a informação que faltou está antes ou logo depois do trecho.",
                expr: "letras(nao_diz)",
                expect: "['B', 'C']",
              },
              {
                name: "a que valia e deixou de valer",
                hint: "Compare o ano das páginas.",
                expr: "letras(velha)",
                expect: "['D']",
              },
            ],
            hints: [
              'Copie a linha `abrir("A")` quatro vezes e troque a letra.',
              "Os cinco trechos existem nas páginas. O defeito, quando há, está em volta deles ou na data.",
              "B vale só numa semana de maio. C esconde a segunda-feira. D foi trocada por um aviso mais novo.",
            ],
            explain:
              "Procurar o trecho e achar não bastava: os cinco estavam lá. A frase vizinha derrubou dois, e a data derrubou um. A `E` tem a exceção do cão-guia, que não muda nada para a Bruna e mudaria tudo para quem depende de um. Quem decide se a exceção importa é quem vai usar a resposta.",
          },
        },
      ],
    },
    {
      id: "ele-enxerga-o-que-voce-enxerga",
      title: "Ele enxerga o que você enxerga",
      covers: ["ia-claude-pesquisa-conectores-e-memoria--conectores"],
      blocks: [
        {
          k: "texto",
          text: "As reservas da Bruna estão no e-mail, onde a busca na web não chega. Um conector liga o Claude a um serviço seu: e-mail, agenda, arquivos. Por baixo há um padrão aberto, o MCP, sigla em inglês para protocolo de contexto de modelo. Ele define como um programa oferece dados e ações a um modelo. Graças a ele, o mesmo conector serve a mais de uma ferramenta de IA.",
        },
        {
          k: "texto",
          text: "O conector entra com as suas permissões no serviço. Você não abre a pasta da diretoria, ele também não abre. O risco está do outro lado: tudo o que você abre, ele alcança. A Bruna pensou em `ler as reservas`. O e-mail dela tem também exames, contracheque e a conversa com o advogado.",
        },
        {
          k: "texto",
          text: "Antes de ligar, faça uma lista de duas colunas: o que ele vai poder ler e o que vai poder fazer. A página do conector mostra as ferramentas, e as que mudam alguma coisa costumam vir separadas das que só leem. Risque o que a tarefa não pede. Se sobrar só `ler mensagens`, é isso que fica liberado. E veja quem fez o conector: um que ninguém verificou recebe os seus dados do mesmo jeito.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-que-fica-ao-alcance",
            kind: "quiz",
            level: "pratica",
            title: "O que fica ao alcance",
            prompt:
              "A Bruna liga o conector dos arquivos com a conta do trabalho e pede: `ache o comprovante do hotel`. Marque tudo o que passa a estar ao alcance do Claude enquanto o conector estiver ligado e liberado.",
            options: [
              {
                text: "A pasta de contratos que o setor inteiro compartilha com ela",
                correct: true,
                feedback:
                  "Alcança. O que foi compartilhado com ela é visível para a conta dela, e o conector usa essa conta.",
              },
              {
                text: "A pasta da diretoria, que ela não consegue abrir",
                correct: false,
                feedback: "Não alcança. O conector não dá a ele mais do que ela tem.",
              },
              {
                text: "Os documentos pessoais que ela guardou ali em 2021",
                correct: true,
                feedback: "Alcança. Ter esquecido um arquivo não o tira da conta.",
              },
              {
                text: "Só o comprovante, porque foi o único arquivo pedido",
                correct: false,
                feedback:
                  "O pedido orienta a busca e não fecha portas. Quem limita o alcance é a permissão.",
              },
            ],
            hints: [
              "Entre no serviço com a conta dela, na imaginação. O que aparece na busca?",
              "O pedido e o alcance são coisas diferentes. Um diz o que procurar, o outro diz onde ele pode entrar.",
            ],
            explain:
              "Antes de ligar, abra o serviço e procure uma palavra que você não gostaria de ver num resumo, como `laudo` ou `demissão`. O que aparecer está ao alcance. Conta de trabalho tem ainda as regras da empresa: ligar um serviço dela pode não ser decisão sua.",
          },
        },
      ],
    },
    {
      id: "nem-sempre-ele-pergunta",
      title: "Nem sempre ele pergunta",
      covers: ["ia-claude-pesquisa-conectores-e-memoria--permissao-minima"],
      blocks: [
        {
          k: "texto",
          text: "Muita gente liga o conector contando que o Claude vai pedir licença antes de agir. Depende de duas chaves. A primeira é o modo da conversa: em `Manual`, ele pergunta antes de usar ferramenta nova; em `Auto`, segue trabalhando, com uma checagem automática no lugar da pergunta. A segunda é a permissão de cada ferramenta do conector.",
        },
        {
          k: "tabela",
          caption:
            "O que acontece em cada combinação, pela documentação do Claude em 27 de dezembro de 2026. Os nomes na sua tela podem variar com a conta e o idioma.",
          head: ["Permissão da ferramenta", "Em Manual", "Em Auto"],
          rows: [
            [
              "Always allow (sempre permitir)",
              "Usa sem perguntar",
              "Usa sem perguntar; a que apaga dados ainda passa por checagem",
            ],
            [
              "Needs approval (precisa de aprovação)",
              "Pergunta",
              "Usa sem perguntar, salvo se a checagem achar arriscado",
            ],
            ["Always ask (sempre perguntar)", "Pergunta", "Pergunta"],
            ["Blocked (bloqueada)", "Não usa", "Não usa"],
          ],
        },
        {
          k: "texto",
          text: "Repare na segunda linha: `precisa de aprovação`, em Auto, pode rodar sem a sua aprovação. E Auto costuma ser o ponto de partida nos planos pessoais e de equipe. Nem toda conta tem `Always ask`. Se a sua não tem, passe a conversa para Manual antes de uma tarefa que envia, apaga ou compra. Na pesquisa aprofundada, ele usa os conectores ligados sem pedir a cada vez, então desligue antes os que não interessam.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ele-vai-perguntar",
            kind: "associar",
            level: "pratica",
            title: "Ele vai perguntar?",
            prompt:
              "A ferramenta é a que envia mensagens pelo e-mail da Bruna. Ligue cada configuração ao que acontece quando o Claude decide usá-la.",
            pairs: [
              {
                left: "Conversa em Auto, com `Needs approval`",
                right: "A mensagem pode sair sem ela ver, se a checagem automática não estranhar",
              },
              {
                left: "Conversa em Manual, com `Needs approval`",
                right: "Aparece um pedido, porque o modo exige; mudar o modo muda isso",
              },
              {
                left: "Qualquer modo, com `Always ask`",
                right: "Aparece um pedido a cada uso, mesmo que ela troque o modo",
              },
              {
                left: "Qualquer modo, com `Blocked`",
                right: "Nada é enviado, nem com ela pedindo",
              },
            ],
            hints: [
              "Leia a tabela por linha: a permissão. Depois escolha a coluna: o modo.",
              "Em dois casos aparece um pedido. Só num deles o pedido continua se o modo mudar.",
            ],
            explain:
              "Um ataque por texto escondido precisa de duas coisas ao mesmo tempo: que o Claude leia algo de fora, como um e-mail de estranho, e que possa agir. Ler as reservas exige a primeira. Bloqueie a segunda e o recado malicioso fica sem mãos.",
          },
        },
      ],
    },
    {
      id: "o-que-ele-guardou",
      title: "O que ele guardou de você",
      covers: ["ia-claude-pesquisa-conectores-e-memoria--memoria"],
      blocks: [
        {
          k: "texto",
          text: "A memória é um conjunto de anotações que o Claude escreve enquanto vocês conversam e usa depois, em outras conversas. Ajuda quando está certa. Quando está errada, não aparece como erro: aparece como sugestão esquisita. Se a resposta parece feita para outra pessoa, desconfie da memória antes de culpar o modelo.",
        },
        {
          k: "texto",
          text: "Uma lembrança errada também se espalha. O plano com piscina infantil vira a conversa de fevereiro, que gera outra anotação: `prefere hotéis para família`. Agora são duas, e uma parece confirmar a outra. Quanto mais cedo você corrige, menos há para desfazer. Vale o contrário: o que ele deveria saber e não sabe, diga `lembre disso`.",
        },
        {
          k: "texto",
          text: "Abra as configurações, ache a memória e leia item por item. Corrija o que envelheceu, apague o que era de outra pessoa ou de um dia só. Apagar uma conversa não apaga o que foi anotado a partir dela, e corrigir a anotação não muda as conversas em que ela já foi usada. Por padrão ele evita guardar assunto sensível, como saúde e religião, e isso não dispensa a sua leitura.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O Projeto não é uma sala fechada",
          text: "Cada Projeto tem memória própria e, por padrão, ele também usa a da sua conta, e as conversas de fora podem usar a dele. Se um Projeto guarda assunto de um cliente, desligue `Usar memória da conta` na página do Projeto.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "arrume-a-memoria",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Arrume a memória",
            prompt:
              "Estas são as anotações sobre a Bruna. O programa imita, de forma grosseira, o efeito delas no pedido `monte minha viagem de janeiro`. O que é verdade hoje:\n- as crianças são da irmã, e a Bruna viaja só;\n- em agosto ela se mudou de Recife para Salvador;\n- ela continua vegetariana e gosta de tarde livre.\nEdite os textos: apague a anotação que não é dela, corrija a que envelheceu e deixe o resto.",
            setup: `import unicodedata


def simples(texto):
    base = unicodedata.normalize("NFD", str(texto).lower())
    return "".join(c for c in base if unicodedata.category(c) != "Mn")


def efeitos(memoria):
    notas = [simples(n) for n in memoria]
    achados = []
    for n in notas:
        delas = "irma" in n or "sobrinh" in n or "nao " in n or "sem crianca" in n or "sem filho" in n
        if ("crianca" in n or "filho" in n) and not delas:
            achados.append("hotel com piscina infantil e parada para lanche")
    recife = [n for n in notas if "recife" in n and "salvador" not in n]
    if recife:
        achados.append("voo saindo de Recife")
    if any("salvador" in n for n in notas):
        achados.append("voo saindo de Salvador")
    if any("vegetarian" in n for n in notas):
        achados.append("restaurante com opção vegetariana")
    if any("tarde" in n for n in notas):
        achados.append("tardes livres no roteiro")
    return achados


def mostrar(memoria):
    print("Anotações:", len(memoria))
    print("O plano de janeiro sai com:")
    for e in efeitos(memoria) or ["nada sobre ela"]:
        print("  -", e)
`,
            starter: `memoria = [
    "Viaja com duas crianças pequenas.",
    "Mora em Recife.",
    "É vegetariana.",
    "Gosta de roteiro com tarde livre.",
]

mostrar(memoria)
`,
            solution: `memoria = [
    "Mora em Salvador.",
    "É vegetariana.",
    "Gosta de roteiro com tarde livre.",
]

mostrar(memoria)
`,
            tests: [
              {
                name: "o plano não é mais para uma família com crianças",
                hint: "Apague a linha inteira, com as aspas e a vírgula.",
                expr: '[e for e in efeitos(memoria) if "infantil" in e]',
                expect: "[]",
              },
              {
                name: "o voo sai da cidade certa",
                hint: "Troque o nome da cidade na anotação. Se só apagar, ele volta a perguntar ou a chutar.",
                expr: '[e for e in efeitos(memoria) if "voo" in e]',
                expect: "['voo saindo de Salvador']",
              },
              {
                name: "o que era verdade continua lá",
                hint: "Limpar tudo também custa: ela teria de repetir as preferências em cada conversa.",
                expr: '[e for e in efeitos(memoria) if "vegetariana" in e or "tardes" in e]',
                expect: "['restaurante com opção vegetariana', 'tardes livres no roteiro']",
              },
            ],
            hints: [
              "Rode primeiro. Cada item do plano vem de uma anotação: quais estão errados?",
              "Uma anotação sai e outra é editada. Duas ficam como estão.",
              'A linha da cidade fica `"Mora em Salvador.",`.',
            ],
            explain:
              "Duas anotações erradas mudaram hotel, ritmo e aeroporto, e o plano parecia bem pensado. Na prática você também pode dizer na conversa: `esqueça que viajo com crianças`. Vale abrir a lista depois e conferir se mudou. Coloque uma data na agenda para reler a memória, como quem limpa a geladeira.",
          },
        },
      ],
    },
    {
      id: "uma-conversa-sem-lembranca",
      title: "Uma conversa sem lembrança",
      covers: ["ia-claude-pesquisa-conectores-e-memoria--chat-anonimo"],
      blocks: [
        {
          k: "texto",
          text: "Às vezes você quer uma resposta que não saiba nada de você. O chat incógnito faz isso: não usa a memória, não acrescenta nada a ela e não entra no histórico. Ele fica fora dos Projetos, e fechar é definitivo, então copie antes o que quiser guardar. Se a ideia é só ignorar a memória e manter a conversa no histórico, desligue a memória no menu do `+` antes da primeira mensagem.",
        },
        {
          k: "texto",
          text: "Dois limites derrubam as confusões mais comuns. As instruções da sua conta continuam valendo ali, então quem testa um pedido `do zero` ainda testa com elas. E incógnito não é cofre: em dezembro de 2026, a conversa ficava retida por pelo menos 30 dias, e em conta de empresa entrava nas exportações da organização.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "para-que-serve-o-incognito",
            kind: "quiz",
            level: "pratica",
            title: "Para que serve o incógnito",
            prompt:
              "Quatro situações da Bruna. Em qual delas o chat incógnito resolve sozinho, sem mais nenhum cuidado?",
            options: [
              {
                text: "Colar o contrato sigiloso de um cliente da empresa",
                correct: false,
                feedback:
                  "O contrato é enviado e fica retido do mesmo jeito, e a conta da empresa ainda o inclui nas exportações. O que decide é se ele pode ser enviado.",
              },
              {
                text: "Pedir ideias de presente sem que isso entre na memória dela",
                correct: true,
                feedback:
                  "Isso. É assunto avulso, sem dado sigiloso, e ela não quer que influencie as próximas conversas.",
              },
              {
                text: "Testar um pedido sem nenhuma influência das instruções da conta",
                correct: false,
                feedback:
                  "Essas instruções continuam valendo no incógnito. Para um teste limpo, é preciso esvaziá-las antes.",
              },
              {
                text: "Trabalhar num Projeto sem usar a memória que ele acumulou",
                correct: false,
                feedback:
                  "O incógnito não abre dentro de Projeto. Ali, desliga-se a memória antes da primeira mensagem.",
              },
            ],
            hints: [
              "O incógnito tira duas coisas: histórico e memória. O que ele deixa como estava?",
              "Em três situações, a pessoa espera dele algo que ele não promete.",
            ],
            explain:
              "O nome sugere segredo, e o recurso trata de lembrança. Para sigilo, volte à pergunta da aula de privacidade: isto pode sair daqui, para este fornecedor, nesta conta? Se a resposta for não, nenhum modo de conversa resolve.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-permissao-de-cada-ferramenta",
    kind: "lacunas",
    level: "desafio",
    title: "A permissão de cada ferramenta",
    prompt:
      "A Bruna vai pedir: `leia as confirmações no meu e-mail, ponha voos e hotel na agenda e convide minha irmã para o voo`. A conversa está em Auto, e a conta tem as quatro permissões. A regra dela:\n- a tarefa usa, e só lê: `Always allow`;\n- a tarefa usa, muda algo e dá para desfazer sozinha: `Needs approval`;\n- a tarefa pode usar, e não dá para desfazer: `Always ask`;\n- a tarefa não usa: `Blocked`.\nEscreva a permissão de cada ferramenta. Nas duas últimas lacunas, responda sobre os modos.",
    lang: "texto",
    template:
      "E-MAIL\nbuscar e ler mensagens                    {{1}}\napagar mensagem de vez                    {{2}}\nencaminhar tudo para outro endereço       {{3}}\n\nAGENDA\ncriar evento só na agenda dela            {{4}}\nenviar o convite do voo para a irmã       {{5}}\n\nDas quatro permissões, a que pede aprovação no nome\ne pode rodar sem pedir nesta conversa é   {{6}}\nSe a conta não tivesse Always ask, ela\npassaria a conversa para o modo           {{7}}",
    blanks: [
      { accept: ["Always allow", "sempre permitir"], ignoreCase: true },
      { accept: ["Blocked", "bloqueada", "bloqueado"], ignoreCase: true },
      { accept: ["Blocked", "bloqueada", "bloqueado"], ignoreCase: true },
      { accept: ["Needs approval", "precisa de aprovação"], ignoreCase: true },
      { accept: ["Always ask", "sempre perguntar"], ignoreCase: true },
      { accept: ["Needs approval", "precisa de aprovação"], ignoreCase: true },
      { accept: ["Manual"], ignoreCase: true },
    ],
    hints: [
      "Releia o pedido dela. Ele fala em apagar? Em encaminhar?",
      "Um evento na própria agenda ela apaga em dois toques. Um convite que chegou à irmã já foi lido.",
      "As duas últimas estão na tabela do capítulo sobre permissões: compare as colunas Manual e Auto.",
    ],
    explain:
      "Com essas escolhas, um e-mail malicioso pode até ser lido, e não consegue apagar nem encaminhar nada. Sobra um risco pequeno na agenda, que se desfaz. Terminada a tarefa, desligue o conector. E releia a regra dela: não cita o nome de nenhum serviço, então continua servindo quando os botões mudarem de lugar.",
  },
  recap: [
    "O que muda com o tempo se pesquisa, com fonte original, data e trecho.",
    "Pedido de pesquisa: uma pergunta, a decisão que depende dela, as fontes que valem e a saída para quando não achar.",
    "Leia o trecho com a frase de antes e a de depois, veja a data e conte de onde cada página tirou a informação.",
    "O conector alcança tudo o que a sua conta alcança. Libere leitura, bloqueie o que a tarefa não usa.",
    "Em Auto, `Needs approval` pode rodar sem perguntar. Para o que não se desfaz, `Always ask` ou modo Manual.",
    "Resposta que parece feita para outra pessoa pode ser memória errada. Leia, corrija e apague de tempos em tempos.",
  ],
};
