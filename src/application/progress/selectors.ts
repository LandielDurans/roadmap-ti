// Seletores puros (02 §3.2). Nenhuma contagem da UI é escrita à mão: tudo sai daqui.
import type { Topic } from "@/domain/content";
import type { AreaIndex, ProjectIndex, TopicIndex } from "@/domain/site-index";
import type { AppStateV2, TopicStatus } from "@/domain/state";

interface Topics<T extends TopicIndex = TopicIndex> {
  topics: readonly T[];
}

export function topicStatus(topicId: string, app: AppStateV2): TopicStatus {
  return app.topics[topicId]?.status ?? "todo";
}

export function checkedCount(topic: TopicIndex, app: AppStateV2): number {
  const checked = new Set(app.topics[topic.id]?.checked ?? []);
  return topic.subtopics.filter((s) => checked.has(s.id)).length;
}

/** 1 se concluído; senão a fração de subtópicos marcados. */
export function topicCompletion(topic: TopicIndex, app: AppStateV2): number {
  if (topicStatus(topic.id, app) === "done") return 1;
  if (topic.subtopics.length === 0) return 0;
  return checkedCount(topic, app) / topic.subtopics.length;
}

export interface Progress {
  completion: number;
  totalHours: number;
  doneHours: number;
  remainingHours: number;
  topics: number;
  done: number;
  doing: number;
  todo: number;
}

/** Progresso ponderado por horas: Σ horas·conclusão / Σ horas. */
export function progressOf(topics: readonly TopicIndex[], app: AppStateV2): Progress {
  let total = 0;
  let doneHours = 0;
  const counts = { done: 0, doing: 0, todo: 0 };
  for (const t of topics) {
    total += t.hours;
    doneHours += t.hours * topicCompletion(t, app);
    counts[topicStatus(t.id, app)]++;
  }
  return {
    completion: total === 0 ? 0 : doneHours / total,
    totalHours: total,
    doneHours,
    remainingHours: Math.max(0, total - doneHours),
    topics: topics.length,
    ...counts,
  };
}

export const overallProgress = (c: Topics, app: AppStateV2) => progressOf(c.topics, app);
export const essentialProgress = (c: Topics, app: AppStateV2) =>
  progressOf(
    c.topics.filter((t) => t.priority === "essencial"),
    app,
  );
export const phaseProgress = (c: Topics, app: AppStateV2, phaseId: string) =>
  progressOf(
    c.topics.filter((t) => t.phase === phaseId),
    app,
  );
export const trackProgress = (c: Topics<Topic>, app: AppStateV2, trackId: string) =>
  progressOf(
    c.topics.filter((t) => t.track === trackId),
    app,
  );

export function projectCompletion(project: ProjectIndex, app: AppStateV2): number {
  const p = app.projects[project.id];
  if (!p) return 0;
  if (p.status === "done") return 1;
  if (project.deliverables.length === 0) return 0;
  const known = new Set(project.deliverables.map((d) => d.id));
  return p.deliverables.filter((d) => known.has(d)).length / project.deliverables.length;
}

export function projectsProgress(
  c: { projects: readonly ProjectIndex[] },
  app: AppStateV2,
): { completion: number; done: number; total: number } {
  const total = c.projects.length;
  if (total === 0) return { completion: 0, done: 0, total };
  const sum = c.projects.reduce((s, p) => s + projectCompletion(p, app), 0);
  const done = c.projects.filter((p) => app.projects[p.id]?.status === "done").length;
  return { completion: sum / total, done, total };
}

/** Semanas estimadas = ceil(restantes / ritmo). */
export function estimatedWeeks(remainingHours: number, hoursPerWeek: number): number {
  if (hoursPerWeek <= 0) return 0;
  return Math.ceil(remainingHours / hoursPerWeek - 1e-9);
}

/** Tópico mais recentemente atualizado ainda não concluído ("continuar de onde parei"). */
export function lastActiveTopic<T extends TopicIndex>(c: Topics<T>, app: AppStateV2): T | null {
  let best: { t: T; at: string } | null = null;
  for (const t of c.topics) {
    const p = app.topics[t.id];
    if (!p || p.status === "done") continue;
    if (p.status === "todo" && p.checked.length === 0) continue;
    if (!best || p.updatedAt > best.at) best = { t, at: p.updatedAt };
  }
  return best?.t ?? null;
}

/** Áreas em que a pessoa mexeu por último, da mais recente para a mais antiga. */
export function recentAreas<T extends Pick<AreaIndex, "topics">>(
  areas: readonly T[],
  app: AppStateV2,
  limit: number,
): T[] {
  return areas
    .flatMap((area) => {
      const last = area.topics
        .flatMap((t) => app.topics[t.id]?.updatedAt ?? [])
        .sort()
        .at(-1);
      return last ? [{ area, last }] : [];
    })
    .sort((a, b) => b.last.localeCompare(a.last))
    .slice(0, limit)
    .map((x) => x.area);
}

/** Inteiro de 0 a 100. Só diz 0 para quem não começou e 100 para quem terminou. */
export function percent(fraction: number): number {
  if (fraction <= 0) return 0;
  // A soma de horas pode parar um fio antes de 1.
  if (fraction > 1 - 1e-9) return 100;
  return Math.max(1, Math.min(99, Math.round(fraction * 100)));
}
