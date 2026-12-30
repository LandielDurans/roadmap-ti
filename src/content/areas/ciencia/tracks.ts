import type { Track } from "@/domain/content";

export const TRACKS: Track[] = [
  {
    id: "dt-fund",
    label: "Fundamentos & Python Científico",
    description:
      "Formulação de problemas preditivos, Python puro, reprodutibilidade, NumPy, pandas/Polars e visualização diagnóstica.",
    color: "#9eb7fa",
    icon: "terminalBox",
  },
  {
    id: "dt-mat",
    label: "Matemática para Modelos",
    description:
      "Probabilidade, variáveis aleatórias, vetores, matrizes, gradientes, otimização numérica e decomposição SVD.",
    color: "#c4b5fd",
    icon: "sigma",
  },
  {
    id: "dt-stat",
    label: "Estatística & Inferência",
    description:
      "Distribuições, máxima verossimilhança, testes de hipótese, reamostragem, estatística bayesiana, GLMs e incerteza conformal.",
    color: "#7dd3fc",
    icon: "chartBar",
  },
  {
    id: "dt-feat",
    label: "Dados, Features & Validação",
    description:
      "SQL para tabelas de treino, splits sem vazamento, validação cruzada, imputação, codificação e pipelines scikit-learn.",
    color: "#6ee7b7",
    icon: "funnel",
  },
  {
    id: "dt-sup",
    label: "Aprendizado Supervisionado",
    description:
      "Modelos lineares, regularização, árvores, Random Forest, Gradient Boosting, calibração, limiares e interpretabilidade.",
    color: "#fde047",
    icon: "target",
  },
  {
    id: "dt-nao",
    label: "Não Supervisionado & Recomendação",
    description:
      "Agrupamento (K-Means, HDBSCAN, GMM), redução de dimensionalidade, detecção de anomalias, recomendação e ranqueamento.",
    color: "#fdba74",
    icon: "chartScatter",
  },
  {
    id: "dt-ts",
    label: "Séries Temporais & Previsão",
    description:
      "Decomposição, validação temporal, suavização exponencial, SARIMAX, GBDT para séries e previsão probabilística.",
    color: "#5eead4",
    icon: "chartLine",
  },
  {
    id: "dt-dl",
    label: "Deep Learning sob Medida",
    description:
      "Backpropagation, PyTorch, estabilidade de treino, CNNs para visão, NLP clássico e encoders pré-treinados.",
    color: "#f9a8d4",
    icon: "brain",
  },
  {
    id: "dt-causal",
    label: "Experimentação & Causalidade",
    description:
      "Testes A/B rigorosos, CUPED, bandits, DAGs causais, propensity score, diferenças em diferenças e uplift.",
    color: "#fca5a5",
    icon: "flask",
  },
  {
    id: "dt-mlops",
    label: "MLOps, Ética & Carreira",
    description:
      "MLflow, DVC, servir modelos, testes de ML, monitoramento de drift, equidade, governança, impacto e entrevistas.",
    color: "#cbd5e1",
    icon: "rocket",
  },
];
