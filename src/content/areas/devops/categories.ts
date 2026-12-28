import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "dv-terminal-e-automacao", label: "Terminal, script e Python" },
  { id: "dv-fluxo-e-medidas", label: "Fluxo de entrega e medidas" },
  { id: "dv-pipelines", label: "Pipeline" },
  { id: "dv-imagens", label: "Pacote e imagem" },
  { id: "dv-segredos-e-origem", label: "Segredo, configuração e origem" },
  { id: "dv-infra-como-codigo", label: "Infraestrutura em arquivo" },
  { id: "dv-kubernetes", label: "Kubernetes" },
  { id: "dv-observar", label: "Observabilidade" },
  { id: "dv-publicar", label: "Publicação e volta" },
  { id: "dv-metas-e-carga", label: "Metas, carga e resistência" },
  { id: "dv-incidente", label: "Incidente e diagnóstico" },
  { id: "dv-comportamental", label: "Comportamental, plataforma e custo" },
];
