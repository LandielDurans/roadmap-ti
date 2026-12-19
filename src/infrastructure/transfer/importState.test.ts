import { describe, expect, it } from "vitest";
import { migrateV1 } from "@/infrastructure/migration/migrateV1";
import { inputText, legacyContent, NOW, normIssues, readFixture } from "@/test/fixtures/migration";
import { exportFileName, exportStateJson } from "./exportState";
import { importState } from "./importState";

const content = legacyContent();

describe("importState", () => {
  it("06: JSON inválido → erro json_invalido", () => {
    const r = importState(inputText("06-json-invalido"), content, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok)
      expect(normIssues(r.errors)).toEqual([
        { path: "$", code: "json_invalido", severity: "erro" },
      ]);
  });

  for (const name of ["05-v1-tipos-errados", "07-proto-pollution", "08-v1-export-pace-10"]) {
    it(`${name}: v1 importada = migrateV1`, () => {
      const exp = readFixture<{ importState: { source: string; summary?: unknown } }>(
        `${name}.expected.json`,
      );
      const r = importState(inputText(name), content, NOW);
      expect(r.ok).toBe(true);
      if (!r.ok) return;
      expect(r.source).toBe(exp.importState.source);
      const direct = migrateV1(JSON.parse(inputText(name)), content, NOW, {
        sourceKey: "arquivo-v1",
      });
      expect(r.state.topics).toEqual(direct.state?.topics);
      expect(r.state.migratedFrom?.sourceKey).toBe("arquivo-v1");
      if (exp.importState.summary) expect(r.summary).toEqual(exp.importState.summary);
    });
  }

  it("09: v2 bruto → estado igual à entrada", () => {
    const r = importState(inputText("09-ja-v2-bruto"), content, NOW);
    expect(r.ok && r.source).toBe("v2-bruto");
    if (r.ok) expect(r.state).toEqual(JSON.parse(inputText("09-ja-v2-bruto")));
  });

  it("10: envelope v2 → estado igual a input.state", () => {
    const r = importState(inputText("10-v2-envelope"), content, NOW);
    expect(r.ok && r.source).toBe("v2-envelope");
    if (r.ok) expect(r.state).toEqual(JSON.parse(inputText("10-v2-envelope")).state);
  });

  it('{"topics":1} → erro, sem exceção', () => {
    const r = importState('{"topics":1}', content, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[0]?.code).toBe("formato_desconhecido");
  });

  it('{"topics":{"t1":{}}} → aviso, não crash', () => {
    const r = importState('{"topics":{"t1":{}}}', content, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.warnings.length).toBe(2);
  });

  it("__proto__ é descartado com aviso", () => {
    const r = importState('{"__proto__":{"x":1},"topics":{}}', content, NOW);
    expect(r.ok).toBe(true);
    if (r.ok) expect(r.warnings.map((w) => w.code)).toContain("chave_proibida");
    expect(({} as Record<string, unknown>).x).toBeUndefined();
  });

  it("> 1 MB → muito_grande", () => {
    const r = importState(`{"topics":{},"pad":"${"a".repeat(1_048_600)}"}`, content, NOW);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.errors[0]?.code).toBe("muito_grande");
  });

  it("versão 3 → versao_nao_suportada", () => {
    const r = importState('{"version":3,"topics":{},"plan":{}}', content, NOW);
    expect(!r.ok && r.errors[0]?.code).toBe("versao_nao_suportada");
  });

  it("ids desconhecidos na v2 vão para orphaned; notas longas são truncadas", () => {
    const v2 = JSON.parse(inputText("09-ja-v2-bruto"));
    v2.topics["topico-inexistente"] = { status: "done", checked: [], notes: "", updatedAt: NOW };
    v2.topics["c-para-embarcados"].checked.push("c-para-embarcados--sumiu");
    v2.topics["c-para-embarcados"].notes = "b".repeat(20_010);
    v2.checklist["item-velho"] = true;
    const r = importState(JSON.stringify(v2), content, NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.orphaned.topics["topico-inexistente"]).toBeDefined();
    expect(r.state.orphaned.subtopics["c-para-embarcados"]).toEqual(["c-para-embarcados--sumiu"]);
    expect(r.state.orphaned.checklist["item-velho"]).toBe(true);
    expect(r.state.topics["c-para-embarcados"]?.notes).toHaveLength(20_000);
    const codes = r.warnings.map((w) => w.code);
    expect(codes).toContain("id_desconhecido");
    expect(codes).toContain("texto_longo_truncado");
  });

  it("campos v2 inválidos viram aviso com padrão", () => {
    const v2 = JSON.parse(inputText("09-ja-v2-bruto"));
    v2.plan.hoursPerWeek = 500;
    v2.topics["c-para-embarcados"].status = "feito";
    const r = importState(JSON.stringify(v2), content, NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.plan.hoursPerWeek).toBe(10);
    expect(r.state.topics["c-para-embarcados"]?.status).toBe("todo");
  });

  it("nome do arquivo de exportação", () => {
    expect(exportFileName(NOW)).toBe("roadmap-ti-2026-progresso-2026-12-18.json");
    expect(JSON.parse(exportStateJson(JSON.parse(inputText("09-ja-v2-bruto")), NOW, "x")).app).toBe(
      "roadmap-ti-2026",
    );
  });
});

describe("validateState: entregáveis desconhecidos (auditoria #6)", () => {
  it("vão para orphaned com aviso id_desconhecido, sem sumir", async () => {
    const { CONTENT } = await import("@/content");
    const { createDefaultState } = await import("@/domain/state");
    const { validateState } = await import("./validateState");
    const project = CONTENT.projects[0];
    if (!project) throw new Error("sem projetos");
    const knownId = project.deliverables[0]?.id ?? "";
    const raw = {
      ...createDefaultState(NOW),
      projects: {
        [project.id]: {
          status: "doing",
          deliverables: [knownId, "entregavel-renomeado"],
          notes: "",
          updatedAt: NOW,
        },
      },
    };
    const v = validateState(JSON.parse(JSON.stringify(raw)), CONTENT, NOW);
    expect(v.ok).toBe(true);
    if (!v.ok) return;
    expect(v.state.projects[project.id]?.deliverables).toEqual([knownId]);
    expect(v.state.orphaned.subtopics[`projeto:${project.id}:entregaveis`]).toEqual([
      "entregavel-renomeado",
    ]);
    expect(
      normIssues(v.warnings).some(
        (i) =>
          i.path === `projects.${project.id}.deliverables:entregavel-renomeado` &&
          i.code === "id_desconhecido",
      ),
    ).toBe(true);
  });
});
