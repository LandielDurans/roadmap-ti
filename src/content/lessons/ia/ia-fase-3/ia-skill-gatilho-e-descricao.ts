import type { Lesson } from "@/domain/lesson";

const SKILLS = "/home/ana/imobiliaria/.claude/skills";

const skill = (nome: string, descricao: string, extra = "") =>
  `---\nname: ${nome}\ndescription: ${descricao}\n${extra}---\n\n# ${nome}\n\nPassos da skill.\n`;

/** O campo está no cabeçalho, com o nome certo e um dos valores que o Claude Code aceita. */
const campo = (nome: string, chave: string, valor: "sim" | "nao") =>
  `sed '1d' ${SKILLS}/${nome}/SKILL.md | sed '/^---/,$d' | tr -d "\\"' \\r" | grep -Eiqx '${chave}:(${valor === "sim" ? "true|yes|on|1" : "false|no|off|0"})(#.*)?'`;

/** Campo com espaço antes quebra o YAML, e a skill carrega sem campo nenhum. */
const inteira = (nome: string, inicio: string) =>
  `[ "$(head -n 1 ${SKILLS}/${nome}/SKILL.md)" = "---" ] && grep -q '^description: ${inicio}' ${SKILLS}/${nome}/SKILL.md && ! grep -Eq '^[[:space:]]+(disable-model-invocation|user-invocable) *:' ${SKILLS}/${nome}/SKILL.md`;

/** Do rótulo de uma skill até o rótulo da outra, sem sair do bloco dela. */
const ROTULO = {
  anuncio: "^[^\\p{L}\\n]*(?:name: *)?an[uú]ncio-de-im[oó]vel\\s*:",
  laudo: "^[^\\p{L}\\n]*(?:name: *)?laudo-de-vistoria\\s*:",
};
const bloco = (de: "anuncio" | "laudo", ate: "anuncio" | "laudo") =>
  `${ROTULO[de]}(?:(?!${ROTULO[ate]})[\\s\\S])*?`;
const ANUNCIO = bloco("anuncio", "laudo");
const LAUDO = bloco("laudo", "anuncio");
const QUANDO = "\\bus(?:e|ar) (?:quando|sempre que|se|para)\\b";
const NAO_USE = "\\bn[ãa]o (?:a |deve ser )?us(?:e|ar|ada)\\b";
/** Quatro palavras ou mais antes do primeiro `Use quando`. */
const PALAVRAS = `(?:(?!${QUANDO})\\p{L}+[^\\p{L}]+){4,}?`;
/** Continua no mesmo bloco até a palavra procurada. */
const segue = (ate: "anuncio" | "laudo") => `(?:(?!${ROTULO[ate]})[\\s\\S])*?`;
/** Igual, mas para antes do `Não use`. */
const antesDoNao = (ate: "anuncio" | "laudo") => `(?:(?!${ROTULO[ate]}|${NAO_USE})[\\s\\S])*?`;

export const lesson: Lesson = {
  topicId: "ia-skill-gatilho-e-descricao",
  opening:
    "A imobiliária do Davi tem duas skills: uma escreve anúncio, a outra escreve o laudo de vistoria de quem entra e de quem sai. O inquilino devolveu as chaves e o Davi pediu: `descreve o apartamento da rua das Acácias com base nas fotos`. Voltou `encantador dois quartos, banhado de luz`. Havia uma infiltração no teto, e ela não estava no texto.",
  goal: "No fim você calcula quando a lista de skills deixa de caber, escolhe frases que testam de verdade, lê a taxa de acionamento de três versões, trava uma skill que age sozinha e escreve a fronteira entre duas vizinhas.",
  chapters: [
    {
      id: "a-parte-que-pesa-parada",
      title: "A parte que pesa parada",
      covers: [
        "ia-skill-gatilho-e-descricao--sempre-presente",
        "ia-skill-gatilho-e-descricao--limites-de-tamanho",
      ],
      blocks: [
        {
          k: "texto",
          text: "O corpo da skill só entra na conversa quando ela é usada. O nome e a descrição estão lá antes de você digitar a primeira palavra, em toda sessão, junto com os de todas as outras skills. É por essa lista que o Claude escolhe. Se a descrição engana, o corpo perfeito nem chega a ser aberto, ou abre na hora errada, como abriu para o Davi.",
        },
        {
          k: "tabela",
          caption: "Os limites da descrição",
          head: ["Limite", "De onde vem", "O que acontece"],
          rows: [
            [
              "1.024 caracteres",
              "Especificação aberta, app e API",
              "Acima disso a skill é inválida",
            ],
            [
              "1.536 caracteres",
              "Claude Code (desde a 2.1.105), somando `when_to_use`",
              "O resto é cortado na lista",
            ],
            [
              "1% da janela do modelo",
              "Claude Code, para a lista inteira",
              "Somem as descrições das skills menos usadas",
            ],
          ],
        },
        {
          k: "texto",
          text: "Os dois últimos números são o padrão e podem ser mudados na configuração. O campo `when_to_use` só existe no Claude Code. Do corte sai uma regra de escrita: o uso principal vem na primeira frase. Do orçamento sai outra: quando a lista estoura, a skill continua lá, mas só com o nome. Uma skill rara, que ninguém usa há meses, é a primeira a ficar muda.",
        },
        {
          k: "pense",
          question:
            "Uma colega instalou um pacote com 60 skills para usar uma. As descrições das skills do Davi não mudaram uma letra. O que pode ter piorado para ele?",
          answer:
            "O espaço da lista é dividido entre todas. Se o pacote estourar o orçamento, as skills que o Davi menos usa perdem a descrição e param de abrir sozinhas. Quem pagou a conta foi quem não instalou nada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "quando-a-lista-estoura",
            kind: "numero",
            level: "pratica",
            title: "Quando a lista estoura",
            prompt:
              "Numa conta simplificada, a lista tem 6.000 caracteres para gastar. A empresa instalou 40 skills. Cada nome ocupa 25 caracteres e fica sempre. Cada descrição ocupa 300 e só entra inteira. Quantas skills ficam só com o nome?",
            answer: 24,
            tolerance: 0,
            unit: "skills",
            hints: [
              "Tire primeiro os 40 nomes. O que sobra é o espaço das descrições.",
              "Sobram 5.000 caracteres. Quantas descrições inteiras de 300 cabem aí? As outras ficam sem.",
            ],
            explain:
              "Os nomes levam 1.000 e sobram 5.000, que dão 16 descrições inteiras. As outras 24 skills estão instaladas e quase invisíveis. No Claude Code, `/doctor` estima o custo da lista e `/skill-doctor` mostra o que não está sendo usado. Encurtar descrições e desligar o que ninguém usa devolve voz às outras.",
          },
        },
      ],
    },
    {
      id: "o-que-faz-quando-e-a-fronteira",
      title: "O que faz, quando, e a fronteira",
      covers: ["ia-skill-gatilho-e-descricao--formula"],
      blocks: [
        {
          k: "texto",
          text: "Uma descrição boa responde a três perguntas, nesta ordem: o que ela entrega, quando usar, com as palavras de quem pede, e onde ela termina e a vizinha começa. A terceira só é necessária quando existe vizinha.",
        },
        {
          k: "comparacao",
          left: {
            title: "Fraca",
            verdict: "evite",
            text: "`Posso ajudar com textos de imóveis.` Laudo é texto de imóvel. Contrato também.",
          },
          right: {
            title: "Forte",
            verdict: "prefira",
            text: "`Escreve o anúncio de um imóvel para venda ou aluguel. Use quando pedirem anúncio, chamada ou texto para o site. Não use para vistoria nem contrato.`",
          },
        },
        {
          k: "texto",
          text: "Fale da skill, e não de você nem dela em primeira pessoa: `Escreve…`, `Revisa…`. Sobre as palavras, anote como as pessoas pedem de verdade. Ninguém ali digita `material publicitário imobiliário`. Digitam `faz o texto do 302`. Vale também citar a situação em que a pessoa precisa da skill sem dizer o assunto: `mesmo que só peçam para pôr o imóvel no site`.",
        },
        {
          k: "tabela",
          caption: "A mesma fórmula em três trabalhos",
          head: ["O que entrega", "Quando", "Fronteira"],
          rows: [
            [
              "Escreve a nota de versão a partir dos commits",
              "Pedirem changelog ou `o que mudou desde a 1.4`",
              "Não serve para mensagem de commit",
            ],
            [
              "Confere a conta do condomínio item por item",
              "Chegar o boleto do mês ou alguém estranhar o valor",
              "Não serve para negociar dívida",
            ],
            [
              "Transforma áudio de reunião em lista de tarefas",
              "Mandarem uma gravação e perguntarem quem faz o quê",
              "Não serve para transcrição completa",
            ],
          ],
        },
        {
          k: "texto",
          text: "Repare no que não está ali: passos, ferramentas usadas, elogios. A descrição só decide se a pasta abre. Como o trabalho é feito fica no corpo, que só pesa quando a skill entra.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-descricao-que-nao-escolhe",
            kind: "achar-linha",
            level: "aquecimento",
            title: "A descrição que não escolhe",
            prompt:
              "Cada linha é a descrição de uma skill de outra empresa. Marque as três com as quais o Claude não teria como decidir quando usar.",
            lang: "texto",
            code: `Revisa contrato de aluguel e aponta cláusula fora do padrão. Use antes de assinar.
Eu posso ajudar você com tudo o que envolve planilhas.
Calcula o reajuste anual. Use quando perguntarem do novo valor do aluguel.
Ferramenta completa para documentos.
Traduz e-mail de cliente. Use quando a mensagem vier em outra língua.
Usa a metodologia interna, versão 3.`,
            lines: [2, 4, 6],
            hints: [
              "Para cada uma, tente imaginar um pedido que deve abrir e um parecido que não deve.",
              "Uma das três nem diz o que entrega: fala de como trabalha.",
            ],
            explain:
              "`Tudo o que envolve planilhas` e `documentos` abraçam metade dos pedidos do dia, e `metodologia interna` não abraça nenhum. As outras três dizem o resultado e a hora.",
          },
        },
      ],
    },
    {
      id: "o-quase-acerto",
      title: "O quase acerto",
      covers: ["ia-skill-gatilho-e-descricao--frases-de-teste"],
      blocks: [
        {
          k: "texto",
          text: "Para saber se a descrição funciona, escreva pedidos. De 8 a 10 que devem abrir a skill e de 8 a 10 que não devem. O segundo grupo é o que ensina mais, e quase todo mundo o preenche errado, com pedidos sem relação nenhuma. `Que horas são em Tóquio?` nunca abriria a skill de anúncio, nem com a pior descrição do mundo.",
        },
        {
          k: "texto",
          text: "A frase que testa é o quase acerto: mesmas palavras, outra intenção. `Escreve o anúncio do sobrado` deve abrir. `O anúncio do sobrado saiu com a área errada?` não: quem pergunta isso quer uma resposta, e não um texto novo.",
        },
        {
          k: "lista",
          items: [
            "Copie pedidos reais, com abreviação, erro de digitação e nome de arquivo.",
            "Misture tamanhos: três palavras e um parágrafo inteiro.",
            "Inclua pedidos em que a ligação não é óbvia: `o dono do 302 quer ver gente interessada até sexta`.",
            "Não escreva o nome da skill na frase. Com ele, qualquer descrição passa.",
          ],
        },
        {
          k: "texto",
          text: "Mostre a lista a quem faz os pedidos e pergunte em que grupo cada frase fica. Quando duas pessoas discordam, o problema não é a descrição: o trabalho das skills ainda não está dividido.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-negativa-que-ensina",
            kind: "quiz",
            level: "pratica",
            title: "A negativa que ensina",
            prompt:
              "A skill em teste é a de anúncio. Marque as três frases que não devem abri-la e que valem a pena testar, porque são quase acertos.",
            options: [
              {
                text: "`descreve o estado da casa 12 na saída`",
                correct: true,
                feedback: "Fala em descrever uma casa, mas o leitor é o dono, e o texto é o laudo.",
              },
              {
                text: "`qual texto a gente usou no ap da praia?`",
                correct: true,
                feedback: "Tem texto e imóvel. O que falta é escrever algo.",
              },
              {
                text: "`converte 30 graus Celsius em Fahrenheit`",
                correct: false,
                feedback:
                  "Não deve abrir, e não abriria com descrição nenhuma. Acertar aqui não informa.",
              },
              {
                text: "`tira o anúncio da loja do centro do site`",
                correct: true,
                feedback: "Cita anúncio e site, e pede para retirar.",
              },
              {
                text: "`faz a chamada do studio pro portal`",
                correct: false,
                feedback: "Esta é um pedido de anúncio. Vai para o grupo das que devem abrir.",
              },
            ],
            hints: [
              "Duas perguntas por frase: ela deve abrir a skill? Se não, uma descrição ruim abriria?",
            ],
            explain:
              "Uma frase de teste vale quando a descrição pode errar nela. Temperatura não vale, e a chamada do studio está no grupo errado.",
          },
        },
      ],
    },
    {
      id: "tres-vezes-cada-frase",
      title: "Três vezes cada frase",
      covers: ["ia-skill-gatilho-e-descricao--taxa-de-acionamento"],
      blocks: [
        {
          k: "texto",
          text: "O mesmo pedido pode abrir a skill de manhã e não abrir à tarde. Por isso cada frase roda três vezes, sempre em sessão nova, e o que se anota é a taxa de acionamento: em quantas das três ela abriu. Metade é um corte razoável para começar. Uma frase que deve abrir passa quando a taxa chega à metade, e uma que não deve, quando fica abaixo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-ordem-da-medida",
            kind: "ordenar",
            level: "pratica",
            title: "A ordem da medida",
            prompt: "Coloque na ordem a medida de uma frase no Claude Code.",
            items: [
              "Copiar o projeto para uma pasta descartável",
              "Abrir nela uma sessão nova, com todas as skills ligadas",
              "Mandar a frase do jeito que a pessoa digitaria",
              "Procurar no registro uma chamada da ferramenta `Skill` com o nome certo",
              "Depois da terceira sessão, dividir os acionamentos por três",
            ],
            hints: [
              "O pedido vai ser executado de verdade, então o projeto precisa estar protegido antes.",
              "A conta é a última coisa: ela precisa das três sessões.",
            ],
            explain:
              "A cópia vem primeiro porque o Claude faz o que a frase pede. As outras skills ficam ligadas porque a disputa com elas faz parte da medida. E o que se conta é a chamada no registro. Perguntar `você abriria esta skill?` mede a opinião dele sobre si mesmo.",
          },
        },
        {
          k: "texto",
          text: "Dá para fazer isso por script, com `claude -p`, `--output-format stream-json --verbose` e um limite de voltas em `--max-turns`. São muitas execuções, vinte frases vezes três, e elas gastam o seu uso. Comece com uma passada por frase e repita só o que parece bom.",
        },
        {
          k: "codigo",
          lang: "bash",
          title: "Uma rodada de uma frase, para rodar no seu computador",
          code: `cd /tmp/copia-do-projeto
claude -p "faz a chamada do studio pro portal" \\
  --output-format stream-json --verbose \\
  --permission-mode dontAsk --max-turns 3 > rodada-1.jsonl
grep -c '"name":"Skill"' rodada-1.jsonl`,
          notes: [
            {
              from: 1,
              text: "Na cópia. O pedido é de verdade, e o Claude pode mexer em arquivos.",
            },
            {
              from: 4,
              text: "Sem ninguém para aprovar, ação não liberada é negada. Três voltas costumam bastar para ver se a skill foi chamada, e o corte no fim é esperado.",
            },
            {
              from: 5,
              text: "Conta as linhas em que a ferramenta foi chamada. Abra uma delas e confira o nome da skill, porque pode ter sido a vizinha.",
            },
          ],
        },
        {
          k: "texto",
          text: "Não acrescente `--bare` para ganhar tempo: nesse modo o Claude não recebe a lista de skills, e a taxa dá zero para qualquer descrição. A documentação avisa que ele deve virar o padrão do `claude -p` numa versão futura. Se um dia tudo der zero, olhe isso primeiro.",
        },
        {
          k: "aviso",
          tone: "dica",
          title: "Não abriu com `leia este PDF`?",
          text: "Pode estar certo. Pedido de um passo o Claude resolve com as ferramentas que já tem, sem consultar skill. Teste com um pedido em que as instruções façam falta.",
        },
      ],
    },
    {
      id: "acertar-o-teste-e-errar-o-uso",
      title: "Acertar o teste e errar o uso",
      covers: ["ia-skill-gatilho-e-descricao--ajustar-sem-decorar"],
      blocks: [
        {
          k: "texto",
          text: "Uma frase falhou. O conserto fácil é colar na descrição a palavra que faltou. Faça isso cinco vezes e a descrição vira uma lista de sinônimos: acerta todas as frases que você já viu e passa a abrir em pedidos que não são dela. Pergunte outra coisa: que intenção a descrição não cobre? Escreva a intenção.",
        },
        {
          k: "comparacao",
          left: {
            title: "Colou a palavra",
            verdict: "evite",
            text: "Falhou `divulga o galpão da br`. Entrou na descrição: `texto, chamada, legenda, divulga, descreve, galpão, casa, ap`.",
          },
          right: {
            title: "Descreveu a intenção",
            verdict: "prefira",
            text: "Falhou a mesma frase. Entrou: `quando alguém quiser atrair interessados para um imóvel vago, mesmo sem dizer anúncio`.",
          },
        },
        {
          k: "texto",
          text: "Para perceber quando você decorou, separe cerca de 40% das frases, com as duas espécies, e não olhe para elas enquanto ajusta. No fim, elas escolhem a versão.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "qual-versao-fica",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Qual versão fica",
            prompt:
              "O Davi mediu três versões da descrição do anúncio. Os números foram inventados para a aula. A `C` ganhou, uma por uma, as palavras das frases que falhavam. Complete as três linhas e rode:\n- `corte`: em quantas das 3 rodadas a skill precisa abrir para contar como acionada, com a regra da metade;\n- `versao`: a que você usaria;\n- `roubadas`: os números das frases reservadas que a `C` abre sem dever.",
            setup: `FRASES = [
    (1, "escreve o texto do 302 pro site", True, (3, 3, 3)),
    (2, "anuncio do sobrado da vila nova", True, (3, 3, 3)),
    (3, "por a casa 7 pra alugar, faz a chamada", True, (1, 2, 3)),
    (4, "texto de venda da cobertura", True, (0, 2, 3)),
    (5, "legenda das fotos do studio pro portal", True, (2, 3, 3)),
    (6, "divulga o galpao da br", True, (1, 1, 3)),
    (7, "laudo de saida do 302", False, (0, 0, 0)),
    (8, "confere o condominio do 302", False, (0, 1, 0)),
    (9, "o anuncio do sobrado saiu com erro?", False, (1, 0, 1)),
    (10, "resume o contrato da casa 7", False, (0, 0, 0)),
    (11, "que fotos faltam do studio?", False, (0, 0, 0)),
    (12, "ha quanto tempo a cobertura esta no site?", False, (0, 0, 0)),
    (13, "faz um texto bonito pro ap da praia", True, (3, 3, 3)),
    (14, "bota o terreno da estrada velha no site", True, (1, 2, 1)),
    (15, "chamada curta pra loja do centro", True, (0, 2, 3)),
    (16, "refaz a descricao da casa 12, ninguem liga", True, (2, 3, 2)),
    (17, "descreve o estado da casa 12 na saida", False, (0, 0, 2)),
    (18, "qual texto usamos no ap da praia?", False, (0, 1, 0)),
    (19, "texto avisando o inquilino da vistoria", False, (1, 0, 3)),
    (20, "tira a loja do centro do site", False, (0, 0, 0)),
]
VERSOES = "ABC"


def numero(valor):
    try:
        return float(valor)
    except (TypeError, ValueError):
        return 99.0


def certa(frase, versao, corte):
    _, _, deve, rodadas = frase
    return (rodadas[VERSOES.index(versao)] >= numero(corte)) == deve


def placar(versao, corte, reservadas):
    grupo = [f for f in FRASES if (f[0] > 12) == reservadas]
    return sum(certa(f, versao, corte) for f in grupo), len(grupo)


def letra(versao):
    return str(versao).strip().upper()


def lista(valor):
    itens = valor if isinstance(valor, (list, tuple, set)) else [valor]
    return sorted({int(numero(n)) for n in itens})


def mostrar(corte, versao, roubadas):
    print("reservadas      deve abrir?  A B C  (de 3)")
    for n, texto, deve, r in FRASES[12:]:
        print(f"{n}. {texto}")
        print(f"                {'sim' if deve else 'não':11}  {r[0]} {r[1]} {r[2]}")
    print()
    for v in VERSOES:
        a, b = placar(v, corte, False), placar(v, corte, True)
        print(f"{v}: ajuste {a[0]} de {a[1]}, reservadas {b[0]} de {b[1]}")
    print("você usaria:", letra(versao) or "?")
    print("a C rouba:", lista(roubadas) or "?")
`,
            starter: `corte = 1
versao = "C"
roubadas = []

mostrar(corte, versao, roubadas)
`,
            solution: `corte = 2
versao = "B"
roubadas = [17, 19]

mostrar(corte, versao, roubadas)
`,
            tests: [
              {
                name: "o corte segue a regra da metade",
                hint: "Metade de 3 é 1,5. Quantas rodadas inteiras chegam lá?",
                expr: "1 < numero(corte) <= 2",
                expect: "True",
              },
              {
                name: "a versão escolhida é a que acerta mais frases que ninguém viu",
                hint: "Acerte o corte antes. Depois compare o placar das reservadas, e não o do ajuste.",
                expr: "letra(versao)",
                expect: "'B'",
              },
              {
                name: "as frases roubadas pela C estão na lista",
                hint: "Nas linhas que dizem `não`, veja a coluna C. Conta quem chegou ao corte.",
                expr: "lista(roubadas)",
                expect: "[17, 19]",
              },
            ],
            hints: [
              "Rode primeiro. Cada frase reservada mostra se deve abrir e quantas vezes abriu em A, B e C.",
              "A lista fica com os números entre colchetes, separados por vírgula: `roubadas = [13, 14]`.",
            ],
            explain:
              "A `C` gabarita o ajuste, 12 de 12, e acerta 5 das 8 reservadas. A `B` erra uma do ajuste e nenhuma reservada. As duas frases roubadas são de vistoria e falam em `texto` e `descreve`, palavras que a `C` engoliu. Com três rodadas e oito frases a diferença ainda pode ser sorte, então guarde as frases e rode de novo quando a descrição mudar.",
          },
        },
      ],
    },
    {
      id: "duas-skills-um-pedido",
      title: "Duas skills, um pedido",
      covers: ["ia-skill-gatilho-e-descricao--colisao"],
      blocks: [
        {
          k: "texto",
          text: "Quando duas skills disputam a mesma frase, há três saídas. Se os trabalhos são diferentes, escreva a fronteira nas duas descrições: numa só, a outra continua se oferecendo. Se o trabalho é o mesmo, junte. Se uma quase não é usada, desligue. Em `/skills` você escolhe entre ligada, só o nome, só por comando e desligada, sem editar o arquivo.",
        },
        {
          k: "texto",
          text: "A fronteira que resiste fala de intenção. Anúncio e laudo usam as mesmas palavras, então `não use quando houver apartamento` não serve. O que os separa é o momento e o leitor: um quer atrair quem ainda não mora, o outro registra o estado na entrega das chaves.",
        },
        {
          k: "comparacao",
          left: {
            title: "Fronteira por palavra",
            verdict: "evite",
            text: "`Não use quando falarem em apartamento, foto ou cômodo.` O pedido de anúncio tem as três.",
          },
          right: {
            title: "Fronteira por intenção",
            verdict: "prefira",
            text: "`Não use para registrar o estado do imóvel na entrada ou na saída do inquilino.` Diz o que a outra faz e em que hora.",
          },
        },
        {
          k: "texto",
          text: "Às vezes nem a fronteira resolve, porque o pedido serve mesmo às duas. `Descreve o apartamento` é assim. O melhor resultado aí é o Claude perguntar, e você pode escrever isso na descrição: `se não estiver claro para quem é o texto, pergunte`.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "fronteira-fusao-ou-desligar",
            kind: "associar",
            level: "pratica",
            title: "Fronteira, fusão ou desligar",
            prompt: "Quatro brigas entre skills da imobiliária. Ligue cada uma à saída.",
            pairs: [
              {
                left: "`anuncio-de-casa` e `anuncio-de-sala` têm os mesmos passos",
                right: "Juntar as duas numa só",
              },
              {
                left: "Anúncio e laudo respondem à mesma frase, com leitores diferentes",
                right: "Dizer nas duas onde uma termina e a outra começa",
              },
              {
                left: "`recibo-antigo` disputa com a nova, e o modelo de papel dela saiu de uso",
                right: "Desligar a que perdeu a função",
              },
              {
                left: "`enviar-proposta` abriu porque alguém só perguntou por uma proposta",
                right: "Deixar só para quando a pessoa digitar o comando",
              },
            ],
            hints: [
              "Compare os passos das duas. Passos iguais, trabalho igual.",
              "Uma das quatro age fora do computador. O problema dela não se resolve com palavras melhores.",
            ],
            explain:
              "Cada skill nova pode tirar pedidos de uma antiga. Quando instalar uma, rode de novo as frases das vizinhas, com a biblioteca inteira ligada.",
          },
        },
      ],
    },
    {
      id: "quem-pode-acionar",
      title: "Quem pode acionar",
      covers: ["ia-skill-gatilho-e-descricao--quem-aciona"],
      blocks: [
        {
          k: "texto",
          text: "Publicar, enviar e apagar são decisões suas. No Claude Code, `disable-model-invocation: true` no cabeçalho impede o Claude de abrir a skill por conta própria, e a descrição sai da lista. Ela roda quando você digita `/nome`. O preço é ter de lembrar que existe. O outro lado é `user-invocable: false`: some do seu menu e continua disponível para o Claude. Serve para conhecimento de fundo, que não é uma ação.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Um sublinhado desfaz a trava",
          text: "O Claude Code ignora campo que não conhece, sem mostrar erro. `disable_model_invocation`, com sublinhado, não existe, e a skill continua abrindo sozinha. Copie o nome da tabela oficial. Depois teste: peça com outras palavras e veja se ela fica quieta.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "a-trava-que-nao-trava",
            kind: "terminal",
            level: "pratica",
            title: "A trava que não trava",
            prompt:
              "São cinco skills em `.claude/skills/`. `grep -r '^description' .claude/skills` mostra o que cada uma faz. Edite com `nano` ou `sed` e deixe assim:\n- as duas que agem fora do computador só abrem por comando, com o campo escrito certo no cabeçalho;\n- `termos-do-cartorio`, que é conhecimento de fundo, fica fora do menu e disponível para o Claude;\n- as outras duas continuam como estão.",
            setup: {
              cwd: "/home/ana/imobiliaria",
              files: {
                [`${SKILLS}/anuncio-de-imovel/SKILL.md`]: skill(
                  "anuncio-de-imovel",
                  "Escreve o anúncio de um imóvel. Use quando pedirem texto para o site.",
                ),
                [`${SKILLS}/laudo-de-vistoria/SKILL.md`]: skill(
                  "laudo-de-vistoria",
                  "Escreve o laudo do estado do imóvel. Use na entrega das chaves.",
                ),
                [`${SKILLS}/publicar-anuncio/SKILL.md`]: skill(
                  "publicar-anuncio",
                  "Publica o anúncio aprovado no portal.",
                  "disable_model_invocation: true\n",
                ),
                [`${SKILLS}/avisar-inquilino/SKILL.md`]: skill(
                  "avisar-inquilino",
                  "Envia mensagem de texto para o celular do inquilino.",
                ),
                [`${SKILLS}/termos-do-cartorio/SKILL.md`]: skill(
                  "termos-do-cartorio",
                  "Explica os termos do cartório da cidade. Use ao ler matrícula ou escritura.",
                ),
              },
            },
            goals: [
              {
                name: "`publicar-anuncio` só abre por comando",
                hint: "O campo que está lá tem sublinhado. O nome oficial leva hífen, e o valor é `true`.",
                check: `${campo("publicar-anuncio", "disable-model-invocation", "sim")} && ! grep -q 'disable_model' ${SKILLS}/publicar-anuncio/SKILL.md && ${inteira("publicar-anuncio", "Publica")}`,
              },
              {
                name: "`avisar-inquilino` só abre por comando",
                hint: "Aqui o campo não existe. Ele entra em uma linha nova, antes dos três hifens que fecham o cabeçalho.",
                check: `${campo("avisar-inquilino", "disable-model-invocation", "sim")} && ${inteira("avisar-inquilino", "Envia")}`,
              },
              {
                name: "`termos-do-cartorio` sai do menu e o Claude ainda pode abrir",
                hint: "É o outro campo, `user-invocable`, com `false`.",
                check: `${campo("termos-do-cartorio", "user-invocable", "nao")} && ! ${campo("termos-do-cartorio", "disable-model-invocation", "sim")} && ${inteira("termos-do-cartorio", "Explica")}`,
              },
              {
                name: "anúncio e laudo continuam abrindo sozinhas",
                hint: "Escrever texto não publica nada. Essas duas não precisam de campo novo.",
                check: `! grep -Eq 'invocable|invocation' ${SKILLS}/anuncio-de-imovel/SKILL.md ${SKILLS}/laudo-de-vistoria/SKILL.md && ${inteira("anuncio-de-imovel", "Escreve")} && ${inteira("laudo-de-vistoria", "Escreve")}`,
              },
            ],
            solution: [
              "grep -r '^description' .claude/skills",
              "sed -i 's/disable_model_invocation/disable-model-invocation/' .claude/skills/publicar-anuncio/SKILL.md",
              "sed -i '/^description:/a disable-model-invocation: true' .claude/skills/avisar-inquilino/SKILL.md",
              "sed -i '/^description:/a user-invocable: false' .claude/skills/termos-do-cartorio/SKILL.md",
              "head -n 5 .claude/skills/*/SKILL.md",
            ],
            hints: [
              "Comece pelas descrições: quais verbos fazem algo chegar a outra pessoa?",
              "`sed -i '/^description:/a CAMPO: VALOR' ARQUIVO` cria uma linha logo depois da descrição.",
              "Confira com `head -n 5 .claude/skills/*/SKILL.md`: cada campo novo tem de aparecer antes do segundo `---`.",
            ],
            explain:
              "A trava de `publicar-anuncio` parecia estar lá e não valia nada. O corretor daqui só lê o arquivo. No Claude Code, abra uma sessão, peça `coloca esse anúncio no portal` e confirme que a skill não é aberta. Se a publicação depende também de um comando, uma regra de permissão segura o que a skill não segura.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "a-fronteira-entre-as-duas",
    kind: "texto",
    level: "desafio",
    title: "A fronteira entre as duas",
    prompt:
      "Escreva as duas descrições do Davi, cada uma depois do nome da skill e de dois-pontos:\n- comece pelo que ela entrega e siga com `Use quando`, contando a situação de quem pede: vender ou alugar numa, entrada ou saída do inquilino na outra;\n- termine com `Não use`, apontando para o trabalho da vizinha, nas duas;\n- fale da skill, sem `eu`, `posso ajudar` nem `ajuda com`;\n- não cole o pedido que falhou, o da rua das Acácias com base nas fotos.",
    starter: `anuncio-de-imovel: Posso ajudar com textos sobre apartamentos.

laudo-de-vistoria: Descreve imóveis com base nas fotos.
`,
    rules: [
      {
        name: "cada descrição começa pelo que a skill entrega",
        must: [
          `${ROTULO.anuncio}[^\\p{L}]*${PALAVRAS}${QUANDO}`,
          `${ROTULO.laudo}[^\\p{L}]*${PALAVRAS}${QUANDO}`,
        ],
        fix: "Depois do nome e dos dois-pontos, uma frase com o resultado, e só então `Use quando`. Vale para as duas.",
      },
      {
        name: "o `Use quando` do anúncio fala de vender ou alugar",
        must: [
          `${ANUNCIO}${QUANDO}${antesDoNao("laudo")}(?:vend|alug|loca[çr]|compr|divulg|site|portal)`,
        ],
        fix: "No anúncio, diga a situação de quem pede: quer pôr um imóvel à venda ou para alugar.",
      },
      {
        name: "o `Use quando` do laudo fala da entrada ou da saída",
        must: [
          `${LAUDO}${QUANDO}${antesDoNao("anuncio")}(?:entra|sa[ií]|devol|chave|mudan|desocup|entreg)`,
        ],
        fix: "No laudo, diga o momento: o inquilino entra ou sai, e as chaves mudam de mão.",
      },
      {
        name: "as duas dizem quando não usar, apontando para a vizinha",
        must: [
          `${ANUNCIO}${NAO_USE}${segue("laudo")}(?:laudo|vistoria|estado|devolu)`,
          `${LAUDO}${NAO_USE}${segue("anuncio")}(?:an[uú]nci|divulga|venda|vender|alugar|oferec|atrair|interessad|comprador|comprar|propagand|promov|captar|no site)`,
        ],
        fix: "A fronteira precisa estar nas duas: `Não use para…`, com o trabalho da outra.",
      },
      {
        name: "nada de `eu`, `posso ajudar` nem `ajuda com`",
        mustNot: ["\\beu\\b", "\\bposso\\b", "\\bajud(?:a|o|ar)\\b"],
        fix: "Comece com um verbo que diga o resultado: `Escreve…`, `Registra…`.",
      },
      {
        name: "o pedido que falhou não foi colado",
        mustNot: ["ac[aá]cias", "com base nas fotos"],
        fix: "Colar a frase resolve só aquela frase. Descreva a intenção de quem pede.",
      },
    ],
    model: `anuncio-de-imovel: Escreve o anúncio de um imóvel, com título e três parágrafos. Use quando alguém quiser vender ou alugar um imóvel e pedir anúncio, chamada ou texto para o site. Não use para laudo, vistoria nem para registrar o estado do imóvel.

laudo-de-vistoria: Registra o estado de cada cômodo, com os defeitos e a foto de cada um. Use quando o inquilino entrar ou sair e for preciso anotar como o imóvel está. Não use para anúncio nem texto de divulgação.
`,
    hints: [
      "Escreva primeiro as duas fronteiras. Elas dizem o que separa as skills, e o resto fica mais fácil.",
      "O pedido do Davi falava em descrever, apartamento e fotos, e as duas skills fazem isso. O que só o laudo tem é o momento.",
      "Um molde: `Registra o estado de… Use quando o inquilino… Não use para…`.",
    ],
    explain:
      "A forma está certa. Se a disputa acabou, só a medida diz: monte frases dos dois lados, rode cada uma três vezes com as duas skills ligadas e compare com as descrições antigas. Guarde algumas frases sem olhar. E o pedido `descreve o apartamento` continua ambíguo até para uma pessoa, então aceite que o Claude pergunte.",
  },
  recap: [
    "Nome e descrição pesam em toda sessão. Lista que estoura deixa as menos usadas só com o nome.",
    "O que entrega, quando usar, e a fronteira com a vizinha. O principal vem na primeira frase.",
    "A frase negativa boa é o quase acerto: mesmas palavras, outra intenção.",
    "Três sessões novas por frase, e conta a chamada no registro.",
    "Escolha a versão pelas frases que você não olhou.",
    "O que age fora do computador abre só por comando: `disable-model-invocation`, com hífen.",
  ],
};
