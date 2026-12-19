// Validador tolerante do estado v2 (ADR 0005): campo inválido vira aviso + padrão;
// só a estrutura raiz inválida é erro. Usado na importação e na carga do storage.
import type { ContentBundle } from "@/domain/content";
import { TRACK_IDS, type TrackId } from "@/domain/ids";
import {
  type AppStateV2,
  CONFIDENCE_LEVELS,
  type Confidence,
  DEFAULT_PLAN,
  type MigratedFrom,
  PACE_MAX,
  PACE_MIN,
  PLAN_SCOPES,
  type PlanScope,
  type ProjectProgress,
  sortedUnique,
  TOPIC_STATUSES,
  type TopicProgress,
  type TopicStatus,
} from "@/domain/state";
import { truncateNotes } from "@/infrastructure/migration/migrateV1";
import { type ImportIssue, IssueList, joinPath } from "./issues";
import { isPlainObject } from "./safeJson";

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

export function validateState(value: unknown, content: ContentBundle, now: string): ValidateResult {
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

  const date = (v: unknown, path: string) => {
    if (isStr(v) && v.length > 0 && v.length <= 40) return v;
    issues.add(path, "tipo_invalido");
    return now;
  };

  // plano
  const p = value.plan;
  let hours = DEFAULT_PLAN.hoursPerWeek;
  if (typeof p.hoursPerWeek === "number" && Number.isFinite(p.hoursPerWeek)) {
    const r = Math.round(p.hoursPerWeek);
    if (r >= PACE_MIN && r <= PACE_MAX) {
      hours = r;
      if (r !== p.hoursPerWeek) issues.add("plan.hoursPerWeek", "tipo_invalido");
    } else issues.add("plan.hoursPerWeek", "fora_do_dominio");
  } else issues.add("plan.hoursPerWeek", "tipo_invalido");
  let scope: PlanScope = DEFAULT_PLAN.scope;
  if ((PLAN_SCOPES as readonly unknown[]).includes(p.scope)) scope = p.scope as PlanScope;
  else if (p.scope !== undefined) issues.add("plan.scope", "fora_do_dominio");
  let startDate: string | null = null;
  if (isStr(p.startDate) && ISO_DATE_RE.test(p.startDate)) startDate = p.startDate;
  else if (p.startDate !== null && p.startDate !== undefined)
    issues.add("plan.startDate", "tipo_invalido");
  let trackFocus: TrackId | null = null;
  if ((TRACK_IDS as readonly unknown[]).includes(p.trackFocus))
    trackFocus = p.trackFocus as TrackId;
  else if (p.trackFocus !== null && p.trackFocus !== undefined)
    issues.add("plan.trackFocus", "fora_do_dominio");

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
  const orphanSub = (key: string, id: string) => {
    const list = orphaned.subtopics[key] ?? [];
    if (!list.includes(id)) list.push(id);
    orphaned.subtopics[key] = list;
  };

  // tópicos
  const topics: Record<string, TopicProgress> = {};
  for (const [id, raw] of Object.entries(value.topics)) {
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
    const checked: string[] = [];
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

  // projetos
  const projects: Record<string, ProjectProgress> = {};
  if (isPlainObject(value.projects)) {
    for (const [id, raw] of Object.entries(value.projects)) {
      const path = joinPath("projects", id);
      const project = projectsById.get(id);
      if (!project || !isPlainObject(raw)) {
        orphaned.topics[`projeto:${id}`] = raw;
        issues.add(path, project ? "tipo_invalido" : "id_desconhecido");
        continue;
      }
      const known = new Set(project.deliverables.map((d) => d.id));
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
        deliverables: sortedUnique(deliverables.filter((d) => known.has(d))),
        notes: readNotes(raw.notes, joinPath(path, "notes"), issues),
        updatedAt: date(raw.updatedAt, joinPath(path, "updatedAt")),
      };
    }
  } else if (value.projects !== undefined) issues.add("projects", "tipo_invalido");

  // checklist
  const checklist: Record<string, boolean> = {};
  if (isPlainObject(value.checklist)) {
    for (const [id, v] of Object.entries(value.checklist)) {
      const path = joinPath("checklist", id);
      if (typeof v !== "boolean") issues.add(path, "tipo_invalido");
      if (!checklistIds.has(id)) {
        orphaned.checklist[id] = Boolean(v);
        issues.add(path, "id_desconhecido");
      } else if (v) checklist[id] = true;
    }
  } else if (value.checklist !== undefined) issues.add("checklist", "tipo_invalido");

  // perguntas
  const questions: Record<string, Confidence> = {};
  if (isPlainObject(value.questions)) {
    for (const [id, v] of Object.entries(value.questions)) {
      const path = joinPath("questions", id);
      if (!questionIds.has(id)) {
        orphaned.topics[`pergunta:${id}`] = v;
        issues.add(path, "id_desconhecido");
      } else if ((CONFIDENCE_LEVELS as readonly unknown[]).includes(v))
        questions[id] = v as Confidence;
      else issues.add(path, "fora_do_dominio");
    }
  } else if (value.questions !== undefined) issues.add("questions", "tipo_invalido");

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
    plan: { hoursPerWeek: hours, scope, startDate, trackFocus },
    topics,
    projects,
    checklist,
    questions,
    orphaned,
    migratedFrom,
  };
  return { ok: true, state, warnings: issues.items };
}
