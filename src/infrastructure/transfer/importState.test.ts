import { describe, expect, it } from "vitest";
import { CONTENT } from "@/content";
import {
  type AppStateV2,
  createDefaultState,
  type ProjectProgress,
  type TopicProgress,
} from "@/domain/state";
import { migrateV1 } from "@/infrastructure/migration/migrateV1";
import { inputText, legacyContent, NOW, normIssues, readFixture } from "@/test/fixtures/migration";
import { exportFileName, exportStateJson } from "./exportState";
import { importState } from "./importState";
import { MAX_IMPORT_BYTES } from "./safeJson";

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

  it("acima do limite → muito_grande", () => {
    const pad = "a".repeat(MAX_IMPORT_BYTES);
    const r = importState(`{"topics":{},"pad":"${pad}"}`, content, NOW);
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

describe("áreas (ADR 0010): progresso antigo intacto e planos por área", () => {
  const load = async () => {
    return CONTENT;
  };

  it("v2 anterior às áreas entra igual, sem aviso e sem campo novo", async () => {
    const site = await load();
    const raw = JSON.parse(inputText("09-ja-v2-bruto"));
    const r = importState(JSON.stringify(raw), site, NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state).toEqual(raw);
    expect(r.warnings).toEqual([]);
    expect("areaPlans" in r.state).toBe(false);
  });

  it("exportar e importar mantém progresso e planos de todas as áreas", async () => {
    const site = await load();
    const state = createDefaultState(NOW);
    for (const a of site.areas) {
      const t = a.topics[0];
      if (t)
        state.topics[t.id] = {
          status: "doing",
          checked: t.subtopics.slice(0, 1).map((s) => s.id),
          notes: a.area.id,
          updatedAt: NOW,
        };
    }
    state.areaPlans = {
      backend: { hoursPerWeek: 7, scope: "tudo", startDate: "2027-01-04", trackFocus: "be-ia" },
      ciber: { hoursPerWeek: 30, scope: "essencial", startDate: null, trackFocus: "cs-red" },
    };
    const r = importState(exportStateJson(state, NOW, "x"), site, NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state).toEqual(state);
    expect(r.warnings).toEqual([]);
  });

  it("plano de área com lixo vira aviso; trilha de outra área não vale como foco", async () => {
    const site = await load();
    const raw = {
      ...createDefaultState(NOW),
      areaPlans: {
        backend: { hoursPerWeek: 900, scope: "x", startDate: 3, trackFocus: "cs-red" },
        ciber: { hoursPerWeek: 12, scope: "tudo", startDate: null, trackFocus: "cs-inexistente" },
        hardware: { hoursPerWeek: 5 },
        cozinha: {},
        ia: "nada",
      },
    };
    const r = importState(JSON.stringify(raw), site, NOW);
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.state.areaPlans).toEqual({
      backend: { hoursPerWeek: 10, scope: "essencial", startDate: null, trackFocus: null },
      ciber: { hoursPerWeek: 12, scope: "tudo", startDate: null, trackFocus: null },
    });
    expect(r.warnings.map((w) => w.path).sort()).toEqual([
      "areaPlans.backend.hoursPerWeek",
      "areaPlans.backend.scope",
      "areaPlans.backend.startDate",
      "areaPlans.backend.trackFocus",
      "areaPlans.ciber.trackFocus",
      "areaPlans.cozinha",
      "areaPlans.hardware",
      "areaPlans.ia",
    ]);
  });
});

it("plano de área que ainda não está no site espera em `orphaned` e volta quando ela entra", () => {
  const plan = { hoursPerWeek: 6, scope: "tudo", startDate: "2026-01-05", trackFocus: null };
  const raw = { ...createDefaultState(NOW), areaPlans: { linux: plan, futura: plan } };
  const withoutLinux = { ...CONTENT, areas: CONTENT.areas.filter((a) => a.area.id !== "linux") };
  const before = importState(JSON.stringify(raw), withoutLinux, NOW);
  if (!before.ok) throw new Error("recusou");
  expect(before.state.areaPlans ?? {}).toEqual({});
  expect(before.state.orphaned.topics).toEqual({ "plano:linux": plan, "plano:futura": plan });
  const after = importState(JSON.stringify(before.state), CONTENT, NOW);
  if (!after.ok) throw new Error("recusou");
  expect(after.state.areaPlans).toEqual({ linux: plan });
  expect(after.state.orphaned.topics).toEqual({ "plano:futura": plan });
});

describe("ida e volta por uma versão sem as áreas novas (aba antiga ou rollback)", () => {
  const setup = async () => {
    const site = CONTENT;
    const { validateState } = await import("./validateState");
    const hardware = site.areas.find((a) => a.area.id === "hardware");
    if (!hardware) throw new Error("sem hardware");
    // Site 2.0.0: só conhece Hardware e ignora campos que não existiam.
    const old = (value: AppStateV2): AppStateV2 => {
      const { areaPlans: _ignored, ...known } = value;
      const v = validateState(
        JSON.parse(JSON.stringify(known)),
        { ...hardware, areas: [hardware] },
        NOW,
      );
      if (!v.ok) throw new Error("2.0.0 recusou");
      return v.state;
    };
    const current = (value: unknown): AppStateV2 => {
      const v = validateState(JSON.parse(JSON.stringify(value)), site, NOW);
      if (!v.ok) throw new Error("versão atual recusou");
      return v.state;
    };
    const full = createDefaultState(NOW);
    for (const a of site.areas) {
      for (const t of a.topics.slice(0, 3))
        full.topics[t.id] = {
          status: "done",
          checked: t.subtopics.map((x) => x.id).sort(),
          notes: `nota de ${t.id}`,
          updatedAt: NOW,
          startedAt: NOW,
          completedAt: NOW,
        };
      const p = a.projects[0];
      if (p)
        full.projects[p.id] = {
          status: "doing",
          deliverables: p.deliverables
            .slice(0, 2)
            .map((d) => d.id)
            .sort(),
          notes: "",
          updatedAt: NOW,
        };
      const q = a.questions[0];
      if (q) full.questions[q.id] = "confiante";
      const c = a.checklist[0];
      if (c) full.checklist[c.id] = true;
    }
    return { site, old, current, full };
  };

  it("tópico, nota, projeto, pergunta e checklist voltam ao lugar, sem sobra em orphaned", async () => {
    const { old, current, full } = await setup();
    const seenByOld = old(full);
    // Controle: a versão antiga de fato tira do lugar o que é das áreas novas.
    expect(Object.keys(seenByOld.orphaned.topics).length).toBeGreaterThan(0);
    expect(Object.keys(seenByOld.topics).length).toBeLessThan(Object.keys(full.topics).length);
    expect(current(seenByOld)).toEqual(full);
    expect(current(old(current(old(full))))).toEqual(full);
  });

  it("subtópico e entregável de revisão futura também voltam", async () => {
    const { current, full } = await setup();
    const [topicId, topic] = Object.entries(full.topics)[0] ?? [];
    const [projectId, project] = Object.entries(full.projects)[0] ?? [];
    if (!topicId || !topic || !projectId || !project) throw new Error("sem dados");
    const stored = structuredClone(full);
    const sub = topic.checked[0] as string;
    const deliverable = project.deliverables[0] as string;
    (stored.topics[topicId] as TopicProgress).checked = topic.checked.slice(1);
    (stored.projects[projectId] as ProjectProgress).deliverables = project.deliverables.slice(1);
    stored.orphaned.subtopics = {
      [topicId]: [sub, "nao-existe--ainda"],
      [`projeto:${projectId}:entregaveis`]: [deliverable],
    };
    const back = current(stored);
    expect(back.topics).toEqual(full.topics);
    expect(back.projects).toEqual(full.projects);
    expect(back.orphaned.subtopics).toEqual({ [topicId]: ["nao-existe--ainda"] });
  });

  it("não passa por cima do que já existe e deixa valor inválido guardado", async () => {
    const { site, current, full } = await setup();
    const [topicId, topic] = Object.entries(full.topics)[0] ?? [];
    const other = site.topics.at(-1)?.id;
    const question = site.questions.at(-1)?.id;
    if (!topicId || !topic || !other || !question) throw new Error("sem dados");
    const stored = structuredClone(full);
    stored.orphaned.topics = {
      [topicId]: { ...topic, notes: "outra nota" },
      [other]: "lixo",
      [`pergunta:${question}`]: "talvez",
    };
    const back = current(stored);
    expect(back.topics).toEqual(full.topics);
    expect(back.questions).toEqual(full.questions);
    expect(back.orphaned.topics).toEqual(stored.orphaned.topics);
  });

  it("plano de área que esta versão não conhece fica guardado e volta quando ela existir", async () => {
    const { current, full } = await setup();
    const plan = { hoursPerWeek: 25, scope: "tudo", startDate: null, trackFocus: null } as const;
    const unknown = current({ ...full, areaPlans: { "area-que-nao-existe": plan } });
    expect(unknown.areaPlans).toBeUndefined();
    expect(unknown.orphaned.topics["plano:area-que-nao-existe"]).toEqual(plan);
    const stored = structuredClone(full);
    stored.orphaned.topics["plano:ciber"] = plan;
    const back = current(stored);
    expect(back.areaPlans).toEqual({ ciber: plan });
    expect(back.orphaned.topics).toEqual({});
  });
});
