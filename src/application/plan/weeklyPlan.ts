// Gerador de plano semanal (02 §3.2): puro e determinístico.

import { topicCompletion } from "@/application/progress/selectors";
import type { ContentBundle, Topic } from "@/domain/content";
import type { PhaseId, ProjectId, TopicId, TrackId } from "@/domain/ids";
import type { AppStateV2, PlanScope } from "@/domain/state";

export interface PlanOptions {
  hoursPerWeek: number;
  scope: PlanScope;
  startDate: string | null;
  trackFocus: TrackId | null;
  /** Fração do tempo para revisão (padrão 0,15; 0 a 0,3). */
  reviewShare: number;
}

export interface PlanMilestone {
  kind: "fim-de-fase";
  phaseId: PhaseId;
  projectIds: ProjectId[];
}

export interface PlanWeek {
  index: number;
  startDate: string | null;
  study: { topicId: TopicId; hours: number }[];
  review: TopicId[];
  milestones: PlanMilestone[];
}

export interface WeeklyPlan {
  weeks: PlanWeek[];
  totalStudyHours: number;
  skippedDone: number;
  options: PlanOptions;
}

export const DEFAULT_REVIEW_SHARE = 0.15;
const REVIEW_OFFSETS = [1, 3, 8];
const MAX_ACTIVE = 2;

function inScope(t: Topic, scope: PlanScope): boolean {
  if (scope === "tudo") return true;
  if (scope === "essencial") return t.priority === "essencial";
  return t.priority !== "avancado";
}

function addDays(iso: string, days: number): string | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  const d = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]) + days));
  return d.toISOString().slice(0, 10);
}

export function buildWeeklyPlan(
  content: ContentBundle,
  state: AppStateV2,
  options: PlanOptions,
): WeeklyPlan {
  const byId = new Map(content.topics.map((t) => [t.id, t]));
  const phaseIndex = new Map(content.phases.map((p, i) => [p.id, i]));
  const isDone = (t: Topic) => topicCompletion(t, state) >= 1;

  // 1–2) escopo + pré-requisitos não concluídos (recursivo)
  const selected = new Set<TopicId>();
  const include = (t: Topic) => {
    if (selected.has(t.id)) return;
    selected.add(t.id);
    for (const pre of t.prerequisites) {
      const p = byId.get(pre);
      if (p && !isDone(p)) include(p);
    }
  };
  for (const t of content.topics) if (inScope(t, options.scope)) include(t);

  let skippedDone = 0;
  const pending = content.topics.filter((t) => {
    if (!selected.has(t.id)) return false;
    if (isDone(t)) {
      skippedDone++;
      return false;
    }
    return true;
  });

  // 3) ordenação topológica (Kahn) com desempate (foco e o que ele exige, fase, ordem)
  const pendingIds = new Set(pending.map((t) => t.id));
  const indegree = new Map<TopicId, number>();
  for (const t of pending)
    indegree.set(t.id, t.prerequisites.filter((p) => pendingIds.has(p)).length);
  // O foco puxa junto o que a trilha exige: sem os pré-requisitos, ela ficaria travada até o fim.
  const neededByFocus = new Set<TopicId>();
  const need = (t: Topic) => {
    for (const pre of t.prerequisites) {
      const p = pendingIds.has(pre) && !neededByFocus.has(pre) ? byId.get(pre) : undefined;
      if (!p) continue;
      neededByFocus.add(p.id);
      need(p);
    }
  };
  if (options.trackFocus) for (const t of pending) if (t.track === options.trackFocus) need(t);
  const focusRank = (t: Topic) => {
    if (!options.trackFocus) return 0;
    if (t.track === options.trackFocus) return 0;
    return neededByFocus.has(t.id) ? 1 : 2;
  };
  const key = (t: Topic) => [
    focusRank(t),
    phaseIndex.get(t.phase) ?? content.phases.length,
    t.order,
  ];
  const cmp = (a: Topic, b: Topic) => {
    const ka = key(a);
    const kb = key(b);
    for (let i = 0; i < ka.length; i++)
      if ((ka[i] ?? 0) !== (kb[i] ?? 0)) return (ka[i] ?? 0) - (kb[i] ?? 0);
    return 0;
  };
  const ready = pending.filter((t) => indegree.get(t.id) === 0);
  const ordered: Topic[] = [];
  while (ready.length) {
    ready.sort(cmp);
    const t = ready.shift() as Topic;
    ordered.push(t);
    for (const other of pending) {
      if (other.prerequisites.includes(t.id)) {
        const d = (indegree.get(other.id) ?? 0) - 1;
        indegree.set(other.id, d);
        if (d === 0) ready.push(other);
      }
    }
  }

  // 4) empacotamento em décimos de hora
  const share = Math.min(0.3, Math.max(0, options.reviewShare));
  const capacity = Math.max(1, Math.round(options.hoursPerWeek * (1 - share) * 10));
  const remaining = new Map(
    ordered.map((t) => [
      t.id,
      Math.max(1, Math.round(t.hours * (1 - topicCompletion(t, state)) * 10)),
    ]),
  );
  const totalStudyHours = [...remaining.values()].reduce((s, h) => s + h, 0) / 10;
  const queue = [...ordered];
  const weeks: PlanWeek[] = [];
  const finishedAt = new Map<TopicId, number>();
  while (queue.length) {
    const index = weeks.length;
    let cap = capacity;
    const study: PlanWeek["study"] = [];
    while (cap > 0 && queue.length && study.length < MAX_ACTIVE) {
      const t = queue[0] as Topic;
      const rem = remaining.get(t.id) ?? 0;
      const h = Math.min(cap, rem);
      study.push({ topicId: t.id, hours: h / 10 });
      cap -= h;
      remaining.set(t.id, rem - h);
      if (rem - h <= 0) {
        queue.shift();
        finishedAt.set(t.id, index);
      } else break;
    }
    weeks.push({
      index,
      startDate: options.startDate ? addDays(options.startDate, index * 7) : null,
      study,
      review: [],
      milestones: [],
    });
  }

  // 5) revisão espaçada (+1, +3, +8)
  for (const t of ordered) {
    const w = finishedAt.get(t.id);
    if (w === undefined) continue;
    for (const off of REVIEW_OFFSETS) weeks[w + off]?.review.push(t.id);
  }

  // 6) marcos de fim de fase
  for (const phase of content.phases) {
    const planned = ordered.filter((t) => t.phase === phase.id);
    if (planned.length === 0) continue;
    const last = Math.max(...planned.map((t) => finishedAt.get(t.id) ?? -1));
    weeks[last]?.milestones.push({
      kind: "fim-de-fase",
      phaseId: phase.id,
      projectIds: [...phase.milestoneProjectIds],
    });
  }

  return { weeks, totalStudyHours, skippedDone, options: { ...options, reviewShare: share } };
}

function fmtHours(h: number): string {
  return `${Number.isInteger(h) ? h : h.toFixed(1).replace(".", ",")} h`;
}

/** Texto do plano para "Copiar" (sem formatação especial). */
export function planToText(plan: WeeklyPlan, content: ContentBundle, areaLabel: string): string {
  const title = new Map(content.topics.map((t) => [t.id, t.title.replace(/`/g, "")]));
  const phase = new Map(content.phases.map((p) => [p.id, `${p.code} · ${p.title}`]));
  const project = new Map(content.projects.map((p) => [p.id, p.title.replace(/`/g, "")]));
  const o = plan.options;
  const lines = [
    `Plano de estudo — Roadmap TI (${areaLabel})`,
    `Ritmo: ${o.hoursPerWeek} h/semana · Escopo: ${o.scope} · Revisão: ${Math.round(o.reviewShare * 100)}% do tempo`,
    `${plan.weeks.length} semanas · ${fmtHours(plan.totalStudyHours)} de estudo · ${plan.skippedDone} tópico(s) já concluído(s) fora do plano`,
    "",
  ];
  for (const w of plan.weeks) {
    lines.push(`Semana ${w.index + 1}${w.startDate ? ` (a partir de ${w.startDate})` : ""}`);
    for (const s of w.study)
      lines.push(`  - Estudar: ${title.get(s.topicId) ?? s.topicId} (${fmtHours(s.hours)})`);
    if (w.review.length)
      lines.push(`  - Revisar: ${w.review.map((id) => title.get(id) ?? id).join("; ")}`);
    for (const m of w.milestones) {
      lines.push(`  - Marco: fim da ${phase.get(m.phaseId) ?? m.phaseId}`);
      for (const pid of m.projectIds)
        lines.push(`    Projeto sugerido: ${project.get(pid) ?? pid}`);
    }
  }
  return lines.join("\n");
}
