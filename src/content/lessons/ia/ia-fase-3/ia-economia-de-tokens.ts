import type { Lesson } from "@/domain/lesson";

const RAIZ = "/home/ana/liga";

/** Gols de cada jogador em vinte anos de liga. Os do Beto contra o próprio time não contam. */
const GOLS: [autor: string, time: string, gols: number][] = [
  ["Dedé", "Vila Rica", 412],
  ["Tonho", "Beira Rio", 377],
  ["Beto", "União", 341],
  ["Juca", "Estrela", 289],
  ["Naldo", "Beira Rio", 202],
  ["Zeca", "Vila Rica", 108],
  ["Ivo", "Estrela", 71],
];

/** Uma linha por gol, com os jogadores misturados: 1.880 linhas, mais o título. */
function sumulas(): string {
  const linhas: string[] = [];
  for (let i = 0; i < 412; i++)
    for (const [autor, time, gols] of GOLS)
      if (i < gols) linhas.push(`${2005 + (i % 20)};${time};${autor};normal`);
  for (let i = 0; i < 80; i++) linhas.splice(i * 20, 0, `${2005 + (i % 20)};União;Beto;contra`);
  return `ano;time;autor;tipo\n${linhas.join("\n")}\n`;
}

const RESPOSTA = `grep -v '^[[:space:]]*$' ${RAIZ}/resposta.txt`;

export const lesson: Lesson = {
  topicId: "ia-economia-de-tokens",
  opening:
    "O Caio cuida das súmulas de uma liga de futebol de várzea. Na segunda de manhã, colou no Claude 1.880 linhas e perguntou quem era o artilheiro. Depois, na mesma conversa, veio o texto da rodada, um e-mail para a arbitragem e um conserto no site. Às quatro da tarde ele pediu para trocar uma vírgula. Demorou, e gastou como se ele tivesse mandado as 1.880 linhas de novo. Tinha mandado.",
  goal: "No fim você calcula o que uma conversa longa reenvia, corta o que ocupa a janela sem ajudar, tira dado grande da conversa, escolhe esforço e modelo pela tarefa pronta e mede se economizou.",
  chapters: [
    {
      id: "a-virgula-das-quatro",
      title: "A vírgula das quatro",
      covers: ["ia-economia-de-tokens--reenvio"],
      blocks: [
        {
          k: "texto",
          text: "O modelo não guarda a conversa entre uma resposta e outra. A cada volta, o programa manda tudo de novo: as instruções, a planilha colada às nove, as respostas dele, a vírgula. Numa conversa de 40 voltas, a primeira mensagem vai 40 vezes. E uma volta não é só o que você digita: quando ele usa uma ferramenta, o resultado volta num pedido novo, com a conversa inteira junto.",
        },
        {
          k: "texto",
          text: "O cache ajuda. Um começo de conversa que não mudou é relido por uma fração do custo. Mas a releitura não some, e o cache não resolve o outro problema: o que é lixo continua na frente do modelo, disputando atenção com a sua pergunta. Gastar menos e responder melhor costumam pedir o mesmo corte.",
        },
        {
          k: "pense",
          question:
            "O Caio achou o dia caro e a primeira ideia foi trocar para um modelo menor. O que teria acontecido com as 1.880 linhas?",
          answer:
            "Continuariam indo em todas as voltas, agora para um modelo que erra mais. O desperdício estava na conversa, e não no modelo. A ordem que funciona: cortar o que não ajuda, ajustar esforço e modelo, medir.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "separe-os-assuntos",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Separe os assuntos",
            prompt:
              "O simulador refaz a segunda-feira do Caio, com tamanhos de exemplo e sem contar o cache. Cada lista dentro de `conversas` é uma conversa nova. Reorganize os quatro assuntos para reenviar o mínimo, com duas condições:\n- todos os assuntos são tratados, uma vez cada;\n- `texto` usa os gols que o Claude apurou, então vem depois de `gols`, na mesma conversa.",
            setup: `import unicodedata

FIXO = 2000  # instruções, lista de skills e ferramentas, em toda conversa
# assunto: (material que entra, tokens novos por volta, voltas)
ASSUNTOS = {
    "gols": (3000, 500, 4),
    "texto": (0, 700, 6),
    "email": (400, 300, 5),
    "site": (6000, 900, 6),
}
MINIMO = 165100


def simples(texto):
    base = unicodedata.normalize("NFD", str(texto).strip().lower())
    return "".join(c for c in base if unicodedata.category(c) != "Mn").replace("-", "")


def listas(conversas):
    return [[simples(a) for a in ([c] if isinstance(c, str) else list(c))] for c in conversas if c]


def enviado(conversa):
    janela, total = FIXO, 0
    for assunto in conversa:
        material, por_volta, voltas = ASSUNTOS.get(assunto, (0, 0, 0))
        janela += material
        for _ in range(voltas):
            janela += por_volta
            total += janela
    return total


def total(conversas):
    return sum(enviado(c) for c in listas(conversas))


def todos(conversas):
    return sorted(a for c in listas(conversas) for a in c) == sorted(ASSUNTOS)


def sabe_os_gols(conversas):
    for c in listas(conversas):
        if "texto" in c:
            return "gols" in c[: c.index("texto")]
    return False


def mostrar(conversas):
    for n, c in enumerate(listas(conversas), 1):
        print(f"conversa {n}: {' + '.join(c)}, {enviado(c)} tokens enviados")
    print("total:", total(conversas))
    if not todos(conversas):
        print("atenção: algum assunto falta, sobra ou está com outro nome")
    if not sabe_os_gols(conversas):
        print("atenção: o texto da rodada ficou sem os gols")
`,
            starter: `conversas = [
    ["gols", "texto", "email", "site"],
]

mostrar(conversas)
`,
            solution: `conversas = [
    ["gols", "texto"],
    ["email"],
    ["site"],
]

mostrar(conversas)
`,
            tests: [
              {
                name: "os quatro assuntos estão lá, uma vez cada",
                hint: "Confira os nomes: `gols`, `texto`, `email` e `site`.",
                expr: "todos(conversas)",
                expect: "True",
              },
              {
                name: "o texto da rodada sabe os gols",
                hint: "Uma conversa nova não lembra da anterior. `texto` precisa vir depois de `gols`, na mesma lista.",
                expr: "sabe_os_gols(conversas)",
                expect: "True",
              },
              {
                name: "nada é reenviado sem necessidade",
                hint: "Procure dois assuntos na mesma conversa que não precisam um do outro.",
                expr: "total(conversas) <= MINIMO",
                expect: "True",
              },
            ],
            hints: [
              "Rode como está e anote o total. Depois mova um assunto por vez para uma lista nova.",
              'Cada conversa é uma lista entre colchetes, com vírgula no fim: `["email"],`.',
            ],
            explain:
              "O total cai de 277.700 para 165.100 com as mesmas perguntas e as mesmas respostas. O site era o mais caro, porque arrastava tudo o que veio antes. E separar demais também custa: numa conversa só dele, o texto chegaria sem os gols, e você teria de informá-los outra vez. No Claude Code, `/clear` começa a conversa nova.",
          },
        },
      ],
    },
    {
      id: "antes-de-voce-digitar",
      title: "Antes de você digitar",
      covers: [
        "ia-economia-de-tokens--tabela-parte-fixa",
        "ia-economia-de-tokens--conectores-na-janela",
      ],
      blocks: [
        {
          k: "tabela",
          caption: "A parte fixa: está na janela antes da primeira palavra",
          head: ["O que é", "Como cortar"],
          rows: [
            [
              "Instruções do projeto (`CLAUDE.md`)",
              "Só o que vale para toda tarefa. O procedimento longo vira skill",
            ],
            ["Lista de skills", "Encurtar descrições e desligar as sem uso"],
            ["Ferramentas e conectores", "Desconectar os parados"],
            ["Memória automática", "Reler de vez em quando e apagar o que venceu"],
          ],
        },
        {
          k: "texto",
          text: "Essa parte vai em todos os pedidos de todas as conversas, então uma linha a menos aqui vale por muitas em outro lugar. A documentação do Claude Code sugere um `CLAUDE.md` abaixo de 200 linhas. No Claude Code, `/context` mostra o tamanho de cada pedaço, e `/context all` abre os itens.",
        },
        {
          k: "comparacao",
          left: {
            title: "No `CLAUDE.md`, para sempre",
            verdict: "evite",
            text: "As 60 linhas de como montar o boletim da rodada, lidas até quando o assunto é a cor do botão do site.",
          },
          right: {
            title: "Numa skill, quando precisa",
            verdict: "prefira",
            text: "Uma linha de descrição fica na lista. As 60 entram só na conversa em que alguém pede o boletim.",
          },
        },
        {
          k: "texto",
          text: "Conector MCP tem um detalhe que inverte a economia. Por padrão, só entram o nome de cada ferramenta e as instruções do servidor. A descrição completa vem quando o Claude precisa, por uma ferramenta chamada `ToolSearch`. Se ela for negada, ou ficar de fora quando você limita as ferramentas com `--tools`, tudo entra inteiro desde o começo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-corte-que-aumentou",
            kind: "quiz",
            level: "pratica",
            title: "O corte que aumentou",
            prompt:
              'O Caio tem quatro conectores ligados. Para economizar, passou a rodar o Claude Code com `--tools "Bash,Read"`. O contexto inicial, em vez de cair, multiplicou. O que explica?',
            options: [
              {
                text: "Os conectores duplicam as ferramentas que a opção `--tools` já libera",
                correct: false,
                feedback: "Nada foi duplicado. O que mudou foi o quanto de cada ferramenta entra.",
              },
              {
                text: "`ToolSearch` ficou fora da lista, e as ferramentas entraram por inteiro",
                correct: true,
                feedback: "Sem quem busque a descrição na hora, o programa carrega todas antes.",
              },
              {
                text: "`Bash` traz junto a documentação de todos os comandos do computador",
                correct: false,
                feedback: "A descrição da ferramenta é fixa e já estava lá antes da mudança.",
              },
              {
                text: "O programa ignora a opção `--tools` quando há algum conector ligado",
                correct: false,
                feedback:
                  "A opção vale para as ferramentas do próprio programa. Só não vale para as dos conectores.",
              },
            ],
            hints: [
              "A opção lista o que fica. O que o Caio deixou de listar, e quem dependia disso?",
            ],
            explain:
              "Há dois consertos: pôr `ToolSearch` na lista ou, se a tarefa não usa conector nenhum, abrir com `--strict-mcp-config`, que ignora os configurados. Em qualquer caso, compare o `/context` antes e depois. Foi olhando o número que ele descobriu.",
          },
        },
      ],
    },
    {
      id: "o-que-cresce",
      title: "O que cresce",
      covers: [
        "ia-economia-de-tokens--tabela-parte-que-cresce",
        "ia-economia-de-tokens--saida-contida",
      ],
      blocks: [
        {
          k: "texto",
          text: "O resto da janela se enche conforme vocês trabalham: arquivos lidos, saída de comandos, tentativas erradas e as próprias respostas. O que o Claude escreve é cobrado quando sai e volta como entrada em todas as voltas seguintes. Um relatório de quatro páginas que você leu uma vez vai ser relido por ele a tarde inteira.",
        },
        {
          k: "lista",
          items: [
            "Aponte o arquivo: `veja calcula() em src/gols.py`, em vez de `olhe o projeto`.",
            "Filtre antes de entrar: as últimas 20 linhas do erro, e não o log.",
            "Diga formato e tamanho: `só o trecho que mudou`, `até 5 itens, um por linha`.",
            "Relatório longo vai para um arquivo. Na conversa, o caminho e três linhas.",
          ],
        },
        {
          k: "comparacao",
          left: {
            title: "Corrigir por cima",
            verdict: "evite",
            text: "`Não era isso.` `Também não.` As três versões erradas ficam na conversa, e a quarta sai com pedaços delas.",
          },
          right: {
            title: "Voltar ao ponto",
            verdict: "prefira",
            text: "`/rewind`, até antes da primeira errada, e um pedido melhor. O que foi descartado sai da janela.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "o-corte-certo",
            kind: "associar",
            level: "aquecimento",
            title: "O corte certo",
            prompt: "Cinco momentos da semana do Caio no Claude Code. Ligue cada um ao gesto.",
            pairs: [
              {
                left: "Acabou o texto da rodada e agora é o e-mail da arbitragem",
                right: "`/clear`",
              },
              {
                left: "O mesmo assunto continua, e a conversa está enorme",
                right: "`/compact`, dizendo o que preservar",
              },
              {
                left: "As duas últimas tentativas foram pelo caminho errado",
                right: "`/rewind`",
              },
              {
                left: "O comando do site imprime 4 mil linhas, e só o erro importa",
                right: "Filtrar antes, com `tail` ou `grep`",
              },
              {
                left: "A tabela pronta vem sempre com uma página de explicação",
                right: "Pedir `só a tabela, sem comentário`",
              },
            ],
            hints: [
              "Pergunte o que precisa sobrar: nada, um resumo ou tudo até certo ponto.",
              "Dois dos cinco se resolvem antes de o texto entrar na conversa.",
            ],
            explain:
              "`/clear` esquece, `/compact` resume e `/rewind` volta. O filtro é o melhor dos cinco, porque o que não entra não precisa ser cortado. Um hook pode fazer isso sempre, e deixar passar só o fim de cada log de teste.",
          },
        },
      ],
    },
    {
      id: "o-dado-fica-no-arquivo",
      title: "O dado fica no arquivo",
      covers: ["ia-economia-de-tokens--dado-em-arquivo"],
      blocks: [
        {
          k: "texto",
          text: "Colar uma tabela para pedir uma soma custa duas vezes: em tokens e em erro. A Anthropic testou com 25 perguntas de conta sobre uma planilha de 1.862 linhas. Colada no pedido, o Sonnet 5 acertou 7, em média. Com o arquivo e a possibilidade de rodar código, acertou as 25, por cerca de um doze avos do custo. O teste é deles, com o raciocínio desligado e sem cache; a direção vale para qualquer conta sobre tabela grande.",
        },
        {
          k: "texto",
          text: "Diga onde está o arquivo, mostre o título e duas linhas de exemplo e peça que ele escreva um comando. O dado passa pelo comando, e só a resposta passa pela janela. Vale para log, exportação de sistema e lista de clientes.",
        },
        {
          k: "comparacao",
          left: {
            title: "Pedido que cola",
            verdict: "evite",
            text: "`Segue a planilha.` Mil linhas depois: `Quem é o artilheiro?`",
          },
          right: {
            title: "Pedido que aponta",
            verdict: "prefira",
            text: "`As súmulas estão em sumulas.csv, uma linha por gol. Escreva um comando que conte os gols por autor e me mostre só os cinco primeiros. Não abra o arquivo inteiro.`",
          },
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Quantos gols cada time marcou",
          code: `tail -n +2 sumulas.csv | cut -d';' -f2 | sort | uniq -c | sort -rn | head -n 3`,
          notes: [
            {
              from: 1,
              text: "Pula o título, fica com a segunda coluna, junta os iguais, conta, põe o maior na frente e mostra três. A barra em pé passa o resultado de um comando ao seguinte.",
            },
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "cinco-linhas-em-vez-de-mil",
            kind: "terminal",
            level: "pratica",
            title: "Cinco linhas em vez de mil",
            prompt:
              "Faça o que o Claude faria com o arquivo na mão. `sumulas.csv` tem uma linha por gol, com ano, time, autor e tipo. Veja o começo com `head sumulas.csv` e grave em `resposta.txt` os cinco maiores artilheiros:\n- um por linha, com o nome e o número de gols, do maior para o menor;\n- gol `contra` não conta para quem chutou;\n- nada além das cinco linhas, que é o que entraria na conversa.",
            setup: { cwd: RAIZ, files: { [`${RAIZ}/sumulas.csv`]: sumulas() } },
            goals: [
              {
                name: "`resposta.txt` tem cinco linhas",
                hint: "`head -n 5` corta, e `> resposta.txt` no fim do comando grava.",
                check: `[ "$(${RESPOSTA} | wc -l)" -eq 5 ]`,
              },
              {
                name: "os cinco nomes certos, do maior para o menor",
                hint: "O autor está na terceira coluna. `sort -rn` põe o maior número na frente.",
                check: `n=0; for j in Dedé Tonho Beto Juca Naldo; do n=$((n + 1)); ${RESPOSTA} | sed -n "$n p" | grep -q "$j" || exit 1; done`,
              },
              {
                name: "os números não contam gol contra",
                hint: "Confira o do Beto. `grep -v ';contra$'` tira as linhas que terminam em `contra`.",
                check: `n=0; for g in 412 377 341 289 202; do n=$((n + 1)); ${RESPOSTA} | sed -n "$n p" | grep -qw "$g" || exit 1; done`,
              },
              {
                name: "as súmulas continuam inteiras",
                hint: "Consultar não altera. Se o arquivo mudou, reinicie o exercício.",
                check: `[ "$(wc -l < ${RAIZ}/sumulas.csv)" -eq 1881 ]`,
              },
            ],
            solution: [
              "head -n 4 sumulas.csv",
              "tail -n +2 sumulas.csv | grep -v ';contra$' | cut -d';' -f3 | sort | uniq -c | sort -rn | head -n 5 > resposta.txt",
              "cat resposta.txt",
            ],
            hints: [
              "Parta do comando do capítulo e mude uma coisa de cada vez: a coluna, a quantidade, o filtro.",
              "Rode sem o `> resposta.txt` até o resultado ficar certo.",
              "O filtro entra logo depois do `tail`: `| grep -v ';contra$' |`.",
            ],
            explain:
              "Passaram 1.880 gols pelo comando e cinco linhas pela conversa. Sem o filtro, o Beto seria o maior de todos, com 80 gols contra o próprio time. O arquivo não resolve isso por você: a regra do gol contra é uma armadilha, e o lugar dela é o pedido ou a skill.",
          },
        },
      ],
    },
    {
      id: "esforco-e-modelo",
      title: "Esforço e modelo",
      covers: ["ia-economia-de-tokens--esforco", "ia-economia-de-tokens--modelo-por-tarefa"],
      blocks: [
        {
          k: "texto",
          text: "Só depois de cortar o contexto vale mexer aqui. Comece no esforço padrão do modelo e desça onde você consegue conferir o resultado. Se existe um teste automático, há uma tática boa: rode tudo em `low` e repita em `high` só o que falhou. Ela depende de o teste pegar o erro. Sem isso, você só baixou a qualidade.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "baixo-e-repete",
            kind: "numero",
            level: "pratica",
            title: "Baixo, e repete o que falhou",
            prompt:
              "Em créditos de exemplo: são 20 súmulas para transcrever, e um script confere cada uma. Em `low`, cada tentativa custa 2, e 15 passam. As que falham são refeitas em `high`, que custa 6 cada, e passam. Quantos créditos isso economiza em relação a fazer as 20 direto em `high`?",
            answer: 50,
            tolerance: 0,
            unit: "créditos",
            hints: [
              "As tentativas que falharam em `low` também foram pagas.",
              "Some 20 vezes 2 com 5 vezes 6. Depois compare com 20 vezes 6.",
            ],
            explain:
              "São 70 contra 120. Se só 4 das 20 passassem em `low`, seriam 40 mais 96, mais caro que ir direto. A tática compensa quando a maioria passa de primeira, e o preço dela é o tempo de quem espera a segunda tentativa.",
          },
        },
        {
          k: "tabela",
          caption: "Por onde começar o teste, e não onde terminar",
          head: ["Tarefa", "Família"],
          rows: [
            ["Muito volume, saída fácil de conferir", "Haiku"],
            ["Trabalho bem definido, do dia a dia", "Sonnet"],
            ["Agente, código, várias etapas", "Opus"],
            ["O Opus, com mais esforço, ainda não basta", "Fable"],
          ],
        },
        {
          k: "texto",
          text: "Antes de descer de família, experimente a versão mais nova da mesma e o modelo mais forte com menos esforço. Às vezes ele termina em menos voltas e sai mais barato. A comparação honesta é por tarefa pronta: some as repetições e o seu tempo de corrigir. Barato por token não quer dizer barato por súmula.",
        },
        {
          k: "lista",
          items: [
            "Na sessão: `/effort` e `/model`, de preferência no começo.",
            "Numa skill: o campo `effort` do cabeçalho vale até o fim daquela resposta. O `model` só quando você a chama por `/nome`.",
            "Num subagente: um modelo menor para a busca, sem mexer no da conversa.",
          ],
        },
      ],
    },
    {
      id: "isolar-e-pausar",
      title: "Isolar e pausar",
      covers: ["ia-economia-de-tokens--subagente", "ia-economia-de-tokens--cache-e-lote"],
      blocks: [
        {
          k: "texto",
          text: "Um subagente lê sessenta atas numa janela dele e devolve dez linhas para a sua. A leitura também gasta o seu uso, só que uma vez, em vez de ir junto em todas as voltas. Diga o que ele deve devolver e, se a busca é simples, peça um modelo menor. Para tarefa pequena não compensa, nem quando você vai precisar do texto inteiro de volta.",
        },
        {
          k: "texto",
          text: "O cache só vale enquanto o começo do pedido é idêntico. Trocar de modelo no meio o perde. Mudar o esforço, nos modelos mais novos, não. Ele também vence com o tempo: na conversa principal do Claude Code, por padrão, cerca de uma hora dentro do que a assinatura inclui, e cinco minutos com chave de API ou créditos extras.",
        },
        {
          k: "lista",
          items: [
            "Vai almoçar e continuar depois: `/compact` antes de sair, com o cache ainda quente. Na volta, ele teria de reler tudo sem desconto. Em conversa muito longa, versões recentes podem compactar sozinhas na sua ausência.",
            "Não vai continuar: `/clear`.",
            "Usa a API e ninguém está esperando: processamento em lotes, que custa menos e responde em até 24 horas.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            id: "quem-esfriou-o-cache",
            kind: "achar-linha",
            level: "pratica",
            title: "Quem esfriou o cache",
            prompt:
              "Uma tarde no Claude Code, com assinatura, sem passar do limite e sem compactação automática. Marque as duas linhas que fazem a conversa inteira ser relida sem o desconto do cache.",
            lang: "texto",
            code: `14:00  pergunta sobre as súmulas
14:05  chama a skill do boletim
14:20  baixa o esforço de high para medium, num modelo recente
14:30  troca o modelo de Opus para Haiku
14:45  edita o CLAUDE.md do projeto
15:00  volta duas perguntas com /rewind
15:10  sai para uma reunião, volta às 17:30 e faz a próxima pergunta`,
            lines: [4, 7],
            hints: [
              "Um dos motivos é uma mudança. O outro é o relógio.",
              "A skill entra no fim da conversa, e o começo continua igual. O `CLAUDE.md` só é relido em `/clear`, em `/compact` ou numa sessão nova.",
            ],
            explain:
              "Cada modelo tem o seu cache, então às 14:30 o Haiku leu tudo pela primeira vez. Às 17:30 já tinham passado mais de duas horas. As outras ações parecem mudar muito e mantêm o começo da conversa intacto.",
          },
        },
      ],
    },
    {
      id: "meca-o-seu",
      title: "Meça o seu",
      covers: ["ia-economia-de-tokens--medir"],
      blocks: [
        {
          k: "texto",
          text: "`Economize 70%` é a conta de outra pessoa, com outra tarefa. A sua sai de três lugares: `/context` diz o que ocupa a janela, `/usage` mostra o consumo da sessão, e `claude -p` com `--output-format json` dá o número de cada tarefa. O custo que ele imprime é uma estimativa feita no seu computador, boa para comparar um antes com um depois.",
        },
        {
          k: "texto",
          text: "Escolha umas poucas tarefas que você repete, rode cada uma três vezes em sessões novas, mude uma coisa e rode de novo. Uma coisa por vez, senão você não sabe o que ajudou e não sabe o que estragou.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "O número de uma tarefa, no seu computador",
          code: `claude -p "monte o boletim da rodada 12" --output-format json > r12-antes.json
grep -o '"total_cost_usd":[^,]*' r12-antes.json`,
          notes: [
            {
              from: 1,
              text: "Uma sessão nova, com começo limpo, e o resultado guardado para comparar depois.",
            },
            {
              from: 2,
              text: "Só o custo estimado da tarefa. Ele inclui os subagentes; o campo `usage` conta só a conversa principal.",
            },
          ],
        },
        {
          k: "texto",
          text: "Anote ao lado se o resultado serviu. É a coluna que mais falta nas planilhas de economia, e a única que impede você de comemorar um corte que piorou o trabalho.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-linha-que-fica",
            kind: "lacunas",
            level: "pratica",
            title: "A linha que fica",
            prompt:
              "O Caio mediu seis boletins de cada jeito. Os números são de exemplo. Calcule os créditos por boletim aprovado e escolha a linha, `A`, `B` ou `C`, que ele deve manter.",
            lang: "texto",
            template:
              "A: planilha colada, com Opus. 6 feitos, 6 aprovados, 60 créditos\nB: planilha em arquivo, com Opus. 6 feitos, 6 aprovados, 36 créditos\nC: planilha em arquivo, com Haiku. 6 feitos, 3 aprovados, 21 créditos\n\nA, créditos por aprovado: {{1}}\nB, créditos por aprovado: {{2}}\nC, créditos por aprovado: {{3}}\nLinha com o menor total gasto: {{4}}\nLinha que ele deve manter: {{5}}",
            blanks: [
              { accept: ["10", "10,0", "10.0", "10 créditos"], ignoreCase: true },
              { accept: ["6", "6,0", "6.0", "6 créditos"], ignoreCase: true },
              { accept: ["7", "7,0", "7.0", "7 créditos"], ignoreCase: true },
              { accept: ["C", "linha C", "a C"], ignoreCase: true },
              { accept: ["B", "linha B", "a B"], ignoreCase: true },
            ],
            hints: [
              "Divida pelos aprovados, e não pelos feitos.",
              "A linha que gastou menos deixou três boletins por fazer.",
            ],
            explain:
              "A `C` gastou menos no total e mais por boletim que serve, sem contar o tempo do Caio refazendo três. A mudança que valeu foi a da `B`: tirar a planilha da conversa cortou 40% sem perder nenhum. Esse 40% é dele, desta tarefa. O seu você ainda não mediu.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-segunda-do-caio",
    kind: "achar-linha",
    level: "desafio",
    title: "A segunda-feira do Caio",
    prompt:
      "O dia inteiro do Caio no Claude Code. Marque as cinco linhas em que ele fez entrar ou reler muito mais do que a tarefa pedia. As outras são boas escolhas ou não pesam. Para cada linha, pergunte:\n- isto vai ficar na conversa e ser relido nas próximas voltas?\n- quem vem depois precisa disso?\n- o começo da conversa mudou?",
    lang: "texto",
    code: `09:00  abre uma conversa e chama a skill do boletim
09:02  cola as 1.880 linhas de sumulas.csv
09:10  pede o artilheiro: "só o nome e os gols"
09:20  pede o texto da rodada, com esses gols
09:50  pede, ali mesmo, o e-mail sobre a taxa da arbitragem
10:00  /clear, e começa o conserto do site
10:05  roda o teste do site; o log inteiro, 4 mil linhas, entra
10:20  duas tentativas erradas; volta com /rewind
10:40  troca de Opus para Haiku no meio do conserto, para gastar menos
11:10  termina, grava o relatório em arquivo e pede três linhas de resumo
11:20  /clear
11:25  manda um subagente ler 60 atas e devolver tudo, palavra por palavra
11:50  /compact "guarde as datas e os nomes", e sai para o almoço
13:00  volta e pede a tabela de jogos: "até 6 linhas"`,
    lines: [2, 5, 7, 9, 12],
    hints: [
      "Comece pelo que entrou em grande quantidade. São três, e uma delas veio de um ajudante.",
      "Uma das cinco parece economia. O que acontece com o cache naquele momento?",
      "A que falta não é sobre tamanho. É sobre dois assuntos na mesma conversa.",
    ],
    explain:
      "A planilha e o log deviam passar por um comando que devolvesse poucas linhas. O e-mail merecia um `/clear` antes. A troca de modelo no meio fez o Haiku reler tudo sem cache; se era para usá-lo, o começo do conserto era a hora. E o subagente que devolve sessenta atas inteiras gasta duas vezes: na janela dele e na sua. O Caio acertou o `/rewind`, o relatório em arquivo e o `/compact` antes do almoço. Agora faça o mesmo com o seu dia: rode `/context` numa sessão comum e escolha uma linha para cortar.",
  },
  recap: [
    "Cada volta reenvia a conversa inteira. Assunto novo, conversa nova.",
    "Corte primeiro o que está lá antes de você digitar, porque vai em todos os pedidos.",
    "Dado grande fica no arquivo, e pela conversa passa só a resposta.",
    "Diga formato e tamanho. O que ele escreve volta como leitura.",
    "Esforço e modelo se ajustam depois do contexto, onde dá para conferir o resultado.",
    "Compare por tarefa aprovada, uma mudança por vez, com o seu uso.",
  ],
};
