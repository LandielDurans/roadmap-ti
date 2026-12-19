// Rotas por #hash simples (ADR 0006). Nunca "#/x" nem query.
export type ViewId =
  "inicio" | "roadmap" | "trilhas" | "projetos" | "carreira" | "glossario" | "plano" | "sobre";
export const VIEW_IDS: readonly ViewId[] = [
  "inicio",
  "roadmap",
  "trilhas",
  "projetos",
  "carreira",
  "glossario",
  "plano",
  "sobre",
];

export type Route =
  | { view: ViewId }
  | { view: "roadmap"; topicId: string }
  | { view: "projetos"; projectId: string }
  | { view: "glossario"; termId: string }
  | { view: "carreira"; questionId: string };

export interface RouteLookup {
  topic(id: string): boolean;
  project(id: string): boolean;
  term(id: string): boolean;
  question(id: string): boolean;
}

const HASH_RE = /^#?([a-z0-9-]{1,120})$/;
export const DEFAULT_ROUTE: Route = { view: "inicio" };

export function parseHash(hash: string, lookup: RouteLookup): Route {
  const m = HASH_RE.exec(hash.trim().toLowerCase());
  if (!m?.[1]) return DEFAULT_ROUTE;
  const key = m[1];
  if ((VIEW_IDS as readonly string[]).includes(key)) return { view: key as ViewId };
  const prefixed: [string, keyof RouteLookup, (id: string) => Route][] = [
    ["topico-", "topic", (id) => ({ view: "roadmap", topicId: id })],
    ["projeto-", "project", (id) => ({ view: "projetos", projectId: id })],
    ["termo-", "term", (id) => ({ view: "glossario", termId: id })],
    ["pergunta-", "question", (id) => ({ view: "carreira", questionId: id })],
  ];
  for (const [prefix, kind, make] of prefixed) {
    if (key.startsWith(prefix)) {
      const id = key.slice(prefix.length);
      return id && lookup[kind](id) ? make(id) : DEFAULT_ROUTE;
    }
  }
  return DEFAULT_ROUTE;
}

export function formatRoute(route: Route): string {
  if ("topicId" in route) return `#topico-${route.topicId}`;
  if ("projectId" in route) return `#projeto-${route.projectId}`;
  if ("termId" in route) return `#termo-${route.termId}`;
  if ("questionId" in route) return `#pergunta-${route.questionId}`;
  return `#${route.view}`;
}

export const VIEW_TITLES: Record<ViewId, string> = {
  inicio: "Início",
  roadmap: "Roadmap",
  trilhas: "Trilhas",
  projetos: "Projetos",
  carreira: "Carreira & Entrevistas",
  glossario: "Glossário",
  plano: "Plano de estudo",
  sobre: "Sobre e como usar",
};
