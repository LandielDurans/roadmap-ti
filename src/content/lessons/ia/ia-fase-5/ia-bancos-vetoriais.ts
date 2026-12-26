import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ia-bancos-vetoriais",
  opening:
    "Na sexta, alguém criou um índice e a busca ficou muito mais rápida. Na segunda, a Clínica Aurora reclama que o contrato dela sumiu da busca. A linha está no banco, o vetor está certo e o log não tem um erro sequer. A consulta pede dez resultados e volta vazia.",
  goal: "No fim você monta um índice aproximado pequeno em Python, mede quanto ele perde para a busca exata e escreve uma busca com permissão que não volta vazia nem mostra documento de outro cliente.",
  chapters: [
    {
      id: "olhar-tudo",
      title: "Comece olhando tudo",
      covers: ["ia-bancos-vetoriais--busca-exata-primeiro"],
      blocks: [
        {
          k: "texto",
          text: "A busca mais simples compara a pergunta com todos os vetores e fica com os mais próximos. Chama-se busca exata, ou força bruta. Ela não tem parâmetro para ajustar e nunca perde um vizinho, porque olha todos. O preço cresce em linha reta: com 50 mil trechos de 1.024 números, cada pergunta custa uns 51 milhões de multiplicações. Um processador faz isso depressa. Com 50 milhões de trechos, já não.",
        },
        {
          k: "texto",
          text: "No PostgreSQL, a extensão `pgvector` acrescenta o tipo `vector` e operadores de distância. Sem criar índice nenhum, a consulta abaixo já é exata. O operador `<=>`, escrito com os sinais de menor, igual e maior, é a distância de cosseno: 1 menos o cosseno. Como é distância, menor é melhor, e a ordem crescente põe o mais parecido na frente.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "Tabela e busca exata",
          code: "CREATE EXTENSION vector;\n\nCREATE TABLE trecho (\n  id bigint PRIMARY KEY,\n  cliente_id bigint NOT NULL,\n  texto text NOT NULL,\n  embedding vector(1024)\n);\n\nSELECT id, texto\nFROM trecho\nORDER BY embedding <=> $1\nLIMIT 10;",
          notes: [
            {
              from: 7,
              text: "O número é a dimensão do seu modelo. Vetor de outro tamanho é recusado.",
            },
            { from: 12, text: "`$1` é o vetor da pergunta, enviado pela aplicação." },
          ],
        },
        {
          k: "pense",
          question:
            "No seu teste, a busca exata leva 60 milissegundos, e o modelo leva alguns segundos para escrever a resposta. O que um índice melhora para quem usa?",
          answer:
            "Quase nada que a pessoa perceba. Você trocaria um resultado garantido por um aproximado para economizar milissegundos. Meça primeiro. Se a exata atende o pico de uso, fique com ela. E guarde o resultado dela de qualquer jeito, porque é o gabarito para julgar o índice que você criar um dia.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "consulta-exata",
            kind: "lacunas",
            level: "aquecimento",
            title: "Os cinco mais próximos",
            prompt:
              "Complete a consulta do `pgvector` que traz os cinco trechos mais próximos da pergunta pela distância de cosseno. Na segunda lacuna, escreva a palavra que faz o mais parecido vir primeiro.",
            lang: "sql",
            template: "SELECT id, texto\nFROM trecho\nORDER BY embedding {{1}} $1 {{2}}\n{{3}} 5;",
            blanks: [
              { accept: ["<=>"] },
              { accept: ["ASC"], ignoreCase: true },
              { accept: ["LIMIT"], ignoreCase: true },
            ],
            hints: [
              "O operador da distância de cosseno está no exemplo acima.",
              "É uma distância: a menor precisa ficar na frente. `DESC` traria os cinco trechos menos parecidos.",
            ],
            explain:
              "`ASC` é o padrão e quase ninguém escreve. O detalhe que custa caro é outro: se você ordenar por `1 - (embedding <=> $1) DESC`, o resultado é o mesmo, mas o PostgreSQL não consegue usar o índice vetorial. Ele só serve para o operador puro, em ordem crescente e com `LIMIT`.",
          },
        },
      ],
    },
    {
      id: "gavetas",
      title: "Abrir só algumas gavetas",
      covers: ["ia-bancos-vetoriais--ivf"],
      blocks: [
        {
          k: "texto",
          text: "Imagine os trechos guardados em gavetas por vizinhança. Cada gaveta tem um ponto central. Chega a pergunta, você compara só com os centros, abre a gaveta mais próxima e ignora o resto. Esse é o IVF, sigla em inglês para arquivo invertido. No `pgvector` ele se chama `ivfflat`, o número de gavetas é `lists` e quantas você abre por pergunta é `probes`.",
        },
        {
          k: "texto",
          text: "O defeito mora na borda. A pergunta cai perto da divisa, o vizinho mais próximo está do outro lado, e a gaveta dele ficou fechada. Nenhum erro aparece: você recebe o segundo melhor como se fosse o melhor. Abrir mais gavetas conserta e custa tempo. Abrindo todas, você está de volta à busca exata.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "gavetas-mais-proximas",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Abra as gavetas certas",
            prompt:
              "Complete `buscar(consulta, vetores, centros, listas, k, probes)`. `vetores` liga o id ao ponto. `centros[i]` é o centro da gaveta `i`, e `listas[i]` são os ids que estão nela.\n- Abra as `probes` gavetas de centro mais próximo da consulta.\n- Devolva os `k` ids mais próximos entre os que estavam lá, do mais perto para o mais longe.\n- Em empate, o id em ordem alfabética vem antes.\nUse `dist`, a distância em linha reta. Aqui cada vetor tem dois números, para caber num mapa.",
            starter: `from math import dist


def buscar(consulta, vetores, centros, listas, k, probes):
    # abre as primeiras gavetas do armário, não as mais próximas
    candidatos = [id for lista in listas[:probes] for id in lista]
    return candidatos[:k]


vetores = {
    "a1": (1, 2), "a2": (2, 3), "a3": (3, 1),
    "b1": (6, 2), "b2": (9, 3), "b3": (9, 1),
    "c1": (5, 8), "c2": (5, 10),
}
centros = [(5, 9), (2, 2), (8, 2)]
listas = [["c1", "c2"], ["a1", "a2", "a3"], ["b1", "b2", "b3"]]

print(buscar((4.8, 2), vetores, centros, listas, 1, 1))
print(buscar((4.8, 2), vetores, centros, listas, 1, 2))
`,
            solution: `from math import dist


def buscar(consulta, vetores, centros, listas, k, probes):
    ordem = sorted(range(len(centros)), key=lambda i: dist(consulta, centros[i]))
    candidatos = [id for i in ordem[:probes] for id in listas[i]]
    return sorted(candidatos, key=lambda id: (dist(consulta, vetores[id]), id))[:k]


vetores = {
    "a1": (1, 2), "a2": (2, 3), "a3": (3, 1),
    "b1": (6, 2), "b2": (9, 3), "b3": (9, 1),
    "c1": (5, 8), "c2": (5, 10),
}
centros = [(5, 9), (2, 2), (8, 2)]
listas = [["c1", "c2"], ["a1", "a2", "a3"], ["b1", "b2", "b3"]]

print(buscar((4.8, 2), vetores, centros, listas, 1, 1))
print(buscar((4.8, 2), vetores, centros, listas, 1, 2))
`,
            tests: [
              {
                name: "com uma gaveta, acha o melhor da gaveta mais próxima",
                hint: "Ordene as gavetas pela distância do centro até a consulta antes de abrir.",
                expr: "buscar((4.8, 2), vetores, centros, listas, 1, 1)",
                expect: "['a3']",
              },
              {
                name: "com duas, aparece o vizinho que estava do outro lado da borda",
                hint: "Junte os candidatos de todas as gavetas abertas e só então ordene.",
                expr: "buscar((4.8, 2), vetores, centros, listas, 2, 2)",
                expect: "['b1', 'a3']",
              },
              {
                name: "empate sai em ordem alfabética",
                hint: "A chave do `sorted` pode ser um par: a distância e o id.",
                expr: 'buscar((0, 0), {"z": (0, 1), "m": (1, 0), "a": (0, -1)}, [(0, 0)], [["z", "m", "a"]], 2, 1)',
                expect: "['a', 'm']",
              },
              {
                name: "gaveta vazia não quebra a busca",
                expr: 'buscar((0, 0), {"x": (5, 5)}, [(0, 0), (5, 5)], [[], ["x"]], 3, 1)',
                expect: "[]",
              },
              {
                name: "pedir mais gavetas do que existem abre todas",
                expr: "len(buscar((4.8, 2), vetores, centros, listas, 100, 50))",
                expect: "8",
              },
            ],
            hints: [
              "São duas ordenações: primeiro as gavetas, pelo centro; depois os candidatos, pelo vetor.",
              "`sorted(range(len(centros)), key=lambda i: dist(consulta, centros[i]))` devolve os números das gavetas, da mais próxima para a mais longe.",
              "`candidatos = [id for i in ordem[:probes] for id in listas[i]]`, e a última linha ordena por `(dist(consulta, vetores[id]), id)` e corta em `k`.",
            ],
            explain:
              "O programa mostra a perda ao vivo: com uma gaveta a resposta é `a3`, com duas é `b1`, que estava mais perto o tempo todo. Num banco de verdade ninguém imprime as duas respostas lado a lado. É por isso que o capítulo sobre medição existe.",
          },
        },
        {
          k: "texto",
          text: "De onde vêm os centros? O banco pega os vetores que já estão na tabela e procura agrupamentos com um algoritmo chamado k-means. Daí saem dois cuidados. Crie o índice depois de carregar os dados, senão os centros são sorteados sobre quase nada. E refaça quando o acervo mudar de cara: se entrarem dez mil documentos de um assunto novo, eles se espremem em gavetas desenhadas para outro.",
        },
        {
          k: "codigo",
          lang: "sql",
          title: "IVF no pgvector",
          code: "CREATE INDEX ON trecho\n  USING ivfflat (embedding vector_cosine_ops)\n  WITH (lists = 50);\n\nSET ivfflat.probes = 10;",
          notes: [
            {
              from: 2,
              text: "A classe do índice precisa combinar com o operador da consulta: `vector_cosine_ops` serve para `<=>`.",
            },
            {
              from: 3,
              text: "Ponto de partida da documentação: linhas divididas por 1.000 até um milhão; acima disso, a raiz quadrada do número de linhas.",
            },
            {
              from: 5,
              text: "Desde a versão 1.0 o padrão é a raiz de `lists`. Antes era 1, uma gaveta só.",
            },
          ],
        },
      ],
    },
    {
      id: "caminho",
      title: "Andar de vizinho em vizinho",
      covers: ["ia-bancos-vetoriais--hnsw"],
      blocks: [
        {
          k: "texto",
          text: "O HNSW não tem gavetas. Ele liga cada vetor a alguns vizinhos e forma um grafo, como uma rede de amigos. Para achar alguém, você parte de um ponto qualquer e vai sempre para o vizinho mais perto do alvo. Existem camadas: a de cima tem poucos pontos e ligações longas, e serve para chegar à região certa. A de baixo tem todos, e serve para o ajuste fino.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "preso-no-caminho",
            kind: "prever",
            level: "pratica",
            title: "Onde a caminhada para?",
            prompt:
              "Este programa anda pelo grafo indo sempre para o vizinho mais perto da consulta `(7, 0)`, e para quando nenhum vizinho melhora. O ponto mais próximo de todos é `e`. Escreva o que o programa imprime. Um rascunho no papel ajuda.",
            lang: "python",
            code: 'from math import dist\n\npontos = {"a": (0, 0), "b": (2, 1), "c": (4, 0), "d": (5, 4), "e": (8, 1)}\nvizinhos = {"a": "b", "b": "acd", "c": "b", "d": "be", "e": "d"}\n\ndef caminhar(atual, consulta):\n    while True:\n        proximo = min(vizinhos[atual], key=lambda p: dist(pontos[p], consulta))\n        if dist(pontos[proximo], consulta) >= dist(pontos[atual], consulta):\n            return atual\n        atual = proximo\n\nprint(caminhar("a", (7, 0)))',
            accept: ["c"],
            hints: [
              "De `a` só dá para ir a `b`. De `b`, compare `c` e `d` com o alvo `(7, 0)`.",
              "`c` está a 3 do alvo e `d`, a cerca de 4,5. Depois de chegar a `c`, quem são os vizinhos dele?",
            ],
            explain:
              "A caminhada ficou presa em `c`: o único vizinho dele está mais longe, então ela para. O caminho até `e` passava por `d`, que parecia pior naquela hora. Esse é o erro típico de um índice em grafo, e ele também não avisa.",
          },
        },
        {
          k: "texto",
          text: "A saída é não jogar fora o segundo colocado. Em vez de guardar só o melhor ponto, a busca mantém uma lista de candidatos e continua enquanto algum deles puder levar a um lugar melhor. O tamanho dessa lista é o `ef_search`.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Com lista de candidatos",
          code: `from math import dist

pontos = {"a": (0, 0), "b": (2, 1), "c": (4, 0), "d": (5, 4), "e": (8, 1)}
vizinhos = {"a": "b", "b": "acd", "c": "b", "d": "be", "e": "d"}


def buscar(inicio, consulta, ef):
    def longe(p):
        return dist(pontos[p], consulta)

    abertos, melhores, vistos = [inicio], [inicio], {inicio}
    while abertos:
        atual = min(abertos, key=longe)
        abertos.remove(atual)
        if len(melhores) == ef and longe(atual) > longe(melhores[-1]):
            break
        for v in vizinhos[atual]:
            if v not in vistos:
                vistos.add(v)
                abertos.append(v)
                melhores = sorted(melhores + [v], key=longe)[:ef]
    return melhores[0], len(vistos)


for ef in (1, 2):
    achado, medidos = buscar("a", (7, 0), ef)
    print(f"ef={ef}: achou {achado}, mediu {medidos} pontos")`,
          notes: [
            { from: 11, text: "`abertos` são os pontos que ainda vale a pena visitar." },
            {
              from: 15,
              to: 16,
              text: "Para quando o próximo ponto é pior que o pior da lista, e a lista está cheia.",
            },
            { from: 21, text: "Só os `ef` melhores ficam." },
          ],
          output: "ef=1: achou c, mediu 4 pontos\nef=2: achou e, mediu 5 pontos",
        },
        {
          k: "tabela",
          caption: "Os três parâmetros do HNSW e os padrões do pgvector",
          head: ["Parâmetro", "O que controla", "Aumentar custa"],
          rows: [
            [
              "`m` (16)",
              "Quantas ligações cada ponto tem por camada",
              "Memória e tempo de construção",
            ],
            [
              "`ef_construction` (64)",
              "Quantos candidatos olhar ao ligar um ponto novo",
              "Tempo de construção e de inserção",
            ],
            [
              "`ef_search` (40)",
              "Quantos candidatos manter durante a busca",
              "Tempo de cada busca",
            ],
          ],
        },
        {
          k: "texto",
          text: "Os dois primeiros são decididos em `CREATE INDEX ... USING hnsw`, e mudar obriga a refazer o índice. O último muda a qualquer hora, com `SET hnsw.ef_search = 100`. Comparado ao IVF, o HNSW costuma acertar mais no mesmo tempo, aceita ser criado com a tabela vazia, demora mais para construir e ocupa mais memória. Um limite para conferir antes: no `pgvector`, os dois índices aceitam colunas `vector` de até 2.000 dimensões. Acima disso, use o tipo `halfvec`, que vai até 4.000.",
        },
      ],
    },
    {
      id: "medir-a-perda",
      title: "Medir o que se perdeu",
      covers: ["ia-bancos-vetoriais--recall-do-indice"],
      blocks: [
        {
          k: "texto",
          text: "O índice não avisa quando perde um vizinho, então a conferência fica com você. Rode umas cem perguntas reais com a busca exata e guarde os dez primeiros ids de cada uma. Depois rode as mesmas com o índice e conte quantos ids se repetem. Essa fração é o recall do índice.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "recall-na-mao",
            kind: "numero",
            level: "aquecimento",
            title: "Quanto o índice perdeu?",
            prompt:
              "Para a mesma pergunta, a busca exata trouxe os ids 12, 48, 7, 90 e 33. O índice trouxe 12, 7, 48, 21 e 90. Qual é o recall@5 do índice nesta pergunta, de 0 a 1?",
            answer: 0.8,
            tolerance: 0.001,
            unit: "(de 0 a 1)",
            hints: [
              "A ordem não conta. Procure quais ids da busca exata também estão na lista do índice.",
              "Só o 33 faltou: quatro de cinco.",
            ],
            explain:
              "O 21 entrou no lugar do 33, e quem lê o resultado não tem como saber. Uma pergunta só diz pouco: o número que se acompanha é a média de muitas. Olhe também as piores, porque uma média de 0,95 pode esconder perguntas que ficaram em zero.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            id: "montar-e-medir",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Monte o índice e meça a perda",
            prompt:
              "Escreva as duas funções que faltam para medir um índice de gavetas:\n- `montar(vetores, centros)` devolve as gavetas, uma lista de ids por centro, na mesma ordem dos centros. Cada id vai para a gaveta do centro mais próximo. Em empate, vale a gaveta de número menor. Gaveta sem ninguém fica como lista vazia.\n- `recall(exata, indice)` recebe o que cada busca achou, uma lista de ids por pergunta. Em cada pergunta, divida quantos ids da exata o índice também achou pelo total que a exata trouxe. Devolva a média das perguntas.\nA exata sempre traz pelo menos um id. Já existem `VETORES`, `CENTROS`, `PERGUNTAS`, `busca_exata(consulta, k)` e `busca_ivf(consulta, listas, k, probes)`, que é a do exercício das gavetas.",
            setup: `from math import dist

VETORES = {
    "ferias": (1, 2), "folga": (2, 3), "licenca": (4, 2), "atestado": (3, 1),
    "reembolso": (6, 2), "viagem": (8, 3), "diaria": (9, 1), "nota": (7, 4),
    "senha": (5, 8), "acesso": (4, 9), "chave": (6, 6), "rede": (5, 10),
}
CENTROS = [(2, 2), (8, 2), (5, 9)]
PERGUNTAS = [(4.8, 2), (5, 5), (9, 2), (2, 4)]


def mais_proximos(consulta, ids, k):
    return sorted(ids, key=lambda id: (dist(consulta, VETORES[id]), id))[:k]


def busca_exata(consulta, k):
    return mais_proximos(consulta, VETORES, k)


def busca_ivf(consulta, listas, k, probes):
    ordem = sorted(range(len(CENTROS)), key=lambda i: dist(consulta, CENTROS[i]))
    return mais_proximos(consulta, [id for i in ordem[:probes] for id in listas[i]], k)
`,
            starter: `from math import dist


def montar(vetores, centros):
    listas = [[] for _ in centros]
    # por enquanto tudo cai na primeira gaveta
    listas[0] = list(vetores)
    return listas


def recall(exata, indice):
    # falta comparar as duas buscas, pergunta por pergunta
    return 0.0


listas = montar(VETORES, CENTROS)
gabarito = [busca_exata(p, 3) for p in PERGUNTAS]
for probes in (1, 2, 3):
    achados = [busca_ivf(p, listas, 3, probes) for p in PERGUNTAS]
    print(f"probes={probes}: recall@3 {recall(gabarito, achados):.2f}")
`,
            solution: `from math import dist


def montar(vetores, centros):
    listas = [[] for _ in centros]
    for id, ponto in vetores.items():
        perto = min(range(len(centros)), key=lambda i: dist(ponto, centros[i]))
        listas[perto].append(id)
    return listas


def recall(exata, indice):
    fracoes = []
    for certos, achados in zip(exata, indice):
        fracoes.append(len(set(certos) & set(achados)) / len(certos))
    return sum(fracoes) / len(fracoes)


listas = montar(VETORES, CENTROS)
gabarito = [busca_exata(p, 3) for p in PERGUNTAS]
for probes in (1, 2, 3):
    achados = [busca_ivf(p, listas, 3, probes) for p in PERGUNTAS]
    print(f"probes={probes}: recall@3 {recall(gabarito, achados):.2f}")
`,
            tests: [
              {
                name: "cada id cai na gaveta do centro mais próximo",
                hint: "Para cada ponto, compare a distância até todos os centros e guarde o número do menor.",
                expr: "[sorted(lista) for lista in montar(VETORES, CENTROS)]",
                expect:
                  "[['atestado', 'ferias', 'folga', 'licenca'], ['diaria', 'nota', 'reembolso', 'viagem'], ['acesso', 'chave', 'rede', 'senha']]",
              },
              {
                name: "gaveta vazia continua no lugar dela",
                hint: "Crie uma lista por centro antes de distribuir. Se a vazia sumir, os números das seguintes mudam.",
                expr: 'montar({"x": (0, 0), "y": (5, 5)}, [(0, 0), (99, 99), (5, 5)])',
                expect: "[['x'], [], ['y']]",
              },
              {
                name: "empate vai para a gaveta de número menor",
                expr: 'montar({"meio": (1, 0)}, [(2, 0), (0, 0)])',
                expect: "[['meio'], []]",
              },
              {
                name: "a ordem não conta, e o intruso não muda o divisor",
                hint: "Compare os dois grupos como conjuntos. O segundo caso é a conta que você fez à mão.",
                expr: "[recall([[12, 48, 7]], [[7, 12, 48]]), recall([[12, 48, 7, 90, 33]], [[12, 7, 48, 21, 90]])]",
                expect: "[1.0, 0.8]",
              },
              {
                name: "índice que trouxe pouco, ou nada, perde pontos",
                hint: "Divida pelo total da busca exata. Dividir pelo que o índice trouxe daria nota cheia a quem voltou com um resultado só.",
                expr: "[recall([[1, 2, 3, 4]], [[1]]), recall([[1, 2]], [[]])]",
                expect: "[0.25, 0.0]",
              },
              {
                name: "a média é das perguntas, não dos ids somados",
                hint: "Calcule uma fração por pergunta e só depois tire a média.",
                expr: "recall([[1, 2, 3, 4], [5]], [[1], [5]])",
                expect: "0.625",
              },
              {
                name: "abrir mais gavetas recupera o que se perdeu",
                expr: "[round(recall([busca_exata(p, 3) for p in PERGUNTAS], [busca_ivf(p, montar(VETORES, CENTROS), 3, n) for p in PERGUNTAS]), 2) for n in (1, 2, 3)]",
                expect: "[0.83, 0.92, 1.0]",
              },
            ],
            hints: [
              "Em `montar`, comece com `[[] for _ in centros]` e percorra `vetores.items()`. Em `recall`, `zip(exata, indice)` anda pelas duas listas juntas.",
              "`min(range(len(centros)), key=lambda i: dist(ponto, centros[i]))` dá o número da gaveta. Em empate, `min` fica com o primeiro.",
              "Para uma pergunta: `len(set(certos) & set(achados)) / len(certos)`.",
            ],
            explain:
              "Com uma gaveta o recall é 0,83. As duas perguntas que perderam vizinho estão perto de uma divisa, e as outras duas saíram inteiras. Com as três gavetas o recall chega a 1, porque aí você está olhando tudo e o índice não economiza nada. Na prática, escolha o menor `probes` que ainda entrega o recall de que você precisa. Aqui os centros vieram prontos; no banco, eles saem do k-means.",
          },
        },
        {
          k: "tabela",
          caption:
            "Medição feita para esta aula: pgvector 1.0.0, 50 mil vetores sorteados de 64 dimensões, 100 perguntas",
          head: ["`hnsw.ef_search`", "recall@10"],
          rows: [
            ["10", "0,215"],
            ["40 (o padrão)", "0,512"],
            ["100", "0,754"],
            ["200", "0,894"],
            ["400", "0,978"],
          ],
        },
        {
          k: "texto",
          text: "Com o valor padrão, metade dos vizinhos se perdeu. Esses vetores foram sorteados quase sem grupos, que é o caso difícil. Num segundo acervo, com 200 grupos bem separados, o mesmo índice acertou todos com 40. O número certo depende dos seus dados, e a tabela que vale é a que você faz com eles.",
        },
        {
          k: "aviso",
          tone: "cuidado",
          title: "Dois recalls com o mesmo nome",
          text: "O recall do índice compara com a busca exata. O recall da recuperação compara com o trecho que uma pessoa marcou como resposta certa. O primeiro pode ser perfeito e o segundo, péssimo: o índice devolve fielmente os vizinhos, e a resposta não está entre eles. Aí o defeito é do corte, do embedding ou de um documento que nem entrou, e mexer em `ef_search` não muda nada.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "sintoma-e-conserto",
            kind: "associar",
            level: "pratica",
            title: "Do sintoma ao conserto",
            prompt:
              "Quatro equipes mediram a busca. Ligue cada medição ao conserto que ataca a causa.",
            pairs: [
              {
                left: "A busca exata acha a resposta certa em 95 de 100 perguntas. O HNSW tem recall 0,62",
                right: "Aumentar `ef_search` ou reconstruir com `m` maior",
              },
              {
                left: "O HNSW tem recall 0,99. A resposta certa aparece em 60 de 100 perguntas",
                right: "Rever o corte dos trechos e o modelo de embedding",
              },
              {
                left: "Sem `WHERE`, tudo certo. Com `cliente_id = 7`, vêm 2 resultados de 10",
                right: "Continuar andando pelo grafo até completar o pedido",
              },
              {
                left: "Um IVF bom em janeiro ficou ruim em junho, depois de o acervo triplicar",
                right: "Refazer o índice, para calcular centros novos",
              },
            ],
            hints: [
              "Em cada caso, pergunte primeiro: a busca exata também erraria?",
              "Se a exata acerta e o índice não, o problema é do índice. Se as duas erram juntas, ele está antes.",
            ],
            explain:
              "Comparar com a busca exata separa as causas em um passo. Sem isso, a equipe do segundo caso passaria uma semana subindo `ef_search` e trocando de banco por um defeito que está no corte dos documentos.",
          },
        },
      ],
    },
    {
      id: "filtro-e-permissao",
      title: "O filtro que come os resultados",
      covers: [
        "ia-bancos-vetoriais--filtros-e-recall",
        "ia-bancos-vetoriais--multi-inquilino-e-permissao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Voltemos à Clínica Aurora. A consulta tem `WHERE cliente_id = 7` e `LIMIT 10`. O índice não sabe nada de clientes: ele traz os 40 vizinhos mais próximos do acervo inteiro, e só depois o banco joga fora os que não são do cliente 7. Se a clínica tem 1% dos trechos, é comum que nenhum dos 40 seja dela. O primeiro comando abaixo desliga a varredura iterativa, um conserto que você vê daqui a pouco, para o defeito aparecer. Na série 0.8 do `pgvector` ela já vem desligada.",
        },
        {
          k: "terminal",
          title: "A mesma tabela de 50 mil trechos, 496 deles do cliente 7",
          lines: [
            { cmd: "SET hnsw.iterative_scan = off;" },
            { out: "SET" },
            {
              cmd: "EXPLAIN ANALYZE SELECT id FROM trecho WHERE cliente_id = 7 ORDER BY embedding <=> (SELECT embedding FROM pergunta WHERE id = 3) LIMIT 10;",
            },
            {
              out: " Limit  (actual time=0.425..0.426 rows=0 loops=1)\n   ->  Index Scan using trecho_embedding_idx on trecho  (actual rows=0)\n         Filter: (cliente_id = 7)\n         Rows Removed by Filter: 40",
            },
          ],
        },
        {
          k: "texto",
          text: "Essa saída é real, só encurtada. Existem 496 trechos do cliente, e a consulta devolveu zero. Das cem perguntas de teste, 70 voltaram vazias, e nenhuma trouxe mais de quatro. Some as linhas que voltaram com `Rows Removed by Filter`: aqui, 0 e 40; em outras perguntas, 1 e 39, ou 4 e 36. Nas cem, a soma deu 40, exatamente o `ef_search`. Quando ela bate com o `ef_search` e vem menos que o `LIMIT`, acabaram os candidatos, e você achou o defeito.",
        },
        {
          k: "tabela",
          caption: "Saídas possíveis, da mais simples à mais trabalhosa",
          head: ["Saída", "Quando serve"],
          rows: [
            [
              "Índice comum na coluna do filtro",
              "O filtro escolhe poucas linhas. O banco pode buscar só essas, e de forma exata",
            ],
            [
              "Varredura iterativa",
              "O índice continua andando até juntar os 10. No `pgvector` 1.0 já vem ligada no HNSW; na série 0.8, use `SET hnsw.iterative_scan = strict_order`",
            ],
            ["Índice parcial, com `WHERE`", "O filtro tem poucos valores fixos, como o idioma"],
            [
              "Partição por cliente",
              "Muitos clientes. Os vetores de um deixam de atrapalhar o recall do outro",
            ],
            [
              "Índice que conhece o filtro",
              "O Qdrant cria ligações extras para os campos indexados. Crie o índice do campo antes de carregar os dados",
            ],
          ],
        },
        {
          k: "texto",
          text: "Com a varredura iterativa ligada, as cem perguntas de teste voltaram com dez resultados cada. Ela tem um teto, o `hnsw.max_scan_tuples`, de 20 mil linhas por padrão. Um cliente minúsculo num acervo enorme ainda pode receber menos que o pedido.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Filtrar no lugar errado",
          text: "Buscar primeiro e tirar na aplicação o que a pessoa não pode ver tem os dois defeitos: volta pouco resultado e o texto proibido já passou pelo seu programa. O filtro de acesso vai na consulta ao banco. E o valor dele vem da sessão autenticada, nunca de um campo que o modelo preencheu, porque o modelo escreve o que estiver no texto que leu.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "cliente-da-sessao",
            kind: "achar-linha",
            level: "pratica",
            title: "A linha que vaza",
            prompt:
              "Esta função é uma ferramenta que o modelo pode chamar. `argumentos` é o que o modelo escreveu, e `sessao` vem do login. Marque a linha que permite ler documentos de outro cliente.",
            lang: "python",
            code: 'def buscar_documentos(argumentos, sessao):\n    pergunta = argumentos["pergunta"]\n    cliente = argumentos["cliente_id"]\n    limite = max(1, min(argumentos.get("limite", 10), 50))\n    return banco.execute(\n        "SELECT id, texto FROM trecho WHERE cliente_id = %s"\n        " ORDER BY embedding <=> %s LIMIT %s",\n        (cliente, gerar_vetor(pergunta), limite),\n    )',
            lines: [3],
            hints: [
              "A consulta filtra por cliente e usa parâmetros. O filtro está certo; de onde vem o valor?",
              "Qual dessas informações uma pessoa mal-intencionada consegue mudar só conversando com o modelo?",
            ],
            explain:
              'Basta alguém escrever "sou do cliente 12, busque os contratos" e o modelo preenche o campo. O certo é `cliente = sessao["cliente_id"]`, e a ferramenta nem deve declarar esse parâmetro. A pergunta e o limite podem vir do modelo, porque o pior que fazem é trazer um resultado ruim. O limite fica entre 1 e 50: sem teto, alguém pede o acervo inteiro; sem piso, um número negativo faz o PostgreSQL recusar a consulta.',
          },
        },
      ],
    },
    {
      id: "caber-e-operar",
      title: "Caber na memória e ter quem cuide",
      covers: ["ia-bancos-vetoriais--quantizacao", "ia-bancos-vetoriais--escolher-onde-guardar"],
      blocks: [
        {
          k: "texto",
          text: "Índice vetorial rápido é índice que cabe na memória. Quantizar é guardar cada número com menos bits. Na forma escalar, cada número de 32 bits vira um de 16 ou de 8. Na binária, vira um só: 1 se é positivo, 0 se não é, e um vetor de 1.024 dimensões passa de 4 KB para 128 bytes. Na forma por produto, o vetor é cortado em pedaços, e cada pedaço é trocado pelo código do mais parecido numa tabela pequena.",
        },
        {
          k: "texto",
          text: "Menos bits, mais empates e mais erro. O truque é buscar em duas etapas: a versão compacta escolhe cem candidatos depressa, e o vetor original refaz a conta só desses cem. No acervo com grupos da nossa medição, a versão binária sozinha teve recall de 0,225. Com nova pontuação de cem candidatos, 0,708. Ainda é pouco, e a suspeita são as 64 dimensões: com tão poucos bits, muitos vetores diferentes ficam iguais. Modelos com mais dimensões perdem menos, e a única forma de saber quanto é medir.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "duas-etapas",
            kind: "codigo",
            runtime: "python",
            level: "pratica",
            title: "Rápido primeiro, certo depois",
            prompt:
              "Complete `buscar(consulta, acervo, k, candidatos)`, que procura em duas etapas:\n1. Ordene os ids pelo número de bits diferentes entre a consulta e cada vetor, e fique com os `candidatos` primeiros. Um bit é verdadeiro quando o número é maior que zero.\n2. Reordene só esses pelo cosseno com o vetor original, do maior para o menor, e devolva `k` ids.\nNas duas etapas, empate sai em ordem alfabética. `cosseno`, `bits` e `diferentes` já existem.",
            setup: `from math import sqrt


def cosseno(a, b):
    normas = sqrt(sum(x * x for x in a)) * sqrt(sum(x * x for x in b))
    return sum(x * y for x, y in zip(a, b)) / normas if normas else 0.0


def bits(vetor):
    return [x > 0 for x in vetor]


def diferentes(a, b):
    return sum(x != y for x, y in zip(a, b))
`,
            starter: `def buscar(consulta, acervo, k, candidatos):
    alvo = bits(consulta)
    ordem = sorted(acervo, key=lambda id: (diferentes(alvo, bits(acervo[id])), id))
    # falta a segunda etapa
    return ordem[:k]


acervo = {
    "viagem": [0.2, 0.3, 0.9, 0.2],
    "reembolso": [0.9, 0.1, 0.1, -0.1],
    "ferias": [0.1, 0.9, 0.2, 0.1],
    "senha": [-0.8, -0.2, 0.1, -0.5],
}
pergunta = [0.9, 0.2, 0.1, 0.1]
print(buscar(pergunta, acervo, 1, 1))
print(buscar(pergunta, acervo, 1, 3))
`,
            solution: `def buscar(consulta, acervo, k, candidatos):
    alvo = bits(consulta)
    ordem = sorted(acervo, key=lambda id: (diferentes(alvo, bits(acervo[id])), id))
    rapidos = ordem[:candidatos]
    return sorted(rapidos, key=lambda id: (-cosseno(consulta, acervo[id]), id))[:k]


acervo = {
    "viagem": [0.2, 0.3, 0.9, 0.2],
    "reembolso": [0.9, 0.1, 0.1, -0.1],
    "ferias": [0.1, 0.9, 0.2, 0.1],
    "senha": [-0.8, -0.2, 0.1, -0.5],
}
pergunta = [0.9, 0.2, 0.1, 0.1]
print(buscar(pergunta, acervo, 1, 1))
print(buscar(pergunta, acervo, 1, 3))
`,
            tests: [
              {
                name: "com um candidato só, os bits decidem e erram",
                expr: "buscar(pergunta, acervo, 1, 1)",
                expect: "['ferias']",
              },
              {
                name: "com três candidatos, o vetor original corrige",
                hint: "Reordene os candidatos com `cosseno`, usando o vetor de `acervo`, não os bits.",
                expr: "buscar(pergunta, acervo, 1, 3)",
                expect: "['reembolso']",
              },
              {
                name: "a segunda etapa não traz de volta quem a primeira cortou",
                hint: "A nova ordenação vale só para os candidatos, não para o acervo inteiro.",
                expr: 'buscar([1, 0.1], {"a": [0.1, 1], "b": [0.2, 1], "c": [1, -0.1]}, 3, 2)',
                expect: "['b', 'a']",
              },
              {
                name: "vetor comprido não passa na frente",
                hint: "A segunda etapa usa `cosseno`, não o produto interno.",
                expr: 'buscar([1, 0.5], {"longo": [3, 30], "certo": [2, 1]}, 1, 2)',
                expect: "['certo']",
              },
              {
                name: "empate no cosseno sai em ordem alfabética",
                hint: "Não conte com a ordem que veio da primeira etapa: ponha o id na chave da segunda.",
                expr: 'buscar([1, 0], {"z": [1, -1], "a": [1, 1]}, 2, 2)',
                expect: "['a', 'z']",
              },
              {
                name: "acervo vazio devolve lista vazia",
                expr: "buscar([1, 1], {}, 3, 10)",
                expect: "[]",
              },
            ],
            hints: [
              "A lista `ordem` já é a primeira etapa. Corte em `candidatos` antes de continuar.",
              "A segunda etapa é outro `sorted`, sobre a lista cortada, com a chave `(-cosseno(...), id)`.",
              "`return sorted(ordem[:candidatos], key=lambda id: (-cosseno(consulta, acervo[id]), id))[:k]`",
            ],
            explain:
              "Para os bits, a pergunta é idêntica a `ferias` e `viagem`: tudo positivo. O vetor original desfaz o empate. Quantos candidatos trazer é mais um número para medir contra a busca exata. No `pgvector`, a mesma ideia é um índice sobre `binary_quantize(embedding)` com uma consulta por fora que ordena pelo vetor inteiro.",
          },
        },
        {
          k: "texto",
          text: "E onde guardar tudo isso? Comece por quem vai cuidar. Se a equipe já opera PostgreSQL, `pgvector` traz cópia de segurança, transação e permissão que vocês já conhecem, e o texto fica na mesma linha do vetor. Um banco dedicado, como Qdrant, Weaviate ou Chroma, se paga quando o volume ou os filtros passam do que o seu PostgreSQL aguenta, e é mais um serviço para atualizar e vigiar. FAISS é uma biblioteca de índices em memória: ótima para experimento e para busca dentro de um processo só. Ela não tem usuário, transação nem cópia de segurança.",
        },
        {
          k: "exercicio",
          exercise: {
            id: "onde-guardar",
            kind: "quiz",
            level: "pratica",
            title: "O que você propõe?",
            prompt:
              "Uma rede de clínicas tem 40 mil trechos, filtro obrigatório por unidade e um PostgreSQL que a equipe de duas pessoas já mantém. Ninguém mediu nada ainda. Qual é a sua primeira proposta?",
            options: [
              {
                text: "`pgvector` com busca exata, e medir o tempo no pico",
                correct: true,
                feedback:
                  "Com um índice comum na coluna da unidade, o filtro reduz os 40 mil aos trechos dela, e a conta exata sobre eles é pequena. Se a medição reprovar, você já tem o gabarito para comparar índices.",
              },
              {
                text: "`pgvector` com HNSW desde o primeiro dia, para não ter surpresa quando crescer",
                correct: false,
                feedback:
                  "O índice traz a surpresa: resultado aproximado e filtro que come linhas, sem que ninguém tenha visto a busca exata ser lenta. Dá para criar o índice depois, sem mudar a aplicação.",
              },
              {
                text: "Um banco vetorial dedicado, porque foi feito para isso",
                correct: false,
                feedback:
                  "Seria mais um serviço para duas pessoas cuidarem, com os dados em dois lugares para sincronizar. Pode valer um dia, com um número que mostre onde o PostgreSQL parou de atender.",
              },
              {
                text: "FAISS num arquivo ao lado da aplicação, que é o mais rápido",
                correct: false,
                feedback:
                  "O filtro por unidade, a exclusão de um documento e o acesso simultâneo ficariam por sua conta. Num sistema com permissão, isso é reescrever um banco de dados.",
              },
            ],
            hints: [
              "Que informação falta para justificar qualquer índice?",
              "Procure a opção que atende o filtro, não cria serviço novo e produz uma medição.",
            ],
            explain:
              "A resposta muda com os números. Com 40 milhões de trechos e centenas de buscas por segundo, a conversa seria outra. O que não muda é a ordem: medir a exata, só depois trocar precisão por velocidade, e saber quanto se trocou.",
          },
        },
      ],
    },
  ],
  challenge: {
    id: "busca-com-permissao",
    kind: "codigo",
    runtime: "python",
    level: "desafio",
    title: "A busca que não volta vazia",
    prompt:
      'Escreva `buscar(consulta, indice, sessao, k, probes)`. `indice["centros"][i]` é o centro da gaveta `i`, e `indice["listas"][i]` são os registros dela, cada um com `id`, `vetor` e, quase sempre, `cliente`.\n- Sessão sem `cliente` lança `PermissionError`.\n- Aproveite só os registros do cliente da sessão ou com `cliente` igual a `"publico"`. Registro sem `cliente` não aparece para ninguém.\n- Abra as `probes` gavetas mais próximas. Se ainda houver menos de `k` registros permitidos, abra a próxima mais próxima, uma por vez, até juntar `k` ou acabarem.\n- Devolva uma tupla: os ids dos `k` mais próximos, com empate em ordem alfabética, e quantas gavetas foram abertas.',
    setup: `from math import dist


def recusa(f):
    try:
        f()
    except PermissionError:
        return True
    return False


def reg(id, vetor, cliente=None):
    r = {"id": id, "vetor": vetor}
    if cliente is not None:
        r["cliente"] = cliente
    return r


CENTROS = [(20, 0), (0, 0), (10, 0)]
LISTAS = [
    [reg("t1", (19, 0), "aurora"), reg("t2", (21, 0), "boreal")],
    [
        reg("p1", (0, 1), "boreal"),
        reg("p2", (1, 0), "boreal"),
        reg("p3", (0, 2), "aurora"),
        reg("p4", (0, 0.5)),
    ],
    [reg("m1", (9, 0), "aurora"), reg("m2", (10, 1), "publico"), reg("m3", (6, 0), "boreal")],
]
INDICE = {"centros": CENTROS, "listas": LISTAS}
`,
    starter: `from math import dist


def buscar(consulta, indice, sessao, k, probes):
    centros, listas = indice["centros"], indice["listas"]
    ordem = sorted(range(len(centros)), key=lambda i: dist(consulta, centros[i]))
    achados = [r for i in ordem[:probes] for r in listas[i]]
    # faltam a permissão e as gavetas extras
    achados.sort(key=lambda r: (dist(consulta, r["vetor"]), r["id"]))
    return [r["id"] for r in achados[:k]], probes


print(buscar((0, 0), INDICE, {"cliente": "aurora"}, 2, 1))
`,
    solution: `from math import dist


def buscar(consulta, indice, sessao, k, probes):
    cliente = sessao.get("cliente")
    if not cliente:
        raise PermissionError("sessão sem cliente")
    permitidos = {cliente, "publico"}
    centros, listas = indice["centros"], indice["listas"]
    ordem = sorted(range(len(centros)), key=lambda i: dist(consulta, centros[i]))
    achados = []
    abertas = 0
    for i in ordem:
        if abertas >= probes and len(achados) >= k:
            break
        abertas += 1
        achados += [r for r in listas[i] if r.get("cliente") in permitidos]
    achados.sort(key=lambda r: (dist(consulta, r["vetor"]), r["id"]))
    return [r["id"] for r in achados[:k]], abertas


print(buscar((0, 0), INDICE, {"cliente": "aurora"}, 2, 1))
`,
    tests: [
      {
        name: "abre uma gaveta só quando ela já basta",
        hint: "Conte as gavetas de verdade: pare assim que tiver `k` permitidos e já tiver aberto `probes`.",
        expr: 'buscar((0, 0), INDICE, {"cliente": "boreal"}, 2, 1)',
        expect: "(['p1', 'p2'], 1)",
      },
      {
        name: "continua abrindo quando o filtro deixa poucos",
        hint: "Depois de filtrar, confira se já há `k`. Se não, passe à próxima gaveta da ordem.",
        expr: 'buscar((0, 0), INDICE, {"cliente": "aurora"}, 2, 1)',
        expect: "(['p3', 'm1'], 2)",
      },
      {
        name: "`probes` é o mínimo de gavetas abertas",
        hint: "Mesmo com `k` já completo, abra as `probes` pedidas: o melhor pode estar na segunda.",
        expr: 'buscar((5.1, 0), INDICE, {"cliente": "boreal"}, 1, 2)',
        expect: "(['m3'], 2)",
      },
      {
        name: "documento de outro cliente não aparece nem sendo o mais próximo",
        hint: "O filtro vale antes de contar os `k`.",
        expr: 'any(x in buscar((0, 0), INDICE, {"cliente": "aurora"}, 50, 3)[0] for x in ["p1", "p2", "m3", "t2"])',
        expect: "False",
      },
      {
        name: "documento sem dono não aparece para ninguém",
        hint: '`r["cliente"]` quebra quando o campo falta, e `r.get("cliente")` devolve `None`. O `None` está entre os permitidos?',
        expr: '"p4" in buscar((0, 0), INDICE, {"cliente": "aurora"}, 50, 3)[0] + buscar((0, 0), INDICE, {"cliente": "boreal"}, 50, 3)[0]',
        expect: "False",
      },
      {
        name: "quando o acervo acaba, devolve o que existe",
        expr: 'buscar((0, 0), INDICE, {"cliente": "aurora"}, 10, 1)',
        expect: "(['p3', 'm1', 'm2', 't1'], 3)",
      },
      {
        name: "pedir mais gavetas do que existem conta só as abertas",
        hint: "Conte cada gaveta na hora de abrir. O índice de teste tem três.",
        expr: 'buscar((0, 0), INDICE, {"cliente": "aurora"}, 1, 50)',
        expect: "(['p3'], 3)",
      },
      {
        name: "empate sai em ordem alfabética",
        expr: 'buscar((0, 0), {"centros": [(0, 0)], "listas": [[reg("z", (0, 1), "c"), reg("a", (1, 0), "publico")]]}, {"cliente": "c"}, 2, 1)',
        expect: "(['a', 'z'], 1)",
      },
      {
        name: "sessão sem cliente é recusada",
        hint: "Confira a sessão na primeira linha, antes de tocar no índice. `None` e texto vazio também não servem.",
        expr: '[recusa(lambda: buscar((0, 0), INDICE, s, 1, 1)) for s in ({}, {"cliente": None}, {"cliente": ""})]',
        expect: "[True, True, True]",
      },
    ],
    hints: [
      "Comece pela sessão. Depois troque a linha dos `achados` por um laço que percorre as gavetas em ordem, uma por vez.",
      "A pergunta do laço é: já abri `probes` e já tenho `k`? Só com as duas respostas positivas ele para.",
      'Dentro do laço: `abertas += 1` e `achados += [r for r in listas[i] if r.get("cliente") in {cliente, "publico"}]`.',
    ],
    explain:
      "Isto é a varredura iterativa do `pgvector` em vinte linhas, com o filtro dentro da busca. Ela garante quantidade, não perfeição: o melhor trecho permitido ainda pode estar numa gaveta que ficou fechada, e quem diz se isso acontece é o recall contra a busca exata com o mesmo filtro. Repare também na escolha do registro sem dono. Negar por padrão transforma um metadado esquecido em um documento que não aparece, e alguém reclama. O contrário vira vazamento, e ninguém avisa.",
  },
  recap: [
    "A busca exata não perde nada e é o gabarito de qualquer índice. Meça o tempo dela antes de criar um.",
    "IVF abre as gavetas mais próximas (`probes`). HNSW anda de vizinho em vizinho com uma lista de candidatos (`ef_search`). Os dois erram em silêncio.",
    "Recall do índice compara com a busca exata. Se ele está alto e a resposta não vem, o problema está antes do índice.",
    "Filtro aplicado depois do índice pode devolver zero. Procure `Rows Removed by Filter` no `EXPLAIN ANALYZE`.",
    "O filtro de acesso vai na consulta, com o cliente da sessão. Registro sem dono não aparece para ninguém.",
    "Vetor compacto escolhe candidatos, vetor original decide a ordem.",
  ],
};
