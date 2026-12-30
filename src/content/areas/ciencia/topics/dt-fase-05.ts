import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_05: Topic[] = [
  defineTopic("dt-regressao-linear-e-regularizacao", {
    summary:
      "Ajustar modelos lineares por mínimos quadrados ordinários (OLS), inspecionar resíduos e colinearidade e aplicar regularização Ridge, Lasso e ElasticNet para conter a variância dos coeficientes.",
    why: "Modelos lineares regularizados servem como linha de base rápida, interpretável e competitiva em tabelas ruidosas ou com muitas variáveis correlacionadas. Sem entender colinearidade, resíduos e penalização L1/L2, é fácil confiar em coeficientes instáveis que invertem de sinal quando entram novas leituras da Rede Serra Clara.",
    subtopics: [
      {
        id: "dt-regressao-linear-e-regularizacao--ols-e-equacoes-normais",
        text: "Mínimos quadrados ordinários (OLS, Ordinary Least Squares): minimizar a soma dos quadrados dos resíduos, solução fechada via equações normais ou decomposição QR/SVD e quando preferir descida do gradiente em matrizes largas",
      },
      {
        id: "dt-regressao-linear-e-regularizacao--interpretacao-coeficientes",
        text: "Leitura correta de intercepto e inclinações: efeito marginal mantendo as demais covariáveis constantes, impacto da escala das unidades e por que coeficiente pequeno não significa variável irrelevante",
      },
      {
        id: "dt-regressao-linear-e-regularizacao--diagnostico-residuos",
        text: "Diagnóstico gráfico de resíduos: checar linearidade, heterocedasticidade (variância desigual ao longo das previsões), outliers e pontos de alta alavancagem (distância de Cook)",
      },
      {
        id: "dt-regressao-linear-e-regularizacao--multicolinearidade-vif",
        text: "Multicolinearidade e fator de inflação da variância (VIF, Variance Inflation Factor): por que sensores redundantes de temperatura em talhões vizinhos inflam erros padrão e desestabilizam os pesos sem derrubar o R²",
      },
      {
        id: "dt-regressao-linear-e-regularizacao--ridge-l2",
        text: "Regressão Ridge (penalização L2): encolher coeficientes proporcionalmente para estabilizar matrizes quase singulares, relação com o hiperparâmetro `alpha` e por que o intercepto fica fora da penalidade",
      },
      {
        id: "dt-regressao-linear-e-regularizacao--lasso-l1",
        text: "Regressão Lasso (penalização L1): geometria do losango que zera coeficientes exatos para seleção embutida de variáveis e limitação quando há grupos de features fortemente correlacionadas",
      },
      {
        id: "dt-regressao-linear-e-regularizacao--elasticnet",
        text: "ElasticNet: combinar penalidades L1 e L2 via `l1_ratio` para selecionar variáveis mantendo estabilidade quando múltiplas features carregam sinal parecido",
      },
      {
        id: "dt-regressao-linear-e-regularizacao--escalonamento-obrigatorio",
        text: "Escalonamento obrigatório antes da regularização: sem `StandardScaler` dentro do pipeline, variáveis em milímetros sofrem penalização diferente de variáveis em quilômetros",
      },
      {
        id: "dt-regressao-linear-e-regularizacao--escolha-alpha-cv",
        text: "Escolha do grau de regularização via `RidgeCV`, `LassoCV` e `ElasticNetCV`: traçar caminhos de regularização (regularization paths) e evitar ajustar `alpha` olhando para o conjunto de teste",
      },
    ],
    tools: [
      "scikit-learn (`LinearRegression`, `Ridge`, `Lasso`, `ElasticNet`, `RidgeCV`, `LassoCV`)",
      "statsmodels (`OLS`, tabela de sumário estatístico e `variance_inflation_factor`)",
      "Matplotlib e Seaborn para gráficos de resíduos, alavancagem e caminhos de coeficientes",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Linear Models (OLS, Ridge, Lasso e ElasticNet)",
        url: "https://scikit-learn.org/stable/modules/linear_model.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "statsmodels: Linear Regression e diagnósticos de OLS",
        url: "https://www.statsmodels.org/stable/regression.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
        note: "Capítulos 3 (Regressão Linear) e 6 (Seleção e Regularização).",
      },
    ],
    ai: {
      strategy:
        "Use o assistente para revisar a leitura de tabelas do statsmodels e sugerir transformações candidatas quando os resíduos mostrarem padrão curvo ou em funil. Confirme sempre VIF, resíduos e métricas fora da amostra rodando o código nos dados reais.",
      prompt:
        "Audite o diagnóstico de regressão linear abaixo e indique se a regularização escolhida resolve o problema observado.\n\nAlvo e unidade de medida: [ex.: produtividade de maçã em toneladas/hectare na Rede Serra Clara].\nFeatures usadas e suas escalas: [liste variáveis e unidades; não inclua dados pessoais].\nResumo do ajuste OLS e validação cruzada:\n[cole R², MAE/RMSE de treino e validação, top 5 VIFs e descrição do gráfico de resíduos]\n\nTarefa:\n1. Diga se há sinal de multicolinearidade, heterocedasticidade ou não linearidade não capturada.\n2. Compare o que muda na prática ao passar de OLS para Ridge, Lasso e ElasticNet neste cenário.\n3. Liste três verificações de código em scikit-learn para garantir que o escalonamento não vazou estatísticas entre folds.\n\nRegras:\n- Não recomende trocar imediatamente para redes neurais ou árvores antes de esgotar o diagnóstico linear.\n- Se faltar alguma métrica para concluir, aponte exatamente qual gráfico ou cálculo devo rodar.",
    },
    challenge:
      "Monte um conjunto sintético com 600 registros de talhões da Rede Serra Clara contendo 15 variáveis agroclimáticas, sendo 6 pares fortemente correlacionados e 3 variáveis de ruído puro. Ajuste `LinearRegression`, `RidgeCV`, `LassoCV` e `ElasticNetCV` dentro de um `Pipeline` com `StandardScaler` usando validação cruzada de 5 folds. Entregue um relatório curto comparando RMSE fora da amostra, valores de VIF antes da regularização, gráfico dos resíduos do melhor modelo e tabela mostrando quais variáveis o Lasso zerou.",
    mastery: [
      "Diagnostica heterocedasticidade, não linearidade e outliers a partir de gráficos de resíduos versus valores previstos.",
      "Calcula o VIF de variáveis correlacionadas e explica por que a multicolinearidade afeta coeficientes sem destruir a previsão no treino.",
      "Implementa Ridge, Lasso e ElasticNet dentro de um pipeline com escalonamento sem vazar média e desvio padrão entre folds.",
      "Justifica a escolha entre penalidade L1, L2 ou mista comparando erro de validação e estabilidade dos pesos.",
    ],
    selfCheck: [
      {
        question:
          "Por que aplicar `Ridge` sem padronizar as features distorce a penalização dos coeficientes?",
        answer:
          "A penalidade L2 soma os quadrados dos coeficientes (`alpha * soma(w_j^2)`). Uma feature medida em metros tem coeficiente mil vezes maior do que a mesma feature medida em milímetros para produzir o mesmo efeito na previsão. Sem escalonamento, o Ridge penaliza de forma desproporcional variáveis com unidades pequenas, alterando a solução dependendo apenas da unidade escolhida.",
      },
      {
        question:
          "Se o `Lasso` zerou o coeficiente de uma variável climática, isso prova que ela não tem relação com a safra?",
        answer:
          "Não. Quando duas ou mais variáveis são fortemente correlacionadas, o Lasso tende a manter uma delas e zerar as outras de forma instável entre amostras. Coeficiente zerado indica redundância preditiva condicional às demais variáveis do modelo, não ausência de relação física ou causal.",
      },
      {
        question:
          "Por que o termo de intercepto (`beta_0`) normalmente não entra na soma de penalização do Ridge e do Lasso?",
        answer:
          "Penalizar o intercepto empurraria todas as previsões na direção de zero, tornando o modelo sensível ao deslocamento da média do alvo. Com features centralizadas, o intercepto estima a média do alvo e deve ficar livre para não introduzir viés sistemático nas previsões.",
      },
    ],
  }),

  defineTopic("dt-regressao-logistica-e-probabilidades", {
    summary:
      "Modelar probabilidades de eventos binários e multiclasse com regressão logística, entendendo função sigmoide, log-odds, perda de entropia cruzada e regularização.",
    why: "Muitos problemas de classificação em produção precisam de probabilidades bem comportadas e coeficientes auditáveis antes de partir para modelos complexos. A regressão logística oferece uma fronteira linear clara, convergente e fácil de regularizar, além de ser a base direta da camada de saída de redes neurais de classificação.",
    subtopics: [
      {
        id: "dt-regressao-logistica-e-probabilidades--sigmoide-e-log-odds",
        text: "Função sigmoide (logística) e log-odds (logito): como mapear uma combinação linear irrestrita para o intervalo `(0, 1)` e por que regressão linear comum falha para alvos binários",
      },
      {
        id: "dt-regressao-logistica-e-probabilidades--entropia-cruzada-mle",
        text: "Perda de entropia cruzada binária (binary cross-entropy / log-loss): derivação via máxima verossimilhança de Bernoulli, convexidade da função objetivo e punição severa a erros confiantes",
      },
      {
        id: "dt-regressao-logistica-e-probabilidades--interpretacao-odds-ratio",
        text: "Interpretação de coeficientes em razão de chances (odds ratio, `exp(beta)`): cuidado ao confundir razão de chances com razão de probabilidades quando o evento não é raro",
      },
      {
        id: "dt-regressao-logistica-e-probabilidades--regularizacao-c-l1-l2",
        text: "Regularização no `LogisticRegression` do scikit-learn: o papel inverso do parâmetro `C` (quanto menor `C`, maior a penalidade), separação quase completa e escolha de solucionadores (`lbfgs`, `saga`)",
      },
      {
        id: "dt-regressao-logistica-e-probabilidades--multiclasse-softmax-ovr",
        text: "Classificação multiclasse: regressão logística multinomial (função softmax e entropia cruzada categórica) versus estratégia um-contra-todos (One-vs-Rest)",
      },
      {
        id: "dt-regressao-logistica-e-probabilidades--fronteira-linear-e-interacoes",
        text: "Fronteira de decisão linear no espaço de atributos: quando criar termos polinomiais, splines ou interações explícitas para capturar relações não lineares mantendo interpretabilidade",
      },
      {
        id: "dt-regressao-logistica-e-probabilidades--limiar-vs-probabilidade",
        text: "Separação entre estimar `predict_proba` e decidir a classe: por que o corte padrão de `0.5` em `predict` raramente corresponde ao melhor ponto operacional em alertas de risco",
      },
      {
        id: "dt-regressao-logistica-e-probabilidades--convergencia-e-escala",
        text: "Convergência numérica: por que `ConvergenceWarning` aparece com atributos em escalas muito distintas e como resolver com padronização e ajuste de `max_iter`",
      },
    ],
    tools: [
      "scikit-learn (`LogisticRegression`, `LogisticRegressionCV`, `log_loss`)",
      "statsmodels (`Logit` para intervalos de confiança e testes de razão de verossimilhança)",
      "NumPy e Matplotlib para inspecionar curvas sigmoides e fronteiras de decisão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Logistic Regression",
        url: "https://scikit-learn.org/stable/modules/linear_model.html#logistic-regression",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Stanford CS229: Lecture Notes (Classification and Logistic Regression)",
        url: "https://cs229.stanford.edu/main_notes.pdf",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
        note: "Capítulo 4 (Classificação e Regressão Logística).",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para traduzir coeficientes em log-odds para cenários concretos de razão de chances e revisar se há risco de separação perfeita nos dados. Sempre confira os números calculando `exp(coef)` e a log-loss no seu script.",
      prompt:
        "Revise o modelo de regressão logística abaixo e ajude a interpretar coeficientes e alertas de treino.\n\nProblema: [ex.: prever ocorrência de geada severa na madrugada seguinte nos talhões da Rede Serra Clara].\nConfiguração no scikit-learn: [solucionador, penalidade, valor de C, escalonamento].\nSaída observada:\n[cole tabela de coeficientes, log-loss de treino/validação e eventuais avisos de convergência; sem dados pessoais]\n\nTarefa:\n1. Converta os três maiores coeficientes em odds ratio e explique o significado prático em uma frase cada.\n2. Aponte se há indício de separação perfeita, colinearidade ou falta de escalonamento.\n3. Proponha dois testes rápidos com termos de interação ou transformação não linear para verificar se a fronteira linear está subajustando.\n\nRegras:\n- Não confunda odds com probabilidade na explicação.\n- Baseie a resposta apenas nos números fornecidos.",
    },
    challenge:
      "Usando dados de sensores climáticos da Rede Serra Clara (temperatura mínima às 21h, umidade relativa, velocidade do vento e altitude do talhão), treine uma regressão logística regularizada para prever risco de geada e compare a perda log-loss com uma versão usando interações (`PolynomialFeatures(degree=2)`). Documente em um caderno limpo o efeito de variar `C` em escala logarítmica (`1e-3` a `1e2`), interprete as razões de chances das três variáveis principais e mostre por que o limiar `0.5` difere do ponto de melhor equilíbrio operacional.",
    mastery: [
      "Deriva a relação entre probabilidade, chance (odds), log-odds e função sigmoide.",
      "Explica por que a entropia cruzada penaliza muito mais um erro confiante do que um erro próximo de 0.5.",
      "Ajusta regressão logística binária e multinomial no scikit-learn controlando escalonamento, parâmetro `C` e convergência.",
      "Interpreta coeficientes via `exp(beta)` sem confundir aumento de chance com aumento linear de probabilidade.",
    ],
    selfCheck: [
      {
        question:
          "No `LogisticRegression` do scikit-learn, o que acontece quando você reduz `C` de `10.0` para `0.01`?",
        answer:
          "O parâmetro `C` é o inverso da força de regularização (`1 / lambda`). Reduzir `C` de `10.0` para `0.01` aumenta fortemente a penalidade sobre os pesos, encolhendo os coeficientes na direção de zero, reduzindo variância e podendo levar ao subajuste se ficar pequeno demais.",
      },
      {
        question:
          "O que significa separação completa em regressão logística sem regularização e o que ela causa nos coeficientes?",
        answer:
          "Separação completa ocorre quando uma combinação linear das features separa perfeitamente as classes no treino. Sem regularização, a máxima verossimilhança empurra os coeficientes para infinito (positivo ou negativo) tentando levar as probabilidades previstas exatamente a 0 e 1, o que impede a convergência e gera previsões extremas fora da amostra.",
      },
    ],
  }),

  defineTopic("dt-vies-variancia-e-curvas-de-aprendizado", {
    summary:
      "Diagnosticar subajuste e sobreajuste por meio da decomposição viés-variância, curvas de aprendizado e curvas de validação antes de gastar tempo trocando algoritmos.",
    why: "Coletar mais dados não conserta um modelo com viés alto, e aumentar a complexidade só piora um modelo com variância alta. Ler curvas de aprendizado e validação transforma tentativas aleatórias em decisões objetivas de modelagem.",
    subtopics: [
      {
        id: "dt-vies-variancia-e-curvas-de-aprendizado--decomposicao-erro",
        text: "Decomposição do erro esperado quadrático em viés ao quadrado, variância e erro irredutível (ruído inerente aos sensores e fenômenos não observados)",
      },
      {
        id: "dt-vies-variancia-e-curvas-de-aprendizado--subajuste-vs-sobreajuste",
        text: "Sintomas práticos de subajuste (alto erro no treino e na validação) versus sobreajuste (erro muito baixo no treino e lacuna larga na validação)",
      },
      {
        id: "dt-vies-variancia-e-curvas-de-aprendizado--curva-de-aprendizado",
        text: "Curvas de aprendizado (`learning_curve`): plotar erro de treino e validação conforme o tamanho da amostra cresce para saber se coletar mais registros trará ganho real",
      },
      {
        id: "dt-vies-variancia-e-curvas-de-aprendizado--curva-de-validacao",
        text: "Curvas de validação (`validation_curve`): variar um único hiperparâmetro de complexidade (grau polinomial, profundidade de árvore, `alpha`) para localizar a região de equilíbrio",
      },
      {
        id: "dt-vies-variancia-e-curvas-de-aprendizado--acoes-por-diagnostico",
        text: "Matriz de ações corretivas: reduzir viés (novas features, menos regularização, família mais flexível) versus reduzir variância (mais dados, mais regularização, poda, menos features ruidosas, ensembles)",
      },
      {
        id: "dt-vies-variancia-e-curvas-de-aprendizado--piso-de-erro-irredutivel",
        text: "Estimar o erro irredutível (erro de Bayes aproximado): usar concordância entre especialistas, ruído de calibração de sensores ou linha de base simples para saber quando parar de otimizar",
      },
      {
        id: "dt-vies-variancia-e-curvas-de-aprendizado--custo-de-features-ruidosas",
        text: "Efeito da dimensionalidade na variância: por que acrescentar dezenas de variáveis pouco informativas pode zerar o erro no treino enquanto degrada a generalização",
      },
      {
        id: "dt-vies-variancia-e-curvas-de-aprendizado--variabilidade-entre-folds",
        text: "Ler a faixa de desvio padrão entre folds nas curvas: quando a incerteza da própria estimativa de validação é maior que a diferença entre dois modelos candidatos",
      },
    ],
    tools: [
      "scikit-learn (`learning_curve`, `validation_curve`, `LearningCurveDisplay`, `ValidationCurveDisplay`)",
      "NumPy para simulações controladas de viés e variância em múltiplas amostras sintéticas",
      "Matplotlib para curvas com bandas de desvio padrão",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Validation curves and learning curves",
        url: "https://scikit-learn.org/stable/modules/learning_curve.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
        note: "Capítulo 2 (Trade-off Viés-Variância e precisão preditiva).",
      },
      {
        kind: "curso",
        title: "Google Machine Learning Crash Course: Generalization and Overfitting",
        url: "https://developers.google.com/machine-learning/crash-course",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para estruturar hipóteses de diagnóstico a partir dos números das curvas de treino e validação, mas exija que ela classifique o gargalo entre viés, variância ou ruído antes de sugerir qualquer mudança de modelo.",
      prompt:
        "Analise os pontos da curva de aprendizado abaixo e diga qual é o gargalo dominante.\n\nProblema e métrica: [ex.: regressão de evapotranspiração na Rede Serra Clara, métrica RMSE em mm/dia].\nLinha de base simples: [valor].\nCurva de aprendizado (tamanho_treino | erro_treino | erro_validacao ± desvio):\n[cole de 5 a 8 linhas de medição; sem dados pessoais]\n\nTarefa:\n1. Classifique o comportamento atual como predominância de viés alto, variância alta ou proximidade do ruído irredutível, justificando pelos números.\n2. Diga se coletar o dobro de dados tem boa chance de reduzir o erro de validação neste caso.\n3. Liste três experimentos ordenados do mais barato ao mais caro para testar a hipótese.\n\nRegras:\n- Não sugira hiperparâmetros sem explicar qual componente do erro (viés ou variância) ele move.\n- Considere a banda de desvio padrão entre folds ao julgar diferenças.",
    },
    challenge:
      "Simule 200 amostras independentes de uma curva não linear ruidosa representando a resposta térmica de um pomar da Rede Serra Clara e ajuste polinômios de graus 1, 3 e 12. Calcule numericamente viés ao quadrado, variância e erro total em cada grau. Depois gere uma curva de aprendizado (`learning_curve`) para o grau 1 e o grau 12 e redija uma página curta explicando, com base nos gráficos, por que mais dados ajudam o grau 12 mas não salvam o grau 1.",
    mastery: [
      "Explica a decomposição do erro em viés, variância e erro irredutível com um experimento reproduzível.",
      "Interpreta curvas de aprendizado para decidir entre coletar mais dados, enriquecer features ou aumentar regularização.",
      "Usa curvas de validação com bandas de desvio padrão para escolher regiões seguras de complexidade.",
      "Identifica quando a diferença entre dois modelos está dentro da variabilidade entre folds.",
    ],
    selfCheck: [
      {
        question:
          "Na curva de aprendizado, o erro de treino e o erro de validação convergem rapidamente para um platô alto e quase colado. Coletar dez vezes mais linhas resolve o problema?",
        answer:
          "Em geral não. Curvas que convergem juntas em um erro alto indicam subajuste (viés alto): o modelo não tem capacidade ou features suficientes para representar o padrão. Mais linhas semelhantes apenas estimam com mais precisão o mesmo modelo limitado; é preciso adicionar atributos informativos, reduzir regularização ou usar uma família mais flexível.",
      },
      {
        question:
          "Por que reduzir o erro no treino quase a zero costuma ser um sinal de alerta e não de sucesso?",
        answer:
          "Todo conjunto de dados real contém erro irredutível (ruído de medição ou fatores não observados). Um modelo que zera o erro no treino memorizou esse ruído junto com o sinal, inflando a variância e piorando o desempenho em observações novas.",
      },
    ],
  }),

  defineTopic("dt-arvores-de-decisao-e-knn", {
    summary:
      "Dominar três famílias clássicas com geometrias distintas — árvores de decisão, k-vizinhos mais próximos (k-NN) e máquinas de vetores de suporte (SVM) — sabendo quando cada fronteira brilha ou quebra.",
    why: "Antes de empilhar centenas de árvores em ensembles, é indispensável entender como uma única árvore particiona o espaço, por que modelos baseados em distância sofrem em alta dimensão e como margens máximas com kernels operam em conjuntos médios e bem escalonados.",
    subtopics: [
      {
        id: "dt-arvores-de-decisao-e-knn--criterios-divisao",
        text: "Critérios de divisão em árvores CART: impureza de Gini e entropia para classificação, redução de variância (MSE/MAE) para regressão e escolha gulosa de cortes por eixo",
      },
      {
        id: "dt-arvores-de-decisao-e-knn--poda-e-complexidade",
        text: "Controle de crescimento e poda em árvores: `max_depth`, `min_samples_leaf`, `min_impurity_decrease` e poda por custo-complexidade (`ccp_alpha`) para conter a variância alta de árvores profundas",
      },
      {
        id: "dt-arvores-de-decisao-e-knn--fronteiras-e-extrapolacao",
        text: "Limites estruturais das árvores: fronteiras em escada paralelas aos eixos, insensibilidade a transformações monotônicas de escala e incapacidade de extrapolar tendências fora do intervalo visto no treino",
      },
      {
        id: "dt-arvores-de-decisao-e-knn--knn-distancias-e-k",
        text: "k-vizinhos mais próximos (k-NN, k-Nearest Neighbors): escolha de `k`, ponderação por distância, métricas euclidiana versus Manhattan e custo computacional de busca na inferência",
      },
      {
        id: "dt-arvores-de-decisao-e-knn--maldicao-dimensionalidade",
        text: "Maldição da dimensionalidade em k-NN: em muitas dimensões as distâncias entre pontos se concentram e vizinhos deixam de ser locais; sensibilidade extrema a features ruidosas e falta de escalonamento",
      },
      {
        id: "dt-arvores-de-decisao-e-knn--svm-margem-maxima",
        text: "Máquinas de vetores de suporte (SVM, Support Vector Machines): hiperplano de margem máxima, margem suave controlada por `C` e papel dos vetores de suporte na fronteira",
      },
      {
        id: "dt-arvores-de-decisao-e-knn--svm-kernels",
        text: "Truque do kernel em SVM: kernel linear, polinomial e radial (RBF, Radial Basis Function), efeito de `gamma` na localidade da fronteira e custo quadrático/cúbico em bases muito grandes",
      },
      {
        id: "dt-arvores-de-decisao-e-knn--comparacao-geometrias",
        text: "Escolher pela geometria do problema: árvores para regras retangulares e dados mistos sem escalonamento, SVM linear para alta dimensão esparsa e k-NN apenas em espaços compactos e bem escalonados",
      },
    ],
    tools: [
      "scikit-learn (`DecisionTreeClassifier`, `DecisionTreeRegressor`, `KNeighborsClassifier`, `SVC`, `LinearSVC`)",
      "scikit-learn (`plot_tree`, `cost_complexity_pruning_path`, `DecisionBoundaryDisplay`)",
      "Matplotlib para comparar fronteiras de decisão em 2D",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Decision Trees e poda por custo-complexidade",
        url: "https://scikit-learn.org/stable/modules/tree.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Support Vector Machines (SVM)",
        url: "https://scikit-learn.org/stable/modules/svm.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Nearest Neighbors (k-NN)",
        url: "https://scikit-learn.org/stable/modules/neighbors.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
        note: "Capítulos 8 (Métodos Baseados em Árvores) e 9 (Support Vector Machines).",
      },
    ],
    ai: {
      strategy:
        "Use a IA para contrastar por que uma família acertou ou falhou em uma fronteira específica e conferir a complexidade computacional esperada na inferência. Teste as fronteiras em código em vez de aceitar afirmações genéricas sobre qual algoritmo vence.",
      prompt:
        "Compare árvores de decisão, k-NN e SVM (linear e RBF) para o problema tabular descrito abaixo.\n\nDados: [nº de linhas, nº de features, proporção de variáveis numéricas/categóricas, presença de outliers ou ruído; sem dados pessoais].\nRestrições: [latência máxima de inferência, necessidade de explicação em regras].\nResultados iniciais de validação:\n[cole métricas de treino e validação de cada família]\n\nTarefa:\n1. Explique por que cada família se comportou como observado, relacionando à geometria da fronteira e à dimensionalidade.\n2. Aponte qual pré-processamento é obrigatório para k-NN e SVM mas dispensável para a árvore.\n3. Indique como podar a árvore com `ccp_alpha` e quais faixas de `C` e `gamma` fazem sentido testar no SVM RBF.\n\nRegras:\n- Destaque o custo de memória e tempo na inferência de cada modelo.\n- Não recomende k-NN se houver dezenas de features não selecionadas sem justificar redução prévia.",
    },
    challenge:
      "Em um dataset de classificação de estresse hídrico da Rede Serra Clara (2.000 leituras, 12 atributos numéricos com 4 variáveis de ruído adicionadas propositalmente), treine `DecisionTreeClassifier` (sem poda e podada via `cost_complexity_pruning_path`), `KNeighborsClassifier` (com e sem `StandardScaler`) e `SVC(kernel='rbf')`. Entregue uma tabela comparando F1 na validação cruzada, tempo de inferência em 500 amostras e dois gráficos: a curva de poda por `ccp_alpha` e a degradação do k-NN ao adicionar as features de ruído.",
    mastery: [
      "Calcula impureza de Gini e entropia em uma divisão binária e explica como a árvore escolhe o corte ótimo.",
      "Aplica poda por custo-complexidade (`ccp_alpha`) para reduzir sobreajuste em árvores de decisão.",
      "Demonstra experimentalmente o impacto da escala e de dimensões ruidosas no desempenho do k-NN.",
      "Explica o efeito de `C` e `gamma` na margem e na curvatura da fronteira de uma SVM com kernel RBF.",
    ],
    selfCheck: [
      {
        question:
          "Uma árvore de regressão foi treinada com temperaturas entre 5 °C e 30 °C e recebe uma onda de calor de 38 °C. O que ela prevê?",
        answer:
          "Ela prevê a média dos exemplos de treino que caíram na folha mais extrema (próxima de 30 °C). Como árvores retornam constantes por região retangular, elas não extrapolam tendências lineares além do intervalo observado no treino.",
      },
      {
        question:
          "Em uma SVM com kernel RBF, o que ocorre quando `gamma` é configurado com um valor muito alto?",
        answer:
          "Um `gamma` muito alto estreita a área de influência de cada vetor de suporte. A fronteira de decisão passa a contornar ilhas individuais em torno dos pontos de treino, produzindo forte sobreajuste mesmo com `C` moderado.",
      },
      {
        question:
          "Por que o k-NN costuma ser rápido no `fit` mas lento no `predict` em bases grandes?",
        answer:
          "O k-NN é um aprendiz preguiçoso (lazy learner): no `fit` ele apenas armazena ou indexa os dados de treino. Toda a conta de distância contra os exemplos armazenados acontece no momento da previsão, elevando a latência conforme o número de linhas e dimensões cresce.",
      },
    ],
  }),

  defineTopic("dt-bagging-e-random-forest", {
    summary:
      "Reduzir drasticamente a variância de árvores de decisão combinando reamostragem bootstrap (bagging) e subamostragem de features em Random Forest e ExtraTrees.",
    why: "Uma árvore profunda tem viés baixo mas muda completamente com pequenas alterações na amostra. O bagging e a Random Forest mostram como combinar estimadores instáveis e pouco correlacionados gera um modelo tabular robusto, resistente a outliers nas features e com estimativa interna out-of-bag.",
    subtopics: [
      {
        id: "dt-bagging-e-random-forest--principio-do-bagging",
        text: "Bagging (Bootstrap Aggregating): treinar múltiplos modelos em amostras com reposição e agregar por média ou voto majoritário para reduzir variância sem aumentar o viés da árvore individual",
      },
      {
        id: "dt-bagging-e-random-forest--descorrelacao-random-forest",
        text: "Por que Random Forest supera bagging puro: sortear um subconjunto aleatório de features (`max_features`) em cada divisão impede que duas ou três variáveis dominantes produzam árvores quase idênticas",
      },
      {
        id: "dt-bagging-e-random-forest--erro-out-of-bag",
        text: "Erro out-of-bag (OOB): usar os cerca de 36,8% de registros deixados fora de cada amostra bootstrap como validação gratuita em dados independentes, e por que OOB falha quando há grupos ou dependência temporal",
      },
      {
        id: "dt-bagging-e-random-forest--extratrees",
        text: "Extremely Randomized Trees (`ExtraTrees`): sortear também os limiares de corte das features para acelerar o treino e reduzir ainda mais a variância à custa de um pequeno aumento de viés",
      },
      {
        id: "dt-bagging-e-random-forest--hiperparametros-criticos",
        text: "Hiperparâmetros que realmente movem o ponteiro: `n_estimators` (estabilização sem sobreajustar por excesso de árvores), `max_features`, `min_samples_leaf` e `max_depth` para controlar tamanho do artefato",
      },
      {
        id: "dt-bagging-e-random-forest--armadilha-importancia-mdi",
        text: "Armadilha da importância por redução média de impureza (MDI, `feature_importances_`): viés sistemático a favor de variáveis contínuas ou de alta cardinalidade, mesmo quando são ruído puro",
      },
      {
        id: "dt-bagging-e-random-forest--paralelismo-e-memoria",
        text: "Custo de memória e latência: centenas de árvores sem limite de profundidade ocupam centenas de megabytes; como usar `n_jobs`, `min_samples_leaf` e `max_samples` para manter o modelo enxuto",
      },
      {
        id: "dt-bagging-e-random-forest--quando-random-forest-nao-basta",
        text: "Limites do bagging: quando o gargalo é viés alto, relações aditivas suaves ou previsão fora do intervalo de treino, boosting sequencial ou modelos lineares regularizados tendem a vencer",
      },
    ],
    tools: [
      "scikit-learn (`RandomForestClassifier`, `RandomForestRegressor`, `ExtraTreesClassifier`, `BaggingClassifier`)",
      "scikit-learn (`permutation_importance` para contrastar com `feature_importances_`)",
      "NumPy e Matplotlib para acompanhar convergência do erro OOB com `n_estimators`",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Ensemble methods (Bagging, Random Forest e ExtraTrees)",
        url: "https://scikit-learn.org/stable/modules/ensemble.html#forests-of-randomized-trees",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
        note: "Seção 8.2 (Bagging e Random Forests).",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Permutation Importance vs Random Forest Feature Importance (MDI)",
        url: "https://scikit-learn.org/stable/modules/permutation_importance.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar se o erro OOB é válido para a estrutura dos seus dados (independentes versus temporais ou agrupados) e para planejar testes de tamanho de modelo. Nunca aceite ranking de `feature_importances_` sem conferir por permutação na validação.",
      prompt:
        "Revise a configuração de Random Forest abaixo e aponte riscos de validação e custo de memória.\n\nEstrutura dos dados: [ex.: leituras diárias de 40 estações da Rede Serra Clara ao longo de 3 safras; sem dados pessoais].\nConfiguração atual: [n_estimators, max_features, max_depth, min_samples_leaf, oob_score].\nMétricas observadas: [OOB, validação cruzada, tamanho do arquivo serializado].\n\nTarefa:\n1. Diga se `oob_score=True` é confiável para esta estrutura de dados ou se vaza informação entre grupos/datas.\n2. Indique por que uma variável de alta cardinalidade pode aparecer no topo de `feature_importances_` mesmo sem poder preditivo real.\n3. Proponha ajustes em `min_samples_leaf` e `max_features` para reduzir o tamanho do artefato sem sacrificar o erro fora da amostra.\n\nRegras:\n- Não confunda aumento de `n_estimators` com causa de sobreajuste em Random Forest.\n- Justifique cada ajuste em termos de viés, variância e custo computacional.",
    },
    challenge:
      "Adicione uma coluna de números aleatórios contínuos (ruído puro) a um conjunto tabular da Rede Serra Clara e treine um `RandomForestRegressor` com `oob_score=True`. Compare o ranking de importância por impureza (`feature_importances_`) com a importância por permutação na validação, plotando também a curva do erro OOB de 10 a 300 árvores. Entregue o código e uma explicação curta de por que o ruído contínuo engana o MDI e como `min_samples_leaf` altera tanto o erro quanto o tamanho do modelo em disco.",
    mastery: [
      "Explica matematicamente por que reduzir a correlação entre árvores (`max_features`) diminui a variância do ensemble.",
      "Sabe quando o erro out-of-bag substitui um conjunto de validação e quando ele vaza informação (grupos e séries temporais).",
      "Demonstra o viés do MDI (`feature_importances_`) em variáveis contínuas ou de alta cardinalidade e usa permutação como contraprova.",
      "Ajusta profundidade, `min_samples_leaf` e `n_estimators` equilibrando erro fora da amostra e memória do artefato.",
    ],
    selfCheck: [
      {
        question:
          "Aumentar `n_estimators` de 200 para 2.000 em uma Random Forest faz o modelo sobreajustar?",
        answer:
          "Não. Em Random Forest as árvores são treinadas de forma independente sobre amostras bootstrap e agregadas por média ou voto. Mais árvores apenas reduzem a variância da média do ensemble até estabilizar em um platô; o custo de exagerar em `n_estimators` é tempo de treino, memória e latência, não sobreajuste.",
      },
      {
        question:
          "Por que o erro out-of-bag (OOB) fica artificialmente otimista em leituras horárias da mesma estação meteorológica?",
        answer:
          "O bootstrap sorteia linhas independentemente com reposição. Leituras adjacentes da mesma estação (por exemplo, 14h e 15h) são quase idênticas: uma cai no treino e a outra no conjunto OOB, vazando informação temporal e espacial que não existiria em uma safra futura.",
      },
    ],
  }),

  defineTopic("dt-gradient-boosting-xgboost-lightgbm", {
    summary:
      "Dominar árvores impulsionadas por gradiente (GBDT) com XGBoost, LightGBM e CatBoost: ajuste sequencial de resíduos, regularização de folhas, parada antecipada e trade-offs práticos em dados tabulares.",
    why: "Em problemas tabulares estruturados com relações não lineares e interações complexas, o Gradient Boosting costuma entregar o melhor equilíbrio entre acurácia, velocidade e controle. Diferente da Random Forest, porém, o boosting sobreajusta com facilidade se taxa de aprendizado, regularização e parada antecipada não forem disciplinadas.",
    subtopics: [
      {
        id: "dt-gradient-boosting-xgboost-lightgbm--boosting-por-gradiente",
        text: "Intuição de Gradient Boosting: cada nova árvore rasa aprende os pseudo-resíduos (gradiente negativo da função de perda) deixados pelo ensemble anterior, reduzindo viés passo a passo",
      },
      {
        id: "dt-gradient-boosting-xgboost-lightgbm--taxa-aprendizado-e-n-arvores",
        text: "Compromisso entre taxa de aprendizado (`learning_rate` / `eta`) e número de iterações (`n_estimators`): passos menores exigem mais árvores mas generalizam melhor",
      },
      {
        id: "dt-gradient-boosting-xgboost-lightgbm--parada-antecipada",
        text: "Parada antecipada (early stopping): monitorar a perda em um conjunto de validação separado para interromper o treino no ponto ótimo, evitando vazar essa escolha para o teste final",
      },
      {
        id: "dt-gradient-boosting-xgboost-lightgbm--crescimento-nivel-vs-folha",
        text: "Crescimento por nível (level-wise, tradicional no XGBoost) versus por folha (leaf-wise, padrão no LightGBM): por que `num_leaves` precisa ser menor que `2**max_depth` para conter sobreajuste",
      },
      {
        id: "dt-gradient-boosting-xgboost-lightgbm--regularizacao-arvores",
        text: "Regularização específica de GBDT: penalidades L1 (`reg_alpha`) e L2 (`reg_lambda`) nos pesos das folhas, ganho mínimo para dividir (`min_split_gain` / `gamma`), `min_child_weight` e subamostragem de linhas e colunas",
      },
      {
        id: "dt-gradient-boosting-xgboost-lightgbm--histogramas-e-ausentes",
        text: "Treino por histogramas (`hist` no XGBoost, LightGBM e `HistGradientBoosting` do scikit-learn) e tratamento nativo de valores ausentes aprendendo a direção ótima em cada nó",
      },
      {
        id: "dt-gradient-boosting-xgboost-lightgbm--categoricas-e-catboost",
        text: "Variáveis categóricas em GBDT: suporte nativo no LightGBM e XGBoost versus estatísticas ordenadas e árvores simétricas (oblivious trees) no CatBoost para reduzir vazamento em alta cardinalidade",
      },
      {
        id: "dt-gradient-boosting-xgboost-lightgbm--restricoes-monotonicas",
        text: "Restrições monotônicas e de interação: forçar no modelo regras físicas conhecidas (por exemplo, risco de geada nunca subir quando a temperatura mínima aumenta) para melhorar robustez",
      },
      {
        id: "dt-gradient-boosting-xgboost-lightgbm--comparacao-pratica-bibliotecas",
        text: "Escolha prática entre `HistGradientBoosting`, XGBoost, LightGBM e CatBoost: velocidade em bases largas, facilidade de implantação em ONNX, sensibilidade a hiperparâmetros padrão e memória",
      },
    ],
    tools: [
      "XGBoost (`XGBClassifier`, `XGBRegressor` com `tree_method='hist'`)",
      "LightGBM (`LGBMClassifier`, `LGBMRegressor`)",
      "CatBoost e `HistGradientBoostingClassifier` / `HistGradientBoostingRegressor` do scikit-learn",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "XGBoost Documentation: Introduction to Boosted Trees e parâmetros",
        url: "https://xgboost.readthedocs.io/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LightGBM Documentation: Parameters Tuning e crescimento leaf-wise",
        url: "https://lightgbm.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Histogram-Based Gradient Boosting",
        url: "https://scikit-learn.org/stable/modules/ensemble.html#histogram-based-gradient-boosting",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para mapear equivalência de nomes de parâmetros entre XGBoost, LightGBM e `HistGradientBoosting` e para revisar se a parada antecipada não está vazando informação do conjunto de teste. Meça sempre tempo de treino e métrica fora da amostra na sua máquina.",
      prompt:
        "Revise o treinamento de Gradient Boosting abaixo e proponha ajustes de regularização sem aumentar o risco de sobreajuste.\n\nBiblioteca e tarefa: [XGBoost/LightGBM/HistGradientBoosting, regressão ou classificação na Rede Serra Clara].\nTamanho do dataset: [linhas x colunas, presença de ausentes e categóricas; sem dados pessoais].\nParâmetros atuais e curvas:\n[cole learning_rate, max_depth/num_leaves, min_child_samples, subsample, colsample_bytree e perda de treino vs validação por iteração]\n\nTarefa:\n1. Identifique em qual iteração o modelo começou a sobreajustar e qual parâmetro controla melhor essa folga.\n2. Traduza a configuração atual para a biblioteca alternativa (XGBoost <-> LightGBM) mantendo semântica equivalente.\n3. Verifique se o uso de early stopping está separado corretamente do conjunto de avaliação final.\n\nRegras:\n- Não sugira alterar dez hiperparâmetros de uma vez; priorize os três de maior impacto.\n- Aponte se alguma restrição monotônica faz sentido para o domínio descrito.",
    },
    challenge:
      "Em uma tabela de previsão de produtividade da Rede Serra Clara (5.000 registros com valores ausentes reais e 3 colunas categóricas de cultivar e solo), compare `HistGradientBoostingRegressor`, `XGBRegressor(tree_method='hist')` e `LGBMRegressor` sob o mesmo esquema de validação cruzada e parada antecipada correta. Adicione uma restrição monotônica em uma variável física conhecida e entregue uma tabela com RMSE, tempo de treino, número de árvores usadas e verificação de que a restrição foi obedecida nas previsões.",
    mastery: [
      "Explica a diferença estrutural entre bagging (paralelo, foco em variância) e gradient boosting (sequencial, foco em viés).",
      "Configura parada antecipada corretamente sem usar o conjunto de teste para decidir o número de árvores.",
      "Ajusta regularização de folhas (`num_leaves`, `min_child_samples`, `reg_lambda`, `subsample`, `colsample_bytree`) para conter sobreajuste.",
      "Aplica tratamento nativo de ausentes e restrições monotônicas em XGBoost ou LightGBM.",
    ],
    selfCheck: [
      {
        question:
          "Por que usar o conjunto de teste como `eval_set` da parada antecipada (early stopping) invalida a estimativa final de erro?",
        answer:
          "A parada antecipada escolhe o número de árvores (`best_iteration`) que minimiza o erro no `eval_set`. Se esse conjunto for o teste, um hiperparâmetro chave foi otimizado sobre o teste, tornando a métrica reportada otimista e enviesada. O `eval_set` precisa vir de uma partição de validação separada.",
      },
      {
        question:
          "No LightGBM, por que deixar `num_leaves` alto com `max_depth=-1` (ilimitado) costuma causar sobreajuste rápido em bases pequenas?",
        answer:
          "O crescimento leaf-wise escolhe sempre a folha de maior ganho de perda, podendo produzir árvores muito assimétricas e profundas em pequenas regiões do espaço. Sem limitar `num_leaves`, `max_depth` e `min_child_samples`, o modelo memoriza casos isolados do treino.",
      },
    ],
  }),

  defineTopic("dt-otimizacao-de-hiperparametros", {
    summary:
      "Planejar e executar busca de hiperparâmetros com grade, busca aleatória e otimização bayesiana (Optuna) controlando orçamento computacional e sobreajuste na validação.",
    why: "Testar combinações sem método queima horas de CPU e, pior, seleciona hiperparâmetros que apenas deram sorte nos folds de validação. Uma busca disciplinada define espaços de busca sensatos em escala logarítmica, poda tentativas ruins cedo e preserva um teste intocado para confirmar ganho real.",
    subtopics: [
      {
        id: "dt-otimizacao-de-hiperparametros--parametros-vs-hiperparametros",
        text: "Distinção entre parâmetros aprendidos no treino (pesos, cortes de árvore) e hiperparâmetros escolhidos fora do ajuste (`C`, `learning_rate`, `num_leaves`), e por que o ganho de busca raramente supera boas features",
      },
      {
        id: "dt-otimizacao-de-hiperparametros--grid-vs-random-search",
        text: "Busca em grade (`GridSearchCV`) versus busca aleatória (`RandomizedSearchCV`): por que a busca aleatória explora muito melhor dimensões importantes quando apenas alguns hiperparâmetros dominam o desempenho",
      },
      {
        id: "dt-otimizacao-de-hiperparametros--espaco-e-escala-log",
        text: "Desenho do espaço de busca: usar distribuições log-uniformes para taxas de aprendizado e penalidades (`1e-4` a `1e1`), evitar intervalos absurdos e acoplar parâmetros condicionais",
      },
      {
        id: "dt-otimizacao-de-hiperparametros--otimizacao-bayesiana-tpe",
        text: "Otimização sequencial baseada em modelo com Optuna (amostrador TPE, Tree-structured Parzen Estimator): equilibrar exploração e aproveitamento de regiões promissoras dentro de um orçamento fixo de tentativas",
      },
      {
        id: "dt-otimizacao-de-hiperparametros--poda-de-tentativas",
        text: "Poda antecipada de tentativas (pruners como MedianPruner e Hyperband / Successive Halving): descartar combinações fracas após os primeiros folds ou iterações para economizar computação",
      },
      {
        id: "dt-otimizacao-de-hiperparametros--sobreajuste-da-validacao",
        text: "Sobreajuste na validação (meta-overfitting): quando centenas de tentativas selecionam ruído dos folds de validação; como mitigar com validação cruzada aninhada ou conjunto de teste reservado",
      },
      {
        id: "dt-otimizacao-de-hiperparametros--reprodutibilidade-e-persistencia",
        text: "Reprodutibilidade de estudos no Optuna: fixar semente no amostrador (`TPESampler(seed=...)`), persistir histórico em SQLite local para retomar buscas interrompidas e inspecionar importância de hiperparâmetros",
      },
      {
        id: "dt-otimizacao-de-hiperparametros--criterio-de-parada-e-estabilidade",
        text: "Critério de seleção do vencedor: preferir regiões estáveis (platô de bom desempenho) em vez de um pico estreito que desmorona com pequena variação nos dados",
      },
    ],
    tools: [
      "Optuna (`create_study`, `TPESampler`, `MedianPruner`, `HyperbandPruner`, gráficos de histórico e importância)",
      "scikit-learn (`RandomizedSearchCV`, `HalvingRandomSearchCV`, `GridSearchCV`)",
      "SQLite local como backend de armazenamento de estudos do Optuna",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "Optuna Documentation: Tutorial, Samplers e Pruners",
        url: "https://optuna.readthedocs.io/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Tuning the hyper-parameters of an estimator",
        url: "https://scikit-learn.org/stable/modules/grid_search.html",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
        note: "Capítulo 5 (Métodos de Reamostragem e seleção de modelos).",
      },
    ],
    ai: {
      strategy:
        "Peça à IA para criticar a largura e a escala do espaço de busca antes de rodar dezenas de tentativas, garantindo que nenhum hiperparâmetro dependente fique incoerente (como `num_leaves` maior que `2**max_depth`). Rode sempre o estudo com orçamento e semente definidos por você.",
      prompt:
        "Revise o espaço de busca de hiperparâmetros abaixo antes de eu iniciar o estudo no Optuna.\n\nModelo: [ex.: LightGBM ou XGBoost para alerta de geada da Rede Serra Clara].\nTamanho do treino e esquema de CV: [nº de linhas, tipo de split, métrica otimizada; sem dados pessoais].\nEspaço de busca proposto:\n[cole as faixas de `trial.suggest_*` e o número de tentativas planejadas]\n\nTarefa:\n1. Aponte parâmetros em escala linear que deveriam estar em escala logarítmica.\n2. Identifique combinações inválidas ou redundantes (ex.: conflito entre `max_depth` e `num_leaves`).\n3. Sugira um pruner adequado e diga como verificar se houve sobreajuste na validação ao final do estudo.\n\nRegras:\n- Mantenha o espaço enxuto (no máximo 6 a 8 hiperparâmetros).\n- Não proponha avaliar a função objetivo no conjunto de teste.",
    },
    challenge:
      "Configure um estudo reproduzível no Optuna salvo em SQLite local para ajustar um modelo de Gradient Boosting na base da Rede Serra Clara, com orçamento fixo de 40 tentativas, escala logarítmica para `learning_rate` e penalidades, e validação cruzada de 5 folds dentro da função objetivo. Compare o ganho sobre os hiperparâmetros padrão na validação e no conjunto de teste intocado, registrando também o ranking de importância dos hiperparâmetros (`optuna.importance.get_param_importances`).",
    mastery: [
      "Explica por que busca aleatória e otimização bayesiana superam busca em grade em espaços de vários hiperparâmetros.",
      "Define distribuições log-uniformes e restrições coerentes dentro da função objetivo do Optuna sem vazar o teste.",
      "Configura pruners e persistência em SQLite com semente fixa para estudos reproduzíveis.",
      "Avalia o vencedor em um conjunto de teste intocado para detectar sobreajuste da validação.",
    ],
    selfCheck: [
      {
        question:
          "Por que a busca aleatória costuma encontrar configurações melhores que a busca em grade com o mesmo número de avaliações?",
        answer:
          "Quando apenas dois ou três hiperparâmetros influenciam fortemente a métrica, uma grade 5x5x5 desperdiça orçamento repetindo os mesmos 5 valores nos eixos importantes enquanto varia eixos irrelevantes. Com 125 avaliações aleatórias, cada eixo importante recebe 125 valores distintos, cobrindo muito melhor a faixa útil.",
      },
      {
        question:
          "Depois de 300 tentativas no Optuna, o erro na validação caiu 0,4%, mas no conjunto de teste subiu 0,3%. O que provavelmente aconteceu?",
        answer:
          "Ocorreu sobreajuste na validação (meta-overfitting): com muitas tentativas sobre o mesmo esquema de folds, a busca encontrou uma combinação que se ajustou ao ruído específico daquela partição em vez de melhorar a generalização. Reduzir o espaço de busca, usar validação aninhada ou preferir configurações mais simples resolve o problema.",
      },
    ],
  }),
];
