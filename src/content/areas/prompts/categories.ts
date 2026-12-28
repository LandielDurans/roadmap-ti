import type { QuestionCategory } from "@/domain/content";

export const QUESTION_CATEGORIES: { id: QuestionCategory; label: string }[] = [
  { id: "pc-pedido-e-criterio", label: "Pedido e critério" },
  { id: "pc-excecoes-e-conflitos", label: "Exceção e regra em conflito" },
  { id: "pc-exemplos-e-moldes", label: "Exemplos, ordem e molde" },
  { id: "pc-verificacao", label: "Conferência da resposta" },
  { id: "pc-janela", label: "Janela e escolha de contexto" },
  { id: "pc-documento-longo", label: "Documento longo e busca" },
  { id: "pc-instrucao-e-memoria", label: "Instrução fixa, conversa e memória" },
  { id: "pc-imagem-e-audio", label: "Imagem, áudio e procedência" },
  { id: "pc-lingua-e-tom", label: "Português, linguagem simples e voz" },
  { id: "pc-direitos-e-dados", label: "Dado pessoal, direitos e norma" },
  { id: "pc-teste-e-nota", label: "Casos, nota e comparação" },
  { id: "pc-agentes-e-defesa", label: "Agentes e instrução escondida" },
  { id: "pc-ciclo-de-vida", label: "Versão, equipe e mudança de modelo" },
  { id: "pc-comportamental", label: "Comportamental" },
];
