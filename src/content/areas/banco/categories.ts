import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "bd-sql-na-ponta", label: "SQL" },
  { id: "bd-modelagem", label: "Modelagem" },
  { id: "bd-armazenamento", label: "Armazenamento e registro" },
  { id: "bd-indices-e-planos", label: "Índice, plano e estatística" },
  { id: "bd-transacoes", label: "Transação, isolamento e trava" },
  { id: "bd-administrar", label: "Administração e vigilância" },
  { id: "bd-recuperar", label: "Cópia e recuperação" },
  { id: "bd-replicar", label: "Réplica, partição e distribuição" },
  { id: "bd-mudar", label: "Mudança e migração" },
  { id: "bd-proteger", label: "Permissão, privacidade e ataque" },
  { id: "bd-escolher-modelo", label: "Outros modelos e escolha" },
  { id: "bd-comportamental", label: "Comportamental" },
];
