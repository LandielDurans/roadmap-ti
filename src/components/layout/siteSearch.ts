// Busca do site inteiro: a área ativa vem primeiro e todo resultado diz de que roadmap é.
import { buildSearchIndex, type SearchResult, search } from "@/application/search/searchIndex";
import type { SiteContent } from "@/domain/content";
import type { AreaId } from "@/domain/ids";

export interface SiteSearchResult extends SearchResult {
  area: AreaId;
}

const LIMIT = 20;
/** Com resultados em outras áreas, a ativa ocupa no máximo estes lugares. */
const ACTIVE_MAX = 12;

export function createSiteSearch(site: SiteContent) {
  const index = buildSearchIndex(site);
  const owner = new Map<string, { id: AreaId; short: string }>();
  for (const { area, topics, glossary, projects, questions } of site.areas) {
    const tag = { id: area.id, short: area.short };
    for (const t of topics) owner.set(`topico:${t.id}`, tag);
    for (const g of glossary) owner.set(`termo:${g.id}`, tag);
    for (const p of projects) owner.set(`projeto:${p.id}`, tag);
    for (const q of questions) owner.set(`pergunta:${q.id}`, tag);
  }
  return (query: string, active: AreaId | null): SiteSearchResult[] => {
    const all = search(index, query, index.length).flatMap((r) => {
      const a = owner.get(`${r.kind}:${r.id}`);
      return a ? [{ ...r, area: a.id, hint: `${r.hint} · ${a.short}` }] : [];
    });
    if (!active) return all.slice(0, LIMIT);
    const mine = all.filter((r) => r.area === active);
    const others = all.filter((r) => r.area !== active);
    const first = mine.slice(0, Math.max(ACTIVE_MAX, LIMIT - others.length));
    return [...first, ...others].slice(0, LIMIT);
  };
}
