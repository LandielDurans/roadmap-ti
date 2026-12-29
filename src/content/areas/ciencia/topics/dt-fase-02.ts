import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_02: Topic[] = [
  defineTopic("dt-derivadas-gradientes-e-regra-da-cadeia", {
    summary:
      "Calcular taxas de variação em funções de múltiplas variáveis: derivadas parciais, vetor gradiente, matriz jacobiana, regra da cadeia e verificação por diferenças finitas aplicadas diretamente a funções de perda.",
    why: "Treinar modelos paramétricos significa ajustar pesos na direção que reduz o erro. Sem entender gradiente e regra da cadeia, diagnósticos de perda divergente, saturação de funções de ativação e derivadas incorretas viram tentativa e erro às cegas.",
    subtopics: [
      {
        id: "dt-derivadas-gradientes-e-regra-da-cadeia--derivada-como-sensibilidade",
        text: "Derivada de uma variável como sensibilidade local: mede quanto a perda `L(w)` muda para uma pequena perturbação no peso `w`; ponto crítico (`L'(w) = 0`) pode ser mínimo, máximo ou ponto de sela",
      },
      {
        id: "dt-derivadas-gradientes-e-regra-da-cadeia--derivadas-parciais",
        text: "Derivadas parciais em funções de vários parâmetros: derivar em relação a um peso `w_j` mantendo todos os demais fixos; permite medir qual atributo está empurrando o erro para cima naquele ponto",
      },
      {
        id: "dt-derivadas-gradientes-e-regra-da-cadeia--vetor-gradiente-e-direcao",
        text: "Vetor gradiente `grad L(w)`: empilha todas as derivadas parciais e aponta para a direção de maior crescimento instantâneo da função; para minimizar o erro, anda-se na direção oposta `-grad L(w)`",
      },
      {
        id: "dt-derivadas-gradientes-e-regra-da-cadeia--regra-da-cadeia-composta",
        text: "Regra da cadeia para funções compostas `L(f(g(w)))`: multiplicar as derivadas locais de fora para dentro; é exatamente o mecanismo algébrico que permite propagar o erro da saída até cada peso de um modelo",
      },
      {
        id: "dt-derivadas-gradientes-e-regra-da-cadeia--derivada-de-perdas-classicas",
        text: "Gradientes das perdas mais usadas: erro quadrático médio (gradiente linear no resíduo `y_hat - y`), perda absoluta (não diferenciável em zero, exige subgradiente) e perda logarítmica sobre sigmoide",
      },
      {
        id: "dt-derivadas-gradientes-e-regra-da-cadeia--jacobiano-e-hessiano",
        text: "Noção prática de Jacobiano (matriz de derivadas parciais de funções vetoriais) e Hessiano (matriz de segundas derivadas): o Hessiano descreve a curvatura local e explica por que vales estreitos atrasam a convergência",
      },
      {
        id: "dt-derivadas-gradientes-e-regra-da-cadeia--diferenciacao-numerica",
        text: "Verificação de gradientes por diferenças finitas centradas `(L(w + eps) - L(w - eps)) / (2 * eps)`: teste obrigatório para confirmar que sua derivada analítica não tem erro de sinal nem fator faltando",
      },
      {
        id: "dt-derivadas-gradientes-e-regra-da-cadeia--erros-de-passo-numerico",
        text: "Compromisso numérico em diferenças finitas: `eps` grande gera erro de truncamento; `eps` minúsculo (`1e-15`) sofre cancelamento catastrófico em ponto flutuante; na prática `eps` próximo de `1e-5` a `1e-6` equilibra ambos",
      },
    ],
    tools: [
      "Python 3 (biblioteca padrão ou NumPy) para comparar gradiente analítico e numérico",
      "MIT OCW 18.02SC e MML Book (Capítulo 5: Cálculo Vetorial)",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (Capítulo 5: Cálculo Vetorial)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OCW 18.02SC: Multivariable Calculus",
        url: "https://ocw.mit.edu/courses/18-02sc-multivariable-calculus-fall-2010/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Khan Academy: Multivariable Calculus (Gradientes e Regra da Cadeia)",
        url: "https://www.khanacademy.org/math/multivariable-calculus",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning (Seção 2.4: Cálculo e Derivadas)",
        url: "https://d2l.ai/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Derive a expressão do gradiente no papel passo a passo antes de consultar a IA. Depois use-a apenas para revisar sua álgebra e gerar casos de teste de verificação por diferenças finitas centradas.",
      prompt:
        "Confira minha derivação analítica do gradiente de uma função de perda.\n\nFunção de perda: [ex.: MSE com regularização L2 ou log-loss de regressão logística para prever geada na Rede Serra Clara].\nMinha derivação passo a passo:\n[cole as etapas em texto puro]\n\nTarefa:\n1. Verifique cada passo da regra da cadeia e aponte qualquer erro de sinal, constante `2/n` ou dimensão de vetor.\n2. Mostre como conferir essa expressão usando diferenças finitas centradas com `eps = 1e-6`.\n3. Indique um caso extremo de entrada onde o gradiente pode saturar ou explodir numericamente.",
    },
    challenge:
      "Implemente em Python o cálculo analítico do gradiente do erro quadrático médio `L(w, b) = (1/n) * sum((w * x_i + b - y_i)^2)` sobre 10 pares sintéticos `(temp_18h, temp_min_madrugada)` da Rede Serra Clara. Escreva uma função de checagem por diferenças finitas centradas e comprove que a diferença relativa entre gradiente analítico e numérico fica abaixo de `1e-7`, registrando o que ocorre ao testar `eps = 1e-1` e `eps = 1e-15`.",
    mastery: [
      "Calcula derivadas parciais e o vetor gradiente de funções de perda lineares e compostas usando regra da cadeia.",
      "Explica geometricamente por que o passo de minimização segue `-grad L(w)`.",
      "Implementa verificação por diferenças finitas centradas para auditar gradientes analíticos.",
      "Identifica pontos onde funções não diferenciáveis ou cancelamento em ponto flutuante quebram o cálculo do gradiente.",
    ],
    selfCheck: [
      {
        question:
          "Por que a diferença finita centrada `(f(x + h) - f(x - h)) / (2h)` é preferida à diferença progressiva `(f(x + h) - f(x)) / h` ao conferir gradientes?",
        answer:
          "Pela expansão de Taylor, o erro de truncamento da diferença progressiva é proporcional a `h`, enquanto na diferença centrada os termos de segunda ordem se cancelam e o erro cai para proporcional a `h^2`. Com `h = 1e-5`, isso ganha várias casas decimais de precisão na verificação.",
      },
      {
        question:
          "Se `grad L(w) = 0` em um ponto `w`, isso garante que encontramos o menor erro possível do modelo?",
        answer:
          "Não. Gradiente nulo é condição necessária para mínimo suave, mas não suficiente: o ponto pode ser um máximo local, um ponto de sela (mínimo em uma direção e máximo em outra) ou apenas um mínimo local se a função de perda não for convexa.",
      },
    ],
  }),

  defineTopic("dt-otimizacao-e-descida-do-gradiente", {
    summary:
      "Ajustar parâmetros minimizando funções de perda: convexidade, descida do gradiente em lote (Batch), estocástica (SGD) e em minilotes, escolha da taxa de aprendizado, momento e diagnóstico de convergência.",
    why: "Aprender a partir de dados é, na base, um problema de otimização numérica. Entender como taxa de aprendizado, escala das variáveis e forma da superfície de perda governam a convergência evita horas desperdiçadas com modelos que oscilam, travam ou divergem para `nan`.",
    subtopics: [
      {
        id: "dt-otimizacao-e-descida-do-gradiente--convexidade-e-minimos",
        text: "Funções convexas versus não convexas: em perdas convexas (como MSE linear e log-loss), todo mínimo local é mínimo global; em funções não convexas, a inicialização e o caminho do otimizador mudam o ponto final atingido",
      },
      {
        id: "dt-otimizacao-e-descida-do-gradiente--laco-descida-do-gradiente",
        text: "Algoritmo de descida do gradiente (Gradient Descent): atualizar `w <- w - eta * grad L(w)` iterativamente até o critério de parada (norma do gradiente pequena ou redução marginal da perda)",
      },
      {
        id: "dt-otimizacao-e-descida-do-gradiente--taxa-de-aprendizado",
        text: "Sensibilidade à taxa de aprendizado `eta` (learning rate): `eta` pequena demais faz o treino rastejar por milhares de passos; `eta` grande demais pula o vale e faz a perda oscilar ou explodir para infinito",
      },
      {
        id: "dt-otimizacao-e-descida-do-gradiente--batch-sgd-minilote",
        text: "Três regimes de passo: Batch GD (gradiente exato sobre todo o treino, caro em bases grandes), SGD (um exemplo por vez, ruidoso porém rápido) e Mini-batch GD (equilíbrio entre variância do gradiente e vetorização)",
      },
      {
        id: "dt-otimizacao-e-descida-do-gradiente--escala-e-curvas-de-nivel",
        text: "Impacto do condicionamento: atributos em escalas diferentes geram curvas de nível elípticas muito alongadas, fazendo a descida do gradiente ziguezaguear; padronizar entradas arredonda o vale e acelera a convergência",
      },
      {
        id: "dt-otimizacao-e-descida-do-gradiente--momento-e-amortecimento",
        text: "Descida do gradiente com momento (Momentum): acumular média exponencial dos gradientes anteriores acelera o avanço em direções consistentes e amortece oscilações laterais em vales estreitos",
      },
      {
        id: "dt-otimizacao-e-descida-do-gradiente--decaimento-de-taxa",
        text: "Decaimento da taxa de aprendizado: em SGD com passo fixo, o ruído dos minilotes impede assentar no mínimo exato; reduzir `eta` ao longo das épocas permite dar passos largos no início e ajuste fino no final",
      },
      {
        id: "dt-otimizacao-e-descida-do-gradiente--diagnostico-curva-de-perda",
        text: "Ler a curva de perda por iteração: queda suave e assintótica indica convergência saudável; platô precoce sugere passo baixo ou mínimo ruim; saltos crescentes e `nan` denunciam taxa excessiva ou erro de sinal no gradiente",
      },
      {
        id: "dt-otimizacao-e-descida-do-gradiente--scipy-optimize-e-limites",
        text: "Quando usar otimizadores prontos (`scipy.optimize.minimize` com L-BFGS) versus métodos de primeira ordem: em problemas convexos de porte moderado, métodos quase-Newton convergem em poucas iterações sem exigir ajuste fino de `eta`",
      },
    ],
    tools: [
      "Python 3 e NumPy para implementar Batch GD, Mini-batch SGD e Momentum",
      "`scipy.optimize.minimize` como referência de otimização numérica",
      "Gráficos de curva de perda e curvas de nível (Matplotlib)",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (Capítulo 7: Otimização Contínua)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SciPy Docs: Tutorial de Otimização (`scipy.optimize`)",
        url: "https://docs.scipy.org/doc/scipy/tutorial/optimize.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning (Capítulo 12: Algoritmos de Otimização)",
        url: "https://d2l.ai/",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Google: Machine Learning Crash Course — Descida do Gradiente",
        url: "https://developers.google.com/machine-learning/crash-course",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Implemente o laço de descida do gradiente você mesmo e teste três taxas de aprendizado diferentes para observar convergência lenta, ótima e divergência. Use a IA apenas para ajudar a interpretar comportamentos estranhos da curva de perda.",
      prompt:
        "Analise o comportamento do meu laço de descida do gradiente abaixo.\n\nCódigo do otimizador:\n```python\n[cole o código sem dados pessoais]\n```\n\nPerda registrada nas iterações 1, 10, 50, 200 e 500: [cole os números].\n\nTarefa:\n1. Diagnostique se o problema é taxa de aprendizado, falta de padronização das entradas, sinal invertido ou bug na média do gradiente.\n2. Compare o que mudaria ao trocar Batch GD por Mini-batch SGD com embaralhamento a cada época.\n3. Proponha um experimento curto variando apenas uma coisa por vez para isolar a causa.",
    },
    challenge:
      "Ajuste uma regressão linear por descida do gradiente em lote sobre dados sintéticos da Rede Serra Clara prevendo temperatura mínima da madrugada a partir de altitude (em metros) e temperatura às 18h (em graus). Execute o experimento primeiro sem padronizar as colunas e depois com padronização z-score; compare o número de iterações necessárias para atingir o mesmo erro e valide a solução final contra `scipy.optimize.minimize`.",
    mastery: [
      "Implementa Batch GD, Mini-batch SGD e Momentum do zero monitorando a curva de perda.",
      "Diagnostica divergência, oscilação e lentidão ajustando taxa de aprendizado e escala dos atributos.",
      "Explica por que convexidade garante mínimo global e por que embaralhar dados é essencial em SGD.",
      "Escolhe entre métodos de primeira ordem e `scipy.optimize` conforme o tamanho e a estrutura do problema.",
    ],
    selfCheck: [
      {
        question:
          "Você rodou Mini-batch SGD sem embaralhar o conjunto de treino ordenado por data (inverno no início, verão no fim). O que acontece com os pesos ao longo de cada época?",
        answer:
          "Cada minilote puxa os pesos para o regime daquela estação específica, fazendo o modelo esquecer o padrão do inverno enquanto passa pelos lotes do verão. Embaralhar os índices de treino a cada época torna o gradiente do minilote uma estimativa não enviesada do gradiente global.",
      },
      {
        question:
          "Por que padronizar colunas antes da descida do gradiente acelera tanto a convergência mesmo sem alterar a solução ótima da regressão linear sem regularização?",
        answer:
          "Sem padronização, uma coluna em milhares de metros e outra entre 0 e 1 criam uma superfície de perda extremamente alongada. Uma taxa de aprendizado segura para a direção íngreme fica minúscula para a direção rasa. Padronizar torna a curvatura equilibrada em todas as direções, permitindo passos maiores e diretos rumo ao mínimo.",
      },
    ],
  }),

  defineTopic("dt-autovalores-e-decomposicao-svd", {
    summary:
      "Entender autovalores, autovetores, matrizes simétricas e decomposição em valores singulares (SVD) como a engrenagem algébrica por trás de compressão de dados, redução de ruído e análise de componentes principais (PCA).",
    why: "Sem dominar autovetores e SVD, PCA, pseudoinversa e fatoração de matrizes parecem truques mágicos. Entender como qualquer matriz retangular se decompõe em rotações e alongamentos explica exatamente quanta informação se preserva ao descartar dimensões redundantes.",
    subtopics: [
      {
        id: "dt-autovalores-e-decomposicao-svd--autovalores-e-autovetores",
        text: "Definição geométrica `A v = lambda v`: autovetores são direções que a transformação linear apenas estica ou inverte sem girar, e o autovalor `lambda` mede o fator de alongamento naquela direção",
      },
      {
        id: "dt-autovalores-e-decomposicao-svd--matrizes-simetricas-e-teorema-espectral",
        text: "Teorema espectral para matrizes reais simétricas (como a matriz de covariância `C = (1/n) X^T X`): todos os autovalores são reais e os autovetores formam uma base ortogonal — base direta das direções principais de variância",
      },
      {
        id: "dt-autovalores-e-decomposicao-svd--semidefinida-positiva",
        text: "Matrizes semidefinidas positivas: covariâncias válidas têm autovalores maiores ou iguais a zero; um autovalor igual a zero denuncia redundância linear exata entre atributos",
      },
      {
        id: "dt-autovalores-e-decomposicao-svd--decomposicao-svd-completa-e-reduzida",
        text: "Decomposição em valores singulares `X = U @ Sigma @ V^T`: funciona para qualquer matriz retangular `(n, p)`, decompondo-a em base ortogonal das observações (`U`), valores singulares ordenados (`Sigma`) e direções principais dos atributos (`V^T`)",
      },
      {
        id: "dt-autovalores-e-decomposicao-svd--conexao-svd-e-autovalores",
        text: "Relação exata entre SVD de `X` e autodecomposição de `X^T @ X`: os valores singulares de `X` são as raízes quadradas dos autovalores de `X^T @ X`, mas calcular via SVD evita formar `X^T @ X` explicitamente e preserva estabilidade numérica",
      },
      {
        id: "dt-autovalores-e-decomposicao-svd--aproximacao-posto-baixo",
        text: "Aproximação de posto baixo (Teorema de Eckart-Young): manter apenas os `k` maiores valores singulares produz a melhor reconstrução possível de posto `k` sob norma de Frobenius — princípio de compressão de tabelas e imagens",
      },
      {
        id: "dt-autovalores-e-decomposicao-svd--energia-e-variancia-explicada",
        text: "Proporção de variância capturada: com `X` centrada na média, a fração `sigma_i^2 / sum(sigma_j^2)` indica exatamente quanto da dispersão total dos dados mora em cada componente",
      },
      {
        id: "dt-autovalores-e-decomposicao-svd--pseudoinversa-e-condicionamento",
        text: "Pseudoinversa de Moore-Penrose via SVD e número de condição `sigma_max / sigma_min`: valores singulares muito pequenos revelam instabilidade numérica em sistemas lineares e regressões colineares",
      },
    ],
    tools: [
      "`numpy.linalg.svd`, `numpy.linalg.eigh` (para matrizes simétricas) e `scipy.linalg`",
      "MML Book (Capítulo 4: Decomposições Matriciais)",
    ],
    resources: [
      {
        kind: "livro-livre",
        title: "Mathematics for Machine Learning (Capítulo 4: Decomposições Matriciais e SVD)",
        url: "https://mml-book.github.io/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NumPy Docs: Linear Algebra (`svd`, `eigh`, `pinv`)",
        url: "https://numpy.org/doc/stable/reference/routines.linalg.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "SciPy Docs: Linear Algebra (`scipy.linalg`)",
        url: "https://docs.scipy.org/doc/scipy/reference/linalg.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "MIT OCW 18.06: Autovalores, Matrizes Simétricas e SVD",
        url: "https://ocw.mit.edu/courses/18-06-linear-algebra-spring-2010/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Calcule no código a SVD de uma matriz sintética com colunas correlacionadas e confira a reconstrução de posto `k` você mesmo. Use a IA para traduzir a geometria de `U`, `Sigma` e `V^T` para o domínio dos seus atributos.",
      prompt:
        "Explique a interpretação prática dos fatores `U`, `Sigma` e `V^T` da SVD no cenário abaixo.\n\nMatriz `X` centrada: [ex.: 200 noites da Rede Serra Clara x 10 sensores climáticos redundantes].\nValores singulares obtidos: [cole a lista de valores singulares].\n\nTarefa:\n1. Calcule a fração acumulada de variância explicada para `k = 1, 2, 3` a partir dos valores singulares.\n2. Explique o que significa na prática quando os últimos 4 valores singulares são próximos de zero.\n3. Compare usar `np.linalg.eigh` na matriz de covariância versus `np.linalg.svd(..., full_matrices=False)` diretamente na matriz centrada em termos de precisão numérica.",
    },
    challenge:
      "Gere em NumPy uma matriz `X` `(100, 6)` simulando 6 sensores da Rede Serra Clara onde 3 colunas são combinações ruidosas das 3 primeiras. Centre as colunas na média, aplique `np.linalg.svd(X, full_matrices=False)`, calcule a variância explicada acumulada, reconstrua `X` usando apenas `k = 2` e `k = 3` componentes e meça o erro relativo de reconstrução em norma de Frobenius. Confirme que os quadrados dos valores singulares divididos por `n - 1` batem com os autovalores de `np.cov(X, rowvar=False)`.",
    mastery: [
      "Explica geometricamente autovalores, autovetores e o teorema espectral para matrizes de covariância.",
      "Aplica SVD reduzida em NumPy para aproximação de posto baixo e mede o erro de reconstrução.",
      "Calcula variância explicada e número de condição diretamente a partir dos valores singulares.",
      "Justifica por que usar SVD direta ou `eigh` é numericamente superior a `eig` geral em matrizes simétricas.",
    ],
    selfCheck: [
      {
        question:
          "Por que esquecer de centrar as colunas (subtrair a média de cada atributo) antes de aplicar SVD altera as direções principais encontradas?",
        answer:
          "Sem centrar os dados na origem, o primeiro vetor singular aponta simplesmente na direção da média global dos dados em vez da direção de maior variância em torno da média. Para que a SVD coincida com a análise de componentes principais da covariância, cada coluna precisa ter média zero.",
      },
      {
        question:
          "Qual é a diferença entre usar `full_matrices=True` e `full_matrices=False` em `np.linalg.svd` para uma matriz de 50.000 linhas e 20 colunas?",
        answer:
          "Com `full_matrices=True`, `U` teria forma `(50000, 50000)`, consumindo dezenas de gigabytes de memória inutilmente. Com `full_matrices=False` (SVD econômica/reduzida), `U` tem forma `(50000, 20)`, mantendo toda a informação necessária para reconstruir `X` com uma fração mínima de memória e tempo.",
      },
    ],
  }),

  defineTopic("dt-numpy-e-computacao-vetorizada", {
    summary:
      "Dominar arrays multidimensionais (`ndarray`), tipos numéricos (`dtype`), indexação booleana, broadcasting e operações de álgebra linear no NumPy para substituir laços lentos em Python puro por computação vetorizada.",
    why: "Laços `for` em Python puro interpretam cada operação escalar individualmente e travam assim que a base passa de algumas dezenas de milhares de linhas. O NumPy executa blocos contíguos em C/Fortran e forma a espinha dorsal sobre a qual scikit-learn, SciPy, pandas e PyTorch operam.",
    subtopics: [
      {
        id: "dt-numpy-e-computacao-vetorizada--ndarray-memoria-e-dtype",
        text: "Estrutura do `ndarray`: bloco contíguo em memória com tipo homogêneo (`float64`, `float32`, `int32`, `bool`), forma (`shape`) e passos (`strides`); escolher `dtype` errado causa truncamento silencioso (como gravar `0.7` em array `int64`) ou estouro de inteiro",
      },
      {
        id: "dt-numpy-e-computacao-vetorizada--vetorizacao-versus-lacos",
        text: "Vetorização de operações elemento a elemento e reduções (`sum`, `mean`, `std`, `argmin`, `argmax`) ao longo de eixos explícitos (`axis=0` por coluna, `axis=1` por linha): código mais curto e ordens de grandeza mais rápido do que laços Python",
      },
      {
        id: "dt-numpy-e-computacao-vetorizada--regras-de-broadcasting",
        text: "Broadcasting (alinhamento da direita para a esquerda): duas dimensões são compatíveis quando são iguais ou uma delas vale `1`; permite subtrair a média de cada coluna `X - X.mean(axis=0)` sem copiar vetores, mas um `shape` `(n,)` somado a `(n, 1)` produz acidentalmente uma matriz `(n, n)`",
      },
      {
        id: "dt-numpy-e-computacao-vetorizada--views-versus-copias",
        text: "Fatiamento básico retorna visão (`view`) compartilhando a mesma memória do array original; indexação avançada (máscaras booleanas ou listas de índices) retorna cópia; alterar uma visão sem `.copy()` modifica os dados de origem silenciosamente",
      },
      {
        id: "dt-numpy-e-computacao-vetorizada--indexacao-booleana-e-where",
        text: "Filtragem e lógica condicional vetorizada: máscaras com `&`, `|` e `~` (sempre com parênteses em cada condição), `np.where(cond, a, b)` e `np.clip` para limpar leituras extremas de sensores sem laços",
      },
      {
        id: "dt-numpy-e-computacao-vetorizada--algebra-linear-e-einsum",
        text: "Operador `@` para produto matricial, `np.linalg.solve` para sistemas lineares e `np.einsum` para expressar contrações de índices (como distâncias em lote ou produtos internos linha a linha) com clareza",
      },
      {
        id: "dt-numpy-e-computacao-vetorizada--tratamento-nan-vetorizado",
        text: "Propagação de `np.nan`: `np.mean` devolve `nan` se houver um único valor ausente; usar `np.nanmean`, `np.nanstd` e `np.isnan` quando os dados contêm lacunas conhecidas",
      },
      {
        id: "dt-numpy-e-computacao-vetorizada--gerador-aleatorio-moderno",
        text: "API moderna de aleatoriedade `rng = np.random.default_rng(42)`: substitui o estado global legado `np.random.seed`, oferece melhor qualidade estatística e isola sorteios entre módulos de experimento",
      },
    ],
    tools: [
      "NumPy (`ndarray`, `np.linalg`, `np.random.default_rng`)",
      "`time.perf_counter` para medir ganho real de tempo entre laço Python e versão vetorizada",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "NumPy Docs: Absolute Beginners Guide",
        url: "https://numpy.org/doc/stable/user/absolute_beginners.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NumPy Docs: Broadcasting (regras oficiais e exemplos)",
        url: "https://numpy.org/doc/stable/user/basics.broadcasting.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Scientific Python Lectures: NumPy Arrays e Operações",
        url: "https://lectures.scientific-python.org/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NumPy Docs: Indexing on ndarrays (views vs copies)",
        url: "https://numpy.org/doc/stable/user/basics.indexing.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Desenhe os `shapes` de entrada e saída no papel antes de vetorizar um cálculo. Use a IA para traduzir um laço duplo em expressão vetorizada ou `einsum`, mas valide sempre comparando a saída contra a versão em laço com `np.allclose`.",
      prompt:
        "Converta o laço Python abaixo para NumPy vetorizado explicando o alinhamento de dimensões.\n\nCódigo original em Python puro:\n```python\n[cole o laço com shapes de entrada, sem dados pessoais]\n```\n\nTarefa:\n1. Escreva a versão vetorizada usando broadcasting ou `np.einsum` e anote o `shape` de cada passo intermediário.\n2. Aponte se há risco de criar matriz `(n, n)` acidental por broadcasting entre `(n,)` e `(n, 1)`.\n3. Indique se a operação gera cópia ou visão e escreva um teste com `np.allclose` comparando as duas versões.",
    },
    challenge:
      "Gere com `np.random.default_rng(42)` uma matriz `X` `(2000, 12)` simulando leituras climáticas padronizadas da Rede Serra Clara e um vetor de 5 protótipos `(5, 12)`. Calcule a matriz de distâncias euclidianas `(2000, 5)` primeiro com laços em Python puro e depois de forma 100 por cento vetorizada com broadcasting no NumPy. Comprove igualdade com `np.allclose` e meça o ganho de tempo com `time.perf_counter`.",
    mastery: [
      "Reescreve cálculos numéricos com laços em expressões vetorizadas usando `axis`, máscaras booleanas e `np.where`.",
      "Prevê o `shape` resultante de operações de broadcasting e detecta expansões acidentais `(n, n)`.",
      "Distingue visões (`view`) de cópias ao fatiar arrays, evitando mutação involuntária.",
      "Usa `np.random.default_rng` e `np.nan*` corretamente em rotinas de modelagem reproduzíveis.",
    ],
    selfCheck: [
      {
        question:
          "Você tem `y_real` com shape `(1000,)` e `y_pred` retornado por um modelo com shape `(1000, 1)`. O que acontece ao calcular `erro = y_real - y_pred`?",
        answer:
          "Pelas regras de broadcasting, `(1000,)` é alinhado à direita como `(1, 1000)` e combinado com `(1000, 1)`, produzindo silenciosamente uma matriz `(1000, 1000)` com 1 milhão de diferenças cruzadas em vez de 1.000 resíduos. Sempre garanta shapes idênticos (por exemplo com `.ravel()` ou asserção `assert y_real.shape == y_pred.shape`).",
      },
      {
        question:
          "Por que `sub = arr[:10]; sub[:] = 0` altera também `arr` no NumPy, enquanto `sub = arr[arr > 0]; sub[:] = 0` não altera?",
        answer:
          "Fatiamento simples (`[:10]`) cria uma visão (`view`) que aponta para o mesmo buffer de memória de `arr`. Já indexação booleana (`arr[arr > 0]`) sempre aloca um novo array em memória (cópia). Quando quiser modificar um recorte sem afetar o original, chame `.copy()` explicitamente.",
      },
    ],
  }),

  defineTopic("dt-pandas-e-polars-para-modelagem", {
    summary:
      "Preparar matrizes de atributos com pandas e Polars controlando tipos numéricos, consumo de memória, junções sem duplicação e fluxos declarativos e reproduzíveis para conjuntos de treino.",
    why: "Grande parte dos erros de modelagem em tabelas vem de tipos inferidos errados, cópias encadeadas que não aplicam alterações, junções que multiplicam linhas ou scripts que estouram a memória RAM. Dominar pandas com disciplina e Polars com execução preguiçosa transforma preparação de dados em código rápido e confiável.",
    subtopics: [
      {
        id: "dt-pandas-e-polars-para-modelagem--dtypes-e-memoria",
        text: "Controle rigoroso de tipos (`dtype`): evitar colunas `object` misturando texto e número; converter categorias repetitivas para `category`, inteiros e floats para `int32`/`float32` quando a precisão permitir, reduzindo consumo de RAM",
      },
      {
        id: "dt-pandas-e-polars-para-modelagem--datas-e-coercao-segura",
        text: "Conversão explícita de datas (`pd.to_datetime(..., format=..., errors='raise')` ou Polars `str.to_datetime`): nunca confiar em inferência silenciosa que troca dia por mês ou transforma erros em `NaT` sem contagem",
      },
      {
        id: "dt-pandas-e-polars-para-modelagem--copy-on-write-e-encadeamento",
        text: "Evitar atribuição encadeada (`df[mask]['col'] = x`) no pandas: usar sempre `.loc[mask, 'col'] = x` e encadeamento funcional (`.assign`, `.pipe`) para deixar cada etapa de preparação explícita e sem efeitos colaterais",
      },
      {
        id: "dt-pandas-e-polars-para-modelagem--merge-com-validacao-de-cardinalidade",
        text: "Junções blindadas com `validate='many_to_one'` ou `'one_to_one'` no `pd.merge` (e `validate` no Polars): faz o código lançar erro imediato se uma tabela auxiliar tiver chave duplicada em vez de multiplicar linhas do treino silenciosamente",
      },
      {
        id: "dt-pandas-e-polars-para-modelagem--janelas-e-agregacoes-por-grupo",
        text: "Agregações por entidade e janelas deslizantes (`groupby().rolling()`, `shift(1)`): calcular médias móveis e defasagens dentro de cada talhão respeitando ordenação temporal estrita antes de chamar `shift`",
      },
      {
        id: "dt-pandas-e-polars-para-modelagem--polars-expressoes-e-lazyframe",
        text: "Polars e execução preguiçosa (`LazyFrame` com `scan_parquet`/`scan_csv` e `.collect()`): o otimizador aplica empurrão de filtros (predicate pushdown) e seleção de colunas antes de carregar tudo em memória, executando em paralelo em múltiplos núcleos",
      },
      {
        id: "dt-pandas-e-polars-para-modelagem--formato-parquet-para-treino",
        text: "Trocar CSV por Parquet em etapas intermediárias de modelagem: preserva tipos exatos (datas, inteiros, categorias, nulos), ocupa menos espaço em disco e carrega apenas as colunas necessárias para o experimento",
      },
      {
        id: "dt-pandas-e-polars-para-modelagem--extracao-limpa-para-numpy",
        text: "Entregar matrizes limpas para modelagem: checar ausência de infinitos, conferir nomes e ordem das colunas de atributos (`feature_cols`) e separar `X` e `y` sem deixar colunas de identificador ou alvo vazando na matriz",
      },
    ],
    tools: [
      "pandas (com atenção a `dtypes`, `.loc`, `.assign` e `merge(validate=...)`)",
      "Polars (`DataFrame`, `LazyFrame`, `pl.col`, `scan_parquet`)",
      "Apache Parquet (`pyarrow`) para tabelas intermediárias tipadas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "pandas Docs: User Guide Oficial",
        url: "https://pandas.pydata.org/docs/user_guide/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas Docs: Scaling to large datasets (memória, dtypes e chunks)",
        url: "https://pandas.pydata.org/docs/user_guide/scale.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Polars Docs: User Guide (Expressões e Lazy API)",
        url: "https://docs.pola.rs/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "pandas Docs: Merge, join, concatenate and compare (`validate`)",
        url: "https://pandas.pydata.org/docs/user_guide/merging.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Defina primeiro o esquema esperado da tabela final (colunas, tipos, chave única e número de linhas). Use a IA para traduzir um fluxo pandas para expressões Polars `LazyFrame`, mas confira linha a linha se a ordenação e os nulos se comportam igual.",
      prompt:
        "Revise o código abaixo de preparação de tabela de treino em pandas e proponha a versão equivalente em Polars `LazyFrame`.\n\nCódigo pandas:\n```python\n[cole o trecho de leitura, merge e rolling sem dados pessoais]\n```\n\nTarefa:\n1. Aponte qualquer risco de duplicação no `merge`, vazamento no `rolling`/`shift` ou perda de tipo em datas/nulos.\n2. Escreva o equivalente em Polars usando `scan_parquet`, expressões `pl.col(...).over(...)` e `collect()`.\n3. Liste três asserções automáticas para conferir que os dois DataFrames geram os mesmos números.",
    },
    challenge:
      "Gere um arquivo Parquet sintético com 200.000 leituras horárias de 20 talhões da Rede Serra Clara e uma tabela auxiliar de altitude por talhão. Implemente o mesmo pipeline de preparação (junção validada `many_to_one`, ordenação por `(talhao_id, ts)`, média móvel das últimas 24 horas sem incluir a hora atual e exportação para Parquet) em pandas e em Polars `LazyFrame`. Compare tempo de execução, pico de memória e confirme com `np.allclose` que as colunas numéricas finais coincidem.",
    mastery: [
      "Controla `dtypes`, datas e memória no pandas evitando atribuição encadeada e conversões silenciosas.",
      "Protege junções com `validate` e verifica cardinalidade antes e depois de cada etapa.",
      "Constrói fluxos declarativos em Polars usando expressões e `LazyFrame` sobre arquivos Parquet.",
      "Prepara matrizes de atributos com janelas passadas por grupo sem vazar observações futuras.",
    ],
    selfCheck: [
      {
        question:
          "Você ordenou o DataFrame apenas por `ts` e aplicou `df.groupby('talhao_id')['temp'].shift(1)` — funcionou bem. Mas o que acontece se o DataFrame não estiver ordenado por tempo antes do `shift(1)`?",
        answer:
          "`shift(1)` desloca pela ordem física das linhas dentro de cada grupo, não pelo relógio. Se as linhas chegarem fora de ordem cronológica, `shift(1)` pode puxar uma leitura do futuro para a linha atual, introduzindo vazamento temporal silencioso. Sempre ordene explicitamente por `(entidade, ts)` antes de qualquer `shift` ou `rolling`.",
      },
      {
        question:
          "Qual vantagem prática o `LazyFrame` do Polars oferece sobre o modo imediato (eager) ao ler uma tabela de 50 colunas quando o modelo só usa 6?",
        answer:
          "No modo `LazyFrame` (`scan_parquet`), o Polars analisa a consulta inteira antes de executar e lê do disco apenas as 6 colunas e os blocos que passam pelos filtros, economizando leitura de disco, RAM e tempo de CPU.",
      },
    ],
  }),

  defineTopic("dt-visualizacao-diagnostica-de-modelos", {
    summary:
      "Usar gráficos técnicos em Matplotlib e Seaborn como instrumentos de depuração científica: diagnosticar resíduos, distribuições condicionais, QQ-plots, curvas de validação e fronteiras de decisão antes de confiar em métricas resumidas.",
    why: "Métricas agregadas como RMSE ou acurácia escondem falhas graves: um modelo pode ter erro médio baixo enquanto erra sistematicamente em temperaturas negativas ou em um talhão específico. Visualização diagnóstica expõe não linearidades, heterocedasticidade e regiões de falha em segundos.",
    subtopics: [
      {
        id: "dt-visualizacao-diagnostica-de-modelos--api-orientada-a-objetos",
        text: "API orientada a objetos do Matplotlib (`fig, ax = plt.subplots()`): controlar painéis múltiplos, escalas compartilhadas (`sharex`/`sharey`), anotações e exportação reproduzível sem depender do estado global de `plt`",
      },
      {
        id: "dt-visualizacao-diagnostica-de-modelos--distribuicoes-e-armadilhas-histograma",
        text: "Inspecionar distribuições com histogramas, curvas ECDF (função de distribuição acumulada empírica) e boxplots/stripplots: histogramas mudam drasticamente conforme o número de barras (`bins`), enquanto a ECDF mostra todos os pontos sem arbitrariedade",
      },
      {
        id: "dt-visualizacao-diagnostica-de-modelos--residuos-versus-previsto",
        text: "Gráfico de resíduos (`y - y_hat`) contra valores previstos (`y_hat`): padrão em curva denuncia não linearidade não modelada; formato de funil revela variância crescente do erro (heterocedasticidade); pontos isolados destacam outliers influentes",
      },
      {
        id: "dt-visualizacao-diagnostica-de-modelos--qq-plot-e-caudas",
        text: "QQ-plot (Quantile-Quantile) dos resíduos: compara quantis observados contra uma distribuição de referência (como a Normal), revelando caudas pesadas ou assimetria que histogramas pequenos disfarçam",
      },
      {
        id: "dt-visualizacao-diagnostica-de-modelos--distribuicoes-condicionais-por-classe",
        text: "Comparar distribuições condicionais de atributos entre classes (por exemplo, temperatura às 18h em noites com geada versus sem geada usando Seaborn `kdeplot`/`ecdfplot` e `hue`) para avaliar separabilidade real antes de modelar",
      },
      {
        id: "dt-visualizacao-diagnostica-de-modelos--curvas-de-validacao-e-treino",
        text: "Traçar curvas de erro de treino e validação juntas com faixa de dispersão entre folds: diagnostica visualmente subajuste, sobreajuste e instabilidade de hiperparâmetros",
      },
      {
        id: "dt-visualizacao-diagnostica-de-modelos--fronteiras-e-calibracao",
        text: "Visualizar superfícies de decisão em 2D (malha `meshgrid` + `contourf`) para intuição geométrica de classificadores e diagramas de confiabilidade (probabilidade prevista versus frequência observada) para checar calibração",
      },
      {
        id: "dt-visualizacao-diagnostica-de-modelos--honestidade-visual-em-diagnostico",
        text: "Disciplina visual em diagnóstico: fixar mesma escala de eixo ao comparar dois modelos lado a lado, usar transparência (`alpha`) ou `hexbin` quando há sobreposição densa de pontos e incluir unidade de medida em todos os eixos",
      },
    ],
    tools: [
      "Matplotlib (`pyplot`, interface `Figure`/`Axes`)",
      "Seaborn (`ecdfplot`, `scatterplot`, `residplot`, `FacetGrid`)",
      "`scipy.stats.probplot` para QQ-plots",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Matplotlib Docs: Tutorials (arquitetura Figure/Axes)",
        url: "https://matplotlib.org/stable/tutorials/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Matplotlib Docs: Plot Types (referência rápida de gráficos)",
        url: "https://matplotlib.org/stable/plot_types/index.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Seaborn Docs: Visualizing distributions of data",
        url: "https://seaborn.pydata.org/tutorial/distributions.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "Seaborn Docs: Visualizing regression models e resíduos",
        url: "https://seaborn.pydata.org/tutorial/regression.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Escolha primeiro qual hipótese técnica o gráfico precisa testar (não linearidade, cauda pesada, sobreposição de classes). Peça à IA ajuda para ajustar o código Matplotlib/Seaborn de múltiplos painéis, mas faça você mesmo a leitura crítica do padrão que apareceu na figura.",
      prompt:
        "Escreva um painel diagnóstico de 2x2 gráficos usando a API orientada a objetos do Matplotlib (`fig, axes = plt.subplots(2, 2)`) para auditar um modelo de regressão.\n\nDados disponíveis (arrays NumPy, sem dados pessoais): `y_val`, `y_pred`, `residuos = y_val - y_pred` e `estacao_id` da Rede Serra Clara.\n\nPainéis desejados:\n1. Previsto versus real com linha identidade `y = x` e mesmos limites nos dois eixos.\n2. Resíduos versus previsto com linha horizontal em zero e transparência `alpha`.\n3. ECDF dos resíduos absolutos por estação.\n4. QQ-plot dos resíduos com `scipy.stats.probplot`.\n\nAo final, explique qual padrão visual em cada painel indicaria um problema específico no modelo.",
    },
    challenge:
      "Gere dois conjuntos sintéticos da Rede Serra Clara: um com relação linear e ruído constante, e outro com relação quadrática oculta e variância crescendo com a temperatura. Ajuste uma regressão linear simples em ambos e produza, com `fig, axes = plt.subplots(...)`, uma figura salvando em PNG os gráficos de resíduos versus previsto e QQ-plot lado a lado com mesma escala. Escreva abaixo da figura o diagnóstico de três linhas explicando o que os gráficos revelam que o RMSE sozinho escondeu.",
    mastery: [
      "Constrói painéis diagnósticos reproduzíveis usando a interface `Figure`/`Axes` do Matplotlib e funções do Seaborn.",
      "Identifica não linearidade, heterocedasticidade e outliers em gráficos de resíduos versus previsto.",
      "Usa ECDF e QQ-plots para diagnosticar assimetria e caudas pesadas sem depender de escolhas arbitrárias de bins.",
      "Mantém escalas comparáveis e controla sobreposição de pontos ao confrontar modelos ou subgrupos.",
    ],
    selfCheck: [
      {
        question:
          "Ao plotar resíduos (`y - y_hat`) contra `y_hat`, os pontos formam um arco claro em formato de U invertido, embora a média dos resíduos seja zero. O que isso indica?",
        answer:
          "Indica que há uma relação não linear relevante entre as entradas e o alvo que o modelo linear não capturou. O modelo superestima nas pontas e subestima no centro (ou vice-versa), cancelando os sinais na média global enquanto mantém erro sistemático alto.",
      },
      {
        question:
          "Por que a ECDF (função de distribuição acumulada empírica) costuma ser mais confiável do que um histograma ou curva KDE ao comparar distribuições de duas classes com amostras pequenas?",
        answer:
          "Histogramas dependem da largura e posição das barras, e curvas KDE dependem da largura de banda (`bandwidth`) e podem vazar probabilidade para valores fisicamente impossíveis (como umidade negativa). A ECDF exibe cada observação diretamente sem suavização artificial, facilitando ler medianas, percentis e diferenças entre grupos.",
      },
    ],
  }),
];
