import { describe, expect, it } from "vitest";
import { createDefaultState } from "@/domain/state";
import { importState } from "@/infrastructure/transfer/importState";
import type { ImportIssue } from "@/infrastructure/transfer/issues";
import { parseJsonSafe, sanitizeJson } from "@/infrastructure/transfer/safeJson";
import {
  deepFreeze,
  inputText,
  legacyContent,
  legacyMapJson,
  NOW,
  normIssues,
  readFixture,
  SENSITIVE_MARKER,
} from "@/test/fixtures/migration";
import { LEGACY_CHECKLIST, LEGACY_SUBTOPICS, LEGACY_TOPICS } from "./legacyMap";
import { isV1State, migrateV1, truncateNotes } from "./migrateV1";

const content = legacyContent();

interface Expected {
  now: string;
  migrateV1: {
    status: string;
    report: { counts: unknown; pace: unknown };
    issues: { path: string; code: string; severity: string }[];
    state: null | (Record<string, unknown> & { plan: { hoursPerWeek: number } });
  };
  sensitiveMarker?: string;
}

const CASES = [
  "01-v1-vazio-reset",
  "02-v1-parcial-storage",
  "03-v1-completo-export",
  "04-v1-arrays-longos-e-curtos",
  "05-v1-tipos-errados",
  "07-proto-pollution",
  "08-v1-export-pace-10",
  "09-ja-v2-bruto",
  "10-v2-envelope",
  "11-v1-t17-done-sem-checks",
];

describe("legacyMap.ts × legacy-map.json", () => {
  it("não divergem (23 tópicos, 120 subtópicos, 7 ATS)", () => {
    expect(LEGACY_TOPICS.size).toBe(23);
    for (const t of legacyMapJson.topics) {
      expect(LEGACY_TOPICS.get(t.legacyId)).toEqual({
        topicId: t.topicId,
        count: t.legacySubtopicCount,
      });
    }
    const flat = [...LEGACY_SUBTOPICS.entries()].flatMap(([k, list]) =>
      list.map((s, i) => ({ legacyRef: `${k}#${i}`, ...s })),
    );
    expect(flat).toHaveLength(120);
    expect(flat).toEqual(
      expect.arrayContaining(
        legacyMapJson.subtopics.map((s) => ({
          legacyRef: s.legacyRef,
          topicId: s.topicId,
          subtopicId: s.subtopicId,
        })),
      ),
    );
    expect([...LEGACY_CHECKLIST]).toEqual(legacyMapJson.checklist.map((c) => c.id));
  });
});

describe("migrateV1 — fixtures do Agente 3", () => {
  for (const name of CASES) {
    it(name, () => {
      const exp = readFixture<Expected>(`${name}.expected.json`);
      const parsed = parseJsonSafe(inputText(name));
      if (!parsed.ok) throw new Error("fixture não parseou");
      const { state, report } = migrateV1(parsed.value, content, exp.now, {
        priorIssues: parsed.issues,
      });
      expect(report.status).toBe(exp.migrateV1.status);
      expect(report.counts).toEqual(exp.migrateV1.report.counts);
      expect(report.pace).toEqual(exp.migrateV1.report.pace);
      expect(normIssues(report.issues)).toEqual(
        [...exp.migrateV1.issues].sort((a, b) => (a.path + a.code < b.path + b.code ? -1 : 1)),
      );
      for (const i of report.issues) {
        expect(i.message.length).toBeGreaterThan(0);
        if (exp.sensitiveMarker) expect(i.message).not.toContain(exp.sensitiveMarker);
      }
      if (exp.migrateV1.state === null) {
        expect(state).toBeNull();
        return;
      }
      const e = exp.migrateV1.state;
      expect(state).not.toBeNull();
      if (!state) return;
      expect(state.topics).toEqual(e.topics);
      expect(state.checklist).toEqual(e.checklist);
      expect(state.orphaned).toEqual(e.orphaned);
      expect(state.migratedFrom).toEqual(e.migratedFrom);
      expect(state.plan).toEqual({
        ...createDefaultState(exp.now).plan,
        hoursPerWeek: e.plan.hoursPerWeek,
      });
      expect(state.projects).toEqual({});
      expect(state.questions).toEqual({});
      if (exp.sensitiveMarker) expect(JSON.stringify(report)).not.toContain(exp.sensitiveMarker);
    });
  }

  it("07: mesmo resultado com e sem sanitizeJson prévio; protótipo intacto", () => {
    const text = inputText("07-proto-pollution");
    const raw = JSON.parse(text) as unknown;
    const a = migrateV1(raw, content, NOW);
    const issues: ImportIssue[] = [];
    const b = migrateV1(sanitizeJson(raw, "", issues), content, NOW, { priorIssues: issues });
    expect(a.state).toEqual(b.state);
    expect(({} as Record<string, unknown>).polluted).toBeUndefined();
    for (const k of ["status", "x", "ats1"]) expect(Object.hasOwn(Object.prototype, k)).toBe(false);
  });
});

describe("pace-cases.json (D9)", () => {
  const table = readFixture<{
    cases: { pace: unknown; expectedHoursPerWeek: number; found: string; issue: unknown }[];
  }>("pace-cases.json");
  it("tem 22 casos", () => expect(table.cases).toHaveLength(22));
  for (const c of table.cases) {
    it(`pace ${JSON.stringify(c.pace)}`, () => {
      const raw: Record<string, unknown> = { topics: {}, ats: {} };
      if (c.pace !== "(ausente)") raw.pace = c.pace;
      const { report } = migrateV1(raw, content, NOW);
      expect(report.pace).toEqual({ found: c.found, hoursPerWeek: c.expectedHoursPerWeek });
      expect(normIssues(report.issues)).toEqual(c.issue ? [c.issue] : []);
    });
  }
  it("C3: Infinity → 20 + tipo_invalido", () => {
    const { report } = migrateV1({ pace: Number.POSITIVE_INFINITY, topics: {} }, content, NOW);
    expect(report.pace).toEqual({ found: "invalido", hoursPerWeek: 20 });
    expect(normIssues(report.issues)).toEqual([
      { path: "pace", code: "tipo_invalido", severity: "aviso" },
    ]);
  });
});

describe("root-cases.json", () => {
  const table = readFixture<{
    cases: {
      name: string;
      raw: unknown;
      migrateV1: { status: string; issues: unknown[]; topics: unknown };
      importState: { ok: boolean; errorCode?: string; source?: string };
    }[];
  }>("root-cases.json");
  it("tem 16 casos", () => expect(table.cases).toHaveLength(16));
  for (const c of table.cases) {
    it(c.name, () => {
      const { state, report } = migrateV1(c.raw, content, NOW);
      expect(report.status).toBe(c.migrateV1.status);
      expect(normIssues(report.issues)).toEqual(c.migrateV1.issues);
      expect(state ? state.topics : null).toEqual(c.migrateV1.topics);
      const imp = importState(JSON.stringify(c.raw), content, NOW);
      expect(imp.ok).toBe(c.importState.ok);
      if (imp.ok) expect(imp.source).toBe(c.importState.source);
      else expect(imp.errors[0]?.code).toBe(c.importState.errorCode);
    });
  }
});

describe("casos construídos em código", () => {
  it("C1: nota de 20.005 caracteres → 20.000 + aviso", () => {
    const raw = { topics: { t1: { status: "doing", subtopics: [], notes: "a".repeat(20_005) } } };
    const { state, report } = migrateV1(raw, content, NOW);
    expect(state?.topics["estruturas-de-dados-e-memoria"]?.notes).toHaveLength(20_000);
    expect(report.counts.notesTruncated).toBe(1);
    expect(report.issues.map((i) => i.code)).toContain("texto_longo_truncado");
  });

  it("C2: par substituto na posição 19.999 não é partido", () => {
    const text = `${"a".repeat(19_999)}😀resto`;
    const t = truncateNotes(text);
    expect(t.text).toHaveLength(19_999);
    expect(t.truncated).toBe(true);
  });

  it("C4: deriva de conteúdo → id em orphaned.subtopics[topicId]", () => {
    const drift = legacyContent(["testes-de-firmware--testes-unitarios-no-host"]);
    const raw = {
      topics: {
        t17: { status: "doing", subtopics: [false, true, false, false, false], notes: "" },
      },
    };
    const { state, report } = migrateV1(raw, drift, NOW);
    expect(state?.orphaned.subtopics["testes-de-firmware"]).toEqual([
      "testes-de-firmware--testes-unitarios-no-host",
    ]);
    expect(normIssues(report.issues)).toEqual([
      { path: "topics.t17.subtopics[1]", code: "id_desconhecido", severity: "aviso" },
    ]);
  });

  it("C5: entrada congelada não é mutada e dá o mesmo resultado", () => {
    const raw = deepFreeze(JSON.parse(inputText("03-v1-completo-export")));
    const exp = readFixture<Expected>("03-v1-completo-export.expected.json");
    const { state } = migrateV1(raw, content, NOW);
    expect(state?.topics).toEqual(exp.migrateV1.state?.topics);
  });

  it("C6: determinística e não migra a própria saída", () => {
    const raw = JSON.parse(inputText("03-v1-completo-export"));
    const a = migrateV1(raw, content, NOW);
    const b = migrateV1(raw, content, NOW);
    expect(JSON.stringify(a)).toBe(JSON.stringify(b));
    expect(migrateV1(a.state, content, NOW).report.status).toBe("rejeitado");
  });

  it("C7: exportar o estado migrado e importar devolve o mesmo estado", async () => {
    const { exportStateJson } = await import("@/infrastructure/transfer/exportState");
    const raw = JSON.parse(inputText("03-v1-completo-export"));
    const { state } = migrateV1(raw, content, NOW);
    if (!state) throw new Error("sem estado");
    const imp = importState(exportStateJson(state, NOW, "test"), content, NOW);
    expect(imp.ok && imp.source).toBe("v2-envelope");
    if (imp.ok) expect(imp.state).toEqual(state);
  });

  it("C8: profundidade 40 num órfão é cortada em 32", () => {
    let deep: unknown = 1;
    for (let i = 0; i < 40; i++) deep = { d: deep };
    const parsed = parseJsonSafe(JSON.stringify({ topics: { t24: deep } }));
    if (!parsed.ok) throw new Error("parse");
    expect(parsed.issues.map((i) => i.code)).toEqual(["tipo_invalido"]);
    const { state } = migrateV1(parsed.value, content, NOW, { priorIssues: parsed.issues });
    expect(JSON.stringify(state?.orphaned.topics).split("{").length - 1).toBeLessThanOrEqual(32);
  });

  it("isV1State reconhece v1 e rejeita v2", () => {
    expect(isV1State({ topics: {} })).toBe(true);
    expect(isV1State({ version: 2, topics: {} })).toBe(false);
    expect(isV1State({ app: "roadmap-ti-2026", topics: {} })).toBe(false);
    expect(isV1State([])).toBe(false);
  });

  it("relatório nunca contém o texto das notas", () => {
    const exp = readFixture<Expected>("03-v1-completo-export.expected.json");
    expect(exp.sensitiveMarker).toBe(SENSITIVE_MARKER);
    const raw = JSON.parse(inputText("03-v1-completo-export"));
    const { report } = migrateV1(raw, content, NOW);
    expect(JSON.stringify(report)).not.toContain(SENSITIVE_MARKER);
  });
});

describe("integração com o conteúdo real", () => {
  it("fixture 03 migra igual com CONTENT e com o conteúdo sintético (sem órfãos novos)", async () => {
    const { CONTENT } = await import("@/content");
    const raw = JSON.parse(inputText("03-v1-completo-export"));
    const real = migrateV1(raw, CONTENT, NOW);
    const synthetic = migrateV1(raw, content, NOW);
    expect(real.state).toEqual(synthetic.state);
    expect(real.report).toEqual(synthetic.report);
    const exp = readFixture<Expected>("03-v1-completo-export.expected.json");
    expect(real.report.counts).toEqual(exp.migrateV1.report.counts);
  });
});
