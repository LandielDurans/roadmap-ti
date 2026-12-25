import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "ia-fundamentos", label: "Fundamentos de LLMs" },
  { id: "ia-prompt", label: "Prompt e contexto" },
  { id: "ia-claude", label: "Claude e Claude Code" },
  { id: "ia-api", label: "API e ferramentas" },
  { id: "ia-busca", label: "Embeddings e busca" },
  { id: "ia-rag", label: "RAG" },
  { id: "ia-grafos", label: "Grafos e GraphRAG" },
  { id: "ia-agentes", label: "Agentes e MCP" },
  { id: "ia-skills", label: "Skills e economia" },
  { id: "ia-modelos", label: "Modelos por dentro" },
  { id: "ia-avaliacao", label: "Avaliação" },
  { id: "ia-seguranca", label: "Segurança e ética" },
  { id: "ia-comportamental", label: "Comportamental" },
];
