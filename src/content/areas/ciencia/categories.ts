import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "dt-estatistica-e-probabilidade", label: "Estatística, probabilidade e inferência" },
  { id: "dt-ml-classico-e-validacao", label: "ML clássico, features e validação" },
  {
    id: "dt-avaliacao-calibracao-e-vies",
    label: "Avaliação, calibração, interpretabilidade e equidade",
  },
  {
    id: "dt-series-e-nao-supervisionado",
    label: "Séries temporais, agrupamento e recomendação",
  },
  { id: "dt-deep-learning-e-nlp", label: "Deep Learning sob medida e NLP" },
  { id: "dt-causalidade-e-experimentos", label: "Experimentação A/B e inferência causal" },
  { id: "dt-mlops-e-sistemas", label: "MLOps, drift e desenho de sistemas de ML" },
];
