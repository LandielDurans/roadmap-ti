import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "ae-fundamentos", label: "O papel e a base" },
  { id: "ae-python", label: "Python e SQL" },
  { id: "ae-criterio", label: "Requisito, casos e métrica" },
  { id: "ae-contrato", label: "Contrato e saída validada" },
  { id: "ae-servicos", label: "Serviço, streaming e fila" },
  { id: "ae-resiliencia", label: "Falha, latência e custo" },
  { id: "ae-avaliacao", label: "Avaliação contínua" },
  { id: "ae-recuperacao", label: "Busca e dados em produção" },
  { id: "ae-agentes-efeito", label: "Agentes e ferramentas" },
  { id: "ae-observacao", label: "Observação e incidente" },
  { id: "ae-seguranca", label: "Segurança, privacidade e norma" },
  { id: "ae-hospedagem", label: "Modelo próprio e ajuste" },
  { id: "ae-desenho", label: "Desenho de sistema" },
  { id: "ae-comportamental", label: "Comportamental" },
];
