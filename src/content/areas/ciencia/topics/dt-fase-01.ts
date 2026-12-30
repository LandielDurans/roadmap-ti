import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_01: Topic[] = [
  defineTopic("dt-probabilidade-e-condicionamento", {
    summary:
      "Calcular e atualizar incerteza com rigor: espaço amostral, axiomas, independência, probabilidade condicional, lei da probabilidade total e teorema de Bayes aplicados a alertas, sensores e triagem.",
    why: "A intuição humana falha com facilidade diante de taxas-base baixas: um sensor de geada com alta taxa de acerto ainda pode gerar mais falsos alarmes do que alertas reais se a geada for rara. Dominar probabilidade condicional e Bayes evita decisões baseadas em proporções enganosas.",
    subtopics: [
      {
        id: "dt-probabilidade-e-condicionamento--espaco-amostral-e-axiomas",
        text: "Espaço amostral, eventos e axiomas de Kolmogorov: probabilidades variam de 0 a 1, a soma dos resultados mutuamente exclusivos fecha em 1 e o complemento `P(não A) = 1 - P(A)` simplifica contagens de risco",
      },
      {
        id: "dt-probabilidade-e-condicionamento--uniao-e-intersecao",
        text: "Regra da soma `P(A ou B) = P(A) + P(B) - P(A e B)` e eventos mutuamente exclusivos: somar probabilidades sem descontar a sobreposição infla estimativas de ocorrência conjunta",
      },
      {
        id: "dt-probabilidade-e-condicionamento--probabilidade-condicional",
        text: "Probabilidade condicional `P(A | B) = P(A e B) / P(B)`: restringir o universo ao que já foi observado; confundir `P(alerta | geada)` com `P(geada | alerta)` é a falácia da transposição da condicional",
      },
      {
        id: "dt-probabilidade-e-condicionamento--independencia-versus-exclusao",
        text: "Independência estatística `P(A e B) = P(A) * P(B)` versus eventos mutuamente exclusivos: dois eventos que nunca ocorrem juntos são fortemente dependentes, não independentes; assumir independência onde sensores compartilham clima subestima falhas simultâneas",
      },
      {
        id: "dt-probabilidade-e-condicionamento--lei-da-probabilidade-total",
        text: "Lei da probabilidade total: decompor `P(B)` somando `P(B | H_i) * P(H_i)` sobre cenários disjuntos que cobrem todo o espaço, passo indispensável para construir o denominador do teorema de Bayes",
      },
      {
        id: "dt-probabilidade-e-condicionamento--teorema-de-bayes",
        text: "Teorema de Bayes na prática: combinar taxa-base prévia `P(H)` com verossimilhança `P(evidência | H)` para obter a probabilidade atualizada `P(H | evidência)` em diagnósticos e alertas raros",
      },
      {
        id: "dt-probabilidade-e-condicionamento--falacia-da-taxa-base",
        text: "Negligência da taxa-base em eventos raros: quando a geada ocorre em 2 por cento das noites, um detector com 95 por cento de sensibilidade e 5 por cento de falso alarme entrega menos de 30 por cento de chance real de geada após um alerta positivo",
      },
      {
        id: "dt-probabilidade-e-condicionamento--simulacao-monte-carlo-python",
        text: "Conferir contas analíticas por simulação em Python puro (`random.Random`): sortear dezenas de milhares de noites sintéticas para verificar probabilidades condicionais e detectar erros de álgebra",
      },
    ],
    tools: [
      "Python 3 puro (`random`, `collections.Counter`) para simulações de frequência relativa",
      "Tabelas de contingência 2x2 e árvores de probabilidade em papel ou Markdown",
      "Seeing Theory (Brown University) para visualizar eventos condicionais",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Brown University: Seeing Theory — Probabilidade Básica e Composta",
        url: "https://seeing-theory.brown.edu/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OCW 18.05: Introduction to Probability and Statistics",
        url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Khan Academy: Statistics and Probability",
        url: "https://www.khanacademy.org/math/statistics-probability",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (Capítulo 6: Probabilidade e Distribuições)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Monte primeiro a tabela de frequências naturais (por exemplo, para 10.000 noites) e faça o cálculo de Bayes à mão. Use a IA para conferir o raciocínio e propor cenários com duas evidências sequenciais, validando o resultado com um script de simulação em Python.",
      prompt:
        "Crie 5 exercícios práticos de probabilidade condicional e teorema de Bayes no contexto de sensores agroclimáticos da Rede Serra Clara (sem dados pessoais).\n\nNível: [iniciante ou intermediário].\n\nRegras:\n1. Apresente apenas os enunciados primeiro e espere minhas respostas numéricas.\n2. Inclua pelo menos um caso de taxa-base baixa, um caso com dois sensores independentes disparando juntos e um caso onde os eventos não são independentes.\n3. Ao corrigir, mostre tanto a fórmula de Bayes quanto a tabela de frequências para 10.000 casos.\n4. Se eu inverter `P(A | B)` com `P(B | A)`, destaque exatamente qual passo da leitura causou a troca.",
    },
    challenge:
      "Na Rede Serra Clara, a taxa-base de geada em maio é 4 por cento das noites. Um sensor óptico dispara em 92 por cento das noites com geada e em 6 por cento das noites sem geada. Calcule analiticamente `P(geada | alerta)` e `P(geada | dois alertas independentes)`. Depois escreva um script em Python puro simulando 100.000 noites com `random.Random(7)` e comprove que as frequências simuladas convergem para o cálculo exato.",
    mastery: [
      "Distingue `P(A | B)` de `P(B | A)` e evita a falácia da taxa-base em cenários de eventos raros.",
      "Diferencia independência estatística de exclusão mútua com contraexemplos numéricos.",
      "Aplica a lei da probabilidade total e o teorema de Bayes tanto por fórmula quanto por tabela de frequências.",
      "Valida cálculos analíticos de probabilidade usando simulações reproduzíveis em Python puro.",
    ],
    selfCheck: [
      {
        question:
          "Dois sensores de temperatura em talhões vizinhos raramente falham sozinhos (1 por cento ao mês cada). Posso multiplicar `0.01 * 0.01 = 0.0001` para estimar a chance de ambos falharem juntos?",
        answer:
          "Só se as falhas forem independentes. Em campo, ambos podem compartilhar a mesma fonte de energia, torre de rádio ou tempestade elétrica, criando causa comum. Ignorar essa dependência subestima drasticamente o risco de perda simultânea de leitura.",
      },
      {
        question:
          "Um teste rápido detecta fungo em folhas com 90 por cento de sensibilidade e 90 por cento de especificidade. Se apenas 1 por cento dos talhões tem o fungo, por que um resultado positivo não significa 90 por cento de certeza?",
        answer:
          "Em 1.000 talhões, 10 têm fungo (9 dão positivo) e 990 são saudáveis (99 dão falso positivo, pois 10 por cento erram). Entre os 108 resultados positivos, apenas 9 são reais — cerca de 8,3 por cento. A taxa-base baixa faz os falsos positivos superarem em muito os verdadeiros positivos.",
      },
    ],
  }),

  defineTopic("dt-variaveis-aleatorias-e-esperanca", {
    summary:
      "Modelar quantidades incertas como variáveis aleatórias discretas e contínuas, calcular valor esperado, variância, covariância e correlação, e verificar numericamente a lei dos grandes números em Python puro.",
    why: "Métricas de perda, risco financeiro de uma decisão e comportamento de estimadores dependem de valor esperado e variância. Sem entender dispersão e covariância, é fácil confundir média favorável com decisão segura ou assumir que correlação linear captura toda relação entre variáveis.",
    subtopics: [
      {
        id: "dt-variaveis-aleatorias-e-esperanca--discretas-e-continuas",
        text: "Variáveis aleatórias discretas (função massa de probabilidade, PMF) versus contínuas (função densidade de probabilidade, PDF): em variáveis contínuas a probabilidade de um ponto exato é zero, e a probabilidade vive na área sob um intervalo",
      },
      {
        id: "dt-variaveis-aleatorias-e-esperanca--valor-esperado-e-linearidade",
        text: "Valor esperado `E[X]` como média ponderada pelas probabilidades e linearidade `E[aX + bY] = aE[X] + bE[Y]`, que vale mesmo quando `X` e `Y` são dependentes; essencial para calcular custo esperado de alertas",
      },
      {
        id: "dt-variaveis-aleatorias-e-esperanca--variancia-e-desvio-padrao",
        text: "Variância `Var(X) = E[(X - E[X])^2]` e desvio padrão na unidade original dos dados: por que `Var(aX + b) = a^2 * Var(X)` e por que o desvio padrão da soma de variáveis independentes cresce com a raiz quadrada de `n`, não linearmente",
      },
      {
        id: "dt-variaveis-aleatorias-e-esperanca--covariancia-e-correlacao",
        text: "Covariância `Cov(X, Y)` e correlação de Pearson `r` (adimensional entre -1 e 1): medir associação linear; `Var(X + Y) = Var(X) + Var(Y) + 2*Cov(X, Y)` mostra como variáveis correlacionadas amplificam ou amortecem risco",
      },
      {
        id: "dt-variaveis-aleatorias-e-esperanca--armadilhas-da-correlacao",
        text: "O que a correlação de Pearson não enxerga: relações não lineares fortes (como parábola entre umidade e produtividade) podem resultar em `r = 0`, e um único ponto extremo pode fabricar correlação alta onde não existe tendência",
      },
      {
        id: "dt-variaveis-aleatorias-e-esperanca--esperanca-condicional",
        text: "Esperança condicional `E[Y | X]`: prever o valor médio do alvo dado o vetor de entradas é exatamente o que um modelo de regressão sob erro quadrático tenta aproximar",
      },
      {
        id: "dt-variaveis-aleatorias-e-esperanca--lei-dos-grandes-numeros",
        text: "Lei dos grandes números (LLN): conforme o tamanho da amostra independente cresce, a média amostral converge para `E[X]`; o que quebra a convergência são amostras correlacionadas ou distribuições de cauda pesada sem média finita",
      },
      {
        id: "dt-variaveis-aleatorias-e-esperanca--media-versus-mediana-em-caudas",
        text: "Sensibilidade a assimetria: em perdas climáticas com poucos eventos severos, `E[X]` pode ficar muito acima da mediana; decidir olhando apenas um dos dois esconde o risco de cauda",
      },
    ],
    tools: [
      "Python 3 puro (`random`, `math`, `statistics`) para calcular momentos e simular convergência",
      "Seeing Theory (seção de Distribuições e Esperança) para visualização interativa",
    ],
    resources: [
      {
        kind: "ferramenta",
        title: "Brown University: Seeing Theory — Distribuições e Variáveis Aleatórias",
        url: "https://seeing-theory.brown.edu/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (Seção 6.4: Média e Covariância)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OCW 18.05: Esperança, Variância e Lei dos Grandes Números",
        url: "https://ocw.mit.edu/courses/18-05-introduction-to-probability-and-statistics-spring-2022/",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "UC Berkeley Data 8: Computational and Inferential Thinking",
        url: "https://inferentialthinking.com/chapters/intro.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Implemente covariância, correlação e simulação da lei dos grandes números em Python puro antes de recorrer à IA. Peça a ela exemplos sintéticos onde a correlação de Pearson engana e verifique calculando os números no seu código.",
      prompt:
        "Gere 3 conjuntos sintéticos pequenos (12 pares `(x, y)` cada, sem dados pessoais) que ilustrem armadilhas de média, variância e correlação:\n\n1. Relação forte em formato de U com correlação de Pearson próxima de zero.\n2. Dois atributos sem relação real cujo `r` salta acima de 0.8 por causa de um único ponto extremo.\n3. Duas variáveis com mesma média e variância diferente que mudam a decisão de risco.\n\nDepois que eu calcular `mean`, `stdev`, `cov` e `corr` no meu script em Python puro, valide minhas fórmulas e aponte qualquer problema de estabilidade numérica.",
    },
    challenge:
      "Escreva em Python puro funções para valor esperado discreto, variância amostral, covariância amostral e correlação de Pearson. Em seguida, simule com `random.Random(11)` a convergência da média amostral de uma perda climática assimétrica (90 por cento de noites com perda 0, 9 por cento com perda 50 e 1 por cento com perda 2.000) para tamanhos de amostra de 10 até 50.000 e registre em tabela como o desvio em relação ao valor esperado teórico diminui.",
    mastery: [
      "Calcula valor esperado, variância, covariância e correlação de Pearson do zero em Python puro.",
      "Aplica a linearidade da esperança e identifica quando a variância da soma exige termo de covariância.",
      "Demonstra com contraexemplos por que correlação zero não implica independência.",
      "Relaciona a lei dos grandes números à estabilidade de médias estimadas em amostras crescentes.",
    ],
    selfCheck: [
      {
        question:
          "Se a correlação de Pearson entre temperatura do solo e brotação deu `0.02`, posso concluir que a temperatura não influencia a brotação?",
        answer:
          "Não. A correlação de Pearson mede apenas associação linear. Se a brotação for alta em temperaturas intermediárias e baixa tanto no frio extremo quanto no calor excessivo (curva em sino ou parábola), a inclinação média da reta ajustada fica perto de zero mesmo havendo relação física fortíssima.",
      },
      {
        question:
          "Por que `E[X + Y] = E[X] + E[Y]` sempre funciona, mas `Var(X + Y) = Var(X) + Var(Y)` pode falhar?",
        answer:
          "A esperança é um operador linear que não depende de como `X` e `Y` variam juntos. Já a variância da soma inclui o termo `2 * Cov(X, Y)`: quando `X` e `Y` tendem a subir e cair juntas (como falhas de duas estações sob a mesma frente fria), a variância total é maior do que a soma das variâncias individuais.",
      },
    ],
  }),

  defineTopic("dt-vetores-e-distancias", {
    summary:
      "Representar observações como vetores numéricos, calcular normas L1 e L2, produto interno, projeções, distância euclidiana e semelhança de cosseno em Python puro, entendendo como escala e dimensão afetam cada medida.",
    why: "Regressão linear, k-NN, agrupamento, regularização e busca por semelhança operam sobre geometria vetorial. Escrever produto interno e distâncias do zero elimina a caixa-preta e deixa claro por que escalas desiguais destroem algoritmos baseados em distância.",
    subtopics: [
      {
        id: "dt-vetores-e-distancias--vetores-como-observacoes",
        text: "Vetor de atributos (feature vector): cada linha da tabela de um talhão da Rede Serra Clara (altitude, temperatura, umidade, radiação) é um ponto em `R^d`; operações elemento a elemento exigem dimensões idênticas",
      },
      {
        id: "dt-vetores-e-distancias--normas-l1-e-l2",
        text: "Normas vetoriais: norma L1 (Manhattan, soma dos módulos) e norma L2 (Euclidiana, raiz da soma dos quadrados); entender sua geometria prepara diretamente a intuição de regularização Lasso (L1) e Ridge (L2)",
      },
      {
        id: "dt-vetores-e-distancias--produto-interno-e-angulo",
        text: "Produto interno (dot product) `u · v = sum(u_i * v_i)` e sua interpretação geométrica `||u|| * ||v|| * cos(theta)`: mede alinhamento entre vetores e é a operação central de modelos lineares e camadas neurais",
      },
      {
        id: "dt-vetores-e-distancias--ortogonalidade-e-projecao",
        text: "Vetores ortogonais (`u · v = 0`) e projeção de um vetor sobre outro: decompor um sinal na componente explicada por uma direção e no resíduo perpendicular — base geométrica dos mínimos quadrados",
      },
      {
        id: "dt-vetores-e-distancias--distancia-euclidiana-vs-manhattan",
        text: "Distância euclidiana `||u - v||_2` versus distância Manhattan `||u - v||_1`: a distância euclidiana penaliza muito mais desvios grandes em uma única coordenada do que pequenos desvios distribuídos",
      },
      {
        id: "dt-vetores-e-distancias--semelhanca-de-cosseno",
        text: "Semelhança de cosseno `(u · v) / (||u|| * ||v||)`: ignora a magnitude e compara apenas a direção dos vetores; ideal para frequências de termos ou perfis proporcionais, mas falha quando a magnitude absoluta importa ou um vetor é nulo",
      },
      {
        id: "dt-vetores-e-distancias--armadilha-das-escalas",
        text: "Domínio por escala: se altitude varia em milhares de metros e umidade varia de 0 a 1, a distância euclidiana passa a refletir quase só a altitude, tornando a umidade irrelevante sem padronização prévia",
      },
      {
        id: "dt-vetores-e-distancias--efeito-de-alta-dimensao",
        text: "Intuição da maldição da dimensionalidade: à medida que o número de atributos irrelevantes cresce, as distâncias entre o vizinho mais próximo e o mais distante ficam cada vez mais parecidas, enfraquecendo métodos baseados em distância",
      },
    ],
    tools: [
      "Python 3 puro (`math.sqrt`, `math.fsum`, `zip`) para escrever funções vetoriais sem NumPy",
      "Khan Academy e MIT 18.06 para visualização geométrica de projeções e ângulos",
    ],
    resources: [
      {
        kind: "livro-livre",
        title:
          "Mathematics for Machine Learning (Capítulo 3: Geometria Analítica, Normas e Produto Interno)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OCW 18.06: Linear Algebra (Gilbert Strang)",
        url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Khan Academy: Linear Algebra (Vetores e Produto Escalar)",
        url: "https://www.khanacademy.org/math/linear-algebra",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python Docs: módulo `math` (`sqrt`, `fsum`, `isclose`)",
        url: "https://docs.python.org/3/library/math.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Implemente sozinho produto interno, normas L1/L2, distância euclidiana e semelhança de cosseno em Python puro. Use a IA para testar sua compreensão geométrica pedindo casos em que distância euclidiana e cosseno discordam sobre qual par de talhões é mais parecido.",
      prompt:
        "Revise minhas implementações em Python puro de `dot`, `norma_l1`, `norma_l2`, `distancia_euclidiana` e `cosseno`.\n\nCódigo:\n```python\n[cole as funções sem dados pessoais]\n```\n\nTarefa:\n1. Verifique se cada função trata vetores de comprimentos diferentes e vetor nulo (evitando divisão por zero no cosseno).\n2. Monte um exemplo numérico com 3 talhões (3 atributos cada) onde o vizinho mais próximo pela distância euclidiana seja diferente do vizinho mais próximo pela semelhança de cosseno, explicando geometricamente por quê.\n3. Proponha um teste simples que mostre o efeito de multiplicar uma única coluna por 1.000.",
    },
    challenge:
      "Implemente em Python puro uma pequena biblioteca `vetores.py` com soma, produto por escalar, produto interno, normas L1 e L2, projeção ortogonal, distância euclidiana e semelhança de cosseno (rejeitando dimensões incompatíveis e vetor zero no cosseno). Aplique-a sobre 6 perfis climáticos sintéticos da Rede Serra Clara antes e depois de padronizar as colunas e mostre qual par muda de vizinho mais próximo.",
    mastery: [
      "Implementa produto interno, normas L1/L2, projeção e semelhança de cosseno em Python puro com validação de dimensões.",
      "Escolhe entre distância euclidiana, Manhattan e cosseno conforme a importância da magnitude no problema.",
      "Explica por que colunas em escalas muito distintas distorcem distâncias sem padronização.",
      "Relaciona ortogonalidade e projeção vetorial ao erro residual em modelos lineares.",
    ],
    selfCheck: [
      {
        question:
          "Dois vetores `[1, 2]` e `[10, 20]` têm semelhança de cosseno igual a 1, mas distância euclidiana grande. Quando isso é desejável e quando é um problema?",
        answer:
          "É desejável quando só importa a proporção relativa entre atributos (por exemplo, perfil de distribuição de chuvas ao longo das estações ou frequência de palavras em documentos de tamanhos diferentes). É um problema quando a magnitude absoluta importa, como comparar um talhão com 10 mm de chuva contra outro com 100 mm.",
      },
      {
        question:
          "O que acontece ao calcular a semelhança de cosseno quando um dos vetores é composto apenas por zeros?",
        answer:
          "A norma L2 do vetor nulo é zero, causando divisão por zero (`ZeroDivisionError`), pois o vetor nulo não possui direção definida. Em código de produção, é obrigatório validar a norma antes de dividir e definir explicitamente o tratamento para registros nulos.",
      },
    ],
  }),

  defineTopic("dt-matrizes-e-transformacoes", {
    summary:
      "Ler matrizes como tabelas de dados e transformações lineares: multiplicação matricial, transposta, inversa, posto, independência linear e sistemas lineares, conectando diretamente álgebra linear a modelos tabulares.",
    why: "Toda regressão linear, rede neural ou projeção de atributos é expressa como multiplicação de matrizes. Compreender dimensões, posto e dependência linear explica por que colunas redundantes fazem algoritmos falharem ou gerarem coeficientes instáveis.",
    subtopics: [
      {
        id: "dt-matrizes-e-transformacoes--matriz-de-design",
        text: "Matriz de dados `X` de forma `(n, p)`: `n` observações nas linhas e `p` atributos nas colunas; a convenção de forma permite escrever a previsão linear de todo o lote de uma vez como `y_hat = X @ w + b`",
      },
      {
        id: "dt-matrizes-e-transformacoes--multiplicacao-matricial",
        text: "Multiplicação de matrizes `A (m, k)` por `B (k, n)` resultando em `(m, n)`: cada entrada é um produto interno linha-por-coluna; multiplicação não é comutativa (`A @ B != B @ A`) e exige compatibilidade da dimensão interna `k`",
      },
      {
        id: "dt-matrizes-e-transformacoes--matrizes-como-transformacoes",
        text: "Interpretação geométrica: multiplicar um vetor por uma matriz gira, estica, projeta ou cisalha o espaço; compor transformações lineares corresponde a multiplicar suas matrizes na ordem inversa da aplicação",
      },
      {
        id: "dt-matrizes-e-transformacoes--transposta-e-simetria",
        text: "Transposta `A^T` e a propriedade `(A @ B)^T = B^T @ A^T`: matrizes simétricas como `X^T @ X` (matriz de Gram/covariância) surgem naturalmente em mínimos quadrados e PCA",
      },
      {
        id: "dt-matrizes-e-transformacoes--identidade-e-inversa",
        text: "Matriz identidade `I` e matriz inversa `A^-1`: só matrizes quadradas não singulares têm inversa; em computação numérica, resolver `A x = b` diretamente (decomposição LU/QR) é mais preciso e rápido do que calcular `A^-1` explicitamente",
      },
      {
        id: "dt-matrizes-e-transformacoes--independencia-linear-e-posto",
        text: "Independência linear e posto (rank): o posto conta quantas colunas trazem informação realmente nova; incluir temperatura em Celsius e em Fahrenheit na mesma matriz gera colunas linearmente dependentes e posto incompleto",
      },
      {
        id: "dt-matrizes-e-transformacoes--sistemas-lineares-e-singularidade",
        text: "Sistemas lineares `A x = b`: solução única, infinitas soluções (sistema subdeterminado ou colunas colineares) ou nenhuma solução exata (sistema sobredeterminado com ruído, resolvido por mínimos quadrados)",
      },
      {
        id: "dt-matrizes-e-transformacoes--numero-de-condicao",
        text: "Condicionamento numérico: quando duas colunas são quase colineares, a matriz ainda é invertível no papel, mas pequenas perturbações nas medições dos sensores provocam oscilações enormes nos coeficientes estimados",
      },
      {
        id: "dt-matrizes-e-transformacoes--implementacao-em-python-puro",
        text: "Implementar transposta e multiplicação matricial com listas aninhadas em Python puro: checar retangularidade e compatibilidade de dimensões antes de passar para rotinas otimizadas em NumPy na fase seguinte",
      },
    ],
    tools: [
      "Python 3 puro para implementar transposta e multiplicação matricial didática",
      "MIT OCW 18.06 e MML Book para intuição geométrica de espaço coluna e posto",
      "`numpy.linalg` como referência de verificação de resultados numéricos",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (Capítulo 2: Álgebra Linear)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OCW 18.06: Linear Algebra (Aulas e listas de exercícios)",
        url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Khan Academy: Linear Algebra — Transformações Matriciais",
        url: "https://www.khanacademy.org/math/linear-algebra",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NumPy Docs: Linear Algebra (`numpy.linalg`)",
        url: "https://numpy.org/doc/stable/reference/routines.linalg.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Faça a conferência de dimensões `(m, k) @ (k, n)` no papel antes de codificar. Use a IA para diagnosticar por que uma matriz de atributos perde posto em exemplos tabulares (como codificação one-hot sem remover categoria de referência).",
      prompt:
        "Explique com exemplos numéricos pequenos (matrizes 3x3 ou 4x3) como problemas reais de ciência de dados aparecem na álgebra linear.\n\nCenário: [ex.: tabela de talhões da Rede Serra Clara com colunas `temp_c`, `temp_f`, `intercepto` e três indicadores de estação do ano].\n\nTarefa:\n1. Mostre qual combinação linear exata torna a matriz `X` de posto incompleto.\n2. Mostre o que acontece ao tentar inverter `X^T @ X` nesse caso.\n3. Explique a diferença entre colinearidade exata e quase-colinearidade usando uma perturbação de 0.01 em uma entrada.\n4. Proponha 3 perguntas de checagem de dimensões de multiplicação matricial para eu responder antes de revelar o gabarito.",
    },
    challenge:
      "Escreva em Python puro (sem NumPy) as funções `forma(A)`, `transposta(A)` e `multiplicar(A, B)` validando linhas irregulares e dimensões incompatíveis. Em seguida, construa a matriz `X` de 5 noites da Rede Serra Clara com 3 atributos, calcule `X^T @ X` com suas funções e demonstre numericamente como adicionar uma coluna igual à soma das duas primeiras torna o determinante 2x2/3x3 igual a zero.",
    mastery: [
      "Prevê a forma resultante de qualquer cadeia de multiplicações e transpostas matriciais.",
      "Implementa transposta e multiplicação matricial em Python puro validando dimensões.",
      "Identifica colunas linearmente dependentes em tabelas de atributos e explica seu efeito em `X^T @ X`.",
      "Explica por que resolver sistemas lineares diretamente supera inverter matrizes explicitamente.",
    ],
    selfCheck: [
      {
        question:
          "Você tem 1.000 observações e 8 atributos na matriz `X` `(1000, 8)`. Qual é a forma de `X^T @ X` e por que ela é sempre quadrada e simétrica?",
        answer:
          "`X^T` tem forma `(8, 1000)`, logo `X^T @ X` tem forma `(8, 8)`. Ela é simétrica porque a entrada `(i, j)` é o produto interno da coluna `i` com a coluna `j`, que é idêntico ao produto interno da coluna `j` com a coluna `i` (entrada `(j, i)`).",
      },
      {
        question:
          "Por que incluir todas as categorias de uma variável em one-hot encoding junto com uma coluna de intercepto (todos os valores iguais a 1) causa problema em sistemas lineares sem regularização?",
        answer:
          "Porque a soma de todas as colunas binárias de categoria em cada linha é sempre igual a 1, reproduzindo exatamente a coluna de intercepto. Isso cria dependência linear perfeita (armadilha da variável dummy), reduz o posto da matriz e impede solução única sem remover uma categoria ou aplicar regularização.",
      },
    ],
  }),

  defineTopic("dt-sql-para-tabelas-de-treino", {
    summary:
      "Construir tabelas prontas para modelagem diretamente em SQL respeitando três regras rígidas: exatamente uma linha por unidade de previsão, agregações restritas a janelas passadas (`ROWS BETWEEN`) e corte estrito no instante do evento.",
    why: "Grande parte do vazamento de dados nasce na consulta SQL que gera o conjunto de treino: uma junção que multiplica linhas, uma janela que espia o dia seguinte ou uma coluna atualizada depois do fato. Dominar SQL orientado a modelagem garante tabelas limpas e auditáveis antes do Python entrar em cena.",
    subtopics: [
      {
        id: "dt-sql-para-tabelas-de-treino--espinha-dorsal-da-unidade",
        text: "Tabela espinha dorsal (spine): definir primeiro a CTE (`WITH`) que fixa exatamente 1 linha por `(entidade_id, data_corte)` — como cada `(talhao_id, noite_ref)` na Rede Serra Clara — e só anexar atributos via `LEFT JOIN` a partir dela",
      },
      {
        id: "dt-sql-para-tabelas-de-treino--juncao-sem-multiplicar-linhas",
        text: "Blindagem contra explosão de linhas em `JOIN`: antes de juntar tabelas de eventos ou sensores, pré-agregar no grão da espinha dorsal e conferir `COUNT(*)` antes e depois de cada junção",
      },
      {
        id: "dt-sql-para-tabelas-de-treino--corte-temporal-estrito",
        text: "Corte temporal (point-in-time): toda condição de junção entre a data de corte `t_ref` e eventos históricos precisa exigir `evento.ts <= t_ref` (nunca `>` nem sem filtro temporal), evitando trazer medições registradas após a previsão",
      },
      {
        id: "dt-sql-para-tabelas-de-treino--funcoes-de-janela-passadas",
        text: "Funções de janela (`OVER (PARTITION BY ... ORDER BY ...)`) sem fuga do futuro: usar `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` ou `1 PRECEDING` para médias móveis e `LAG` para defasagens, evitando `LEAD` em colunas de entrada",
      },
      {
        id: "dt-sql-para-tabelas-de-treino--rows-versus-range",
        text: "Diferença crítica entre `ROWS` e `RANGE` em janelas SQL: `ROWS` conta linhas físicas anteriores (quebra quando há dias sem leitura); `RANGE` (quando suportado pelo motor) olha intervalos de valor/tempo e inclui empates",
      },
      {
        id: "dt-sql-para-tabelas-de-treino--construcao-do-alvo-no-futuro",
        text: "Separar claramente entradas e alvo na mesma consulta: entradas agregam eventos com `ts <= t_ref`, enquanto o alvo (`label`) observa estritamente a janela futura `(t_ref, t_ref + horizonte]` — e linhas sem horizonte completo ficam fora do treino",
      },
      {
        id: "dt-sql-para-tabelas-de-treino--nulos-e-coalesce-consciente",
        text: "Tratamento consciente de `NULL` em SQL: `AVG` ignora nulos, `COUNT(*)` conta linhas e `COUNT(col)` conta não nulos; não trocar `NULL` por `0` com `COALESCE` quando ausência de leitura de sensor significa falha técnica e não zero grau",
      },
      {
        id: "dt-sql-para-tabelas-de-treino--ordenacao-deterministica",
        text: "Empates em `ORDER BY` de janelas e `ROW_NUMBER()`: sempre incluir chave de desempate (como `leitura_id`) para que a tabela de treino gerada hoje seja linha por linha idêntica à gerada amanhã",
      },
    ],
    tools: [
      "SQLite (ou DuckDB/PostgreSQL local) para prototipar CTEs e janelas temporais",
      "Testes rápidos de contagem (`COUNT(*) = COUNT(DISTINCT chave)`) após cada etapa de CTE",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "SQLite Docs: Window Functions (cláusulas `OVER`, `ROWS`, `LAG`)",
        url: "https://www.sqlite.org/windowfunctions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL Docs: Tutorial de Window Functions",
        url: "https://www.postgresql.org/docs/current/tutorial-window.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SQLite Docs: `WITH` Clause (Common Table Expressions)",
        url: "https://www.sqlite.org/lang_with.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "PostgreSQL Docs: `WITH` Queries (CTEs)",
        url: "https://www.postgresql.org/docs/current/queries-with.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe o esquema da espinha dorsal e a janela de corte temporal no papel antes de escrever SQL. Use a IA para auditar sua consulta procurando vazamentos sutis (`FOLLOWING`, `LEAD`, junções sem filtro de data ou multiplicação de linhas) e execute a query em SQLite com dados de teste.",
      prompt:
        "Audite a consulta SQL abaixo, escrita para gerar uma tabela de treino de aprendizado de máquina.\n\nUnidade de previsão: [ex.: 1 linha por talhão e data às 18h na Rede Serra Clara].\nAlvo: [ex.: temperatura mínima abaixo de 0°C entre 18h e 6h do dia seguinte].\nConsulta SQL:\n```sql\n[cole sua query usando nomes fictícios]\n```\n\nTarefa:\n1. Verifique se alguma junção ou função de janela pode vazar informação posterior ao instante de corte.\n2. Aponte qualquer risco de duplicar linhas da espinha dorsal.\n3. Confira o comportamento quando houver dias faltantes para um talhão (diferença entre `ROWS` e janela por data) e quando houver `NULL`.\n4. Sugira uma consulta curta de verificação de sanidade (contagem de linhas, nulos e datas máximas).",
    },
    challenge:
      "Crie em SQLite duas tabelas sintéticas da Rede Serra Clara: `leituras(talhao_id, ts, temp_c, umidade)` e `alertas_alvo(talhao_id, data_noite, houve_geada)`. Escreva uma consulta com CTEs que gere exatamente uma linha por `(talhao_id, data_noite)` contendo: temperatura às 18h, média das últimas 3 noites anteriores (`ROWS BETWEEN 3 PRECEDING AND 1 PRECEDING`) e variação em relação à noite anterior (`LAG`), garantindo zero vazamento da madrugada alvo e conferindo que a contagem de linhas bate com a espinha dorsal.",
    mastery: [
      "Constrói tabelas de treino em SQL a partir de uma espinha dorsal sem duplicar linhas em junções.",
      "Escreve janelas deslizantes estritamente passadas com `PARTITION BY`, `ORDER BY` e molduras `PRECEDING`.",
      "Separa o corte temporal das entradas da janela futura do alvo sem vazar eventos posteriores.",
      "Distingue `NULL` de zero em agregações de atributos e garante desempate determinístico.",
    ],
    selfCheck: [
      {
        question:
          "Você escreveu `AVG(temp_c) OVER (PARTITION BY talhao_id ORDER BY data)` sem cláusula `ROWS BETWEEN`. O que o SQL calcula por padrão e qual risco existe se houver duas leituras na mesma data?",
        answer:
          "Quando `ORDER BY` está presente sem moldura explícita, o padrão SQL é `RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW`. Isso acumula todas as linhas desde o início até a data atual e inclui todos os empates da mesma data de uma vez, podendo misturar medições da madrugada com a medição das 18h se a ordenação for apenas por data sem hora.",
      },
      {
        question:
          "Por que usar `LEFT JOIN` a partir da espinha dorsal em vez de `INNER JOIN` ao anexar tabelas auxiliares de sensores?",
        answer:
          "Um `INNER JOIN` elimina silenciosamente talhões ou noites que tiveram falha de leitura na tabela auxiliar, enviesando a amostra de treino para cenários sem falhas. Com `LEFT JOIN`, a unidade de previsão é preservada e a ausência aparece como `NULL`, podendo ser tratada explicitamente no pipeline.",
      },
    ],
  }),

  defineTopic("dt-separacao-treino-validacao-teste", {
    summary:
      "Dividir dados em treino, validação e teste conforme a estrutura real do problema — aleatória, estratificada, temporal ou por grupo — e proteger o conjunto de teste como auditoria final única.",
    why: "Avaliar um modelo nos mesmos dados usados para ajustá-lo mede apenas memorização, não capacidade de generalização. Errar o critério de divisão (por exemplo, embaralhar séries temporais ou colocar leituras do mesmo talhão nos dois lados) fabrica métricas brilhantes no laboratório que desabam no primeiro dia em produção.",
    subtopics: [
      {
        id: "dt-separacao-treino-validacao-teste--papeis-tres-conjuntos",
        text: "Papel distinto de cada fatia: treino ajusta parâmetros do modelo; validação compara hipóteses, atributos e hiperparâmetros; teste mede o desempenho final uma única vez, simulando dados inéditos",
      },
      {
        id: "dt-separacao-treino-validacao-teste--divisao-aleatoria",
        text: "Divisão aleatória simples (`train_test_split` com semente fixa): válida apenas quando as observações são independentes e identicamente distribuídas (i.i.d.) e sem ordem temporal relevante",
      },
      {
        id: "dt-separacao-treino-validacao-teste--divisao-estratificada",
        text: "Divisão estratificada: preserva a mesma proporção de classes (ou faixas do alvo) em treino, validação e teste; indispensável em eventos raros para evitar uma fatia de teste sem exemplos positivos",
      },
      {
        id: "dt-separacao-treino-validacao-teste--divisao-temporal",
        text: "Divisão temporal (corte no calendário): treinar no passado e validar/testar no futuro; embaralhar datas permite ao modelo interpolar dias vizinhos e infla drasticamente o desempenho aparente em problemas de previsão",
      },
      {
        id: "dt-separacao-treino-validacao-teste--divisao-por-grupo",
        text: "Divisão por grupo (entidade): quando o mesmo talhão, estação ou paciente gera dezenas de linhas, todas as linhas daquela entidade devem ficar juntas na mesma fatia se o objetivo for generalizar para entidades novas",
      },
      {
        id: "dt-separacao-treino-validacao-teste--custo-de-espiar-o-teste",
        text: "Contaminação do conjunto de teste por uso repetido: ajustar escolhas depois de ver o erro no teste transforma o teste em uma segunda validação e destrói a estimativa imparcial de generalização",
      },
      {
        id: "dt-separacao-treino-validacao-teste--duplicatas-entre-fatias",
        text: "Duplicatas exatas ou quase-duplicatas vazando entre treino e teste: deduplicar registros antes da divisão impede que o modelo acerte no teste apenas repetindo uma linha idêntica vista no treino",
      },
      {
        id: "dt-separacao-treino-validacao-teste--proporcoes-e-tamanho-amostral",
        text: "Escolher tamanhos das fatias pelo volume real: em bases pequenas, um teste com 20 exemplos positivos tem margem de erro enorme; vale documentar a incerteza da métrica junto com o número absoluto de casos",
      },
    ],
    tools: [
      "Python 3 puro para implementar cortes temporais, estratificados e por grupo",
      "`scikit-learn` (`train_test_split` com `stratify` e `GroupShuffleSplit`) como referência",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Cross-validation e estratégias de divisão de dados",
        url: "https://scikit-learn.org/stable/modules/cross_validation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Common Pitfalls (armadilhas de divisão e vazamento)",
        url: "https://scikit-learn.org/stable/common_pitfalls.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Google: Machine Learning Crash Course — Datasets e Generalização",
        url: "https://developers.google.com/machine-learning/crash-course",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP — Capítulo 5)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Decida primeiro qual eixo de generalização o negócio realmente exige (novas datas, novos talhões ou novos eventos independentes) e só depois peça à IA para atacar sua escolha buscando cenários em que treino e teste ainda compartilhem informação escondida.",
      prompt:
        "Avalie a estratégia de divisão treino/validação/teste que escolhi para o problema abaixo.\n\nProblema: [descreva o alvo e como o modelo será usado em produção].\nEstrutura dos dados: [ex.: 15 talhões da Rede Serra Clara medidos diariamente por 3 safras].\nDivisão proposta por mim: [descreva o critério e as datas/proporções].\n\nTarefa:\n1. Identifique se essa divisão reflete fielmente como o modelo receberá dados novos em produção.\n2. Aponte dois modos pelos quais informação do teste ainda poderia vazar para o treino nessa estrutura.\n3. Diga o que mudaria na divisão se a pergunta de negócio passasse a ser 'prever para um pomar recém-instalado sem histórico'.",
    },
    challenge:
      "Escreva em Python puro duas funções de divisão reproduzíveis sobre um conjunto sintético de 120 registros da Rede Serra Clara (4 talhões x 30 dias): `dividir_temporal(registros, data_val, data_teste)` e `dividir_por_grupo(registros, chave_grupo, semente)`. Execute asserções automáticas comprovando interseção vazia de datas na divisão temporal, interseção vazia de talhões na divisão por grupo e preservação da soma total de linhas.",
    mastery: [
      "Explica o papel separado de treino, validação e teste e o custo de reutilizar o teste para ajustes.",
      "Escolhe entre divisão aleatória, estratificada, temporal e por grupo conforme a pergunta real de produção.",
      "Implementa cortes temporais e por grupo sem interseção entre fatias em Python puro.",
      "Audita duplicatas e sobreposição de entidades entre treino e teste antes de medir métricas.",
    ],
    selfCheck: [
      {
        question:
          "Você treina um modelo para prever geada na próxima safra usando 3 anos de leituras diárias. Por que usar `train_test_split` aleatório gera uma métrica ilusoriamente alta?",
        answer:
          "Porque a temperatura de um dia é fortemente correlacionada com a do dia anterior e a do dia seguinte. No sorteio aleatório, o modelo treina no dia 14 e no dia 16 e é avaliado no dia 15 — interpolando o passado conhecido em vez de prever um inverno futuro inédito.",
      },
      {
        question:
          "Quando faz sentido usar divisão por grupo (`talhao_id`) em vez de apenas corte temporal?",
        answer:
          "Quando o modelo precisa generalizar para talhões ou estações que nunca apareceram no treino (por exemplo, expandir a Rede Serra Clara para uma nova cooperativa). Se o mesmo talhão estiver nos dois lados, o modelo pode memorizar características fixas daquele local em vez de aprender padrões climáticos gerais.",
      },
    ],
  }),

  defineTopic("dt-metricas-de-erro-do-zero", {
    summary:
      "Implementar do zero em Python puro as métricas centrais de regressão (MAE, MSE, RMSE, R²) e classificação (matriz de confusão, acurácia, precisão, revocação e F1), sabendo exatamente quando cada uma esclarece ou engana.",
    why: "Métricas são a tradução matemática do objetivo do modelo. Chamar funções prontas sem dominar suas fórmulas leva a erros caros: celebrar acurácia alta em classes raras, ignorar o peso quadrático de outliers no RMSE ou comparar modelos usando métricas incompatíveis com o custo real.",
    subtopics: [
      {
        id: "dt-metricas-de-erro-do-zero--mae-mse-rmse",
        text: "Erros de regressão: MAE (erro absoluto médio, mesma unidade do alvo, robusto a extremos), MSE (erro quadrático médio, diferenciável) e RMSE (raiz do MSE, penaliza fortemente grandes desvios pontuais)",
      },
      {
        id: "dt-metricas-de-erro-do-zero--coeficiente-r2",
        text: "Coeficiente de determinação `R² = 1 - SS_res / SS_tot`: mede quanto o modelo reduz a variância residual frente a prever sempre a média; `R²` pode ser negativo no conjunto de teste quando o modelo é pior do que uma constante",
      },
      {
        id: "dt-metricas-de-erro-do-zero--matriz-de-confusao",
        text: "Matriz de confusão binária: Verdadeiro Positivo (VP), Falso Positivo (FP), Verdadeiro Negativo (VN) e Falso Negativo (FN); fixar claramente qual classe é a positiva (por exemplo, `geada = 1`) evita inverter a interpretação inteira",
      },
      {
        id: "dt-metricas-de-erro-do-zero--armadilha-da-acuracia",
        text: "Limites da acurácia `(VP + VN) / total`: em problemas desbalanceados, um classificador inútil que sempre prevê a classe majoritária atinge acurácia próxima de 100 por cento com revocação zero",
      },
      {
        id: "dt-metricas-de-erro-do-zero--precisao-e-revocacao",
        text: "Precisão `VP / (VP + FP)` (entre os alertas emitidos, quantos eram reais) versus revocação ou recall `VP / (VP + FN)` (entre as geadas reais, quantas foram capturadas) e o compromisso inevitável entre as duas ao mover o limiar",
      },
      {
        id: "dt-metricas-de-erro-do-zero--f1-e-media-harmonica",
        text: "Escore F1 `2 * P * R / (P + R)`: usa média harmônica em vez de aritmética para punir desequilíbrios extremos (precisão 1.0 e revocação 0.01 resulta em F1 próximo de 0.02, não 0.505)",
      },
      {
        id: "dt-metricas-de-erro-do-zero--divisao-por-zero-em-metricas",
        text: "Casos de borda em código real: quando o modelo nunca prevê positivo (`VP + FP = 0`) ou não há positivos reais (`VP + FN = 0`), definir explicitamente o retorno (0.0 ou aviso) em vez de quebrar o script de avaliação",
      },
      {
        id: "dt-metricas-de-erro-do-zero--multiclasse-macro-versus-micro",
        text: "Extensão para classificação multiclasse: diferença entre média macro (cada classe pesa igual, destaca falhas em classes raras) e média micro (pesa cada observação igual, aproxima a acurácia global)",
      },
    ],
    tools: [
      "Python 3 puro (`math.sqrt`, `math.isclose`) para escrever o módulo próprio de métricas",
      "`scikit-learn.metrics` apenas como gabarito de conferência cruzada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Metrics and Scoring (fórmulas oficiais de regressão e classificação)",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Google: Machine Learning Crash Course — Classificação e Métricas",
        url: "https://developers.google.com/machine-learning/crash-course",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP — Capítulos 2 e 4)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Python Docs: módulo `math`",
        url: "https://docs.python.org/3/library/math.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Implemente todas as métricas em Python puro sem consultar bibliotecas e teste contra casos calculados no papel. Use a IA para gerar conjuntos sintéticos maliciosos (todos negativos, um outlier gigante, previsões constantes) e confirmar se seu módulo lida com todos sem falhar.",
      prompt:
        "Revise meu módulo `metricas.py` escrito em Python puro (MAE, RMSE, R², matriz de confusão, precisão, revocação e F1).\n\nCódigo:\n```python\n[cole o código sem dados pessoais]\n```\n\nTarefa:\n1. Verifique a exatidão matemática de cada fórmula e aponte qualquer risco de divisão por zero (`VP + FP = 0`, variância zero do alvo em `R²` ou listas vazias).\n2. Monte 3 vetores curtos `(y_real, y_pred)` onde MAE e RMSE apontam modelos vencedores diferentes.\n3. Proponha um cenário da Rede Serra Clara onde alta precisão esconde uma operação desastrosa por baixa revocação.",
    },
    challenge:
      "Escreva um módulo `metricas.py` em Python puro contendo `mae`, `mse`, `rmse`, `r2`, `matriz_confusao`, `acuracia`, `precisao`, `revocacao` e `f1_score` com tratamento explícito de divisão por zero e validação de tamanhos. Aplique-o sobre as previsões de dois modelos fictícios de geada da Rede Serra Clara (um conservador com poucos alertas e outro agressivo com muitos alertas) e redija um parecer técnico de 6 linhas justificando qual atende melhor à operação.",
    mastery: [
      "Implementa MAE, MSE, RMSE, R², precisão, revocação e F1 do zero em Python puro tratando casos de borda.",
      "Explica quando RMSE diverge de MAE diante de outliers e o que significa um `R²` negativo no teste.",
      "Interpreta precisão, revocação e F1 a partir da matriz de confusão ligando FP e FN ao impacto real.",
      "Distingue média macro de micro em problemas multiclasse desbalanceados.",
    ],
    selfCheck: [
      {
        question: "É possível obter `R² = -0.35` no conjunto de teste? O que esse número indica?",
        answer:
          "Sim. `R²` só é garantidamente não negativo no conjunto de treino de uma regressão linear com intercepto. No teste, `R² < 0` significa que a soma dos erros quadráticos do modelo é maior do que a de um preditor trivial que simplesmente devolve a média de `y_teste` para todos os exemplos.",
      },
      {
        question:
          "Por que o escore F1 usa a média harmônica de precisão e revocação em vez da média aritmética?",
        answer:
          "A média aritmética permite compensar um valor péssimo com um ótimo: precisão `1.0` e revocação `0.02` dariam média `0.51`, parecendo razoável para um modelo que perde quase todos os eventos. A média harmônica puxa o escore para perto do menor dos dois valores (`~0.039`), exigindo desempenho equilibrado em ambos.",
      },
    ],
  }),
];
