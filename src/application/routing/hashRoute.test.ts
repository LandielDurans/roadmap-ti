import { describe, expect, it } from "vitest";
import { AREAS } from "@/content";
import { AREA_FAMILIES } from "@/domain/areas";
import { AREA_VIEW_IDS } from "@/domain/content";
import { AREA_IDS } from "@/domain/ids";
import { areaHref, formatRoute, parseHash, type RouteLookup } from "./hashRoute";

const PUBLISHED = AREAS.map((a) => a.area.id);
const lookup: RouteLookup = {
  area: (id) => PUBLISHED.find((a) => a === id) ?? null,
  topic: (id) => (id === "c-para-embarcados" ? "hardware" : id === "be-ci-cd" ? "backend" : null),
  project: (id) => (id === "p01" ? "hardware" : null),
  term: (id) => (id === "uart" ? "hardware" : id === "cs-apt" ? "ciber" : null),
  question: (id) => (id === "q-volatile" ? "hardware" : null),
};

describe("hashRoute", () => {
  it("início é a escolha de roadmap", () => {
    for (const h of ["", "#", "#inicio"]) expect(parseHash(h, lookup)).toEqual({ view: "escolha" });
  });

  it("família é um ponto da escolha, e o hash volta igual", () => {
    for (const { id } of AREA_FAMILIES) {
      const route = { view: "escolha", family: id };
      expect(parseHash(`#familia-${id}`, lookup)).toEqual(route);
      expect(formatRoute(parseHash(`#familia-${id}`, lookup))).toBe(`#familia-${id}`);
    }
    expect(parseHash("#familia-outra", lookup)).toEqual({ view: "escolha" });
  });

  it("toda área publicada tem todas as telas, e o hash volta igual", () => {
    for (const area of PUBLISHED)
      for (const view of AREA_VIEW_IDS) {
        const hash = areaHref(area, view);
        expect(parseHash(hash, lookup)).toEqual({ view, area });
        expect(formatRoute(parseHash(hash, lookup))).toBe(hash);
      }
    expect(parseHash("#ciber-inicio", lookup)).toEqual({ view: "inicio", area: "ciber" });
    expect(areaHref("backend")).toBe("#backend");
    expect(areaHref("ciber", "plano")).toBe("#ciber-plano");
  });

  it("endereço de área reservada cai na escolha", () => {
    const none: RouteLookup = { ...lookup, area: () => null };
    for (const area of AREA_IDS)
      for (const hash of [`#${area}-inicio`, ...AREA_VIEW_IDS.map((v) => areaHref(area, v))])
        expect(parseHash(hash, none), hash).toEqual({ view: "escolha" });
    for (const id of AREA_IDS.filter((a) => !PUBLISHED.includes(a)))
      expect(parseHash(`#${id}-plano`, lookup), id).toEqual({ view: "escolha" });
  });

  it("links anteriores às áreas continuam valendo e abrem Hardware", () => {
    for (const view of AREA_VIEW_IDS.filter((v) => v !== "inicio"))
      expect(parseHash(`#${view}`, lookup)).toEqual({ view, area: "hardware" });
  });

  it("detalhes por prefixo descobrem a área pelo id", () => {
    expect(parseHash("#topico-c-para-embarcados", lookup)).toEqual({
      view: "roadmap",
      area: "hardware",
      topicId: "c-para-embarcados",
    });
    expect(parseHash("#topico-be-ci-cd", lookup)).toEqual({
      view: "roadmap",
      area: "backend",
      topicId: "be-ci-cd",
    });
    expect(parseHash("#projeto-p01", lookup)).toEqual({
      view: "projetos",
      area: "hardware",
      projectId: "p01",
    });
    expect(parseHash("#termo-cs-apt", lookup)).toEqual({
      view: "glossario",
      area: "ciber",
      termId: "cs-apt",
    });
    expect(parseHash("#pergunta-q-volatile", lookup)).toEqual({
      view: "carreira",
      area: "hardware",
      questionId: "q-volatile",
    });
  });

  it("inválidos caem na escolha sem lançar", () => {
    for (const h of [
      "#topico-nao-existe",
      "#backend-nada",
      "#cozinha-roadmap",
      "#/roadmap",
      "#roadmap?x=1",
      "#<script>",
      "#constructor",
      `#${"a".repeat(200)}`,
    ])
      expect(parseHash(h, lookup)).toEqual({ view: "escolha" });
  });

  it("maiúsculas são normalizadas (auditoria #18)", () => {
    expect(parseHash("#ROADMAP", lookup)).toEqual({ view: "roadmap", area: "hardware" });
    expect(parseHash(" #Sobre ", lookup)).toEqual({ view: "sobre" });
  });

  it("formatRoute é inverso de parseHash", () => {
    for (const h of [
      "#inicio",
      "#sobre",
      "#hardware-plano",
      "#topico-c-para-embarcados",
      "#projeto-p01",
      "#termo-uart",
      "#pergunta-q-volatile",
    ])
      expect(formatRoute(parseHash(h, lookup))).toBe(h);
  });
});
