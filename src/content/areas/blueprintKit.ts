// Blueprint + corpo (ADR 0004) para as áreas novas (ADR 0010). A lista fechada de tópicos e
// projetos vive no blueprint da área; os arquivos de fase escrevem só o texto.
import type { GlossaryTerm, Priority, Project, ProjectLevel, Topic } from "@/domain/content";
import type { PhaseId, ProjectId, TopicId, TrackId } from "@/domain/ids";

export interface TopicSpec {
  id: TopicId;
  phase: PhaseId;
  order: number;
  title: string;
  track: TrackId;
  priority: Priority;
  hours: number;
  /** Mínimo de subtópicos (nunca menos de 5). */
  subtopicTarget: number;
  prerequisites: TopicId[];
}

export interface ProjectSpec {
  id: ProjectId;
  order: number;
  level: ProjectLevel;
  title: string;
  phaseIds: PhaseId[];
  topicIds: TopicId[];
  hours: number;
}

/** O que os testes e a política de links cobram de uma área (`areas/<id>/spec.ts`). */
export interface AreaSpec {
  /** Acrescentar ou tirar tópico é decisão registrada aqui, não acidente. */
  totals: { topics: number; hours: number };
  topics: TopicSpec[];
  projects: readonly ProjectSpec[];
  /** Tópicos por arquivo de fase. */
  files: Record<string, Topic[]>;
  /** O que a área acrescenta à política de links (ADR 0007). */
  domains: readonly string[];
  courseDomains: readonly string[];
}

const PRIORITY: Record<"E" | "D" | "A", Priority> = {
  E: "essencial",
  D: "diferencial",
  A: "avancado",
};

/** [id, título, trilha, prioridade, horas, subtópicos, pré-requisitos] */
export type TopicRow = [
  id: TopicId,
  title: string,
  track: TrackId,
  priority: "E" | "D" | "A",
  hours: number,
  subtopicTarget: number,
  prerequisites: TopicId[],
];

/** Monta o blueprint a partir de linhas agrupadas por fase; a ordem global é a ordem de escrita. */
export function topicSpecs(
  rows: readonly (readonly [PhaseId, readonly TopicRow[]])[],
): TopicSpec[] {
  let order = 0;
  return rows.flatMap(([phase, list]) =>
    list.map(([id, title, track, priority, hours, subtopicTarget, prerequisites]) => ({
      id,
      phase,
      order: ++order,
      title,
      track,
      priority: PRIORITY[priority],
      hours,
      subtopicTarget,
      prerequisites,
    })),
  );
}

export type AreaTopicBody = Omit<
  Topic,
  "id" | "phase" | "track" | "priority" | "hours" | "order" | "title" | "prerequisites" | "legacyId"
>;
export type AreaProjectBody = Omit<
  Project,
  "id" | "order" | "level" | "title" | "phaseIds" | "topicIds" | "hours" | "legacyIndex"
> & { extraTopicIds?: TopicId[] };

/** `defineTopic`/`defineProject` presos ao blueprint da área; id fora da lista lança erro. */
export function createDefiners(topics: readonly TopicSpec[], projects: readonly ProjectSpec[]) {
  const topicById = new Map(topics.map((t) => [t.id, t]));
  const projectById = new Map(projects.map((p) => [p.id, p]));
  return {
    defineTopic(id: TopicId, body: AreaTopicBody): Topic {
      const spec = topicById.get(id);
      if (!spec) throw new Error(`Tópico fora do blueprint: ${id}`);
      const { subtopicTarget: _target, prerequisites, ...meta } = spec;
      return { ...meta, prerequisites: [...prerequisites], ...body };
    },
    defineProject(id: ProjectId, body: AreaProjectBody): Project {
      const spec = projectById.get(id);
      if (!spec) throw new Error(`Projeto fora do blueprint: ${id}`);
      const { extraTopicIds = [], ...rest } = body;
      return {
        ...spec,
        phaseIds: [...spec.phaseIds],
        topicIds: [...new Set([...spec.topicIds, ...extraTopicIds])],
        ...rest,
      };
    },
  };
}

/** Chave da ordem alfabética do glossário: sem acento e em minúsculas. */
export function termKey(term: string): string {
  return term
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

/** Junta glossários escritos em arquivos separados, na ordem alfabética da tela. */
export function mergeGlossary(...lists: readonly GlossaryTerm[][]): GlossaryTerm[] {
  return lists
    .flat()
    .map((g) => ({ g, key: termKey(g.term) }))
    .sort((a, b) => (a.key < b.key ? -1 : a.key > b.key ? 1 : 0))
    .map(({ g }) => g);
}
