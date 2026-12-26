import type { Lesson } from "@/domain/lesson";

const ROTULOS = "elemento|o que acontece|tratamento|requisito|teste|dono|motivo|rever em|amea[çc]a";
/** Um campo preenchido, na mesma linha do rótulo ou na de baixo. Campo vazio não conta. */
const campo = (rotulo: string) =>
  `^[ \\t*-]*(?:${rotulo})[ \\t*]*:[\\s*-]*(?!(?:${ROTULOS})\\b)[^\\s*-]`;
/** O campo aparece preenchido pelo menos `n` vezes. */
const vezes = (n: number, rotulo: string) => `(?:${campo(rotulo)}[\\s\\S]*?){${n}}`;
/** Procura no requisito inteiro, mesmo em várias linhas, sem entrar no `teste:` que vem depois. */
const noRequisito = (palavras: string) =>
  `(?=(?:(?!teste[ \\t*]*:)[\\s\\S]){0,400}?(?:${palavras}))`;

export const lesson: Lesson = {
  topicId: "cs-modelagem-de-ameacas",
  opening:
    "Numa sexta, a farmácia do bairro entregou quarenta pedidos de um centavo. O código não tinha defeito: passou na revisão e nos testes, e nenhum scanner reclamou. O aplicativo somava o carrinho e mandava o total, e o servidor acreditava. Alguém percebeu e passou a mandar outro número. Em que dia dava para ter visto isso, e com que ferramenta?",
  goal: "No fim você acha no desenho de um sistema os pontos em que a confiança muda, escreve casos de abuso que viram teste e entrega um modelo de ameaças curto, com requisito, teste e dono.",
  chapters: [
    {
      id: "quatro-perguntas",
      title: "Quatro perguntas numa sala",
      covers: ["cs-modelagem-de-ameacas--quatro-perguntas"],
      blocks: [
        {
          k: "texto",
          text: "Dava para ver no dia do desenho, com um quadro branco. Uma falha de código costuma se consertar em poucas linhas. Uma falha de desenho está em como as partes combinaram de confiar umas nas outras, e aparece antes de existir código. Modelar ameaças é uma conversa de uma hora em torno de quatro perguntas. O método em volta delas pode mudar. Elas, não.",
        },
        {
          k: "tabela",
          caption: "As quatro perguntas e o que cada uma deixa na mesa",
          head: ["Pergunta", "O que sai dela"],
          rows: [
            ["No que estamos trabalhando?", "Um desenho com as partes e o que passa entre elas"],
            [
              "O que pode dar errado?",
              "Uma lista de ameaças, cada uma presa a uma parte do desenho",
            ],
            ["O que vamos fazer a respeito?", "Uma decisão por ameaça, com requisito e dono"],
            ["Fizemos um bom trabalho?", "Testes e alertas, e uma data para olhar de novo"],
          ],
        },
        {
          k: "texto",
          text: "Chame quem constrói, quem opera e quem atende o cliente. A pessoa do balcão sabe de fraudes que o time de código nunca imaginou. Ninguém ali precisa ser especialista em segurança. E escolha um pedaço que caiba numa hora: a função nova, e não o sistema inteiro.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "em-quem-o-servidor-acredita",
            title: "Em quem o servidor acredita?",
            level: "aquecimento",
            prompt:
              "Este é o pedido que o aplicativo da farmácia manda. A sessão da cliente já foi conferida, então o servidor sabe quem ela é, e ele tem o catálogo e a tabela de frete. Marque as linhas que o servidor deveria calcular ou buscar por conta própria, em vez de aceitar do celular.",
            lang: "json",
            code: `{
  "itens": [{ "produto": "soro", "quantidade": 2 }],
  "endereco": "Rua das Acácias, 40",
  "cupom": "BEMVINDO",
  "desconto_do_cupom": 500,
  "frete": 0,
  "total": 1,
  "observacao": "tocar a campainha",
  "cliente_id": 318,
  "perfil": "cliente"
}`,
            lines: [5, 6, 7, 9, 10],
            hints: [
              "Separe o que só a cliente sabe do que o servidor já sabe.",
              "Três linhas são dinheiro. As outras duas dizem quem ela é, e a sessão já respondeu isso.",
            ],
            explain:
              "Produto, quantidade, endereço, cupom e observação são escolhas da pessoa, e só ela pode dizer. O resto o servidor sabe melhor. Quem usa o aplicativo controla cada byte que ele envia, então `cliente_id` trocado vira compra na conta de outro, e `perfil` vira convite. Esses campos nem deveriam existir no pedido.",
          },
        },
      ],
    },
    {
      id: "o-desenho",
      title: "O desenho, e as linhas que importam",
      covers: ["cs-modelagem-de-ameacas--diagrama-e-fronteiras"],
      blocks: [
        {
          k: "texto",
          text: "O diagrama de fluxo de dados tem quatro peças: atores, que ficam fora do seu controle; processos, que são o seu código; armazenamentos; e os fluxos, que levam dado de um para o outro. Não desenhe classes nem telas. Desenhe por onde o dado anda.",
        },
        {
          k: "diagrama",
          caption: "A farmácia: em cima, o que você não controla",
          diagram: {
            type: "fluxo",
            direction: "vertical",
            nodes: [
              { id: "celulares", label: "Aplicativo", hint: "celulares" },
              { id: "pagamento", label: "Pagamento", hint: "outra empresa" },
              { id: "api", label: "API", hint: "seus servidores", accent: true },
              { id: "banco", label: "Banco", hint: "seus servidores" },
            ],
            edges: [
              { from: "celulares", to: "api" },
              { from: "pagamento", to: "api" },
              { from: "api", to: "banco" },
            ],
          },
        },
        {
          k: "texto",
          text: "Agora passe a caneta nas fronteiras de confiança: os lugares em que o dado sai do controle de um e entra no de outro. Cada fluxo que cruza uma fronteira pede as mesmas quatro conferências: quem está mandando, se chegou inteiro, se alguém leu no caminho e se quem mandou pode pedir aquilo.",
        },
        {
          k: "tabela",
          caption: "Os cinco fluxos da farmácia, e onde a caneta passa",
          head: ["Fluxo", "O que leva", "Cruza uma fronteira?"],
          rows: [
            ["Cliente para a API", "O pedido", "Sim: o celular é dela"],
            ["Entregador para a API", "Posição e foto", "Sim: o celular é dele"],
            ["Painel para a API", "Cancelar e editar", "Sim: no balcão, muita gente encosta"],
            ["Pagamento para a API", "Pago ou não pago", "Sim: é outra empresa"],
            ["API para o banco", "Tudo", "Não: os dois são seus, na mesma rede"],
          ],
        },
        {
          k: "texto",
          text: "Faça a conferência em voz alta com o fluxo do pagamento. Quem manda diz ser o provedor, só que qualquer um na internet pode chamar aquele endereço. Chegou inteiro, porque há TLS no caminho. Ninguém leu. E quem mandou pode marcar um pedido como pago? Só se provar quem é, e hoje nada prova. Em um minuto, sem abrir o código, você achou uma ameaça de verdade.",
        },
        {
          k: "texto",
          text: "O desenho mais útil é o verdadeiro, com o que incomoda. A cópia do banco que alguém baixa toda sexta para uma planilha é um fluxo. O aplicativo de mensagens em que o entregador recebe o endereço também. São sempre esses que faltam no diagrama bonito, e é neles que costuma estar o problema. Para um sistema maior, um programa ajuda a não esquecer nenhum.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "onde-a-confianca-muda",
            title: "Onde a confiança muda",
            level: "pratica",
            runtime: "python",
            prompt:
              "O desenho virou dado: `zonas` diz em que zona cada peça está, e cada fluxo tem `de`, `para`, `cifrado` e `autenticado`. Escreva:\n- `cruzam(fluxos, zonas)`: lista, na ordem original, dos fluxos entre zonas diferentes. Se uma das peças não está em `zonas`, o fluxo cruza: o que ninguém classificou não é de confiança.\n- `descobertos(fluxos, zonas)`: lista de textos `de -> para: falta X` para os fluxos que cruzam sem proteção, com X igual a `cifrar`, `autenticar` ou `cifrar e autenticar`.\n- `por_onde_comecar(fluxos, zonas)`: nome da peça que mais recebe fluxos que cruzam. Em empate, a primeira em ordem alfabética. Sem nenhum, `None`.",
            starter: `ZONAS = {
    "aplicativo": "cliente",
    "painel": "loja",
    "api": "servidores",
    "banco": "servidores",
    "pagamento": "fora",
}
FLUXOS = [
    {"de": "aplicativo", "para": "api", "cifrado": True, "autenticado": True},
    {"de": "api", "para": "banco", "cifrado": False, "autenticado": True},
    {"de": "pagamento", "para": "api", "cifrado": True, "autenticado": False},
    {"de": "banco", "para": "planilha", "cifrado": False, "autenticado": False},
]


def cruzam(fluxos, zonas):
    return fluxos


def descobertos(fluxos, zonas):
    return []


def por_onde_comecar(fluxos, zonas):
    return None


print(descobertos(FLUXOS, ZONAS))
print(por_onde_comecar(FLUXOS, ZONAS))
`,
            solution: `from collections import Counter

ZONAS = {
    "aplicativo": "cliente",
    "painel": "loja",
    "api": "servidores",
    "banco": "servidores",
    "pagamento": "fora",
}
FLUXOS = [
    {"de": "aplicativo", "para": "api", "cifrado": True, "autenticado": True},
    {"de": "api", "para": "banco", "cifrado": False, "autenticado": True},
    {"de": "pagamento", "para": "api", "cifrado": True, "autenticado": False},
    {"de": "banco", "para": "planilha", "cifrado": False, "autenticado": False},
]


def cruza(fluxo, zonas):
    origem, destino = zonas.get(fluxo["de"]), zonas.get(fluxo["para"])
    return origem is None or destino is None or origem != destino


def cruzam(fluxos, zonas):
    return [f for f in fluxos if cruza(f, zonas)]


def descobertos(fluxos, zonas):
    avisos = []
    for f in cruzam(fluxos, zonas):
        falta = []
        if not f["cifrado"]:
            falta.append("cifrar")
        if not f["autenticado"]:
            falta.append("autenticar")
        if falta:
            avisos.append(f"{f['de']} -> {f['para']}: falta {' e '.join(falta)}")
    return avisos


def por_onde_comecar(fluxos, zonas):
    contagem = Counter(f["para"] for f in cruzam(fluxos, zonas))
    if not contagem:
        return None
    return min(contagem, key=lambda nome: (-contagem[nome], nome))


print(descobertos(FLUXOS, ZONAS))
print(por_onde_comecar(FLUXOS, ZONAS))
`,
            setup: `_Z = {"app": "cliente", "loja": "balcao", "api": "servidores", "banco": "servidores"}


def _f(de, para, cifrado=True, autenticado=True):
    return {"de": de, "para": para, "cifrado": cifrado, "autenticado": autenticado}


def _nomes(fluxos):
    return [f["de"] + ">" + f["para"] for f in fluxos]
`,
            tests: [
              {
                name: "só entram os fluxos entre zonas diferentes, na ordem do desenho",
                expr: `_nomes(cruzam([_f("loja", "api"), _f("api", "banco"), _f("app", "api"), _f("banco", "api")], _Z))`,
                expect: "['loja>api', 'app>api']",
              },
              {
                name: "peça sem zona conta como fronteira, dos dois lados",
                hint: "`zonas.get(nome)` devolve `None` para quem não está no mapa. Duas peças desconhecidas dão `None` igual a `None`, e ainda assim o fluxo cruza.",
                expr: `_nomes(cruzam([_f("banco", "planilha"), _f("robo", "api"), _f("robo", "planilha")], _Z))`,
                expect: "['banco>planilha', 'robo>api', 'robo>planilha']",
              },
              {
                name: "diz o que falta em cada fluxo descoberto",
                hint: "Monte uma lista com o que falta e junte com `' e '.join(falta)`.",
                expr: `descobertos([_f("app", "api", False, True), _f("app", "api", True, False), _f("loja", "api", False, False)], _Z)`,
                expect:
                  "['app -> api: falta cifrar', 'app -> api: falta autenticar', 'loja -> api: falta cifrar e autenticar']",
              },
              {
                name: "fluxo protegido, ou dentro da mesma zona, não aparece",
                expr: `descobertos([_f("app", "api"), _f("api", "banco", False, False)], _Z)`,
                expect: "[]",
              },
              {
                name: "começa pela peça que mais recebe de fora",
                hint: "Conte o campo `para` só dos fluxos que cruzam. O que vem de dentro não conta.",
                expr: `por_onde_comecar([_f("app", "api"), _f("loja", "api"), _f("app", "loja"), _f("api", "banco"), _f("api", "banco"), _f("api", "banco")], _Z)`,
                expect: "'api'",
              },
              {
                name: "empate vai pela ordem alfabética, e sem fronteira devolve `None`",
                hint: "`min` com a chave `(-contagem, nome)` resolve os dois critérios.",
                expr: `[por_onde_comecar([_f("app", "loja"), _f("loja", "api")], _Z), por_onde_comecar([_f("api", "banco")], _Z), por_onde_comecar([], _Z)]`,
                expect: "['api', None, None]",
              },
            ],
            hints: [
              "Escreva primeiro uma função `cruza` para um fluxo só. As três se apoiam nela.",
              "Em `cruza`: se `zonas.get(...)` der `None` para qualquer um dos dois, já devolva `True`. Depois compare.",
              'Em `por_onde_comecar`, `Counter(f["para"] for f in cruzam(fluxos, zonas))` conta, e `min` com `(-contagem[n], n)` escolhe.',
            ],
            explain:
              "Sua primeira execução achou dois problemas da farmácia: o aviso de pagamento que ninguém confere e a planilha de sexta, que nem estava no mapa. O programa não entende o negócio. Ele só garante que nenhuma fronteira passe sem pergunta. E a API no topo da lista confirma onde a conversa deve começar.",
          },
        },
      ],
    },
    {
      id: "stride",
      title: "Seis perguntas para cada peça",
      covers: ["cs-modelagem-de-ameacas--stride"],
      blocks: [
        {
          k: "texto",
          text: "Diante do desenho, a sala costuma lembrar do ataque que saiu na notícia da semana. O STRIDE, criado na Microsoft, tira a conversa da moda: são seis tipos de ameaça, e cada um é o contrário de uma propriedade que você quer. Aponte para uma peça ou um fluxo e passe pelos seis.",
        },
        {
          k: "tabela",
          caption: "STRIDE em português",
          head: ["Letra", "Ameaça", "O que se perde", "A pergunta para a peça"],
          rows: [
            [
              "S",
              "Falsificar identidade",
              "Autenticação",
              "Alguém consegue se passar por outro aqui?",
            ],
            ["T", "Adulterar", "Integridade", "Dá para mudar o dado sem que se note?"],
            ["R", "Negar autoria", "Prova", "Se alguém disser que não foi ele, o que você mostra?"],
            ["I", "Vazar informação", "Sigilo", "Quem lê isto sem precisar?"],
            ["D", "Negar serviço", "Disponibilidade", "O que acontece com mil pedidos de uma vez?"],
            ["E", "Elevar privilégio", "Autorização", "Dá para fazer algo que não é do seu papel?"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "qual-das-seis",
            title: "Qual das seis?",
            level: "aquecimento",
            prompt:
              "A sala levantou seis cenas na farmácia. Ligue cada uma ao tipo. Algumas parecem caber em dois: escolha o que acontece primeiro.",
            pairs: [
              {
                left: "Um estranho avisa a API que o pedido foi pago",
                right: "S: falsificar identidade",
              },
              { left: "O carrinho chega com o item por um centavo", right: "T: adulterar" },
              {
                left: "O atendente cancela uma venda e diz que não foi ele",
                right: "R: negar autoria",
              },
              {
                left: "Com outro número no endereço, abre a compra do vizinho",
                right: "I: vazar informação",
              },
              { left: "Um robô reserva todo o estoque e nunca paga", right: "D: negar serviço" },
              { left: "Uma conta comum abre a tela do gerente", right: "E: elevar privilégio" },
            ],
            hints: [
              "Pergunte o que se perdeu em cada cena: identidade, integridade, prova, sigilo, disponibilidade ou papel.",
              "No aviso de pagamento, o dado até pode estar bem formado. O problema é quem mandou.",
            ],
            explain:
              "A classificação serve para achar, e não para arquivar. Se duas letras couberem, anote uma e siga: discutir a letra não protege ninguém. Repare que o robô do estoque não usa falha nenhuma. Ele usa o sistema como ele foi feito, e é sobre isso o próximo capítulo.",
          },
        },
        {
          k: "texto",
          text: 'Escreva cada ameaça como uma frase com começo e fim: quem faz, o que faz, em que peça, e o que perde quem. "Injeção" é um nome. "Alguém com uma conta comum lê o endereço dos outros clientes pela busca de pedidos" é uma ameaça, e já sugere o conserto e o teste. A frase genérica serve para qualquer sistema do mundo, e por isso não ajuda o seu.',
        },
        {
          k: "texto",
          text: 'Nem toda peça pede as seis. Num armazenamento, adulterar, vazar e parar são o que mais rende. Num ator externo, falsificar e negar. Num processo, todas. Passe rápido pelas que não se aplicam e escreva por quê em meia frase. E desconfie da premissa que ninguém disse em voz alta, como "o administrador é de confiança". Escreva-a também: no dia em que ela cair, você sabe o que rever.',
        },
      ],
    },
    {
      id: "pense-como-quem-abusa",
      title: "O caso de uso do avesso",
      covers: ["cs-modelagem-de-ameacas--casos-de-abuso-e-arvores"],
      blocks: [
        {
          k: "texto",
          text: "Um caso de uso conta o que a cliente quer: comprar soro e receber em casa. Um caso de abuso conta o que alguém quer às custas dela ou da loja. Comece pelo objetivo, escrito como a pessoa diria, e desça pelos caminhos. Isso é uma árvore de ataque. Cada folha é uma coisa concreta, que dá para tentar e dá para barrar.",
        },
        {
          k: "diagrama",
          caption: "Uma árvore pequena já mostra onde cortar",
          diagram: {
            type: "arvore",
            root: {
              label: "Pagar menos do que o pedido vale",
              children: [
                {
                  label: "Mexer no valor",
                  children: [
                    { label: "Mandar outro preço", accent: true },
                    { label: "Quantidade negativa num item" },
                  ],
                },
                {
                  label: "Abusar do desconto",
                  children: [
                    { label: "Repetir o cupom no mesmo pedido" },
                    { label: "Criar uma conta por cupom" },
                  ],
                },
                {
                  label: "Desfazer depois",
                  children: [{ label: "Contestar a compra já recebida" }],
                },
              ],
            },
          },
        },
        {
          k: "texto",
          text: "Leia a árvore perguntando o que cada folha exige de quem ataca: conhecimento, dinheiro, tempo, risco de ser pego. Mandar outro preço pede um celular e dez minutos. Contestar uma compra pede só coragem. Comece a cortar pela folha mais barata para o outro lado, porque é nela que a maioria vai tentar primeiro. E prefira o corte que derruba um galho inteiro ao que tira uma folha só.",
        },
        {
          k: "texto",
          text: "O galho de mexer no valor cai inteiro com uma decisão: o servidor confere a quantidade e calcula o preço. O de desfazer depois precisa de outra coisa, porque o pedido ali é perfeito. Quem contesta uma compra que recebeu se enfrenta com a foto da entrega e o código de confirmação. Nenhuma ferramenta de varredura acharia esse galho. Ele depende de saber como a loja funciona.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            id: "abusos-que-viram-teste",
            title: "Abusos que viram teste",
            level: "pratica",
            runtime: "python",
            prompt:
              "Agora você escreve os casos, e a plataforma os joga contra vários servidores: um certo e outros que esqueceram uma conferência cada. As regras da loja: produto e `preco` iguais aos do `CATALOGO` (em centavos), quantidade inteira de 1 a 10, cupom que exista em `CUPONS` e apareça uma vez só.\n- `abusos()` devolve uma lista de pedidos que o servidor certo recusa. Cada pedido quebra uma regra só, senão outra conferência o barra e o esquecimento não aparece.\n- `normais()` devolve pedidos legítimos que precisam passar, inclusive nos limites.\nUse os limites: quem erra uma regra costuma errar por um.",
            starter: `CATALOGO = {"soro": 700, "gaze": 450, "termometro": 3200}
CUPONS = {"BEMVINDO"}


def pedido(produto="soro", quantidade=1, preco=700, cupons=()):
    itens = [{"produto": produto, "quantidade": quantidade, "preco": preco}]
    return {"itens": itens, "cupons": list(cupons)}


def abusos():
    return [pedido(quantidade=-5, preco=1, cupons=["GRATIS"])]


def normais():
    return [pedido()]


print(len(abusos()), "abusos e", len(normais()), "normais")
`,
            solution: `CATALOGO = {"soro": 700, "gaze": 450, "termometro": 3200}
CUPONS = {"BEMVINDO"}


def pedido(produto="soro", quantidade=1, preco=700, cupons=()):
    itens = [{"produto": produto, "quantidade": quantidade, "preco": preco}]
    return {"itens": itens, "cupons": list(cupons)}


def abusos():
    return [
        pedido(preco=699),
        pedido(produto="ouro"),
        pedido(quantidade=0),
        pedido(quantidade=-1),
        pedido(quantidade=11),
        pedido(quantidade=1.5),
        pedido(cupons=["GRATIS"]),
        pedido(cupons=["BEMVINDO", "BEMVINDO"]),
    ]


def normais():
    return [pedido(quantidade=1), pedido(quantidade=10), pedido(cupons=["BEMVINDO"])]


print(len(abusos()), "abusos e", len(normais()), "normais")
`,
            setup: `_CAT = {"soro": 700, "gaze": 450, "termometro": 3200}
_CUP = {"BEMVINDO"}


def _recusa(p, minimo=1, maximo=10, fracao=False, preco=True, produto=True, existe=True, repete=False, cupom=True):
    """O servidor. Cada parâmetro trocado é uma conferência que alguém esqueceu ou errou."""
    try:
        for i in p["itens"]:
            q, conhecido = i["quantidade"], i["produto"] in _CAT
            if not conhecido:
                if produto:
                    return True
            elif preco and i["preco"] != _CAT[i["produto"]]:
                return True
            if isinstance(q, bool) or not isinstance(q, (int, float)):
                return True
            if not fracao and q != int(q):
                return True
            if (minimo is not None and q < minimo) or (maximo is not None and q > maximo):
                return True
        c = p["cupons"]
        if c and not cupom:
            return True
        if existe and any(x not in _CUP for x in c):
            return True
        return not p["itens"] or (not repete and len(set(c)) != len(c))
    except (KeyError, TypeError, ValueError):
        return True


def _quebradas(p):
    """Os nomes das regras da loja que este pedido desobedece."""
    regras = set()
    for i in p.get("itens", []):
        q, produto = i.get("quantidade"), i.get("produto")
        if produto not in _CAT:
            regras.add("produto")
        elif i.get("preco") != _CAT[produto]:
            regras.add("preco")
        if type(q) not in (int, float) or not 1 <= q <= 10 or q != int(q):
            regras.add("quantidade")
    c = list(p.get("cupons", []))
    if any(x not in _CUP for x in c):
        regras.add("cupom que existe")
    if len(set(c)) != len(c):
        regras.add("cupom repetido")
    return regras


def _pega(**erro):
    """Algum abuso passa neste servidor errado, sendo recusado pelo certo?"""
    return any(_recusa(p) and not _recusa(p, **erro) for p in abusos())
`,
            tests: [
              {
                name: "nenhum abuso quebra duas regras de uma vez",
                hint: "São cinco regras: produto, preço, quantidade, cupom que existe e cupom sem repetir. Mude um argumento por pedido.",
                expr: "[len(_quebradas(p)) for p in abusos() if len(_quebradas(p)) > 1]",
                expect: "[]",
              },
              {
                name: "o servidor certo recusa todos os abusos",
                hint: "Um dos seus pedidos é legítimo. Confira os limites: 1 e 10 são permitidos.",
                expr: "len(abusos()) > 0 and all(_recusa(p) for p in abusos())",
                expect: "True",
              },
              {
                name: "algum abuso derruba o servidor que acredita no preço do celular",
                hint: "Um pedido em que só o `preco` está errado. Todo o resto certo.",
                expr: "_pega(preco=False)",
                expect: "True",
              },
              {
                name: "algum abuso derruba o servidor que aceita quantidade zero",
                hint: "Quem escreveu `quantidade < 0` esqueceu um número. Qual?",
                expr: "_pega(minimo=0)",
                expect: "True",
              },
              {
                name: "algum abuso derruba o servidor que deixa passar onze",
                hint: "O erro por um: `> 11` no lugar de `> 10`. Só um valor mostra a diferença.",
                expr: "_pega(maximo=11)",
                expect: "True",
              },
              {
                name: "algum abuso derruba o servidor que aceita quantidade quebrada",
                hint: "A regra diz quantidade inteira. Experimente um valor entre 1 e 10 que não seja.",
                expr: "_pega(fracao=True)",
                expect: "True",
              },
              {
                name: "algum abuso derruba o servidor que aceita produto fora do catálogo",
                expr: "_pega(produto=False)",
                expect: "True",
              },
              {
                name: "algum abuso derruba quem aceita cupom inventado, e outro, quem aceita cupom repetido",
                hint: "São dois pedidos. No repetido, use um cupom que existe.",
                expr: "[_pega(existe=False), _pega(repete=True)]",
                expect: "[True, True]",
              },
              {
                name: "os pedidos normais passam no servidor certo",
                expr: "len(normais()) > 0 and not any(_recusa(p) for p in normais())",
                expect: "True",
              },
              {
                name: "e algum normal reclama do servidor que aperta demais",
                hint: "Um servidor recusa a partir de 10, outro recusa 1 e outro recusa todo cupom. Ponha um pedido legítimo em cada limite.",
                expr: "[any(_recusa(p, **e) for p in normais()) for e in ({'maximo': 9}, {'minimo': 2}, {'cupom': False})]",
                expect: "[True, True, True]",
              },
            ],
            hints: [
              "O pedido de exemplo quebra três regras de uma vez, e por isso não pega nenhum servidor. Separe em três.",
              "A função `pedido` já nasce legítima. Mude um argumento por vez: `pedido(preco=1)`, `pedido(quantidade=0)`.",
              "Para os limites: 0 e 11 nos abusos, 1 e 10 nos normais. Falta a quantidade quebrada, o produto inventado e os dois casos de cupom.",
            ],
            explain:
              "Você escreveu os testes que a farmácia não tinha. Todos os que ela tinha eram de pedido que dá certo. Um abuso por caso diz exatamente qual conferência sumiu, no dia em que alguém mexer no código. E os normais protegem do outro erro, a regra tão apertada que a cliente honesta desiste.",
          },
        },
      ],
    },
    {
      id: "o-dado-das-pessoas",
      title: "A ameaça que não parece ataque",
      covers: ["cs-modelagem-de-ameacas--privacidade-no-desenho"],
      blocks: [
        {
          k: "texto",
          text: "O STRIDE pergunta o que um invasor faz com o sistema. Falta perguntar o que o próprio sistema faz com as pessoas. O histórico da farmácia sabe quem toma antidepressivo. Um relatório de vendas por rua, numa rua de cinco casas, aponta uma família. Ninguém invadiu nada.",
        },
        {
          k: "texto",
          text: "O LINDDUN é o primo do STRIDE para privacidade, com sete tipos de ameaça: ligar dados entre si, identificar alguém, deixar a pessoa sem poder negar algo, detectar que ela está ali, divulgar ou coletar demais, não informar nem dar controle, e não cumprir normas. Repare no terceiro: aqui, a prova que o STRIDE queria guardar vira o problema.",
        },
        {
          k: "texto",
          text: "Experimente com o telefone do entregador. A cliente liga para avisar que o portão quebrou, e isso é útil. Na semana seguinte, o número continua no celular dela. Nenhuma das seis letras do STRIDE reclama. O LINDDUN reclama, porque o dado passou a servir para outra coisa. Uma ligação feita por dentro do aplicativo resolve o portão e não entrega o número de ninguém.",
        },
        {
          k: "texto",
          text: "No Brasil, a LGPD transforma parte disso em obrigação. O princípio da necessidade, no artigo 6º, limita o tratamento ao mínimo para a finalidade. O artigo 46 pede medidas técnicas e administrativas para proteger o dado. E dado de saúde é dado sensível, com regras mais duras. No desenho, isso vira quatro perguntas por campo: para que serve, quem vê, por quanto tempo fica e o que acontece se eu não pedir. O dado que você não coletou não vaza.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "o-campo-que-sobra",
            title: "O campo que sobra",
            level: "pratica",
            prompt:
              "O time listou o que o aplicativo vai guardar para vender e entregar produtos sem receita. Marque as linhas que não passam na necessidade: coleta sem uso na entrega, ou prazo maior do que o motivo pede.",
            lang: "texto",
            code: `campo                    para que                        guarda por
nome                     chamar na porta                 enquanto a conta existir
endereco                 entregar                        enquanto a conta existir
telefone                 avisar que chegou               enquanto a conta existir
data_de_nascimento       talvez uma promoção             para sempre
agenda_de_contatos       convidar amigos no futuro       para sempre
posicao_do_entregador    mostrar no mapa                 até a entrega terminar
posicao_da_cliente       melhorar o aplicativo           para sempre
itens_comprados          nota fiscal e troca             o prazo que a lei fiscal pede
foto_da_entrega          resolver contestação            para sempre`,
            lines: [5, 6, 8, 10],
            hints: [
              "Procure motivo que começa com talvez, futuro ou melhorar.",
              "Uma das quatro tem um bom motivo e um prazo que não combina com ele.",
            ],
            explain:
              "Três campos existem por via das dúvidas. A foto é útil e tem dono, só que serve enquanto dá para contestar, e não para sempre. Repare na diferença entre as duas posições: a do entregador some quando a entrega acaba, e a da cliente nem precisa existir, porque ela já deu o endereço.",
          },
        },
      ],
    },
    {
      id: "decidir",
      title: "Cinco decisões valem mais que cem ameaças",
      covers: ["cs-modelagem-de-ameacas--priorizar-e-tratar"],
      blocks: [
        {
          k: "texto",
          text: "A sessão rende trinta ameaças. Ordene por duas perguntas: se acontecer, quanto dói? E quão fácil é, para quem? Alto, médio e baixo bastam, porque a discussão importa mais do que a nota. Depois, cada uma recebe um destino, e só há quatro.",
        },
        {
          k: "tabela",
          caption: "Quatro destinos para uma ameaça",
          head: ["Destino", "O que é", "Na farmácia"],
          rows: [
            [
              "Eliminar",
              "Tirar a parte que a torna possível",
              "O pedido deixa de ter o campo `total`",
            ],
            [
              "Reduzir",
              "Pôr um controle que dificulta ou limita",
              "Aviso de pagamento com HMAC conferido",
            ],
            [
              "Transferir",
              "Passar a responsabilidade a outro, por contrato",
              "O número do cartão fica só com o provedor",
            ],
            [
              "Aceitar",
              "Não fazer nada, sabendo",
              "Provedor fora do ar: a loja anota e cobra depois",
            ],
          ],
        },
        {
          k: "texto",
          text: 'Transferir não some com o problema: se o provedor vazar, o nome na notícia é o seu, então escreva o que continua com você. Aceitar é uma decisão respeitável quando tem dono, motivo e data. Sem os três, é esquecimento. E o que você vai reduzir precisa virar tarefa com critério de pronto. "Melhorar a segurança do link" ninguém termina. "O link de um pedido responde 404 para quem não é dono dele" termina na quinta.',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "um-centavo-nunca-mais",
            title: "Um centavo, nunca mais",
            level: "pratica",
            prompt:
              "Volte à sexta dos quarenta pedidos. Quatro propostas estão na mesa para a ameaça do valor trocado. Qual elimina a ameaça?",
            options: [
              {
                text: "Tirar preço e total do pedido e calcular tudo no servidor",
                correct: true,
                feedback:
                  "Sem o campo, não há o que adulterar. Sobra um teste: pedido com `total` a mais é ignorado ou recusado.",
              },
              {
                text: "Assinar o pedido no aplicativo, com uma chave guardada dentro dele",
                correct: false,
                feedback:
                  "A chave está no celular de quem ataca. Quem abre o aplicativo a encontra, e assina o valor que quiser.",
              },
              {
                text: "Avisar a gerente quando um pedido sair por menos da metade da média",
                correct: false,
                feedback:
                  "É detecção, e reduz o estrago. Bom como segunda camada. Quem mandar 60% do valor passa sem alarme.",
              },
              {
                text: "Esconder o campo no aplicativo e embaralhar o nome dele no JSON",
                correct: false,
                feedback:
                  "Atrasa em alguns minutos quem está olhando o tráfego. O servidor continua acreditando.",
              },
            ],
            hints: [
              "Eliminar é tirar a parte que torna a ameaça possível.",
              "Em três das propostas, o servidor ainda acredita em algo que vem do celular.",
            ],
            explain:
              "As outras três custam trabalho e deixam a confiança no lugar errado. Quando uma mudança de desenho apaga a ameaça, ela quase sempre sai mais barata do que o controle. É por isso que esta conversa vale mais antes do código.",
          },
        },
      ],
    },
    {
      id: "vivo",
      title: "Um modelo que alguém ainda lê em março",
      covers: ["cs-modelagem-de-ameacas--manter-vivo"],
      blocks: [
        {
          k: "texto",
          text: "O documento perfeito numa pasta esquecida não protege ninguém. Guarde o modelo ao lado do código, em texto, numa página ou duas. Assim ele entra na mesma revisão que a mudança. E ligue cada ameaça tratada a algo que roda: um teste que falha se o controle sumir, ou um alerta que dispara se alguém tentar. A quarta pergunta, a do bom trabalho, passa a ter resposta todo dia.",
        },
        {
          k: "lista",
          items: [
            "Entrou um ator, um fornecedor ou um tipo de dado novo: reveja aquele pedaço do desenho.",
            "Um fluxo passou a cruzar uma fronteira, como um painel que ganhou acesso pela internet: reveja.",
            "Uma premissa caiu, ou um incidente aconteceu, aqui ou num sistema parecido: reveja.",
            "Mudou a cor do botão: não reveja nada, e ninguém vai odiar o processo.",
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "terminal",
            id: "que-ameaca-esta-sem-prova",
            title: "Que ameaça está sem prova?",
            level: "pratica",
            prompt:
              "O modelo da farmácia está em `docs/ameacas.txt`, uma ameaça por linha. A última coluna traz o nome do teste que prova o controle ou, para as aceitas, o dono e a data de revisão. Os testes estão na pasta `testes`. Hoje é 10 de março de 2026. Grave em `~/cobrar.txt` o código das ameaças que não se sustentam, um por linha:\n- a que cita um teste que não existe com aquele nome exato\n- a que cita um teste desligado, dentro de um comentário\n- a aceita cuja data de revisão já passou",
            setup: {
              cwd: "/srv/farmacia",
              files: {
                "/srv/farmacia/docs/ameacas.txt": `A1 | api | cliente manda o próprio preço | reduzir | teste_preco_vem_do_catalogo
A2 | api | cupom usado duas vezes | reduzir | teste_cupom
A3 | link | número do pedido adivinhado | reduzir | teste_link_de_outro_pedido
A4 | banco | cópia do banco lida por fora | reduzir | teste_copia_cifrada
A5 | painel | atendente cancela e nega | reduzir | teste_cancelamento_registrado
A6 | pagamento | provedor fora do ar | aceitar | Davi, 2026-06-30
A7 | entrega | foto mostra o número da casa | aceitar | Lia, 2026-01-31
`,
                "/srv/farmacia/testes/teste_pedido.py": `def teste_preco_vem_do_catalogo():
    assert comprar(preco=1).total == 700


def teste_cupom_inexistente():
    assert comprar(cupons=["GRATIS"]).recusado


def teste_link_de_outro_pedido():
    assert abrir(pedido=1043, como="vizinho").codigo == 404
`,
                "/srv/farmacia/testes/teste_banco.py": `def teste_copia_cifrada():
    assert not legivel(copia_de_hoje())
`,
                "/srv/farmacia/testes/teste_painel.py": `# desligado em fevereiro: falhava às vezes
# def teste_cancelamento_registrado():
#     assert registro(cancelar(71)).autor == "bia"


def teste_painel_abre():
    assert abrir("/painel", como="bia").codigo == 200
`,
              },
            },
            goals: [
              {
                name: "A lista tem as ameaças sem prova, e só elas",
                check:
                  '[ "$(grep -oiE "\\bA[0-9]+\\b" /home/ana/cobrar.txt | tr a-z A-Z | sort -u | xargs)" = "A2 A5 A7" ]',
                hint: "Procure cada nome com o parêntese junto: `grep -rn 'def teste_cupom(' testes`. Leia a linha inteira que volta, inclusive o começo dela.",
              },
              {
                name: "O modelo e os testes continuam como estavam",
                check:
                  "[ $(grep -c '' docs/ameacas.txt) = 7 ] && grep -q '^A2 .*teste_cupom$' docs/ameacas.txt && grep -q '^A7 .*2026-01-31$' docs/ameacas.txt && ! grep -rq 'def teste_cupom(' testes && grep -q '^# def teste_cancelamento_registrado' testes/teste_painel.py",
                hint: "Aqui você só aponta o que cobrar. Mudar o modelo para a lista ficar vazia é o contrário do trabalho.",
              },
            ],
            solution: [
              "cat docs/ameacas.txt",
              "grep -rn 'def teste_' testes",
              'for t in $(grep -o \'teste_[a-z_]*\' docs/ameacas.txt); do grep -rq "^def $t(" testes || grep "$t\\$" docs/ameacas.txt; done',
              "printf 'A2\\nA5\\nA7\\n' > ~/cobrar.txt",
            ],
            hints: [
              "Comece com `cat docs/ameacas.txt` e `grep -rn 'def teste_' testes`, e compare os nomes um a um.",
              "Existe um teste com nome parecido com o da A2, que confere outra coisa. E uma das linhas de `def` começa com `#`.",
              "Das duas aceitas, uma vence em junho e a outra venceu em janeiro.",
            ],
            explain:
              "Três buracos comuns: o teste que alguém renomeou, o que foi desligado por falhar às vezes e a decisão que venceu calada. O laço da solução cabe na verificação automática do projeto: se uma ameaça perde a prova, a mudança não entra. O modelo então cobra sozinho, e ninguém precisa lembrar dele.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "texto",
    id: "o-link-de-acompanhar",
    title: "O link de acompanhar a entrega",
    level: "desafio",
    prompt:
      "A farmácia vai lançar um link para acompanhar a entrega. A cliente manda para quem quiser, e a página abre sem login em `/entrega/1043`, em que 1043 é o número do pedido. Mostra nome completo, endereço, itens comprados e a posição do entregador no mapa, e fica no ar para sempre. A página pede os dados à API, que lê o banco. Escreva o modelo de ameaças desta função, com quatro blocos:\n- Três ameaças tratadas, cada uma com as linhas `elemento:`, `o que acontece:`, `tratamento:`, `requisito:`, `teste:` e `dono:`.\n- Uma ameaça aceita, com `elemento:`, `o que acontece:`, `tratamento: aceitar`, `motivo:`, `dono:` e `rever em:` com data.\n- Uma das ameaças é a de quem troca o número no endereço. Ao menos um requisito diminui o dado pessoal exposto.\nA plataforma só procura as partes. A qualidade você confere com as perguntas que aparecem depois.",
    starter: `AMEAÇA 1
elemento:
o que acontece:
tratamento:
requisito:
teste:
dono:

AMEAÇA 2

AMEAÇA 3

AMEAÇA ACEITA
elemento:
o que acontece:
tratamento: aceitar
motivo:
dono:
rever em:
`,
    rules: [
      {
        name: "Quatro ameaças, com elemento, o que acontece e tratamento",
        must: [vezes(4, "elemento"), vezes(4, "o que acontece"), vezes(4, "tratamento")],
        fix: "São quatro blocos: três tratadas e uma aceita. Em cada um, preencha `elemento:` com uma parte do sistema, `o que acontece:` e `tratamento:`.",
      },
      {
        name: "A troca do número no endereço está entre elas",
        must: [
          "troc|(?:mud|alter|modific|substitu|mex)\\w*[^\\n]{0,20}(?:n[úu]mero|d[íi]gito|1043)|adivinh|sequ[êe]nci|sequencial|enumer|percorr|varr|chut|incrementa|som(?:a|ar|ando) um|pr[óo]ximo n|digit(?:a|ar|ando|ou)\\b|\\b(?!1043|20\\d\\d)\\d{4}\\b|(?:outr[oa]s?|qualquer|v[áa]rios|todos os) (?:n[úu]mero|pedido|entrega|c[óo]digo)",
        ],
        fix: "Quem abre `/entrega/1043` consegue tentar 1044. Escreva o que essa pessoa vê.",
      },
      {
        name: "Um requisito e um teste para cada ameaça tratada",
        must: [vezes(3, "requisitos?"), vezes(3, "testes?")],
        fix: "Nas três tratadas, `requisito:` diz o que a página passa a fazer, e `teste:` diz o que você abre e o que espera ver.",
      },
      {
        name: "Ao menos um requisito diminui o dado pessoal exposto",
        must: [
          `requisitos?[ \\t*]*:${noRequisito("nome|endere[çc]o|\\bite[nm]|compra|rem[ée]dio|produto|posi[çc]|localiza|mapa|dado|\\brua\\b|telefone|link|p[áa]gina")}${noRequisito("\\bs[óo]\\b|apenas|somente|\\bsem\\b|n[ãa]o|\\bnem\\b|omit|ocult|escond|mascar|remov|\\btir|apag|deslig|expir|venc|encerr|morre|deix|\\bsom[ea]|\\bsai|\\bat[ée]\\b|ap[óo]s|depois|dura|enquanto|quando|primeir|bairro|parcial|aproxim|arredond|menos|m[íi]nimo|restri|limit|em vez|no lugar")}`,
        ],
        fix: "Olhe o que a página mostra hoje: nome completo, endereço, itens e posição, para sempre. O que ela pode deixar de mostrar, e a partir de quando?",
      },
      {
        name: "Dono nas quatro, e a aceita com motivo e data",
        must: [
          vezes(4, "don[oa]s?|respons[áa]vel"),
          "tratamento[ \\t*]*:\\s*[^\\n]*aceit",
          campo("motivo"),
          "rever em[ \\t*]*:\\s*(?=[^\\n]*(?:\\d|janeiro|fevereiro|mar[çc]o|abril|maio|junho|julho|agosto|setembro|outubro|novembro|dezembro))",
        ],
        fix: "Uma pessoa ou um time em cada `dono:`, e não todos. Na aceita, escreva por que não tratar agora e quando rever.",
      },
    ],
    model: `AMEAÇA 1
elemento: fluxo do navegador para a API, no endereço /entrega/1043
o que acontece: qualquer pessoa troca o número e lê nome, endereço e compras de outros clientes
tratamento: eliminar
requisito: o link usa um código sorteado de 128 bits, e o número do pedido não abre nada
teste: abrir /entrega/1043 e um código inventado, os dois respondem 404 iguais
dono: Davi, time da API

AMEAÇA 2
elemento: página de acompanhamento, aberta por quem recebeu o link
o que acontece: a cliente manda o link num grupo, e todos veem o que ela comprou e onde mora
tratamento: reduzir
requisito: a página mostra só o primeiro nome, o bairro e a previsão, sem itens e sem rua
teste: a resposta da API para o link não contém rua, número, sobrenome nem lista de itens
dono: Lia, produto

AMEAÇA 3
elemento: mapa com a posição do entregador
o que acontece: alguém acompanha o trajeto do entregador e descobre a rotina e a casa dele
tratamento: reduzir
requisito: a posição aparece só durante aquela entrega, e o link expira duas horas depois dela
teste: depois da entrega o mapa some, e passadas duas horas o link responde 404
dono: Rui, time do aplicativo

AMEAÇA ACEITA
elemento: página de acompanhamento
o que acontece: quem tem o link sabe que há uma entrega chegando naquele bairro
tratamento: aceitar
motivo: a cliente escolheu para quem mandar, e a página já não traz rua nem compras
dono: Lia, produto
rever em: 30/06/2026
`,
    hints: [
      "Siga o dado: quem abre o link, o que a página pede, o que a API devolve, por quanto tempo. Passe as seis letras do STRIDE em cada ponto.",
      "Há duas pessoas expostas nesta página, e só uma é a cliente. Quem mais aparece no mapa?",
      "Para o requisito, complete a frase: a página mostra só isto, para tal pessoa, até tal momento. O teste é a mesma frase, com o que você abre e o que espera ver.",
    ],
    explain:
      "Agora confira a qualidade, que a plataforma não vê. Cada ameaça acontece neste sistema, ou caberia em qualquer um? O teste falharia hoje, antes da correção? O dono sabe que é dono? Há uma ameaça do modelo de exemplo que quase ninguém escreve: o entregador também é uma pessoa, e o mapa mostrava onde ele termina o dia. Leve o seu texto para alguém do time e peça que aponte o que faltou. É assim que a sessão funciona.",
  },
  recap: [
    "No que estamos trabalhando, o que pode dar errado, o que vamos fazer, fizemos bem? O método muda, as perguntas ficam.",
    "Desenhe por onde o dado anda e marque onde a confiança muda. Todo fluxo que cruza merece pergunta.",
    "O servidor calcula o que ele sabe. Do cliente, aceite só o que só ele pode dizer.",
    "Cada caso de abuso quebra uma regra e vira um teste. Cuide também do pedido honesto no limite.",
    "Eliminar, reduzir, transferir ou aceitar: toda ameaça tem um destino, um dono e, se aceita, uma data.",
    "O modelo mora com o código e perde a validade quando a fronteira muda.",
  ],
};
