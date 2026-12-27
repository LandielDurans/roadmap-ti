// Validador tolerante do estado v2 (ADR 0005): campo inválido vira aviso + padrão;
// só a estrutura raiz inválida é erro. Usado na importação e na carga do storage.

import {
  AREA_PREFIX,
  type AreaId,
  DEFAULT_AREA,
  isSlug,
  type NewAreaId,
  TRACK_IDS,
  type TrackId,
} from "@/domain/ids";
import type { ProgressCatalog } from "@/domain/site-index";
import {
  type AppStateV2,
  CONFIDENCE_LEVELS,
  type Confidence,
  DEFAULT_PLAN,
  type LessonState,
  type MigratedFrom,
  PACE_MAX,
  PACE_MIN,
  PLAN_SCOPES,
  type PlanScope,
  type PlanState,
  type ProjectProgress,
  sortedUnique,
  TOPIC_STATUSES,
  type TopicProgress,
  type TopicStatus,
} from "@/domain/state";
import { truncateNotes } from "@/infrastructure/migration/migrateV1";
import { type ImportIssue, IssueList, joinPath } from "./issues";
import { isPlainObject } from "./safeJson";
import { LESSON_ORPHAN_PREFIX } from "./savedForm";

export type ValidateResult =
  { ok: true; state: AppStateV2; warnings: ImportIssue[] } | { ok: false; errors: ImportIssue[] };

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const isStr = (v: unknown): v is string => typeof v === "string";

function readStatus(v: unknown, path: string, issues: IssueList): TopicStatus {
  if (typeof v === "string" && (TOPIC_STATUSES as readonly string[]).includes(v))
    return v as TopicStatus;
  issues.add(path, typeof v === "string" ? "fora_do_dominio" : "tipo_invalido");
  return "todo";
}

function readNotes(v: unknown, path: string, issues: IssueList): string {
  if (v === undefined) return "";
  if (!isStr(v)) {
    issues.add(path, "tipo_invalido");
    return "";
  }
  const t = truncateNotes(v);
  if (t.truncated) issues.add(path, "texto_longo_truncado");
  return t.text;
}

function readStringArray(v: unknown, path: string, issues: IssueList): string[] {
  if (!Array.isArray(v)) {
    issues.add(path, "tipo_invalido");
    return [];
  }
  const out: string[] = [];
  v.forEach((item, i) => {
    if (isStr(item)) out.push(item);
    else issues.add(joinPath(path, i), "tipo_invalido");
  });
  return out;
}

/** Trilha pode ser foco do plano da área? (existe no conteúdo e pertence à área) */
function isTrackOf(area: AreaId, v: unknown, trackIds: ReadonlySet<string>): v is TrackId {
  if (!isStr(v)) return false;
  if (area === DEFAULT_AREA) return (TRACK_IDS as readonly string[]).includes(v);
  return v.startsWith(AREA_PREFIX[area]) && trackIds.has(v);
}

function readPlan(
  p: Record<string, unknown>,
  path: string,
  area: AreaId,
  trackIds: ReadonlySet<string>,
  issues: IssueList,
): PlanState {
  const plan: PlanState = { ...DEFAULT_PLAN };
  const at = (key: string) => joinPath(path, key);
  if (typeof p.hoursPerWeek === "number" && Number.isFinite(p.hoursPerWeek)) {
    const r = Math.round(p.hoursPerWeek);
    if (r >= PACE_MIN && r <= PACE_MAX) {
      plan.hoursPerWeek = r;
      if (r !== p.hoursPerWeek) issues.add(at("hoursPerWeek"), "tipo_invalido");
    } else issues.add(at("hoursPerWeek"), "fora_do_dominio");
  } else issues.add(at("hoursPerWeek"), "tipo_invalido");
  if ((PLAN_SCOPES as readonly unknown[]).includes(p.scope)) plan.scope = p.scope as PlanScope;
  else if (p.scope !== undefined) issues.add(at("scope"), "fora_do_dominio");
  if (isStr(p.startDate) && ISO_DATE_RE.test(p.startDate)) plan.startDate = p.startDate;
  else if (p.startDate !== null && p.startDate !== undefined)
    issues.add(at("startDate"), "tipo_invalido");
  if (isTrackOf(area, p.trackFocus, trackIds)) plan.trackFocus = p.trackFocus;
  else if (p.trackFocus !== null && p.trackFocus !== undefined)
    issues.add(at("trackFocus"), "fora_do_dominio");
  return plan;
}

/** Tira de `orphaned` o que passou a existir. Só move valor aceito e nunca por cima de um atual. */
function restore(
  from: Record<string, unknown>,
  prefix: string,
  into: Record<string, unknown>,
  accepts: (id: string, raw: unknown) => boolean,
): void {
  for (const [key, raw] of Object.entries(from)) {
    if (!key.startsWith(prefix)) continue;
    const id = key.slice(prefix.length);
    if (Object.hasOwn(into, id) || !accepts(id, raw)) continue;
    into[id] = raw;
    delete from[key];
  }
}

const record = (v: unknown): Record<string, unknown> => (isPlainObject(v) ? { ...v } : {});

export function validateState(
  value: unknown,
  content: ProgressCatalog,
  now: string,
): ValidateResult {
  const issues = new IssueList();
  if (!isPlainObject(value)) {
    issues.add("$", "nao_objeto", "erro");
    return { ok: false, errors: issues.items };
  }
  if (value.version !== 2) {
    const tooNew = typeof value.version === "number" && value.version > 2;
    issues.add("version", tooNew ? "versao_nao_suportada" : "formato_desconhecido", "erro");
    return { ok: false, errors: issues.items };
  }
  if (!isPlainObject(value.plan) || !isPlainObject(value.topics)) {
    issues.add(isPlainObject(value.plan) ? "topics" : "plan", "formato_desconhecido", "erro");
    return { ok: false, errors: issues.items };
  }

  const topicsById = new Map(content.topics.map((t) => [t.id, t]));
  const allSubtopics = new Set(content.topics.flatMap((t) => t.subtopics.map((s) => s.id)));
  const projectsById = new Map(content.projects.map((p) => [p.id, p]));
  const checklistIds = new Set(content.checklist.map((c) => c.id));
  const questionIds = new Set(content.questions.map((q) => q.id));
  /** Só área publicada: plano de área que este site não conhece fica guardado em `orphaned`. */
  const areaIds = new Set<string>(content.areas.map((a) => a.area.id));
  const isNewArea = (id: string): id is NewAreaId => id !== DEFAULT_AREA && areaIds.has(id);

  const date = (v: unknown, path: string) => {
    if (isStr(v) && v.length > 0 && v.length <= 40) return v;
    issues.add(path, "tipo_invalido");
    return now;
  };

  const trackIds = new Set<string>(content.tracks.map((t) => t.id));
  const plan = readPlan(value.plan, "plan", DEFAULT_AREA, trackIds, issues);
  // órfãos existentes (preservados)
  const orphaned: AppStateV2["orphaned"] = { topics: {}, subtopics: {}, checklist: {} };
  if (isPlainObject(value.orphaned)) {
    const o = value.orphaned;
    if (isPlainObject(o.topics)) Object.assign(orphaned.topics, o.topics);
    if (isPlainObject(o.subtopics)) {
      for (const [k, v] of Object.entries(o.subtopics)) {
        if (Array.isArray(v)) orphaned.subtopics[k] = v.filter(isStr);
      }
    }
    if (isPlainObject(o.checklist)) {
      for (const [k, v] of Object.entries(o.checklist)) orphaned.checklist[k] = Boolean(v);
    }
  } else if (value.orphaned !== undefined) issues.add("orphaned", "tipo_invalido");

  // Uma versão sem as áreas novas (aba antiga, rollback) guarda em `orphaned` o que não conhece.
  // Ao voltar para uma versão que conhece o id, o item retorna ao lugar (ADR 0010).
  const isConfidence = (v: unknown) => (CONFIDENCE_LEVELS as readonly unknown[]).includes(v);
  const rawTopics = record(value.topics);
  const rawProjects = record(value.projects);
  const rawQuestions = record(value.questions);
  const rawChecklist = record(value.checklist);
  const rawPlans = record(value.areaPlans);
  restore(orphaned.topics, "", rawTopics, (id, v) => topicsById.has(id) && isPlainObject(v));
  restore(
    orphaned.topics,
    "projeto:",
    rawProjects,
    (id, v) => projectsById.has(id) && isPlainObject(v),
  );
  restore(
    orphaned.topics,
    "pergunta:",
    rawQuestions,
    (id, v) => questionIds.has(id) && isConfidence(v),
  );
  restore(orphaned.topics, "plano:", rawPlans, (id, v) => isNewArea(id) && isPlainObject(v));
  restore(orphaned.checklist, "", rawChecklist, (id) => checklistIds.has(id));
  /** Subtópicos/entregáveis órfãos de `key` que voltaram a existir (saem de `orphaned`). */
  const takeSubs = (key: string, known: ReadonlySet<string>): string[] => {
    const list = orphaned.subtopics[key] ?? [];
    const back = list.filter((id) => known.has(id));
    const rest = list.filter((id) => !known.has(id));
    if (rest.length > 0) orphaned.subtopics[key] = rest;
    else delete orphaned.subtopics[key];
    return back;
  };

  // planos das outras áreas
  const areaPlans: NonNullable<AppStateV2["areaPlans"]> = {};
  if (value.areaPlans !== undefined && !isPlainObject(value.areaPlans))
    issues.add("areaPlans", "tipo_invalido");
  for (const [id, raw] of Object.entries(rawPlans)) {
    const path = joinPath("areaPlans", id);
    if (isNewArea(id) && isPlainObject(raw))
      areaPlans[id] = readPlan(raw, path, id, trackIds, issues);
    else {
      orphaned.topics[`plano:${id}`] = raw;
      issues.add(path, isNewArea(id) ? "tipo_invalido" : "id_desconhecido");
    }
  }

  /** O que cada lista de `orphaned.subtopics` já tem: procurar na lista trava com milhares de itens. */
  const seen = new Map<string, Set<string>>();
  const orphanSub = (key: string, id: string) => {
    const list = orphaned.subtopics[key] ?? [];
    const has = seen.get(key) ?? new Set(list);
    if (!has.has(id)) list.push(id);
    seen.set(key, has.add(id));
    orphaned.subtopics[key] = list;
  };

  // tópicos
  const topics: Record<string, TopicProgress> = {};
  for (const [id, raw] of Object.entries(rawTopics)) {
    const path = joinPath("topics", id);
    if (!topicsById.has(id)) {
      orphaned.topics[id] = raw;
      issues.add(path, "id_desconhecido");
      continue;
    }
    if (!isPlainObject(raw)) {
      orphaned.topics[id] = raw;
      issues.add(path, "tipo_invalido");
      continue;
    }
    const checked: string[] = takeSubs(id, allSubtopics);
    for (const sid of readStringArray(raw.checked, joinPath(path, "checked"), issues)) {
      if (allSubtopics.has(sid)) checked.push(sid);
      else {
        orphanSub(id, sid);
        issues.add(joinPath(path, `checked:${sid}`), "id_desconhecido");
      }
    }
    const entry: TopicProgress = {
      status: readStatus(raw.status, joinPath(path, "status"), issues),
      checked: sortedUnique(checked),
      notes: readNotes(raw.notes, joinPath(path, "notes"), issues),
      updatedAt: date(raw.updatedAt, joinPath(path, "updatedAt")),
    };
    if (isStr(raw.startedAt)) entry.startedAt = raw.startedAt;
    if (isStr(raw.completedAt)) entry.completedAt = raw.completedAt;
    topics[id] = entry;
  }

  // Aulas: o campo `lessons` e a cópia em `orphaned` se somam (ver savedForm.ts). A lista de
  // exercícios de cada aula é baixada sob demanda, então aqui só dá para conferir a forma do id.
  const lessons: Record<string, LessonState> = {};
  if (value.lessons !== undefined && !isPlainObject(value.lessons))
    issues.add("lessons", "tipo_invalido");
  const rawLessons: [string, unknown, string][] = Object.entries(record(value.lessons)).map(
    ([id, raw]) => [id, raw, joinPath("lessons", id)],
  );
  for (const [key, raw] of Object.entries(orphaned.topics)) {
    if (!key.startsWith(LESSON_ORPHAN_PREFIX)) continue;
    const id = key.slice(LESSON_ORPHAN_PREFIX.length);
    if (!topicsById.has(id) || !isPlainObject(raw)) continue;
    rawLessons.push([id, raw, joinPath("orphaned.topics", key)]);
    delete orphaned.topics[key];
  }
  for (const [id, raw, path] of rawLessons) {
    const orphanKey = LESSON_ORPHAN_PREFIX + id;
    if (!topicsById.has(id) || !isPlainObject(raw)) {
      orphaned.topics[orphanKey] ??= raw;
      issues.add(path, topicsById.has(id) ? "tipo_invalido" : "id_desconhecido");
      continue;
    }
    const known = lessons[id];
    const solved = [...(known?.solved ?? [])];
    for (const e of readStringArray(raw.solved, joinPath(path, "solved"), issues)) {
      if (isSlug(e)) solved.push(e);
      else {
        orphanSub(orphanKey, e);
        issues.add(joinPath(path, `solved:${e}`), "id_desconhecido");
      }
    }
    if (solved.length === 0) continue;
    const at = date(raw.updatedAt, joinPath(path, "updatedAt"));
    lessons[id] = {
      solved: sortedUnique(solved),
      updatedAt: known && known.updatedAt > at ? known.updatedAt : at,
    };
  }

  // projetos
  const projects: Record<string, ProjectProgress> = {};
  if (value.projects !== undefined && !isPlainObject(value.projects))
    issues.add("projects", "tipo_invalido");
  for (const [id, raw] of Object.entries(rawProjects)) {
    const path = joinPath("projects", id);
    const project = projectsById.get(id);
    if (!project || !isPlainObject(raw)) {
      orphaned.topics[`projeto:${id}`] = raw;
      issues.add(path, project ? "tipo_invalido" : "id_desconhecido");
      continue;
    }
    const known = new Set<string>(project.deliverables.map((d) => d.id));
    const back = takeSubs(`projeto:${id}:entregaveis`, known);
    const deliverables = readStringArray(
      raw.deliverables ?? [],
      joinPath(path, "deliverables"),
      issues,
    );
    // Entregável renomeado/removido numa revisão do conteúdo: guardar à parte, com aviso
    // (auditoria #6), em `orphaned.subtopics["projeto:<id>:entregaveis"]`.
    for (const d of deliverables) {
      if (known.has(d)) continue;
      orphanSub(`projeto:${id}:entregaveis`, d);
      issues.add(joinPath(path, `deliverables:${d}`), "id_desconhecido");
    }
    projects[id] = {
      status: readStatus(raw.status, joinPath(path, "status"), issues),
      deliverables: sortedUnique([...back, ...deliverables.filter((d) => known.has(d))]),
      notes: readNotes(raw.notes, joinPath(path, "notes"), issues),
      updatedAt: date(raw.updatedAt, joinPath(path, "updatedAt")),
    };
  }

  // checklist
  const checklist: Record<string, boolean> = {};
  if (value.checklist !== undefined && !isPlainObject(value.checklist))
    issues.add("checklist", "tipo_invalido");
  for (const [id, v] of Object.entries(rawChecklist)) {
    const path = joinPath("checklist", id);
    if (typeof v !== "boolean") issues.add(path, "tipo_invalido");
    if (!checklistIds.has(id)) {
      orphaned.checklist[id] = Boolean(v);
      issues.add(path, "id_desconhecido");
    } else if (v) checklist[id] = true;
  }

  // perguntas
  const questions: Record<string, Confidence> = {};
  if (value.questions !== undefined && !isPlainObject(value.questions))
    issues.add("questions", "tipo_invalido");
  for (const [id, v] of Object.entries(rawQuestions)) {
    const path = joinPath("questions", id);
    if (!questionIds.has(id)) {
      orphaned.topics[`pergunta:${id}`] = v;
      issues.add(path, "id_desconhecido");
    } else if (isConfidence(v)) questions[id] = v as Confidence;
    else issues.add(path, "fora_do_dominio");
  }

  // origem da migração
  let migratedFrom: MigratedFrom | null = null;
  const m = value.migratedFrom;
  if (
    isPlainObject(m) &&
    m.version === 1 &&
    isStr(m.at) &&
    isStr(m.sourceKey) &&
    isPlainObject(m.report)
  ) {
    const r = m.report;
    const num = (x: unknown) => (typeof x === "number" && Number.isFinite(x) ? x : 0);
    migratedFrom = {
      version: 1,
      at: m.at,
      sourceKey: m.sourceKey,
      report: { mapped: num(r.mapped), orphaned: num(r.orphaned), warnings: num(r.warnings) },
    };
  } else if (m !== null && m !== undefined) issues.add("migratedFrom", "tipo_invalido");

  const state: AppStateV2 = {
    version: 2,
    createdAt: date(value.createdAt, "createdAt"),
    updatedAt: date(value.updatedAt, "updatedAt"),
    plan,
    topics,
    projects,
    checklist,
    questions,
    orphaned,
    migratedFrom,
  };
  // Campos opcionais: só existem se tiverem algo (arquivo antigo continua idêntico).
  if (Object.keys(areaPlans).length > 0) state.areaPlans = areaPlans;
  if (Object.keys(lessons).length > 0) state.lessons = lessons;
  return { ok: true, state, warnings: issues.items };
}
