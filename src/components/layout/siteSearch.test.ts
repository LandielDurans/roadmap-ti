import { describe, expect, it } from "vitest";
import type { AreaId } from "@/domain/ids";
import type { SiteIndex, TopicIndex } from "@/domain/site-index";
import { SITE } from "@/test/site";
import { createSiteSearch } from "./siteSearch";

const titles = () => undefined;
const searchTitles = (n: number) => {
  const find = createSiteSearch(fakeSite(n));
  return (query: string, area: AreaId | null) => find(query, area, titles);
};
/** Um site pequeno e fixo: `n` tópicos "Rede …" nas seis primeiras áreas, sem depender das que chegarem. */
function fakeSite(n: number): Pick<SiteIndex, "areas"> {
  const base = SITE.topics[0] as TopicIndex;
  const areas = SITE.areas.slice(0, 6).map((a) => ({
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
  return { areas };
}

describe("busca do site inteiro", () => {
  it("põe a área ativa primeiro e deixa lugar para as outras", () => {
    const r = searchTitles(30)("rede", "ia");
    expect(r).toHaveLength(20);
    expect(r.slice(0, 12).every((x) => x.area === "ia")).toBe(true);
    expect(r.slice(12).every((x) => x.area !== "ia")).toBe(true);
  });

  it("mostra a área e a família no rótulo", () => {
    const r = searchTitles(1)("rede", "ciber");
    expect(r.map((x) => x.hint)).toEqual([
      "Tópico · Ciber · Máquinas",
      "Tópico · Hardware · Máquinas",
      "Tópico · Back-end · Software",
      "Tópico · Front-end · Software",
      "Tópico · IA & Claude · IA",
      "Tópico · Linux · Máquinas",
    ]);
  });

  it("sem área ativa, vale só a relevância; com menos de 2 letras, nada", () => {
    const find = searchTitles(1);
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
