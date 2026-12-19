import { describe, expect, it } from "vitest";
import { formatRoute, parseHash, type RouteLookup } from "./hashRoute";

const lookup: RouteLookup = {
  topic: (id) => id === "c-para-embarcados",
  project: (id) => id === "p01",
  term: (id) => id === "uart",
  question: (id) => id === "q-volatile",
};

describe("hashRoute", () => {
  it("views simples", () => {
    expect(parseHash("#roadmap", lookup)).toEqual({ view: "roadmap" });
    expect(parseHash("", lookup)).toEqual({ view: "inicio" });
    expect(parseHash("#", lookup)).toEqual({ view: "inicio" });
  });
  it("detalhes por prefixo", () => {
    expect(parseHash("#topico-c-para-embarcados", lookup)).toEqual({
      view: "roadmap",
      topicId: "c-para-embarcados",
    });
    expect(parseHash("#projeto-p01", lookup)).toEqual({ view: "projetos", projectId: "p01" });
    expect(parseHash("#termo-uart", lookup)).toEqual({ view: "glossario", termId: "uart" });
    expect(parseHash("#pergunta-q-volatile", lookup)).toEqual({
      view: "carreira",
      questionId: "q-volatile",
    });
  });
  it("inválidos caem no início sem lançar", () => {
    for (const h of [
      "#topico-nao-existe",
      "#/roadmap",
      "#roadmap?x=1",
      "#<script>",
      `#${"a".repeat(200)}`,
    ]) {
      expect(parseHash(h, lookup)).toEqual({ view: "inicio" });
    }
  });
  it("maiúsculas são normalizadas (auditoria #18)", () => {
    expect(parseHash("#ROADMAP", lookup)).toEqual({ view: "roadmap" });
    expect(parseHash(" #Sobre ", lookup)).toEqual({ view: "sobre" });
  });
  it("formatRoute é inverso de parseHash", () => {
    for (const h of [
      "#plano",
      "#topico-c-para-embarcados",
      "#projeto-p01",
      "#termo-uart",
      "#pergunta-q-volatile",
    ]) {
      expect(formatRoute(parseHash(h, lookup))).toBe(h);
    }
  });
});
