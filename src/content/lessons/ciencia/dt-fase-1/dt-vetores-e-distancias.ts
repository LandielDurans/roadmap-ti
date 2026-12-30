import type { Lesson } from "@/domain/lesson";

export const lesson: Lesson = {
  topicId: "dt-vetores-e-distancias",
  opening:
    "A cooperativa da Rede Serra Clara instala um novo pomar de altitude e quer descobrir qual estação climática histórica tem o perfil mais parecido para estimar risco de geada. Quando a equipe calcula a distância usando altitude em metros e umidade relativa entre 0 e 1, a distância ignora completamente a umidade e escolhe um vizinho enganoso. Escrever normas, produto interno, projeção e distâncias do zero em Python puro elimina a caixa-preta da geometria que sustenta modelos lineares, k-NN e agrupamento.",
  goal: "No fim você representa observações como vetores, implementa normas L1 e L2, produto interno, projeção ortogonal, distância euclidiana, Manhattan e semelhança de cosseno em Python puro (validando dimensões e vetor nulo) e reconhece os efeitos de escala e alta dimensionalidade.",
  chapters: [
    {
      id: "vetores-e-normas",
      title: "Observações como vetores e normas L1 e L2",
      covers: [
        "dt-vetores-e-distancias--vetores-como-observacoes",
        "dt-vetores-e-distancias--normas-l1-e-l2",
      ],
      blocks: [
        {
          k: "texto",
          text: "Em ciência de dados, cada linha numérica de uma tabela vira um vetor de atributos (feature vector). Um talhão da Rede Serra Clara descrito por quatro medições (altitude, temperatura às 18h, umidade e radiação solar) é simplesmente um ponto em `R^4`, representado em Python puro por uma lista ou tupla como `[1120.0, 5.5, 0.62, 14.0]`. Toda operação elemento a elemento entre dois vetores exige exatamente a mesma dimensão; comparar um vetor de 4 atributos com outro de 3 sem levantar `ValueError` produz resultados sem sentido físico.",
        },
        {
          k: "texto",
          text: "Para medir o tamanho (magnitude) de um vetor, usamos normas. Duas normas aparecem em quase toda a pilha de aprendizado de máquina: a norma L1 (também chamada de norma Manhattan), que soma os valores absolutos das coordenadas (`sum(abs(x) for x in v)`), e a norma L2 (norma Euclidiana), que calcula a raiz quadrada da soma dos quadrados (`math.sqrt(math.fsum(x * x for x in v))`). A geometria dessas duas normas volta diretamente mais adiante no curso quando você estudar regularização Lasso (penalidade L1, que tende a zerar coeficientes irrelevantes) e Ridge (penalidade L2, que encolhe coeficientes grandes suavemente).",
        },
        {
          k: "texto",
          text: "Ambas as normas respeitam três propriedades fundamentais: nunca são negativas (e só valem zero para o vetor nulo), escalam linearmente quando multiplicamos o vetor por uma constante (`||c * v|| = |c| * ||v||`) e satisfazem a desigualdade triangular (`||u + v|| <= ||u|| + ||v||`). A diferença prática surge quando uma coordenada foge do padrão: como a norma L2 eleva cada componente ao quadrado antes de somar, um desvio grande pesa muito mais em L2 do que em L1.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "numero",
            id: "dt-vet-num-normas",
            title: "Calcule normas L1 e L2 na mão",
            level: "aquecimento",
            prompt:
              "Considere o vetor de resíduos térmicos `v = [3.0, -4.0]` em graus Celsius. Calcule a norma L1 de `v`, calcule a norma L2 de `v` e informe a soma das duas (`norma_l1(v) + norma_l2(v)`).",
            answer: 12,
            tolerance: 0.01,
            unit: "°C",
            hints: [
              "A norma L1 soma os módulos: `|3.0| + |-4.0| = 7.0`.",
              "A norma L2 é `sqrt(3^2 + (-4)^2) = sqrt(25) = 5.0`.",
            ],
            explain:
              "A norma L1 vale `3 + 4 = 7` e a norma L2 vale `sqrt(9 + 16) = 5`. Somando as duas obtemos `12`. Note que `||v||_2 <= ||v||_1` sempre vale.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-vet-py-normas-e-dot",
            title: "Implemente produto interno, normas e distâncias do zero",
            level: "pratica",
            prompt:
              "Complete `resumo_vetorial(u, v)` em Python puro usando apenas `math`:\n- Se `u` ou `v` estiver vazio, ou se `len(u) != len(v)`, levante `ValueError`.\n- Calcule usando `math.fsum` e `math.sqrt`:\n  - `dot`: produto interno `sum(a * b)`\n  - `norma_l1_u`: norma L1 de `u`\n  - `norma_l2_u`: norma L2 de `u`\n  - `dist_l1`: distância Manhattan `||u - v||_1`\n  - `dist_l2`: distância euclidiana `||u - v||_2`\n- Devolva um dicionário com essas cinco chaves.",
            starter: `import math


def resumo_vetorial(u, v):
    dot = sum(a * b for a, b in zip(u, v))
    return {
        "dot": dot,
        "norma_l1_u": 0.0,
        "norma_l2_u": 0.0,
        "dist_l1": 0.0,
        "dist_l2": 0.0,
    }


print(resumo_vetorial([3.0, -4.0], [0.0, 0.0]))
`,
            solution: `import math


def resumo_vetorial(u, v):
    if not u or len(u) != len(v):
        raise ValueError("vetores devem ser nao vazios e ter a mesma dimensao")
    dot = math.fsum(a * b for a, b in zip(u, v))
    norma_l1_u = math.fsum(abs(a) for a in u)
    norma_l2_u = math.sqrt(math.fsum(a * a for a in u))
    dist_l1 = math.fsum(abs(a - b) for a, b in zip(u, v))
    dist_l2 = math.sqrt(math.fsum((a - b) ** 2 for a, b in zip(u, v)))
    return {
        "dot": dot,
        "norma_l1_u": norma_l1_u,
        "norma_l2_u": norma_l2_u,
        "dist_l1": dist_l1,
        "dist_l2": dist_l2,
    }


print(resumo_vetorial([3.0, -4.0], [0.0, 0.0]))
`,
            tests: [
              {
                name: "calcula corretamente dot, normas de u e distâncias L1/L2",
                hint: "Confira a diferença entre `norma_l1_u` (sobre `u`) e `dist_l1` (sobre `u - v`).",
                expr: "(lambda r: [round(r[k], 4) for k in ('dot', 'norma_l1_u', 'norma_l2_u', 'dist_l1', 'dist_l2')])(resumo_vetorial([3.0, -4.0], [0.0, 0.0]))",
                expect: "[0.0, 7.0, 5.0, 7.0, 5.0]",
              },
              {
                name: "funciona com dois vetores não nulos em 3 dimensões",
                expr: "(lambda r: [round(r[k], 4) for k in ('dot', 'norma_l1_u', 'norma_l2_u', 'dist_l1', 'dist_l2')])(resumo_vetorial([1.0, 2.0, 2.0], [4.0, 6.0, 2.0]))",
                expect: "[20.0, 5.0, 3.0, 7.0, 5.0]",
              },
              {
                name: "levanta ValueError para vetores vazios ou dimensões incompatíveis",
                hint: "Verifique `if not u or len(u) != len(v): raise ValueError(...)`.",
                expr: "[(lambda a, b: (exec('try:\\n resumo_vetorial(' + repr(a) + ', ' + repr(b) + ')\\n out = \"ok\"\\nexcept ValueError:\\n out = \"ValueError\"', globals()), out)[-1])(a, b) for a, b in [([], []), ([1.0, 2.0], [1.0]), ([1.0], [1.0, 2.0])]]",
                expect: "['ValueError', 'ValueError', 'ValueError']",
              },
            ],
            hints: [
              "Cheque `if not u or len(u) != len(v): raise ValueError(...)` logo na primeira linha.",
              "Use `math.fsum` para acumular somas e `math.sqrt` para `norma_l2_u` e `dist_l2`.",
            ],
            explain:
              "Com essas cinco operações em poucas linhas de Python puro, você já domina os blocos geométricos básicos usados em regressão, busca de vizinhos e regularização.",
          },
        },
      ],
    },
    {
      id: "produto-interno-e-projecao",
      title: "Produto interno, ortogonalidade e projeção",
      covers: [
        "dt-vetores-e-distancias--produto-interno-e-angulo",
        "dt-vetores-e-distancias--ortogonalidade-e-projecao",
      ],
      blocks: [
        {
          k: "texto",
          text: "O produto interno (dot product) entre dois vetores `u` e `v` de mesma dimensão é a soma dos produtos coordenada a coordenada: `u . v = u_1*v_1 + u_2*v_2 + ... + u_d*v_d`. Em aprendizado de máquina, toda previsão linear `w . x + b` e cada neurônio de uma rede neural calculam exatamente um produto interno entre pesos e atributos.",
        },
        {
          k: "texto",
          text: "Geometricamente, o produto interno satisfaz `u . v = ||u||_2 * ||v||_2 * cos(theta)`, onde `theta` é o ângulo entre os vetores. Se `u . v > 0`, os vetores apontam para direções parecidas (ângulo agudo); se `u . v < 0`, apontam em sentidos opostos (ângulo obtuso); e se `u . v == 0` (com vetores não nulos), eles são ortogonais (formam 90 graus). Ortogonalidade significa ausência de componente compartilhada naquela direção.",
        },
        {
          k: "texto",
          text: "A projeção ortogonal de `u` sobre um vetor não nulo `v` encontra a sombra de `u` ao longo da direção de `v`: `proj_v(u) = ((u . v) / (v . v)) * v`. Subtraindo essa projeção de `u`, obtemos o resíduo `r = u - proj_v(u)`, que é sempre ortogonal a `v` (`r . v = 0`). Essa decomposição em parte explicada mais resíduo perpendicular é a própria base geométrica da regressão por mínimos quadrados: ajustar uma reta sem intercepto a uma coluna de atributos equivale exatamente a projetar o vetor alvo `y` na direção do vetor de entrada `x`, minimizando o comprimento L2 do resíduo.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Projetando um vetor e conferindo ortogonalidade do resíduo",
          code: `import math

def dot(a, b):
    return math.fsum(x * y for x, y in zip(a, b))

u = [3.0, 4.0]
v = [2.0, 0.0]
escala = dot(u, v) / dot(v, v)
proj = [escala * x for x in v]
residuo = [a - b for a, b in zip(u, proj)]

print("proj:", proj)
print("residuo:", residuo)
print("dot(residuo, v):", dot(residuo, v))`,
          notes: [
            {
              from: 8,
              text: "O fator `(u . v) / (v . v)` mede quantas vezes `v` cabe na sombra de `u`.",
            },
            {
              from: 14,
              text: "O produto interno entre o resíduo `[0.0, 4.0]` e `v = [2.0, 0.0]` é exatamente `0.0`.",
            },
          ],
          output: `proj: [3.0, 0.0]
residuo: [0.0, 4.0]
dot(residuo, v): 0.0`,
        },
        {
          k: "exercicio",
          exercise: {
            kind: "prever",
            id: "dt-vet-prever-ortogonal",
            title: "Preveja produto interno e projeção",
            level: "aquecimento",
            prompt: "Preveja exatamente as duas linhas impressas pelo trecho abaixo.",
            lang: "python",
            code: `def dot(a, b):
    return sum(x * y for x, y in zip(a, b))

a = [2.0, -1.0]
b = [1.0, 2.0]
print(dot(a, b))
u = [5.0, 3.0]
e1 = [1.0, 0.0]
k = dot(u, e1) / dot(e1, e1)
print([k * x for x in e1])`,
            accept: ["0.0\n[5.0, 0.0]"],
            hints: [
              "`2.0 * 1.0 + (-1.0) * 2.0 = 0.0` (vetores ortogonais).",
              "Projetar `[5.0, 3.0]` sobre o eixo horizontal `[1.0, 0.0]` conserva apenas a primeira coordenada.",
            ],
            explain:
              "Vetores com produto interno zero são ortogonais; projetar sobre o vetor unitário `[1.0, 0.0]` extrai a componente horizontal `[5.0, 0.0]`.",
          },
        },
      ],
    },
    {
      id: "distancias-l1-vs-l2",
      title: "Distância euclidiana versus distância Manhattan",
      covers: ["dt-vetores-e-distancias--distancia-euclidiana-vs-manhattan"],
      blocks: [
        {
          k: "texto",
          text: "A distância entre duas observações `u` e `v` é simplesmente a norma do vetor diferença `u - v`. Na distância euclidiana (`||u - v||_2`), medimos a linha reta entre os dois pontos. Na distância Manhattan (`||u - v||_1`), somamos as diferenças absolutas eixo por eixo, como caminhar apenas pelas ruas de uma grade ortogonal.",
        },
        {
          k: "tabela",
          caption: "Mesmo total de desvio distribuído de formas diferentes em três atributos",
          head: ["Par de talhões", "Diferença `u - v`", "Distância L1", "Distância L2"],
          rows: [
            ["Par A (desvio concentrado)", "`[6.0, 0.0, 0.0]`", "`6.00`", "`6.00`"],
            ["Par B (desvio espalhado)", "`[2.0, 2.0, 2.0]`", "`6.00`", "`3.46`"],
          ],
        },
        {
          k: "texto",
          text: "Observe a tabela: ambos os pares têm exatamente a mesma distância Manhattan (`6.00`), mas a distância euclidiana penaliza muito mais o Par A (`6.00` contra `3.46`) porque eleva o desvio `6.0` ao quadrado (`36`) enquanto `2^2 + 2^2 + 2^2 = 12`. Na Rede Serra Clara, se uma estação teve um erro pontual em um único sensor, a distância L2 reage mais bruscamente a esse desvio isolado do que a distância L1. Por outro lado, quando você quer justamente punir desvios grandes em qualquer variável crítica (como temperatura noturna muito abaixo do esperado), a penalização quadrática da distância euclidiana captura esse risco com mais força.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "lacunas",
            id: "dt-vet-lacunas-distancias",
            title: "Complete a função de distância euclidiana segura",
            level: "aquecimento",
            prompt:
              "Preencha as lacunas para calcular a distância euclidiana em Python 3 usando `math.sqrt`, `math.fsum` e `zip` com checagem estrita de comprimento.",
            lang: "python",
            template: `import math

def distancia_euclidiana(u, v):
    return math.{{1}}(math.{{2}}((a - b) ** 2 for a, b in zip(u, v, {{3}}=True)))`,
            blanks: [{ accept: ["sqrt"] }, { accept: ["fsum"] }, { accept: ["strict"] }],
            hints: [
              "A raiz quadrada no módulo `math` é `sqrt`, e a soma estável é `fsum`.",
              "O parâmetro do `zip` que levanta `ValueError` em tamanhos diferentes é `strict=True`.",
            ],
            explain:
              "`zip(u, v, strict=True)` evita truncar silenciosamente vetores de tamanhos diferentes, e `math.fsum` preserva precisão antes da raiz quadrada.",
          },
        },
      ],
    },
    {
      id: "semelhanca-de-cosseno",
      title: "Semelhança de cosseno e o cuidado com o vetor nulo",
      covers: ["dt-vetores-e-distancias--semelhanca-de-cosseno"],
      blocks: [
        {
          k: "texto",
          text: "Quando queremos comparar apenas a direção (ou proporção relativa entre atributos) ignorando o tamanho absoluto dos vetores, usamos a semelhança de cosseno: `cos(u, v) = (u . v) / (||u||_2 * ||v||_2)`. O resultado varia de `-1.0` (direções exatamente opostas) a `1.0` (mesma direção), passando por `0.0` (vetores ortogonais).",
        },
        {
          k: "texto",
          text: "Considere dois perfis de distribuição trimestral de chuva: `[10, 20]` e `[100, 200]`. A distância euclidiana entre eles é grande (`201.25`), mas a semelhança de cosseno é exatamente `1.0` porque ambos têm a mesma proporção (o segundo período chove o dobro do primeiro). Isso é desejável ao comparar perfis proporcionais ou frequências de palavras em documentos de tamanhos distintos, mas é um problema quando o volume absoluto importa (10 mm versus 100 mm de chuva muda completamente o manejo hídrico do pomar).",
        },
        {
          k: "aviso",
          tone: "erro-comum",
          title: "Vetor nulo causa ZeroDivisionError no cosseno",
          text: "Se `u` ou `v` for `[0.0, 0.0, ...]`, sua norma L2 é `0.0` e o ângulo não existe. Sempre verifique se ambas as normas são maiores que zero antes de dividir, levantando `ValueError` ou tratando o caso explicitamente. Além disso, por arredondamento IEEE 754, o quociente pode resultar em `1.0000000000000002`; vale limitar o retorno ao intervalo `[-1.0, 1.0]`.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "codigo",
            runtime: "python",
            id: "dt-vet-py-cosseno-seguro",
            title: "Implemente semelhança de cosseno blindada",
            level: "pratica",
            prompt:
              "Complete `semelhanca_cosseno(u, v)` em Python puro (`math`):\n- Se `u` ou `v` estiver vazio, ou `len(u) != len(v)`, levante `ValueError`.\n- Calcule `norma_u` e `norma_v` (norma L2). Se alguma for `0.0`, levante `ValueError`.\n- Calcule `cos = dot(u, v) / (norma_u * norma_v)` usando `math.fsum` e limite o resultado ao intervalo `[-1.0, 1.0]` com `max(-1.0, min(1.0, cos))`.",
            starter: `import math


def semelhanca_cosseno(u, v):
    dot = sum(a * b for a, b in zip(u, v))
    nu = math.sqrt(sum(a * a for a in u))
    nv = math.sqrt(sum(b * b for b in v))
    return dot / (nu * nv)


print(semelhanca_cosseno([1.0, 2.0], [10.0, 20.0]))
`,
            solution: `import math


def semelhanca_cosseno(u, v):
    if not u or len(u) != len(v):
        raise ValueError("vetores invalidos ou com dimensoes diferentes")
    nu = math.sqrt(math.fsum(a * a for a in u))
    nv = math.sqrt(math.fsum(b * b for b in v))
    if nu == 0.0 or nv == 0.0:
        raise ValueError("vetor nulo nao tem direcao definida")
    dot = math.fsum(a * b for a, b in zip(u, v))
    cos = dot / (nu * nv)
    return max(-1.0, min(1.0, cos))


print(semelhanca_cosseno([1.0, 2.0], [10.0, 20.0]))
`,
            tests: [
              {
                name: "devolve 1.0 para vetores proporcionais, 0.0 para ortogonais e -1.0 para opostos",
                hint: "Use `max(-1.0, min(1.0, cos))` para evitar `1.0000000000000002`.",
                expr: "[round(semelhanca_cosseno([1.0, 2.0], [10.0, 20.0]), 6), round(semelhanca_cosseno([1.0, 0.0], [0.0, 5.0]), 6), round(semelhanca_cosseno([3.0, -4.0], [-6.0, 8.0]), 6)]",
                expect: "[1.0, 0.0, -1.0]",
              },
              {
                name: "garante retorno sempre dentro de [-1.0, 1.0] mesmo sob arredondamento",
                expr: "-1.0 <= semelhanca_cosseno([0.1, 0.2, 0.3], [0.1, 0.2, 0.3]) <= 1.0",
                expect: "True",
              },
              {
                name: "levanta ValueError para vetor nulo, vazio ou dimensões diferentes",
                hint: "Valide `nu == 0.0 or nv == 0.0` antes de dividir para não gerar `ZeroDivisionError`.",
                expr: "[(lambda a, b: (exec('try:\\n semelhanca_cosseno(' + repr(a) + ', ' + repr(b) + ')\\n out = \"ok\"\\nexcept ValueError:\\n out = \"ValueError\"', globals()), out)[-1])(a, b) for a, b in [([0.0, 0.0], [1.0, 2.0]), ([1.0, 2.0], [0.0, 0.0]), ([], []), ([1.0], [1.0, 2.0])]]",
                expect: "['ValueError', 'ValueError', 'ValueError', 'ValueError']",
              },
            ],
            hints: [
              "Cheque `if not u or len(u) != len(v)` e depois `if nu == 0.0 or nv == 0.0` levantando `ValueError`.",
              "Aplique `max(-1.0, min(1.0, cos))` ao valor final.",
            ],
            explain:
              "Validar vetor nulo antes da divisão transforma um `ZeroDivisionError` inesperado em um `ValueError` explícito e auditável no pipeline.",
          },
        },
      ],
    },
    {
      id: "armadilha-das-escalas",
      title: "Domínio por escala: por que padronizar antes de medir distância",
      covers: ["dt-vetores-e-distancias--armadilha-das-escalas"],
      blocks: [
        {
          k: "texto",
          text: "Distâncias euclidiana e Manhattan não sabem o que significa 'metro' ou 'umidade relativa': elas enxergam apenas números puros. Se a primeira coluna de um talhão da Rede Serra Clara mede altitude em metros (variando de `900` a `1300`) e a segunda mede umidade como fração (`0.20` a `0.90`), uma diferença de 100 metros de altitude contribui com `100^2 = 10000` na distância euclidiana ao quadrado, enquanto uma diferença brutal de umidade (`0.90 - 0.20 = 0.70`) contribui com apenas `0.49`.",
        },
        {
          k: "codigo",
          lang: "python",
          title: "Como a escala da altitude domina a distância sem padronização",
          code: `import math

def dist(a, b):
    return math.sqrt(math.fsum((x - y) ** 2 for x, y in zip(a, b)))

# [altitude_m, umidade_relativa]
alvo = [1000.0, 0.80]
est_a = [1005.0, 0.20]  # altitude quase igual, umidade muito diferente
est_b = [1020.0, 0.80]  # altitude 20m maior, umidade identica

print("sem escala A:", round(dist(alvo, est_a), 2))
print("sem escala B:", round(dist(alvo, est_b), 2))`,
          notes: [
            {
              from: 11,
              text: "Sem padronizar, `est_a` parece 4 vezes mais próxima (`5.04` contra `20.00`) mesmo tendo clima seco totalmente diferente.",
            },
          ],
          output: `sem escala A: 5.04
sem escala B: 20.0`,
        },
        {
          k: "texto",
          text: "Trocar a unidade da altitude de metros para quilômetros (`1.000`, `1.005`, `1.020`) inverteria completamente o vizinho mais próximo sem que nada na natureza tivesse mudado. Por isso, antes de aplicar k-NN, K-Means ou qualquer busca por distância euclidiana, é indispensável colocar os atributos em escala comparável (como padronização z-score, subtraindo a média e dividindo pelo desvio padrão, ou normalização min-max para `[0, 1]`, sempre estimando média, desvio, mínimo e máximo apenas no conjunto de treino). Assim, uma variação típica de umidade passa a ter o mesmo peso geométrico de uma variação típica de altitude.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-vet-quiz-escala",
            title: "O que acontece ao multiplicar uma coluna por 1.000",
            level: "pratica",
            prompt:
              "Uma tabela de talhões tem duas colunas já equilibradas: temperatura e umidade. Se você converter a temperatura para milésimos de grau (multiplicando a coluna por 1.000), o que acontece com a distância euclidiana entre os talhões?",
            options: [
              {
                text: "A coluna multiplicada passa a dominar a distância e pode trocar quem é o vizinho mais próximo.",
                correct: true,
                feedback:
                  "Exato. Multiplicar uma coordenada por 1.000 multiplica seu peso na soma dos quadrados por 1.000.000, apagando a outra coluna.",
              },
              {
                text: "A distância euclidiana permanece inalterada porque a fórmula divide cada eixo pela própria variância.",
                correct: false,
                feedback:
                  "A distância euclidiana padrão não divide pela variância; ela soma `(a_i - b_i)^2` diretamente na unidade original.",
              },
              {
                text: "Os dois vetores se tornam ortogonais porque o produto interno passa a ser zero após mudar a unidade.",
                correct: false,
                feedback:
                  "Mudar a escala de um eixo altera o ângulo, mas não força o produto interno para zero.",
              },
              {
                text: "Apenas a distância Manhattan muda; a distância euclidiana é imune a trocas de unidade de medida.",
                correct: false,
                feedback:
                  "Tanto a distância Manhattan quanto a euclidiana dependem diretamente da escala das coordenadas.",
              },
            ],
            hints: ["Lembre que `(1000 * d)^2 = 1.000.000 * d^2`."],
            explain:
              "Algoritmos baseados em distância dependem diretamente das unidades escolhidas. Padronizar os atributos impede que unidades grandes apaguem sinais importantes.",
          },
        },
      ],
    },
    {
      id: "alta-dimensao",
      title: "Intuição da maldição da dimensionalidade",
      covers: ["dt-vetores-e-distancias--efeito-de-alta-dimensao"],
      blocks: [
        {
          k: "texto",
          text: "Mesmo depois de padronizar todas as colunas, outro fenômeno geométrico enfraquece medidas de distância quando o número de atributos `d` cresce muito: a maldição da dimensionalidade. Em 2 ou 3 dimensões, pontos parecidos ficam claramente mais perto do que pontos distantes. Mas, ao adicionar dezenas de colunas ruidosas ou irrelevantes, cada nova dimensão soma mais parcelas positivas em `(a_i - b_i)^2`.",
        },
        {
          k: "texto",
          text: "Com o aumento de dimensões irrelevantes, o volume do espaço cresce exponencialmente, os dados ficam cada vez mais esparsos e a distância até o vizinho mais próximo fica quase igual à distância até o vizinho mais distante. Quando todos os pontos parecem igualmente longe uns dos outros, a noção de 'estação mais parecida' perde poder discriminativo. Na prática, isso mostra por que selecionar atributos relevantes, remover ruído e evitar adicionar dezenas de colunas sem justificativa física importa tanto quanto escolher entre distância euclidiana, Manhattan ou cosseno.",
        },
        {
          k: "pense",
          question:
            "Se duas estações da Rede Serra Clara têm distância euclidiana igual a `0.0`, qual é a semelhança de cosseno entre elas? Essa resposta vale para qualquer vetor?",
          answer:
            "Se as duas estações são idênticas e não nulas, a semelhança de cosseno é `1.0`. A única exceção é quando ambos os vetores são o vetor nulo (`[0.0, 0.0, ...]`), caso em que a distância euclidiana é `0.0`, mas a semelhança de cosseno é indefinida por divisão por zero.",
        },
        {
          k: "exercicio",
          exercise: {
            kind: "associar",
            id: "dt-vet-associar-medidas",
            title: "Conecte cada cenário à ferramenta geométrica certa",
            level: "aquecimento",
            prompt:
              "Associe cada necessidade prática da Rede Serra Clara ao conceito vetorial mais adequado.",
            pairs: [
              {
                left: "Comparar perfis proporcionais de chuva ignorando se um ano foi mais chuvoso no total",
                right: "Semelhança de cosseno",
              },
              {
                left: "Evitar que a altitude em metros esmague a umidade medida entre 0 e 1",
                right: "Padronização de escala",
              },
              {
                left: "Medir a diferença somando desvios absolutos sem amplificar um pico isolado ao quadrado",
                right: "Distância Manhattan",
              },
              {
                left: "Separar um vetor na parcela alinhada a uma direção e no resíduo perpendicular",
                right: "Projeção ortogonal",
              },
            ],
            hints: [
              "O cosseno compara ângulos e ignora magnitude; Manhattan usa norma L1.",
              "Decompor um vetor em sombra mais resíduo perpendicular é projeção.",
            ],
            explain:
              "Escolher a medida certa depende de saber se magnitude importa, se desvios extremos devem pesar ao quadrado e se as escalas estão harmonizadas.",
          },
        },
        {
          k: "exercicio",
          exercise: {
            kind: "quiz",
            id: "dt-vet-quiz-dimensao",
            title: "Efeito de colunas de ruído em alta dimensão",
            level: "pratica",
            prompt:
              "Você tem 30 estações climáticas descritas por 3 variáveis úteis e adiciona 60 colunas de ruído aleatório padronizado. O que tende a acontecer com um algoritmo de vizinho mais próximo (k-NN)?",
            options: [
              {
                text: "As distâncias entre todos os pares ficam parecidas, diluindo o sinal das 3 variáveis úteis.",
                correct: true,
                feedback:
                  "Exato. As 60 coordenadas de ruído dominam a soma das distâncias e tornam vizinhos próximos e distantes quase indistinguíveis.",
              },
              {
                text: "A distância euclidiana ignora automaticamente colunas aleatórias porque o ruído tem média zero.",
                correct: false,
                feedback:
                  "Como cada diferença é elevada ao quadrado `(a_i - b_i)^2 >= 0`, o ruído nunca se cancela; ele só soma erro positivo à distância.",
              },
              {
                text: "O algoritmo fica mais preciso porque mais colunas sempre aumentam a separação entre classes.",
                correct: false,
                feedback:
                  "Colunas sem sinal apenas aumentam a esparsidade e degradam métodos baseados em distância.",
              },
              {
                text: "O produto interno entre duas estações deixa de poder ser calculado acima de 50 dimensões.",
                correct: false,
                feedback:
                  "O produto interno funciona em qualquer dimensão finita; o problema é estatístico e geométrico, não de cálculo.",
              },
            ],
            hints: ["Cada coluna de ruído soma um termo positivo `(a_i - b_i)^2` na distância."],
            explain:
              "Em alta dimensão, o ruído acumulado em muitas colunas irrelevantes afoga o sinal das poucas variáveis úteis, degradando métodos de distância.",
          },
        },
      ],
    },
  ],
  challenge: {
    kind: "codigo",
    runtime: "python",
    id: "dt-vet-py-estacao-mais-parecida",
    title: "Encontre a estação climática mais parecida com um talhão novo",
    level: "desafio",
    prompt:
      "Implemente `estacao_mais_parecida(alvo, estacoes, metrica='euclidiana')` em Python puro (`math`) para a Rede Serra Clara:\n- `alvo` é uma lista de `float` e `estacoes` é um dicionário `{nome: vetor}`.\n- Levante `ValueError` se:\n  - `alvo` ou `estacoes` estiver vazio;\n  - `metrica` não for `'euclidiana'` nem `'cosseno'`;\n  - qualquer estação tiver vetor com tamanho diferente de `len(alvo)`;\n  - `metrica == 'cosseno'` e `alvo` ou alguma estação tiver norma L2 igual a zero.\n- Para `'euclidiana'`, vence a menor distância; para `'cosseno'`, vence a maior semelhança.\n- Em caso de empate (segundo `math.isclose(atual, melhor, abs_tol=1e-9)`), escolha o menor nome de estação em ordem alfabética.\n- Devolva `{'estacao': melhor_nome, 'valor': melhor_valor}`.",
    starter: `import math


def estacao_mais_parecida(alvo, estacoes, metrica="euclidiana"):
    melhor_nome = next(iter(estacoes))
    return {"estacao": melhor_nome, "valor": 0.0}


print(
    estacao_mais_parecida(
        [1.0, 2.0],
        {"SC-01": [10.0, 20.0], "SC-02": [2.0, 2.0]},
        metrica="euclidiana",
    )
)
`,
    solution: `import math


def estacao_mais_parecida(alvo, estacoes, metrica="euclidiana"):
    if not alvo or not estacoes:
        raise ValueError("alvo e estacoes nao podem estar vazios")
    if metrica not in ("euclidiana", "cosseno"):
        raise ValueError("metrica deve ser 'euclidiana' ou 'cosseno'")

    norma_alvo = math.sqrt(math.fsum(x * x for x in alvo))
    if metrica == "cosseno" and norma_alvo == 0.0:
        raise ValueError("vetor alvo nulo nao suporta cosseno")

    melhor_nome = None
    melhor_valor = None

    for nome in sorted(estacoes.keys()):
        vec = estacoes[nome]
        if len(vec) != len(alvo):
            raise ValueError(f"dimensao incompativel na estacao {nome}")

        if metrica == "euclidiana":
            valor = math.sqrt(math.fsum((a - b) ** 2 for a, b in zip(alvo, vec)))
            eh_melhor = melhor_valor is None or (
                not math.isclose(valor, melhor_valor, abs_tol=1e-9) and valor < melhor_valor
            )
        else:
            norma_vec = math.sqrt(math.fsum(x * x for x in vec))
            if norma_vec == 0.0:
                raise ValueError(f"estacao {nome} possui vetor nulo")
            dot = math.fsum(a * b for a, b in zip(alvo, vec))
            valor = max(-1.0, min(1.0, dot / (norma_alvo * norma_vec)))
            eh_melhor = melhor_valor is None or (
                not math.isclose(valor, melhor_valor, abs_tol=1e-9) and valor > melhor_valor
            )

        if eh_melhor:
            melhor_nome = nome
            melhor_valor = valor

    return {"estacao": melhor_nome, "valor": melhor_valor}


print(
    estacao_mais_parecida(
        [1.0, 2.0],
        {"SC-01": [10.0, 20.0], "SC-02": [2.0, 2.0]},
        metrica="euclidiana",
    )
)
`,
    tests: [
      {
        name: "mostra que euclidiana e cosseno podem escolher vizinhos diferentes",
        hint: "Na euclidiana vence a menor distância (`SC-02`); no cosseno vence a maior semelhança (`SC-01`).",
        expr: "(lambda a, b: (a['estacao'], round(a['valor'], 4), b['estacao'], round(b['valor'], 4)))(estacao_mais_parecida([1.0, 2.0], {'SC-01': [10.0, 20.0], 'SC-02': [2.0, 2.0]}, 'euclidiana'), estacao_mais_parecida([1.0, 2.0], {'SC-01': [10.0, 20.0], 'SC-02': [2.0, 2.0]}, 'cosseno'))",
        expect: "('SC-02', 1.0, 'SC-01', 1.0)",
      },
      {
        name: "desempata por ordem alfabética do nome da estação",
        hint: "Percorra as chaves em `sorted(estacoes.keys())` e só troque se não for empate segundo `math.isclose`.",
        expr: "estacao_mais_parecida([0.0, 0.0], {'SC-09': [3.0, 4.0], 'SC-02': [-3.0, 4.0]}, 'euclidiana')['estacao']",
        expect: "'SC-02'",
      },
      {
        name: "levanta ValueError para entradas vazias, métrica inválida, dimensão errada ou vetor nulo no cosseno",
        hint: "Valide dimensões de todas as estações e norma zero quando `metrica == 'cosseno'`.",
        expr: "[(lambda a, e, m: (exec('try:\\n estacao_mais_parecida(' + repr(a) + ', ' + repr(e) + ', ' + repr(m) + ')\\n out = \"ok\"\\nexcept ValueError:\\n out = \"ValueError\"', globals()), out)[-1])(a, e, m) for a, e, m in [([], {'SC-01': [1.0]}, 'euclidiana'), ([1.0], {}, 'euclidiana'), ([1.0], {'SC-01': [1.0]}, 'manhattan'), ([1.0, 2.0], {'SC-01': [1.0]}, 'euclidiana'), ([0.0, 0.0], {'SC-01': [1.0, 2.0]}, 'cosseno'), ([1.0, 2.0], {'SC-01': [0.0, 0.0]}, 'cosseno')]]",
        expect:
          "['ValueError', 'ValueError', 'ValueError', 'ValueError', 'ValueError', 'ValueError']",
      },
    ],
    hints: [
      "Ordene `estacoes.keys()` antes do laço para garantir desempate determinístico por ordem alfabética.",
      "Valide `len(vec) != len(alvo)` em todas as estações e `norma == 0.0` no modo `'cosseno'`.",
    ],
    explain:
      "O mesmo par de estações troca de posição no ranking dependendo da geometria escolhida: `[2.0, 2.0]` está a distância `1.0` de `[1.0, 2.0]`, mas `[10.0, 20.0]` aponta exatamente na mesma direção (cosseno `1.0`).",
  },
  recap: [
    "Cada observação numérica é um vetor em `R^d`; sempre valide dimensões idênticas antes de operar.",
    "Norma L1 soma módulos e norma L2 tira a raiz da soma dos quadrados, penalizando mais desvios grandes isolados.",
    "Produto interno mede alinhamento (`||u|| * ||v|| * cos(theta)`), identifica ortogonalidade (`0`) e define projeções.",
    "Semelhança de cosseno ignora magnitude e exige validar vetor nulo para evitar `ZeroDivisionError`.",
    "Padronize escalas antes de usar distâncias L1/L2 e remova atributos ruidosos para conter a maldição da dimensionalidade.",
  ],
};
