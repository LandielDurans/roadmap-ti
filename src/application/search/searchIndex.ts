// Índice de busca global (02 §3.2): tópicos, termos, perguntas e projetos.
import type { ContentBundle } from "@/domain/content";
import { normalize } from "./normalize";

export type SearchKind = "topico" | "termo" | "pergunta" | "projeto";
export interface SearchResult {
  kind: SearchKind;
  id: string;
  title: string;
  href: string;
  hint: string;
}

interface Entry extends SearchResult {
  nTitle: string;
  nSecondary: string;
  nBody: string;
  order: number;
}

export function buildSearchIndex(c: ContentBundle): Entry[] {
  const entries: Entry[] = [];
  let order = 0;
  const strip = (s: string) => s.replace(/`/g, "");
  for (const t of c.topics) {
    entries.push({
      kind: "topico",
      id: t.id,
      title: strip(t.title),
      href: `#topico-${t.id}`,
      hint: "Tópico",
      nTitle: normalize(strip(t.title)),
      nSecondary: normalize(t.subtopics.map((s) => s.text).join(" ")),
      nBody: normalize([t.summary, t.why, ...t.tools].join(" ")),
      order: order++,
    });
  }
  for (const g of c.glossary) {
    entries.push({
      kind: "termo",
      id: g.id,
      title: g.expansion ? `${g.term} (${g.expansion})` : g.term,
      href: `#termo-${g.id}`,
      hint: "Glossário",
      nTitle: normalize(g.term),
      nSecondary: normalize(g.expansion ?? ""),
      nBody: normalize(g.definition),
      order: order++,
    });
  }
  for (const p of c.projects) {
    entries.push({
      kind: "projeto",
      id: p.id,
      title: strip(p.title),
      href: `#projeto-${p.id}`,
      hint: "Projeto",
      nTitle: normalize(strip(p.title)),
      nSecondary: normalize(p.components.join(" ")),
      nBody: normalize(p.summary),
      order: order++,
    });
  }
  for (const q of c.questions) {
    entries.push({
      kind: "pergunta",
      id: q.id,
      title: strip(q.question),
      href: `#pergunta-${q.id}`,
      hint: "Entrevista",
      nTitle: normalize(strip(q.question)),
      nSecondary: "",
      nBody: normalize(q.answer.join(" ")),
      order: order++,
    });
  }
  return entries;
}

function score(e: Entry, q: string): number {
  if (e.nTitle === q) return 100;
  if (e.nTitle.split(/[^a-z0-9<>._#+-]+/).some((w) => w.startsWith(q))) return 60;
  if (e.nTitle.includes(q)) return 40;
  if (e.nSecondary.includes(q)) return 20;
  if (e.nBody.includes(q)) return 10;
  return 0;
}

export function search(index: readonly Entry[], query: string, limit = 20): SearchResult[] {
  const q = normalize(query);
  if (q.length < 2) return [];
  return index
    .map((e) => ({ e, s: score(e, q) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || a.e.order - b.e.order)
    .slice(0, limit)
    .map(({ e }) => ({ kind: e.kind, id: e.id, title: e.title, href: e.href, hint: e.hint }));
}
