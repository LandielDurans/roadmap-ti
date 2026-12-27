// Índice leve do site: tudo o que a casca, os endereços e o progresso precisam saber de todas as
// áreas antes de o conteúdo de qualquer uma delas chegar (docs/pipeline/18).
import type {
  Area,
  GlossaryTerm,
  InterviewQuestion,
  Phase,
  Priority,
  Project,
  SiteContent,
  Topic,
} from "./content";
import type { AreaId, PhaseId, SubtopicId, TrackId } from "./ids";

export interface TopicIndex extends Pick<Topic, "id" | "title" | "hours" | "phase" | "priority"> {
  subtopics: { id: SubtopicId }[];
}
export interface ProjectIndex extends Pick<Project, "id" | "title"> {
  deliverables: { id: string }[];
}

interface Lists {
  phases: Pick<Phase, "id" | "order" | "code" | "title">[];
  topics: TopicIndex[];
  projects: ProjectIndex[];
  questions: Pick<InterviewQuestion, "id" | "question">[];
  glossary: Pick<GlossaryTerm, "id" | "term" | "expansion">[];
  checklist: { id: string }[];
  tracks: { id: TrackId }[];
}
export interface AreaIndex extends Lists {
  area: Area;
}
/** O que o build calcula além do conteúdo. */
interface SiteExtras {
  /** Quantos domínios a política de links aceita (tela Sobre). */
  allowedDomains: number;
  /** Arquivo com o texto da busca de cada área, relativo à página. */
  searchFiles: Partial<Record<AreaId, string>>;
}
/** `areas` para as telas; os campos somados, na ordem das áreas, para validação e importação. */
export interface SiteIndex extends Lists, SiteExtras {
  areas: AreaIndex[];
  revision: string;
}
/** O que o progresso usa. O conteúdo inteiro e o índice servem. */
export type ProgressCatalog = Pick<
  SiteIndex,
  "areas" | "topics" | "projects" | "questions" | "checklist" | "tracks"
>;

const PRIORITIES: readonly Priority[] = ["essencial", "diferencial", "avancado"];

/**
 * O índice como vai no HTML: listas no lugar de objetos, porque o nome de cada campo se repetiria
 * milhares de vezes. Listas de ids são um texto só, separadas por espaço.
 */
interface PackedArea {
  area: Area;
  phases: [id: PhaseId, order: number, code: string, title: string][];
  /** Fase e prioridade são posições; subtópico vem sem o prefixo do tópico em que nasceu. */
  topics: [
    id: string,
    title: string,
    hours: number,
    phase: number,
    priority: number,
    subtopics: string,
  ][];
  projects: [id: string, title: string, deliverables: string][];
  questions: [id: string, question: string][];
  glossary: [id: string, term: string, expansion?: string][];
  checklist: string;
  tracks: string;
}
export interface PackedSiteIndex extends SiteExtras {
  areas: PackedArea[];
  revision: string;
}

const join = (list: readonly { id: string }[]) => list.map((x) => x.id).join(" ");
const split = (text: string) => (text ? text.split(" ").map((id) => ({ id })) : []);

export function packSiteIndex(site: SiteContent, extras: SiteExtras): PackedSiteIndex {
  return {
    areas: site.areas.map((a) => ({
      area: a.area,
      phases: a.phases.map((p) => [p.id, p.order, p.code, p.title]),
      topics: a.topics.map((t) => {
        const born = `${t.id}--`;
        return [
          t.id,
          t.title,
          t.hours,
          a.phases.findIndex((p) => p.id === t.phase),
          PRIORITIES.indexOf(t.priority),
          t.subtopics
            .map((s) => (s.id.startsWith(born) ? s.id.slice(born.length) : s.id))
            .join(" "),
        ];
      }),
      projects: a.projects.map((p) => [p.id, p.title, join(p.deliverables)]),
      questions: a.questions.map((q) => [q.id, q.question]),
      glossary: a.glossary.map((g) =>
        g.expansion === undefined ? [g.id, g.term] : [g.id, g.term, g.expansion],
      ),
      checklist: join(a.checklist),
      tracks: join(a.tracks),
    })),
    revision: site.revision,
    ...extras,
  };
}

function unpackArea(p: PackedArea): AreaIndex {
  const phases = p.phases.map(([id, order, code, title]) => ({ id, order, code, title }));
  return {
    area: p.area,
    phases,
    topics: p.topics.map(([id, title, hours, phase, priority, subtopics]) => ({
      id,
      title,
      hours,
      phase: at(phases, phase).id,
      priority: at(PRIORITIES, priority),
      // Um subtópico que mudou de tópico guarda o id de nascimento, com o "--" dentro.
      subtopics: split(subtopics).map((s) => (s.id.includes("--") ? s : { id: `${id}--${s.id}` })),
    })),
    projects: p.projects.map(([id, title, d]) => ({ id, title, deliverables: split(d) })),
    questions: p.questions.map(([id, question]) => ({ id, question })),
    glossary: p.glossary.map(([id, term, expansion]) => ({
      id,
      term,
      ...(expansion === undefined ? {} : { expansion }),
    })),
    checklist: split(p.checklist),
    tracks: split(p.tracks) as { id: TrackId }[],
  };
}
function at<T>(list: readonly T[], i: number): T {
  const item = list[i];
  if (item === undefined) throw new Error(`índice do site corrompido: posição ${i}`);
  return item;
}

export function unpackSiteIndex({ areas: packed, ...rest }: PackedSiteIndex): SiteIndex {
  const areas = packed.map(unpackArea);
  return {
    ...rest,
    areas,
    phases: areas.flatMap((a) => a.phases),
    topics: areas.flatMap((a) => a.topics),
    projects: areas.flatMap((a) => a.projects),
    questions: areas.flatMap((a) => a.questions),
    glossary: areas.flatMap((a) => a.glossary),
    checklist: areas.flatMap((a) => a.checklist),
    tracks: areas.flatMap((a) => a.tracks),
  };
}
