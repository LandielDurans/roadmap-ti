import type { Topic } from "@/domain/content";
import { defineTopic } from "../blueprint";

export const DT_FASE_07: Topic[] = [
  defineTopic("dt-agrupamento-kmeans-e-hierarquico", {
    summary:
      "Segmentar observações sem rótulos com K-Means e agrupamento hierárquico aglomerativo, escolhendo escalas, número de grupos, critérios de ligação e diagnósticos de silhueta.",
    why: "Sem um alvo supervisionado, qualquer algoritmo devolve grupos mesmo sobre ruído puro. Dominar as premissas geométricas do K-Means e dos dendrogramas evita criar zoneamentos arbitrários na Rede Serra Clara que mudam a cada semente aleatória.",
    subtopics: [
      {
        id: "dt-agrupamento-kmeans-e-hierarquico--algoritmo-kmeans-e-plusplus",
        text: "K-Means (algoritmo de Lloyd) e inicialização `k-means++`: alternar atribuição ao centroide mais próximo e recálculo das médias minimizando a inércia (soma de distâncias quadráticas), e por que `k-means++` evita mínimos locais ruins",
      },
      {
        id: "dt-agrupamento-kmeans-e-hierarquico--premissas-escala-outliers",
        text: "Premissas geométricas e fragilidades do K-Means: assume grupos convexos, aproximadamente esféricos e de variância parecida; sem padronização, variáveis de escala grande dominam a distância euclidiana e outliers arrastam centroides",
      },
      {
        id: "dt-agrupamento-kmeans-e-hierarquico--escolha-de-k-cotovelo-silhueta",
        text: "Escolha do número de grupos `k`: método do cotovelo (inércia sempre cai até `k = n`), índice de silhueta (coesão versus separação) e índice Calinski-Harabasz combinados à utilidade prática do zoneamento",
      },
      {
        id: "dt-agrupamento-kmeans-e-hierarquico--grafico-de-silhueta",
        text: "Leitura do gráfico de silhueta por observação: identificar grupos com valores negativos (pontos atribuídos ao grupo errado) ou larguras muito desiguais que o escore médio esconde",
      },
      {
        id: "dt-agrupamento-kmeans-e-hierarquico--agrupamento-hierarquico-ligacoes",
        text: "Agrupamento hierárquico aglomerativo (`AgglomerativeClustering`): critérios de ligação (`ward`, `complete`, `average`, `single`), efeito de encadeamento do `single` e por que `ward` requer distância euclidiana",
      },
      {
        id: "dt-agrupamento-kmeans-e-hierarquico--dendrogramas-e-cortes",
        text: "Leitura de dendrogramas (SciPy `linkage` e `dendrogram`): interpretar a altura das fusões para escolher cortes naturais sem fixar `k` antes da análise exploratória",
      },
      {
        id: "dt-agrupamento-kmeans-e-hierarquico--estabilidade-e-validacao",
        text: "Validação de estabilidade em aprendizado não supervisionado: reamostrar os dados com bootstrap e medir concordância dos agrupamentos via Índice de Rand Ajustado (ARI) para confirmar se a estrutura é real",
      },
      {
        id: "dt-agrupamento-kmeans-e-hierarquico--escalabilidade-minibatch",
        text: "Custo computacional: matriz de distâncias do hierárquico cresce quadraticamente em memória (`O(n²)`), enquanto `MiniBatchKMeans` escala para centenas de milhares de registros com perda mínima de qualidade",
      },
    ],
    tools: [
      "scikit-learn (`KMeans`, `MiniBatchKMeans`, `AgglomerativeClustering`, `silhouette_score`, `silhouette_samples`, `adjusted_rand_score`)",
      "SciPy (`scipy.cluster.hierarchy.linkage`, `dendrogram`)",
      "Matplotlib para gráficos de silhueta e dendrogramas",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Clustering (K-Means, Hierárquico e métricas de avaliação)",
        url: "https://scikit-learn.org/stable/modules/clustering.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Google Developers: Clustering in Machine Learning",
        url: "https://developers.google.com/machine-learning/clustering",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "An Introduction to Statistical Learning with Python (ISLP)",
        url: "https://www.statlearning.com/",
        free: true,
        lang: "en",
        note: "Capítulo 12 (Aprendizado Não Supervisionado: K-Means e Agrupamento Hierárquico).",
      },
    ],
    ai: {
      strategy:
        "Use a IA para comparar a adequação entre ligações hierárquicas e sugerir testes de estabilidade por reamostragem. Nunca peça ao assistente para nomear ou interpretar clusters sem fornecer as distribuições reais (mediana e quartis) das variáveis em cada grupo.",
      prompt:
        "Avalie o zoneamento não supervisionado abaixo e aponte se os grupos encontrados são estáveis e tecnicamente defensáveis.\n\nProblema: [ex.: agrupar 250 talhões da Rede Serra Clara por microclima e solo para calendário de manejo; sem dados pessoais].\nPré-processamento aplicado: [escalonamento, tratamento de outliers e variáveis usadas].\nResultados (k de 2 a 8): [inércia, silhueta média, proporção de pontos com silhueta negativa, ARI entre sementes/subamostras].\n\nTarefa:\n1. Diga se os números sustentam uma escolha clara de `k` ou se há sinal de estrutura fraca.\n2. Aponte quando vale testar `AgglomerativeClustering` com `ward` ou `average` em vez de K-Means.\n3. Proponha um roteiro de verificação de estabilidade com bootstrap antes de apresentar os grupos aos agrônomos.\n\nRegras:\n- Não trate o maior escore de silhueta isoladamente como verdade absoluta sem considerar tamanho e separação dos grupos.\n- Alerte se alguma variável categórica foi codificada de modo inadequado para distância euclidiana.",
    },
    challenge:
      "Usando um conjunto de 300 talhões da Rede Serra Clara descritos por altitude, declividade, retenção hídrica, amplitude térmica e horas de frio, compare `KMeans` (antes e depois de `StandardScaler`) e `AgglomerativeClustering(linkage='ward')`. Plote o dendrograma, o gráfico de silhueta para `k=3, 4, 5` e meça o ARI médio em 20 reamostragens de 80% dos dados. Entregue um resumo com o `k` escolhido, perfil mediano de cada zona e evidência de estabilidade.",
    mastery: [
      "Explica as premissas geométricas do K-Means e demonstra o impacto da falta de escalonamento e de outliers.",
      "Interpreta gráficos de silhueta por amostra além do valor médio global.",
      "Constrói e lê dendrogramas escolhendo o critério de ligação adequado (`ward`, `complete`, `average`, `single`).",
      "Mede estabilidade dos agrupamentos com reamostragem e Índice de Rand Ajustado (ARI).",
    ],
    selfCheck: [
      {
        question:
          "Por que a inércia do K-Means nunca serve sozinha para escolher o número ótimo de clusters?",
        answer:
          "A inércia (soma das distâncias quadráticas até o centroide mais próximo) diminui monotonicamente sempre que `k` aumenta, chegando a zero quando cada ponto vira seu próprio cluster (`k = n`). Sem comparar ganho marginal, silhueta, estabilidade e sentido de domínio, escolher a menor inércia levaria sempre ao maior `k` possível.",
      },
      {
        question:
          "O que é o efeito de encadeamento no agrupamento hierárquico com ligação `single`?",
        answer:
          "A ligação `single` une dois grupos pela menor distância entre quaisquer dois pontos deles. Uma fila estreita de pontos intermediários (ruído ou ponte) acaba fundindo grupos distintos em cadeias longas e irregulares, o que normalmente é evitado com `ward` ou `average`.",
      },
    ],
  }),

  defineTopic("dt-agrupamento-por-densidade-e-misturas", {
    summary:
      "Identificar grupos de formatos irregulares, densidades variadas e ruído explícito com DBSCAN e HDBSCAN, e modelar fronteiras probabilísticas suaves com modelos de mistura gaussiana (GMM).",
    why: "Dados geográficos, sensores ambientais e comportamentos reais raramente formam esferas limpas de tamanho igual. Métodos baseados em densidade dispensam fixar `k` e isolam ruído automaticamente, enquanto misturas gaussianas devolvem probabilidades de pertencimento para casos de fronteira.",
    subtopics: [
      {
        id: "dt-agrupamento-por-densidade-e-misturas--dbscan-nucleo-borda-ruido",
        text: "DBSCAN: pontos de núcleo (core points), pontos de borda e ruído (`label = -1`) definidos por raio `eps` e densidade mínima `min_samples`, descobrindo formas arbitrárias sem escolher `k`",
      },
      {
        id: "dt-agrupamento-por-densidade-e-misturas--escolha-eps-kdistance",
        text: "Escolha prática de `eps` no DBSCAN: gráfico da distância ao k-ésimo vizinho mais próximo (k-distance plot) e por que DBSCAN quebra quando a base mistura grupos muito densos com grupos esparsos",
      },
      {
        id: "dt-agrupamento-por-densidade-e-misturas--hdbscan-densidades-variaveis",
        text: "HDBSCAN (`HDBSCAN` no scikit-learn): construir hierarquia por densidade mútua alcançável e extrair clusters estáveis em densidades diferentes controlando `min_cluster_size`",
      },
      {
        id: "dt-agrupamento-por-densidade-e-misturas--gmm-e-fronteiras-suaves",
        text: "Modelos de Mistura Gaussiana (GMM, Gaussian Mixture Models): agrupamento suave (soft clustering) que estima a probabilidade de cada observação pertencer a cada componente elipsoidal",
      },
      {
        id: "dt-agrupamento-por-densidade-e-misturas--algoritmo-em",
        text: "Algoritmo EM (Expectation-Maximization) no GMM: alternar o passo E (responsabilidades dos pontos) e o passo M (atualização de pesos, médias e covariâncias) maximizando a log-verossimilhança",
      },
      {
        id: "dt-agrupamento-por-densidade-e-misturas--tipos-covariancia-gmm",
        text: "Estrutura da matriz de covariância no GMM (`full`, `tied`, `diag`, `spherical`): controlar o número de parâmetros para evitar sobreajuste e singularidade em dimensões moderadas",
      },
      {
        id: "dt-agrupamento-por-densidade-e-misturas--selecao-bic-aic",
        text: "Seleção de componentes no GMM com BIC (Bayesian Information Criterion) e AIC: penalizar complexidade extra para não dividir uma única nuvem em várias gaussianas sobrepostas",
      },
      {
        id: "dt-agrupamento-por-densidade-e-misturas--comparacao-kmeans-hdbscan-gmm",
        text: "Critério de escolha: K-Means para partição rápida e convexa, HDBSCAN quando há ruído e formatos irregulares (como vales e cristas da Rede Serra Clara) e GMM quando se precisa de probabilidades de pertinência",
      },
    ],
    tools: [
      "scikit-learn (`DBSCAN`, `HDBSCAN`, `GaussianMixture`, `NearestNeighbors`)",
      "NumPy e Matplotlib para gráficos k-distance, curvas de BIC/AIC e elipses de covariância",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: DBSCAN e HDBSCAN (agrupamento por densidade)",
        url: "https://scikit-learn.org/stable/modules/clustering.html#dbscan",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Gaussian Mixture Models (GMM) e seleção via BIC",
        url: "https://scikit-learn.org/stable/modules/mixture.html",
        free: true,
        lang: "en",
      },
      {
        kind: "curso",
        title: "Stanford CS229: Lecture Notes (EM Algorithm and Mixtures of Gaussians)",
        url: "https://cs229.stanford.edu/main_notes.pdf",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para diagnosticar por que o DBSCAN marcou quase todos os pontos como ruído ou fundiu tudo em um único cluster, e para escolher o tipo de covariância do GMM dado o número de amostras e dimensões. Confirme sempre plotando k-distance e BIC no código.",
      prompt:
        "Diagnostique o resultado de agrupamento por densidade ou mistura gaussiana abaixo.\n\nDados: [nº de observações, nº de features, distribuição espacial/tabular na Rede Serra Clara; sem dados pessoais].\nTentativa atual: [DBSCAN com eps/min_samples, HDBSCAN com min_cluster_size ou GMM com covariance_type].\nSaída observada: [nº de grupos, % de pontos rotulados como -1, ou curva de BIC/AIC por componente].\n\nTarefa:\n1. Explique por que ocorreu excesso de ruído (`-1`), fusão em um único bloco ou divergência do BIC.\n2. Sugira o procedimento exato com k-distance plot ou ajuste de `min_cluster_size` / `covariance_type`.\n3. Indique se faz sentido comparar com GMM para obter incerteza de fronteira.\n\nRegras:\n- Considere a razão entre número de amostras e número de parâmetros da matriz de covariância no GMM.\n- Não recomende aumentar dimensões sem escalonar antes.",
    },
    challenge:
      "Crie um mapa sintético de sensores da Rede Serra Clara com três microbacias alongadas de densidades diferentes (duas estreitas em vale, uma larga em platô) mais 5% de leituras isoladas de ruído. Compare `KMeans`, `DBSCAN`, `HDBSCAN` e `GaussianMixture` (selecionando componentes e `covariance_type` pelo menor BIC). Entregue um painel visual lado a lado e uma análise curta explicando onde cada método acertou, quantos ruídos o HDBSCAN isolou e quais pontos tiveram maior incerteza (`max(predict_proba) < 0.7`) no GMM.",
    mastery: [
      "Configura DBSCAN usando gráfico k-distance e explica sua limitação em bases com densidades heterogêneas.",
      "Aplica HDBSCAN para extrair clusters de densidades variadas separando ruído explicitamente.",
      "Ajusta GMM escolhendo tipo de covariância e número de componentes com BIC/AIC.",
      "Usa probabilidades posteriores do GMM para identificar observações ambíguas de fronteira.",
    ],
    selfCheck: [
      {
        question:
          "Por que o HDBSCAN resolve uma falha estrutural do DBSCAN quando há regiões densas e regiões esparsas no mesmo conjunto?",
        answer:
          "O DBSCAN usa um único raio global `eps`: um valor pequeno o suficiente para separar dois grupos densos transforma grupos esparsos em ruído (`-1`), enquanto um valor grande funde os grupos densos. O HDBSCAN constrói uma árvore hierárquica em múltiplos níveis de densidade e extrai os clusters mais persistentes em cada escala.",
      },
      {
        question:
          "Em um GMM com 20 features e apenas 250 observações, por que `covariance_type='full'` pode gerar sobreajuste ou falha numérica?",
        answer:
          "Cada componente com covariância `full` em 20 dimensões precisa estimar uma matriz simétrica 20x20 (210 parâmetros livres por cluster). Com poucas observações atribuídas a cada componente, a matriz fica mal condicionada ou singular; testar `diag` ou `tied` (ou reduzir dimensão antes) estabiliza o ajuste.",
      },
    ],
  }),

  defineTopic("dt-reducao-de-dimensionalidade", {
    summary:
      "Comprimir dados correlacionados e reduzir ruído com PCA e explorar estruturas não lineares em 2D com t-SNE e UMAP sem cair em interpretações falsas de distância global.",
    why: "Bases com dezenas de sensores ou embeddings de alta dimensão dificultam visualização, inflam variância e lentificam algoritmos baseados em distância. Saber quando usar projeção linear reversível (PCA) versus projeção exploratória não linear (t-SNE/UMAP) impede decisões erradas baseadas em mapas visuais enganosos.",
    subtopics: [
      {
        id: "dt-reducao-de-dimensionalidade--pca-variancia-explicada",
        text: "Análise de Componentes Principais (PCA, Principal Component Analysis): projetar nos eixos ortogonais de maior variância, escolher `n_components` pela curva de variância explicada acumulada (scree plot) e obrigatoriedade de padronizar antes",
      },
      {
        id: "dt-reducao-de-dimensionalidade--pca-reconstrucao-e-loadings",
        text: "Erro de reconstrução e cargas (loadings) no PCA: interpretar como as variáveis originais compõem cada componente, comprimir sensores redundantes e usar PCA dentro do `Pipeline` para não vazar estatísticas de validação",
      },
      {
        id: "dt-reducao-de-dimensionalidade--limites-lineares-do-pca",
        text: "Limites do PCA: captura apenas correlações lineares e maximiza variância total (não separação de classes), podendo descartar direções de baixa variância que carregam o sinal preditivo do alvo",
      },
      {
        id: "dt-reducao-de-dimensionalidade--truncated-svd-esparsos",
        text: "TruncatedSVD (LSA) para matrizes esparsas: por que centralizar dados destrói a esparsidade no PCA clássico e quando `TruncatedSVD` entra em contagens e matrizes TF-IDF",
      },
      {
        id: "dt-reducao-de-dimensionalidade--tsne-vizinhanca-local",
        text: "t-SNE (t-Distributed Stochastic Neighbor Embedding): preservar probabilidades de vizinhança local via divergência KL e distribuição t de Student para evitar aglomeração no centro",
      },
      {
        id: "dt-reducao-de-dimensionalidade--armadilhas-do-tsne",
        text: "Armadilhas obrigatórias do t-SNE: tamanho visual dos clusters e distância entre grupos afastados não significam nada; `perplexity` altera drasticamente o desenho e o método não projeta pontos novos nativamente",
      },
      {
        id: "dt-reducao-de-dimensionalidade--umap-fundamentos-e-parametros",
        text: "UMAP (Uniform Manifold Approximation and Projection): construir grafo fuzzy de vizinhos, controlar balanço local/global via `n_neighbors` e `min_dist`, maior velocidade e suporte a `transform` em novos dados",
      },
      {
        id: "dt-reducao-de-dimensionalidade--nao-clusterizar-cego-em-2d",
        text: "Cuidado ao encadear redução não linear com clustering ou modelos supervisionados: t-SNE/UMAP podem criar ilhas artificiais em ruído puro; sempre validar a estrutura nas features originais ou em PCA controlado",
      },
    ],
    tools: [
      "scikit-learn (`PCA`, `TruncatedSVD`, `TSNE`)",
      "umap-learn (`umap.UMAP`)",
      "Matplotlib e Seaborn para scree plots, biplots de loadings e painéis de sensibilidade a parâmetros",
    ],
    resources: [
      {
        kind: "documentacao",
        title: "scikit-learn: Decomposition (PCA e TruncatedSVD)",
        url: "https://scikit-learn.org/stable/modules/decomposition.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Manifold Learning (t-SNE e limitações práticas)",
        url: "https://scikit-learn.org/stable/modules/manifold.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "UMAP Documentation: How UMAP Works e Basic UMAP Parameters",
        url: "https://umap-learn.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a interpretação de gráficos t-SNE/UMAP e caçar afirmações inválidas sobre distâncias globais ou tamanhos de aglomerados. Rode sempre múltiplas sementes e valores de `perplexity` ou `n_neighbors` antes de concluir que um padrão existe.",
      prompt:
        "Audite o uso de redução de dimensionalidade descrito abaixo e aponte possíveis armadilhas metodológicas.\n\nObjetivo: [visualização exploratória ou pré-processamento para modelo supervisionado na Rede Serra Clara].\nMatriz de entrada: [linhas x colunas, tipo de escala, esparsidade; sem dados pessoais].\nTécnica e parâmetros testados: [PCA / t-SNE / UMAP e conclusões que pretendo tirar do gráfico].\n\nTarefa:\n1. Verifique se a técnica escolhida combina com o objetivo (pré-processamento reversível vs visualização exploratória).\n2. Aponte quais conclusões visuais sobre distância entre grupos ou tamanho de clusters seriam inválidas neste método.\n3. Indique a lista mínima de testes de sensibilidade (sementes, `perplexity` ou `n_neighbors`, variância explicada) para confirmar o achado.\n\nRegras:\n- Alerte caso o PCA tenha sido ajustado fora do pipeline antes do split.\n- Não sugira substituir features interpretáveis por componentes PCA se o ganho não foi medido.",
    },
    challenge:
      "Pegue uma matriz com 24 sensores agroclimáticos da Rede Serra Clara (com grupos correlacionados) e aplique `PCA` dentro de um `Pipeline`, plotando a variância explicada acumulada e as cargas dos dois primeiros componentes. Em seguida, gere uma grade 2x2 de projeções t-SNE variando `perplexity` (5, 30) e sementes, e uma grade equivalente de UMAP variando `n_neighbors` (5, 30). Entregue os gráficos e um parágrafo explicando qual padrão se manteve estável e qual artefato mudou com o hiperparâmetro.",
    mastery: [
      "Ajusta PCA dentro de pipelines com padronização prévia, lê scree plots e interpreta cargas dos componentes.",
      "Explica por que PCA maximiza variância e não necessariamente poder preditivo supervisionado.",
      "Configura t-SNE (`perplexity`) e UMAP (`n_neighbors`, `min_dist`) para exploração sem superinterpretar distâncias globais.",
      "Sabe quando usar `TruncatedSVD` em vez de PCA para preservar esparsidade.",
    ],
    selfCheck: [
      {
        question:
          "Em um gráfico t-SNE, o grupo A aparece três vezes maior que o grupo B e bem distante do grupo C. O que você pode concluir sobre a dispersão real de A e a distância entre A e C?",
        answer:
          "Quase nada. O t-SNE adapta a largura das gaussianas localmente para cada ponto conforme a `perplexity`, igualando densidades aparentes; portanto, o tamanho visual dos clusters não reflete a variância real, e as distâncias entre grupos separados não preservam a geometria global original.",
      },
      {
        question:
          "Se você descartar os componentes principais que explicam os últimos 5% da variância, garante que não perdeu informação útil para a classificação?",
        answer:
          "Não. O PCA é não supervisionado e olha apenas a variância de `X`. Um sinal sutil com pequena variância total (por exemplo, uma diferença fina de pressão barométrica ligada a geada) pode estar concentrado nos últimos componentes e ser decisivo para prever `y`.",
      },
    ],
  }),

  defineTopic("dt-deteccao-de-anomalias", {
    summary:
      "Detectar leituras fora do padrão e falhas raras com Isolation Forest, Local Outlier Factor (LOF) e distância de Mahalanobis, avaliando desempenho mesmo quando há poucos rótulos confirmados.",
    why: "Sensores de solo travados, quedas bruscas de bateria ou eventos climáticos inéditos raramente têm milhares de exemplos rotulados para treino supervisionado. Detecção de anomalias bem calibrada separa falhas reais de variação sazonal normal sem soterrar a operação com alarmes falsos.",
    subtopics: [
      {
        id: "dt-deteccao-de-anomalias--outlier-vs-novidade",
        text: "Detecção de outliers (dados de treino já contêm contaminação não rotulada) versus detecção de novidade (treino contém apenas comportamento normal limpo, `novelty=True` no LOF)",
      },
      {
        id: "dt-deteccao-de-anomalias--zscore-robusto-e-mahalanobis",
        text: "Linhas de base estatísticas: z-score robusto via MAD (desvio absoluto mediano) em 1D e distância de Mahalanobis (com covariância robusta `MinCovDet`) para anomalias multivariadas que parecem normais em cada coluna isolada",
      },
      {
        id: "dt-deteccao-de-anomalias--isolation-forest",
        text: "Isolation Forest: isolar observações com cortes aleatórios em árvores; pontos anômalos exigem caminhos médios mais curtos até a folha, escalando bem para tabelas médias e grandes sem cálculo de distância par a par",
      },
      {
        id: "dt-deteccao-de-anomalias--lof-densidade-local",
        text: "Local Outlier Factor (LOF): comparar a densidade local de um ponto com a dos seus k vizinhos, detectando anomalias próximas a grupos densos que métodos globais deixam passar",
      },
      {
        id: "dt-deteccao-de-anomalias--one-class-svm",
        text: "One-Class SVM e limites de fronteira: aprender uma fronteira compacta em torno dos dados normais, útil em conjuntos pequenos e bem escalonados mas sensível a outliers no treino e a `nu`/`gamma`",
      },
      {
        id: "dt-deteccao-de-anomalias--parametro-contamination-e-escores",
        text: "Trabalhar com escores contínuos (`decision_function` / `score_samples`) em vez de depender cegamente do parâmetro `contamination`: ordenar os casos mais anômalos dentro do orçamento diário de inspeção",
      },
      {
        id: "dt-deteccao-de-anomalias--avaliacao-com-poucos-rotulos",
        text: "Avaliação sob escassez de rótulos: construir um conjunto de validação rotulado manualmente (por exemplo, 100 alertas auditados + amostra aleatória), medir Precision@k / PR-AUC e usar injeção sintética realista como teste de sanidade",
      },
      {
        id: "dt-deteccao-de-anomalias--contexto-sazonal-e-falso-alarme",
        text: "Anomalias contextuais em sensores da Rede Serra Clara: uma temperatura de 4 °C é normal em julho e anômala em janeiro; incluir variáveis de contexto sazonal evita inundar a equipe de falsos alarmes",
      },
    ],
    tools: [
      "scikit-learn (`IsolationForest`, `LocalOutlierFactor`, `EllipticEnvelope`, `OneClassSVM`)",
      "SciPy e NumPy para MAD e distância de Mahalanobis robusta",
      "Matplotlib para histogramas de escores de anomalia e inspeção de séries de sensores",
    ],
    resources: [
      {
        kind: "documentacao",
        title:
          "scikit-learn: Novelty and Outlier Detection (Isolation Forest, LOF e EllipticEnvelope)",
        url: "https://scikit-learn.org/stable/modules/outlier_detection.html",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "NIST/SEMATECH Engineering Statistics Handbook: Detection of Outliers",
        url: "https://www.itl.nist.gov/div898/handbook/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Model Evaluation (Average Precision e curvas para escores contínuos)",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para listar tipos de anomalias contextuais e multivariadas que um limite fixo por coluna não pegaria e para desenhar um protocolo pequeno de rotulagem humana para avaliação. Nunca confie em um detector não supervisionado sem auditar os top-k alertas em dados reais.",
      prompt:
        "Ajude a estruturar e avaliar um detector de anomalias para leituras de sensores com poucos rótulos.\n\nCenário: [ex.: 50 estações da Rede Serra Clara enviando temperatura, umidade, radiação e tensão de bateria a cada hora; sem dados pessoais].\nTipos de falha conhecidos: [ex.: sensor travado, deriva lenta, combinação impossível de chuva com umidade baixa].\nRótulos confirmados disponíveis: [nº de incidentes confirmados e janela temporal].\n\nTarefa:\n1. Diga quais falhas exigem regras determinísticas simples (ex.: sensor travado) antes de aplicar Isolation Forest ou LOF.\n2. Proponha quais features contextuais (sazonalidade, diferença em relação a estações vizinhas) reduzem falsos alarmes.\n3. Defina como avaliar os detectores usando Precision@k e uma rodada curta de auditoria manual.\n\nRegras:\n- Distinga detecção de outliers (treino contaminado) de detecção de novidade (treino limpo).\n- Não sugira definir `contamination` sem relacionar ao orçamento real de inspeção da equipe.",
    },
    challenge:
      "Simule 5.000 leituras multivariadas da Rede Serra Clara com relação sazonal normal e injete 60 anomalias de dois tipos: 30 extremos univariados e 30 combinações multivariadas impossíveis (por exemplo, radiação solar máxima à noite). Compare z-score robusto por coluna, `EllipticEnvelope`, `IsolationForest` e `LocalOutlierFactor` medindo Precision@60 e PR-AUC sobre os escores contínuos. Entregue o código e uma tabela mostrando por que o z-score univariado falha nas anomalias combinadas.",
    mastery: [
      "Distingue detecção de outliers (treino contaminado) de detecção de novidade (treino limpo).",
      "Explica o funcionamento de Isolation Forest, LOF e distância de Mahalanobis robusta e quando cada um falha.",
      "Usa escores contínuos (`decision_function`) e orçamento de alertas (Precision@k) em vez de confiar cegamente no limiar de `contamination`.",
      "Incorpora contexto sazonal ou de vizinhança para distinguir anomalias reais de variações esperadas.",
    ],
    selfCheck: [
      {
        question:
          "Por que uma leitura pode passar intacta por regras de mínimo e máximo em cada coluna isolada e ainda assim ser uma anomalia grave?",
        answer:
          "Porque a anomalia está na relação conjunta entre variáveis (anomalia multivariada ou contextual): 28 °C é normal no verão e 95% de umidade ocorre em neblina, mas 28 °C às 3h da madrugada no inverno ou radiação solar alta com chuva forte violam a estrutura de correlação normal, sendo capturadas por Mahalanobis, Isolation Forest ou LOF.",
      },
      {
        question:
          "Qual o risco de usar `LocalOutlierFactor` padrão (sem `novelty=True`) para pontuar novos dados que chegam em produção?",
        answer:
          "No modo padrão (`novelty=False`), o LOF do scikit-learn faz apenas `fit_predict` sobre o conjunto de treino para detectar outliers presentes nele e nem expõe `predict` para observações novas. Para pontuar registros novos em produção, é preciso treinar sobre uma base limpa com `novelty=True`.",
      },
    ],
  }),

  defineTopic("dt-sistemas-de-recomendacao-classicos", {
    summary:
      "Construir sistemas de recomendação clássicos com filtragem baseada em conteúdo, filtragem colaborativa e fatoração de matrizes (SVD/ALS), lidando com feedback implícito, viés de popularidade e partida a frio.",
    why: "Recomendar protocolos de manejo, boletins técnicos ou itens de catálogo em bases esparsas exige ir além de médias globais. Entender matrizes de interação, fatores latentes e partida a frio evita sistemas que só recomendam o item mais popular ou quebram para novos usuários e novos itens.",
    subtopics: [
      {
        id: "dt-sistemas-de-recomendacao-classicos--geracao-candidatos-vs-ranqueamento",
        text: "Arquitetura em dois estágios: geração de candidatos (recuperar centenas de itens relevantes de forma rápida a partir de milhares) seguida de ranqueamento fino (ordenar os top-k com mais features)",
      },
      {
        id: "dt-sistemas-de-recomendacao-classicos--explicito-vs-implicito",
        text: "Feedback explícito (notas de 1 a 5, escasso e enviesado por quem avalia) versus feedback implícito (cliques, leituras, adoção de protocolo): ausência de interação não significa rejeição, apenas desconhecimento",
      },
      {
        id: "dt-sistemas-de-recomendacao-classicos--filtragem-por-conteudo",
        text: "Filtragem baseada em conteúdo: representar itens e perfis por vetores de atributos e semelhança de cosseno; resolve partida a frio de itens novos, mas tende a superespecializar sem descoberta cruzada",
      },
      {
        id: "dt-sistemas-de-recomendacao-classicos--colaborativa-memoria",
        text: "Filtragem colaborativa baseada em memória (user-based e item-based k-NN): por que item-based costuma ser mais estável e escalável quando o catálogo muda menos rápido que o histórico de usuários",
      },
      {
        id: "dt-sistemas-de-recomendacao-classicos--fatoracao-matrizes-svd-als",
        text: "Fatoração de matrizes (SVD regularizado e ALS, Alternating Least Squares): projetar usuários e itens em um espaço latente de baixa dimensão com vieses globais, de usuário e de item, mais regularização L2",
      },
      {
        id: "dt-sistemas-de-recomendacao-classicos--als-feedback-implicito",
        text: "Adaptação de ALS para feedback implícito (preferência binária ponderada por confiança `c_ui = 1 + alpha * r_ui`): tratar interações não observadas com peso baixo em vez de descartá-las como faltantes",
      },
      {
        id: "dt-sistemas-de-recomendacao-classicos--partida-a-frio",
        text: "Problema da partida a frio (cold start) para novos usuários e novos itens: combinar modelos híbridos (atributos de conteúdo + fatores latentes), popularidade segmentada e exploração controlada",
      },
      {
        id: "dt-sistemas-de-recomendacao-classicos--vies-popularidade-e-diversidade",
        text: "Viés de popularidade e bolhas de filtro: por que otimizar apenas acerto médio reforça poucos itens campeões e como acompanhar cobertura de catálogo e diversidade nas recomendações",
      },
      {
        id: "dt-sistemas-de-recomendacao-classicos--divisao-temporal-em-recsys",
        text: "Divisão temporal em recomendação: avaliar prevendo interações futuras a partir do histórico passado; sorteio aleatório de interações vaza padrões futuros e superestima a fatoração de matrizes",
      },
    ],
    tools: [
      "SciPy (`scipy.sparse` para matrizes CSR/CSC e `svds`) e NumPy para ALS do zero",
      "scikit-learn (`cosine_similarity`, `TfidfVectorizer` para recomendações híbridas por conteúdo)",
      "pandas ou Polars para montar splits temporais de interações usuário-item",
    ],
    resources: [
      {
        kind: "curso",
        title:
          "Google Developers: Recommendation Systems (Candidate Generation, Collaborative Filtering e Matrix Factorization)",
        url: "https://developers.google.com/machine-learning/recommendation",
        free: true,
        lang: "en",
      },
      {
        kind: "livro-livre",
        title: "Dive into Deep Learning (D2L): Recommender Systems e Matrix Factorization",
        url: "https://d2l.ai/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Pairwise metrics e Cosine Similarity",
        url: "https://scikit-learn.org/stable/modules/metrics.html#cosine-similarity",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para revisar a formulação do split temporal (garantindo ausência de vazamento) e para comparar estratégias híbridas contra partida a frio. Implemente sempre uma linha de base de popularidade segmentada antes de celebrar ganhos da fatoração de matrizes.",
      prompt:
        "Revise o desenho do sistema de recomendação clássico abaixo antes da implementação.\n\nCenário: [ex.: recomendar boletins técnicos e protocolos de manejo para talhões/cooperados da Rede Serra Clara com base em adoções passadas e características do solo; sem dados pessoais].\nTipo de sinal: [explícito ou implícito, nº de usuários/talhões, nº de itens, densidade da matriz].\nEstratégia proposta: [linha de base, modelo principal e forma de divisão treino/teste].\n\nTarefa:\n1. Verifique se a divisão treino/teste respeita a ordem temporal e evita vazar interações futuras.\n2. Aponte como o modelo lidará com um talhão recém-cadastrado e com um boletim técnico recém-publicado (partida a frio).\n3. Sugira métricas de cobertura de catálogo e viés de popularidade para acompanhar junto ao acerto.\n\nRegras:\n- Exija comparação contra linha de base de popularidade segmentada.\n- Não proponha arquiteturas profundas complexas se o volume de interações ainda é moderado.",
    },
    challenge:
      "Simule uma matriz esparsa de interações implícitas (adoção de 120 protocolos agronômicos por 400 talhões da Rede Serra Clara ao longo de 12 meses, com metadados de cultivar e altitude). Separe os últimos 2 meses como teste temporal e compare três modelos implementados em Python/NumPy/SciPy: popularidade por cultivar (linha de base), filtragem baseada em conteúdo (cosseno nos metadados) e fatoração de matrizes regularizada (ALS). Entregue um relatório curto comparando taxa de acerto nos top-5, cobertura de catálogo e desempenho exclusivo em talhões novos (partida a frio).",
    mastery: [
      "Explica a diferença de modelagem entre feedback explícito e feedback implícito em matrizes esparsas.",
      "Implementa filtragem por conteúdo e fatoração de matrizes regularizada (SVD/ALS) com split temporal.",
      "Identifica e mitiga problemas de partida a frio (usuário novo e item novo) usando estratégias híbridas.",
      "Acompanha viés de popularidade e cobertura de catálogo ao lado das métricas de relevância.",
    ],
    selfCheck: [
      {
        question:
          "Em dados de feedback implícito (como cliques ou leituras de boletins), por que substituir células vazias por zero e tratar como nota zero distorce a fatoração de matrizes?",
        answer:
          "Uma célula vazia não significa que o usuário rejeitou o item; muitas vezes ele nem chegou a vê-lo. Tratar ausência como nota zero certa iguala desconhecimento a rejeição forte. No ALS implícito, interações ausentes recebem preferência 0 com peso de confiança baixo, enquanto interações observadas recebem preferência 1 com peso maior.",
      },
      {
        question:
          "Por que um modelo de fatoração de matrizes puro não consegue recomendar nada personalizado para um item que acabou de entrar no catálogo hoje?",
        answer:
          "A fatoração de matrizes aprende o vetor latente de cada item apenas a partir do seu histórico de interações. Sem interações registradas, o item não tem vetor estimado (cold start de item), exigindo fallback baseado em conteúdo (metadados) ou exploração inicial.",
      },
    ],
  }),

  defineTopic("dt-ranqueamento-e-avaliacao-offline", {
    summary:
      "Formular problemas de ordenação com Learning to Rank (pointwise, pairwise e listwise/LambdaMART) e medir qualidade de listas com Precision@k, Recall@k, MRR, MAP e NDCG controlando viés de posição.",
    why: "Quando um técnico ou usuário só olha os cinco primeiros itens de uma lista de alertas ou recomendações, acertar a posição 1 vale muito mais do que acertar a posição 20. Métricas de classificação comum ignoram a ordem, e treinar sem corrigir viés de posição apenas imita o que o sistema antigo mostrava no topo.",
    subtopics: [
      {
        id: "dt-ranqueamento-e-avaliacao-offline--pointwise-pairwise-listwise",
        text: "Três formulações de Learning to Rank (LTR): pointwise (prever relevância de cada item isolado), pairwise (classificar qual de dois itens deve vir antes) e listwise (otimizar diretamente a ordenação da lista inteira)",
      },
      {
        id: "dt-ranqueamento-e-avaliacao-offline--lambdamart-em-gbdt",
        text: "LambdaMART no LightGBM (`lambdarank`) e XGBoost (`rank:ndcg`): usar gradientes ponderados pela variação de NDCG ao trocar pares de itens de posição, exigindo o vetor `group` por consulta ou contexto",
      },
      {
        id: "dt-ranqueamento-e-avaliacao-offline--precision-recall-at-k",
        text: "Precision@k e Recall@k: interpretar o corte `k` conforme a capacidade real de atenção ou tela; por que Precision@k cai quando há poucos itens relevantes disponíveis e Recall@k exige conhecer todos os relevantes",
      },
      {
        id: "dt-ranqueamento-e-avaliacao-offline--mrr-e-map",
        text: "MRR (Mean Reciprocal Rank, foco no primeiro acerto no topo) versus MAP (Mean Average Precision, premia concentrar todos os itens relevantes binários nas primeiras posições)",
      },
      {
        id: "dt-ranqueamento-e-avaliacao-offline--ndcg-relevancia-graduada",
        text: "NDCG@k (Normalized Discounted Cumulative Gain): suportar relevância graduada (ex.: 0, 1, 2, 3), aplicar desconto logarítmico por posição e normalizar pelo ganho ideal (IDCG) para comparar listas de tamanhos distintos",
      },
      {
        id: "dt-ranqueamento-e-avaliacao-offline--vies-de-posicao",
        text: "Viés de posição (position bias) em logs históricos: itens exibidos no topo recebem mais cliques mesmo sendo piores; treinar sobre cliques brutos sem ponderação inversa de propensão (IPS) congela o ranqueador antigo",
      },
      {
        id: "dt-ranqueamento-e-avaliacao-offline--avaliacao-por-grupo-e-empates",
        text: "Cuidados de implementação na avaliação offline: agrupar splits por consulta/sessão (nunca dividir a mesma lista entre treino e teste) e tratar empates de escore de forma determinística",
      },
      {
        id: "dt-ranqueamento-e-avaliacao-offline--offline-vs-online",
        text: "Lacuna entre métricas offline e resultado online: por que ganhos de NDCG offline podem não aparecer em teste A/B quando há efeito de novidade, latência ou métricas de negócio concorrentes",
      },
    ],
    tools: [
      "LightGBM (`LGBMRanker` com `objective='lambdarank'`) e XGBoost (`XGBRanker` com `objective='rank:ndcg'`)",
      "scikit-learn (`ndcg_score`) e funções em NumPy para Precision@k, Recall@k, MRR e MAP",
      "pandas ou Polars para agrupar consultas e montar o vetor `group` sem vazar listas entre splits",
    ],
    resources: [
      {
        kind: "curso",
        title: "Google Developers: Recommendation Systems (Ranking e avaliação offline)",
        url: "https://developers.google.com/machine-learning/recommendation",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "LightGBM Documentation: LGBMRanker e objetivo lambdarank",
        url: "https://lightgbm.readthedocs.io/en/latest/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "XGBoost Documentation: Learning to Rank (rank:ndcg e rank:pairwise)",
        url: "https://xgboost.readthedocs.io/en/stable/",
        free: true,
        lang: "en",
      },
      {
        kind: "documentacao",
        title: "scikit-learn: Ranking metrics (ndcg_score e dcg_score)",
        url: "https://scikit-learn.org/stable/modules/model_evaluation.html#ranking-metrics",
        free: true,
        lang: "en",
      },
    ],
    ai: {
      strategy:
        "Use a IA para verificar se o vetor `group` e a divisão por consulta estão corretos e para conferir fórmulas de NDCG@k e MAP em casos de borda (como listas sem nenhum item relevante). Valide sempre a implementação das métricas com testes unitários em listas pequenas calculadas à mão.",
      prompt:
        "Revise a formulação de Learning to Rank e a avaliação offline abaixo.\n\nProblema: [ex.: ordenar diariamente os 30 talhões mais prioritários para vistoria técnica na Rede Serra Clara, com relevância graduada 0 a 3; sem dados pessoais].\nAbordagem comparada: [modelo pointwise com regressão/classificação vs `LGBMRanker` com `lambdarank`].\nEsquema de validação e métricas: [tipo de split, valor de k, tratamento de listas sem positivos].\n\nTarefa:\n1. Verifique se o split impede que itens do mesmo dia/consulta apareçam no treino e na validação.\n2. Compare quando NDCG@k é mais informativo que MAP ou MRR para esta tarefa.\n3. Aponte se há risco de viés de posição nos dados históricos coletados e como mitigá-lo.\n\nRegras:\n- Inclua um caso de borda (lista com zero itens relevantes ou escores empatados) para testar a função de métrica.\n- Não sugira misturar métricas de classificação global como substituto de NDCG@k.",
    },
    challenge:
      "Implemente do zero em Python/NumPy as funções `precision_at_k`, `recall_at_k`, `mrr_at_k`, `map_at_k` e `ndcg_at_k` (conferindo `ndcg_at_k` contra `scikit-learn.metrics.ndcg_score`). Em seguida, simule 200 dias de priorização de vistoria em 25 talhões da Rede Serra Clara com relevância graduada de 0 a 3 e compare um `LGBMRegressor` (pointwise) contra um `LGBMRanker(objective='lambdarank')` usando split temporal por dia. Entregue os testes das métricas e a tabela de NDCG@5 e Precision@5 no teste.",
    mastery: [
      "Diferencia abordagens pointwise, pairwise e listwise (LambdaMART) e configura corretamente o vetor `group` em LightGBM ou XGBoost.",
      "Implementa e interpreta Precision@k, Recall@k, MRR, MAP e NDCG@k, incluindo relevância graduada e casos de borda.",
      "Separa consultas/listas inteiras entre treino e teste evitando vazamento intra-lista.",
      "Explica como o viés de posição contamina logs de clique e por que ganhos offline precisam de confirmação online.",
    ],
    selfCheck: [
      {
        question:
          "Por que o NDCG@5 distingue melhor dois ranqueadores do que o Precision@5 quando existem níveis diferentes de urgência (0 = normal, 1 = atenção, 3 = crítico)?",
        answer:
          "O Precision@5 trata relevância como binária e dá o mesmo peso para um item na posição 1 ou na posição 5. Já o NDCG@5 pondera o grau de relevância (3 vale muito mais que 1) e aplica desconto logarítmico pela posição, premiando fortemente colocar os casos críticos no topo da lista.",
      },
      {
        question:
          "O que dá errado se você usar `train_test_split` linha a linha em uma tabela de ranqueamento onde cada dia gera uma lista de 25 talhões?",
        answer:
          "Talhões do mesmo dia (mesma consulta/contexto climático) acabam divididos entre treino e teste. O modelo vaza o contexto exato daquela data, e a avaliação de NDCG fica artificialmente inflada e incoerente com o uso real, onde todos os talhões de um novo dia precisam ser ordenados juntos.",
      },
    ],
  }),
];
