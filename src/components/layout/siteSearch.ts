// Busca do site inteiro: a área ativa vem primeiro e todo resultado diz de que roadmap é.

import { areaHref } from "@/application/routing/hashRoute";
import { areasByName } from "@/application/search/areaMatch";
import { normalize } from "@/application/search/normalize";
import {
  buildSearchIndex,
  type SearchKind,
  type SearchResult,
  type SearchText,
  search,
} from "@/application/search/searchIndex";
import { byFamily } from "@/domain/areas";
import type { AreaId } from "@/domain/ids";
import type { SiteIndex } from "@/domain/site-index";

export interface SiteSearchResult extends Omit<SearchResult, "kind"> {
  kind: SearchKind | "roadmap";
  area: AreaId;
}

const LIMIT = 20;
/** Com resultados em outras áreas, a ativa ocupa no máximo estes lugares. */
const ACTIVE_MAX = 12;
/** Empate no site inteiro: os tópicos de todas as áreas, depois os termos, e assim por diante. */
const KINDS: readonly SearchKind[] = ["topico", "termo", "projeto", "pergunta"];

/** Texto de uma área, se já chegou; sem ele, a área é buscada só pelos títulos. */
export type AreaTexts = (area: AreaId) => readonly SearchText[] | undefined;

export function createSiteSearch(site: Pick<SiteIndex, "areas">) {
  const familyOf = new Map(
    byFamily(site.areas).flatMap((f) => f.areas.map((a) => [a.area.id, f.short] as const)),
  );
  const index = site.areas
    .flatMap(({ area, ...lists }) =>
      buildSearchIndex(lists).map((e) => ({
        ...e,
        area: area.id,
        hint: `${e.hint} · ${area.short} · ${familyOf.get(area.id)}`,
      })),
    )
    .sort((a, b) => KINDS.indexOf(a.kind) - KINDS.indexOf(b.kind));
  /** O próprio roadmap, quando a busca é o nome dele. */
  const roadmaps = (query: string): SiteSearchResult[] =>
    normalize(query).length < 2
      ? []
      : areasByName(site.areas, query).map(({ area }) => ({
          kind: "roadmap",
          id: area.id,
          title: area.label,
          href: areaHref(area.id),
          hint: `Roadmap · ${familyOf.get(area.id)}`,
          area: area.id,
        }));
  const inside = (query: string, active: AreaId | null, texts: AreaTexts): SiteSearchResult[] => {
    const all = search(index, query, (e) => texts(e.area)?.[e.at], index.length);
    if (!active) return all.slice(0, LIMIT);
    const mine = all.filter((r) => r.area === active);
    const others = all.filter((r) => r.area !== active);
    const first = mine.slice(0, Math.max(ACTIVE_MAX, LIMIT - others.length));
    return [...first, ...others].slice(0, LIMIT);
  };
  return (query: string, active: AreaId | null, texts: AreaTexts): SiteSearchResult[] =>
    [...roadmaps(query), ...inside(query, active, texts)].slice(0, LIMIT);
}
