// Rotas por #hash simples (ADR 0006 e 0010). Nunca "#/x" nem query.
//   #inicio            escolha de roadmap
//   #familia-<id>      escolha, já na família     (#familia-dados)
//   #<área>            página inicial da área          (#backend)
//   #<área>-<tela>     tela da área                    (#ciber-plano)
//   #sobre             sobre, dados e backup (site inteiro)
//   #topico-<id> etc.  detalhe; a área sai do id
// Links anteriores às áreas (#roadmap, #plano…) continuam valendo e abrem Hardware.
import { AREA_FAMILIES, type AreaFamily } from "@/domain/areas";
import { AREA_VIEW_IDS, type AreaViewId } from "@/domain/content";
import { AREA_IDS, type AreaId, DEFAULT_AREA } from "@/domain/ids";
import type { AreaIndex, SiteIndex } from "@/domain/site-index";

export type ViewId = "escolha" | "sobre" | AreaViewId;

export type Route =
  | { view: "escolha"; family?: AreaFamily }
  | { view: "sobre" }
  | { view: AreaViewId; area: AreaId }
  | { view: "roadmap"; area: AreaId; topicId: string }
  | { view: "projetos"; area: AreaId; projectId: string }
  | { view: "glossario"; area: AreaId; termId: string }
  | { view: "carreira"; area: AreaId; questionId: string };

/** Área dona do id, ou null se o id não existe. */
export interface RouteLookup {
  /** A própria área, ou null se ela ainda não foi publicada. */
  area(id: string): AreaId | null;
  topic(id: string): AreaId | null;
  project(id: string): AreaId | null;
  term(id: string): AreaId | null;
  question(id: string): AreaId | null;
}

export function routeLookup(site: Pick<SiteIndex, "areas">): RouteLookup {
  const owners = (pick: (a: AreaIndex) => { id: string }[]) => {
    const map = new Map<string, AreaId>(
      site.areas.flatMap((a) => pick(a).map((x): [string, AreaId] => [x.id, a.area.id])),
    );
    return (id: string) => map.get(id) ?? null;
  };
  return {
    area: owners((a) => [a.area]),
    topic: owners((a) => a.topics),
    project: owners((a) => a.projects),
    term: owners((a) => a.glossary),
    question: owners((a) => a.questions),
  };
}

const HASH_RE = /^#?([a-z0-9-]{1,120})$/;
export const DEFAULT_ROUTE: Route = { view: "escolha" };

const isAreaView = (v: string): v is AreaViewId => (AREA_VIEW_IDS as readonly string[]).includes(v);

/** Hash de uma tela da área. */
export function areaHref(area: AreaId, view: AreaViewId = "inicio"): string {
  return view === "inicio" ? `#${area}` : `#${area}-${view}`;
}

export const familyHref = (family: AreaFamily): string => `#familia-${family}`;

/** Todas as telas sem detalhe, por hash. Mapa fechado: nada é montado a partir do que foi digitado. */
const VIEW_ROUTES: ReadonlyMap<string, Route> = new Map<string, Route>([
  ["inicio", { view: "escolha" }],
  ["sobre", { view: "sobre" }],
  ...AREA_FAMILIES.map(({ id }): [string, Route] => [
    familyHref(id).slice(1),
    { view: "escolha", family: id },
  ]),
  ...AREA_VIEW_IDS.filter((v) => v !== "inicio").map((view): [string, Route] => [
    view,
    { view, area: DEFAULT_AREA },
  ]),
  // "#backend-inicio" não é gerado pelo site, mas é o palpite natural de quem digita.
  ...AREA_IDS.map((area): [string, Route] => [`${area}-inicio`, { view: "inicio", area }]),
  ...AREA_IDS.flatMap((area) =>
    AREA_VIEW_IDS.map((view): [string, Route] => [areaHref(area, view).slice(1), { view, area }]),
  ),
]);

export function parseHash(hash: string, lookup: RouteLookup): Route {
  const m = HASH_RE.exec(hash.trim().toLowerCase());
  if (!m?.[1]) return DEFAULT_ROUTE;
  const key = m[1];
  const simple = VIEW_ROUTES.get(key);
  if (simple) return "area" in simple && !lookup.area(simple.area) ? DEFAULT_ROUTE : simple;
  const prefixed: [string, keyof RouteLookup, (id: string, area: AreaId) => Route][] = [
    ["topico-", "topic", (id, area) => ({ view: "roadmap", area, topicId: id })],
    ["projeto-", "project", (id, area) => ({ view: "projetos", area, projectId: id })],
    ["termo-", "term", (id, area) => ({ view: "glossario", area, termId: id })],
    ["pergunta-", "question", (id, area) => ({ view: "carreira", area, questionId: id })],
  ];
  for (const [prefix, kind, make] of prefixed) {
    if (key.startsWith(prefix)) {
      const id = key.slice(prefix.length);
      const area = id ? lookup[kind](id) : null;
      return area ? make(id, area) : DEFAULT_ROUTE;
    }
  }
  return DEFAULT_ROUTE;
}

export function formatRoute(route: Route): string {
  if ("topicId" in route) return `#topico-${route.topicId}`;
  if ("projectId" in route) return `#projeto-${route.projectId}`;
  if ("termId" in route) return `#termo-${route.termId}`;
  if ("questionId" in route) return `#pergunta-${route.questionId}`;
  if ("area" in route && isAreaView(route.view)) return areaHref(route.area, route.view);
  if ("family" in route && route.family) return familyHref(route.family);
  return route.view === "sobre" ? "#sobre" : "#inicio";
}
