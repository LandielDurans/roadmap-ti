import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-busca-lexical-e-hibrida",
  opening:
    "O técnico está na frente da prensa parada, com `AL-107` piscando no painel. Ele digita o código na busca do manual, que a equipe acabou de trocar por uma busca por sentido. Vêm cinco páginas sobre alarmes, todas bem escritas. Nenhuma fala do AL-107. Com o Ctrl+F do PDF antigo, ele teria achado em dois segundos.",
  goal: "No fim você prepara texto em português sem estragar os códigos, calcula o BM25 em Python, junta duas buscas numa lista só e mostra, por tipo de pergunta, se a junção compensa.",
  chapters: [
    {
      id: "lista-por-palavra",
      title: "Uma lista para cada palavra",
      covers: ["ia-busca-lexical-e-hibrida--indice-invertido"],
      blocks: [
        {
          k: "texto",
          text: "Livro técnico costuma ter um índice remissivo no fim: a palavra e as páginas em que ela aparece. A busca lexical usa a mesma ideia, com todas as palavras do acervo. Esse é o índice invertido. Em vez de ir do documento para as palavras, ele vai da palavra para os documentos.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Um índice invertido",
          code: `trechos = {
    1: "AL-107 a prensa parou por falta de pressão",
    2: "limpe o sensor da prensa",
    3: "AL-110 temperatura alta no motor",
}

indice = {}
for id, texto in trechos.items():
    for palavra in texto.lower().split():
        indice.setdefault(palavra, set()).add(id)

print(indice["prensa"])
print(indice["al-107"])
print(indice.get("conserto"))`,
          notes: [
            {
              from: 10,
              text: "Um sistema de verdade guarda também quantas vezes a palavra aparece e em que posição.",
            },
            { from: 14, text: "Palavra que não está em trecho nenhum não tem lista." },
          ],
          output: "{1, 2}\n{1}\nNone",
        },
        {
          k: "texto",
          text: "É rápido porque a busca só abre as listas das palavras da pergunta. Se `al-107` está em três trechos de um milhão, ela lê três. E o limite aparece na última linha: quem pergunta por conserto não acha o trecho que fala em reparo. Para esse índice, palavra ausente é documento inexistente.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "palavra-por-palavra",
            kind: "prever",
            level: "aquecimento",
            title: "Quase a mesma pergunta",
            prompt:
              "A função devolve os trechos que têm todas as palavras pedidas. Escreva o que o programa imprime, com as listas entre colchetes.",
            lang: "python",
            code: 'indice = {"prensa": {1, 3, 4}, "óleo": {1, 2}, "troca": {2, 4}}\n\ndef buscar(palavras):\n    listas = [indice.get(p, set()) for p in palavras]\n    return sorted(set.intersection(*listas))\n\nprint(buscar(["prensa", "troca"]))\nprint(buscar(["prensa", "trocar"]))',
            accept: ["[4]\n[]"],
            hints: [
              "Na primeira busca, que número está nas duas listas?",
              "`trocar` não é uma chave do índice, então a lista dela é vazia. O que sobra da interseção com nada?",
            ],
            explain:
              "Uma letra a mais zerou o resultado. Para a pessoa, `troca` e `trocar` são a mesma coisa. Para o índice, são duas chaves sem relação. Exigir todas as palavras piora o efeito, e por isso muitos sistemas aceitam qualquer uma e deixam a ordenação decidir quem presta.",
          },
        },
      ],
    },
    {
      id: "preparar-o-texto",
      title: "Preparar o texto sem quebrar os códigos",
      covers: ["ia-busca-lexical-e-hibrida--analise-de-texto-em-portugues"],
      blocks: [
        {
          k: "texto",
          text: "Antes de entrar no índice, o texto passa por uma análise: vira minúscula, é cortado em palavras, perde as que não ajudam (`de`, `a`, `para`) e às vezes é reduzido ao radical, para `parou` e `parada` caírem na mesma lista. A pergunta passa pela mesma análise. Se os dois lados não forem tratados do mesmo jeito, nada se encontra.",
        },
        {
          k: "texto",
          text: "Os bancos já trazem essa análise pronta, e ela surpreende. Esta é a configuração `portuguese` do PostgreSQL 17 lendo o nosso manual.",
        },
        {
          k: "terminal",
          title: "psql: o que o banco guardou de verdade",
          lines: [
            { cmd: "SELECT to_tsvector('portuguese', 'AL-107 alarme da máquina');" },
            { out: " '-107':2 'al':1 'alarm':3 'máquin':5" },
            { cmd: "SELECT plainto_tsquery('portuguese', 'AL 107');" },
            { out: " 'al' & '107'" },
            { cmd: "SELECT to_tsvector('portuguese', 'manutenção manutenções');" },
            { out: " 'manutençã':1 'manutençõ':2" },
          ],
        },
        {
          k: "texto",
          text: "São três armadilhas em seis linhas. O hífen virou sinal de menos. Quem digita `AL-107` acha, porque a pergunta sofre o mesmo estrago e também vira `-107`. Quem digita `AL 107` ou `AL107` não acha nada. O acento ficou no radical, então quem digita `maquina` não acha `máquina`; a extensão `unaccent` resolve. E o plural de `manutenção` ganhou um radical diferente do singular. Nenhuma delas gera erro. Você só descobre olhando o que o banco guardou.",
        },
        {
          k: "comparacao",
          left: {
            title: "Consertar um lado só",
            verdict: "evite",
            text: "O acervo passa a guardar `al107`. A pergunta `AL-107` continua virando `al` e `-107`. Era a única grafia que funcionava, e agora ela também volta vazia.",
          },
          right: {
            title: "Uma função, dois usos",
            verdict: "prefira",
            text: "A mesma função analisa o trecho na indexação e a pergunta na busca. `AL-107`, `al 107` e `AL107` viram `al107` dos dois lados.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "analisar-texto",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "A análise do manual",
            prompt:
              'Complete `analisar(texto)`, que devolve a lista de termos:\n- Tudo em minúsculas e sem acento.\n- Código é um prefixo conhecido (`al`, `nr` ou `ts`) e um número, com hífen, espaço ou nada no meio. Ele vira um termo só: `AL-107`, `al 107` e `AL107` viram `al107`.\n- Ponto entre algarismos fica, como em `f41.1`.\n- As palavras de `VAZIAS` saem.\nJá existem `sem_acento(texto)`, a tupla `PREFIXOS = ("al", "nr", "ts")` e o conjunto `VAZIAS`.',
            setup: `import unicodedata

PREFIXOS = ("al", "nr", "ts")
VAZIAS = {"a", "o", "as", "os", "e", "de", "da", "do", "das", "dos", "em", "no", "na", "por", "para", "com"}


def sem_acento(texto):
    partes = unicodedata.normalize("NFD", texto)
    return "".join(c for c in partes if unicodedata.category(c) != "Mn")
`,
            starter: `import re


def analisar(texto):
    # este corte quebra AL-107 em dois termos
    return re.findall(r"[a-z0-9]+", texto.lower())


print(analisar("AL-107: a máquina parou por falta de pressão."))
print(analisar("al 107"))
`,
            solution: `import re


def analisar(texto):
    texto = sem_acento(texto.lower())
    codigo = r"\\b(" + "|".join(PREFIXOS) + r")[- ]?(\\d+)"
    texto = re.sub(codigo, r"\\1\\2", texto)
    termos = re.findall(r"[a-z0-9]+(?:(?<=\\d)\\.\\d+)*", texto)
    return [t for t in termos if t not in VAZIAS]


print(analisar("AL-107: a máquina parou por falta de pressão."))
print(analisar("al 107"))
`,
            tests: [
              {
                name: "as três grafias do código dão o mesmo termo",
                hint: "Junte prefixo e número antes de cortar em palavras. O separador é opcional.",
                expr: '[analisar(t) for t in ("AL-107", "al 107", "AL107")]',
                expect: "[['al107'], ['al107'], ['al107']]",
              },
              {
                name: "os três prefixos valem",
                hint: "Monte a expressão com `PREFIXOS`, em vez de escrever um prefixo só.",
                expr: 'analisar("AL 3, NR-12 e TS 201")',
                expect: "['al3', 'nr12', 'ts201']",
              },
              {
                name: "acento e maiúscula não separam pergunta de documento",
                hint: "Tire o acento antes de cortar: `[a-z0-9]` não reconhece `á`, e a palavra sai em pedaços.",
                expr: 'analisar("MÁQUINA em manutenção")',
                expect: "['maquina', 'manutencao']",
              },
              {
                name: "`manual 12` não é um código",
                hint: "`al` também é o fim de `manual`. Exija que o prefixo comece a palavra, com `\\b`.",
                expr: 'analisar("Manual 12, prazo de 30 dias")',
                expect: "['manual', '12', 'prazo', '30', 'dias']",
              },
              {
                name: "o ponto de `F41.1` fica, e o ponto final da frase sai",
                hint: "O ponto só pertence ao termo quando há algarismo dos dois lados.",
                expr: 'analisar("CID F41.1 e NR-12.")',
                expect: "['cid', 'f41.1', 'nr12']",
              },
              {
                name: "em `pág.12` o ponto separa a palavra do número",
                hint: "Antes do ponto há uma letra. `(?<=\\d)` confere se o caractere anterior é um algarismo.",
                expr: 'analisar("Veja a pág.12")',
                expect: "['veja', 'pag', '12']",
              },
              { name: "texto vazio dá lista vazia", expr: 'analisar("")', expect: "[]" },
            ],
            hints: [
              "Faça em quatro passos, nesta ordem: minúscula sem acento, juntar os códigos, cortar em termos, tirar as palavras vazias.",
              '`re.sub(r"\\b(al|nr|ts)[- ]?(\\d+)", r"\\1\\2", texto)` junta o código. Monte a parte do meio com `"|".join(PREFIXOS)`.',
              'Para o corte, `re.findall(r"[a-z0-9]+(?:(?<=\\d)\\.\\d+)*", texto)` só aceita ponto entre algarismos: `(?<=\\d)` exige um antes dele, e `\\d+`, outro depois.',
            ],
            explain:
              "A lista de prefixos é o que impede `prazo de 30` de virar um código. Ela sai do seu acervo: normas, alarmes, modelos de peça. Um caminho comum é guardar os códigos num campo separado e procurar nele também. O teste de `manual 12` existe porque esse erro só aparece depois que alguém reclama.",
          },
        },
      ],
    },
    {
      id: "quem-vem-primeiro",
      title: "Quem vem primeiro",
      covers: ["ia-busca-lexical-e-hibrida--bm25-por-dentro"],
      blocks: [
        {
          k: "texto",
          text: "O índice diz quais trechos têm a palavra. Falta a ordem. Contar ocorrências não serve: um capítulo de 40 páginas ganharia sempre, e a palavra `prensa`, que está em quase tudo, pesaria tanto quanto `al107`. O BM25 corrige as duas coisas. Ele dá a cada termo da pergunta uma nota no documento e soma.",
        },
        {
          k: "lista",
          items: [
            "Termo raro vale mais. O peso, chamado de IDF, depende de em quantos documentos o termo aparece. Num acervo de 1.000, um termo que está em 3 pesa 5,66, e um que está em 800 pesa 0,22.",
            "Repetir ajuda cada vez menos. Quem controla a curva é `k1`. Aumente, e a repetição continua valendo por mais tempo.",
            "Documento longo é descontado, porque ele tem mais chance de conter qualquer palavra. Quem controla é `b`: com 0 o tamanho não conta, com 1 conta por inteiro.",
          ],
        },
        {
          k: "codigo",
          lang: "python",
          title: "Repetição e tamanho",
          code: `def parte(vezes, tamanho, media=100, k1=1.2, b=0.75):
    desconto = 1 - b + b * tamanho / media
    return vezes * (k1 + 1) / (vezes + k1 * desconto)


print("vezes  médio  longo")
for vezes in (1, 2, 5, 20):
    medio, longo = parte(vezes, 100), parte(vezes, 400)
    print(f"{vezes:5}  {medio:5.2f}  {longo:5.2f}")`,
          notes: [
            { from: 1, text: "`k1` em 1,2 e `b` em 0,75 são os padrões do Elasticsearch." },
            {
              from: 2,
              text: "Num documento de tamanho médio, o desconto é 1 e some da conta.",
            },
          ],
          output:
            "vezes  médio  longo\n    1   1.00   0.45\n    2   1.38   0.75\n    5   1.77   1.24\n   20   2.08   1.84",
        },
        {
          k: "texto",
          text: "O documento médio tem 100 termos, e o longo, 400. Desça pela coluna do médio: de 1 para 2 ocorrências a nota sobe quase 0,4. De 5 para 20, só 0,3, e ela nunca passa de 2,2, que é `k1` mais 1. Agora leia a primeira linha: a mesma ocorrência única vale menos da metade no documento longo.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "escreva-o-bm25",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "O BM25 inteiro",
            prompt:
              "Complete `pontuar(termos, doc, acervo, k1=1.2, b=0.75)`. `doc` é uma lista de termos, e `acervo` é a lista de todos os documentos, `doc` incluído. Para cada termo da pergunta, multiplique o peso `idf(termo, acervo)`, que já existe, pela parte da repetição e do tamanho mostrada acima. Devolva a soma. O tamanho de um documento é a quantidade de termos, e a média é a do acervo.",
            setup: `from math import log


def idf(termo, acervo):
    com = sum(termo in doc for doc in acervo)
    return log(1 + (len(acervo) - com + 0.5) / (com + 0.5))


def filtro(n, total=10):
    return ["filtro"] * n + ["outro"] * (total - n)


CURTO = "al107 falta de pressao".split()
LONGO = ("al107 " + "ajuste da prensa e limpeza do sensor " * 4).split()
PRENSA = "partida da prensa".split()
ACERVO = [CURTO, LONGO, PRENSA, "limpeza da prensa".split(), "descarte de oleo".split()]
`,
            starter: `def pontuar(termos, doc, acervo, k1=1.2, b=0.75):
    # por enquanto só conta ocorrências
    return sum(doc.count(t) for t in termos)


print(pontuar(["al107"], CURTO, ACERVO))
print(pontuar(["al107"], LONGO, ACERVO))
`,
            solution: `def pontuar(termos, doc, acervo, k1=1.2, b=0.75):
    media = sum(len(d) for d in acervo) / len(acervo)
    desconto = 1 - b + b * len(doc) / media
    total = 0.0
    for termo in termos:
        vezes = doc.count(termo)
        if vezes:
            total += idf(termo, acervo) * vezes * (k1 + 1) / (vezes + k1 * desconto)
    return total


print(pontuar(["al107"], CURTO, ACERVO))
print(pontuar(["al107"], LONGO, ACERVO))
`,
            tests: [
              {
                name: "o trecho curto e certeiro passa o longo",
                hint: "Os dois têm o termo uma vez. O que separa é o desconto pelo tamanho.",
                expr: '[round(pontuar(["al107"], d, ACERVO), 3) for d in (CURTO, LONGO)]',
                expect: "[1.114, 0.437]",
              },
              {
                name: "com `b` igual a 0 o tamanho não conta",
                hint: "Use o `b` que chegou por parâmetro, não 0.75 escrito na conta.",
                expr: '[round(pontuar(["al107"], d, ACERVO, b=0), 3) for d in (CURTO, LONGO)]',
                expect: "[0.875, 0.875]",
              },
              {
                name: "repetir ajuda cada vez menos",
                expr: '[round(pontuar(["filtro"], filtro(n), [filtro(n), filtro(0)]), 2) for n in (1, 2, 5)]',
                expect: "[0.69, 0.95, 1.23]",
              },
              {
                name: "com `k1` igual a 0 a repetição não conta",
                hint: "Use o `k1` que chegou por parâmetro, nos dois lugares da fórmula.",
                expr: '[round(pontuar(["filtro"], filtro(n), [filtro(n), filtro(0)], k1=0), 2) for n in (1, 5)]',
                expect: "[0.69, 0.69]",
              },
              {
                name: "dois termos achados somam as notas",
                hint: "Acumule com `+=` dentro do laço.",
                expr: 'round(pontuar(["partida", "prensa"], PRENSA, ACERVO) - pontuar(["partida"], PRENSA, ACERVO) - pontuar(["prensa"], PRENSA, ACERVO), 6) == 0',
                expect: "True",
              },
              {
                name: "termo raro pesa mais que termo comum",
                hint: "Multiplique cada termo pelo `idf` dele antes de somar.",
                expr: 'pontuar(["partida"], PRENSA, ACERVO) > pontuar(["prensa"], PRENSA, ACERVO)',
                expect: "True",
              },
              {
                name: "termo que não está no documento não soma nada",
                expr: 'pontuar(["partida", "motor"], PRENSA, ACERVO) == pontuar(["partida"], PRENSA, ACERVO)',
                expect: "True",
              },
            ],
            hints: [
              "Calcule a média e o desconto uma vez só, antes do laço. Eles não dependem do termo.",
              "Dentro do laço, `vezes = doc.count(termo)`. A conta é a da função `parte`, multiplicada por `idf(termo, acervo)`.",
              "`total += idf(termo, acervo) * vezes * (k1 + 1) / (vezes + k1 * desconto)`",
            ],
            explain:
              "É a mesma fórmula que a Elastic publica para o Elasticsearch. A diferença para um servidor é de velocidade: ele guarda a contagem e o tamanho no índice, em vez de contar a cada pergunta. Antes de mexer em `k1` e `b`, olhe a análise de texto. Código quebrado causa muito mais estrago que parâmetro fora do ponto.",
          },
        },
      ],
    },
    {
      id: "cada-banco-conta",
      title: "Cada banco conta de um jeito",
      covers: ["ia-busca-lexical-e-hibrida--ferramentas-e-suas-pontuacoes"],
      blocks: [
        {
          k: "tabela",
          caption: "O que cada ferramenta calcula",
          head: ["Ferramenta", "Pontuação", "Cuidado"],
          rows: [
            [
              "Elasticsearch",
              "BM25 por padrão",
              "O analisador padrão não é o de português: configure",
            ],
            [
              "SQLite com FTS5, o módulo de busca por palavra",
              "`bm25()`, com `k1` e `b` fixos em 1,2 e 0,75",
              "A nota vem negativa: menor é melhor",
            ],
            [
              "PostgreSQL, `ts_rank`",
              "Frequência dos termos no documento",
              "Não sabe se o termo é raro no acervo",
            ],
            [
              "PostgreSQL, `ts_rank_cd`",
              "Frequência e proximidade entre os termos",
              "Também ignora a raridade",
            ],
          ],
        },
        {
          k: "texto",
          text: "O SQLite é o melhor lugar para começar: vem com o Python e não precisa de servidor. O programa abaixo roda na sua máquina. No editor desta página ele não roda, porque o módulo `sqlite3` fica de fora.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "O manual no SQLite",
          code: `import sqlite3

banco = sqlite3.connect(":memory:")
banco.execute("CREATE VIRTUAL TABLE manual USING fts5(id UNINDEXED, texto)")
banco.executemany(
    "INSERT INTO manual VALUES (?, ?)",
    [
        ("prensa", "AL-107: a prensa parou por falta de pressão no óleo."),
        ("sensor", "Alarme de sensor: limpe a lente e reinicie a prensa."),
        ("motor", "AL-110: temperatura alta no motor da prensa."),
        ("nr12", "A NR-12 exige proteção nas máquinas."),
        ("rotina", "Manutenções da máquina são feitas aos sábados."),
    ],
)


def buscar(consulta):
    return banco.execute(
        "SELECT id, round(bm25(manual), 2) FROM manual"
        " WHERE manual MATCH ? ORDER BY bm25(manual)",
        (consulta,),
    ).fetchall()


for consulta in ['"AL-107"', "maquina", "manutenção", "AL-107"]:
    try:
        print(consulta, buscar(consulta))
    except sqlite3.OperationalError as erro:
        print(consulta, "erro:", erro)`,
          notes: [
            { from: 4, text: "`UNINDEXED` guarda o id sem procurar dentro dele." },
            { from: 20, text: "Ordem crescente, porque a melhor nota é a mais negativa." },
            { from: 25, text: "O primeiro tem aspas dentro do texto; o último, não." },
          ],
          output:
            "\"AL-107\" [('prensa', -0.99)]\nmaquina [('rotina', -1.19)]\nmanutenção []\nAL-107 erro: no such column: 107",
        },
        {
          k: "texto",
          text: "O FTS5 tira o acento sozinho, e `maquina` achou `máquina`. Já `manutenção` não achou `Manutenções`, porque ele não traz radical para português. E veja a última linha: sem aspas, o hífen faz parte da linguagem de consulta, e o banco procurou uma coluna chamada `107`. Se a caixa de busca do seu site passa o texto direto para o `MATCH`, um código com hífen derruba a página. Ponha cada termo entre aspas duplas, dobrando as que a pessoa tiver digitado.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ordem-trocada",
            kind: "achar-linha",
            level: "pratica",
            title: "Os piores primeiro",
            prompt:
              "Esta consulta no SQLite acha os trechos certos e mostra os cinco menos relevantes. Marque a linha com o defeito.",
            lang: "sql",
            code: 'SELECT id, bm25(manual) AS nota\nFROM manual\nWHERE manual MATCH \'"alarme" OR "sensor"\'\nORDER BY nota DESC\nLIMIT 5;',
            lines: [4],
            hints: [
              "Que sinal tem a nota do FTS5 nos resultados acima?",
              "Entre -0,2 e -3,1, qual é o melhor para o SQLite? E qual o `DESC` põe na frente?",
            ],
            explain:
              "Em quase todo sistema a nota maior é a melhor, e o `DESC` sai no automático. No FTS5 é `ORDER BY nota`, ou `ORDER BY rank`, que faz o mesmo e costuma ser mais rápido. Esse erro passa despercebido quando a busca devolve menos de cinco trechos: todos aparecem, só que de trás para a frente.",
          },
        },
      ],
    },
    {
      id: "juntar-as-listas",
      title: "Juntar as duas listas",
      covers: [
        "ia-busca-lexical-e-hibrida--fusao-rrf",
        "ia-busca-lexical-e-hibrida--quando-cada-uma-ganha",
      ],
      blocks: [
        {
          k: "tabela",
          caption: "Quem costuma acertar cada tipo de pergunta",
          head: ["Pergunta", "Lexical", "Vetorial"],
          rows: [
            ["`AL-107`, peça 7731, artigo 7º", "Acerta", "Traz vizinhos parecidos"],
            ['"A máquina não liga"', "Só se o trecho usar essas palavras", "Acerta"],
            ["Nome de pessoa ou de fornecedor", "Acerta", "Depende de o modelo conhecer"],
            ["Pergunta em gíria ou com erro de digitação", "Falha", "Costuma aguentar"],
          ],
        },
        {
          k: "texto",
          text: "As duas falham em lugares diferentes, então faz sentido juntar. Como? Somar as notas não funciona. O cosseno fica entre -1 e 1, e o BM25 não tem teto: a mesma relevância pode dar 3 numa pergunta curta e 30 numa longa. Na soma, ele manda em umas perguntas e some em outras, sem relação com quem está certo.",
        },
        {
          k: "diagrama",
          caption: "A fusão só recebe posições, nunca as notas",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "pergunta", label: "Pergunta" },
              { id: "lexical", label: "Busca lexical", hint: "BM25" },
              { id: "vetorial", label: "Busca vetorial", hint: "cosseno" },
              { id: "fusao", label: "Fusão por posição", hint: "RRF", accent: true },
              { id: "final", label: "Lista única" },
            ],
            edges: [
              { from: "pergunta", to: "lexical" },
              { from: "pergunta", to: "vetorial" },
              { from: "lexical", to: "fusao", label: "1º, 2º, 3º" },
              { from: "vetorial", to: "fusao", label: "1º, 2º, 3º" },
              { from: "fusao", to: "final" },
            ],
          },
        },
        {
          k: "texto",
          text: "A saída mais usada joga as notas fora e fica com a posição. É a fusão de rankings recíprocos, ou RRF. Em cada lista em que aparece, o documento ganha `1 / (k + posição)`, e os ganhos se somam. Com `k` em 60, o primeiro lugar vale 1/61 e o quinto, 1/65: quase o mesmo. Por isso aparecer nas duas listas pesa mais que liderar uma.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "ordem-da-fusao",
            kind: "ordenar",
            level: "pratica",
            title: "Quem lidera depois da fusão?",
            prompt:
              "A busca lexical devolveu, nesta ordem: painel, bomba, válvula. A vetorial devolveu: bomba, válvula, filtro. Ponha os quatro trechos na ordem final do RRF com `k` igual a 60 e posições a partir de 1.",
            items: ["bomba", "válvula", "painel", "filtro"],
            hints: [
              "Separe primeiro quem aparece nas duas listas. Eles somam duas parcelas.",
              "bomba: 1/62 + 1/61. válvula: 1/63 + 1/62. painel: só 1/61. filtro: só 1/63.",
            ],
            explain:
              "O painel era o primeiro da lexical e caiu para terceiro, porque a vetorial não o viu. Quase sempre isso ajuda. Quando a pergunta é só um código, atrapalha. Algumas ferramentas aceitam um peso por lista, e esse é mais um número para escolher com o conjunto de teste, não no palpite.",
          },
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "O 60 não é universal",
          text: "O Elasticsearch usa 60 (`rank_constant`). O Qdrant usa 2, contando as posições a partir de zero. Com esse valor, o primeiro lugar de uma lista só vale 1/2 e empata com o terceiro lugar nas duas, 1/4 mais 1/4. Com 60, o segundo caso ganharia com folga. Trocar de ferramenta sem olhar o `k` muda a ordem dos resultados, e ninguém vai saber por quê.",
        },
      ],
    },
    {
      id: "vale-o-custo",
      title: "Quando a junção não vale",
      covers: ["ia-busca-lexical-e-hibrida--custo-da-busca-hibrida"],
      blocks: [
        {
          k: "texto",
          text: "Busca híbrida são dois índices que precisam contar a mesma história. Trecho novo entra nos dois, trecho apagado sai dos dois. Quando um atrasa, aparece resultado que já não existe. São também duas consultas por pergunta e mais um parâmetro para acompanhar. Manter tudo no mesmo banco alivia: no PostgreSQL, o vetor e o texto analisado ficam na mesma linha e mudam na mesma transação.",
        },
        {
          k: "texto",
          text: "Nos testes que a Anthropic publicou, embedding com BM25 superou embedding sozinho. É um bom motivo para experimentar e não prova nada sobre o seu acervo. Separe as perguntas por tipo antes de concluir, porque a média esconde quem perdeu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "fundir-e-comparar",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "A busca híbrida e a prova de que ela vale",
            prompt:
              "Escreva duas funções:\n- `fundir(listas, k=60)` recebe várias listas de ids e devolve uma só, pelo RRF com posições a partir de 1. Empate sai em ordem alfabética. Se um id se repete na mesma lista, vale só a primeira posição dele.\n- `comparar(testes, buscas, n)` recebe as perguntas, cada uma com `pergunta`, `tipo` e `certo`, e um dicionário de nome para função de busca. Devolva um dicionário com uma chave por tipo, mais a chave `todos`. O valor de cada chave é outro dicionário, do nome da busca para a fração de acertos dela. Acertar é ter o id `certo` entre os `n` primeiros. Sem perguntas, devolva `{}`.\nAs funções `lexical` e `vetorial` já existem e devolvem resultados gravados de oito perguntas, que estão em `TESTES`.",
            setup: `GRAVADO = {
    "alarme AL-107": (["al-107", "al-110", "sensores"], ["sensores", "al-110", "partida", "al-107"]),
    "norma NR-12": (["nr-12"], ["epi", "nr-10", "treinamento", "nr-12"]),
    "troca da peça 7731": (["peca-7731"], ["peca-7713", "estoque", "peca-7731"]),
    "o que significa AL-110": (["al-110", "al-107"], ["al-107", "sensores", "partida"]),
    "a máquina não liga": ([], ["partida", "emergencia", "al-107"]),
    "como deixar a prensa limpa": (["prensa", "descarte"], ["limpeza", "lubrificacao", "descarte"]),
    "onde jogo o óleo velho": (["lubrificacao", "descarte"], ["descarte", "lubrificacao", "limpeza"]),
    "de quanto em quanto tempo reviso": (["tempo-de-ciclo", "geral", "emergencia"], ["emergencia", "tempo-de-ciclo", "rotina"]),
}
CERTOS = ["al-107", "nr-12", "peca-7731", "al-110", "partida", "limpeza", "descarte", "rotina"]
TESTES = [
    {"pergunta": p, "tipo": "código" if i < 4 else "comum", "certo": c}
    for i, (p, c) in enumerate(zip(GRAVADO, CERTOS))
]


def lexical(pergunta):
    return list(GRAVADO[pergunta][0])


def vetorial(pergunta):
    return list(GRAVADO[pergunta][1])


def fixa(*ids):
    return lambda pergunta: list(ids)


def caso(tipo, certo):
    return {"pergunta": "x", "tipo": tipo, "certo": certo}
`,
            starter: `def fundir(listas, k=60):
    # junta as listas uma atrás da outra: ainda não é fusão
    return [id for lista in listas for id in lista]


def comparar(testes, buscas, n):
    return {"todos": {nome: 0.0 for nome in buscas}}


def hibrida(pergunta):
    return fundir([lexical(pergunta), vetorial(pergunta)])


buscas = {"lexical": lexical, "vetorial": vetorial, "hibrida": hibrida}
for tipo, linha in comparar(TESTES, buscas, 3).items():
    print(tipo, linha)
`,
            solution: `def fundir(listas, k=60):
    pontos = {}
    for lista in listas:
        vistos = set()
        for posicao, id in enumerate(lista, start=1):
            if id not in vistos:
                vistos.add(id)
                pontos[id] = pontos.get(id, 0) + 1 / (k + posicao)
    return sorted(pontos, key=lambda id: (-pontos[id], id))


def comparar(testes, buscas, n):
    acertos = {}
    for teste in testes:
        for nome, buscar in buscas.items():
            acertou = teste["certo"] in buscar(teste["pergunta"])[:n]
            for grupo in (teste["tipo"], "todos"):
                acertos.setdefault(grupo, {}).setdefault(nome, []).append(acertou)
    return {
        grupo: {nome: sum(lista) / len(lista) for nome, lista in linha.items()}
        for grupo, linha in acertos.items()
    }


def hibrida(pergunta):
    return fundir([lexical(pergunta), vetorial(pergunta)])


buscas = {"lexical": lexical, "vetorial": vetorial, "hibrida": hibrida}
for tipo, linha in comparar(TESTES, buscas, 3).items():
    print(tipo, linha)
`,
            tests: [
              {
                name: "estar nas duas listas vale mais que liderar uma",
                hint: "Some `1 / (k + posição)` para cada lista em que o id aparece, com a posição começando em 1.",
                expr: 'fundir([["painel", "bomba", "valvula"], ["bomba", "valvula", "filtro"]])',
                expect: "['bomba', 'valvula', 'painel', 'filtro']",
              },
              {
                name: "empate sai em ordem alfabética",
                expr: 'fundir([["z"], ["a"]])',
                expect: "['a', 'z']",
              },
              {
                name: "id repetido na mesma lista conta uma vez só",
                hint: "Dois pedaços do mesmo documento não podem somar pontos. Guarde os ids já vistos em cada lista.",
                expr: '[fundir([["manual", "peca", "peca"], ["rotina", "manual"]]), fundir([["a", "b", "c", "a"]])]',
                expect: "[['manual', 'rotina', 'peca'], ['a', 'b', 'c']]",
              },
              {
                name: "uma busca sem resultado não atrapalha a outra",
                expr: '[fundir([[], ["b", "a"]]), fundir([])]',
                expect: "[['b', 'a'], []]",
              },
              {
                name: "o `k` muda quem ganha",
                hint: "Use o `k` recebido, não 60 fixo, e conte as posições a partir de 1.",
                expr: '[fundir([["so", "p", "ab"], ["q", "r", "ab"]], k=k)[0] for k in (60, 1.5, 0.5)]',
                expect: "['ab', 'ab', 'q']",
              },
              {
                name: "a híbrida acha os códigos que a vetorial perde",
                hint: "Compare o `certo` com os `n` primeiros, não com a lista inteira.",
                expr: '[comparar(TESTES, buscas, 3)["código"][b] for b in ("lexical", "vetorial", "hibrida")]',
                expect: "[1.0, 0.25, 1.0]",
              },
              {
                name: "e perde uma das perguntas comuns, que o total esconde",
                expr: '[comparar(TESTES, buscas, 3)[t][b] for t in ("comum", "todos") for b in ("vetorial", "hibrida")]',
                expect: "[1.0, 0.75, 0.625, 0.875]",
              },
              {
                name: "cada tipo divide pelo próprio total, e só valem os `n` primeiros",
                hint: "São duas perguntas de um tipo e uma do outro: o divisor não é três para os dois. E com `n` igual a 1, o segundo lugar não conta.",
                expr: 'sorted((t, l["b"]) for t, l in comparar([caso("nome", "a"), caso("nome", "c"), caso("sigla", "a")], {"b": fixa("a", "c")}, 1).items() if t != "todos")',
                expect: "[('nome', 0.5), ('sigla', 1.0)]",
              },
              {
                name: "sem perguntas, o resultado é vazio",
                expr: "comparar([], buscas, 3)",
                expect: "{}",
              },
            ],
            hints: [
              "Comece por `fundir` e confira com o exercício da bomba e da válvula. `enumerate(lista, start=1)` dá a posição.",
              "Em `comparar`, guarde uma lista de verdadeiro ou falso para cada par de tipo e busca. Cada pergunta entra no tipo dela e também em `todos`.",
              "`acertos.setdefault(grupo, {}).setdefault(nome, []).append(acertou)`, e no fim `sum(lista) / len(lista)`.",
            ],
            explain:
              "A tabela conta a história inteira. No total, a híbrida subiu de 0,625 para 0,875. Nos códigos, foi de 0,25 para 1. E numa pergunta comum ela perdeu: a lexical trouxe trechos que só tinham a palavra `tempo`, dois deles também estavam na vetorial, e o trecho certo saiu dos três primeiros. No seu projeto, troque as duas funções gravadas pelas buscas de verdade. O resto do código continua igual.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "ligar-ou-nao",
            kind: "quiz",
            level: "pratica",
            title: "Liga ou não liga?",
            prompt:
              "Uma equipe testou 100 perguntas reais: 90 em linguagem comum e 10 com código de peça. O trecho certo entre os cinco primeiros: a vetorial acertou 81 das comuns e 2 das com código; a híbrida, 79 das comuns e 9 das com código. No atendimento, errar o código manda a peça errada para o cliente. O que você recomenda?",
            options: [
              {
                text: "Ligar a híbrida e acompanhar cada tipo em separado",
                correct: true,
                feedback:
                  "O ganho está onde o erro sai caro, e a perda é pequena e conhecida. Investigue as duas comuns que se perderam: costuma ser algo simples, como uma palavra comum puxando o trecho errado.",
              },
              {
                text: "Não ligar: o total foi de 83 para 88, e cinco pontos não pagam um segundo índice",
                correct: false,
                feedback:
                  "O total é dominado pelas 90 comuns e esconde o salto de 2 para 9 nas com código, que são as que mandam a peça errada.",
              },
              {
                text: "Ligar e trocar o `k` do RRF até as comuns voltarem a 81",
                correct: false,
                feedback:
                  "Ajustar um número para recuperar duas perguntas do próprio teste é decorar o teste. Primeiro descubra por que elas se perderam.",
              },
              {
                text: "Trocar tudo por busca lexical, que é quem resolve os códigos",
                correct: false,
                feedback:
                  "As 90 comuns dependem de sentido, e a lexical sozinha perderia as que usam palavras diferentes das do manual. E ninguém mediu essa opção.",
              },
            ],
            hints: [
              "Refaça a conta separada: quanto cada tipo ganhou e quanto perdeu?",
              "Quais erros têm consequência? O texto diz.",
            ],
            explain:
              "A decisão saiu de três coisas: o resultado por tipo, o custo de cada erro e o que ainda não se sabe. Com um acervo sem códigos, a mesma tabela mostraria uma pequena perda e nenhum ganho, e a resposta certa seria manter uma busca só.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "revisar-a-hibrida",
    kind: "achar-linha",
    level: "desafio",
    title: "A híbrida que foi ao ar na segunda",
    prompt:
      "Este módulo junta as duas buscas do manual num SQLite. `analisar` é a sua função, e ela está certa. `gerar_vetor` e `vetorial` também: `vetorial` devolve pares de id e cosseno, do mais parecido para o menos. Em dois dias chegaram quatro reclamações:\n- Na busca lexical, `AL-107` volta vazia. `AL107` traz a página do alarme.\n- O trecho que a lexical põe em primeiro some dos cinco finais.\n- Todas as notas da lexical são negativas.\n- Uma folha retirada na terça continua voltando na lexical.\nUma delas não é defeito. Marque a linha que causa cada uma das outras três.",
    lang: "python",
    code: 'def retirar(id):\n    for tabela in ("vetores",):\n        banco.execute(f"DELETE FROM {tabela} WHERE id = ?", (id,))\n\ndef indexar(id, texto):\n    retirar(id)\n    limpo = " ".join(analisar(texto))\n    banco.execute("INSERT INTO manual VALUES (?, ?)", (id, limpo))\n    banco.execute("INSERT INTO vetores VALUES (?, ?)", (id, gerar_vetor(texto)))\n\ndef lexical(pergunta, n=50):\n    termos = pergunta.lower().split()\n    if not termos:\n        return []\n    consulta = " OR ".join(f\'"{t}"\' for t in termos)\n    return banco.execute(\n        "SELECT id, bm25(manual) FROM manual"\n        " WHERE manual MATCH ? ORDER BY bm25(manual) LIMIT ?",\n        (consulta, n),\n    ).fetchall()\n\ndef fundir(listas, k=60):\n    pontos = {}\n    for lista in listas:\n        for posicao, (id, nota) in enumerate(lista, start=1):\n            pontos[id] = pontos.get(id, 0) + nota\n    return sorted(pontos, key=pontos.get, reverse=True)\n\ndef hibrida(pergunta, n=5):\n    return fundir([lexical(pergunta), vetorial(pergunta)])[:n]',
    lines: [2, 12, 26],
    hints: [
      "Para cada reclamação, ache a função que produz aquele resultado e leia só ela.",
      "Que sinal tem a melhor nota do FTS5? A resposta absolve uma reclamação e explica outra.",
      "Compare o que `indexar` faz com o texto e o que `lexical` faz com a pergunta. Conte em quantas tabelas `indexar` escreve e quantas `retirar` limpa. Em `fundir`, procure o que chega e ninguém usa.",
    ],
    explain:
      'Os consertos são `analisar(pergunta)`, `1 / (k + posicao)` e `("vetores", "manual")`. Na fusão, a melhor nota do FTS5 é a mais negativa, então somar notas empurrava para baixo quem a lexical punha em primeiro. A pista estava à vista: `k` e `posicao` chegavam e ninguém usava. O defeito de `retirar` fazia mais um estrago. Como `indexar` passa por ela, cada texto atualizado deixava a versão velha na lexical. Nenhum dos três gera erro, e a fusão ajuda a esconder: com a lexical vazia, a lista final ainda vem cheia. Por isso, teste cada busca sozinha antes de testar a junção.',
  },
  recap: [
    "O índice invertido vai da palavra aos documentos. É rápido, e palavra que não está escrita nunca é achada.",
    "A mesma análise de texto vale para o trecho e para a pergunta. Olhe o que o banco guardou, porque código com hífen costuma quebrar ali.",
    "BM25: termo raro pesa mais, repetição satura (`k1`), documento longo é descontado (`b`).",
    "No FTS5 a nota menor é a melhor, e `ts_rank` do PostgreSQL não é BM25.",
    "RRF soma `1 / (k + posição)` e ignora as notas. O `k` padrão muda de ferramenta para ferramenta.",
    "Mostre o ganho por tipo de pergunta. A média esconde quem perdeu.",
  ],
};
