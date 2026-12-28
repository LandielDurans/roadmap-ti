import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "an-pergunta-e-numero", label: "Pergunta e definição" },
  { id: "an-planilha-na-mesa", label: "Planilha" },
  { id: "an-sql-ao-vivo", label: "SQL para responder" },
  { id: "an-dado-sujo", label: "Limpeza e origem" },
  { id: "an-estatistica-em-portugues", label: "Estatística explicada" },
  { id: "an-grafico-e-painel", label: "Gráfico, indicador e painel" },
  { id: "an-python-na-pratica", label: "Python e pandas" },
  { id: "an-produto-e-experimento", label: "Produto e experimento" },
  { id: "an-caso", label: "Caso aberto" },
  { id: "an-cuidado-e-ia", label: "Privacidade, justiça e IA" },
  { id: "an-comportamental", label: "Comportamental" },
];
