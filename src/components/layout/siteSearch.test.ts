import { describe, expect, it } from "vitest";
import { CONTENT } from "@/content";
import type { SiteContent, Topic } from "@/domain/content";
import { createSiteSearch } from "./siteSearch";

/** Um site pequeno e fixo: `n` tópicos "Rede …" em cada área, sem depender do conteúdo real. */
function fakeSite(n: number): SiteContent {
  const base = CONTENT.topics[0] as Topic;
  const areas = CONTENT.areas.map((a) => ({
    ...a,
    topics: Array.from({ length: n }, (_, i) => ({
      ...base,
      id: `${a.area.id}-${i}`,
      title: `Rede ${i} de ${a.area.id}`,
    })),
    projects: [],
    questions: [],
    glossary: [],
  }));
  return {
    ...CONTENT,
    areas,
    topics: areas.flatMap((a) => a.topics),
    projects: [],
    questions: [],
    glossary: [],
  };
}

describe("busca do site inteiro", () => {
  it("põe a área ativa primeiro e deixa lugar para as outras", () => {
    const r = createSiteSearch(fakeSite(30))("rede", "ia");
    expect(r).toHaveLength(20);
    expect(r.slice(0, 12).every((x) => x.area === "ia")).toBe(true);
    expect(r.slice(12).every((x) => x.area !== "ia")).toBe(true);
  });

  it("mostra a área no rótulo", () => {
    const r = createSiteSearch(fakeSite(1))("rede", "ciber");
    expect(r.map((x) => x.hint)).toEqual([
      "Tópico · Ciber",
      "Tópico · Hardware",
      "Tópico · Back-end",
      "Tópico · Front-end",
      "Tópico · IA & Claude",
      "Tópico · Linux",
    ]);
  });

  it("sem área ativa, vale só a relevância; com menos de 2 letras, nada", () => {
    const find = createSiteSearch(fakeSite(1));
    expect(find("rede", null).map((x) => x.area)).toEqual([
      "hardware",
      "backend",
      "frontend",
      "ia",
      "ciber",
      "linux",
    ]);
    expect(find("r", null)).toEqual([]);
  });
});
