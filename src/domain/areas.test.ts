// @vitest-environment node
import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { AREA_CONTENTS, CONTENT } from "@/content";
import { AREA_CATALOG, byFamily } from "./areas";
import { AREA_IDS, AREA_PREFIX, SLUG_RE } from "./ids";

const unique = (list: readonly string[]) => expect(new Set(list).size).toBe(list.length);

describe("catálogo de áreas", () => {
  it("20 áreas, com id, prefixo e cor sem repetição; as seis primeiras não mudam de lugar", () => {
    expect(AREA_IDS).toHaveLength(20);
    expect(AREA_IDS.slice(0, 6)).toEqual([
      "hardware",
      "backend",
      "frontend",
      "ia",
      "ciber",
      "linux",
    ]);
    unique(AREA_IDS);
    unique(Object.values(AREA_PREFIX));
    unique(AREA_CATALOG.map((a) => a.accent));
    for (const { id, prefix, accent } of AREA_CATALOG) {
      expect(SLUG_RE.test(id), id).toBe(true);
      expect(prefix, id).toMatch(id === "hardware" ? /^$/ : /^[a-z]{2}-$/);
      expect(accent, id).toMatch(/^#[0-9a-f]{6}$/);
    }
  });

  it("cinco famílias; cada área está em uma só, e a que ficar sem área não aparece", () => {
    const all = byFamily(AREA_IDS.map((id) => ({ area: { id } })));
    expect(all.map((f) => [f.id, f.areas.length])).toEqual([
      ["software", 4],
      ["ia", 3],
      ["dados", 4],
      ["maquinas", 6],
      ["produto", 3],
    ]);
    unique(all.flatMap((f) => f.areas.map((a) => a.area.id)));
    expect(byFamily([{ area: { id: "ux" } }]).map((f) => f.id)).toEqual(["produto"]);
  });

  it("nenhum id de uma área começa com o prefixo de outra que ainda vai entrar", () => {
    const reserved = AREA_IDS.filter((id) => !AREA_CONTENTS[id]).map((id) => AREA_PREFIX[id]);
    const ids = [
      ...CONTENT.topics,
      ...CONTENT.topics.flatMap((t) => t.subtopics),
      ...CONTENT.projects,
      ...CONTENT.questions,
      ...CONTENT.glossary,
      ...CONTENT.roles,
      ...CONTENT.checklist,
      ...CONTENT.phases,
      ...CONTENT.tracks,
    ].map((x) => x.id);
    expect(ids.length).toBeGreaterThan(5000);
    expect(ids.filter((id) => reserved.some((p) => id.startsWith(p)))).toEqual([]);
  });

  it("as pastas são as do catálogo, e aula publicada tem o teste da área", () => {
    const dirs = (p: string) =>
      fs.readdirSync(p, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? [e.name] : []));
    expect(dirs("src/content/areas").sort()).toEqual([...AREA_IDS].sort());
    expect(dirs("src/content/lessons").sort()).toEqual([...AREA_IDS].sort());
    const withLessons = AREA_IDS.filter((id) => dirs(`src/content/lessons/${id}`).length > 0);
    expect(withLessons.length).toBeGreaterThan(0);
    for (const id of withLessons)
      expect(fs.existsSync(`src/content/lessons/${id}.test.ts`), `falta ${id}.test.ts`).toBe(true);
  });
});
