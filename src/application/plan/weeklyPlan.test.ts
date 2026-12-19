import { describe, expect, it } from "vitest";
import type { ContentBundle, Topic } from "@/domain/content";
import { createDefaultState } from "@/domain/state";
import { buildWeeklyPlan, planToText } from "./weeklyPlan";

const mk = (
  id: string,
  hours: number,
  priority: Topic["priority"],
  prerequisites: string[] = [],
  phase = "fase-0",
  order = 1,
): Topic =>
  ({
    id,
    phase,
    track: "fund",
    priority,
    hours,
    order,
    title: `Tópico ${id}`,
    summary: "",
    why: "",
    subtopics: [{ id: `${id}--s`, text: "s" }],
    tools: [],
    resources: [],
    ai: { strategy: "", prompt: "" },
    challenge: "",
    mastery: [],
    selfCheck: [],
    prerequisites,
  }) as Topic;

const topics = [
  mk("a", 10, "essencial", [], "fase-0", 1),
  mk("b", 6, "essencial", ["a"], "fase-0", 2),
  mk("x", 4, "avancado", ["a"], "fase-0", 3),
  mk("c", 8, "essencial", ["b"], "fase-1", 4),
  mk("d", 4, "diferencial", ["z"], "fase-1", 5),
  mk("z", 3, "avancado", [], "fase-1", 6),
];
const content = {
  topics,
  phases: [
    { id: "fase-0", code: "F0", title: "Base", milestoneProjectIds: [] },
    { id: "fase-1", code: "F1", title: "Mais", milestoneProjectIds: ["p01"] },
  ],
  projects: [{ id: "p01", title: "Projeto 1" }],
} as unknown as ContentBundle;
const opts = {
  hoursPerWeek: 10,
  scope: "essencial" as const,
  startDate: null,
  trackFocus: null,
  reviewShare: 0.15,
};
const state = createDefaultState("2026-12-18T00:00:00.000Z");

describe("buildWeeklyPlan", () => {
  it("respeita escopo, pré-requisitos e capacidade", () => {
    const plan = buildWeeklyPlan(content, state, opts);
    const order = plan.weeks
      .flatMap((w) => w.study.map((s) => s.topicId))
      .filter((id, i, arr) => arr.indexOf(id) === i);
    expect(order).toEqual(["a", "b", "c"]);
    expect(plan.totalStudyHours).toBe(24);
    for (const w of plan.weeks) {
      expect(w.study.reduce((s, x) => s + x.hours, 0)).toBeLessThanOrEqual(8.5 + 1e-9);
      expect(w.study.length).toBeLessThanOrEqual(2);
    }
    expect(plan.weeks).toHaveLength(3);
  });

  it("escopo diferencial puxa pré-requisito avançado não concluído", () => {
    const plan = buildWeeklyPlan(content, state, { ...opts, scope: "essencial+diferencial" });
    const ids = new Set(plan.weeks.flatMap((w) => w.study.map((s) => s.topicId)));
    expect(ids.has("z")).toBe(true);
    expect(ids.has("x")).toBe(false);
  });

  it("pula concluídos e é determinístico", () => {
    const s = {
      ...state,
      topics: {
        a: { status: "done" as const, checked: [], notes: "", updatedAt: state.createdAt },
      },
    };
    const p1 = buildWeeklyPlan(content, s, opts);
    expect(p1.skippedDone).toBe(1);
    expect(p1.weeks[0]?.study[0]?.topicId).toBe("b");
    expect(JSON.stringify(buildWeeklyPlan(content, s, opts))).toBe(JSON.stringify(p1));
  });

  it("revisões +1/+3/+8, marcos e datas", () => {
    const plan = buildWeeklyPlan(content, state, {
      ...opts,
      hoursPerWeek: 2,
      startDate: "2027-01-04",
    });
    const finishA = plan.weeks.findIndex((w) => w.study.some((s) => s.topicId === "a")) + 5; // 10h a 1,7h/sem → semana 6 (índice 5)
    expect(plan.weeks[finishA + 1]?.review).toContain("a");
    expect(plan.weeks[finishA + 3]?.review).toContain("a");
    expect(plan.weeks[1]?.startDate).toBe("2027-01-11");
    const ms = plan.weeks.flatMap((w) => w.milestones);
    expect(ms.map((m) => m.phaseId)).toEqual(["fase-0", "fase-1"]);
    const text = planToText(plan, content);
    expect(text).toContain("Semana 1 (a partir de 2027-01-04)");
    expect(text).toContain("Projeto sugerido: Projeto 1");
  });
});

describe("plano com o conteúdo real", () => {
  it("5/10/20 h: menos horas → mais semanas; pré-requisitos sempre antes", async () => {
    const { CONTENT } = await import("@/content");
    const weeks = [5, 10, 20].map((h) =>
      buildWeeklyPlan(CONTENT, state, { ...opts, hoursPerWeek: h }),
    );
    expect(weeks[0]?.weeks.length).toBeGreaterThan(weeks[1]?.weeks.length ?? 0);
    expect(weeks[1]?.weeks.length).toBeGreaterThan(weeks[2]?.weeks.length ?? 0);
    const plan = weeks[1];
    if (!plan) throw new Error("sem plano");
    const firstWeek = new Map<string, number>();
    for (const w of plan.weeks)
      for (const s of w.study) if (!firstWeek.has(s.topicId)) firstWeek.set(s.topicId, w.index);
    const lastWeek = new Map<string, number>();
    for (const w of plan.weeks) for (const s of w.study) lastWeek.set(s.topicId, w.index);
    const byId = new Map(CONTENT.topics.map((t) => [t.id, t]));
    for (const [id, start] of firstWeek) {
      for (const pre of byId.get(id)?.prerequisites ?? []) {
        if (lastWeek.has(pre)) expect(lastWeek.get(pre)).toBeLessThanOrEqual(start);
      }
    }
    // 904 h essenciais + pré-requisitos não essenciais puxados pelo escopo.
    expect(plan.totalStudyHours).toBeGreaterThanOrEqual(904);
  });
});
