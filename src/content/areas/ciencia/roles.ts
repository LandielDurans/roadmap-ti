import type { Role } from "@/domain/content";

// Sete cargos de IA e ciência de dados. Sem remuneração: foco no que o cargo faz e como comprovar.
export const ROLES: Role[] = [
  {
    id: "dt-cientista-dados-junior",
    name: "Cientista de Dados Júnior",
    tag: "Porta de entrada",
    description:
      "Constrói tabelas de treino em SQL sem vazamento temporal, explora dados em Python, implementa linhas de base honestas e treina modelos tabulares sob revisão. Investiga erros por subgrupo e documenta experimentos reproduzíveis.",
    coreTopicIds: [
      "dt-formular-problema-de-ml",
      "dt-sql-para-tabelas-de-treino",
      "dt-vazamento-de-dados",
      "dt-pipelines-em-scikit-learn",
      "dt-regressao-logistica-e-probabilidades",
      "dt-metricas-de-erro-do-zero",
    ],
    portfolioProjectIds: [
      "dt-p01-linha-de-base-geada",
      "dt-p02-otimizador-e-diagnostico-climatico",
      "dt-p04-pipeline-sem-vazamento",
    ],
    entryTips: [
      "Mostre um projeto que compare uma linha de base simples contra o modelo final na mesma divisão temporal, provando o ganho real.",
      "Treine montar tabelas de treino em SQL com janelas passadas (`ROWS BETWEEN ... PRECEDING`) sem incluir a data do alvo.",
      "Explique em voz alta como evita vazamento de imputação e escalonamento usando `Pipeline` e `ColumnTransformer` dentro da validação cruzada.",
    ],
  },
  {
    id: "dt-cientista-dados-produto",
    name: "Cientista de Dados de Produto e Experimentação",
    tag: "A/B / Causalidade",
    description:
      "Desenha testes A/B com rigor estatístico, calcula poder e duração mínima, investiga Sample Ratio Mismatch, aplica redução de variância com CUPED e estima impacto causal em lançamentos onde o sorteio não é possível.",
    coreTopicIds: [
      "dt-testes-de-hipotese-e-poder",
      "dt-bootstrap-e-permutacao",
      "dt-experimentos-ab-rigor-estatistico",
      "dt-reducao-de-variancia-e-bandits",
      "dt-grafos-causais-e-confundimento",
      "dt-diferencas-em-diferencas-e-controle-sintetico",
    ],
    portfolioProjectIds: [
      "dt-p03-inferencia-e-glm-agroclimatico",
      "dt-p09-experimento-e-efeito-causal-irrigacao",
    ],
    entryTips: [
      "Apresente um estudo completo de experimento A/B incluindo checagem de SRM, métricas guardrail e redução de variância via CUPED.",
      "Saiba desenhar um DAG causal simples e explicar por que ajustar para um colisor cria correlação espúria em vez de remover viés.",
      "Traduza incerteza estatística em recomendação prática de lançamento, deixando claro o risco de falso positivo e o efeito mínimo relevante.",
    ],
  },
  {
    id: "dt-cientista-dados-pleno",
    name: "Cientista de Dados Pleno (Modelagem Preditiva)",
    tag: "Tabular / Calibração",
    description:
      "Conduz o ciclo completo de modelagem supervisionada em dados tabulares: engenharia de features, ensembles com Gradient Boosting, calibração de probabilidades, seleção de limiar orientada a custo, análise de erros com SHAP e acompanhamento pós-lançamento.",
    coreTopicIds: [
      "dt-validacao-cruzada-e-estratificacao",
      "dt-engenharia-e-selecao-de-features",
      "dt-gradient-boosting-xgboost-lightgbm",
      "dt-classes-desbalanceadas-e-limiares",
      "dt-calibracao-de-probabilidades",
      "dt-interpretabilidade-shap-e-pdp",
    ],
    portfolioProjectIds: [
      "dt-p04-pipeline-sem-vazamento",
      "dt-p05-previsao-safra-e-geada",
      "dt-p10-servico-mlops-e-monitoramento-drift",
    ],
    entryTips: [
      "Demonstre um classificador em evento raro avaliado com PR-AUC, diagrama de confiabilidade antes e depois da calibração e limiar justificado por matriz de custos.",
      "Mostre análise de erros por fatia crítica revelando onde o modelo falha mais e qual melhoria de dado ou feature resolveu o problema.",
      "Explique a diferença entre explicação local do modelo (SHAP) e efeito causal real de alterar uma variável.",
    ],
  },
  {
    id: "dt-cientista-dados-risco-credito",
    name: "Cientista de Dados em Risco, Fraude e Crédito",
    tag: "Calibração / Equidade",
    description:
      "Desenvolve modelos de escore probabilístico sob forte desbalanceamento, atraso de rótulos e exigência regulatória. Cuida de calibração rigorosa, monitoramento de estabilidade populacional (PSI), auditoria de equidade e explicabilidade documentada.",
    coreTopicIds: [
      "dt-modelos-lineares-generalizados",
      "dt-classes-desbalanceadas-e-limiares",
      "dt-calibracao-de-probabilidades",
      "dt-incerteza-e-predicao-conformal",
      "dt-equidade-e-vies-algoritmico",
      "dt-governanca-privacidade-e-model-cards",
    ],
    portfolioProjectIds: [
      "dt-p05-previsao-safra-e-geada",
      "dt-p10-servico-mlops-e-monitoramento-drift",
      "dt-p11-sistema-preditivo-completo-serra-clara",
    ],
    entryTips: [
      "Prove que você diferencia ordenação (ROC-AUC) de calibração (Brier score e confiabilidade), essencial quando a probabilidade vira taxa ou limite.",
      "Leve um Model Card completo descrevendo desempenho por subgrupo, variáveis proxy auditadas e limites conhecidos de uso.",
      "Saiba explicar como monitorar degradação quando o rótulo verdadeiro demora semanas ou meses para chegar.",
    ],
  },
  {
    id: "dt-cientista-previsao-demanda",
    name: "Cientista de Séries Temporais e Previsão de Demanda",
    tag: "Previsão / Séries",
    description:
      "Constrói sistemas de previsão multi-horizonte para estoque, energia, clima ou demanda hierárquica. Combina modelos estatísticos (ETS, SARIMAX), modelos globais em Gradient Boosting e previsões probabilísticas em quantis com backtesting rigoroso.",
    coreTopicIds: [
      "dt-anatomia-e-decomposicao-temporal",
      "dt-validacao-e-metricas-temporais",
      "dt-suavizacao-exponencial-e-ets",
      "dt-estacionariedade-e-sarimax",
      "dt-ml-para-series-temporais",
      "dt-previsao-probabilistica-e-hierarquica",
    ],
    portfolioProjectIds: [
      "dt-p07-previsao-hidrica-e-termica",
      "dt-p11-sistema-preditivo-completo-serra-clara",
    ],
    entryTips: [
      "Apresente backtesting com múltiplas janelas de origem comparando ETS, SARIMAX e LightGBM global contra uma linha de base ingênua sazonal usando MASE e WAPE.",
      "Explique por que prever apenas a média distorce decisões de estoque ou reserva quando o custo de faltar é maior do que o de sobrar.",
      "Mostre domínio de reconciliação hierárquica para que previsões por unidade somem com coerência no nível regional.",
    ],
  },
  {
    id: "dt-engenheiro-ml-aplicado",
    name: "Engenheiro(a) de Machine Learning Aplicado (MLOps)",
    tag: "PyTorch / Produção",
    description:
      "Leva modelos preditivos e redes neurais sob medida do experimento ao serviço estável. Versiona dados e artefatos com DVC e MLflow, empacota inferência em lote ou ONNX/FastAPI, cria suítes de testes comportamentais e vigia drift em produção.",
    coreTopicIds: [
      "dt-pytorch-tensores-e-laco-de-treino",
      "dt-rastreamento-e-registro-de-experimentos",
      "dt-empacotamento-e-servir-modelos",
      "dt-testes-para-sistemas-de-ml",
      "dt-drift-e-monitoramento-de-modelos",
      "dt-implantacao-segura-sombra-e-canario",
    ],
    portfolioProjectIds: [
      "dt-p08-visao-e-laudos-em-pytorch",
      "dt-p10-servico-mlops-e-monitoramento-drift",
      "dt-p11-sistema-preditivo-completo-serra-clara",
    ],
    entryTips: [
      "Mostre um serviço FastAPI + ONNX Runtime com validação de contrato, testes de invariância em `pytest` e benchmark de latência medido.",
      "Demonstre como detecta desalinhamento entre treino e serviço (training-serving skew) usando modo sombra antes de virar tráfego real.",
      "Versione dados, parâmetros e métricas num repositório onde outro engenheiro reproduza o artefato final com um comando.",
    ],
  },
  {
    id: "dt-cientista-dados-senior-staff",
    name: "Cientista de Dados Sênior / Staff",
    tag: "Estratégia / Sistemas",
    description:
      "Define quando um problema merece modelagem, qual formulação gera maior retorno operacional e como desenhar sistemas preditivos ponta a ponta com governança, monitoramento, experimentação contínua e impacto financeiro auditável.",
    coreTopicIds: [
      "dt-formular-problema-de-ml",
      "dt-uplift-e-efeitos-heterogeneos",
      "dt-implantacao-segura-sombra-e-canario",
      "dt-governanca-privacidade-e-model-cards",
      "dt-traduzir-metrica-de-ml-em-impacto",
      "dt-desenho-de-sistema-de-ml-no-quadro",
    ],
    portfolioProjectIds: [
      "dt-p09-experimento-e-efeito-causal-irrigacao",
      "dt-p10-servico-mlops-e-monitoramento-drift",
      "dt-p11-sistema-preditivo-completo-serra-clara",
    ],
    entryTips: [
      "Leve decisões documentadas (ADRs) justificando por que descartou abordagens mais complexas em favor de soluções mais calibradas ou baratas de operar.",
      "Treine conduzir desenho de sistemas de ML no quadro conectando formulação do alvo, coleta de rótulos, métricas offline/online, feedback loops e rollback.",
      "Mostre casos em que uma mudança na política de decisão ou na coleta do dado trouxe mais impacto do que trocar de algoritmo.",
    ],
  },
];
