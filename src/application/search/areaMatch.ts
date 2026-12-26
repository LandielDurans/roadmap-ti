// Achar um roadmap pelo nome ou pelo assunto. Vale o começo da palavra: "ia" acha "IA & Claude", e não
// "engenharia".
import { byFamily } from "@/domain/areas";
import type { AreaIndex } from "@/domain/site-index";
import { normalize } from "./normalize";

const split = (text: string) => text.split(/[^\p{L}\p{N}+#]+/u).filter(Boolean);
/** Palavras do texto; "front-end" também conta como "frontend". */
function wordsOf(text: string): string[] {
  const plain = normalize(text);
  return [...split(plain), ...split(plain.replaceAll("-", ""))];
}
const has = (text: string, query: readonly string[]) => {
  const words = wordsOf(text);
  return query.every((q) => words.some((w) => w.startsWith(q)));
};

/** Pelo nome, o que começa como a busca vem antes. */
export function areasByName(areas: readonly AreaIndex[], query: string): AreaIndex[] {
  const q = split(normalize(query));
  if (q.length === 0) return [];
  const starts = (a: AreaIndex) =>
    [a.area.short, a.area.label].some((name) => normalize(name).startsWith(normalize(query)));
  return areas
    .filter(({ area }) => has(`${area.label} ${area.short}`, q))
    .toSorted((a, b) => Number(starts(b)) - Number(starts(a)));
}

/**
 * Pelo que se estuda ou pela família: quem tem mais tópicos do assunto vem antes. Não repete os achados
 * pelo nome.
 */
export function areasBySubject(areas: readonly AreaIndex[], query: string): AreaIndex[] {
  const q = split(normalize(query));
  if (q.length === 0) return [];
  const named = new Set(areasByName(areas, query));
  const familyOf = new Map(
    byFamily(areas).flatMap((f) => f.areas.map((a) => [a, `${f.label} ${f.short}`] as const)),
  );
  return areas
    .filter((a) => !named.has(a))
    .map((a) => {
      const { label, short, destination, tagline, summary } = a.area;
      const about = has(
        [label, short, familyOf.get(a), destination, tagline, summary].join(" "),
        q,
      );
      return { a, hits: a.topics.filter((t) => has(t.title, q)).length + (about ? 1 : 0) };
    })
    .filter(({ hits }) => hits > 0)
    .toSorted((x, y) => y.hits - x.hits)
    .map(({ a }) => a);
}
