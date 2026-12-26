// Ids estáveis (ADR 0004). Nada de progresso por posição.
import { AREA_CATALOG, type AreaId, type NewAreaPrefix } from "./areas";

export type { AreaId, NewAreaId } from "./areas";

/** Ids de tópico, projeto, termo, pergunta, fase, trilha, cargo e checklist. */
export const SLUG_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Subtópico: "<topicId de nascimento>--<slug>". O prefixo é só convenção de nascimento. */
export const SUBTOPIC_ID_RE = /^[a-z0-9]+(?:-[a-z0-9]+)*--[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Todas as áreas do catálogo, publicadas ou reservadas. As do site estão em `CONTENT.areas`. */
export const AREA_IDS: readonly AreaId[] = AREA_CATALOG.map((a) => a.id);
export const DEFAULT_AREA: AreaId = "hardware";
/**
 * Prefixo obrigatório de TODO id novo da área (tópico, projeto, pergunta, termo, cargo, fase,
 * trilha, checklist). Hardware nasceu sem prefixo e fica assim: id salvo nunca muda (ADR 0004).
 * O prefixo não identifica a área sozinho: Hardware tem um tópico antigo que começa com "ia-".
 * Para saber o dono de um id, procure em `CONTENT.areas`.
 */
export const AREA_PREFIX = Object.fromEntries(
  AREA_CATALOG.map((a) => [a.id, a.prefix]),
) as Readonly<Record<AreaId, string>>;

export type HardwareTrackId = "fund" | "core" | "hw" | "emb" | "sinais" | "sec" | "ai" | "career";
export type TrackId = HardwareTrackId | `${NewAreaPrefix}${string}`;
/** Trilhas da área Hardware (as demais áreas declaram as suas em src/content/areas). */
export const TRACK_IDS: readonly HardwareTrackId[] = [
  "fund",
  "core",
  "hw",
  "emb",
  "sinais",
  "sec",
  "ai",
  "career",
];

type PhaseNumber = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13;
export type PhaseId = `${"" | NewAreaPrefix}fase-${PhaseNumber}`;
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
