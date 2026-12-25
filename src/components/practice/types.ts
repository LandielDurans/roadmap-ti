import type { Exercise } from "@/domain/lesson";

/** O que todo componente de prática recebe. Enunciado, dicas e explicação ficam na moldura. */
export interface LabProps<T extends Exercise> {
  exercise: T;
  /** Já resolvido antes (a pessoa pode refazer). */
  solved: boolean;
  /** Chame uma vez, quando a resposta estiver certa. */
  onSolved(): void;
  /** Rascunho salvo (código, respostas), no formato de cada laboratório. */
  draft: string | null;
  onDraft(draft: string): void;
}
