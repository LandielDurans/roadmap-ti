// Estado v2 (ADR 0004). Progresso por conjunto de ids; a chave v1 é somente leitura.
import type {
  AreaId,
  ChecklistItemId,
  ProjectId,
  QuestionId,
  SubtopicId,
  TopicId,
  TrackId,
} from "./ids";

export const STORAGE_KEY_V2 = "roadmap_ti_2026_state_v2";
export const STORAGE_KEY_V2_BACKUP = "roadmap_ti_2026_state_v2_backup";
export const STORAGE_KEY_V2_CORRUPT = "roadmap_ti_2026_state_v2_corrupt";
/** Somente leitura: nunca escrita nem removida pela v2. */
export const STORAGE_KEY_V1 = "roadmap_ti_2026_state_v1";
/** Rascunhos dos exercícios (ADR 0011): fora do estado, da exportação e do backup. */
export const STORAGE_KEY_DRAFTS = "roadmap_ti_2026_rascunhos";

export type TopicStatus = "todo" | "doing" | "done";
export const TOPIC_STATUSES: readonly TopicStatus[] = ["todo", "doing", "done"];
export type Confidence = "nao-vista" | "revisando" | "confiante";
export const CONFIDENCE_LEVELS: readonly Confidence[] = ["nao-vista", "revisando", "confiante"];

export type PlanScope = "essencial" | "essencial+diferencial" | "tudo";
export const PLAN_SCOPES: readonly PlanScope[] = ["essencial", "essencial+diferencial", "tudo"];

export const PACE_MIN = 2;
export const PACE_MAX = 60;
export const NOTES_MAX = 20_000;

export interface TopicProgress {
  status: TopicStatus;
  /** Conjunto ordenado (Array.prototype.sort), sem duplicatas. */
  checked: SubtopicId[];
  notes: string;
  startedAt?: string;
  completedAt?: string;
  updatedAt: string;
}

export interface ProjectProgress {
  status: TopicStatus;
  deliverables: string[];
  notes: string;
  updatedAt: string;
}

/** Exercícios resolvidos na aula de um tópico (ADR 0011). */
export interface LessonState {
  /** Conjunto ordenado de ids de exercício. Só cresce: refazer não tira ninguém daqui. */
  solved: string[];
  updatedAt: string;
}

export interface PlanState {
  hoursPerWeek: number;
  scope: PlanScope;
  /** ISO yyyy-mm-dd ou null. */
  startDate: string | null;
  trackFocus: TrackId | null;
}

export interface OrphanedState {
  topics: Record<string, unknown>;
  subtopics: Record<TopicId, string[]>;
  checklist: Record<string, boolean>;
}

export interface MigratedFrom {
  version: 1;
  at: string;
  sourceKey: string;
  report: { mapped: number; orphaned: number; warnings: number };
}

export interface AppStateV2 {
  version: 2;
  createdAt: string;
  updatedAt: string;
  /** Plano da área Hardware (nasceu antes das áreas). */
  plan: PlanState;
  /** Planos das outras áreas (ADR 0010). Ausente até a pessoa mexer num deles. */
  areaPlans?: Partial<Record<Exclude<AreaId, "hardware">, PlanState>>;
  /** Só entradas tocadas (sem criação preguiçosa no render). */
  topics: Record<TopicId, TopicProgress>;
  /** Progresso nas aulas, por tópico. Ausente até a pessoa resolver o primeiro exercício. */
  lessons?: Record<TopicId, LessonState>;
  projects: Record<ProjectId, ProjectProgress>;
  checklist: Record<ChecklistItemId, boolean>;
  questions: Record<QuestionId, Confidence>;
  orphaned: OrphanedState;
  migratedFrom: MigratedFrom | null;
}

export const DEFAULT_PLAN: Readonly<PlanState> = Object.freeze({
  hoursPerWeek: 10,
  scope: "essencial",
  startDate: null,
  trackFocus: null,
});

/** Plano da área; o padrão (congelado) quando a pessoa ainda não mexeu nele. */
export function planOf(app: AppStateV2, area: AreaId): Readonly<PlanState> {
  return area === "hardware" ? app.plan : (app.areaPlans?.[area] ?? DEFAULT_PLAN);
}

export function withPlan(app: AppStateV2, area: AreaId, plan: PlanState): AppStateV2 {
  return area === "hardware"
    ? { ...app, plan }
    : { ...app, areaPlans: { ...app.areaPlans, [area]: plan } };
}

/** Fonte única do estado padrão (carga sem dados, reset e base da migração). */
export function createDefaultState(now: string): AppStateV2 {
  return {
    version: 2,
    createdAt: now,
    updatedAt: now,
    plan: { ...DEFAULT_PLAN },
    topics: {},
    projects: {},
    checklist: {},
    questions: {},
    orphaned: { topics: {}, subtopics: {}, checklist: {} },
    migratedFrom: null,
  };
}

/** Ordenação canônica dos conjuntos de ids (unidade de código; ids são ASCII). */
export function sortedUnique(ids: Iterable<string>): string[] {
  return [...new Set(ids)].sort();
}
