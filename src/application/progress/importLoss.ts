// O que a importação tira do progresso atual, por roadmap. Importar substitui tudo (ADR 0008):
// um arquivo antigo, só de Hardware, apagaria os outros roadmaps sem a pessoa perceber.
import type { AreaId } from "@/domain/ids";
import type { AreaIndex, SiteIndex } from "@/domain/site-index";
import type { AppStateV2, TopicStatus } from "@/domain/state";

export interface AreaLoss {
  area: AreaId;
  label: string;
  topics: number;
  /** Exercícios resolvidos nas aulas. */
  exercises: number;
  notes: number;
  projects: number;
  questions: number;
  checklist: number;
}

const RANK: Record<TopicStatus, number> = { todo: 0, doing: 1, done: 2 };

interface Entry {
  status: TopicStatus;
  items: readonly string[];
  notes: string;
}
/** Volta atrás no status ou perde um item marcado. */
function regresses(now: Entry, next: Entry | undefined): boolean {
  if (!next) return now.status !== "todo" || now.items.length > 0;
  if (RANK[next.status] < RANK[now.status]) return true;
  const kept = new Set(next.items);
  return now.items.some((id) => !kept.has(id));
}
const losesNote = (now: Entry, next: Entry | undefined) =>
  now.notes.trim() !== "" && (next?.notes ?? "").trim() === "";

function lossOf(content: AreaIndex, now: AppStateV2, next: AppStateV2): AreaLoss {
  const topic = (app: AppStateV2, id: string): Entry | undefined => {
    const e = app.topics[id];
    return e && { status: e.status, items: e.checked, notes: e.notes };
  };
  const project = (app: AppStateV2, id: string): Entry | undefined => {
    const e = app.projects[id];
    return e && { status: e.status, items: e.deliverables, notes: e.notes };
  };
  const pairs = (ids: string[], read: typeof topic) =>
    ids.flatMap((id) => {
      const current = read(now, id);
      return current ? [[current, read(next, id)] as const] : [];
    });
  const topics = pairs(
    content.topics.map((t) => t.id),
    topic,
  );
  const projects = pairs(
    content.projects.map((p) => p.id),
    project,
  );
  const count = <T>(list: readonly T[], test: (item: T) => boolean) => list.filter(test).length;
  return {
    area: content.area.id,
    label: content.area.label,
    topics: count(topics, ([a, b]) => regresses(a, b)),
    exercises: content.topics.reduce((sum, t) => {
      const kept = new Set(next.lessons?.[t.id]?.solved);
      return sum + count(now.lessons?.[t.id]?.solved ?? [], (e) => !kept.has(e));
    }, 0),
    projects: count(projects, ([a, b]) => regresses(a, b)),
    notes: count([...topics, ...projects], ([a, b]) => losesNote(a, b)),
    questions: count(
      content.questions,
      (q) =>
        (now.questions[q.id] ?? "nao-vista") !== "nao-vista" &&
        (next.questions[q.id] ?? "nao-vista") === "nao-vista",
    ),
    checklist: count(
      content.checklist,
      (i) => now.checklist[i.id] === true && next.checklist[i.id] !== true,
    ),
  };
}

/** Só os roadmaps que perdem alguma coisa, na ordem do site. */
export function importLoss(
  site: Pick<SiteIndex, "areas">,
  now: AppStateV2,
  next: AppStateV2,
): AreaLoss[] {
  return site.areas
    .map((a) => lossOf(a, now, next))
    .filter((l) => l.topics + l.exercises + l.notes + l.projects + l.questions + l.checklist > 0);
}

/**
 * Quantos itens guardados à parte (`orphaned`) o arquivo não traz: progresso de um roadmap fora do ar
 * ou de id que mudou. Não aparece em nenhuma tela, então só este aviso conta que ele vai sair.
 */
export function storedLoss(now: AppStateV2, next: AppStateV2): number {
  const lost = (a: object, b: object) => Object.keys(a).filter((k) => !Object.hasOwn(b, k)).length;
  const subtopics = Object.entries(now.orphaned.subtopics).reduce((sum, [key, ids]) => {
    const kept = new Set(
      Object.hasOwn(next.orphaned.subtopics, key) ? next.orphaned.subtopics[key] : [],
    );
    return sum + ids.filter((id) => !kept.has(id)).length;
  }, 0);
  return (
    lost(now.orphaned.topics, next.orphaned.topics) +
    lost(now.orphaned.checklist, next.orphaned.checklist) +
    subtopics
  );
}

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** "3 tópicos, 1 anotação e 2 perguntas" */
export function lossText(loss: AreaLoss): string {
  const parts = [
    loss.topics > 0 ? plural(loss.topics, "tópico", "tópicos") : "",
    loss.exercises > 0 ? plural(loss.exercises, "exercício", "exercícios") : "",
    loss.projects > 0 ? plural(loss.projects, "projeto", "projetos") : "",
    loss.notes > 0 ? plural(loss.notes, "anotação", "anotações") : "",
    loss.questions > 0 ? plural(loss.questions, "pergunta", "perguntas") : "",
    loss.checklist > 0 ? plural(loss.checklist, "item do checklist", "itens do checklist") : "",
  ].filter(Boolean);
  const last = parts.pop() ?? "";
  return parts.length > 0 ? `${parts.join(", ")} e ${last}` : last;
}
