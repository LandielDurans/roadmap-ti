import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "be-java", label: "Java e JVM" },
  { id: "be-poo-testes", label: "POO, testes e qualidade" },
  { id: "be-algoritmos", label: "Algoritmos" },
  { id: "be-concorrencia", label: "Concorrência" },
  { id: "be-banco", label: "Banco de dados" },
  { id: "be-spring", label: "Spring e APIs" },
  { id: "be-arquitetura", label: "Arquitetura e system design" },
  { id: "be-operacao", label: "Nuvem e operação" },
  { id: "be-seguranca", label: "Segurança" },
  { id: "be-ia", label: "IA no back-end" },
  { id: "be-comportamental", label: "Comportamental" },
];
