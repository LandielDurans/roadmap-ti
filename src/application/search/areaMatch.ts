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
const has = (words: readonly string[], query: readonly string[]) =>
  query.every((q) => words.some((w) => w.startsWith(q)));

const LINKING = new Set("a ao as com da das de do dos e em na nas no nos o os para".split(" "));
/** Sem as palavras de ligação, a não ser que a busca seja só elas ("de" ainda é o começo de "design"). */
const meaning = (words: readonly string[]) => {
  const kept = words.filter((w) => !LINKING.has(w));
  return kept.length > 0 ? kept : words;
};
/** "Cibersegurança: do zero ao nível de Estado" se chama "Cibersegurança"; o resto é promessa. */
const nameOf = ({ area }: AreaIndex) =>
  meaning(wordsOf(`${area.label.split(":")[0]} ${area.short}`));

/** Pelo nome, o que começa como a busca vem antes. */
export function areasByName(areas: readonly AreaIndex[], query: string): AreaIndex[] {
  const q = meaning(split(normalize(query)));
  if (q.length === 0) return [];
  const starts = (a: AreaIndex) =>
    [a.area.short, a.area.label].some((name) => normalize(name).startsWith(normalize(query)));
  return areas
    .filter((a) => has(nameOf(a), q))
    .toSorted((a, b) => Number(starts(b)) - Number(starts(a)));
}

/**
 * Pelo que se estuda ou pela família: quem tem mais tópicos do assunto vem antes. Não repete os achados
 * pelo nome.
 */
export function areasBySubject(areas: readonly AreaIndex[], query: string): AreaIndex[] {
  const q = meaning(split(normalize(query)));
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
        wordsOf([label, short, familyOf.get(a), destination, tagline, summary].join(" ")),
        q,
      );
      return { a, hits: a.topics.filter((t) => has(wordsOf(t.title), q)).length + (about ? 1 : 0) };
    })
    .filter(({ hits }) => hits > 0)
    .toSorted((x, y) => y.hits - x.hits)
    .map(({ a }) => a);
}
