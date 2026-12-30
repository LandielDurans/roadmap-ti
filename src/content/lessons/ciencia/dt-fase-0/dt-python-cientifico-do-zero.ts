import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-python-cientifico-do-zero",
  opening:
    "Um script de conferência da Rede Serra Clara soma dez leituras de `0.1` grau de variação térmica e dispara um alerta falso porque o resultado em Python não bateu com `1.0`. Na função seguinte, uma normalização altera a lista original de temperaturas e contamina o segundo experimento sem emitir nenhum erro. Dominar o comportamento numérico do Python puro evita defeitos silenciosos antes de qualquer biblioteca científica.",
  goal: "No fim você escolhe coleções e compreensões adequadas, escreve funções puras sem mutação acidental, compara decimais com `math.isclose`, filtra `nan` e infinitos com `math.isfinite`, usa `math.fsum` e `statistics` corretamente e implementa normalização segura em Python puro.",
  chapters: [
    {
      id: "colecoes-e-compreensoes",
      title: "Coleções nativas e compreensões legíveis",
      covers: [
        "dt-python-cientifico-do-zero--estruturas-para-dados",
        "dt-python-cientifico-do-zero--compreensoes-e-legibilidade",
      ],
      blocks: [
        {
          k: "texto",
          text: "Antes de importar qualquer pacote externo, o Python já oferece quatro estruturas nativas que cobrem a maioria das transformações de dados em pequena e média escala. Escolher a estrutura certa torna o código mais rápido, mais legível e menos sujeito a erros de uso.",
        },
        {
          k: "tabela",
          caption: "Quando usar cada coleção nativa em código científico",
          head: ["Coleção", "Característica", "Uso na Rede Serra Clara"],
          rows: [
            [
              "`list`",
              "Sequência ordenada e mutável",
              "Série horária de temperaturas coletadas em um talhão.",
            ],
            [
              "`tuple`",
              "Sequência ordenada e imutável",
              "Par fixo `(latitude, longitude)` ou chave composta `(estacao, data)`.",
            ],
            [
              "`dict`",
              "Mapeamento chave para valor com busca direta",
              "Índice de altitude por código de estação (`{'SC-01': 1120}`).",
            ],
            [
              "`set`",
              "Conjunto sem repetição com teste de pertinência rápido",
              "Lista de estações ativas para checar `estacao in ativas`.",
            ],
          ],
        },
        {
          k: "texto",
          text: "Para transformar e filtrar sequências curtas, compreensões (`list`, `dict` e `set comprehensions`) deixam clara a intenção sem montar listas vazias e `append` manuais. Por exemplo, `[t for t in leituras if t <= 2.0]` cria uma lista nova apenas com leituras de risco, `{e: t for e, t in pares}` monta um índice de temperatura por estação e `{r['talhao'] for r in registros}` extrai os talhões únicos presentes no lote. Ainda assim, compreensão tem limite: quando há múltiplos `if`/`else`, desvios de erro (`try`/`except`) ou mais de um nível de aninhamento, um laço `for` explícito é mais fácil de ler e depurar.",
        },
        {
          k: "texto",
          text: "A escolha entre lista e conjunto também afeta o desempenho quando o volume cresce. Testar `estacao in lista` percorre os itens um por um até achar (custo linear no tamanho da lista), enquanto `estacao in conjunto` ou `estacao in dicionario` usa tabela de dispersão (hash) e responde em tempo quase constante. Em um laço que valida milhares de leituras contra uma lista de estações ativas, trocar `list` por `set` costuma reduzir o tempo de segundos para milissegundos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt03-escolher-colecao",
            title: "Escolha a coleção certa para cada dado",
            level: "aquecimento",
            prompt:
              "Associe cada necessidade de armazenamento na Rede Serra Clara à estrutura nativa do Python mais adequada.",
            pairs: [
              {
                left: "Guardar as 24 medições horárias de um dia na ordem em que chegaram",
                right: "list",
              },
              {
                left: "Armazenar coordenadas fixas de altitude e latitude que não devem ser alteradas",
                right: "tuple",
              },
              {
                left: "Consultar o nome do agrônomo responsável a partir do código do talhão",
                right: "dict",
              },
              {
                left: "Verificar rapidamente se um código de sensor já foi visto sem guardar duplicatas",
                right: "set",
              },
            ],
            hints: [
              "Tuplas protegem pares fixos contra alteração acidental; conjuntos eliminam repetições.",
              "Busca por código de identificação usa mapeamento chave-valor.",
            ],
            explain:
              "Usar `set` para pertinência e `dict` para busca por chave evita varrer listas inteiras a cada consulta, além de comunicar claramente a intenção do código.",
          },
        },
      ],
    },
    {
      id: "funcoes-puras-e-mutacao",
      title: "Funções puras e o perigo da mutação acidental",
      covers: ["dt-python-cientifico-do-zero--funcoes-puras-e-mutacao"],
      blocks: [
        {
          k: "texto",
          text: "Uma função pura recebe argumentos, faz o cálculo e devolve um valor novo sem alterar os objetos que recebeu. Em ciência de dados, esse hábito é essencial: frequentemente você aplica duas transformações diferentes sobre o mesmo conjunto de temperaturas para comparar resultados. Se a primeira função chamar `leituras.sort()` ou alterar posições da lista recebida, a segunda função recebe os dados já corrompidos.",
        },
        {
          k: "comparacao",
          left: {
            title: "Altera a lista de quem chamou",
            verdict: "evite",
            code: {
              lang: "python",
              code: `def ajustar(temps):
    for i in range(len(temps)):
        temps[i] += 0.5
    return temps`,
            },
          },
          right: {
            title: "Função pura devolve nova lista",
            verdict: "prefira",
            code: {
              lang: "python",
              code: `def ajustar(temps):
    return [t + 0.5 for t in temps]`,
            },
          },
        },
        {
          k: "texto",
          text: "Outro detalhe importante é a diferença entre cópia rasa e cópia profunda. Fazer `copia = list(registros)` ou `registros.copy()` cria uma nova lista externa, mas os dicionários dentro dela continuam sendo os mesmos objetos na memória. Se você alterar `copia[0]['temp'] = 0.0`, o original também muda. Para estruturas aninhadas (listas de dicionários ou listas de listas), use `copy.deepcopy(registros)` ou construa novos dicionários explicitamente com `{**r, 'temp': novo_valor}` para garantir isolamento total entre experimentos.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Lista como valor padrão na assinatura vaza estado entre chamadas",
          text: "Evite escrever `def registrar(valor, historico=[])`. O Python cria essa lista padrão uma única vez na definição da função, e todas as chamadas subsequentes compartilham a mesma lista. Use `historico=None` e crie uma lista nova dentro do corpo quando `historico is None`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt03-achar-mutacao",
            title: "Ache onde a lista original é alterada",
            level: "pratica",
            prompt:
              "A função abaixo deveria devolver a mediana das temperaturas sem modificar a lista `leituras` passada pelo experimento. Marque a linha que causa mutação na lista original.",
            lang: "python",
            code: `def mediana_simples(leituras):
    n = len(leituras)
    leituras.sort()
    meio = n // 2
    if n % 2 == 1:
        return leituras[meio]
    return (leituras[meio - 1] + leituras[meio]) / 2`,
            lines: [3],
            hints: [
              "Qual método de lista em Python reorganiza os elementos no próprio lugar (in-place)?",
              "Compare `lista.sort()` com a função embutida `sorted(lista)`.",
            ],
            explain:
              "`leituras.sort()` (linha 3) ordena a lista original no lugar, destruindo a ordem cronológica das leituras. Trocar por `ordenadas = sorted(leituras)` cria uma nova lista ordenada e preserva a entrada intacta.",
          },
        },
      ],
    },
    {
      id: "ponto-flutuante-ieee754",
      title: "Ponto flutuante IEEE 754 e math.isclose",
      covers: ["dt-python-cientifico-do-zero--ponto-flutuante-ieee754"],
      blocks: [
        {
          k: "texto",
          text: "Computadores representam números decimais (`float`) em base binária segundo o padrão IEEE 754 de 64 bits. Assim como a fração `1/3` vira dízima periódica `0.3333...` na base 10, números simples como `0.1` e `0.2` são dízimas periódicas na base 2. Quando armazenados em precisão finita, carregam um pequeno erro de arredondamento.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Por que 0.1 + 0.2 == 0.3 retorna False",
          code: `import math

soma = 0.1 + 0.2
print(soma == 0.3)
print(f"{soma:.17f}")
print(math.isclose(soma, 0.3))`,
          notes: [
            { from: 4, text: "A igualdade exata falha por causa do resíduo binário na 17a casa." },
            {
              from: 6,
              text: "`math.isclose` compara com tolerância relativa (`rel_tol=1e-9`) e absoluta (`abs_tol=0.0`).",
            },
          ],
          output: `False
0.30000000000000004
True`,
        },
        {
          k: "texto",
          text: "Ao comparar valores próximos de zero (por exemplo, conferir se um resíduo `a - b` é igual a `0.0`), lembre que a tolerância relativa padrão `rel_tol=1e-9` multiplicada por zero continua sendo zero. Nesse caso, passe também `abs_tol=1e-9` em `math.isclose(x, 0.0, abs_tol=1e-9)`. Para contabilidade ou regras tarifárias em que decimais exatos de base 10 são obrigatórios, o Python oferece o módulo `decimal` (`Decimal('0.1') + Decimal('0.2') == Decimal('0.3')`), mas em cálculos científicos o padrão é `float` com comparações por tolerância.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dt03-prever-isclose",
            title: "O que imprime a comparação de ponto flutuante?",
            level: "aquecimento",
            prompt: "Preveja exatamente as duas linhas impressas pelo trecho abaixo.",
            lang: "python",
            code: `import math
x = 0.1 + 0.1 + 0.1
print(x == 0.3)
print(math.isclose(x, 0.3))`,
            accept: ["False\nTrue"],
            hints: [
              "A soma `0.1 + 0.1 + 0.1` acumula o erro binário de `0.1` e fica levemente acima de `0.3`.",
              "`math.isclose` aceita essa diferença minúscula como igual.",
            ],
            explain:
              "Somar `0.1` três vezes produz `0.30000000000000004`, diferente de `0.3` em igualdade exata, mas dentro da tolerância de `math.isclose`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt03-quiz-abs-tol",
            title: "Comparando um número quase zero com 0.0",
            level: "pratica",
            prompt:
              "Ao subtrair duas médias, você obtém `dif = 1e-16` e quer verificar se `dif` equivale a `0.0`. Por que `math.isclose(dif, 0.0)` devolve `False` sem argumentos extras?",
            options: [
              {
                text: "Porque `abs_tol` padrão é `0.0` e a tolerância relativa contra zero também resulta em zero.",
                correct: true,
                feedback:
                  "Exato. `math.isclose` calcula `max(rel_tol * max(|a|, |b|), abs_tol)`. Quando `b = 0.0` e `abs_tol = 0.0`, a folga é `rel_tol * |a|`, sempre menor que `|a|`.",
              },
              {
                text: "Porque `math.isclose` não aceita zero como segundo argumento e exige números positivos.",
                correct: false,
                feedback:
                  "`math.isclose` aceita `0.0` normalmente; ele apenas precisa de um `abs_tol` positivo para ter margem perto de zero.",
              },
              {
                text: "Porque `1e-16` é considerado um número inteiro pelo Python e não um `float`.",
                correct: false,
                feedback:
                  "Notação científica como `1e-16` cria um `float`. O motivo é a fórmula da tolerância padrão.",
              },
              {
                text: "Porque a diferença entre `1e-16` e `0.0` ultrapassa a precisão máxima de 64 bits.",
                correct: false,
                feedback:
                  "`1e-16` é perfeitamente representável em 64 bits; o `False` ocorre porque `abs_tol` padrão é zero.",
              },
            ],
            hints: [
              "Lembre que `math.isclose` tem dois parâmetros de folga: `rel_tol` e `abs_tol`.",
            ],
            explain:
              "Sempre que um dos valores comparados puder ser `0.0`, informe explicitamente `abs_tol` (por exemplo `abs_tol=1e-9`) para evitar falsos negativos em testes numéricos.",
          },
        },
      ],
    },
    {
      id: "nan-inf-e-modulo-math",
      title: "Valores nan, inf e estabilidade com o módulo math",
      covers: [
        "dt-python-cientifico-do-zero--nan-inf-e-excecoes",
        "dt-python-cientifico-do-zero--modulo-math-e-fsum",
      ],
      blocks: [
        {
          k: "texto",
          text: "O padrão IEEE 754 define dois valores especiais que aparecem com frequência em dados científicos: `float('nan')` (Not a Number, resultado de operação indefinida ou leitura corrompida) e `float('inf')` / `float('-inf')` (infinito). A armadilha clássica do `nan` é que ele não é igual a nenhum valor, nem a si mesmo: `float('nan') == float('nan')` é `False`.",
        },
        {
          k: "texto",
          text: "Por isso, tentar filtrar `x != float('nan')` não remove nada e deixa o `nan` contaminar toda a média. A forma segura de validar uma leitura numérica é `math.isfinite(x)`, que devolve `True` apenas quando `x` não é `nan` nem infinito. Antes de chamar `math.isfinite(x)`, verifique se `x is not None`, pois `math.isfinite(None)` lança `TypeError`.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Estabilidade numérica com math.fsum e math.isfinite",
          code: `import math

valores = [1e100, 1e50, 1.0, -1e100, -1e50]
print("sum:", sum(valores))
print("fsum:", math.fsum(valores))
print("nan == nan:", float("nan") == float("nan"))
print("isfinite(nan):", math.isfinite(float("nan")))`,
          notes: [
            {
              from: 4,
              text: "Mesmo com soma compensada nas versões recentes do Python, misturar múltiplas ordens de grandeza faz `sum` perder o `1.0` e devolver `0.0`.",
            },
            {
              from: 5,
              text: "`math.fsum` usa somas parciais exatas e preserva o `1.0` sem perda de precisão.",
            },
            {
              from: 7,
              text: "`math.isfinite` descarta tanto `nan` quanto `inf` e `-inf` numa única chamada.",
            },
          ],
          output: `sum: 0.0
fsum: 1.0
nan == nan: False
isfinite(nan): False`,
        },
        {
          k: "texto",
          text: "O módulo `math` traz também funções projetadas para estabilidade numérica. Quando você precisa calcular `log(1 + x)` para valores muito pequenos de `x` (como taxas de variação próximas de zero), `math.log1p(x)` preserva precisão onde `math.log(1 + x)` perderia dígitos significativos porque `1 + x` arredonda para `1.0`. Já exponenciais grandes como `math.exp(800)` ultrapassam o maior `float` representável (cerca de `1.8e308`) e lançam `OverflowError`. Conhecer esses limites evita que uma transformação de atributo, uma probabilidade em escala logarítmica ou uma função de perda quebrem no meio do treinamento.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt03-py-somar-validos",
            title: "Filtre leituras corrompidas e some com math.fsum",
            level: "pratica",
            prompt:
              "Complete `somar_leituras_validas(leituras)` usando `math`:\n- Ignore elementos que sejam `None`, `bool`, `nan`, `inf` ou `-inf`.\n- Some os valores restantes usando `math.fsum`.\n- Se não houver nenhum valor válido, devolva `0.0`.",
            starter: `import math


def somar_leituras_validas(leituras):
    return sum(leituras)


print(somar_leituras_validas([1e100, 1e50, 1.0, -1e100, -1e50]))
`,
            solution: `import math


def somar_leituras_validas(leituras):
    validos = [
        x
        for x in leituras
        if x is not None and not isinstance(x, bool) and math.isfinite(x)
    ]
    return math.fsum(validos)


print(somar_leituras_validas([1e100, 1e50, 1.0, -1e100, -1e50]))
`,
            tests: [
              {
                name: "preserva precisão com math.fsum em escalas muito diferentes",
                hint: "`sum([1e100, 1e50, 1.0, -1e100, -1e50])` perde o `1.0` e devolve `0.0`; use `math.fsum`.",
                expr: "somar_leituras_validas([1e100, 1e50, 1.0, -1e100, -1e50])",
                expect: "1.0",
              },
              {
                name: "descarta None, nan, inf e -inf sem erro",
                hint: "Verifique `x is not None` antes de chamar `math.isfinite(x)`.",
                expr: "somar_leituras_validas([1.5, None, float('nan'), float('inf'), float('-inf'), 2.5])",
                expect: "4.0",
              },
              {
                name: "ignora booleanos e preserva zero",
                hint: "Em Python, `bool` é subclasse de `int`: `isinstance(True, bool)` filtra `True` e `False`.",
                expr: "somar_leituras_validas([True, False, 0.0, 3.0])",
                expect: "3.0",
              },
              {
                name: "lista vazia ou só inválidos devolve 0.0",
                expr: "[somar_leituras_validas([]), somar_leituras_validas([None, float('nan')])]",
                expect: "[0.0, 0.0]",
              },
            ],
            hints: [
              "Cheque `x is not None and not isinstance(x, bool) and math.isfinite(x)`.",
              "`math.fsum([])` já devolve `0.0` diretamente.",
            ],
            explain:
              "Filtrar `None`, `bool` e não finitos antes de `math.fsum` blinda a soma contra os quatro defeitos mais comuns de leituras de sensores em Python puro.",
          },
        },
      ],
    },
    {
      id: "estatistica-com-statistics",
      title: "Média, mediana e desvios no módulo statistics",
      covers: ["dt-python-cientifico-do-zero--modulo-statistics"],
      blocks: [
        {
          k: "texto",
          text: "A biblioteca padrão `statistics` fornece resumos estatísticos diretos sem instalar pacotes extras: `mean` (média), `median` (mediana), `stdev` (desvio padrão amostral), `pstdev` (desvio padrão populacional) e `quantiles` (divisão em quartis ou decis).",
        },
        {
          k: "texto",
          text: "A diferença entre `stdev` e `pstdev` merece atenção. `stdev` divide a soma dos desvios quadráticos por `n - 1` (correção de Bessel) e exige pelo menos dois elementos; use-o quando seus dados são uma amostra de um fenômeno maior, como 30 noites medidas de um inverno. `pstdev` divide por `n` e aceita até um único elemento; use-o apenas quando você possui a população completa de interesse. Chamar `mean([])` ou `stdev([5.0])` lança `statistics.StatisticsError`.",
        },
        {
          k: "texto",
          text: "Quando a série tem valores extremos causados por falha de sensor, a média e o desvio padrão podem ser distorcidos por uma única leitura absurda. Nesses casos, `statistics.median` e `statistics.quantiles(temps, n=4)` (que devolve os três pontos de corte dos quartis: Q1, Q2 e Q3) descrevem melhor o centro e a dispersão dos dados. A diferença `Q3 - Q1`, chamada amplitude interquartil, mede o espalhamento da metade central sem sofrer influência das pontas. Outra alternativa clássica é a média aparada, que ordena as leituras, descarta uma fração igual nas duas pontas e calcula a média do miolo.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Comparando mean, median, stdev e pstdev",
          code: `import statistics

temps = [2.0, 3.0, 4.0, 5.0, 26.0]
print("media:", statistics.mean(temps))
print("mediana:", statistics.median(temps))
print("stdev:", round(statistics.stdev(temps), 2))
print("pstdev:", round(statistics.pstdev(temps), 2))`,
          notes: [
            {
              from: 4,
              text: "O valor extremo `26.0` puxa a média para `8.0`, enquanto a mediana continua em `4.0`.",
            },
            {
              from: 6,
              text: "`stdev` é maior que `pstdev` porque divide por `n - 1 = 4` em vez de `n = 5`.",
            },
          ],
          output: `media: 8.0
mediana: 4.0
stdev: 10.12
pstdev: 9.06`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt03-py-media-aparada",
            title: "Calcule a média aparada descartando extremos",
            level: "pratica",
            prompt:
              "Uma estação da Serra Clara às vezes registra um pico espúrio no meio da noite. Complete `media_aparada(leituras)` em Python puro (`math` e `statistics`):\n- Não modifique a lista original `leituras`.\n- Filtre `None`, `bool` e valores não finitos (`nan`, `inf`, `-inf`).\n- Se sobrarem menos de 3 valores válidos, devolva `None`.\n- Ordene os valores válidos, descarte exatamente um menor valor e um maior valor, e devolva `statistics.mean` dos valores centrais.",
            starter: `import math
import statistics


def media_aparada(leituras):
    leituras.sort()
    return statistics.mean(leituras[1:-1])


print(media_aparada([2.0, 3.0, 4.0, 50.0]))
`,
            solution: `import math
import statistics


def media_aparada(leituras):
    validos = sorted(
        x
        for x in leituras
        if x is not None and not isinstance(x, bool) and math.isfinite(x)
    )
    if len(validos) < 3:
        return None
    return statistics.mean(validos[1:-1])


print(media_aparada([2.0, 3.0, 4.0, 50.0]))
`,
            tests: [
              {
                name: "descarta o menor e o maior valor e calcula a média do miolo",
                hint: "Ordene os válidos e fatie `validos[1:-1]`.",
                expr: "round(media_aparada([2.0, 3.0, 4.0, 50.0]), 4)",
                expect: "3.5",
              },
              {
                name: "não altera a lista original passada pelo chamador",
                hint: "Use `sorted(...)` em vez de `leituras.sort()`.",
                expr: "(lambda xs: (round(media_aparada(xs), 4), xs))([10.0, 1.0, 5.0, 2.0])",
                expect: "(3.5, [10.0, 1.0, 5.0, 2.0])",
              },
              {
                name: "filtra None e nan antes de aparar",
                expr: "round(media_aparada([None, float('nan'), 1.0, 4.0, 5.0, 100.0]), 4)",
                expect: "4.5",
              },
              {
                name: "devolve None quando há menos de 3 valores válidos",
                hint: "Verifique `len(validos) < 3` depois de filtrar inválidos.",
                expr: "[media_aparada([]), media_aparada([1.0, 2.0]), media_aparada([1.0, None, float('nan'), 2.0])]",
                expect: "[None, None, None]",
              },
            ],
            hints: [
              "Construa `validos` com `sorted(...)` filtrando `x is not None and not isinstance(x, bool) and math.isfinite(x)`.",
              "Retorne `None` se `len(validos) < 3`, pois remover 2 extremos deixaria a lista vazia.",
            ],
            explain:
              "A média aparada reduz a sensibilidade a picos isolados de sensor mantendo mais informação do que a mediana pura. Validar `len(validos) < 3` evita `StatisticsError` em estações com falhas frequentes.",
          },
        },
      ],
    },
    {
      id: "tipagem-e-pre-condicoes",
      title: "Anotações de tipo e falhar cedo com pré-condições",
      covers: ["dt-python-cientifico-do-zero--tipagem-e-assercoes"],
      blocks: [
        {
          k: "texto",
          text: "Em Python, `zip([1.0, 2.0, 3.0], [10.0, 20.0])` para silenciosamente na lista mais curta e descarta o terceiro elemento sem emitir aviso. Em cálculo científico, listas de previsões e valores reais com tamanhos diferentes indicam desalinhamento grave na preparação dos dados. Falhar cedo levantando `ValueError` é muito mais seguro do que entregar uma métrica calculada pela metade.",
        },
        {
          k: "texto",
          text: "Combinar anotações de tipo claras (`def erro_medio(reais: list[float], previstos: list[float]) -> float:`) com checagens explícitas de pré-condição (`if len(reais) != len(previstos): raise ValueError(...)`) documenta o contrato da função e expõe erros de entrada no momento em que ocorrem. No Python 3.10 em diante, `zip(reais, previstos, strict=True)` também lança `ValueError` automaticamente se as sequências tiverem comprimentos distintos. Evite usar `assert` para validar dados externos em produção, porque executar o interpretador com `python -O` desativa todas as instruções `assert`; prefira sempre `if ...: raise ValueError(...)`.",
        },
        {
          k: "pense",
          question:
            "Por que um cálculo de erro médio que usa `zip(reais, previstos)` sem `strict=True` e sem checar `len` é mais perigoso do que um erro que derruba o script imediatamente?",
          answer:
            "Porque o programa termina com código zero e devolve um número aparentemente normal, mesmo tendo ignorado dezenas ou centenas de registros desalinhados no final da lista. Uma exceção explícita (`ValueError`) interrompe o experimento na hora e força a correção da causa raiz.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dt03-lacunas-precondicao",
            title: "Complete a tipagem e a validação de tamanho",
            level: "pratica",
            prompt:
              "Preencha as lacunas para anotar os tipos de `diferencas` (duas listas de `float` devolvendo lista de `float`) e levantar `ValueError` quando os tamanhos forem diferentes.",
            lang: "python",
            template: `def diferencas(reais: {{1}}, previstos: list[float]) -> list[float]:
    if len(reais) != len(previstos):
        {{2}} {{3}}("listas com tamanhos distintos")
    return [r - p for r, p in zip(reais, previstos)]`,
            blanks: [
              { accept: ["list[float]"] },
              { accept: ["raise"] },
              { accept: ["ValueError"] },
            ],
            hints: [
              "A primeira lacuna usa a mesma anotação de `previstos`.",
              "Em Python, exceções são disparadas com a palavra-chave `raise` seguida do nome da classe de erro.",
            ],
            explain:
              "Validar `len(reais) != len(previstos)` com `raise ValueError` impede que `zip` corte exemplos em silêncio e gere métricas otimistas ou distorcidas.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt03-py-normalizar-min-max",
    title: "Normalização min-max pura e à prova de bordas",
    level: "desafio",
    prompt:
      "Implemente `normalizar_min_max(leituras)` em Python puro usando `math` para colocar temperaturas da Rede Serra Clara na escala `[0.0, 1.0]`:\n- Não altere a lista original `leituras`.\n- Descarte valores `None`, `bool`, `nan`, `inf` e `-inf` mantendo a ordem dos válidos.\n- Se não restar nenhum valor válido, devolva `[]`.\n- Se o mínimo e o máximo forem iguais (ou equivalentes segundo `math.isclose(minimo, maximo, abs_tol=1e-9)`), devolva uma lista de `0.0` com o mesmo tamanho dos valores válidos (evitando divisão por zero).\n- Caso contrário, devolva `[(x - minimo) / (maximo - minimo) for x in validos]`.",
    starter: `import math


def normalizar_min_max(leituras):
    minimo = min(leituras)
    maximo = max(leituras)
    return [(x - minimo) / (maximo - minimo) for x in leituras]


print(normalizar_min_max([2.0, 6.0, 10.0]))
`,
    solution: `import math


def normalizar_min_max(leituras):
    validos = [
        x
        for x in leituras
        if x is not None and not isinstance(x, bool) and math.isfinite(x)
    ]
    if not validos:
        return []
    minimo = min(validos)
    maximo = max(validos)
    if math.isclose(minimo, maximo, abs_tol=1e-9):
        return [0.0 for _ in validos]
    amplitude = maximo - minimo
    return [(x - minimo) / amplitude for x in validos]


print(normalizar_min_max([2.0, 6.0, 10.0]))
`,
    tests: [
      {
        name: "normaliza leituras válidas para [0.0, 1.0] preservando a ordem",
        hint: "Aplique `(x - minimo) / (maximo - minimo)` sobre cada leitura válida.",
        expr: "[round(v, 4) for v in normalizar_min_max([2.0, 6.0, 10.0, 4.0])]",
        expect: "[0.0, 0.5, 1.0, 0.25]",
      },
      {
        name: "filtra None, nan e inf sem modificar a lista original",
        hint: "Crie uma nova lista filtrada e nunca modifique `leituras`.",
        expr: "(lambda xs: ([round(v, 4) for v in normalizar_min_max(xs)], len(xs)))([None, 10.0, float('nan'), 20.0, float('inf'), 15.0])",
        expect: "([0.0, 1.0, 0.5], 6)",
      },
      {
        name: "valores todos iguais (ou único valor) devolvem zeros sem ZeroDivisionError",
        hint: "Verifique `math.isclose(minimo, maximo, abs_tol=1e-9)` antes de dividir.",
        expr: "[normalizar_min_max([5.0, 5.0, 5.0]), normalizar_min_max([0.0])]",
        expect: "[[0.0, 0.0, 0.0], [0.0]]",
      },
      {
        name: "lista vazia ou só inválidos devolve lista vazia",
        expr: "[normalizar_min_max([]), normalizar_min_max([None, float('nan'), True])]",
        expect: "[[], []]",
      },
    ],
    hints: [
      "Filtre primeiro com `x is not None and not isinstance(x, bool) and math.isfinite(x)`.",
      "Se `not validos`, retorne `[]` antes de chamar `min` e `max`.",
      "Se `math.isclose(minimo, maximo, abs_tol=1e-9)`, retorne `[0.0] * len(validos)`.",
    ],
    explain:
      "Normalização min-max parece uma linha só até encontrar uma estação travada com todas as leituras iguais a `5.0` ou um `nan` perdido. Tratar amplitude zero, lista vazia e não finitos transforma um protótipo frágil em código científico confiável.",
  },
  recap: [
    "Escolha coleções pelo padrão de acesso: `list` para ordem, `tuple` para imutabilidade, `dict` para chave e `set` para unicidade.",
    "Funções puras não alteram os argumentos recebidos; use `sorted()` e cópias novas em vez de mutação no lugar.",
    "Nunca compare `float` com `==` em cálculos decimais: use `math.isclose`, incluindo `abs_tol` perto de zero.",
    "Use `math.isfinite` (após checar `is not None`) para barrar `nan` e infinitos, e `math.fsum` para somas precisas.",
    "Prefira `statistics.stdev` para amostras (`n - 1`) e `pstdev` para populações completas (`n`), validando pré-condições com `ValueError`.",
  ],
};
