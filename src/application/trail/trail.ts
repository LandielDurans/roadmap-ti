// Modelo da trilha interativa (ADR 0012): tudo sai do conteúdo e do `TopicStatus` já salvo. Nada aqui
// é gravado, e nada depende de quantas fases, trilhas ou tópicos a área tem.
import { topicStatus } from "@/application/progress/selectors";
import type { ContentBundle, Topic } from "@/domain/content";
import type { PhaseId, TopicId, TrackId } from "@/domain/ids";
import type { AppStateV2, TopicStatus } from "@/domain/state";

/** Um tópico na trilha. */
export interface TrailNode {
  id: TopicId;
  title: string;
  /** Posição da etapa em `Trail.stages`. */
  stage: number;
  thread: TrackId;
  state: TopicStatus;
  /** Pronto para estudar: a fazer, com tudo o que vem antes concluído. */
  ready: boolean;
  /** Quantos dos que vêm antes, em cadeia, ainda não foram concluídos. */
  pending: number;
  /** A aula completa já existe. */
  lesson: boolean;
}

/** Uma fase: a coluna da trilha. */
export interface TrailStage {
  id: PhaseId;
  /** "FASE 3" */
  code: string;
  order: number;
  title: string;
  /** Na ordem de leitura: agrupados por fio, e os fios na ordem em que aparecem na fase. */
  nodes: TopicId[];
  done: number;
  /** 0 a 1. */
  progress: number;
}

/** Uma trilha do conteúdo: o fio que atravessa as etapas. */
export interface TrailThread {
  id: TrackId;
  label: string;
  description: string;
  color: string;
  /** Na ordem em que o fio passa por eles. */
  nodes: TopicId[];
  done: number;
  /** Etapas em que o fio tem tópico, em ordem. */
  stages: number[];
}

export interface Trail {
  stages: TrailStage[];
  threads: TrailThread[];
  nodes: ReadonlyMap<TopicId, TrailNode>;
  /** Pré-requisitos diretos de cada tópico. */
  before: ReadonlyMap<TopicId, readonly TopicId[]>;
  /** Tópicos que cada um libera. */
  after: ReadonlyMap<TopicId, readonly TopicId[]>;
}

/** Ligação acesa entre um pré-requisito e quem depende dele. */
export interface TrailLink {
  from: TopicId;
  to: TopicId;
  /** Vez em que ela acende: a mais distante primeiro. */
  step: number;
}

/** O que acende quando um tópico é escolhido. */
export interface TrailFocus {
  id: TopicId;
  /** Todos os que vêm antes, em cadeia. */
  before: ReadonlySet<TopicId>;
  /** Os que ele libera diretamente. */
  after: ReadonlySet<TopicId>;
  links: TrailLink[];
}

/** Agrupa por trilha sem trocar a ordem dos grupos nem a ordem dentro deles. */
function byThread(topics: readonly Topic[]): Topic[] {
  const groups = new Map<TrackId, Topic[]>();
  for (const t of topics) groups.set(t.track, [...(groups.get(t.track) ?? []), t]);
  return [...groups.values()].flat();
}

export function buildTrail(
  content: Pick<ContentBundle, "phases" | "tracks" | "topics">,
  app: AppStateV2,
  hasLesson: (topicId: TopicId) => boolean,
): Trail {
  const known = new Set(content.topics.map((t) => t.id));
  const before = new Map<TopicId, TopicId[]>();
  const after = new Map<TopicId, TopicId[]>();
  for (const t of content.topics) {
    const list = t.prerequisites.filter((id) => known.has(id));
    before.set(t.id, list);
    for (const id of list) after.set(id, [...(after.get(id) ?? []), t.id]);
  }

  const done = (id: TopicId) => topicStatus(id, app) === "done";
  const nodes = new Map<TopicId, TrailNode>();
  const stages = content.phases.map((phase, stage): TrailStage => {
    const topics = byThread(content.topics.filter((t) => t.phase === phase.id));
    for (const t of topics) {
      const state = topicStatus(t.id, app);
      const pending = [...chainBefore(before, t.id).keys()].filter((id) => !done(id)).length;
      nodes.set(t.id, {
        id: t.id,
        title: t.title,
        stage,
        thread: t.track,
        state,
        ready: state === "todo" && pending === 0,
        pending,
        lesson: hasLesson(t.id),
      });
    }
    const finished = topics.filter((t) => done(t.id)).length;
    return {
      id: phase.id,
      code: phase.code,
      order: phase.order,
      title: phase.title,
      nodes: topics.map((t) => t.id),
      done: finished,
      progress: topics.length === 0 ? 0 : finished / topics.length,
    };
  });

  const path = stages.flatMap((s) => s.nodes.flatMap((id) => nodes.get(id) ?? []));
  const threads = content.tracks.flatMap((track): TrailThread[] => {
    const own = path.filter((n) => n.thread === track.id);
    if (own.length === 0) return [];
    return [
      {
        id: track.id,
        label: track.label,
        description: track.description,
        color: track.color,
        nodes: own.map((n) => n.id),
        done: own.filter((n) => n.state === "done").length,
        stages: [...new Set(own.map((n) => n.stage))],
      },
    ];
  });
  return { stages, threads, nodes, before, after };
}

/** Tudo o que vem antes de um tópico, com a distância até ele (1 = pré-requisito direto). */
function chainBefore(before: Trail["before"], id: TopicId): Map<TopicId, number> {
  const distance = new Map<TopicId, number>();
  let level: readonly TopicId[] = [id];
  for (let d = 1; level.length > 0; d++) {
    const next = level.flatMap((t) => before.get(t) ?? []);
    level = [...new Set(next)].filter((t) => t !== id && !distance.has(t));
    for (const t of level) distance.set(t, d);
  }
  return distance;
}

export function focusOn(trail: Trail, id: TopicId): TrailFocus | null {
  if (!trail.nodes.has(id)) return null;
  const distance = chainBefore(trail.before, id);
  const far = Math.max(0, ...distance.values());
  const after = trail.after.get(id) ?? [];
  const links: TrailLink[] = [];
  for (const to of [id, ...distance.keys()]) {
    const direct = trail.before.get(to) ?? [];
    for (const from of direct) {
      // A liga B e B liga C: desenhar também A até C só enche a tela. Os do escolhido aparecem todos.
      const implied =
        to !== id &&
        direct.some((other) => other !== from && chainBefore(trail.before, other).has(from));
      if (!implied) links.push({ from, to, step: far - (distance.get(from) ?? far) });
    }
  }
  for (const to of after) links.push({ from: id, to, step: far });
  return {
    id,
    before: new Set(distance.keys()),
    after: new Set(after),
    links,
  };
}
