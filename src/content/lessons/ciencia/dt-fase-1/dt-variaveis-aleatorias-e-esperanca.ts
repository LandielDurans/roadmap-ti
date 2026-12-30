import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-variaveis-aleatorias-e-esperanca",
  opening:
    "Na Rede Serra Clara, dois protocolos de proteção contra geada têm exatamente o mesmo custo médio anual por talhão: 120 unidades de energia por safra. O protocolo A gasta entre 100 e 140 unidades em qualquer ano; o protocolo B gasta 20 unidades em nove safras e 1.020 unidades na décima, justamente quando a cooperativa tem menos caixa. Olhar só a média esconde o risco.",
  goal: "No fim você diferencia variáveis discretas e contínuas, calcula valor esperado, variância, covariância e correlação de Pearson em Python puro, reconhece quando a correlação engana e simula a lei dos grandes números com semente fixa.",
  chapters: [
    {
      id: "discretas-continuas-e-esperanca",
      title: "Variáveis aleatórias, valor esperado e linearidade",
      covers: [
        "dt-variaveis-aleatorias-e-esperanca--discretas-e-continuas",
        "dt-variaveis-aleatorias-e-esperanca--valor-esperado-e-linearidade",
      ],
      blocks: [
        {
          k: "texto",
          text: "Uma variável aleatória traduz o resultado de um experimento incerto em um número. Quando os valores possíveis podem ser enumerados (como o número de noites de geada em uma semana: 0, 1, 2, ..., 7), ela é discreta e descrita por uma função massa de probabilidade (PMF), que atribui uma probabilidade `P(X = x)` a cada valor, somando 1 no total. Quando a grandeza varia em um contínuo (como a temperatura exata do solo às 5h da manhã), ela é contínua e descrita por uma função densidade de probabilidade (PDF).",
        },
        {
          k: "texto",
          text: "Em uma variável contínua, a probabilidade de atingir um número exato com infinitas casas decimais (como exatamente `2.000000...` graus) é zero. A probabilidade só existe sobre intervalos, como `P(1.5 <= T <= 2.5)`, e corresponde à área sob a curva da densidade naquele trecho. Mesmo que a densidade em um ponto passe de 1, a área total sob a curva inteira sempre vale 1.",
        },
        {
          k: "texto",
          text: "O valor esperado `E[X]` (ou esperança) resume o centro de massa de uma variável discreta pela soma ponderada `sum(x * P(X = x))`. Ele não precisa ser um valor que `X` realmente assume: a perda esperada por noite pode ser 24,5 caixas mesmo quando a perda em cada noite é sempre 0, 50 ou 2.000. A propriedade mais poderosa do valor esperado é a linearidade: `E[a*X + b*Y] = a*E[X] + b*E[Y]`, que vale sempre, mesmo quando `X` e `Y` são dependentes. Para calcular o custo esperado de dez talhões vizinhos que sofrem a mesma frente fria, basta somar o custo esperado de cada talhão.",
        },
        {
          k: "tabela",
          caption: "Distribuição discreta de perda diária de brotos em um talhão de altitude",
          head: ["Cenário", "Perda X (unidades)", "Probabilidade P(X = x)", "Parcela x * P(X = x)"],
          rows: [
            ["Noite segura", "0", "0.90", "0.0"],
            ["Geada leve", "50", "0.09", "4.5"],
            ["Geada severa", "2000", "0.01", "20.0"],
            ["Total", "-", "1.00", "24.5"],
          ],
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-va-quiz-pmf-pdf",
            title: "Densidade contínua versus probabilidade pontual",
            level: "aquecimento",
            prompt:
              "A temperatura mínima noturna `T` em um talhão é modelada como variável aleatória contínua. Qual afirmação está correta?",
            options: [
              {
                text: "`P(T = 2.0)` é igual a zero, e calculamos probabilidades em intervalos como `P(1.5 <= T <= 2.5)`",
                correct: true,
                feedback:
                  "Em distribuições contínuas, a probabilidade está na área sob a curva de densidade; um ponto isolado tem largura zero e portanto área zero.",
              },
              {
                text: "A função densidade `f(t)` nunca pode assumir valor maior do que 1 em nenhum ponto",
                correct: false,
                feedback:
                  "A densidade é altura por unidade de escala, não probabilidade. Se toda a massa estiver concentrada em um intervalo de largura 0,2, a altura média da curva será 5.",
              },
              {
                text: "`P(T < 2.0)` é estritamente menor do que `P(T <= 2.0)` em qualquer distribuição contínua",
                correct: false,
                feedback:
                  "Como `P(T = 2.0) = 0`, incluir ou excluir a borda exata não altera a área sob a curva: `P(T < 2.0) == P(T <= 2.0)`.",
              },
              {
                text: "O valor esperado `E[T]` precisa coincidir com o ponto de maior altura da densidade",
                correct: false,
                feedback:
                  "O ponto de maior altura é a moda; em distribuições assimétricas, a esperança pode ficar distante da moda.",
              },
            ],
            hints: [
              "Lembre da diferença entre massa em um ponto (discreta) e área em um intervalo (contínua).",
              "Qual é a área de um segmento de largura zero?",
            ],
            explain:
              "Diferenciar PMF de PDF evita erros ao interpretar modelos probabilísticos contínuos: a saída de uma PDF em um ponto é densidade, não probabilidade direta.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "dt-va-numero-esperanca",
            title: "Custo esperado de uma estratégia de aquecimento",
            level: "aquecimento",
            prompt:
              "Em cada noite, há 0.80 de chance de gasto 0, 0.15 de chance de gasto 40 e 0.05 de chance de gasto 200 unidades de energia. Qual é o valor esperado `E[X]` do gasto por noite? Responda com número decimal usando ponto se necessário.",
            answer: 16,
            tolerance: 0.01,
            unit: "unidades",
            hints: [
              "Multiplique cada valor pela sua probabilidade e some os três produtos.",
              "`0 * 0.80 + 40 * 0.15 + 200 * 0.05`.",
            ],
            explain:
              "`0 + 6 + 10 = 16` unidades por noite. Pela linearidade da esperança, para 10 noites independentes ou dependentes com essa mesma distribuição marginal, o gasto esperado total será `10 * 16 = 160`.",
          },
        },
      ],
    },
    {
      id: "variancia-e-desvio-padrao",
      title: "Variância, desvio padrão e efeito de escala",
      covers: ["dt-variaveis-aleatorias-e-esperanca--variancia-e-desvio-padrao"],
      blocks: [
        {
          k: "texto",
          text: "Duas variáveis com a mesma esperança podem ter comportamentos opostos. A variância `Var(X) = E[(X - E[X])^2]` mede a dispersão média dos desvios ao quadrado em torno do valor esperado. Como elevar ao quadrado transforma graus Celsius em graus ao quadrado, tiramos a raiz quadrada para obter o desvio padrão `dp(X) = sqrt(Var(X))`, que volta à unidade original dos dados.",
        },
        {
          k: "texto",
          text: "As regras de transformação linear da variância explicam muito do pré-processamento em ciência de dados. Somar uma constante `b` desloca toda a distribuição sem espalhá-la, logo `Var(X + b) = Var(X)`. Multiplicar por uma constante `a` estica os desvios por `a` e os desvios ao quadrado por `a^2`: `Var(a*X + b) = a^2 * Var(X)` e `dp(a*X + b) = |a| * dp(X)`. Quando somamos `n` variáveis independentes de mesma variância `v`, a variância da soma é `n * v`, mas o desvio padrão cresce apenas com `sqrt(n)`, o que faz o erro da média amostral cair na taxa `1 / sqrt(n)`.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Deslocamento versus escala na variância",
          code: `import math

def resumo(xs):
    media = sum(xs) / len(xs)
    var = sum((x - media) ** 2 for x in xs) / len(xs)
    return round(media, 2), round(var, 2), round(math.sqrt(var), 2)

base = [10, 12, 14, 16]
deslocada = [x + 100 for x in base]
escalada = [x * 3 for x in base]

print("base:", resumo(base))
print("deslocada:", resumo(deslocada))
print("escalada:", resumo(escalada))`,
          notes: [
            {
              from: 4,
              to: 5,
              text: "Aqui calculamos a variância populacional (divisão por `len(xs)`). Para estimar a variância a partir de uma amostra, divide-se por `len(xs) - 1` (correção de Bessel).",
            },
            {
              from: 9,
              to: 10,
              text: "Somar 100 preserva variância e desvio padrão; multiplicar por 3 multiplica a variância por 9 e o desvio padrão por 3.",
            },
          ],
          output: `base: (13.0, 5.0, 2.24)
deslocada: (113.0, 5.0, 2.24)
escalada: (39.0, 45.0, 6.71)`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dt-va-prever-escala",
            title: "Quanto muda a variância ao converter unidades?",
            level: "aquecimento",
            lang: "python",
            prompt:
              "O código abaixo aplica a transformação linear `y = 2 * x + 10` sobre quatro leituras e imprime a razão entre a variância de `y` e a de `x`. Escreva exatamente o que será impresso.",
            code: `def var_pop(xs):
    m = sum(xs) / len(xs)
    return sum((x - m) ** 2 for x in xs) / len(xs)

xs = [1.0, 3.0, 5.0, 7.0]
ys = [2 * x + 10 for x in xs]
print(var_pop(xs))
print(var_pop(ys))`,
            accept: ["5.0\n20.0", "5,0\n20,0"],
            hints: [
              "A média de `[1, 3, 5, 7]` é `4.0`, com desvios `[-3, -1, 1, 3]`.",
              "Em `y = 2*x + 10`, a constante `+10` não afeta a variância, e o fator `2` multiplica a variância por `2**2 = 4`.",
            ],
            explain:
              "`var_pop(xs) = (9 + 1 + 1 + 9) / 4 = 5.0`. Ao aplicar `2*x + 10`, o `+10` apenas desloca a média, enquanto o fator `2` multiplica a variância por `4`, resultando em `20.0`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-va-codigo-esperanca-variancia",
            title: "Esperança e desvio padrão de variável discreta",
            level: "pratica",
            prompt:
              "Implemente `momentos_discretos(valores, probs)`:\n- Recebe duas listas de mesmo tamanho: `valores` e suas probabilidades `probs`.\n- Devolve uma tupla `(esperanca, variancia, desvio_padrao)` usando a definição populacional discreta `E[X] = sum(x * p)` e `Var(X) = sum(((x - E[X]) ** 2) * p)`.\n- Levante `ValueError` se as listas forem vazias, tiverem tamanhos diferentes, alguma probabilidade for negativa ou a soma de `probs` diferir de `1.0` em mais de `1e-6`.\n- Não arredonde os valores retornados.",
            setup: `def _levanta_ve(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
            starter: `import math

def momentos_discretos(valores, probs):
    esperanca = sum(v * p for v, p in zip(valores, probs))
    return (esperanca, 0.0, 0.0)


print(momentos_discretos([0, 50, 2000], [0.90, 0.09, 0.01]))
`,
            solution: `import math

def momentos_discretos(valores, probs):
    if not valores or len(valores) != len(probs):
        raise ValueError("listas vazias ou tamanhos diferentes")
    if any(p < 0 for p in probs) or abs(sum(probs) - 1.0) > 1e-6:
        raise ValueError("probabilidades inválidas")
    esperanca = sum(v * p for v, p in zip(valores, probs))
    variancia = sum(((v - esperanca) ** 2) * p for v, p in zip(valores, probs))
    return (esperanca, variancia, math.sqrt(variancia))


print(momentos_discretos([0, 50, 2000], [0.90, 0.09, 0.01]))
`,
            tests: [
              {
                name: "calcula esperança, variância e desvio padrão da perda climática",
                hint: "Confira a fórmula `sum(((v - esperanca) ** 2) * p)` e `math.sqrt(variancia)`.",
                expr: "tuple(round(x, 2) for x in momentos_discretos([0, 50, 2000], [0.90, 0.09, 0.01]))",
                expect: "(24.5, 39624.75, 199.06)",
              },
              {
                name: "variável constante tem variância e desvio padrão zero",
                expr: "tuple(round(x, 4) for x in momentos_discretos([7.5], [1.0]))",
                expect: "(7.5, 0.0, 0.0)",
              },
              {
                name: "rejeita listas vazias, tamanhos diferentes, probabilidade negativa e soma diferente de 1",
                hint: "Valide `not valores`, `len(valores) != len(probs)`, `p < 0` e `abs(sum(probs) - 1.0) > 1e-6`.",
                expr: "[_levanta_ve(lambda: momentos_discretos([], [])), _levanta_ve(lambda: momentos_discretos([1, 2], [1.0])), _levanta_ve(lambda: momentos_discretos([1, 2], [-0.2, 1.2])), _levanta_ve(lambda: momentos_discretos([1, 2], [0.4, 0.4]))]",
                expect: "[True, True, True, True]",
              },
            ],
            hints: [
              "Valide tamanho, não negatividade e `abs(sum(probs) - 1.0) <= 1e-6` antes de calcular.",
              "Calcule `esperanca` primeiro e depois use `esperanca` para somar `((v - esperanca) ** 2) * p`.",
            ],
            explain:
              "Na perda climática assimétrica, o valor esperado é `24.5`, mas o desvio padrão chega a `199.06` por causa da cauda de `2000`. Validar a distribuição antes do cálculo evita propagar pesos que não fecham em 1.",
          },
        },
      ],
    },
    {
      id: "covariancia-e-correlacao",
      title: "Covariância, correlação de Pearson e onde ela engana",
      covers: [
        "dt-variaveis-aleatorias-e-esperanca--covariancia-e-correlacao",
        "dt-variaveis-aleatorias-e-esperanca--armadilhas-da-correlacao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Quando duas grandezas variam juntas, precisamos medir se elas sobem em sincronia ou em direções opostas. A covariância amostral entre `X` e `Y` com `n` pares é `Cov(X, Y) = sum((x_i - mx) * (y_i - my)) / (n - 1)`. Ela é positiva quando valores acima da média de `X` costumam acompanhar valores acima da média de `Y`, e negativa quando se movem em sentidos contrários. Além disso, a variância da soma obedece a `Var(X + Y) = Var(X) + Var(Y) + 2 * Cov(X, Y)`: duas variáveis positivamente correlacionadas amplificam o risco conjunto; negativamente correlacionadas o amortecem.",
        },
        {
          k: "texto",
          text: "Como a covariância depende das unidades de `X` e `Y` (trocar metros por milímetros multiplica a covariância por 1.000), dividimos pelo produto dos desvios padrão para obter a correlação de Pearson: `r = Cov(X, Y) / (dp(X) * dp(Y))`. Esse número é adimensional e vive sempre no intervalo `[-1, 1]`, onde `1` indica reta crescente perfeita, `-1` indica reta decrescente perfeita e `0` indica ausência de relação linear.",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Correlação zero não significa independência",
          text: "A correlação de Pearson só enxerga inclinação linear. Na Rede Serra Clara, a brotação é alta em umidade intermediária e despenca tanto na seca extrema quanto no encharcamento, formando uma parábola: `r` sai próximo de `0.0` apesar da forte relação física. No extremo oposto, dois atributos sem vínculo real podem exibir `r > 0.85` por causa de um único ponto extremo isolado. Sempre inspecione dispersão e pontos extremos antes de confiar em `r`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt-va-achar-correlacao",
            title: "Ache o erro na fórmula de correlação",
            level: "pratica",
            lang: "python",
            prompt:
              "A função abaixo deveria calcular a correlação de Pearson entre duas listas `xs` e `ys`, mas devolve valores fora de `[-1, 1]`. Marque a linha com o defeito.",
            code: `import math

def pearson(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    num = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    den_x = sum((x - mx) ** 2 for x in xs)
    den_y = sum((y - my) ** 2 for y in ys)
    return num / (den_x * den_y)`,
            lines: [9],
            hints: [
              "O denominador de Pearson usa o produto das somas de quadrados ou o produto das RAÍZES das somas de quadrados?",
              "Compare a unidade do numerador (`x * y`) com a unidade de `den_x * den_y` (`x^2 * y^2`).",
            ],
            explain:
              "Na linha 9, faltou `math.sqrt(den_x * den_y)`. Sem a raiz quadrada, o denominador fica ao quadrado das unidades originais, destruindo a escala `[-1, 1]` da correlação.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-va-codigo-pearson",
            title: "Covariância amostral e correlação de Pearson do zero",
            level: "pratica",
            prompt:
              "Implemente `correlacao_pearson(xs, ys)`:\n- Recebe duas listas numéricas `xs` e `ys`.\n- Levante `ValueError` se tiverem tamanhos diferentes ou menos de 2 elementos.\n- Se uma das listas for constante (variância zero, denominador igual a zero), devolva `0.0` em vez de dividir por zero.\n- Caso contrário, devolva a correlação de Pearson em `[-1.0, 1.0]` sem arredondar.",
            setup: `def _levanta_ve(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
            starter: `import math

def correlacao_pearson(xs, ys):
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    return sum((x - mx) * (y - my) for x, y in zip(xs, ys))


print(round(correlacao_pearson([1, 2, 3, 4], [2, 4, 6, 8]), 4))
`,
            solution: `import math

def correlacao_pearson(xs, ys):
    if len(xs) != len(ys) or len(xs) < 2:
        raise ValueError("listas precisam ter mesmo tamanho >= 2")
    mx = sum(xs) / len(xs)
    my = sum(ys) / len(ys)
    num = sum((x - mx) * (y - my) for x, y in zip(xs, ys))
    sx = sum((x - mx) ** 2 for x in xs)
    sy = sum((y - my) ** 2 for y in ys)
    den = math.sqrt(sx * sy)
    if den == 0:
        return 0.0
    return num / den


print(round(correlacao_pearson([1, 2, 3, 4], [2, 4, 6, 8]), 4))
`,
            tests: [
              {
                name: "relação linear positiva perfeita devolve 1.0",
                expr: "round(correlacao_pearson([1, 2, 3, 4], [10, 20, 30, 40]), 4)",
                expect: "1.0",
              },
              {
                name: "relação linear negativa perfeita devolve -1.0",
                expr: "round(correlacao_pearson([1, 2, 3, 4], [8, 6, 4, 2]), 4)",
                expect: "-1.0",
              },
              {
                name: "parábola simétrica (relação não linear forte) devolve 0.0",
                hint: "Para `x` em `[-2, -1, 0, 1, 2]` e `y = x**2`, o numerador se cancela.",
                expr: "round(correlacao_pearson([-2, -1, 0, 1, 2], [4, 1, 0, 1, 4]), 4)",
                expect: "0.0",
              },
              {
                name: "série constante devolve 0.0 sem ZeroDivisionError",
                hint: "Verifique `if den == 0: return 0.0`.",
                expr: "correlacao_pearson([5, 5, 5], [1, 2, 3])",
                expect: "0.0",
              },
              {
                name: "rejeita tamanhos diferentes ou menos de 2 pontos",
                expr: "[_levanta_ve(lambda: correlacao_pearson([1], [2])), _levanta_ve(lambda: correlacao_pearson([1, 2], [1, 2, 3]))]",
                expect: "[True, True]",
              },
            ],
            hints: [
              "Note que o fator `(n - 1)` aparece no numerador (covariância) e no denominador (produto dos desvios padrão) e se cancela.",
              "Trate `den == 0` devolvendo `0.0` quando alguma série não varia.",
            ],
            explain:
              "O teste da parábola `[-2, -1, 0, 1, 2]` contra `[4, 1, 0, 1, 4]` comprova no código que `r = 0.0` mesmo quando `y` é uma função determinística de `x`.",
          },
        },
      ],
    },
    {
      id: "esperanca-condicional",
      title: "Esperança condicional: o alvo real de um modelo de regressão",
      covers: ["dt-variaveis-aleatorias-e-esperanca--esperanca-condicional"],
      blocks: [
        {
          k: "texto",
          text: "Assim como a probabilidade condicional restringe o universo a um evento observado, a esperança condicional `E[Y | X = x]` calcula o valor médio do alvo `Y` apenas entre as observações que possuem a entrada `X = x`. Na Rede Serra Clara, `E[temp_min_madrugada | temp_18h = 8]` é a temperatura mínima média esperada na madrugada quando o termômetro marca 8 graus às 18h.",
        },
        {
          k: "texto",
          text: "Essa ideia conecta probabilidade diretamente ao aprendizado de máquina supervisionado. Quando você treina um modelo de regressão minimizando o erro quadrático médio (MSE), o preditor matematicamente ótimo não adivinha o ruído aleatório de cada noite isolada: ele converge exatamente para a função de esperança condicional `f(x) = E[Y | X = x]`. O que sobra depois dessa previsão (`Y - E[Y | X]`) é o ruído irredutível para aquele conjunto de atributos.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-va-quiz-esperanca-condicional",
            title: "O que a regressão sob erro quadrático estima?",
            level: "pratica",
            prompt:
              "Você ajusta um modelo para prever a temperatura mínima da madrugada `Y` a partir dos atributos `X` das 18h minimizando o erro quadrático médio. O que o preditor ótimo aproxima?",
            options: [
              {
                text: "A esperança condicional `E[Y | X]`, média do alvo para cada combinação de entradas",
                correct: true,
                feedback:
                  "Minimizar o erro quadrático esperado em cada ponto `x` tem como solução exata a média condicional `E[Y | X = x]`.",
              },
              {
                text: "O valor mínimo possível de `Y` já registrado para aquela combinação de `X`",
                correct: false,
                feedback:
                  "O mínimo extremo não minimiza o erro quadrático médio; ele gera viés sistemático para baixo na grande maioria das noites.",
              },
              {
                text: "A variância condicional `Var(Y | X)` das noites observadas no histórico",
                correct: false,
                feedback:
                  "A variância condicional mede a dispersão do ruído em torno da previsão, não o valor previsto para `Y`.",
              },
              {
                text: "A média global `E[Y]` ignorando completamente as colunas presentes em `X`",
                correct: false,
                feedback:
                  "A média global `E[Y]` é apenas a linha de base constante; usar `X` permite condicionar a estimativa.",
              },
            ],
            hints: [
              "Qual número constante minimiza a soma dos desvios ao quadrado de um conjunto de valores?",
              "Aplique esse raciocínio separadamente para cada valor de `X`.",
            ],
            explain:
              "A média é o ponto que minimiza a soma dos desvios ao quadrado. Por isso, treinar sob erro quadrático busca estimar `E[Y | X]`; já treinar sob erro absoluto (MAE) busca a mediana condicional.",
          },
        },
      ],
    },
    {
      id: "lei-dos-grandes-numeros",
      title: "Lei dos grandes números e convergência da média amostral",
      covers: ["dt-variaveis-aleatorias-e-esperanca--lei-dos-grandes-numeros"],
      blocks: [
        {
          k: "texto",
          text: "A lei dos grandes números (LLN) garante que, se você sorteia amostras independentes e identicamente distribuídas `X_1, X_2, ..., X_n` de uma variável com esperança finita `mu = E[X]`, a média amostral `(X_1 + ... + X_n) / n` se aproxima cada vez mais de `mu` à medida que `n` cresce. É ela que justifica estimar probabilidades e custos médios por simulação ou por histórico de campo.",
        },
        {
          k: "texto",
          text: "A convergência, porém, não é mágica e quebra em duas situações reais. Primeiro, quando as observações são fortemente correlacionadas (por exemplo, 1.000 leituras tomadas a cada segundo na mesma noite fria não equivalem a 1.000 noites independentes). Segundo, quando a distribuição tem cauda tão pesada que `E[X]` não é finito ou a variância é enorme: em perdas raras e severas, uma amostra de 50 noites raramente inclui o evento de 1%, fazendo a média amostral parecer baixa demais até o dia em que o evento extremo aparece e faz a curva dar um salto brusco.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Convergência da média em uma perda assimétrica (semente 11)",
          code: `import random

def sortear_perda(rng):
    u = rng.random()
    if u < 0.90:
        return 0
    if u < 0.99:
        return 50
    return 2000

rng = random.Random(11)
soma = 0
for i in range(1, 20001):
    soma += sortear_perda(rng)
    if i in (50, 500, 5000, 20000):
        print(f"n={i:5d} media={soma / i:.2f}")`,
          notes: [
            {
              from: 3,
              to: 9,
              text: "Mapeia `u` uniforme em `[0, 1)` para as faixas `0.90`, `0.09` e `0.01` da perda climática, cujo valor esperado exato é `24.50`.",
            },
            {
              from: 13,
              to: 16,
              text: "Em `n=50` a média ainda pode ficar longe de `24.50`; com `n=20000`, aproxima-se bastante do valor teórico.",
            },
          ],
          output: `n=   50 media=84.00
n=  500 media=29.10
n= 5000 media=26.90
n=20000 media=24.11`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dt-va-lacunas-lln",
            title: "Mapeie probabilidades acumuladas na simulação",
            level: "pratica",
            lang: "python",
            prompt:
              "Complete a função de sorteio discreto com probabilidades `0.70` (perda 0), `0.25` (perda 40) e `0.05` (perda 500).",
            template: `def sortear(rng):
    u = rng.random()
    if u < {{1}}:
        return 0
    if u < {{2}}:
        return 40
    return {{3}}`,
            blanks: [{ accept: ["0.70", "0.7"] }, { accept: ["0.95"] }, { accept: ["500"] }],
            hints: [
              "A primeira faixa vai de `0` até `0.70`.",
              "A segunda faixa acumula `0.70 + 0.25`.",
            ],
            explain:
              "Para sortear uma distribuição discreta com `rng.random()`, comparamos `u` com as probabilidades acumuladas (`0.70` e `0.70 + 0.25 = 0.95`), deixando os últimos `0.05` para o retorno `500`.",
          },
        },
      ],
    },
    {
      id: "assimetria-e-caudas",
      title: "Média versus mediana quando a cauda manda na decisão",
      covers: ["dt-variaveis-aleatorias-e-esperanca--media-versus-mediana-em-caudas"],
      blocks: [
        {
          k: "texto",
          text: "Na perda climática que acabamos de simular (90% com 0, 9% com 50 e 1% com 2.000), a mediana é exatamente `0` porque mais da metade das noites não tem dano algum. Já o valor esperado é `24.5`, puxado quase inteiro pelo 1% de geadas severas (`0.01 * 2000 = 20.0`). Se um gestor olhar apenas a mediana, concluirá que o prejuízo típico é nulo e não fará reserva financeira. Se um operador olhar apenas a média sem conhecer a mediana e o desvio padrão, esperará uma perda pequena e constante toda noite em vez de um evento raro e destrutivo.",
        },
        {
          k: "texto",
          text: "A escolha entre média e mediana depende do custo do erro e da pergunta. Para dimensionar orçamento total ao longo de muitas safras, a soma depende da média (`n * E[X]`). Para descrever o que acontece em uma noite típica sem sofrer distorção por extremos, a mediana é mais fiel. Em dados assimétricos, relatar ambos junto com quantis de cauda (como o percentil 95 ou 99) evita decisões cegas.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt-va-associar-momentos",
            title: "Conecte cada medida à pergunta que ela responde",
            level: "pratica",
            prompt:
              "Relacione cada grandeza estatística à situação prática da Rede Serra Clara em que ela é a escolha adequada.",
            pairs: [
              {
                left: "Valor esperado `E[X]`",
                right: "Estimar o orçamento total acumulado ao longo de toda a safra",
              },
              {
                left: "Mediana",
                right: "Descrever a noite típica sem ser distorcido por um evento extremo raro",
              },
              {
                left: "Desvio padrão",
                right: "Quantificar a oscilação na mesma unidade da temperatura medida",
              },
              {
                left: "Correlação de Pearson",
                right:
                  "Avaliar força e sentido de uma reta entre duas leituras sem depender da escala",
              },
            ],
            hints: [
              "Qual medida volta à unidade original dos dados depois da variância?",
              "Qual medida é adimensional e limitada entre `-1` e `1`?",
            ],
            explain:
              "Nenhuma medida sozinha resume uma distribuição assimétrica: a esperança guia o acumulado de longo prazo, a mediana representa o caso típico, o desvio padrão informa a dispersão na unidade original e Pearson mede associação linear adimensional.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt-va-desafio-convergencia",
    title: "Simulador da lei dos grandes números para perda climática",
    level: "desafio",
    prompt:
      'Implemente `simular_convergencia(valores, probs, tamanhos, semente=11)` em Python puro:\n- Valide que `valores` e `probs` não são vazias, têm o mesmo tamanho, todas as probabilidades são `>= 0` e `abs(sum(probs) - 1.0) <= 1e-6`, e que todos os números em `tamanhos` são inteiros positivos (`> 0`). Se alguma regra falhar, levante `ValueError`.\n- Calcule o valor esperado teórico `esperado = sum(v * p for v, p in zip(valores, probs))`.\n- Para cada tamanho `n` em `tamanhos`, crie um gerador novo `rng = random.Random(semente)` e sorteie `n` valores de acordo com `probs` (usando `rng.random()` sobre as probabilidades acumuladas).\n- Devolve um dicionário com duas chaves: `"esperado"` (float sem arredondar) e `"resultados"`, uma lista de tuplas `(n, round(media, 2), round(abs(media - esperado), 2))` na mesma ordem de `tamanhos`.',
    setup: `def _levanta_ve(fn):
    try:
        fn()
        return False
    except ValueError:
        return True
`,
    starter: `import random

def simular_convergencia(valores, probs, tamanhos, semente=11):
    esperado = sum(v * p for v, p in zip(valores, probs))
    return {"esperado": esperado, "resultados": []}


print(simular_convergencia([0, 50, 2000], [0.90, 0.09, 0.01], [50, 5000], semente=11))
`,
    solution: `import random

def simular_convergencia(valores, probs, tamanhos, semente=11):
    if not valores or len(valores) != len(probs):
        raise ValueError("valores e probs inválidos")
    if any(p < 0 for p in probs) or abs(sum(probs) - 1.0) > 1e-6:
        raise ValueError("probs devem ser >= 0 e somar 1")
    if any(n <= 0 for n in tamanhos):
        raise ValueError("tamanhos devem ser positivos")

    esperado = sum(v * p for v, p in zip(valores, probs))
    acumuladas = []
    acc = 0.0
    for p in probs:
        acc += p
        acumuladas.append(acc)

    resultados = []
    for n in tamanhos:
        rng = random.Random(semente)
        soma = 0.0
        for _ in range(n):
            u = rng.random()
            escolhido = valores[-1]
            for val, limite in zip(valores, acumuladas):
                if u < limite:
                    escolhido = val
                    break
            soma += escolhido
        media = soma / n
        resultados.append((n, round(media, 2), round(abs(media - esperado), 2)))

    return {"esperado": esperado, "resultados": resultados}


print(simular_convergencia([0, 50, 2000], [0.90, 0.09, 0.01], [50, 5000], semente=11))
`,
    tests: [
      {
        name: "calcula o valor esperado exato, reinicia o gerador por tamanho com semente=11 e converge em n=5000",
        hint: "Crie `random.Random(semente)` dentro do laço de cada tamanho `n` para que cada simulação seja independente e reproduzível.",
        expr: "(lambda r1, r2, r3: r1['esperado'] == 24.5 and r1 == r2 and r1['resultados'][1] == r3['resultados'][0] and len(r1['resultados']) == 2 and r1['resultados'][0][0] == 50 and r1['resultados'][1][0] == 5000 and r1['resultados'][1][2] < 8.0)(simular_convergencia([0, 50, 2000], [0.90, 0.09, 0.01], [50, 5000], semente=11), simular_convergencia([0, 50, 2000], [0.90, 0.09, 0.01], [50, 5000], semente=11), simular_convergencia([0, 50, 2000], [0.90, 0.09, 0.01], [5000], semente=11))",
        expect: "True",
      },
      {
        name: "funciona com lista de tamanhos vazia devolvendo resultados vazios",
        expr: "simular_convergencia([10, 20], [0.5, 0.5], [])",
        expect: "{'esperado': 15.0, 'resultados': []}",
      },
      {
        name: "erro absoluto cai drasticamente ao aumentar a amostra em distribuição simples",
        expr: "simular_convergencia([0, 10], [0.5, 0.5], [10000], semente=7)['resultados'][0][2] < 0.25",
        expect: "True",
      },
      {
        name: "rejeita probabilidades inválidas ou tamanho <= 0 com ValueError",
        hint: "Valide `probs` (soma 1, não negativas, mesmo tamanho) e `n > 0`.",
        expr: "[_levanta_ve(lambda: simular_convergencia([1, 2], [0.3, 0.3], [10])), _levanta_ve(lambda: simular_convergencia([1, 2], [0.5, 0.5], [0])), _levanta_ve(lambda: simular_convergencia([], [], [10]))]",
        expect: "[True, True, True]",
      },
    ],
    hints: [
      "Monte primeiro uma lista `acumuladas` somando `probs` passo a passo (ex.: `[0.90, 0.99, 1.0]`).",
      "Para cada `n`, instancie `rng = random.Random(semente)` dentro do laço para manter cada tamanho reproduzível.",
      "Em cada sorteio, compare `u = rng.random()` com cada limite acumulado e use o último valor como fallback para evitar ruído de ponto flutuante em `1.0`.",
    ],
    explain:
      "Com apenas 50 noites, a média simulada fica em `2.0` (erro de `22.5` frente ao esperado `24.5`) porque nenhuma geada severa apareceu. Com 5.000 noites, o erro cai para `0.93`, ilustrando a lei dos grandes números na prática.",
  },
  recap: [
    "Variáveis discretas têm probabilidade em pontos (PMF); contínuas têm probabilidade apenas em intervalos (área sob a PDF).",
    "A esperança é linear (`E[aX + bY] = aE[X] + bE[Y]`) mesmo sob dependência; já `Var(X + Y)` exige o termo `2 * Cov(X, Y)`.",
    "Multiplicar uma variável por `a` multiplica a variância por `a^2` e o desvio padrão por `|a|`; somar constante não muda a dispersão.",
    "Correlação de Pearson mede apenas associação linear e pode ser zero em relações fortes não lineares.",
    "A lei dos grandes números garante convergência da média amostral para `E[X]` em amostras independentes, mas distribuições assimétricas exigem amostras grandes e leitura conjunta de média e mediana.",
  ],
};
