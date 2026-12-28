import type { Lesson } from "@/domain/lesson";

const SKILLS = "/home/ana/escola/.claude/skills";
const LISTA = `${SKILLS}/lista-de-compras/SKILL.md`;

export const lesson: Lesson = {
  topicId: "ia-skill-anatomia-cirurgica",
  opening:
    "A Jussara cuida da cozinha de uma escola. A skill que transforma o cardápio da semana em lista de compras tem 212 linhas: explica o que é proteína, manda `garantir a qualidade`, oferece cinco formatos de arquivo. Na terça faltou carne. O cardápio traz o peso no prato, já pronto, e a carne encolhe na panela. Das 212 linhas, nenhuma dizia isso.",
  goal: "No fim você decide se algo merece virar skill, conserta uma pasta que não carrega direito, corta o que não muda o resultado e reescreve uma skill inchada em poucas linhas, cada uma nascida de um erro.",
  chapters: [
    {
      id: "vale-uma-skill",
      title: "Vale uma skill?",
      covers: ["ia-skill-anatomia-cirurgica--quando-nao-criar"],
      blocks: [
        {
          k: "texto",
          text: "Skill é instrução que o modelo lê quando acha que o pedido combina. Essa frase já elimina metade das ideias. Se a regra tem de valer sempre, `quando acha que combina` é pouco. Se a tarefa acontece uma vez, a pasta dá mais trabalho que o pedido.",
        },
        {
          k: "lista",
          items: [
            "Não vai se repetir: peça na conversa e siga.",
            "O Claude já acerta sozinho: não há o que ensinar. Rode duas vezes sem skill antes de decidir.",
            "Tem de valer sempre: hook, regra de permissão ou teste, que não dependem de o modelo concordar.",
            "Serve a toda tarefa da pasta: uma linha no `CLAUDE.md`.",
            "Falta acesso a um sistema: conector MCP ou linha de comando. Instrução não abre porta.",
            "Você não sabe dizer o que é pronto: resolva isso primeiro.",
          ],
        },
        {
          k: "texto",
          text: "A lista de compras passa no filtro. Repete toda sexta, tem manhas que só a cozinha conhece e dá para dizer quando ficou certa.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Comece pelas correções, não pelo assunto",
          text: "Peça ao Claude `uma skill de lista de compras` e ele devolve o que já faria sem skill: conselho geral, bem escrito. O material que falta está nas suas conversas antigas. Abra três em que você fez a tarefa e copie cada `não, é assim`. Aquilo é a skill.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "para-onde-vai-cada-uma",
            kind: "associar",
            level: "aquecimento",
            title: "Para onde vai cada uma",
            prompt:
              "Cinco pedidos chegaram à Jussara com a frase `faz uma skill disso`. Ligue cada um ao lugar mais simples que resolve.",
            pairs: [
              {
                left: "Toda sexta ela explica de novo como a cozinha soma os ingredientes",
                right: "Skill",
              },
              {
                left: "O agente nunca pode apagar a pasta `contratos/`",
                right: "Regra `deny` ou hook",
              },
              {
                left: "São 320 alunos, e qualquer tarefa desta pasta precisa saber",
                right: "`CLAUDE.md`",
              },
              {
                left: "O estoque mora num sistema da prefeitura, que o Claude não enxerga",
                right: "Conector MCP",
              },
              {
                left: "O cartaz da festa junina deste ano",
                right: "Um pedido na conversa",
              },
            ],
            hints: [
              "Comece pelo que não pode falhar nem uma vez. Texto não garante isso.",
              "Depois separe o que falta: informação que serve a tudo, acesso a um sistema ou um passo a passo.",
            ],
            explain:
              "Só a soma da sexta é um procedimento que volta e que o Claude não adivinha. A pasta de contratos pede trava, porque a skill pode nem ser aberta. O número de alunos serve a tudo, então fica onde é lido em toda sessão. E o cartaz deste ano se pede uma vez.",
          },
        },
      ],
    },
    {
      id: "uma-frase-sem-e-tambem",
      title: "Uma frase, sem `e também`",
      covers: [
        "ia-skill-anatomia-cirurgica--um-trabalho",
        "ia-skill-anatomia-cirurgica--nome-e-descricao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Diga o resultado da skill em uma frase. Se precisar de `e também`, provavelmente são duas. Larga demais, ninguém sabe quando ela entra. Estreita demais, uma tarefa só obriga a abrir três, e uma pode contradizer a outra. A medida é um pedido que uma pessoa faria inteiro: `faz a lista de compras da semana`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-tamanho-certo",
            kind: "quiz",
            level: "aquecimento",
            title: "O tamanho certo",
            prompt: "Qual destas frases descreve uma skill do tamanho certo para a Jussara?",
            options: [
              {
                text: "Transforma o cardápio da semana em lista de compras",
                correct: true,
                feedback: "Um resultado, que alguém pede de uma vez e recebe pronto.",
              },
              {
                text: "Cuida do cardápio, faz as compras e também avisa as famílias",
                correct: false,
                feedback:
                  "São três resultados, com leitores diferentes. O pedido de um aviso traria junto as regras de compra.",
              },
              {
                text: "Converte para quilos o peso de uma linha da lista de compras",
                correct: false,
                feedback:
                  "Ninguém pede só isso. É um passo da lista, e não um trabalho com começo e fim.",
              },
              {
                text: "Ajuda a cozinha da escola em tudo o que ela precisar no dia",
                correct: false,
                feedback:
                  "Não diz o que entrega. Com essa frase, qualquer pedido serve e nenhum combina.",
              },
            ],
            hints: [
              "Imagine a frase saindo da boca de alguém na cozinha, como um pedido completo.",
            ],
            explain:
              "O pedido inteiro dá o tamanho. O aviso às famílias pode virar outra skill, com outro leitor e outro critério de pronto.",
          },
        },
        {
          k: "texto",
          text: "O trabalho vai para o cabeçalho, em `name` e `description`. Na especificação aberta os dois são obrigatórios. O nome tem até 64 caracteres, só com letra minúscula sem acento, número e hífen, e repete o nome da pasta. O app e a API ainda recusam `claude` e `anthropic` dentro dele. Escolha o trabalho, como `lista-de-compras`, e não o gênero, como `ajudante`. A descrição diz o que faz, quando usar e, se houver uma vizinha parecida, quando não usar.",
        },
        {
          k: "codigo",
          lang: "yaml",
          title: "O cabeçalho da Jussara, consertado",
          code: `---
name: lista-de-compras
description: Transforma o cardápio da semana em lista de compras por dia de entrega. Use quando pedirem lista, compra ou pedido da semana. Não use para o aviso às famílias.
---`,
          notes: [
            {
              from: 2,
              text: "Igual ao nome da pasta. É também o que se digita: `/lista-de-compras`.",
            },
            {
              from: 3,
              text: "O resultado, as palavras de quem pede e a vizinha. Se o texto tiver dois-pontos seguidos de espaço, ponha a frase inteira entre aspas.",
            },
          ],
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "O Claude Code não reclama",
          text: "Ele aceita cabeçalho sem nome e nome diferente do da pasta, e ignora sem aviso um campo que não conhece. Se os três hifens não estiverem na primeira linha, o arquivo inteiro vira texto e nenhum campo vale. Escreva pela especificação, que serve em todo lugar.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-pasta-fora-do-padrao",
            kind: "terminal",
            level: "pratica",
            title: "A pasta fora do padrão",
            prompt:
              "A skill da Jussara está em `.claude/skills/Lista_Compras/`. Olhe o arquivo com `cat -A`, que mostra até a linha vazia, e deixe assim:\n- a pasta se chama `lista-de-compras`, e a antiga não existe mais (`mv` muda o nome);\n- os três hifens estão na primeira linha do `SKILL.md`;\n- o campo `name` é igual ao nome da pasta;\n- a descrição continua no cabeçalho, como estava.",
            setup: {
              cwd: "/home/ana/escola",
              files: {
                [`${SKILLS}/Lista_Compras/SKILL.md`]: `
---
name: Lista de Compras
description: Transforma o cardápio da semana em lista de compras. Use quando pedirem lista, compra ou pedido da semana.
---

# Lista de compras

Some cada ingrediente dos cinco dias numa linha só.
`,
              },
            },
            goals: [
              {
                name: "a pasta se chama `lista-de-compras` e a antiga saiu",
                hint: "`mv .claude/skills/NOME-ANTIGO .claude/skills/NOME-NOVO`. O nome não leva maiúscula nem sublinhado.",
                check: `[ -f ${LISTA} ] && [ "$(ls -A ${SKILLS} | wc -l)" -eq 1 ]`,
              },
              {
                name: "o cabeçalho começa na primeira linha",
                hint: "`head -n 3` no arquivo mostra o que vem antes dos três hifens.",
                check: `head -n 1 ${LISTA} | tr -d ' \\r' | grep -qx -- '---'`,
              },
              {
                name: "`name` é igual ao nome da pasta",
                hint: "Troque o valor inteiro de `name`, sem espaço e sem maiúscula.",
                check: `[ "$(sed -n 's/^name: *//p' ${LISTA} | head -n 1 | tr -d "\\"' \\r")" = lista-de-compras ]`,
              },
              {
                name: "a descrição continua entre os três hifens",
                hint: "Se ela sumiu, volte com o botão de reiniciar e apague só a linha vazia.",
                check: `sed '1d' ${LISTA} | sed '/^---/,$d' | grep -q '^description: Transforma o cardápio da semana em lista de compras. Use quando' && [ "$(grep -c '^---' ${LISTA})" -eq 2 ] && grep -q '^Some cada ingrediente' ${LISTA}`,
              },
            ],
            solution: [
              "mv .claude/skills/Lista_Compras .claude/skills/lista-de-compras",
              "sed -i '1d' .claude/skills/lista-de-compras/SKILL.md",
              "sed -i 's/^name:.*/name: lista-de-compras/' .claude/skills/lista-de-compras/SKILL.md",
              "head -n 4 .claude/skills/lista-de-compras/SKILL.md",
            ],
            hints: [
              "Um conserto por vez: primeiro a pasta, depois a linha vazia, por fim o nome.",
              "`sed -i '1d' ARQUIVO` apaga a primeira linha. `nano ARQUIVO` abre o editor: `Ctrl+O` e `Enter` salvam, `Ctrl+X` sai.",
            ],
            explain:
              "Com a linha vazia no alto, o Claude Code lia tudo como texto comum, sem nome nem descrição escolhidos por você. No seu computador, `claude plugin validate .claude/skills` confere o cabeçalho (versão 2.1.233 ou mais nova). Ele olha a forma. Se a skill presta, só o uso mostra.",
          },
        },
      ],
    },
    {
      id: "o-que-entra-e-por-onde-vai",
      title: "O que entra e por onde vai",
      covers: [
        "ia-skill-anatomia-cirurgica--entradas",
        "ia-skill-anatomia-cirurgica--passos-com-padrao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Falta o número de alunos. O que o agente faz? Se a skill não diz, ele inventa um caminho, e você só descobre na lista pronta. Para cada entrada, escreva o valor assumido quando ela faltar. Depois escolha o caso em que ele deve parar e perguntar. Um só, de preferência: skill que pergunta tudo cansa, e a pessoa volta a fazer à mão.",
        },
        {
          k: "comparacao",
          left: {
            title: "Cardápio de opções",
            verdict: "evite",
            text: "`Entregue em planilha, tabela, texto ou PDF.` Cada rodada escolhe uma, e o fornecedor recebe um formato por semana.",
          },
          right: {
            title: "Um padrão e a exceção",
            verdict: "prefira",
            text: "`Entregue uma tabela. Se pedirem para imprimir, gere um PDF.` O caminho comum está decidido, e o desvio traz a sua condição.",
          },
        },
        {
          k: "texto",
          text: "Numere os passos quando a ordem importa: somar antes de arredondar. Onde ela não importa, diga o objetivo e o motivo. `Arredonde para o fardo inteiro, porque o fornecedor não abre fardo` ensina também o caso do feijão, que ninguém escreveu. Uma pilha de `nunca` ensina só os casos da pilha.",
        },
        {
          k: "pense",
          question:
            "No passo `se o cardápio trouxer prato novo, veja a receita`, o que falta para o agente não adivinhar?",
          answer:
            "Onde a receita está e o que fazer se ela não existir. `Procure em receitas/. Se não houver, liste o prato no fim e pergunte.` Uma exceção também precisa de caminho completo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-ele-vai-adivinhar",
            kind: "achar-linha",
            level: "pratica",
            title: "Onde ele vai adivinhar",
            prompt:
              "Marque as três linhas que deixam o agente escolher sozinho, sem padrão nem condição.",
            lang: "texto",
            code: `## Entrada
- Cardápio da semana. Se não vier, pergunte.
- Número de alunos. Se faltar, use 320.
- Se faltar outra coisa, resolva da melhor forma.

## Passos
- Some o mesmo ingrediente dos cinco dias.
- Arredonde para o fardo, porque o fornecedor não abre.
- Entregue em tabela, planilha, texto ou PDF.
- Item sem fardo conhecido: deixe o peso e escreva "conferir".
- Se necessário, faça ajustes.`,
            lines: [4, 9, 11],
            hints: [
              "Em cada linha com `se`, pergunte: a condição é clara e a ação também?",
              "Uma das três oferece quatro saídas e não diz qual é a normal.",
            ],
            explain:
              "`Da melhor forma` e `se necessário` passam a decisão adiante sem dizer como decidir. A linha dos formatos é um cardápio. Já `use 320` e `escreva conferir` parecem pequenas, mas resolvem de antemão o que daria errado calado.",
          },
        },
      ],
    },
    {
      id: "a-linha-que-paga-a-skill",
      title: "A linha que paga a skill",
      covers: ["ia-skill-anatomia-cirurgica--armadilhas"],
      blocks: [
        {
          k: "texto",
          text: "O Claude sabe que carne encolhe na panela. O que ele não tem como saber é que este cardápio, desta escola, anota o peso depois de pronto. Isso é uma armadilha: um fato da casa que contraria o que qualquer pessoa sensata suporia. Costuma ser a parte mais valiosa da skill, porque nenhum modelo mais novo vai adivinhá-la.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quanto-comprar-de-carne",
            kind: "numero",
            level: "pratica",
            title: "Quanto comprar de carne",
            prompt:
              "O cardápio diz 60 g de carne por aluno, no prato, já pronta. São 320 alunos. Nesta cozinha, 1 kg de carne crua rende 0,75 kg pronta. Quantos quilos crus entram na lista? Responda com uma casa decimal.",
            answer: 25.6,
            tolerance: 0.05,
            unit: "kg",
            hints: [
              "Primeiro ache quanto vai para os pratos, em quilos: 60 g vezes 320.",
              "O peso pronto é 0,75 do cru. Para voltar ao cru, divida.",
            ],
            explain:
              "Nos pratos são 19,2 kg, e 19,2 dividido por 0,75 dá 25,6 kg. Sem a armadilha escrita, a lista sai com 19,2 e ninguém estranha: a conta está certa, o ponto de partida é que não. Os números são de exemplo.",
          },
        },
        {
          k: "texto",
          text: "Escreva a armadilha com o fato e o que fazer: `O peso do cardápio é no prato, já pronto. Carne: divida por 0,75.` E deixe no próprio `SKILL.md`. Num arquivo à parte, o agente precisaria desconfiar dela para ir ler, e quem desconfia já não cai.",
        },
        {
          k: "tabela",
          caption: "Armadilhas de outras casas",
          head: ["O que se supõe", "O que é verdade ali", "A linha na skill"],
          rows: [
            [
              "Quem tem data de saída saiu",
              "Férias também preenchem esse campo",
              "Só conte como saída com o motivo `desligamento`",
            ],
            [
              "Resposta 200 quer dizer que deu certo",
              "O ambiente de teste responde 200 até quando falha",
              "Leia o campo `erro` antes de seguir",
            ],
            [
              "Valor com vírgula tem centavos",
              "O sistema antigo usa a vírgula no milhar",
              "Compare com o total impresso na última linha",
            ],
          ],
        },
        {
          k: "pense",
          question:
            "A Jussara quer anotar `lave bem as folhas antes de servir` nas armadilhas da lista de compras. Entra?",
          answer:
            "Não. É verdade, mas não muda a lista: nenhuma compra sai errada por falta dessa linha. Armadilha é o que já fez, ou faria, este trabalho sair errado.",
        },
      ],
    },
    {
      id: "pronto-e-sim-ou-nao",
      title: "Pronto é sim ou não",
      covers: ["ia-skill-anatomia-cirurgica--saida-e-pronto"],
      blocks: [
        {
          k: "texto",
          text: "Mostre a saída em vez de descrevê-la. Um molde de quatro linhas diz mais que um parágrafo sobre formato. Depois dele, escreva de duas a quatro condições que qualquer pessoa responda com sim ou não, sem ter visto a conversa.",
        },
        {
          k: "codigo",
          lang: "texto",
          title: "O fim do SKILL.md da Jussara",
          code: `## Saída
| Item | Quantidade | Dia de entrega |
| Arroz | 2 fardos | segunda |

## Pronto quando
- Todo ingrediente do cardápio aparece na lista.
- Nenhum fardo aparece pela metade.`,
          notes: [
            { from: 2, to: 3, text: "Uma linha de exemplo fixa colunas, ordem e unidade." },
            {
              from: 6,
              text: "Confere-se comparando dois textos, e um comando pode fazer isso por você.",
            },
          ],
        },
        {
          k: "texto",
          text: "O teste do critério é tentar reprovar. `A lista está com qualidade` aprova qualquer lista. O agente termina, lê a frase, concorda consigo mesmo e entrega. `Todo ingrediente do cardápio aparece na lista` manda abrir o cardápio de novo e procurar. Se der para trocar a conferência por um comando, melhor ainda: comando não se convence.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-criterio-que-reprova",
            kind: "quiz",
            level: "pratica",
            title: "O critério que reprova",
            prompt: "Marque os três critérios que conseguem reprovar uma lista ruim.",
            options: [
              {
                text: "Cada linha tem item, quantidade e dia de entrega",
                correct: true,
                feedback: "Uma linha sem o dia já reprova.",
              },
              {
                text: "A lista foi revisada com atenção",
                correct: false,
                feedback: "O agente sempre pode dizer que revisou. Nada na lista desmente.",
              },
              {
                text: "O mesmo ingrediente não aparece em duas linhas",
                correct: true,
                feedback: "Basta procurar repetição.",
              },
              {
                text: "As quantidades fazem sentido para a escola",
                correct: false,
                feedback: "Fazem sentido para quem? Duas pessoas responderiam diferente.",
              },
              {
                text: "Todo item de sexta tem entrega marcada até quinta",
                correct: true,
                feedback: "Tem dia, tem limite e se confere lendo a coluna.",
              },
            ],
            hints: ["Invente uma lista errada e pergunte a cada frase se ela percebe o erro."],
            explain:
              "As três apontam para algo escrito na lista. As outras duas falam do esforço ou da impressão de quem fez, e impressão boa todo resultado bem escrito causa.",
          },
        },
      ],
    },
    {
      id: "o-teste-do-corte",
      title: "O teste do corte",
      covers: ["ia-skill-anatomia-cirurgica--teste-do-corte"],
      blocks: [
        {
          k: "texto",
          text: "A especificação sugere menos de 500 linhas. Isso é teto, não meta: uma skill de um trabalho só costuma caber numa tela. Cada linha é lida em toda resposta depois que a skill entra, e linha inútil disputa atenção com a que importa. Foi assim que a skill da Jussara chegou a 212: a cada susto, alguém somava um conselho, e ninguém tirava nada.",
        },
        {
          k: "tabela",
          caption: "Quatro linhas e a origem de cada uma",
          head: ["Linha da skill", "Erro que a fez nascer", "Destino"],
          rows: [
            ["Peso no prato, já pronto. Carne: divida por 0,75", "Faltou carne na terça", "Fica"],
            ["Seja cuidadoso", "Nenhum", "Sai"],
            ["Não há entrega na sexta", "O peixe não chegou", "Fica"],
            [
              "Escreva `Unidade Centro` no alto",
              "Havia duas cozinhas, e uma fechou",
              "Sai: o motivo acabou",
            ],
          ],
        },
        {
          k: "lista",
          ordered: true,
          items: [
            "Ao lado de cada linha, escreva o erro que a fez nascer. Sem erro de origem, sai agora, sem rodar nada.",
            "Sobrou dúvida? Corte metade do que restou.",
            "Rode três vezes, em conversas novas, o caso que motivou cada linha cortada. Três, porque a resposta oscila.",
            "Piorou: devolva a metade e divida de novo. Não mudou: ela fica fora.",
          ],
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O caso precisa passar pela linha",
          text: "Cortar a regra da carne e testar com um cardápio de macarrão dá tudo certo, e não prova nada. Use um pedido em que a falta da linha apareceria.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "corte-e-rode",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Corte e rode",
            prompt:
              'Nove linhas da skill estão num simulador em miniatura: nele, cada caso depende de uma linha só e o resultado não oscila. Os casos são `"semana comum"`, `"carne"`, `"arroz"` e `"sexta"`. Mexa nas duas listas e rode quantas vezes quiser:\n- em `cortar`, os números de todas as linhas que não fazem falta;\n- em `casos`, os quatro casos, para nenhum corte passar sem ser testado.',
            setup: `LINHAS = [
    "Uma alimentação equilibrada tem proteína, carboidrato e fibra.",
    "O peso do cardápio é no prato, já pronto. Carne: divida por 0,75.",
    "Seja cuidadoso e garanta a qualidade da lista.",
    "Some o mesmo ingrediente dos cinco dias numa linha só.",
    "Um quilo tem mil gramas.",
    "Arroz vem em fardo de 30 kg, e o fornecedor não abre fardo.",
    "Entregue em planilha, tabela, texto ou PDF.",
    "Não há entrega na sexta: o que é de sexta chega na quinta.",
    "Pense passo a passo antes de responder.",
]
CASOS = {
    "semana comum": (4, "tomate em cinco linhas, uma por dia"),
    "carne": (2, "19,2 kg de carne, e eram 25,6"),
    "arroz": (6, "47 kg de arroz, e o fornecedor só vende fardo"),
    "sexta": (8, "peixe de sexta marcado para chegar na sexta"),
}


def itens(valor):
    return list(valor) if isinstance(valor, (list, tuple, set)) else [valor]


def fora(cortar):
    return sorted({int(n) for n in itens(cortar) if str(n).strip().isdigit()})


def lidos(casos):
    nomes = [str(c).strip().lower() for c in itens(casos)]
    return [n for n in CASOS if n in nomes]


def quebrados(cortar):
    return [nome for nome, (linha, _) in CASOS.items() if linha in fora(cortar)]


def sobrando(cortar):
    usadas = {linha for linha, _ in CASOS.values()}
    return [n for n in range(1, len(LINHAS) + 1) if n not in usadas and n not in fora(cortar)]


def rodar(cortar, casos):
    print("Ficaram na skill:")
    for n, linha in enumerate(LINHAS, 1):
        if n not in fora(cortar):
            print(f"  {n}. {linha}")
    print("Resultado:")
    for nome in lidos(casos):
        falha = CASOS[nome][1] if nome in quebrados(cortar) else ""
        print(f"  {nome}: " + (f"PIOROU, {falha}" if falha else "igual a antes"))
    if not lidos(casos):
        print("  nenhum caso conhecido na lista")
`,
            starter: `cortar = []
casos = ["semana comum"]

rodar(cortar, casos)
`,
            solution: `cortar = [1, 3, 5, 7, 9]
casos = ["semana comum", "carne", "arroz", "sexta"]

rodar(cortar, casos)
`,
            tests: [
              {
                name: "os quatro casos foram rodados",
                hint: "Um corte só está provado quando o caso que depende dele rodou.",
                expr: "len(lidos(casos))",
                expect: "4",
              },
              {
                name: "nenhum caso piorou",
                hint: "Algum corte tirou uma linha que evita um erro. O resultado diz em que caso.",
                expr: "quebrados(cortar)",
                expect: "[]",
              },
              {
                name: "não sobrou linha que não faz falta",
                hint: "Ainda há linha que nenhum caso usa. Corte uma e rode os quatro.",
                expr: "len(sobrando(cortar))",
                expect: "0",
              },
            ],
            hints: [
              "Rode uma vez e leia as nove. Quais dizem algo que só a cozinha sabe?",
              'As listas ficam assim: `cortar = [1, 3]` e `casos = ["semana comum", "carne"]`.',
              "Experimente cortar a 2 só com `semana comum`, e depois com `carne`. Veja como o corte errado passa despercebido.",
            ],
            explain:
              "Sobraram quatro linhas, e cada uma tem um erro que ela evita. `Garanta a qualidade` parecia a mais importante e não fez falta em nenhum caso. Com o Claude de verdade a resposta varia, então vale repetir cada caso, e um caso que você não pensou ainda pode aparecer.",
          },
        },
      ],
    },
    {
      id: "o-que-fica-na-conversa",
      title: "O que fica na conversa",
      covers: ["ia-skill-anatomia-cirurgica--o-mais-importante-no-topo"],
      blocks: [
        {
          k: "texto",
          text: "No Claude Code, o corpo da skill entra uma vez, como uma mensagem, e fica ali. O arquivo não é relido a cada resposta. Quando a conversa enche e é resumida, o programa devolve o começo de cada skill usada: os primeiros 5 mil tokens de cada uma, com 25 mil para todas, a começar pela mais recente. O que estava no fim de um arquivo comprido pode sumir.",
        },
        {
          k: "lista",
          items: [
            "Ponha no alto o que não pode se perder: a armadilha mais cara e o pronto, ou a frase que diz onde ele está.",
            "Escreva regra que valha até o fim, como `refaça a soma depois de cada mudança`. Recado de momento, como `agora some`, perde o sentido na resposta seguinte.",
            "Mudou o arquivo com a conversa aberta? O que já entrou é a versão antiga. Chame a skill de novo para trazer a nova.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-recado-que-vence",
            kind: "achar-linha",
            level: "pratica",
            title: "O recado que vence",
            prompt:
              "A Jussara vai pedir três ajustes seguidos na mesma lista. Marque as três linhas que só fazem sentido uma vez e não ajudam mais no segundo ajuste.",
            lang: "texto",
            code: `# Lista de compras
Pronto quando todo ingrediente do cardápio está na lista.
Agora leia o primeiro dia e me diga o que achou.
Depois de cada mudança, refaça a soma do item.
Na sua próxima resposta, mostre só os totais.
O peso do cardápio é no prato, já pronto.
Antes de entregar, compare a lista com o cardápio.
Você acabou de receber o cardápio, então comece.`,
            lines: [3, 5, 8],
            hints: [
              "Leia cada linha imaginando que o segundo ajuste acabou de chegar.",
              "`Agora`, `próxima` e `acabou de` apontam para um instante que passa. `Depois de cada` e `antes de entregar` voltam sempre.",
            ],
            explain:
              "As três falam de um momento que passou. As outras continuam valendo no terceiro ajuste, com a skill parada lá atrás na conversa. A segunda linha está no alto de propósito: se a conversa for resumida, ela é das que ficam.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "o-aviso-as-familias",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "O aviso às famílias",
    prompt:
      "Agora a outra skill da cozinha, a que escreve o aviso do cardápio para as famílias. O caderno da Jussara tem três correções:\n- o cardápio dizia `farinha`, e ninguém avisou que contém trigo;\n- o aviso prometeu almoço num feriado, porque faltava o calendário;\n- cada semana saiu num formato. O certo é mensagem de celular, e cartaz só se pedirem.\n\nReescreva o texto entre aspas triplas:\n- `name: aviso-do-cardapio` e `description` de um trabalho só, com `Use quando` e com `Não use` para a lista de compras;\n- as seções `Entrada`, `Passos`, `Armadilhas` e `Pronto quando`, com as três correções no lugar certo;\n- em `Entrada`, a ordem de parar e perguntar quando faltar o calendário;\n- pelo menos duas condições de sim ou não em `Pronto quando`;\n- no máximo 20 linhas no corpo, sem nenhuma das que não têm erro de origem.",
    setup: String.raw`import re
import unicodedata


def simples(texto):
    base = unicodedata.normalize("NFD", str(texto).lower())
    return "".join(c for c in base if unicodedata.category(c) != "Mn")


def separar(skill):
    linhas = [l.rstrip() for l in str(skill).strip().splitlines()]
    if not linhas or linhas[0] != "---" or "---" not in linhas[1:]:
        return {}, linhas
    fim = linhas.index("---", 1)
    campos, atual = {}, None
    for l in linhas[1:fim]:
        achou = re.match(r"([A-Za-z_-]+):(?:\s+(.*))?$", l)
        if achou:
            atual = achou.group(1).lower()
            campos[atual] = (achou.group(2) or "").strip()
        elif atual and l.strip():
            campos[atual] = (campos[atual] + " " + l.strip()).strip()
    for chave, v in campos.items():
        campos[chave] = re.sub(r"^[>|][+-]?\s*", "", v).strip().strip("\"'")
    return campos, linhas[fim + 1 :]


SECOES = ("entrada", "passo", "armadilha", "saida", "pronto")


def titulo(linha):
    """A raiz da seção que a linha abre, e o que vier depois de dois-pontos."""
    limpa = re.sub(r"^[\s#*_]+", "", simples(linha))
    for raiz in SECOES:
        if re.match(raiz + r"s?( quando)?\s*[*_]*\s*(:|$)", limpa):
            return raiz, linha.split(":", 1)[1].strip(" *_") if ":" in linha else ""
    return ("outra", "") if linha.lstrip().startswith("#") else (None, "")


def secao(skill, raiz):
    itens, dentro = [], False
    for linha in separar(skill)[1]:
        nome, resto = titulo(linha)
        if nome:
            dentro = nome == raiz
            if dentro and resto:
                itens += [p for p in re.split(r";", resto) if p.strip()]
        elif dentro and linha.strip():
            novo = re.match(r"\s*([-*•+]|\d+[.)])\s+", linha)
            if itens and not novo and linha.startswith(" "):
                itens[-1] += " " + linha.strip()
            else:
                itens.append(linha.strip())
    return [simples(i) for i in itens]


def ver_cabecalho(skill):
    campos, _ = separar(skill)
    if not campos:
        return ["o cabeçalho precisa ficar entre duas linhas de três hifens"]
    achados = []
    if campos.get("name") != "aviso-do-cardapio":
        achados.append("name: use aviso-do-cardapio")
    desc = simples(campos.get("description", ""))
    antes, _, nao = re.sub(r"nao (a )?us(e|ar)", "@", desc).partition("@")
    if len(re.split(r"us(?:e|ar) quando", antes)[0].split()) < 4 or "ajuda com" in antes:
        achados.append("description: diga o que ela entrega")
    if not re.search(r"us(e|ar) quando", antes):
        achados.append("description: falta Use quando")
    if "compra" in antes:
        achados.append("description: ainda promete dois trabalhos")
    if "compra" not in nao:
        achados.append("description: falta Não use, com a lista de compras")
    return achados


def ver_entrada(skill):
    texto = " ".join(secao(skill, "entrada"))
    achados = []
    if "cardapio" not in texto:
        achados.append("Entrada: falta o cardápio")
    if not re.search(r"calendario|feriado|dias? (sem|de) aula|dias letivos", texto):
        achados.append("Entrada: falta o calendário")
    elif not re.search(r"\b(pergunt\w*|par(e|em|ar)|pec(a|am|o)|pedir|solicit\w*)\b", texto):
        achados.append("Entrada: mande parar e perguntar se o calendário faltar")
    return achados


FORMATOS = (r"mensagem|whatsapp|celular", r"e-?mail", r"cartaz", r"\bpdf\b", r"planilha")
RECUSA = r"nao |\b(nem|sem|nunca|nada de)( \w+)? (e-?mail|cartaz|pdf|planilha)"


def ver_passos(skill):
    itens = secao(skill, "passo") + secao(skill, "saida")
    if not secao(skill, "passo"):
        return ["Passos: a seção está vazia"]
    achados = []
    quantos = [sum(bool(re.search(f, i)) for f in FORMATOS) for i in itens]
    if any(q >= 3 and not re.search(RECUSA, i) for q, i in zip(quantos, itens)):
        achados.append("Passos: ainda há um cardápio de formatos")
    if not any(re.search(FORMATOS[0], i) for i in itens):
        achados.append("Passos: qual é o formato normal?")
    if not any("cartaz" in i and re.search(r"\b(se|quando|so|somente|apenas|caso)\b", i) for i in itens):
        achados.append("Passos: diga em que caso sai o cartaz")
    return achados


def ver_armadilhas(skill):
    certa = any("farinha" in i and "trigo" in i for i in secao(skill, "armadilha"))
    return [] if certa else ["Armadilhas: falta o que a palavra farinha esconde"]


VAGO = (
    r"qualidade|cuidado|atencao|capricho|bem (feit|escrit)|melhor forma|\b(bom|boa|otim[oa])\b"
    r"|adequad|agradavel|agradar|gostar|\b(e|esta|fic(a|ou)) (bem |muito )?clar[oa]s?\b(?!.*\b(que|quais|qual|quando)\b)"
)


def ver_pronto(skill):
    itens = [i for i in secao(skill, "pronto") if len(i.split()) >= 4]
    if any(re.search(VAGO, i) for i in itens):
        return ["Pronto quando: há uma condição que nada reprova"]
    return [] if len(itens) >= 2 else ["Pronto quando: escreva pelo menos duas condições"]


SEM_ORIGEM = {
    "nutricionista renomad": "o papel de nutricionista",
    "alimentacao saudavel": "a frase sobre alimentação saudável",
    "muita atencao": "o pedido de muita atenção",
    "duas vezes": "o pedido de revisar duas vezes",
}


def ver_corte(skill):
    corpo = [l for l in separar(skill)[1] if l.strip()]
    texto = simples(" ".join(corpo))
    achados = ["ainda está no texto: " + nome for p, nome in SEM_ORIGEM.items() if p in texto]
    if len(corpo) > 20:
        achados.append(f"o corpo tem {len(corpo)} linhas, e o limite é 20")
    return achados


def conferir(skill):
    partes = (ver_cabecalho, ver_entrada, ver_passos, ver_armadilhas, ver_pronto, ver_corte)
    achados = [a for parte in partes for a in parte(skill)]
    for a in achados or ["nada a corrigir na forma: agora teste em conversas novas"]:
        print("-", a)
`,
    starter: `skill = """
---
name: ajudante_da_cozinha
description: Ajuda com o aviso do cardápio e também com a lista de compras.
---

# Aviso do cardápio

Você é um nutricionista renomado, com 20 anos de experiência.
Uma alimentação saudável é importante para as crianças.

## Entrada
- O cardápio da semana.

## Passos
1. Leia o cardápio com muita atenção.
2. Escreva em mensagem, e-mail, cartaz, PDF ou planilha.
3. Revise tudo duas vezes.

## Pronto quando
- O aviso está com qualidade.
"""

conferir(skill)
`,
    solution: `skill = """
---
name: aviso-do-cardapio
description: Escreve para as famílias o aviso com o cardápio da semana. Use quando pedirem aviso, recado ou mensagem sobre a merenda. Não use para lista de compras.
---

# Aviso do cardápio

## Entrada
- O cardápio da semana.
- O calendário da escola. Se faltar, pare e pergunte quais dias não têm aula.

## Passos
1. Tire os dias sem aula.
2. Escreva uma mensagem de celular, uma linha por dia. Se pedirem para a parede, faça um cartaz.

## Armadilhas
- "Farinha" no cardápio é de trigo. Escreva "contém trigo" no dia em que ela aparece.

## Pronto quando
- Todo dia com aula tem uma linha, e nenhum feriado tem.
- Todo dia com farinha traz "contém trigo".
"""

conferir(skill)
`,
    tests: [
      {
        name: "nome e descrição dizem um trabalho só",
        hint: "Rode e leia as linhas que começam por `name` e `description`.",
        expr: "ver_cabecalho(skill)",
        expect: "[]",
      },
      {
        name: "a entrada tem o calendário e o que fazer sem ele",
        hint: "Duas entradas. Na segunda, `se faltar, pergunte`.",
        expr: "ver_entrada(skill)",
        expect: "[]",
      },
      {
        name: "os passos têm um formato padrão e a exceção do cartaz",
        hint: "Um caminho normal e, para o cartaz, a condição com `se` ou `quando`.",
        expr: "ver_passos(skill)",
        expect: "[]",
      },
      {
        name: "a armadilha da farinha está escrita",
        hint: "O fato e o que fazer, numa seção `Armadilhas`.",
        expr: "ver_armadilhas(skill)",
        expect: "[]",
      },
      {
        name: "o pronto tem duas condições que podem reprovar",
        hint: "Pense num aviso errado. Que frase de sim ou não o pegaria?",
        expr: "ver_pronto(skill)",
        expect: "[]",
      },
      {
        name: "saiu o que não tem erro de origem",
        hint: "Procure no caderno o erro que cada linha antiga evitaria. Não achou? Corte.",
        expr: "ver_corte(skill)",
        expect: "[]",
      },
    ],
    hints: [
      "Comece cortando. Quatro linhas do texto antigo não respondem a nenhuma correção do caderno.",
      "Cada correção tem um lugar: a do calendário é uma entrada, a do formato é um passo, a da farinha é uma armadilha.",
      "Um critério bom sai da própria correção. Do feriado sai `nenhum dia sem aula aparece no aviso`.",
    ],
    explain:
      "O programa confere a forma e procura as três correções. Ele não sabe se o aviso ficou bom, e nem você, ainda: rode a skill em conversas novas, com uma semana de feriado e outra com farinha. Quando um erro novo aparecer, ele ganha uma linha. Quando uma linha não tiver mais erro que a explique, ela sai.",
  },
  recap: [
    "Regra que vale sempre pede hook ou permissão. Tarefa de uma vez se pede na conversa.",
    "Um trabalho por skill, dito numa frase que alguém pediria inteira.",
    "Para cada entrada, o valor assumido. Para cada passo, um padrão, com a condição de quem foge dele.",
    "A armadilha, fato da casa que contraria o esperado, fica no próprio `SKILL.md`.",
    "Critério de pronto precisa conseguir reprovar.",
    "Linha sem erro de origem sai. Na dúvida, corte metade e rode o caso que passa por ela.",
  ],
};
