import type { Phase } from "@/domain/content";

export const PHASES: Phase[] = [
  {
    id: "dt-fase-0",
    order: 0,
    code: "CARTA 0",
    title: "Primeiros passos na ciência de dados",
    short: "Primeiros passos",
    description:
      "O papel de quem modela sob incerteza, formulação de problemas preditivos, Python puro, tabelas sem bibliotecas pesadas, ambiente reproduzível e primeira linha de base.",
    outcomes: [
      "Você decide quando um problema pede modelo preditivo, inferência causal ou regra simples.",
      "Você manipula arquivos tabulares e calcula estatísticas básicas em Python puro sem depender de pacotes externos.",
      "Você configura um ambiente reproduzível com sementes fixas, ambiente virtual e controle de versão.",
      "Você constrói e mede uma linha de base honesta antes de treinar qualquer algoritmo complexo.",
    ],
    milestoneProjectIds: ["dt-p01-linha-de-base-geada"],
  },
  {
    id: "dt-fase-1",
    order: 1,
    code: "CARTA 1",
    title: "Probabilidade, vetores e dados para modelagem",
    short: "Probabilidade e vetores",
    description:
      "Probabilidade condicional e Bayes, variáveis aleatórias, vetores e distâncias, matrizes, SQL para tabelas de treino com corte temporal, divisão de dados e métricas do zero.",
    outcomes: [
      "Você atualiza probabilidades com o teorema de Bayes e simula esperança e variância em Python puro.",
      "Você implementa produto interno, normas, semelhança de cosseno e multiplicação matricial sem caixa-preta.",
      "Você monta tabelas de treino em SQL respeitando a unidade de observação e o corte temporal sem vazar o futuro.",
      "Você divide dados em treino, validação e teste e escreve métricas de regressão e classificação do zero.",
    ],
    milestoneProjectIds: ["dt-p01-linha-de-base-geada"],
  },
  {
    id: "dt-fase-2",
    order: 2,
    code: "CARTA 2",
    title: "Cálculo, otimização e pilha científica",
    short: "Cálculo e pilha Python",
    description:
      "Derivadas parciais e regra da cadeia, descida do gradiente, autovalores e SVD, vetorização com NumPy, tabelas de atributos em pandas/Polars e visualização diagnóstica.",
    outcomes: [
      "Você calcula gradientes de funções de perda e implementa descida do gradiente para ajustar parâmetros.",
      "Você relaciona autovalores e decomposição SVD à compressão de matrizes e projeções lineares.",
      "Você substitui laços lentos por operações vetorizadas e broadcasting no NumPy.",
      "Você gera gráficos diagnósticos de resíduos, distribuições e fronteiras de decisão em Python.",
    ],
    milestoneProjectIds: ["dt-p02-otimizador-e-diagnostico-climatico"],
  },
  {
    id: "dt-fase-3",
    order: 3,
    code: "CARTA 3",
    title: "Estatística inferencial e modelagem probabilística",
    short: "Estatística inferencial",
    description:
      "Distribuições de probabilidade, máxima verossimilhança, testes de hipótese e poder, bootstrap e permutação, inferência bayesiana aplicada e modelos lineares generalizados.",
    outcomes: [
      "Você escolhe distribuições adequadas para eventos binários, contagens, taxas e medidas contínuas.",
      "Você estima parâmetros por máxima verossimilhança e calcula intervalos de confiança por bootstrap.",
      "Você desenha testes de hipótese controlando erro tipo I, poder estatístico e múltiplas comparações.",
      "Você atualiza crenças com estatística bayesiana e ajusta modelos lineares generalizados (GLM) para contagens e proporções.",
    ],
    milestoneProjectIds: ["dt-p03-inferencia-e-glm-agroclimatico"],
  },
  {
    id: "dt-fase-4",
    order: 4,
    code: "CARTA 4",
    title: "Preparação de dados, features e validação rigorosa",
    short: "Features e validação",
    description:
      "Vazamento de dados, validação cruzada estratificada e por grupo, tratamento de ausentes, escalonamento e codificação, engenharia de atributos e pipelines no scikit-learn.",
    outcomes: [
      "Você identifica e elimina vazamento de alvo, vazamento temporal e vazamento de pré-processamento.",
      "Você escolhe entre k-fold estratificado, por grupo ou temporal conforme a estrutura real dos dados.",
      "Você trata valores ausentes, escalas e variáveis categóricas dentro de um pipeline reproduzível.",
      "Você cria e seleciona features de domínio medindo ganho real fora da amostra.",
    ],
    milestoneProjectIds: ["dt-p04-pipeline-sem-vazamento"],
  },
  {
    id: "dt-fase-5",
    order: 5,
    code: "CARTA 5",
    title: "Aprendizado supervisionado: regressão e classificação",
    short: "Supervisionado",
    description:
      "Regressão linear e regularização, regressão logística, dilema viés-variância, árvores e SVM, Random Forest, Gradient Boosting (XGBoost, LightGBM, CatBoost) e busca de hiperparâmetros.",
    outcomes: [
      "Você ajusta modelos lineares regularizados (Ridge, Lasso, ElasticNet) e diagnostica resíduos e colinearidade.",
      "Você lê curvas de aprendizado para distinguir subajuste de sobreajuste antes de trocar de algoritmo.",
      "Você treina e regulariza ensembles de árvores (Random Forest, XGBoost, LightGBM e CatBoost) em dados tabulares.",
      "Você conduz busca de hiperparâmetros com validação cruzada e Optuna respeitando o conjunto de teste intocado.",
    ],
    milestoneProjectIds: ["dt-p05-previsao-safra-e-geada"],
  },
  {
    id: "dt-fase-6",
    order: 6,
    code: "CARTA 6",
    title: "Avaliação avançada, calibração e interpretabilidade",
    short: "Calibração e SHAP",
    description:
      "Classes desbalanceadas e escolha de limiar, calibração de probabilidades, interpretabilidade (SHAP, PDP), análise de erros por fatia, predição conformal e equidade algorítmica.",
    outcomes: [
      "Você avalia eventos raros com PR-AUC e escolhe limiares de decisão a partir da matriz de custos.",
      "Você mede e corrige probabilidades mal calibradas usando Brier score, Platt scaling e regressão isotônica.",
      "Você explica previsões globais e locais com importância por permutação, PDP e SHAP sem confundir correlação com causa.",
      "Você quantifica incerteza com predição conformal e audita disparidades entre subgrupos.",
    ],
    milestoneProjectIds: ["dt-p05-previsao-safra-e-geada"],
  },
  {
    id: "dt-fase-7",
    order: 7,
    code: "CARTA 7",
    title: "Aprendizado não supervisionado e recomendação",
    short: "Clustering e recsys",
    description:
      "K-Means e agrupamento hierárquico, DBSCAN/HDBSCAN e misturas gaussianas, PCA/t-SNE/UMAP, detecção de anomalias, sistemas de recomendação clássicos e métricas de ranqueamento.",
    outcomes: [
      "Você segmenta dados sem rótulo escolhendo entre K-Means, agrupamento hierárquico, HDBSCAN e GMM.",
      "Você aplica PCA para compressão e usa t-SNE/UMAP com critério para explorar estruturas de alta dimensão.",
      "Você constrói detectores de anomalias para falhas de sensores com poucos exemplos rotulados.",
      "Você implementa recomendação colaborativa e avalia listas ranqueadas com Precision@k, MAP e NDCG.",
    ],
    milestoneProjectIds: ["dt-p06-zoneamento-anomalias-e-recomendacao"],
  },
  {
    id: "dt-fase-8",
    order: 8,
    code: "CARTA 8",
    title: "Séries temporais e previsão",
    short: "Séries temporais",
    description:
      "Decomposição STL e autocorrelação, validação e métricas temporais, suavização exponencial (ETS), estacionariedade e SARIMAX, GBDT para séries e previsão probabilística e hierárquica.",
    outcomes: [
      "Você decompõe séries em tendência, múltiplas sazonalidades e ruído e lê gráficos ACF e PACF.",
      "Você valida modelos temporais com janelas expansivas e deslizantes usando MASE, WAPE e sMAPE.",
      "Você compara modelos estatísticos clássicos (ETS, SARIMAX) com modelos tabulares (lags e séries globais).",
      "Você produz intervalos de previsão com regressão quantílica e reconcilia previsões hierárquicas.",
    ],
    milestoneProjectIds: ["dt-p07-previsao-hidrica-e-termica"],
  },
  {
    id: "dt-fase-9",
    order: 9,
    code: "CARTA 9",
    title: "Deep Learning sob medida com PyTorch",
    short: "Deep Learning",
    description:
      "Redes densas e backpropagation, tensores e laço de treino em PyTorch, regularização e estabilidade, CNNs para visão, NLP clássico com TF-IDF e ajuste de encoders pré-treinados.",
    outcomes: [
      "Você escreve laços de treino limpos e reproduzíveis em PyTorch usando Dataset, DataLoader e autograd.",
      "Você diagnostica explosão ou desaparecimento de gradientes e estabiliza o treino com normalização, Dropout e AdamW.",
      "Você aplica redes convolucionais e aprendizado por transferência em problemas de visão computacional.",
      "Você compara modelos clássicos de texto (TF-IDF) com encoders pré-treinados para classificação supervisionada.",
    ],
    milestoneProjectIds: ["dt-p08-visao-e-laudos-em-pytorch"],
  },
  {
    id: "dt-fase-10",
    order: 10,
    code: "CARTA 10",
    title: "Experimentação avançada e inferência causal",
    short: "Causalidade e A/B",
    description:
      "Experimentação A/B com rigor estatístico, CUPED e bandits, grafos causais (DAGs), escore de propensão e pareamento, diferenças em diferenças, controle sintético e modelagem de uplift.",
    outcomes: [
      "Você detecta problemas de sorteio (SRM), aplica correção sequencial e reduz variância com CUPED.",
      "Você desenha DAGs causais para distinguir confundidores, mediadores e colisores antes de ajustar covariáveis.",
      "Você estima efeitos causais em dados observacionais com propensity score, IPW, DiD e controle sintético.",
      "Você modela efeitos heterogêneos (CATE/uplift) para direcionar intervenções a quem realmente responde.",
    ],
    milestoneProjectIds: ["dt-p09-experimento-e-efeito-causal-irrigacao"],
  },
  {
    id: "dt-fase-11",
    order: 11,
    code: "CARTA 11",
    title: "MLOps para modelos preditivos em produção",
    short: "MLOps preditivo",
    description:
      "Rastreamento e versionamento com MLflow e DVC, empacotamento e serviço em lote/online, testes automatizados de ML, detecção de drift, publicação sombra/canário e Model Cards.",
    outcomes: [
      "Você versiona conjuntos de dados, parâmetros e artefatos de treino garantindo reprodutibilidade ponta a ponta.",
      "Você empacota modelos para inferência em lote ou API HTTP validada com FastAPI e ONNX Runtime.",
      "Você escreve suítes de testes comportamentais, de esquema e de regressão de métricas antes do deploy.",
      "Você monitora data drift, concept drift e calibração em produção, documentando limites em um Model Card.",
    ],
    milestoneProjectIds: ["dt-p10-servico-mlops-e-monitoramento-drift"],
  },
  {
    id: "dt-fase-12",
    order: 12,
    code: "CARTA 12",
    title: "Desenho de sistemas de ML, negócios e carreira",
    short: "Sistemas e carreira",
    description:
      "Tradução de métricas técnicas em impacto de negócio, desenho de sistemas de ML no quadro, portfólio científico reproduzível, entrevistas técnicas e especializações na área.",
    outcomes: [
      "Você traduz ganhos de AUC, RMSE ou calibração em matriz de custos e impacto financeiro ou operacional.",
      "Você conduz um desenho completo de sistema de ML no quadro cobrindo dados, treino, métricas online e gargalos.",
      "Você monta um portfólio reproduzível com linha de base, análise de erros e decisão explícita de negócio.",
      "Você se prepara para entrevistas de estatística, SQL de modelagem, ML clássico e estudos de caso.",
    ],
    milestoneProjectIds: ["dt-p11-sistema-preditivo-completo-serra-clara"],
  },
];
