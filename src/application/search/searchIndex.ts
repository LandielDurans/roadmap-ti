// Índice de busca global (02 §3.2): tópicos, termos, perguntas e projetos.
import type { ContentBundle } from "@/domain/content";
import type { SiteIndex } from "@/domain/site-index";
import { normalize } from "./normalize";

export type SearchKind = "topico" | "termo" | "pergunta" | "projeto";
export interface SearchResult {
  kind: SearchKind;
  id: string;
  title: string;
  href: string;
  hint: string;
}

export interface Entry extends SearchResult {
  nTitle: string;
  /** Sigla por extenso (termos): o índice do site já traz. */
  nExpansion: string;
  /** Posição na área: acha o texto do item em `searchTexts`. */
  at: number;
}

/** O texto em que a busca procura, além do título: [secundário, corpo], já normalizados. */
export type SearchText = readonly [secondary: string, body: string];

type Lists = "topics" | "glossary" | "projects" | "questions";
/** O texto de cada item, na mesma ordem de `buildSearchIndex`. */
export function searchTexts(c: Pick<ContentBundle, Lists>): SearchText[] {
  return [
    ...c.topics.map(
      (t): SearchText => [
        normalize(t.subtopics.map((s) => s.text).join(" ")),
        normalize([t.summary, t.why, ...t.tools].join(" ")),
      ],
    ),
    ...c.glossary.map((g): SearchText => [normalize(g.expansion ?? ""), normalize(g.definition)]),
    ...c.projects.map((p): SearchText => [normalize(p.components.join(" ")), normalize(p.summary)]),
    ...c.questions.map((q): SearchText => ["", normalize(q.answer.join(" "))]),
  ];
}

/** O que dá para buscar sem baixar nada: títulos e siglas por extenso. */
export function buildSearchIndex(c: Pick<SiteIndex, Lists>): Entry[] {
  const strip = (s: string) => s.replace(/`/g, "");
  const items: Omit<Entry, "at">[] = [
    ...c.topics.map((t) => ({
      kind: "topico" as const,
      id: t.id,
      title: strip(t.title),
      href: `#topico-${t.id}`,
      hint: "Tópico",
      nTitle: normalize(strip(t.title)),
      nExpansion: "",
    })),
    ...c.glossary.map((g) => ({
      kind: "termo" as const,
      id: g.id,
      title: g.expansion ? `${g.term} (${g.expansion})` : g.term,
      href: `#termo-${g.id}`,
      hint: "Glossário",
      nTitle: normalize(g.term),
      nExpansion: normalize(g.expansion ?? ""),
    })),
    ...c.projects.map((p) => ({
      kind: "projeto" as const,
      id: p.id,
      title: strip(p.title),
      href: `#projeto-${p.id}`,
      hint: "Projeto",
      nTitle: normalize(strip(p.title)),
      nExpansion: "",
    })),
    ...c.questions.map((q) => ({
      kind: "pergunta" as const,
      id: q.id,
      title: strip(q.question),
      href: `#pergunta-${q.id}`,
      hint: "Entrevista",
      nTitle: normalize(strip(q.question)),
      nExpansion: "",
    })),
  ];
  return items.map((item, at) => ({ ...item, at }));
}

function score(e: Entry, text: SearchText | undefined, q: string): number {
  const [secondary, body] = text ?? [e.nExpansion, ""];
  if (e.nTitle === q) return 100;
  if (e.nTitle.split(/[^a-z0-9<>._#+-]+/).some((w) => w.startsWith(q))) return 60;
  if (e.nTitle.includes(q)) return 40;
  if (secondary.includes(q)) return 20;
  if (body.includes(q)) return 10;
  return 0;
}

/**
 * Empate fica na ordem do índice. `textOf` devolve o texto do item se ele já chegou; o resultado leva
 * o que a entrada tiver a mais (a área).
 */
export function search<E extends Entry>(
  index: readonly E[],
  query: string,
  textOf: (e: E) => SearchText | undefined,
  limit = 20,
): Omit<E, "nTitle" | "nExpansion" | "at">[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  return index
    .map((e) => ({ e, s: score(e, textOf(e), q) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s)
    .slice(0, limit)
    .map(({ e: { nTitle: _t, nExpansion: _x, at: _a, ...result } }) => result);
}
