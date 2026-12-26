import { describe, expect, it } from "vitest";
import { filterTopics } from "@/application/filters/filters";
import { CONTENT } from "@/content";
import type { ContentBundle } from "@/domain/content";
import { createDefaultState } from "@/domain/state";
import { normalize } from "./normalize";
import { buildSearchIndex, search as find, searchTexts } from "./searchIndex";

const t = (id: string, title: string, extra: Partial<Record<string, unknown>> = {}) => ({
  id,
  title,
  phase: "fase-1",
  track: "core",
  priority: "essencial",
  hours: 1,
  order: 1,
  summary: "resumo",
  why: "",
  subtopics: [{ id: `${id}--x`, text: "registradores e máscaras" }],
  tools: ["GCC"],
  resources: [],
  ai: { strategy: "", prompt: "" },
  challenge: "",
  mastery: [],
  selfCheck: [],
  prerequisites: [],
  ...extra,
});
const content = {
  topics: [
    t("ponteiros", "Ponteiros em C"),
    t("eletronica", "Eletrônica analógica", { track: "hw", phase: "fase-2" }),
  ],
  glossary: [
    {
      id: "uart",
      term: "UART",
      expansion: "Universal Asynchronous Receiver-Transmitter",
      definition: "Serial assíncrona.",
      topicIds: [],
    },
  ],
  projects: [],
  questions: [],
} as unknown as ContentBundle;

/** Índice com o texto já disponível. */
const withTexts = (c: ContentBundle) => ({ index: buildSearchIndex(c), texts: searchTexts(c) });
const search = ({ index, texts }: ReturnType<typeof withTexts>, query: string) =>
  find(index, query, (e) => texts[e.at]);

describe("busca", () => {
  it("normalize remove acentos e caixa", () => {
    expect(normalize("  Eletrônica   ANALÓGICA ")).toBe("eletronica analogica");
  });

  it("pontua título exato acima de prefixo e corpo", () => {
    const idx = withTexts(content);
    expect(search(idx, "uart")[0]).toMatchObject({ kind: "termo", href: "#termo-uart" });
    expect(search(idx, "eletronica")[0]?.id).toBe("eletronica");
    expect(search(idx, "mascaras").map((r) => r.id)).toEqual(["ponteiros", "eletronica"]);
    expect(search(idx, "a")).toEqual([]);
    expect(search(idx, "zzzz")).toEqual([]);
  });

  it("filtros combinam fase, trilha, status e texto", () => {
    const s = createDefaultState("2026-12-18T00:00:00.000Z");
    expect(filterTopics(content.topics, s, { track: "hw" }).map((x) => x.id)).toEqual([
      "eletronica",
    ]);
    expect(filterTopics(content.topics, s, { status: "done" })).toEqual([]);
    expect(filterTopics(content.topics, s, { query: "ponteiro c" }).map((x) => x.id)).toEqual([
      "ponteiros",
    ]);
    expect(
      filterTopics(content.topics, s, { phase: "fase-2", query: "GCC" }).map((x) => x.id),
    ).toEqual(["eletronica"]);
  });
});

describe("busca no conteúdo real", () => {
  it("<stdint.h> e termos sem acento são encontrados", () => {
    const idx = withTexts(CONTENT);
    expect(search(idx, "stdint.h").map((r) => r.id)).toContain("c-para-embarcados");
    expect(search(idx, "eletronica").length).toBeGreaterThan(0);
    expect(search(idx, "i2c")[0]?.kind).toBe("termo");
  });
});
