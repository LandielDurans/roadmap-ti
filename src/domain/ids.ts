// Ids estáveis (ADR 0004). Nada de progresso por posição.

/** Ids de tópico, projeto, termo, pergunta, fase, trilha, cargo e checklist. */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Subtópico: "<topicId de nascimento>--<slug>". O prefixo é só convenção de nascimento. */
export const SUBTOPIC_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*$/;

export type TrackId = "fund" | "core" | "hw" | "emb" | "sinais" | "sec" | "ai" | "career";
export const TRACK_IDS: readonly TrackId[] = [
  "fund",
  "core",
  "hw",
  "emb",
  "sinais",
  "sec",
  "ai",
  "career",
];

export type PhaseId = `fase-${0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10}`;
export type TopicId = string;
export type SubtopicId = string;
export type ProjectId = string;
export type QuestionId = string;
export type GlossaryTermId = string;
export type RoleId = string;
/** Legados preservados: "ats1".."ats7". */
export type ChecklistItemId = string;

export function isSlug(value: string): boolean {
  return SLUG_RE.test(value);
}

export function isSubtopicId(value: string): boolean {
  return SUBTOPIC_ID_RE.test(value);
}
