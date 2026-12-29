import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "ed-python-fluxo-em-memoria",
  opening:
    "Na Rota Verde Fluvial, o script que soma os fretes do dia rodou em 0,2 segundo no arquivo de teste com 200 manifestos. Na virada do mês, com 2 milhões de linhas vindas de seis portos, o processo parou no meio por falta de memória, um erro conhecido como OOM (Out of Memory, quando o programa pede mais RAM do que existe disponível). A regra de negócio não mudou. O que derrubou o script foi carregar o arquivo inteiro antes de processar a primeira linha.",
  goal: "No fim você escreve geradores encadeados com `yield`, agrupa registros em lotes com memória constante, soma valores monetários sem erro de ponto flutuante usando `Decimal` e mede tempo e pico de RAM com `time.perf_counter()` e `tracemalloc`.",
  chapters: [
    {
      id: "iteravel-iterador-e-yield",
      title: "Um registro por vez: iterável, iterador e yield",
      covers: [
        "ed-python-fluxo-em-memoria--iteravel-vs-iterador",
        "ed-python-fluxo-em-memoria--yield-em-fluxo",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando você chama `arquivo.readlines()` ou monta uma lista com `[parsear(l) for l in f]`, o Python reserva memória para todos os registros ao mesmo tempo. Se cada dicionário ocupa cerca de 500 bytes, dois milhões deles passam facilmente de 1 GB antes mesmo de o primeiro valor ser somado. Para processar arquivos maiores que a RAM, o programa precisa trabalhar em fluxo: ler uma linha, transformar, entregar e liberar a memória dela antes de pedir a próxima.",
        },
        {
          k: "texto",
          text: "Em Python, vale separar dois conceitos que parecem iguais no `for`. Um iterável é qualquer objeto que sabe produzir um iterador quando você chama `iter(obj)`: listas, tuplas, dicionários e arquivos abertos são iteráveis. Já o iterador é o cursor que guarda a posição atual e entrega o próximo item a cada chamada de `next(it)`. Quando não há mais elementos, `next(it)` levanta a exceção `StopIteration`, sinal que o `for` captura silenciosamente para encerrar o laço. A diferença prática é imediata: uma lista pode ser percorrida várias vezes, porque cada `for` cria um cursor novo; um iterador só pode ser percorrido uma única vez.",
        },
        {
          k: "texto",
          text: 'A forma mais limpa de criar um iterador próprio é uma função geradora, escrita com `yield` no lugar de `return`. Ao chamar a função, o corpo ainda não roda: o Python devolve um objeto gerador pronto para avançar sob demanda. A cada `next()`, a função executa até o próximo `yield`, entrega aquele registro e pausa o estado local ali mesmo. Para transformações curtas de uma linha, você também pode usar expressões geradoras com parênteses, como `(r["peso_kg"] for r in registros)`, que têm o mesmo efeito de memória constante sem criar lista.',
        },
        {
          k: "codigo",
          lang: "python",
          title: "Gerador que filtra despachos sob demanda",
          code: `def filtrar_frias(registros):
    for reg in registros:
        if reg["tipo"] == "FRIA":
            yield reg


despachos = [
    {"id": "M-1", "tipo": "SECA", "peso_kg": 400},
    {"id": "M-2", "tipo": "FRIA", "peso_kg": 180},
    {"id": "M-3", "tipo": "FRIA", "peso_kg": 250},
]

fluxo = filtrar_frias(despachos)
print(next(fluxo)["id"])
print(len(list(fluxo)))
print(len(list(fluxo)))`,
          notes: [
            {
              from: 1,
              to: 4,
              text: "A função não cria nenhuma lista interna. Ela entrega um dicionário por vez com `yield`.",
            },
            {
              from: 13,
              text: "Chamar `filtrar_frias` não percorre os dados ainda; só cria o gerador.",
            },
            {
              from: 14,
              text: "`next(fluxo)` avança até `M-2` e pausa. `M-3` ainda nem foi lido.",
            },
            {
              from: 15,
              to: 16,
              text: "O primeiro `list(fluxo)` consome o que restava (`M-3`). O segundo devolve lista vazia porque o gerador já se esgotou.",
            },
          ],
          output: `M-2
1
0`,
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Contar antes e gravar depois esgota o gerador",
          text: "Um erro caro em pipelines é fazer `total = sum(1 for _ in fluxo)` para registrar no log quantas linhas chegaram e, na linha seguinte, rodar `for reg in fluxo:` para gravar no banco. Como `fluxo` é de passagem única, o segundo laço recebe zero itens e a carga termina em silêncio sem gravar nada. Para contar e gravar na mesma passagem, incremente um contador dentro do próprio laço de gravação.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed07-prever-esgotado",
            title: "O que sobra na segunda passagem?",
            level: "aquecimento",
            lang: "python",
            prompt:
              "O código abaixo cria um gerador de pesos de embarcações da Rota Verde Fluvial e tenta usá-lo duas vezes. Escreva exatamente o que será impresso, linha por linha.",
            code: `def pesos_validos(lista):
    for p in lista:
        if p > 0:
            yield p

gen = pesos_validos([120, -5, 80, 0, 50])
print(sum(gen))
print(list(gen))`,
            accept: ["250\n[]"],
            hints: [
              "Quais números da lista passam no filtro `p > 0`?",
              "`sum(gen)` percorre o gerador até o fim. O que resta para `list(gen)`?",
            ],
            explain:
              "`sum(gen)` consome `120`, `80` e `50`, imprimindo `250`, e leva o gerador ao fim. Quando `list(gen)` roda logo depois, não há mais nenhum elemento para entregar, resultando em `[]`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed07-gerador-frias",
            title: "Filtre cargas refrigeradas em fluxo",
            level: "pratica",
            prompt:
              'Implemente a função geradora `filtrar_refrigerados(registros)`:\n- Ela recebe qualquer iterável (inclusive um iterador de passagem única) de dicionários com chaves `porto`, `tipo` e `peso_kg`.\n- Deve usar `yield` para devolver apenas os registros com `tipo == "FRIA"` e `peso_kg > 0`, na ordem de chegada.\n- O retorno precisa ser um iterador (não uma lista pronta).',
            starter: `def filtrar_refrigerados(registros):
    saida = []
    for r in registros:
        if r["tipo"] == "FRIA":
            saida.append(r)
    return saida


amostra = [
    {"porto": "PRT-MAN", "tipo": "FRIA", "peso_kg": 120},
    {"porto": "PRT-SAN", "tipo": "SECA", "peso_kg": 300},
]
print(list(filtrar_refrigerados(amostra)))
`,
            solution: `def filtrar_refrigerados(registros):
    for r in registros:
        if r["tipo"] == "FRIA" and r["peso_kg"] > 0:
            yield r


amostra = [
    {"porto": "PRT-MAN", "tipo": "FRIA", "peso_kg": 120},
    {"porto": "PRT-SAN", "tipo": "SECA", "peso_kg": 300},
]
print(list(filtrar_refrigerados(amostra)))
`,
            tests: [
              {
                name: "devolve um iterador, não uma lista pronta",
                hint: "Troque a lista acumulada por `yield` para devolver um gerador.",
                expr: `(lambda g: iter(g) is g and not isinstance(g, list))(filtrar_refrigerados([]))`,
                expect: "True",
              },
              {
                name: "filtra apenas carga FRIA com peso positivo",
                hint: "Verifique tanto `tipo == 'FRIA'` quanto `peso_kg > 0`.",
                expr: `list(filtrar_refrigerados([{"porto": "PRT-MAN", "tipo": "FRIA", "peso_kg": 120}, {"porto": "PRT-SAN", "tipo": "SECA", "peso_kg": 300}, {"porto": "PRT-BEL", "tipo": "FRIA", "peso_kg": 0}, {"porto": "PRT-BEL", "tipo": "FRIA", "peso_kg": -10}, {"porto": "PRT-MAC", "tipo": "FRIA", "peso_kg": 45}]))`,
                expect:
                  "[{'porto': 'PRT-MAN', 'tipo': 'FRIA', 'peso_kg': 120}, {'porto': 'PRT-MAC', 'tipo': 'FRIA', 'peso_kg': 45}]",
              },
              {
                name: "funciona recebendo um iterador de passagem única",
                hint: "Não chame `len()` nem indexe `registros`; apenas itere com `for`.",
                expr: `next(filtrar_refrigerados(iter([{"porto": "PRT-MAN", "tipo": "SECA", "peso_kg": 10}, {"porto": "PRT-SAN", "tipo": "FRIA", "peso_kg": 80}])))`,
                expect: "{'porto': 'PRT-SAN', 'tipo': 'FRIA', 'peso_kg': 80}",
              },
              {
                name: "entrada vazia não produz itens",
                expr: "list(filtrar_refrigerados(iter([])))",
                expect: "[]",
              },
            ],
            hints: [
              "Remova a lista `saida` e entregue cada item válido com `yield r`.",
              'Peso igual a zero ou negativo não deve passar: use `r["peso_kg"] > 0`.',
            ],
            explain:
              "Com `yield`, a função devolve um gerador: `iter(g) is g` é verdadeiro e nenhum registro fica retido em lista intermediária. Mesmo se a entrada tiver milhões de linhas vindas de um arquivo aberto, o filtro mantém memória constante.",
          },
        },
      ],
    },
    {
      id: "encadeamento-e-armadilhas",
      title: "Encadear etapas e fugir das armadilhas de materialização",
      covers: [
        "ed-python-fluxo-em-memoria--encadeamento-de-geradores",
        "ed-python-fluxo-em-memoria--armadilhas-materializacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um pipeline real raramente faz uma única coisa. Ele lê linhas brutas, separa campos, padroniza códigos de porto e descarta entradas inválidas. Quando cada etapa é um gerador que recebe o iterável da etapa anterior, você conecta todas como peças de encanamento: um registro entra na ponta, atravessa cada filtro e chega ao destino antes de o próximo ser lido do disco. Além de economizar memória, separar etapas em funções pequenas facilita testar cada regra isoladamente.",
        },
        {
          k: "diagrama",
          caption: "Pipeline encadeado: apenas um registro ocupa cada etapa por vez",
          diagram: {
            type: "fluxo",
            direction: "horizontal",
            nodes: [
              { id: "ler", label: "ler_linhas", hint: "1 linha do disco" },
              { id: "parse", label: "parsear", hint: "dict bruto" },
              { id: "norm", label: "normalizar", hint: "porto em maiúscula" },
              { id: "filt", label: "filtrar", hint: "peso_kg > 0", accent: true },
            ],
            edges: [
              { from: "ler", to: "parse", label: "yield" },
              { from: "parse", to: "norm", label: "yield" },
              { from: "norm", to: "filt", label: "yield" },
            ],
          },
        },
        {
          k: "codigo",
          lang: "python",
          title: "Três geradores encadeados processando texto bruto",
          code: `def parsear(linhas):
    for linha in linhas:
        porto, peso = linha.split(";")
        yield {"porto": porto, "peso_kg": int(peso)}

def normalizar(registros):
    for reg in registros:
        yield {"porto": reg["porto"].strip().upper(), "peso_kg": reg["peso_kg"]}

def filtrar_positivos(registros):
    for reg in registros:
        if reg["peso_kg"] > 0:
            yield reg

brutas = iter([" prt-man ; 320 ", "prt-san;0", "prt-bel;150"])
pipeline = filtrar_positivos(normalizar(parsear(brutas)))
for item in pipeline:
    print(item["porto"], item["peso_kg"])`,
          notes: [
            {
              from: 16,
              text: "Nenhuma linha foi lida ainda; `pipeline` apenas conectou os três geradores.",
            },
            {
              from: 17,
              to: 18,
              text: "O `for` final puxa um item por vez atravessando todas as etapas.",
            },
          ],
          output: `PRT-MAN 320
PRT-BEL 150`,
        },
        {
          k: "texto",
          text: "Esse desenho mantém a RAM estável mesmo quando o arquivo cresce cem vezes. Porém, basta uma única chamada descuidada no meio da cadeia para destruir o fluxo e materializar (trazer tudo de uma vez para a memória) milhões de registros. O sintoma costuma aparecer só em produção, quando o arquivo diário ultrapassa o tamanho do lote de teste.",
        },
        {
          k: "tabela",
          caption: "Chamadas que quebram o fluxo constante em memória",
          head: ["Chamada", "Por que estoura a RAM", "Alternativa em fluxo"],
          rows: [
            [
              "`list(gen)` ou `tuple(gen)`",
              "Aloca todos os itens numa sequência em memória",
              "Iterar direto no `for` ou agrupar em lotes fixos",
            ],
            [
              "`sorted(gen)`",
              "Precisa ler todos os itens antes de saber qual é o menor",
              "Ordenar no banco de destino ou usar ordenação externa em disco",
            ],
            [
              "`arquivo.readlines()`",
              "Carrega todas as linhas do arquivo numa lista",
              "Iterar direto sobre o objeto arquivo (`for linha in f:`)",
            ],
            [
              "`len(list(gen))`",
              "Materializa só para contar e ainda esgota o gerador",
              "Manter um contador `lidos += 1` durante o consumo",
            ],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "ed07-achar-materializacao",
            title: "Onde o fluxo foi quebrado?",
            level: "pratica",
            lang: "python",
            prompt:
              "O script abaixo deveria processar manifestos da Rota Verde Fluvial em memória constante. Marque exatamente as duas linhas que materializam o arquivo inteiro na RAM.",
            code: `def carregar(caminho):
    with open(caminho, encoding="utf-8") as f:
        brutas = f.readlines()
        parsed = (linha.strip().split(";") for linha in brutas)
        validas = (cols for cols in parsed if len(cols) == 3)
        ordenadas = sorted(validas, key=lambda c: c[0])
        for item in ordenadas:
            processar(item)`,
            lines: [3, 6],
            hints: [
              "Procure um método de arquivo que devolve lista pronta em vez de iterar linha a linha.",
              "Há também uma função embutida do Python que precisa ver todos os registros para ordenar.",
            ],
            explain:
              "Na linha 3, `f.readlines()` carrega o arquivo inteiro numa lista. Na linha 6, `sorted(validas, ...)` consome todo o gerador e cria outra lista gigante em memória para ordenar. As linhas 4 e 5 usam expressões geradoras e mantêm fluxo constante.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "ed07-quiz-dupla-passagem",
            title: "Contar e gravar sem esgotar",
            level: "aquecimento",
            prompt:
              "Você encadeou três geradores em `fluxo` e precisa gravar os registros válidos no banco e imprimir ao final quantos foram gravados. Qual abordagem preserva memória constante?",
            options: [
              {
                text: "Converter `fluxo` com `list(fluxo)`, ler `len()` e depois gravar.",
                correct: false,
                feedback:
                  "Chamar `list(fluxo)` traz todos os registros para a RAM de uma vez e anula o ganho dos geradores.",
              },
              {
                text: "Contar com `sum(1 for _ in fluxo)` e em seguida gravar no laço.",
                correct: false,
                feedback:
                  "`sum` esgota o gerador na primeira passada; o laço seguinte não recebe nenhum registro.",
              },
              {
                text: "Incrementar um contador dentro do mesmo laço que grava os registros.",
                correct: true,
                feedback:
                  "Você percorre o gerador uma única vez, sem guardar registros na RAM e com a contagem exata do que foi gravado.",
              },
              {
                text: "Duplicar o gerador com `itertools.tee(fluxo, 2)` e percorrer ambos.",
                correct: false,
                feedback:
                  "Se você consome um lado inteiro do `tee` antes do outro, ele guarda todos os itens em buffer na memória.",
              },
            ],
            hints: [
              "Lembre que um gerador só anda para frente uma vez.",
              "Você não precisa saber o total antes de começar o laço; basta saber no final.",
            ],
            explain:
              "Manter `gravados += 1` (ou `gravados += len(lote)`) no mesmo laço de consumo resolve a contagem em passagem única e custo de memória O(1).",
          },
        },
      ],
    },
    {
      id: "lotes-com-batched",
      title: "Lotes de tamanho fixo: nem 1 por vez, nem tudo junto",
      covers: ["ed-python-fluxo-em-memoria--lotes-com-batched"],
      blocks: [
        {
          k: "texto",
          text: "Processar um registro por vez economiza RAM, mas gravar um registro por vez no banco de dados com `COMMIT` individual derruba a vazão: cada confirmação paga viagem de rede e escrita em disco. No extremo oposto, juntar todos os dois milhões de registros num único `INSERT` estoura a memória. O equilíbrio usado em engenharia de dados é o lote (batch) de tamanho fixo, como 1.000 ou 5.000 linhas, amortizando o custo de I/O enquanto mantém o teto de RAM previsível.",
        },
        {
          k: "texto",
          text: "Desde o Python 3.12, o módulo `itertools` traz `batched(iteravel, n)`, que consome o iterável sob demanda e entrega tuplas de até `n` elementos (a última pode ser menor). A memória ocupada fica limitada ao tamanho de um único lote, não importa se o arquivo tem dez mil ou cinquenta milhões de linhas. Em versões anteriores ao 3.12, o mesmo padrão é escrito em poucas linhas com `itertools.islice(it, n)` dentro de um laço `while`, parando assim que `islice` devolve uma tupla vazia.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Agrupando um fluxo em lotes com itertools.batched",
          code: `from itertools import batched

manifestos = (f"MAN-{i:03d}" for i in range(1, 8))
for numero, lote in enumerate(batched(manifestos, 3), start=1):
    print(f"Lote {numero}: {lote}")`,
          notes: [
            { from: 1, text: "`batched` faz parte da biblioteca padrão desde o Python 3.12." },
            {
              from: 3,
              text: "A entrada é uma expressão geradora: nenhum item existe antes do laço.",
            },
            {
              from: 4,
              text: "Cada `lote` é uma tupla de até 3 itens; o último sai com o restante.",
            },
          ],
          output: `Lote 1: ('MAN-001', 'MAN-002', 'MAN-003')
Lote 2: ('MAN-004', 'MAN-005', 'MAN-006')
Lote 3: ('MAN-007',)`,
        },
        {
          k: "pense",
          question:
            "Se o último lote de um arquivo com 10.003 linhas tem apenas 3 linhas e `tamanho = 1000`, ele deve ser descartado ou gravado?",
          answer:
            "Deve ser gravado. Um bug frequente em implementações manuais de lote é só gravar quando `len(buffer) == tamanho` e esquecer de gravar o restante depois que o `for` termina, perdendo silenciosamente as últimas linhas do arquivo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "ed07-codigo-lotes",
            title: "Construa um gerador de lotes seguro",
            level: "pratica",
            prompt:
              "Implemente a função geradora `ler_em_lotes(iteravel, tamanho)`:\n- Deve devolver um iterador que produz tuplas de até `tamanho` elementos, preservando a ordem original.\n- O último lote pode ter menos de `tamanho` elementos, mas nunca pode ser vazio.\n- Deve aceitar iteradores de passagem única sem materializar a entrada inteira.\n- Se `tamanho <= 0`, deve levantar `ValueError` ao chamar ou consumir o gerador.",
            setup: `def _levantou_value_error(fn):
    try:
        fn()
    except ValueError:
        return True
    return False`,
            starter: `def ler_em_lotes(iteravel, tamanho):
    itens = list(iteravel)
    return [tuple(itens[i : i + tamanho]) for i in range(0, len(itens), tamanho)]


print(list(ler_em_lotes(range(5), 2)))
`,
            solution: `from itertools import islice


def ler_em_lotes(iteravel, tamanho):
    if tamanho <= 0:
        raise ValueError("tamanho deve ser positivo")
    it = iter(iteravel)
    while True:
        lote = tuple(islice(it, tamanho))
        if not lote:
            break
        yield lote


print(list(ler_em_lotes(range(5), 2)))
`,
            tests: [
              {
                name: "devolve lotes em tuplas e inclui o resto no final",
                hint: "Verifique se o último lote com menos elementos não está sendo descartado.",
                expr: "list(ler_em_lotes([10, 20, 30, 40, 50], 2))",
                expect: "[(10, 20), (30, 40), (50,)]",
              },
              {
                name: "devolve um iterador preguiçoso",
                hint: "Use `yield` (ou retorne `batched(...)`) em vez de retornar uma lista.",
                expr: "(lambda g: iter(g) is g and not isinstance(g, list))(ler_em_lotes(iter([1, 2, 3]), 2))",
                expect: "True",
              },
              {
                name: "funciona com iterador de passagem única e tamanho exato",
                expr: "list(ler_em_lotes((x for x in ['A', 'B', 'C', 'D']), 2))",
                expect: "[('A', 'B'), ('C', 'D')]",
              },
              {
                name: "entrada vazia não produz lote vazio",
                expr: "list(ler_em_lotes(iter([]), 3))",
                expect: "[]",
              },
              {
                name: "tamanho zero ou negativo levanta ValueError",
                hint: "Valide `if tamanho <= 0: raise ValueError(...)` antes do laço.",
                expr: "_levantou_value_error(lambda: list(ler_em_lotes([1, 2], 0))) and _levantou_value_error(lambda: list(ler_em_lotes([1, 2], -2)))",
                expect: "True",
              },
            ],
            hints: [
              "Você pode usar `itertools.islice(it, tamanho)` num laço `while`, ou `itertools.batched(iteravel, tamanho)`.",
              "Atenção: em funções geradoras com `yield`, o `if tamanho <= 0: raise ValueError(...)` só roda no primeiro `next()` ou `list()`. O teste consome o resultado com `list(...)`.",
            ],
            explain:
              "Com `islice` (ou `batched`), cada passo lê no máximo `tamanho` itens do iterador de entrada. Se o arquivo tiver 10 milhões de linhas e `tamanho = 1000`, apenas mil itens ocupam memória por vez, e o último lote parcial nunca se perde.",
          },
        },
      ],
    },
    {
      id: "decimal-para-valores",
      title: "Dinheiro e peso faturado sem erro de float",
      covers: ["ed-python-fluxo-em-memoria--decimal-para-valores"],
      blocks: [
        {
          k: "texto",
          text: "Números `float` em Python usam ponto flutuante binário (padrão IEEE 754). Frações simples na base 10, como `0.1` e `0.2`, viram dízimas infinitas em base 2 e são truncadas na representação interna. Em uma soma de dez fretes da Rota Verde Fluvial, a diferença pode aparecer na décima sexta casa; em dois milhões de lançamentos, os erros acumulam e fazem o fechamento divergir no centavo do sistema financeiro.",
        },
        {
          k: "comparacao",
          left: {
            title: "Passando float para Decimal",
            verdict: "evite",
            text: "Quando você escreve `Decimal(19.99)` sem aspas, o Python converte `19.99` para `float` primeiro. O `Decimal` recebe o valor já impreciso e guarda todas as casas erradas dele.",
            code: {
              lang: "python",
              code: `from decimal import Decimal
print(Decimal(0.1))
# 0.1000000000000000055511151231257827021181583404541015625`,
            },
          },
          right: {
            title: "Construindo Decimal a partir de string",
            verdict: "prefira",
            text: 'Passar o texto original vindo do CSV ou JSON (`Decimal("19.99")`) evita o `float` intermediário e mantém a representação decimal exata.',
            code: {
              lang: "python",
              code: `from decimal import Decimal
print(Decimal("0.1") + Decimal("0.2"))
# 0.3`,
            },
          },
        },
        {
          k: "texto",
          text: 'Ao somar com `sum()`, passe `Decimal("0")` como valor inicial (`sum(valores, Decimal("0"))`), porque o padrão do `sum` é inteiro `0` e listas vazias fariam a função devolver `int` em vez de `Decimal`. Quando uma taxa de frete exigir arredondamento ao centavo (por exemplo, `12.345` virando `12.35`), declare a regra explicitamente com `.quantize(Decimal("0.01"), rounding=ROUND_HALF_UP)` em vez de depender do arredondamento padrão `ROUND_HALF_EVEN` (arredondamento bancário para o par mais próximo).',
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "ed07-prever-decimal",
            title: "Float contra Decimal na soma simples",
            level: "aquecimento",
            lang: "python",
            prompt: "Escreva exatamente o que o trecho abaixo imprime na tela, linha por linha.",
            code: `from decimal import Decimal

print(0.1 + 0.2 == 0.3)
print(Decimal("0.1") + Decimal("0.2") == Decimal("0.3"))
print(Decimal("12.50") + Decimal("0.05"))`,
            accept: ["False\nTrue\n12.55"],
            hints: [
              "Em binário, `0.1 + 0.2` resulta em `0.30000000000000004`.",
              "Com strings, `Decimal` preserva as casas decimais exatas.",
            ],
            explain:
              "A primeira linha imprime `False` por causa da representação binária de `0.1` e `0.2`. As duas seguintes usam `Decimal` a partir de string e preservam a aritmética exata de base 10.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "ed07-lacunas-decimal",
            title: "Some fretes preservando o centavo",
            level: "pratica",
            lang: "python",
            prompt:
              'Complete a função para somar o campo `valor_frete` (string) de um fluxo de manifestos usando `Decimal`, garantindo que uma entrada vazia devolva `Decimal("0")`.',
            template: `from decimal import {{1}}

def total_frete(manifestos):
    return sum(({{2}}(m["valor_frete"]) for m in manifestos), {{3}})`,
            blanks: [
              { accept: ["Decimal"] },
              { accept: ["Decimal"] },
              { accept: ['Decimal("0")', "Decimal('0')", 'Decimal("0.00")', "Decimal('0.00')"] },
            ],
            hints: [
              "Importe a classe principal do módulo `decimal`.",
              "No segundo argumento de `sum`, informe o zero em formato `Decimal` a partir de string.",
            ],
            explain:
              'Passar `Decimal("0")` como valor inicial garante tipo `Decimal` mesmo quando o iterável está vazio, e construir cada parcela direto da string evita passar por `float`.',
          },
        },
      ],
    },
    {
      id: "recursos-e-medicao",
      title: "Fechar recursos com with e provar o ganho medindo",
      covers: [
        "ed-python-fluxo-em-memoria--gerenciamento-recursos-with",
        "ed-python-fluxo-em-memoria--medicao-tempo-e-memoria",
      ],
      blocks: [
        {
          k: "texto",
          text: "Abrir arquivos com `f = open(caminho)` e fechar lá embaixo com `f.close()` parece seguro até uma linha malformada levantar exceção no meio do laço. O `f.close()` nunca executa, o descritor de arquivo fica aberto e, em um pipeline que processa milhares de arquivos por dia, o sistema operacional recusa abrir novos arquivos com `Too many open files`. Em arquivos de saída, esquecer de fechar também pode deixar o buffer final sem gravar no disco. O bloco `with` (gerenciador de contexto) garante o fechamento automático tanto no fim normal quanto em qualquer exceção.",
        },
        {
          k: "texto",
          text: "Otimização sem medição vira palpite. Para provar que trocar listas por geradores realmente reduziu o consumo, a biblioteca padrão oferece duas ferramentas diretas: `time.perf_counter()` para medir tempo decorrido com alta resolução (monotônico, sem sofrer saltos se o relógio do sistema ajustar o horário) e `tracemalloc` para registrar o pico de memória alocada pelo interpretador Python durante o trecho medido. Vale lembrar que `tracemalloc` enxerga alocações gerenciadas pelo Python, não buffers externos de bibliotecas em C.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Comparando pico de memória entre lista e gerador",
          code: `import time
import tracemalloc

def medir(fn):
    tracemalloc.start()
    inicio = time.perf_counter()
    resultado = fn()
    duracao = time.perf_counter() - inicio
    _, pico = tracemalloc.get_traced_memory()
    tracemalloc.stop()
    return resultado, duracao, pico

res_lista, _, pico_lista = medir(lambda: sum([i for i in range(50_000)]))
res_gen, _, pico_gen = medir(lambda: sum(i for i in range(50_000)))
print(res_lista == res_gen, pico_gen < pico_lista)`,
          notes: [
            {
              from: 5,
              text: "`tracemalloc.start()` passa a rastrear alocações feitas pelo Python.",
            },
            { from: 6, text: "`perf_counter()` mede intervalo real em segundos fracionários." },
            {
              from: 9,
              text: "`get_traced_memory()` devolve `(atual, pico)` em bytes. O pico é o número que derruba ou salva o processo.",
            },
          ],
          output: `True True`,
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Atenção ao custo do tracemalloc em produção",
          text: "`tracemalloc` acrescenta sobrecarga de CPU e memória porque guarda o rastreamento de cada alocação. Use-o em benchmarks locais, testes de carga e investigações de vazamento, e desligue-o no código que roda em produção diária.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "ed07-associar-ferramentas",
            title: "Cada ferramenta no seu papel",
            level: "aquecimento",
            prompt:
              "Associe cada necessidade do pipeline da Rota Verde Fluvial ao recurso da biblioteca padrão que resolve o problema.",
            pairs: [
              {
                left: "Entregar um registro limpo por vez sem criar lista",
                right: "`yield`",
              },
              {
                left: "Agrupar linhas em blocos de 1.000 para gravar no banco",
                right: "`itertools.batched`",
              },
              {
                left: "Fechar arquivo automaticamente mesmo após exceção",
                right: "Bloco `with`",
              },
              {
                left: "Descobrir o pico em bytes alocado durante a execução",
                right: "`tracemalloc`",
              },
              {
                left: "Medir a duração exata de uma etapa sem salto de relógio",
                right: "`time.perf_counter`",
              },
            ],
            hints: [
              "Separe o que mede tempo do que mede alocação de memória.",
              "Gerenciamento de contexto cuida da abertura e do fechamento seguro de recursos.",
            ],
            explain:
              "Cada recurso cobre um ponto específico da confiabilidade em Python: fluxo (`yield`), escrita amortizada (`batched`), precisão (`Decimal`), fechamento seguro (`with`) e medição real (`perf_counter` e `tracemalloc`).",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "ed07-desafio-streaming",
    title: "Pipeline de frete refrigerado em fluxo e lotes",
    level: "desafio",
    prompt:
      'Implemente `somar_frete_em_lotes(linhas, tamanho_lote)` para a Rota Verde Fluvial:\n- `linhas` é um iterável (pode ser um iterador de passagem única) de strings no formato `"PORTO;TIPO;VALOR_FRETE"`, por exemplo `"PRT-MAN;FRIA;120.50"`.\n- Filtre apenas linhas em que `TIPO` (após remover espaços nas pontas) é `"FRIA"`.\n- Agrupe as linhas filtradas em lotes de até `tamanho_lote` itens (se `tamanho_lote <= 0`, levante `ValueError`).\n- Some `VALOR_FRETE` por porto usando `Decimal` construído a partir da string (nunca `float`).\n- Devolva a tupla `(totais, qtd_lotes)`, onde `totais` é um `dict` mapeando `porto -> Decimal` e `qtd_lotes` é quantos lotes não vazios de linhas filtradas foram processados.\n- Se nenhuma linha passar no filtro, devolva `({}, 0)`.',
    setup: `def _levantou_value_error(fn):
    try:
        fn()
    except ValueError:
        return True
    return False`,
    starter: `from decimal import Decimal


def somar_frete_em_lotes(linhas, tamanho_lote):
    totais = {}
    for linha in linhas:
        porto, tipo, valor = linha.split(";")
        if tipo == "FRIA":
            totais[porto] = totais.get(porto, 0.0) + float(valor)
    return totais, 1


amostra = iter([
    "PRT-MAN;FRIA;0.10",
    "PRT-SAN;SECA;50.00",
    "PRT-MAN;FRIA;0.20",
])
print(somar_frete_em_lotes(amostra, 2))
`,
    solution: `from decimal import Decimal
from itertools import islice


def _filtrar_frias(linhas):
    for linha in linhas:
        partes = [p.strip() for p in linha.split(";")]
        if len(partes) != 3:
            continue
        porto, tipo, valor = partes
        if tipo == "FRIA":
            yield porto, Decimal(valor)


def somar_frete_em_lotes(linhas, tamanho_lote):
    if tamanho_lote <= 0:
        raise ValueError("tamanho_lote deve ser positivo")
    totais = {}
    qtd_lotes = 0
    it = iter(_filtrar_frias(linhas))
    while True:
        lote = tuple(islice(it, tamanho_lote))
        if not lote:
            break
        qtd_lotes += 1
        for porto, valor in lote:
            totais[porto] = totais.get(porto, Decimal("0")) + valor
    return totais, qtd_lotes


amostra = iter([
    "PRT-MAN;FRIA;0.10",
    "PRT-SAN;SECA;50.00",
    "PRT-MAN;FRIA;0.20",
])
print(somar_frete_em_lotes(amostra, 2))
`,
    tests: [
      {
        name: "soma exata com Decimal (0.10 + 0.20 == Decimal('0.30'))",
        hint: "Use `Decimal(valor)` direto da string; com `float`, `0.10 + 0.20` não bate com `Decimal('0.30')`.",
        expr: `(lambda r: (dict(r[0]), r[1]))(somar_frete_em_lotes(iter(["PRT-MAN;FRIA;0.10", "PRT-SAN;SECA;99.90", "PRT-MAN;FRIA;0.20"]), 2))`,
        expect: "({'PRT-MAN': Decimal('0.30')}, 1)",
      },
      {
        name: "conta corretamente lotes cheios e o último lote parcial",
        hint: "Os lotes devem ser formados sobre as linhas filtradas (`FRIA`), incluindo o resto final.",
        expr: `(lambda r: (dict(r[0]), r[1]))(somar_frete_em_lotes(iter(["PRT-MAN;FRIA;10.00", "PRT-BEL;FRIA;5.50", "PRT-SAN;SECA;100.00", "PRT-MAN;FRIA;2.25", "PRT-BEL;FRIA;4.50", "PRT-MAC;FRIA;7.00"]), 2))`,
        expect:
          "({'PRT-MAN': Decimal('12.25'), 'PRT-BEL': Decimal('10.00'), 'PRT-MAC': Decimal('7.00')}, 3)",
      },
      {
        name: "remove espaços ao redor dos campos e aceita iterador de passagem única",
        hint: "Use `.strip()` nos campos depois do `split(';')`.",
        expr: `(lambda r: (dict(r[0]), r[1]))(somar_frete_em_lotes((x for x in [" PRT-MAN ; FRIA ; 15.00 ", "PRT-MAN; SECA ; 20.00"]), 5))`,
        expect: "({'PRT-MAN': Decimal('15.00')}, 1)",
      },
      {
        name: "sem linhas FRIA devolve dicionário vazio e zero lotes",
        hint: "Não conte um lote vazio quando nenhuma linha passa no filtro.",
        expr: `(lambda r: (dict(r[0]), r[1]))(somar_frete_em_lotes(iter(["PRT-SAN;SECA;40.00"]), 3))`,
        expect: "({}, 0)",
      },
      {
        name: "tamanho_lote zero ou negativo levanta ValueError",
        hint: "Verifique `if tamanho_lote <= 0: raise ValueError(...)` antes de processar.",
        expr: `_levantou_value_error(lambda: somar_frete_em_lotes(["PRT-MAN;FRIA;1.00"], 0)) and _levantou_value_error(lambda: somar_frete_em_lotes(["PRT-MAN;FRIA;1.00"], -1))`,
        expect: "True",
      },
    ],
    hints: [
      "Crie um gerador auxiliar que faz `split(';')`, aplica `.strip()`, filtra `tipo == 'FRIA'` e entrega `(porto, Decimal(valor))`.",
      "Agrupe esse gerador com `itertools.batched(filtradas, tamanho_lote)` (ou `islice`) e incremente `qtd_lotes` para cada lote entregue.",
      "Use `totais.get(porto, Decimal('0')) + valor` para acumular cada porto sem passar por `float`.",
    ],
    explain:
      "Encadear o filtro gerador com o agrupamento em lotes mantém a memória proporcional apenas a `tamanho_lote` e ao número de portos distintos. Usar `Decimal` direto da string garante que o fechamento financeiro bata no centavo.",
  },
  recap: [
    "Um iterável pode ser percorrido várias vezes; um iterador (como um gerador com `yield`) é de passagem única e se esgota ao chegar ao fim.",
    "Encadear geradores mantém a RAM constante, desde que nenhuma etapa chame `list()`, `sorted()` ou `readlines()` sobre o fluxo inteiro.",
    "`itertools.batched` (ou `islice`) combina memória baixa com gravação em lotes eficientes.",
    "Valores monetários e medidas faturadas devem usar `Decimal` construído a partir de string, nunca a partir de `float`.",
    "Abra arquivos e conexões com `with` e comprove ganhos de desempenho medindo com `time.perf_counter()` e `tracemalloc`.",
  ],
};
