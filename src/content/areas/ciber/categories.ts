import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "cs-fundamentos", label: "Fundamentos" },
  { id: "cs-redes", label: "Redes" },
  { id: "cs-sistemas", label: "Linux e Windows" },
  { id: "cs-criptografia", label: "Criptografia" },
  { id: "cs-web", label: "Web e APIs" },
  { id: "cs-ofensiva", label: "Pentest e red team" },
  { id: "cs-defesa", label: "Defesa, SOC e resposta" },
  { id: "cs-infra", label: "AD, nuvem, contêineres e IA" },
  { id: "cs-binarios", label: "Binários e malware" },
  { id: "cs-inteligencia", label: "Inteligência e nível de Estado" },
  { id: "cs-governanca", label: "Lei e governança" },
  { id: "cs-comportamental", label: "Comportamental" },
];
