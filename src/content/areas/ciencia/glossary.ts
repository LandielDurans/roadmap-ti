import type { GlossaryTerm } from "@/domain/content";

// Ordem alfabética estrita por `term` (sem acento, minúsculas). Definições originais pelo ângulo de Ciência de dados.
export const GLOSSARY: GlossaryTerm[] = [
  {
    id: "dt-acf",
    term: "ACF",
    expansion: "Autocorrelation Function",
    definition:
      "Função que mede a correlação de uma série temporal com versões defasadas de si mesma em múltiplos lags, ajudando a identificar sazonalidade e ordem de termos de média móvel.",
    topicIds: ["dt-anatomia-e-decomposicao-temporal", "dt-estacionariedade-e-sarimax"],
    seeAlso: ["dt-pacf", "dt-estacionariedade"],
  },
  {
    id: "dt-adamw",
    term: "AdamW",
    definition:
      "Otimizador adaptativo de gradiente usado em PyTorch que desacopla o decaimento de pesos (weight decay) da atualização adaptativa, melhorando a regularização em redes profundas e encoders.",
    topicIds: ["dt-regularizacao-e-estabilidade-em-dl"],
    seeAlso: [],
  },
  {
    id: "dt-aipw",
    term: "AIPW",
    expansion: "Augmented Inverse Probability Weighting",
    definition:
      "Estimador causal duplamente robusto que combina um modelo de escore de propensão e um modelo de resultado, permanecendo consistente se pelo menos um dos dois estiver corretamente especificado.",
    topicIds: ["dt-pareamento-e-propensity-score"],
    seeAlso: ["dt-ipw", "dt-propensity-score", "dt-ate"],
  },
  {
    id: "dt-aprendizado-por-transferencia",
    term: "Aprendizado por transferência",
    definition:
      "Reaproveitamento de pesos pré-treinados em grandes bases de imagens ou texto como ponto de partida para ajustar um modelo sob medida com poucos exemplos rotulados.",
    topicIds: ["dt-redes-convolucionais-e-visao", "dt-transformers-para-classificacao-e-ajuste"],
    seeAlso: ["dt-cnn", "dt-encoder-transformer"],
  },
  {
    id: "dt-arima",
    term: "ARIMA",
    expansion: "AutoRegressive Integrated Moving Average",
    definition:
      "Família estatística de previsão temporal que combina termos autorregressivos (AR), diferenciação para estacionariedade (I) e médias móveis dos erros (MA); estende-se para sazonalidade e exógenas no SARIMAX.",
    topicIds: ["dt-estacionariedade-e-sarimax"],
    seeAlso: ["dt-estacionariedade", "dt-acf", "dt-pacf"],
  },
  {
    id: "dt-arvore-de-decisao",
    term: "Árvore de decisão",
    definition:
      "Modelo não paramétrico que particiona recursivamente o espaço de features por critérios como Gini ou entropia; isolada tende a alta variância, mas forma a base de Random Forest e Gradient Boosting.",
    topicIds: ["dt-arvores-de-decisao-e-knn"],
    seeAlso: ["dt-random-forest", "dt-gradient-boosting"],
  },
  {
    id: "dt-ate",
    term: "ATE",
    expansion: "Average Treatment Effect",
    definition:
      "Efeito causal médio de uma intervenção sobre toda a população-alvo, definido pela diferença esperada entre o resultado potencial com tratamento e sem tratamento.",
    topicIds: ["dt-grafos-causais-e-confundimento", "dt-uplift-e-efeitos-heterogeneos"],
    seeAlso: ["dt-cate", "dt-uplift"],
  },
  {
    id: "dt-backpropagation",
    term: "Backpropagation",
    definition:
      "Algoritmo que aplica a regra da cadeia de trás para frente no grafo computacional de uma rede neural para calcular o gradiente da perda em relação a cada peso.",
    topicIds: ["dt-redes-neurais-e-backpropagation", "dt-pytorch-tensores-e-laco-de-treino"],
    seeAlso: ["dt-gradiente"],
  },
  {
    id: "dt-backtesting-temporal",
    term: "Backtesting temporal",
    definition:
      "Avaliação de modelos de séries temporais em múltiplas datas de origem sucessivas, usando janela expansiva ou deslizante para simular previsões reais sem usar informação futura.",
    topicIds: ["dt-validacao-e-metricas-temporais"],
    seeAlso: ["dt-mase", "dt-wape", "dt-vazamento-de-dados"],
  },
  {
    id: "dt-bagging",
    term: "Bagging",
    expansion: "Bootstrap Aggregating",
    definition:
      "Técnica de ensemble que treina múltiplos modelos independentes sobre reamostras bootstrap do conjunto de treino e agrega suas previsões para reduzir variância.",
    topicIds: ["dt-bagging-e-random-forest"],
    seeAlso: ["dt-random-forest", "dt-bootstrap"],
  },
  {
    id: "dt-batch-normalization",
    term: "Batch Normalization",
    definition:
      "Camada que normaliza ativações intermediárias pela média e variância de cada mini-lote durante o treino e usa médias móveis na inferência, exigindo `model.eval()` correto em PyTorch.",
    topicIds: ["dt-regularizacao-e-estabilidade-em-dl", "dt-pytorch-tensores-e-laco-de-treino"],
    seeAlso: ["dt-dropout"],
  },
  {
    id: "dt-benjamini-hochberg",
    term: "Benjamini-Hochberg",
    definition:
      "Procedimento sequencial de ajuste de valores-p que controla a taxa de falsas descobertas (FDR) em múltiplas comparações sem perder tanto poder estatístico quanto Bonferroni.",
    topicIds: ["dt-testes-de-hipotese-e-poder"],
    seeAlso: ["dt-fdr", "dt-valor-p", "dt-poder-estatistico"],
  },
  {
    id: "dt-bic-aic",
    term: "BIC e AIC",
    expansion: "Bayesian / Akaike Information Criterion",
    definition:
      "Critérios de seleção de modelos probabilísticos que equilibram qualidade do ajuste (log-verossimilhança) contra penalidade pelo número de parâmetros, úteis em GMM, GLMs e ARIMA.",
    topicIds: ["dt-agrupamento-por-densidade-e-misturas", "dt-estacionariedade-e-sarimax"],
    seeAlso: ["dt-gmm", "dt-mle"],
  },
  {
    id: "dt-bootstrap",
    term: "Bootstrap",
    definition:
      "Reamostragem computacional com reposição usada para estimar erros-padrão e intervalos de confiança sem exigir normalidade analítica; requer blocos ou clusters em dados dependentes.",
    topicIds: ["dt-bootstrap-e-permutacao"],
    seeAlso: ["dt-teste-de-permutacao", "dt-bagging", "dt-intervalo-de-confianca"],
  },
  {
    id: "dt-brier-score",
    term: "Brier score",
    definition:
      "Erro quadrático médio entre as probabilidades previstas e os rótulos binários observados; mede simultaneamente discriminação e calibração probabilística, onde zero indica perfeição.",
    topicIds: ["dt-calibracao-de-probabilidades"],
    seeAlso: ["dt-calibracao-probabilidades", "dt-log-loss", "dt-diagrama-de-confiabilidade"],
  },
  {
    id: "dt-calibracao-probabilidades",
    term: "Calibração de probabilidades",
    definition:
      "Alinhamento entre a probabilidade emitida por um classificador e a frequência empírica real do evento; quando bem calibrado, previsões de 0,30 ocorrem perto de 30% das vezes.",
    topicIds: ["dt-calibracao-de-probabilidades"],
    seeAlso: ["dt-brier-score", "dt-platt-scaling", "dt-regressao-isotonica"],
  },
  {
    id: "dt-cate",
    term: "CATE",
    expansion: "Conditional Average Treatment Effect",
    definition:
      "Efeito causal médio condicionado aos atributos de cada unidade ou subgrupo, permitindo identificar quem ganha mais com uma intervenção na modelagem de uplift.",
    topicIds: ["dt-uplift-e-efeitos-heterogeneos"],
    seeAlso: ["dt-ate", "dt-uplift", "dt-curva-qini"],
  },
  {
    id: "dt-cnn",
    term: "CNN",
    expansion: "Convolutional Neural Network",
    definition:
      "Arquitetura neural que aplica filtros convolucionais compartilhados e pooling sobre grades espaciais para extrair bordas, texturas e padrões visuais com muito menos parâmetros que uma MLP.",
    topicIds: ["dt-redes-convolucionais-e-visao"],
    seeAlso: ["dt-aprendizado-por-transferencia"],
  },
  {
    id: "dt-colisor",
    term: "Colisor",
    definition:
      "Nó num grafo causal que recebe setas de duas variáveis distintas; condicionar ou filtrar por um colisor abre um caminho espúrio entre suas causas e introduz viés de seleção.",
    topicIds: ["dt-grafos-causais-e-confundimento"],
    seeAlso: ["dt-dag-causal", "dt-confundidor", "dt-mediador"],
  },
  {
    id: "dt-concept-drift",
    term: "Concept drift",
    definition:
      "Mudança ao longo do tempo na relação condicional `P(Y | X)` entre features e alvo em produção, degradando a qualidade das previsões mesmo que a distribuição das entradas pareça estável.",
    topicIds: ["dt-drift-e-monitoramento-de-modelos"],
    seeAlso: ["dt-data-drift", "dt-psi", "dt-training-serving-skew"],
  },
  {
    id: "dt-confundidor",
    term: "Confundidor",
    definition:
      "Variável que influencia simultaneamente o tratamento e o resultado num estudo observacional, criando associação não causal que precisa ser bloqueada pelo critério backdoor.",
    topicIds: ["dt-grafos-causais-e-confundimento"],
    seeAlso: ["dt-dag-causal", "dt-criterio-backdoor", "dt-colisor"],
  },
  {
    id: "dt-controle-sintetico",
    term: "Controle sintético",
    definition:
      "Método quase-experimental que constrói uma combinação ponderada de unidades não tratadas para reproduzir a trajetória pré-intervenção de uma única unidade tratada e estimar seu contrafactual.",
    topicIds: ["dt-diferencas-em-diferencas-e-controle-sintetico"],
    seeAlso: ["dt-did", "dt-tendencias-paralelas"],
  },
  {
    id: "dt-criterio-backdoor",
    term: "Critério backdoor",
    definition:
      "Regra gráfica sobre um DAG causal que define qual conjunto de variáveis deve ser ajustado para bloquear todos os caminhos espúrios entre tratamento e resultado sem abrir colisores.",
    topicIds: ["dt-grafos-causais-e-confundimento"],
    seeAlso: ["dt-dag-causal", "dt-confundidor", "dt-colisor"],
  },
  {
    id: "dt-cuped",
    term: "CUPED",
    expansion: "Controlled-Experiment Using Pre-Experiment Data",
    definition:
      "Técnica de redução de variância em testes A/B que ajusta a métrica experimental usando covariáveis medidas antes do sorteio, aumentando o poder estatístico sem enviesar o efeito.",
    topicIds: ["dt-reducao-de-variancia-e-bandits"],
    seeAlso: ["dt-experimento-ab", "dt-poder-estatistico", "dt-srm"],
  },
  {
    id: "dt-curva-de-aprendizado",
    term: "Curva de aprendizado",
    definition:
      "Gráfico do erro de treino e validação em função do tamanho da amostra de treino, usado para diagnosticar se o modelo sofre de alto viés (subajuste) ou alta variância (sobreajuste).",
    topicIds: ["dt-vies-variancia-e-curvas-de-aprendizado"],
    seeAlso: ["dt-dilema-vies-variancia"],
  },
  {
    id: "dt-curva-qini",
    term: "Curva Qini",
    definition:
      "Curva de avaliação de modelos de uplift que mede o ganho causal acumulado à medida que se ordena e trata a população do maior para o menor efeito condicional estimado (CATE).",
    topicIds: ["dt-uplift-e-efeitos-heterogeneos"],
    seeAlso: ["dt-uplift", "dt-cate"],
  },
  {
    id: "dt-dag-causal",
    term: "DAG causal",
    expansion: "Directed Acyclic Graph",
    definition:
      "Grafo direcionado sem ciclos que codifica hipóteses estruturais sobre quais variáveis causam quais, orientando a identificação de confundidores, mediadores e colisores.",
    topicIds: ["dt-grafos-causais-e-confundimento"],
    seeAlso: ["dt-confundidor", "dt-colisor", "dt-criterio-backdoor"],
  },
  {
    id: "dt-data-drift",
    term: "Data drift",
    definition:
      "Alteração na distribuição das variáveis de entrada `P(X)` entre os dados de treino e o tráfego de produção, monitorada por métricas como PSI e teste de Kolmogorov-Smirnov (KS).",
    topicIds: ["dt-drift-e-monitoramento-de-modelos"],
    seeAlso: ["dt-concept-drift", "dt-psi", "dt-teste-ks"],
  },
  {
    id: "dt-dbscan-hdbscan",
    term: "DBSCAN e HDBSCAN",
    definition:
      "Algoritmos de agrupamento baseados em densidade que identificam clusters de formatos arbitrários e rotulam pontos isolados como ruído; o HDBSCAN estende o método para densidades variáveis.",
    topicIds: ["dt-agrupamento-por-densidade-e-misturas"],
    seeAlso: ["dt-kmeans", "dt-gmm"],
  },
  {
    id: "dt-decomposicao-stl",
    term: "Decomposição STL",
    expansion: "Seasonal and Trend decomposition using Loess",
    definition:
      "Método robusto que separa uma série temporal em tendência suave, componente sazonal (possivelmente variável no tempo) e resíduo para diagnóstico e modelagem.",
    topicIds: ["dt-anatomia-e-decomposicao-temporal"],
    seeAlso: ["dt-acf", "dt-estacionariedade"],
  },
  {
    id: "dt-descida-do-gradiente",
    term: "Descida do gradiente",
    definition:
      "Algoritmo iterativo de otimização que atualiza os parâmetros de um modelo na direção oposta ao vetor gradiente da função de perda, controlado pela taxa de aprendizado.",
    topicIds: ["dt-otimizacao-e-descida-do-gradiente"],
    seeAlso: ["dt-gradiente"],
  },
  {
    id: "dt-diagrama-de-confiabilidade",
    term: "Diagrama de confiabilidade",
    definition:
      "Gráfico que agrupa previsões probabilísticas em faixas e compara a probabilidade média prevista com a fração real de positivos, revelando subconfiança ou excesso de confiança do modelo.",
    topicIds: ["dt-calibracao-de-probabilidades", "dt-visualizacao-diagnostica-de-modelos"],
    seeAlso: ["dt-calibracao-probabilidades", "dt-brier-score"],
  },
  {
    id: "dt-did",
    term: "Diferenças em Diferenças (DiD)",
    definition:
      "Método quase-experimental que estima o efeito de uma intervenção comparando a mudança antes-e-depois do grupo tratado contra a mudança no mesmo período de um grupo de controle sob tendências paralelas.",
    topicIds: ["dt-diferencas-em-diferencas-e-controle-sintetico"],
    seeAlso: ["dt-tendencias-paralelas", "dt-controle-sintetico", "dt-rdd"],
  },
  {
    id: "dt-dilema-vies-variancia",
    term: "Dilema viés-variância",
    definition:
      "Decomposição do erro esperado fora da amostra entre viés (incapacidade do modelo de capturar a relação real) e variância (sensibilidade excessiva às flutuações da amostra de treino).",
    topicIds: ["dt-vies-variancia-e-curvas-de-aprendizado", "dt-estimacao-e-verossimilhanca"],
    seeAlso: ["dt-curva-de-aprendizado"],
  },
  {
    id: "dt-dropout",
    term: "Dropout",
    definition:
      "Técnica de regularização em redes neurais que zera aleatoriamente uma fração das ativações durante o treino para reduzir coadaptação entre neurônios, sendo desligada na avaliação.",
    topicIds: ["dt-regularizacao-e-estabilidade-em-dl"],
    seeAlso: ["dt-batch-normalization"],
  },
  {
    id: "dt-dvc",
    term: "DVC",
    expansion: "Data Version Control",
    definition:
      "Ferramenta aberta integrada ao Git que versiona arquivos grandes de dados, modelos e estágios de pipeline por hash, permitindo reproduzir exatamente o conjunto usado em cada experimento.",
    topicIds: ["dt-rastreamento-e-registro-de-experimentos"],
    seeAlso: ["dt-mlflow"],
  },
  {
    id: "dt-elasticnet",
    term: "ElasticNet",
    definition:
      "Modelo linear regularizado que combina penalidades L1 (Lasso) e L2 (Ridge), selecionando variáveis enquanto mantém estabilidade na presença de grupos de atributos correlacionados.",
    topicIds: ["dt-regressao-linear-e-regularizacao"],
    seeAlso: ["dt-lasso", "dt-ridge", "dt-multicolinearidade"],
  },
  {
    id: "dt-encoder-transformer",
    term: "Encoder Transformer",
    definition:
      "Arquitetura bidirecional pré-treinada (família BERT/RoBERTa/DeBERTa) ajustada de forma supervisionada em dados próprios para classificação de texto, extração de entidades e embeddings sob medida.",
    topicIds: ["dt-transformers-para-classificacao-e-ajuste"],
    seeAlso: ["dt-tfidf", "dt-aprendizado-por-transferencia"],
  },
  {
    id: "dt-entropia-cruzada",
    term: "Entropia cruzada",
    definition:
      "Função de perda para classificação probabilística que penaliza severamente previsões confiantes e incorretas, sendo equivalente à log-verossimilhança negativa em regressão logística e redes neurais.",
    topicIds: ["dt-regressao-logistica-e-probabilidades", "dt-redes-neurais-e-backpropagation"],
    seeAlso: ["dt-log-loss", "dt-mle"],
  },
  {
    id: "dt-equidade-algoritmica",
    term: "Equidade algorítmica",
    definition:
      "Auditoria e mitigação de disparidades sistemáticas nas previsões ou taxas de erro de um modelo entre grupos protegidos, reconhecendo os trade-offs matemáticos entre diferentes critérios de justiça.",
    topicIds: ["dt-equidade-e-vies-algoritmico"],
    seeAlso: ["dt-variavel-proxy", "dt-model-card"],
  },
  {
    id: "dt-estacionariedade",
    term: "Estacionariedade",
    definition:
      "Propriedade de uma série temporal cujas média, variância e estrutura de autocorrelação permanecem constantes no tempo, verificada na prática combinando os testes ADF e KPSS.",
    topicIds: ["dt-estacionariedade-e-sarimax"],
    seeAlso: ["dt-arima", "dt-acf", "dt-decomposicao-stl"],
  },
  {
    id: "dt-ets",
    term: "ETS",
    expansion: "Error, Trend, Seasonal",
    definition:
      "Família de modelos de espaço de estados para suavização exponencial (incluindo Holt e Holt-Winters) que combina erro, tendência e sazonalidade em formas aditivas ou multiplicativas.",
    topicIds: ["dt-suavizacao-exponencial-e-ets"],
    seeAlso: ["dt-arima", "dt-decomposicao-stl"],
  },
  {
    id: "dt-experimento-ab",
    term: "Experimento A/B",
    definition:
      "Experimento controlado aleatorizado que divide unidades de randomização entre controle e tratamento para estimar efeito causal real, exigindo checagem de SRM, poder adequado e métricas guardrail.",
    topicIds: ["dt-experimentos-ab-rigor-estatistico"],
    seeAlso: ["dt-srm", "dt-cuped", "dt-metrica-guardrail"],
  },
  {
    id: "dt-f1-score",
    term: "F1-score",
    definition:
      "Média harmônica entre precisão e revocação, útil para resumir o equilíbrio de um classificador num limiar fixo quando a acurácia esconde falhas na classe minoritária.",
    topicIds: ["dt-metricas-de-erro-do-zero", "dt-classes-desbalanceadas-e-limiares"],
    seeAlso: ["dt-precisao", "dt-revocacao", "dt-pr-auc"],
  },
  {
    id: "dt-fatoracao-de-matrizes",
    term: "Fatoração de matrizes",
    definition:
      "Técnica de recomendação colaborativa (como SVD ou ALS) que decompõe uma matriz esparsa de interações em vetores latentes de usuários e itens para prever afinidades não observadas.",
    topicIds: ["dt-sistemas-de-recomendacao-classicos"],
    seeAlso: ["dt-partida-a-frio", "dt-svd", "dt-ndcg"],
  },
  {
    id: "dt-fdr",
    term: "FDR",
    expansion: "False Discovery Rate",
    definition:
      "Proporção esperada de falsos positivos entre todas as hipóteses rejeitadas em múltiplas comparações, controlada por métodos como Benjamini-Hochberg.",
    topicIds: ["dt-testes-de-hipotese-e-poder"],
    seeAlso: ["dt-benjamini-hochberg"],
  },
  {
    id: "dt-feedback-loop",
    term: "Feedback loop",
    definition:
      "Ciclo em que as ações tomadas a partir das previsões do modelo alteram os dados e rótulos coletados futuramente, podendo gerar viés de censura seletiva nos próximos retreinos.",
    topicIds: ["dt-implantacao-segura-sombra-e-canario", "dt-desenho-de-sistema-de-ml-no-quadro"],
    seeAlso: ["dt-modo-sombra", "dt-concept-drift"],
  },
  {
    id: "dt-glm",
    term: "GLM",
    expansion: "Generalized Linear Model",
    definition:
      "Extensão da regressão linear para distribuições da família exponencial (Binomial, Poisson, Gama) conectando a combinação linear de atributos à média do alvo via função de ligação.",
    topicIds: ["dt-modelos-lineares-generalizados"],
    seeAlso: ["dt-superdispersao", "dt-regressao-logistica", "dt-mle"],
  },
  {
    id: "dt-gmm",
    term: "GMM",
    expansion: "Gaussian Mixture Model",
    definition:
      "Modelo probabilístico não supervisionado ajustado via algoritmo EM que representa os dados como mistura de distribuições gaussianas, produzindo atribuições suaves (probabilidades) a cada cluster.",
    topicIds: ["dt-agrupamento-por-densidade-e-misturas"],
    seeAlso: ["dt-bic-aic", "dt-kmeans", "dt-dbscan-hdbscan"],
  },
  {
    id: "dt-gradient-boosting",
    term: "Gradient Boosting",
    definition:
      "Ensemble sequencial (XGBoost, LightGBM, CatBoost) em que cada nova árvore de decisão é ajustada aos gradientes negativos da perda acumulada, reduzindo viés com regularização e parada antecipada.",
    topicIds: ["dt-gradient-boosting-xgboost-lightgbm"],
    seeAlso: ["dt-random-forest", "dt-arvore-de-decisao"],
  },
  {
    id: "dt-gradiente",
    term: "Gradiente",
    definition:
      "Vetor composto pelas derivadas parciais de uma função de perda em relação a cada parâmetro do modelo, apontando a direção de maior crescimento local da perda.",
    topicIds: ["dt-derivadas-gradientes-e-regra-da-cadeia", "dt-otimizacao-e-descida-do-gradiente"],
    seeAlso: ["dt-descida-do-gradiente", "dt-backpropagation"],
  },
  {
    id: "dt-group-kfold",
    term: "GroupKFold",
    definition:
      "Esquema de validação cruzada que mantém todas as observações pertencentes à mesma entidade (como cliente, paciente ou talhão) no mesmo fold, impedindo memorização de grupos.",
    topicIds: ["dt-validacao-cruzada-e-estratificacao", "dt-separacao-treino-validacao-teste"],
    seeAlso: ["dt-validacao-cruzada", "dt-vazamento-de-dados"],
  },
  {
    id: "dt-importancia-por-permutacao",
    term: "Importância por permutação",
    definition:
      "Medida de relevância de uma feature calculada pela queda da métrica no conjunto de validação ao embaralhar aleatoriamente seus valores, evitando o viés da importância por impureza.",
    topicIds: ["dt-interpretabilidade-shap-e-pdp", "dt-bagging-e-random-forest"],
    seeAlso: ["dt-shap", "dt-pdp-ice"],
  },
  {
    id: "dt-imputacao",
    term: "Imputação de dados ausentes",
    definition:
      "Preenchimento de valores faltantes usando estatísticas ajustadas exclusivamente no fold de treino, frequentemente acompanhado de um indicador binário quando a ausência é informativa.",
    topicIds: ["dt-valores-ausentes-e-imputacao"],
    seeAlso: ["dt-mcar-mar-mnar", "dt-pipeline-ml", "dt-vazamento-de-dados"],
  },
  {
    id: "dt-inferencia-bayesiana",
    term: "Inferência bayesiana",
    definition:
      "Abordagem probabilística que combina uma distribuição priori com a verossimilhança dos dados observados via teorema de Bayes para obter uma distribuição posteriori sobre os parâmetros.",
    topicIds: ["dt-inferencia-bayesiana-pratica"],
    seeAlso: ["dt-teorema-de-bayes", "dt-intervalo-de-credibilidade", "dt-mle"],
  },
  {
    id: "dt-intervalo-de-confianca",
    term: "Intervalo de confiança",
    definition:
      "Faixa construída por um procedimento frequentista que, em repetições hipotéticas da amostragem, contém o parâmetro populacional verdadeiro na proporção especificada (como 95%).",
    topicIds: ["dt-testes-de-hipotese-e-poder", "dt-bootstrap-e-permutacao"],
    seeAlso: ["dt-intervalo-de-credibilidade", "dt-bootstrap", "dt-valor-p"],
  },
  {
    id: "dt-intervalo-de-credibilidade",
    term: "Intervalo de credibilidade",
    definition:
      "Faixa extraída diretamente da distribuição posteriori bayesiana que concentra determinada probabilidade (ex.: 95%) para o valor do parâmetro dado o modelo e os dados observados.",
    topicIds: ["dt-inferencia-bayesiana-pratica"],
    seeAlso: ["dt-inferencia-bayesiana", "dt-intervalo-de-confianca"],
  },
  {
    id: "dt-ipw",
    term: "IPW",
    expansion: "Inverse Probability Weighting",
    definition:
      "Método observacional que repondera cada unidade pelo inverso da sua probabilidade estimada de receber o tratamento observado, criando uma pseudopopulação balanceada quando há positividade.",
    topicIds: ["dt-pareamento-e-propensity-score"],
    seeAlso: ["dt-propensity-score", "dt-aipw"],
  },
  {
    id: "dt-isolation-forest",
    term: "Isolation Forest",
    definition:
      "Algoritmo não supervisionado de detecção de anomalias que constrói árvores de particionamento aleatório; pontos anômalos exigem menos cortes para ficarem isolados em folhas rasas.",
    topicIds: ["dt-deteccao-de-anomalias"],
    seeAlso: ["dt-lof"],
  },
  {
    id: "dt-kmeans",
    term: "K-Means",
    definition:
      "Algoritmo de agrupamento particional que alterna atribuição ao centroide mais próximo e recálculo das médias para minimizar a variância intra-cluster; exige escalonamento e escolha explícita de `k`.",
    topicIds: ["dt-agrupamento-kmeans-e-hierarquico"],
    seeAlso: ["dt-silhueta", "dt-dbscan-hdbscan", "dt-gmm"],
  },
  {
    id: "dt-lasso",
    term: "Lasso",
    expansion: "Least Absolute Shrinkage and Selection Operator",
    definition:
      "Regressão linear com penalidade L1 sobre a soma dos valores absolutos dos coeficientes, capaz de zerar exatamente atributos pouco informativos e gerar modelos esparsos.",
    topicIds: ["dt-regressao-linear-e-regularizacao"],
    seeAlso: ["dt-ridge", "dt-elasticnet"],
  },
  {
    id: "dt-limiar-de-decisao",
    term: "Limiar de decisão",
    definition:
      "Ponto de corte aplicado sobre a probabilidade prevista por um classificador para acionar uma ação; deve ser escolhido pela matriz de custos de falsos positivos e falsos negativos, não fixado em 0,5.",
    topicIds: ["dt-classes-desbalanceadas-e-limiares", "dt-traduzir-metrica-de-ml-em-impacto"],
    seeAlso: ["dt-matriz-de-custos", "dt-calibracao-probabilidades", "dt-pr-auc"],
  },
  {
    id: "dt-linha-de-base",
    term: "Linha de base (baseline)",
    definition:
      "Preditor simples e barato (como mediana histórica, persistência temporal ou regra determinística) medido na mesma validação para provar se um modelo complexo entrega ganho real.",
    topicIds: ["dt-primeira-linha-de-base", "dt-formular-problema-de-ml"],
    seeAlso: ["dt-mase", "dt-validacao-cruzada"],
  },
  {
    id: "dt-lof",
    term: "LOF",
    expansion: "Local Outlier Factor",
    definition:
      "Detector de anomalias que compara a densidade local de vizinhos de um ponto com a densidade de seus vizinhos próximos, capturando outliers locais em dados com densidades variadas.",
    topicIds: ["dt-deteccao-de-anomalias"],
    seeAlso: ["dt-isolation-forest"],
  },
  {
    id: "dt-log-loss",
    term: "Log-loss",
    definition:
      "Média da entropia cruzada negativa sobre um conjunto de avaliação; regra de pontuação estritamente própria que recompensa probabilidades bem calibradas e pune erros muito confiantes.",
    topicIds: ["dt-calibracao-de-probabilidades", "dt-regressao-logistica-e-probabilidades"],
    seeAlso: ["dt-brier-score", "dt-entropia-cruzada", "dt-calibracao-probabilidades"],
  },
  {
    id: "dt-mae-rmse",
    term: "MAE e RMSE",
    expansion: "Mean Absolute Error / Root Mean Squared Error",
    definition:
      "Métricas de regressão na mesma unidade do alvo: o MAE penaliza erros linearmente (alinhado à mediana) enquanto o RMSE eleva erros ao quadrado antes da média, dando peso muito maior a desvios grandes.",
    topicIds: ["dt-metricas-de-erro-do-zero"],
    seeAlso: ["dt-mase", "dt-wape"],
  },
  {
    id: "dt-mase",
    term: "MASE",
    expansion: "Mean Absolute Scaled Error",
    definition:
      "Métrica adimensional de previsão temporal que divide o MAE do modelo pelo MAE da linha de base ingênua sazonal no histórico; valores abaixo de 1 indicam ganho real sobre a referência simples.",
    topicIds: ["dt-validacao-e-metricas-temporais"],
    seeAlso: ["dt-wape", "dt-backtesting-temporal", "dt-linha-de-base"],
  },
  {
    id: "dt-matriz-de-custos",
    term: "Matriz de custos",
    definition:
      "Tabela que associa o impacto operacional ou financeiro de cada célula da matriz de confusão, permitindo traduzir previsões probabilísticas calibradas na política de limiar de maior retorno.",
    topicIds: ["dt-traduzir-metrica-de-ml-em-impacto", "dt-classes-desbalanceadas-e-limiares"],
    seeAlso: ["dt-limiar-de-decisao"],
  },
  {
    id: "dt-mcar-mar-mnar",
    term: "MCAR, MAR e MNAR",
    definition:
      "Classificação dos mecanismos de dados ausentes: completamente aleatórios (MCAR), dependentes apenas de variáveis observadas (MAR) ou ligados ao próprio valor ausente (MNAR).",
    topicIds: ["dt-valores-ausentes-e-imputacao"],
    seeAlso: ["dt-imputacao"],
  },
  {
    id: "dt-mediador",
    term: "Mediador",
    definition:
      "Variável posicionada no caminho causal entre tratamento e resultado; ajustar para um mediador remove parte do efeito causal total que se desejava estimar.",
    topicIds: ["dt-grafos-causais-e-confundimento"],
    seeAlso: ["dt-dag-causal", "dt-confundidor", "dt-colisor"],
  },
  {
    id: "dt-metrica-guardrail",
    term: "Métrica guardrail",
    definition:
      "Indicador de proteção acompanhado junto da métrica principal num experimento A/B (como taxa de erro, latência ou cancelamento) para impedir lançamentos com efeitos colaterais graves.",
    topicIds: ["dt-experimentos-ab-rigor-estatistico"],
    seeAlso: ["dt-experimento-ab", "dt-srm"],
  },
  {
    id: "dt-mle",
    term: "MLE",
    expansion: "Maximum Likelihood Estimation",
    definition:
      "Método de estimação pontual que escolhe os parâmetros do modelo que maximizam a probabilidade (ou log-verossimilhança) de observar o conjunto de dados coletado.",
    topicIds: ["dt-estimacao-e-verossimilhanca"],
    seeAlso: ["dt-inferencia-bayesiana", "dt-glm", "dt-entropia-cruzada"],
  },
  {
    id: "dt-mlflow",
    term: "MLflow",
    definition:
      "Plataforma aberta para rastrear parâmetros, métricas e artefatos de experimentos de ML e gerenciar promoções de versões de modelos em um Model Registry auditável.",
    topicIds: ["dt-rastreamento-e-registro-de-experimentos"],
    seeAlso: ["dt-dvc"],
  },
  {
    id: "dt-model-card",
    term: "Model Card",
    definition:
      "Documento técnico padronizado que registra finalidade, dados de treino, métricas por subgrupo, calibração, limitações conhecidas e riscos éticos ou legais de um modelo preditivo.",
    topicIds: ["dt-governanca-privacidade-e-model-cards"],
    seeAlso: ["dt-equidade-algoritmica"],
  },
  {
    id: "dt-modo-sombra",
    term: "Modo sombra e canário",
    definition:
      "Estratégias de implantação segura: no modo sombra o modelo novo pontua tráfego real sem afetar decisões para comparar saídas; no canário recebe uma fração gradual de tráfego com rollback pronto.",
    topicIds: ["dt-implantacao-segura-sombra-e-canario"],
    seeAlso: ["dt-training-serving-skew", "dt-feedback-loop"],
  },
  {
    id: "dt-multi-armed-bandit",
    term: "Multi-armed bandit",
    definition:
      "Família de algoritmos adaptativos (como epsilon-greedy e Thompson Sampling) que equilibram exploração e aproveitamento alocando mais tráfego às variantes com melhor retorno observado.",
    topicIds: ["dt-reducao-de-variancia-e-bandits"],
    seeAlso: ["dt-experimento-ab", "dt-inferencia-bayesiana"],
  },
  {
    id: "dt-multicolinearidade",
    term: "Multicolinearidade",
    definition:
      "Alta correlação linear entre duas ou mais variáveis explicativas, diagnosticada pelo VIF, que infla a variância dos coeficientes em regressões não regularizadas e dificulta sua interpretação.",
    topicIds: ["dt-regressao-linear-e-regularizacao"],
    seeAlso: ["dt-ridge", "dt-elasticnet", "dt-pca"],
  },
  {
    id: "dt-ndcg",
    term: "NDCG",
    expansion: "Normalized Discounted Cumulative Gain",
    definition:
      "Métrica de avaliação de ranqueamento que recompensa colocar itens mais relevantes no topo da lista, aplicando desconto logarítmico crescente conforme a posição desce.",
    topicIds: ["dt-ranqueamento-e-avaliacao-offline"],
    seeAlso: ["dt-fatoracao-de-matrizes", "dt-partida-a-frio"],
  },
  {
    id: "dt-onnx-runtime",
    term: "ONNX Runtime",
    definition:
      "Motor de inferência multiplataforma que executa modelos exportados no formato aberto ONNX (de scikit-learn, XGBoost ou PyTorch) com baixa latência e sem depender do ambiente completo de treino.",
    topicIds: ["dt-empacotamento-e-servir-modelos"],
    seeAlso: ["dt-training-serving-skew", "dt-pipeline-ml"],
  },
  {
    id: "dt-pacf",
    term: "PACF",
    expansion: "Partial Autocorrelation Function",
    definition:
      "Autocorrelação direta de uma série temporal com um lag específico após remover o efeito linear dos lags intermediários, útil para escolher a ordem autorregressiva (AR) em modelos ARIMA.",
    topicIds: ["dt-anatomia-e-decomposicao-temporal", "dt-estacionariedade-e-sarimax"],
    seeAlso: ["dt-acf", "dt-arima"],
  },
  {
    id: "dt-partida-a-frio",
    term: "Partida a frio (cold start)",
    definition:
      "Limitação de sistemas de recomendação colaborativa ou previsão local diante de usuários, itens ou unidades novas sem histórico prévio de interações.",
    topicIds: ["dt-sistemas-de-recomendacao-classicos"],
    seeAlso: ["dt-fatoracao-de-matrizes", "dt-ndcg"],
  },
  {
    id: "dt-pca",
    term: "PCA",
    expansion: "Principal Component Analysis",
    definition:
      "Projeção linear não supervisionada baseada em SVD que cria componentes ortogonais ordenados pela variância explicada, útil para compressão reproduzível e redução de colinearidade após escalonamento.",
    topicIds: ["dt-reducao-de-dimensionalidade", "dt-autovalores-e-decomposicao-svd"],
    seeAlso: ["dt-svd", "dt-umap-tsne"],
  },
  {
    id: "dt-pdp-ice",
    term: "PDP e curvas ICE",
    expansion: "Partial Dependence Plot / Individual Conditional Expectation",
    definition:
      "Ferramentas de interpretabilidade que mostram como a previsão do modelo varia ao alterar uma ou duas features: o PDP exibe o efeito médio e as curvas ICE revelam heterogeneidade entre indivíduos.",
    topicIds: ["dt-interpretabilidade-shap-e-pdp"],
    seeAlso: ["dt-shap", "dt-importancia-por-permutacao"],
  },
  {
    id: "dt-pinball-loss",
    term: "Pinball loss",
    definition:
      "Função de perda assimétrica usada em regressão quantílica para treinar e avaliar previsões de quantis (como P10 ou P90) quando subestimar e superestimar têm custos diferentes.",
    topicIds: ["dt-previsao-probabilistica-e-hierarquica"],
    seeAlso: ["dt-regressao-quantilica"],
  },
  {
    id: "dt-pipeline-ml",
    term: "Pipeline no scikit-learn",
    definition:
      "Objeto composto que encadeia pré-processamento e estimador num único fluxo ajustável, garantindo que toda estatística seja aprendida só no treino e reproduzida igualmente na inferência.",
    topicIds: ["dt-pipelines-em-scikit-learn"],
    seeAlso: ["dt-vazamento-de-dados", "dt-training-serving-skew"],
  },
  {
    id: "dt-platt-scaling",
    term: "Platt scaling",
    definition:
      "Método paramétrico de calibração que ajusta uma regressão logística unidimensional sobre os escores de um classificador num conjunto separado, funcionando bem com amostras moderadas.",
    topicIds: ["dt-calibracao-de-probabilidades"],
    seeAlso: ["dt-calibracao-probabilidades", "dt-regressao-isotonica", "dt-brier-score"],
  },
  {
    id: "dt-poder-estatistico",
    term: "Poder estatístico",
    definition:
      "Probabilidade (`1 - beta`) de um teste de hipótese detectar corretamente um efeito verdadeiro de determinado tamanho mínimo, usada para calcular o tamanho amostral antes de rodar um experimento.",
    topicIds: ["dt-testes-de-hipotese-e-poder", "dt-experimentos-ab-rigor-estatistico"],
    seeAlso: ["dt-cuped", "dt-valor-p"],
  },
  {
    id: "dt-pr-auc",
    term: "PR-AUC",
    expansion: "Area Under the Precision-Recall Curve",
    definition:
      "Resumo da curva Precisão × Revocação em todos os limiares, preferido à ROC-AUC em classes raras porque foca diretamente a qualidade dos alertas positivos sem ser diluído por verdadeiros negativos.",
    topicIds: ["dt-classes-desbalanceadas-e-limiares"],
    seeAlso: ["dt-roc-auc", "dt-precisao", "dt-revocacao"],
  },
  {
    id: "dt-precisao",
    term: "Precisão",
    definition:
      "Fração de previsões positivas que correspondem a eventos verdadeiros (`TP / (TP + FP)`), medindo quanto do esforço operacional gasto em alertas é realmente produtivo.",
    topicIds: ["dt-metricas-de-erro-do-zero", "dt-classes-desbalanceadas-e-limiares"],
    seeAlso: ["dt-revocacao", "dt-f1-score", "dt-pr-auc"],
  },
  {
    id: "dt-predicao-conformal",
    term: "Predição conformal",
    definition:
      "Arcabouço independente de modelo que usa resíduos de um conjunto de calibração para gerar intervalos ou conjuntos de predição com garantia de cobertura em amostra finita sob permutabilidade.",
    topicIds: ["dt-incerteza-e-predicao-conformal"],
    seeAlso: ["dt-regressao-quantilica"],
  },
  {
    id: "dt-propensity-score",
    term: "Propensity score",
    definition:
      "Probabilidade condicional estimada de uma unidade receber o tratamento dadas suas covariáveis observadas, utilizada para pareamento, estratificação e ponderação IPW em estudos observacionais.",
    topicIds: ["dt-pareamento-e-propensity-score"],
    seeAlso: ["dt-ipw", "dt-aipw"],
  },
  {
    id: "dt-psi",
    term: "PSI",
    expansion: "Population Stability Index",
    definition:
      "Índice de divergência entre a distribuição de uma variável ou escore no treino e na produção atual, amplamente empregado como sinalizador inicial de data drift e prediction drift.",
    topicIds: ["dt-drift-e-monitoramento-de-modelos"],
    seeAlso: ["dt-data-drift", "dt-teste-ks", "dt-concept-drift"],
  },
  {
    id: "dt-random-forest",
    term: "Random Forest",
    definition:
      "Ensemble por bagging que combina árvores de decisão treinadas com reamostragem bootstrap e sorteio aleatório de subconjuntos de features em cada divisão para descorrelacionar erros.",
    topicIds: ["dt-bagging-e-random-forest"],
    seeAlso: ["dt-bagging", "dt-gradient-boosting"],
  },
  {
    id: "dt-rdd",
    term: "RDD",
    expansion: "Regression Discontinuity Design",
    definition:
      "Desenho quase-experimental que estima o efeito causal local comparando unidades imediatamente acima e abaixo de um ponto de corte determinístico que aciona a intervenção.",
    topicIds: ["dt-diferencas-em-diferencas-e-controle-sintetico"],
    seeAlso: ["dt-did", "dt-controle-sintetico"],
  },
  {
    id: "dt-reconciliacao-hierarquica",
    term: "Reconciliação hierárquica",
    definition:
      "Ajuste coerente de previsões produzidas em múltiplos níveis de agregação (como talhão, microbacia e cooperativa) via bottom-up, top-down ou MinT para que as somas fechem sem contradição.",
    topicIds: ["dt-previsao-probabilistica-e-hierarquica"],
    seeAlso: ["dt-regressao-quantilica", "dt-backtesting-temporal"],
  },
  {
    id: "dt-regressao-isotonica",
    term: "Regressão isotônica",
    definition:
      "Calibrador não paramétrico monotônico crescente ajustado sobre probabilidades previstas em conjunto separado; corrige distorções flexíveis, mas exige amostra maior para não sobreajustar.",
    topicIds: ["dt-calibracao-de-probabilidades"],
    seeAlso: ["dt-platt-scaling", "dt-calibracao-probabilidades"],
  },
  {
    id: "dt-regressao-logistica",
    term: "Regressão logística",
    definition:
      "Modelo linear generalizado que aplica a função sigmoide a uma combinação linear de features para modelar log-odds e estimar probabilidades de classificação binária ou multiclasse.",
    topicIds: ["dt-regressao-logistica-e-probabilidades"],
    seeAlso: ["dt-glm", "dt-entropia-cruzada", "dt-log-loss"],
  },
  {
    id: "dt-regressao-quantilica",
    term: "Regressão quantílica",
    definition:
      "Modelagem direta de quantis condicionais (como P10, P50 e P90) minimizando a pinball loss, produzindo faixas de incerteza adaptadas a assimetria e heteroscedasticidade.",
    topicIds: ["dt-incerteza-e-predicao-conformal", "dt-previsao-probabilistica-e-hierarquica"],
    seeAlso: ["dt-pinball-loss", "dt-predicao-conformal"],
  },
  {
    id: "dt-revocacao",
    term: "Revocação (recall)",
    definition:
      "Proporção de casos positivos reais corretamente capturados pelo classificador (`TP / (TP + FN)`), crítica quando perder um evento raro gera custo elevado.",
    topicIds: ["dt-metricas-de-erro-do-zero", "dt-classes-desbalanceadas-e-limiares"],
    seeAlso: ["dt-precisao", "dt-f1-score", "dt-pr-auc"],
  },
  {
    id: "dt-ridge",
    term: "Ridge",
    definition:
      "Regressão linear com penalidade L2 sobre a soma dos quadrados dos coeficientes, encolhendo pesos sem zerá-los para estabilizar previsões diante de multicolinearidade.",
    topicIds: ["dt-regressao-linear-e-regularizacao"],
    seeAlso: ["dt-lasso", "dt-elasticnet", "dt-multicolinearidade"],
  },
  {
    id: "dt-roc-auc",
    term: "ROC-AUC",
    expansion: "Area Under the Receiver Operating Characteristic Curve",
    definition:
      "Probabilidade de o classificador atribuir escore maior a um positivo aleatório do que a um negativo aleatório; mede ordenação independente de limiar, mas pode mascarar excesso de falsos alarmes em classes raras.",
    topicIds: ["dt-classes-desbalanceadas-e-limiares"],
    seeAlso: ["dt-pr-auc", "dt-calibracao-probabilidades"],
  },
  {
    id: "dt-semelhanca-de-cosseno",
    term: "Semelhança de cosseno",
    definition:
      "Produto interno entre dois vetores dividido pelo produto de suas normas L2, medindo alinhamento angular independentemente da magnitude em textos TF-IDF, embeddings e perfis de recomendação.",
    topicIds: ["dt-vetores-e-distancias", "dt-nlp-classico-e-representacoes-de-texto"],
    seeAlso: ["dt-tfidf"],
  },
  {
    id: "dt-shap",
    term: "SHAP",
    expansion: "SHapley Additive exPlanations",
    definition:
      "Método de explicabilidade que decompõe a previsão de um modelo como soma das contribuições marginais de cada feature inspiradas na teoria dos jogos; explica o modelo, não causalidade do mundo.",
    topicIds: ["dt-interpretabilidade-shap-e-pdp"],
    seeAlso: ["dt-pdp-ice", "dt-importancia-por-permutacao"],
  },
  {
    id: "dt-silhueta",
    term: "Silhueta (Silhouette score)",
    definition:
      "Métrica interna de agrupamento entre `-1` e `1` que compara a coesão de cada ponto com seu próprio cluster frente à distância até o cluster vizinho mais próximo.",
    topicIds: ["dt-agrupamento-kmeans-e-hierarquico"],
    seeAlso: ["dt-kmeans", "dt-dbscan-hdbscan"],
  },
  {
    id: "dt-smote",
    term: "SMOTE",
    expansion: "Synthetic Minority Over-sampling Technique",
    definition:
      "Técnica que gera exemplos sintéticos da classe minoritária por interpolação entre vizinhos; deve rodar estritamente dentro do fold de treino e exige atenção porque distorce a calibração probabilística.",
    topicIds: ["dt-classes-desbalanceadas-e-limiares"],
    seeAlso: ["dt-calibracao-probabilidades", "dt-limiar-de-decisao"],
  },
  {
    id: "dt-srm",
    term: "SRM",
    expansion: "Sample Ratio Mismatch",
    definition:
      "Divergência estatisticamente improvável entre a proporção de tráfego configurada e a observada nos braços de um experimento A/B, indicando erro de instrumentação que invalida a leitura do teste.",
    topicIds: ["dt-experimentos-ab-rigor-estatistico"],
    seeAlso: ["dt-experimento-ab", "dt-metrica-guardrail", "dt-cuped"],
  },
  {
    id: "dt-superdispersao",
    term: "Superdispersão",
    definition:
      "Fenômeno em dados de contagem no qual a variância empírica excede a média prevista pela distribuição de Poisson, subestimando erros-padrão e motivando modelos como Binomial Negativa.",
    topicIds: ["dt-modelos-lineares-generalizados", "dt-distribuicoes-de-probabilidade"],
    seeAlso: ["dt-glm"],
  },
  {
    id: "dt-svd",
    term: "SVD",
    expansion: "Singular Value Decomposition",
    definition:
      "Fatoração matricial `A = U Sigma V^T` aplicável a qualquer matriz retangular, usada para aproximação de posto baixo, cálculo estável de PCA e sistemas de recomendação clássicos.",
    topicIds: ["dt-autovalores-e-decomposicao-svd", "dt-sistemas-de-recomendacao-classicos"],
    seeAlso: ["dt-pca", "dt-fatoracao-de-matrizes"],
  },
  {
    id: "dt-svm",
    term: "SVM",
    expansion: "Support Vector Machine",
    definition:
      "Classificador que busca o hiperplano separador de margem máxima entre classes, podendo usar kernels para fronteiras não lineares em espaços de alta dimensão após escalonamento.",
    topicIds: ["dt-arvores-de-decisao-e-knn"],
    seeAlso: ["dt-arvore-de-decisao"],
  },
  {
    id: "dt-target-encoding",
    term: "Target encoding",
    definition:
      "Substituição de categorias de alta cardinalidade pela estatística suavizada do alvo, calculada obrigatoriamente out-of-fold dentro do treino para evitar memorização e vazamento.",
    topicIds: ["dt-escalonamento-e-codificacao"],
    seeAlso: ["dt-vazamento-de-dados", "dt-pipeline-ml"],
  },
  {
    id: "dt-tendencias-paralelas",
    term: "Tendências paralelas",
    definition:
      "Suposição central do método de Diferenças em Diferenças segundo a qual grupos tratado e controle seguiriam trajetórias médias paralelas na ausência da intervenção.",
    topicIds: ["dt-diferencas-em-diferencas-e-controle-sintetico"],
    seeAlso: ["dt-did", "dt-controle-sintetico"],
  },
  {
    id: "dt-teorema-de-bayes",
    term: "Teorema de Bayes",
    definition:
      "Regra probabilística que atualiza a probabilidade de uma hipótese diante de nova evidência (`P(A|B) = P(B|A)P(A)/P(B)`), fundamental para interpretar alertas em eventos raros e inferência bayesiana.",
    topicIds: ["dt-probabilidade-e-condicionamento", "dt-inferencia-bayesiana-pratica"],
    seeAlso: ["dt-inferencia-bayesiana", "dt-precisao"],
  },
  {
    id: "dt-teste-de-permutacao",
    term: "Teste de permutação",
    definition:
      "Teste não paramétrico que gera a distribuição nula embaralhando repetidamente os rótulos de grupo para calcular o valor-p empírico sem assumir normalidade dos dados.",
    topicIds: ["dt-bootstrap-e-permutacao"],
    seeAlso: ["dt-bootstrap", "dt-valor-p"],
  },
  {
    id: "dt-teste-ks",
    term: "Teste KS",
    expansion: "Kolmogorov-Smirnov",
    definition:
      "Teste não paramétrico baseado na distância máxima entre duas funções de distribuição acumulada empíricas, usado para detectar data drift em variáveis contínuas ou separação de escores.",
    topicIds: ["dt-drift-e-monitoramento-de-modelos", "dt-testes-de-hipotese-e-poder"],
    seeAlso: ["dt-psi", "dt-data-drift"],
  },
  {
    id: "dt-tfidf",
    term: "TF-IDF",
    expansion: "Term Frequency - Inverse Document Frequency",
    definition:
      "Representação vetorial esparsa de textos que pondera a frequência local de termos ou n-gramas pelo inverso da sua ocorrência no corpus, formando linhas de base muito rápidas para classificação de NLP.",
    topicIds: ["dt-nlp-classico-e-representacoes-de-texto"],
    seeAlso: ["dt-encoder-transformer", "dt-semelhanca-de-cosseno"],
  },
  {
    id: "dt-training-serving-skew",
    term: "Training-serving skew",
    definition:
      "Divergência silenciosa entre como as features são calculadas no treino offline e como chegam à inferência em produção, causando queda imediata de desempenho após o deploy.",
    topicIds: ["dt-implantacao-segura-sombra-e-canario", "dt-empacotamento-e-servir-modelos"],
    seeAlso: ["dt-modo-sombra", "dt-pipeline-ml", "dt-onnx-runtime"],
  },
  {
    id: "dt-umap-tsne",
    term: "UMAP e t-SNE",
    definition:
      "Técnicas não lineares de projeção em 2D/3D voltadas à visualização exploratória de vizinhanças locais; não preservam distâncias globais e não devem ser interpretadas como métricas absolutas.",
    topicIds: ["dt-reducao-de-dimensionalidade"],
    seeAlso: ["dt-pca"],
  },
  {
    id: "dt-uplift",
    term: "Uplift (modelagem de)",
    definition:
      "Modelagem causal focada em estimar a mudança incremental de comportamento causada por uma ação (CATE) via meta-aprendizes ou árvores causais, em vez de prever apenas quem tem alta propensão natural.",
    topicIds: ["dt-uplift-e-efeitos-heterogeneos"],
    seeAlso: ["dt-cate", "dt-curva-qini", "dt-ate"],
  },
  {
    id: "dt-validacao-cruzada",
    term: "Validação cruzada",
    definition:
      "Avaliação que divide os dados em múltiplos folds (k-fold, estratificada, por grupo ou aninhada) para estimar o erro de generalização com menor variância mantendo o teste final intocado.",
    topicIds: ["dt-validacao-cruzada-e-estratificacao"],
    seeAlso: ["dt-group-kfold", "dt-vazamento-de-dados"],
  },
  {
    id: "dt-valor-p",
    term: "Valor-p",
    definition:
      "Probabilidade de obter uma estatística de teste pelo menos tão extrema quanto a observada assumindo que a hipótese nula é verdadeira; não mede a probabilidade de a hipótese nula estar certa.",
    topicIds: ["dt-testes-de-hipotese-e-poder"],
    seeAlso: ["dt-poder-estatistico", "dt-intervalo-de-confianca"],
  },
  {
    id: "dt-variavel-proxy",
    term: "Variável proxy",
    definition:
      "Atributo aparentemente neutro (como CEP ou histórico de agência) fortemente correlacionado com uma característica sensível, capaz de reintroduzir viés algorítmico mesmo após a remoção da coluna original.",
    topicIds: ["dt-equidade-e-vies-algoritmico"],
    seeAlso: ["dt-equidade-algoritmica", "dt-model-card"],
  },
  {
    id: "dt-vazamento-de-dados",
    term: "Vazamento de dados (data leakage)",
    definition:
      "Entrada indevida de informação do futuro, do alvo ou do conjunto de teste no processo de treino ou pré-processamento, fabricando métricas offline otimistas que desabam em produção.",
    topicIds: ["dt-vazamento-de-dados", "dt-sql-para-tabelas-de-treino"],
    seeAlso: ["dt-pipeline-ml", "dt-target-encoding", "dt-backtesting-temporal"],
  },
  {
    id: "dt-vetorizacao",
    term: "Vetorização",
    definition:
      "Substituição de laços explícitos em Python por operações matriciais contínuas em C/Fortran via NumPy ou PyTorch, acelerando ordens de grandeza no pré-processamento e treino.",
    topicIds: ["dt-numpy-e-computacao-vetorizada"],
    seeAlso: [],
  },
  {
    id: "dt-wape",
    term: "WAPE",
    expansion: "Weighted Absolute Percentage Error",
    definition:
      "Razão entre a soma dos erros absolutos e a soma dos valores reais (`sum(|y - y_hat|) / sum(|y|)`), evitando as explosões do MAPE em séries com zeros ou baixos volumes.",
    topicIds: ["dt-validacao-e-metricas-temporais"],
    seeAlso: ["dt-mase", "dt-mae-rmse", "dt-backtesting-temporal"],
  },
];
