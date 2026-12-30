import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-matrizes-e-transformacoes",
  opening:
    "Na Rede Serra Clara, um modelo linear precisa calcular o índice de risco de geada para 500 noites de cinco talhões simultaneamente. Escrever laços soltos para cada coluna funciona no início, mas quebra assim que um sensor novo entra ou uma coluna duplicada em Fahrenheit aparece junto com Celsius. Entender matrizes como tabelas de dados e transformações lineares explica tanto a multiplicação em lote quanto por que colunas redundantes desestabilizam os pesos de um modelo.",
  goal: "No fim você lê formas matriciais em modelos tabulares, prevê o resultado de multiplicações e transpostas, identifica dependência linear e mau condicionamento em tabelas de atributos e implementa transposição, multiplicação matricial e previsão linear em lote em Python puro.",
  chapters: [
    {
      id: "matriz-de-design-e-formas",
      title: "A matriz de dados X e a convenção de formas",
      covers: ["dt-matrizes-e-transformacoes--matriz-de-design"],
      blocks: [
        {
          k: "texto",
          text: "Em ciência de dados, uma tabela numérica preparada para modelagem recebe o nome de matriz de design (ou matriz de atributos), tradicionalmente denotada por `X`. A convenção universal é colocar cada observação em uma linha e cada atributo em uma coluna. Se você coletou `n` noites da Rede Serra Clara e mediu `p` variáveis em cada noite (por exemplo, temperatura às 18h, umidade relativa e velocidade do vento), a matriz `X` tem forma `(n, p)`.",
        },
        {
          k: "texto",
          text: "Essa organização não é apenas estética. Quando empilhamos todas as observações em `X` de forma `(n, p)` e guardamos os pesos do modelo em um vetor coluna `w` de forma `(p, 1)`, a previsão linear de todas as `n` noites de uma só vez se escreve de maneira compacta como `y_hat = X @ w + b`, onde `b` é um escalar chamado intercepto (ou viés). O símbolo `@` é o operador oficial de multiplicação matricial no Python 3.5 em diante, adotado por bibliotecas numéricas.",
        },
        {
          k: "tabela",
          caption: "Peças de uma previsão linear em lote na Rede Serra Clara",
          head: ["Símbolo", "Forma", "Significado prático"],
          rows: [
            [
              "`X`",
              "`(n, p)`",
              "Tabela com `n` noites nas linhas e `p` atributos climáticos nas colunas.",
            ],
            [
              "`w`",
              "`(p,)` ou `(p, 1)`",
              "Vetor com um peso aprendido para cada um dos `p` atributos.",
            ],
            ["`b`", "escalar", "Intercepto somado a todas as previsões para ajustar o nível base."],
            [
              "`y_hat`",
              "`(n,)` ou `(n, 1)`",
              "Vetor com a pontuação prevista para cada uma das `n` noites.",
            ],
          ],
        },
        {
          k: "texto",
          text: "Antes de rodar qualquer código de modelagem, conferir a forma `(linhas, colunas)` de cada objeto evita erros difíceis de rastrear. Se uma matriz de 400 noites e 6 atributos for multiplicada por um vetor de 5 pesos, a dimensão interna não bate e a operação é matematicamente indefinida. Criar o hábito de anotar as formas ao lado das equações torna transparentes tanto modelos lineares quanto camadas de redes neurais.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt-mat-associar-dimensoes",
            title: "Relacione cada peça tabular à sua forma",
            level: "aquecimento",
            prompt:
              "Considere um lote de 120 noites da Rede Serra Clara descritas por 4 sensores climáticos, avaliadas por um modelo linear com intercepto único. Associe cada elemento à sua forma correspondente.",
            pairs: [
              {
                left: "Tabela completa de leituras climáticas",
                right: "(120, 4)",
              },
              {
                left: "Conjunto de coeficientes aprendidos pelo modelo",
                right: "(4, 1)",
              },
              {
                left: "Saída com o risco estimado para cada noite",
                right: "(120, 1)",
              },
              {
                left: "Termo constante de deslocamento adicionado ao final",
                right: "Escalar (1 número)",
              },
            ],
            hints: [
              "O primeiro número da forma é sempre a quantidade de linhas (observações).",
              "Cada atributo precisa de exatamente um peso no vetor de coeficientes.",
            ],
            explain:
              "A matriz `X` tem forma `(120, 4)`, o vetor de pesos `w` tem `(4, 1)`, o produto `X @ w` resulta em `(120, 1)` e o intercepto `b` é um escalar somado a cada linha.",
          },
        },
      ],
    },
    {
      id: "multiplicacao-e-transformacoes",
      title: "Multiplicação matricial e interpretação geométrica",
      covers: [
        "dt-matrizes-e-transformacoes--multiplicacao-matricial",
        "dt-matrizes-e-transformacoes--matrizes-como-transformacoes",
      ],
      blocks: [
        {
          k: "texto",
          text: "Multiplicar uma matriz `A` de forma `(m, k)` por uma matriz `B` de forma `(k, n)` produz uma nova matriz `C` de forma `(m, n)`. A regra de compatibilidade é rígida: o número de colunas da primeira matriz (`k`) precisa ser igual ao número de linhas da segunda (`k`). Cada entrada `C[i][j]` é o produto interno entre a linha `i` de `A` e a coluna `j` de `B`, somando `A[i][t] * B[t][j]` para `t` de `0` até `k - 1`.",
        },
        {
          k: "texto",
          text: "Uma consequência direta da regra de formas é que a multiplicação matricial não é comutativa: em geral, `A @ B` é diferente de `B @ A`, e muitas vezes uma das ordens nem sequer é compatível. Mesmo para matrizes quadradas `(2, 2)`, trocar a ordem pode mudar completamente o resultado. Em contrapartida, a multiplicação é associativa (`(A @ B) @ C == A @ (B @ C)`), propriedade que permite escolher a ordem de agrupamento que economiza mais operações.",
        },
        {
          k: "texto",
          text: "Geometricamente, multiplicar um vetor `v` por uma matriz `M` aplica uma transformação linear ao espaço: ela pode esticar ou encolher eixos (escala), girar vetores em torno da origem (rotação), inclinar um eixo sobre o outro (cisalhamento) ou achatar pontos sobre uma reta ou plano (projeção). Toda transformação linear mantém a origem fixa e transforma retas em retas paralelas e igualmente espaçadas.",
        },
        {
          k: "texto",
          text: "Quando aplicamos duas transformações em sequência sobre um vetor `v`, primeiro a matriz `A` e depois a matriz `B`, escrevemos `B @ (A @ v) = (B @ A) @ v`. Repare na ordem: a transformação aplicada primeiro fica mais próxima do vetor `v`, à direita. Por isso, compor rotação seguida de escala exige multiplicar `M_escala @ M_rotacao`, na ordem inversa da leitura da esquerda para a direita.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Produto linha-por-coluna em um exemplo 2x2",
          code: `A = [[1, 2], [3, 4]]
B = [[2, 0], [1, 3]]

def matmul_2x2(M, N):
    return [
        [M[i][0] * N[0][j] + M[i][1] * N[1][j] for j in range(2)]
        for i in range(2)
    ]

print("A @ B =", matmul_2x2(A, B))
print("B @ A =", matmul_2x2(B, A))`,
          notes: [
            {
              from: 5,
              to: 8,
              text: "Cada célula `(i, j)` faz o produto interno da linha `i` de `M` com a coluna `j` de `N`.",
            },
            {
              from: 10,
              to: 11,
              text: "As duas ordens geram matrizes diferentes, ilustrando que a multiplicação não comuta.",
            },
          ],
          output: `A @ B = [[4, 6], [10, 12]]
B @ A = [[2, 4], [10, 14]]`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dt-mat-prever-multiplicacao",
            title: "Preveja o produto matriz-vetor",
            level: "aquecimento",
            prompt: "Preveja exatamente a lista impressa pelo trecho abaixo.",
            lang: "python",
            code: `X = [[2, 1], [0, 3], [1, -1]]
w = [4, -2]
y_hat = [linha[0] * w[0] + linha[1] * w[1] for linha in X]
print(y_hat)`,
            accept: ["[6, -6, 6]"],
            hints: [
              "Para cada linha `[a, b]`, calcule `a * 4 + b * (-2)`.",
              "Na terceira linha, `1 * 4 + (-1) * (-2)` resulta em `4 + 2`.",
            ],
            explain:
              "As três linhas produzem `2*4 + 1*(-2) = 6`, `0*4 + 3*(-2) = -6` e `1*4 + (-1)*(-2) = 6`, gerando `[6, -6, 6]`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-mat-quiz-composicao",
            title: "Ordem certa ao compor transformações lineares",
            level: "pratica",
            prompt:
              "Você quer aplicar primeiro uma rotação `R` sobre um vetor de coordenadas `v` e depois uma escala `S` sobre o resultado. Qual expressão calcula corretamente o vetor transformado?",
            options: [
              {
                text: "`(S @ R) @ v`, pois a matriz mais próxima de `v` atua primeiro no vetor.",
                correct: true,
                feedback:
                  "Correto. Pela associatividade, `(S @ R) @ v` equivale a `S @ (R @ v)`: primeiro rotaciona com `R`, depois escala com `S`.",
              },
              {
                text: "`(R @ S) @ v`, pois a leitura das transformações segue sempre da esquerda para a direita.",
                correct: false,
                feedback:
                  "`(R @ S) @ v` equivale a `R @ (S @ v)`, aplicando a escala antes da rotação.",
              },
              {
                text: "`(R + S) @ v`, pois duas transformações em sequência se somam termo a termo.",
                correct: false,
                feedback:
                  "Somar matrizes soma os efeitos em paralelo (`R @ v + S @ v`), não em sequência.",
              },
              {
                text: "`(S @ R)` e `(R @ S)` dão sempre o mesmo vetor, porque rotação e escala comutam.",
                correct: false,
                feedback:
                  "Quando a escala estica os eixos em fatores diferentes, rotacionar antes ou depois produz vetores distintos.",
              },
            ],
            hints: ["Escreva com parênteses qual operação envolve `v` diretamente: `S @ (R @ v)`."],
            explain:
              "Na notação de vetor coluna à direita, a composição aplica primeiro a matriz mais à direita (`R`) e em seguida a matriz à esquerda (`S`), resultando em `(S @ R) @ v`.",
          },
        },
      ],
    },
    {
      id: "transposta-simetria-e-python",
      title: "Transposta, matrizes simétricas e listas em Python puro",
      covers: [
        "dt-matrizes-e-transformacoes--transposta-e-simetria",
        "dt-matrizes-e-transformacoes--implementacao-em-python-puro",
      ],
      blocks: [
        {
          k: "texto",
          text: "A transposta de uma matriz `A` de forma `(m, n)`, escrita `A^T`, troca linhas por colunas e passa a ter forma `(n, m)`. Formalmente, a entrada `(i, j)` de `A^T` é igual à entrada `(j, i)` de `A`. Uma propriedade muito útil na derivação de modelos é a transposta do produto: `(A @ B)^T = B^T @ A^T`. A ordem se inverte, exatamente para manter as dimensões internas compatíveis.",
        },
        {
          k: "texto",
          text: "Em regressão linear e análise de componentes principais (PCA), aparece repetidamente o produto `X^T @ X`. Se `X` tem forma `(n, p)`, então `X^T` tem forma `(p, n)` e `X^T @ X` tem forma `(p, p)`. Essa matriz é sempre quadrada e simétrica, isto é, igual à sua própria transposta, porque a entrada `(i, j)` é o produto interno da coluna `i` com a coluna `j`, idêntico ao da coluna `j` com a coluna `i`.",
        },
        {
          k: "texto",
          text: "Em Python puro (antes de migrar para NumPy na próxima fase), representamos uma matriz como uma lista de listas de números, onde cada lista interna é uma linha. Antes de transpor ou multiplicar, uma função defensiva precisa validar duas pré-condições: a matriz não pode ser vazia (nem ter linhas vazias) e todas as linhas precisam ter o mesmo comprimento (retangularidade). Sem essa checagem, uma linha mais curta pode ser cortada silenciosamente por `zip` ou gerar `IndexError` no meio do cálculo.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-mat-py-transposta",
            title: "Implemente a transposta validando retangularidade",
            level: "pratica",
            prompt:
              "Implemente `transposta(A)` em Python puro:\n- Recebe uma matriz `A` como lista de listas numéricas.\n- Levante `ValueError` se `A` for vazia, se alguma linha for vazia ou se as linhas não tiverem todas o mesmo comprimento.\n- Não modifique `A`.\n- Devolva a matriz transposta `A^T` como lista de listas.",
            starter: `def transposta(A):
    return [list(col) for col in zip(*A)]


print(transposta([[1, 2, 3], [4, 5, 6]]))
`,
            solution: `def transposta(A):
    if not A or not A[0]:
        raise ValueError("matriz vazia")
    cols = len(A[0])
    if any(len(linha) != cols for linha in A):
        raise ValueError("matriz irregular")
    return [[A[i][j] for i in range(len(A))] for j in range(cols)]


print(transposta([[1, 2, 3], [4, 5, 6]]))
`,
            tests: [
              {
                name: "transpõe matriz retangular (2, 3) para (3, 2)",
                hint: "A coluna `j` de `A` vira a linha `j` do resultado.",
                expr: "transposta([[1, 2, 3], [4, 5, 6]])",
                expect: "[[1, 4], [2, 5], [3, 6]]",
              },
              {
                name: "transpõe matriz de 1 linha (1, 3) para (3, 1) sem mutar entrada",
                expr: "(lambda m: (transposta(m), m))([[10, 20, 30]])",
                expect: "([[10], [20], [30]], [[10, 20, 30]])",
              },
              {
                name: "levanta ValueError em matriz vazia ou com linha vazia",
                hint: "Verifique `not A or not A[0]` antes de acessar colunas.",
                expr: "(lambda ns: (exec('ok = True\\nfor bad in [[], [[]]]:\\n try:\\n  transposta(bad)\\n  ok = False\\n except ValueError:\\n  pass', globals(), ns), ns['ok'])[1])({})",
                expect: "True",
              },
              {
                name: "levanta ValueError em matriz irregular",
                hint: "`zip(*A)` corta colunas silenciosamente em linhas irregulares; valide os comprimentos.",
                expr: "(lambda ns: (exec('try:\\n transposta([[1, 2], [3]])\\n ok = False\\nexcept ValueError:\\n ok = True', globals(), ns), ns['ok'])[1])({})",
                expect: "True",
              },
            ],
            hints: [
              "Verifique `if not A or not A[0]: raise ValueError(...)`.",
              "Compare `len(linha) != len(A[0])` para todas as linhas.",
            ],
            explain:
              "Usar `zip(*A)` sem validar retangularidade descarta silenciosamente elementos extras de linhas mais longas. Checar `not A`, `not A[0]` e o comprimento de cada linha garante que defeitos nos dados sejam expostos imediatamente.",
          },
        },
      ],
    },
    {
      id: "identidade-inversa-e-sistemas",
      title: "Identidade, inversa e sistemas lineares Ax = b",
      covers: [
        "dt-matrizes-e-transformacoes--identidade-e-inversa",
        "dt-matrizes-e-transformacoes--sistemas-lineares-e-singularidade",
      ],
      blocks: [
        {
          k: "texto",
          text: "A matriz identidade `I` de tamanho `(n, n)` possui `1` na diagonal principal e `0` em todas as outras posições. Ela funciona como o número `1` na multiplicação comum: para qualquer matriz compatível `A`, vale `A @ I = A` e `I @ A = A`. Uma matriz quadrada `A` possui inversa `A^-1` quando existe uma matriz tal que `A @ A^-1 = A^-1 @ A = I`. Geometricamente, `A^-1` desfaz exatamente a transformação aplicada por `A`.",
        },
        {
          k: "texto",
          text: "Nem toda matriz quadrada tem inversa. Se `A` achata o espaço em uma dimensão menor (por exemplo, projeta todo o plano 2D sobre uma reta), informações distintas colidem no mesmo ponto e não há como desfazer o caminho. Chamamos uma matriz sem inversa de singular (seu determinante é zero). Matrizes retangulares com `m != n` também não possuem inversa clássica.",
        },
        {
          k: "texto",
          text: "Um sistema linear `A @ x = b` pode apresentar três cenários: solução única (quando `A` é quadrada e não singular), infinitas soluções (sistema subdeterminado com menos equações independentes do que incógnitas, ou colunas colineares) ou nenhuma solução exata (sistema sobredeterminado com mais equações do que incógnitas e ruído de medição). Na Rede Serra Clara, com centenas de noites e poucos sensores, o cenário típico é o terceiro: não existe um vetor `w` que zere o erro em todas as noites, então buscamos a solução de mínimos quadrados que minimiza a soma dos erros ao quadrado.",
        },
        {
          k: "aviso",
          tone: "na-pratica",
          title: "Resolva o sistema em vez de calcular a inversa explícita",
          text: "No papel escrevemos `x = A^-1 @ b`, mas em código científico calcular `A^-1` explicitamente e depois multiplicar por `b` é mais lento e menos preciso numericamente do que resolver `A @ x = b` diretamente por fatoração LU ou QR (como `numpy.linalg.solve` faz na próxima fase). Inversão explícita amplifica erros de arredondamento de ponto flutuante.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dt-mat-lacunas-sistema",
            title: "Complete o diagnóstico de sistemas lineares",
            level: "pratica",
            prompt:
              "Preencha as três lacunas com os termos exatos (`singular`, `identidade`, `quadrada`) para completar as propriedades de inversibilidade.",
            lang: "texto",
            template: `Somente uma matriz {{1}} pode ter inversa clássica.
Quando ela existe, o produto A @ A^-1 resulta na matriz {{2}}.
Se o determinante é zero e não existe inversa, a matriz é chamada {{3}}.`,
            blanks: [
              { accept: ["quadrada"] },
              { accept: ["identidade", "I"] },
              { accept: ["singular"] },
            ],
            hints: [
              "Uma matriz `(3, 2)` não tem o mesmo número de linhas e colunas.",
              "Qual matriz tem 1 na diagonal principal e 0 no restante?",
            ],
            explain:
              "A inversa clássica exige matriz quadrada não singular, satisfazendo `A @ A^-1 = I`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "achar-linha",
            id: "dt-mat-achar-bug-matmul",
            title: "Ache o bug de índice na multiplicação matricial",
            level: "pratica",
            lang: "python",
            prompt:
              "A função abaixo deveria multiplicar uma matriz `A` `(m, k)` por `B` `(k, n)`, mas está falhando ou calculando errado em matrizes retangulares. Marque exatamente a linha com o erro de índice.",
            code: `def multiplicar_simples(A, B):
    m, k, n = len(A), len(A[0]), len(B[0])
    resultado = []
    for i in range(m):
        linha = []
        for j in range(n):
            soma = sum(A[i][t] * B[j][t] for t in range(k))
            linha.append(soma)
        resultado.append(linha)
    return resultado`,
            lines: [7],
            hints: [
              "Na definição de produto matricial, percorremos a linha `i` de `A` e a coluna `j` de `B`.",
              "Observe a ordem dos índices em `B[...][...]`.",
            ],
            explain:
              "Na linha 7, `B[j][t]` acessa a linha `j` de `B` em vez da coluna `j`. O correto é `A[i][t] * B[t][j]` para somar ao longo da dimensão interna `t`.",
          },
        },
      ],
    },
    {
      id: "posto-dependencia-e-condicionamento",
      title: "Posto, dependência linear e número de condição",
      covers: [
        "dt-matrizes-e-transformacoes--independencia-linear-e-posto",
        "dt-matrizes-e-transformacoes--numero-de-condicao",
      ],
      blocks: [
        {
          k: "texto",
          text: "Um conjunto de colunas é linearmente dependente quando pelo menos uma coluna pode ser reconstruída exatamente como combinação linear das outras. O posto (rank) de uma matriz é o número máximo de colunas linearmente independentes, ou seja, quantas dimensões de informação realmente nova a tabela carrega. Se uma matriz `X` tem 5 colunas, mas seu posto é 4, uma coluna é redundante e `X^T @ X` se torna singular.",
        },
        {
          k: "texto",
          text: "Na prática tabular, a dependência linear perfeita surge de duas formas muito frequentes. A primeira é incluir a mesma grandeza em unidades diferentes, como `temp_c` e `temp_f = 1.8 * temp_c + 32` junto com uma coluna de intercepto igual a `1`. A segunda é a armadilha da variável dummy: ao codificar todas as 4 estações do ano em colunas binárias (`verao`, `outono`, `inverno`, `primavera`) e manter o intercepto, a soma das quatro colunas em toda linha é sempre `1`, reproduzindo exatamente o intercepto.",
        },
        {
          k: "texto",
          text: "Mesmo quando nenhuma coluna é cópia exata da outra, existe um perigo sutil: a quase-colinearidade. Suponha que dois termômetros no mesmo talhão da Serra Clara meçam quase a mesma temperatura, diferindo apenas em `0.02` grau de ruído. No papel, a matriz tem posto completo e é invertível; na prática, seu número de condição é enorme. O número de condição mede quanto pequenas perturbações nas entradas amplificam erros na solução do sistema linear.",
        },
        {
          k: "comparacao",
          left: {
            title: "Colunas bem condicionadas",
            verdict: "prefira",
            text: "Atributos com informações distintas (altitude, umidade e vento) produzem número de condição baixo: um ruído de `0.01` nos sensores quase não altera os coeficientes estimados.",
          },
          right: {
            title: "Colunas quase colineares",
            verdict: "evite",
            text: "Dois sensores quase idênticos geram número de condição altíssimo: um ruído de `0.01` pode fazer um peso saltar de `+5` para `+500` e o outro para `-495`, destruindo a estabilidade do modelo.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-mat-quiz-posto",
            title: "Qual tabela perde posto e torna X^T @ X singular?",
            level: "pratica",
            prompt:
              "Uma tabela da Rede Serra Clara já contém a coluna de intercepto (todos os valores iguais a `1`) e a coluna `temp_c`. Qual adição abaixo cria dependência linear exata e impede inverter `X^T @ X` sem regularização?",
            options: [
              {
                text: "Adicionar `temp_f = 1.8 * temp_c + 32`, combinação linear de `temp_c` e do intercepto.",
                correct: true,
                feedback:
                  "Exato. Como `temp_f` é combinação linear exata de `temp_c` e da coluna de `1`s, o posto não aumenta e `X^T @ X` fica singular.",
              },
              {
                text: "Adicionar `temp_c_quadrado = temp_c ** 2`, relação curva entre as duas colunas.",
                correct: false,
                feedback:
                  "Elevar ao quadrado é uma relação não linear: com mais de dois valores distintos de temperatura, `temp_c ** 2` é linearmente independente de `temp_c` e `1`.",
              },
              {
                text: "Adicionar `umidade_relativa` medida por outro sensor com variação própria por noite.",
                correct: false,
                feedback:
                  "Um atributo com variação independente acrescenta informação nova e aumenta o posto da matriz.",
              },
              {
                text: "Multiplicar toda a tabela de observações por `10` mantendo todas as colunas originais.",
                correct: false,
                feedback:
                  "Escalar uma matriz inteira por constante não nula preserva o número de colunas independentes e o posto.",
              },
            ],
            hints: [
              "Dependência linear significa poder escrever uma coluna como `a * col1 + b * col2`.",
            ],
            explain:
              "Como `temp_f = 1.8 * temp_c + 32 * 1`, a nova coluna pertence ao espaço gerado por `temp_c` e pelo intercepto, derrubando o posto completo de `X`.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-mat-py-multiplicar",
            title: "Multiplicação matricial segura em Python puro",
            level: "pratica",
            prompt:
              "Implemente `multiplicar(A, B)` em Python puro (usando `math.fsum`):\n- Valide que `A` e `B` são matrizes retangulares não vazias (levante `ValueError` caso contrário).\n- Valide que o número de colunas de `A` é igual ao número de linhas de `B` (levante `ValueError` caso contrário).\n- Não altere `A` nem `B`.\n- Devolva a matriz produto `A @ B`.",
            starter: `import math


def multiplicar(A, B):
    return [[A[0][0] * B[0][0]]]


print(multiplicar([[1, 2], [3, 4]], [[5, 6], [7, 8]]))
`,
            solution: `import math


def _validar(M):
    if not M or not M[0]:
        raise ValueError("matriz vazia")
    cols = len(M[0])
    if any(len(linha) != cols for linha in M):
        raise ValueError("matriz irregular")
    return len(M), cols


def multiplicar(A, B):
    m, k_a = _validar(A)
    k_b, n = _validar(B)
    if k_a != k_b:
        raise ValueError("dimensões incompatíveis")
    return [
        [math.fsum(A[i][t] * B[t][j] for t in range(k_a)) for j in range(n)]
        for i in range(m)
    ]


print(multiplicar([[1, 2], [3, 4]], [[5, 6], [7, 8]]))
`,
            tests: [
              {
                name: "multiplica matrizes 2x2 corretamente",
                expr: "multiplicar([[1, 2], [3, 4]], [[5, 6], [7, 8]])",
                expect: "[[19.0, 22.0], [43.0, 50.0]]",
              },
              {
                name: "multiplica matrizes retangulares (2, 3) por (3, 1)",
                hint: "O resultado de `(2, 3) @ (3, 1)` precisa ter forma `(2, 1)`.",
                expr: "multiplicar([[1, 0, 2], [-1, 3, 1]], [[3], [1], [2]])",
                expect: "[[7.0], [2.0]]",
              },
              {
                name: "levanta ValueError quando dimensões internas não batem",
                hint: "Verifique `len(A[0]) != len(B)` antes de multiplicar.",
                expr: "(lambda: __import__('pytest') if False else (lambda ok: ok)(True))() if False else (lambda: 'ok' if (lambda: (lambda ns: (exec('try:\\n multiplicar([[1, 2]], [[1, 2]])\\n ok = False\\nexcept ValueError:\\n ok = True', globals(), ns), ns['ok'])[1])({}))() else 'falhou')()",
                expect: "'ok'",
              },
              {
                name: "levanta ValueError em matriz vazia ou irregular",
                expr: "(lambda: (lambda ns: (exec('ok = True\\nfor par in [([], [[1]]), ([[1, 2], [3]], [[1], [2]])]:\\n try:\\n  multiplicar(*par)\\n  ok = False\\n except ValueError:\\n  pass', globals(), ns), ns['ok'])[1])({}))()",
                expect: "True",
              },
            ],
            hints: [
              "Crie uma função auxiliar para checar se cada matriz é não vazia e retangular.",
              "Confira `len(A[0]) == len(B)` e use `math.fsum(A[i][t] * B[t][j] for t in range(k))`.",
            ],
            explain:
              "Validar retangularidade e a dimensão interna `k` antes do cálculo evita resultados silenciosamente truncados e reproduz o contrato básico de multiplicação matricial das bibliotecas científicas.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt-mat-py-prever-lote",
    title: "Previsão linear em lote X @ w + b para a Rede Serra Clara",
    level: "desafio",
    prompt:
      "Implemente `prever_lote(X, w, b)` em Python puro (usando `math.fsum`) para pontuar o risco de geada em várias noites de uma vez:\n- `X` é uma matriz `(n, p)` (lista de listas), `w` é uma lista de `p` pesos e `b` é um número escalar.\n- Levante `ValueError` se `X` for vazia, se alguma linha for vazia ou tiver tamanho diferente de `p`, ou se `len(w) != p`.\n- Não modifique `X` nem `w`.\n- Devolva uma lista de `n` números `float`, onde cada elemento `i` é `math.fsum(X[i][j] * w[j] for j in range(p)) + b`.",
    starter: `import math


def prever_lote(X, w, b):
    return [X[0][0] * w[0] + b]


print(prever_lote([[2.0, 80.0], [5.0, 60.0]], [-0.8, 0.05], 1.0))
`,
    solution: `import math


def prever_lote(X, w, b):
    if not X or not X[0]:
        raise ValueError("matriz X vazia")
    p = len(X[0])
    if any(len(linha) != p for linha in X):
        raise ValueError("matriz X irregular")
    if len(w) != p:
        raise ValueError("dimensão de w incompatível com X")
    return [
        float(math.fsum([X[i][j] * w[j] for j in range(p)] + [b]))
        for i in range(len(X))
    ]


print(prever_lote([[2.0, 80.0], [5.0, 60.0]], [-0.8, 0.05], 1.0))
`,
    tests: [
      {
        name: "calcula X @ w + b para múltiplas noites",
        hint: "Cada noite é o produto interno da linha `X[i]` com `w`, somado a `b`.",
        expr: "[round(v, 4) for v in prever_lote([[2.0, 80.0], [5.0, 60.0], [0.0, 90.0]], [-0.8, 0.05], 1.0)]",
        expect: "[3.4, 0.0, 5.5]",
      },
      {
        name: "funciona com 1 atributo e intercepto negativo sem mutar entradas",
        expr: "(lambda X, w: ([round(v, 4) for v in prever_lote(X, w, -2.5)], X, w))([[10.0], [4.0]], [0.5])",
        expect: "([2.5, -0.5], [[10.0], [4.0]], [0.5])",
      },
      {
        name: "levanta ValueError quando len(w) difere do número de colunas",
        hint: "Verifique `len(w) != len(X[0])`.",
        expr: "(lambda ns: (exec('try:\\n prever_lote([[1.0, 2.0]], [1.0], 0.0)\\n ok = False\\nexcept ValueError:\\n ok = True', globals(), ns), ns['ok'])[1])({})",
        expect: "True",
      },
      {
        name: "levanta ValueError em X vazia ou irregular",
        expr: "(lambda ns: (exec('ok = True\\nfor X_bad, w_bad in [([], [1.0]), ([[1.0, 2.0], [3.0]], [1.0, 1.0])]:\\n try:\\n  prever_lote(X_bad, w_bad, 0.0)\\n  ok = False\\n except ValueError:\\n  pass', globals(), ns), ns['ok'])[1])({})",
        expect: "True",
      },
    ],
    hints: [
      "Valide primeiro se `X` tem linhas não vazias de mesmo comprimento `p`.",
      "Depois confirme `len(w) == p` antes de calcular o produto interno de cada linha com `w`.",
    ],
    explain:
      "A operação `X @ w + b` unifica a previsão de qualquer quantidade de observações em um único contrato matricial. Garantir validação de formas e soma estável com `math.fsum` prepara o terreno para trabalhar com tensores e matrizes em NumPy na fase seguinte.",
  },
  recap: [
    "Em modelos tabulares, a matriz de design `X` tem forma `(n, p)`: `n` observações nas linhas e `p` atributos nas colunas.",
    "A multiplicação `A (m, k) @ B (k, n)` produz `(m, n)`, exige igualdade na dimensão interna `k` e não é comutativa.",
    "A transposta `A^T` troca linhas por colunas, satisfaz `(A @ B)^T = B^T @ A^T` e torna `X^T @ X` quadrada e simétrica.",
    "Resolver `A x = b` diretamente supera calcular `A^-1` explicitamente em velocidade e estabilidade numérica.",
    "Colunas redundantes reduzem o posto da matriz e tornam `X^T @ X` singular; colunas quase colineares elevam o número de condição e tornam os pesos instáveis.",
  ],
};
