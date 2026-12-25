import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "fe-html-css", label: "HTML e CSS" },
  { id: "fe-javascript", label: "JavaScript e TypeScript" },
  { id: "fe-react", label: "React e Next.js" },
  { id: "fe-design", label: "Design e UX" },
  { id: "fe-ia", label: "IA na interface" },
  { id: "fe-acessibilidade", label: "Acessibilidade" },
  { id: "fe-desempenho", label: "Desempenho e navegador" },
  { id: "fe-testes", label: "Testes e ferramentas" },
  { id: "fe-seguranca", label: "Segurança" },
  { id: "fe-critica", label: "Pensamento crítico e criativo" },
  { id: "fe-comportamental", label: "Comportamental" },
];
