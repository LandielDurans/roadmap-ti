import { describe, expect, it } from "vitest";
import type { ContentBundle, Project, Topic } from "@/domain/content";
import { type AppStateV2, createDefaultState, planOf } from "@/domain/state";
import { appReducer, initialStoreState, storeReducer } from "./reducer";
import {
  essentialProgress,
  estimatedWeeks,
  lastActiveTopic,
  overallProgress,
  percent,
  projectsProgress,
  recentAreas,
} from "./selectors";
import { createStore } from "./store";

const T0 = "2026-12-18T10:00:00.000Z";
const T1 = "2026-12-18T11:00:00.000Z";

const topic = (id: string, hours: number, priority: Topic["priority"], n = 2): Topic => ({
  id,
  phase: "fase-0",
  track: "fund",
  priority,
  hours,
  order: 1,
  title: id,
  summary: "",
  why: "",
  subtopics: Array.from({ length: n }, (_, i) => ({ id: `${id}--s${i}`, text: `s${i}` })),
  tools: [],
  resources: [],
  ai: { strategy: "", prompt: "" },
  challenge: "",
  mastery: [],
  selfCheck: [],
  prerequisites: [],
});
const A = topic("a", 10, "essencial");
const B = topic("b", 30, "avancado", 4);
const P: Project = {
  id: "p01",
  level: "iniciante",
  title: "P",
  summary: "",
  phaseIds: ["fase-0"],
  topicIds: ["a"],
  hours: 10,
  order: 1,
  components: [],
  withoutHardware: "",
  architecture: [],
  deliverables: [
    { id: "d1", text: "d1" },
    { id: "d2", text: "d2" },
  ],
  proves: "",
  stretchGoals: [],
};
const content = { topics: [A, B], projects: [P] } as unknown as ContentBundle;
const ids = (t: Topic) => t.subtopics.map((s) => s.id);

describe("reducer", () => {
  it("marcar subtópico em 'todo' passa para 'doing' com startedAt", () => {
    const s = appReducer(createDefaultState(T0), {
      type: "TOGGLE_SUBTOPIC",
      topicId: "a",
      subtopicId: "a--s0",
      subtopicIds: ids(A),
      now: T1,
    });
    expect(s.topics.a).toMatchObject({
      status: "doing",
      checked: ["a--s0"],
      startedAt: T1,
      updatedAt: T1,
    });
  });

  it("marcar todos conclui; desmarcar um volta para 'doing'", () => {
    let s = createDefaultState(T0);
    for (const id of ids(A))
      s = appReducer(s, {
        type: "TOGGLE_SUBTOPIC",
        topicId: "a",
        subtopicId: id,
        subtopicIds: ids(A),
        now: T1,
      });
    expect(s.topics.a?.status).toBe("done");
    expect(s.topics.a?.completedAt).toBe(T1);
    s = appReducer(s, {
      type: "TOGGLE_SUBTOPIC",
      topicId: "a",
      subtopicId: "a--s1",
      subtopicIds: ids(A),
      now: T1,
    });
    expect(s.topics.a?.status).toBe("doing");
    expect(s.topics.a?.completedAt).toBeUndefined();
    expect(s.topics.a?.checked).toEqual(["a--s0"]);
  });

  it("status manual não mexe nos checks; não muta o estado anterior", () => {
    const s0 = createDefaultState(T0);
    const s1 = appReducer(s0, { type: "SET_TOPIC_STATUS", topicId: "b", status: "done", now: T1 });
    expect(s1.topics.b).toMatchObject({
      status: "done",
      checked: [],
      startedAt: T1,
      completedAt: T1,
    });
    expect(s0.topics).toEqual({});
  });

  it("notas, checklist, perguntas, ritmo e plano", () => {
    let s = createDefaultState(T0);
    s = appReducer(s, {
      type: "SET_TOPIC_NOTES",
      topicId: "a",
      notes: "x".repeat(25_000),
      now: T1,
    });
    expect(s.topics.a?.notes).toHaveLength(20_000);
    expect(s.topics.a?.status).toBe("todo");
    s = appReducer(s, { type: "TOGGLE_CHECKLIST", itemId: "ats1", now: T1 });
    expect(s.checklist).toEqual({ ats1: true });
    s = appReducer(s, { type: "TOGGLE_CHECKLIST", itemId: "ats1", now: T1 });
    expect(s.checklist).toEqual({});
    s = appReducer(s, {
      type: "SET_QUESTION_CONFIDENCE",
      questionId: "q1",
      level: "confiante",
      now: T1,
    });
    expect(s.questions).toEqual({ q1: "confiante" });
    s = appReducer(s, {
      type: "SET_QUESTION_CONFIDENCE",
      questionId: "q1",
      level: "nao-vista",
      now: T1,
    });
    expect(s.questions).toEqual({});
    expect(appReducer(s, { type: "SET_PACE", area: "hardware", hoursPerWeek: 61, now: T1 })).toBe(
      s,
    );
    s = appReducer(s, { type: "SET_PACE", area: "hardware", hoursPerWeek: 20, now: T1 });
    expect(s.plan.hoursPerWeek).toBe(20);
    s = appReducer(s, {
      type: "SET_PLAN_OPTIONS",
      area: "hardware",
      options: { scope: "tudo", trackFocus: "emb" },
      now: T1,
    });
    expect(s.plan).toMatchObject({ scope: "tudo", trackFocus: "emb", hoursPerWeek: 20 });
    s = appReducer(s, {
      type: "TOGGLE_PROJECT_DELIVERABLE",
      projectId: "p01",
      deliverableId: "d2",
      now: T1,
    });
    expect(s.projects.p01).toMatchObject({ status: "doing", deliverables: ["d2"] });
    expect(appReducer(s, { type: "RESET", now: T1 })).toEqual(createDefaultState(T1));
  });

  it("plano por área: cada uma guarda o seu e Hardware não muda (ADR 0010)", () => {
    const s0 = createDefaultState(T0);
    expect(planOf(s0, "ciber")).toEqual(s0.plan);
    expect("areaPlans" in s0).toBe(false);
    const s1 = appReducer(s0, { type: "SET_PACE", area: "ciber", hoursPerWeek: 25, now: T1 });
    const s2 = appReducer(s1, {
      type: "SET_PLAN_OPTIONS",
      area: "backend",
      options: { scope: "tudo", trackFocus: "be-ia" },
      now: T1,
    });
    expect(s2.plan).toEqual(s0.plan);
    expect(planOf(s2, "ciber").hoursPerWeek).toBe(25);
    expect(planOf(s2, "backend")).toMatchObject({ scope: "tudo", trackFocus: "be-ia" });
    expect(planOf(s2, "ia")).toEqual(s0.plan);
    expect(appReducer(s2, { type: "SET_PACE", area: "ia", hoursPerWeek: 1, now: T1 })).toBe(s2);
  });

  it("storeReducer hidrata e store notifica só quando muda", () => {
    const store = createStore(storeReducer, initialStoreState(T0));
    let calls = 0;
    store.subscribe(() => calls++);
    store.dispatch({ type: "HYDRATE", state: createDefaultState(T1), persistence: "memoria" });
    expect(store.getState()).toMatchObject({ hydrated: true, persistence: "memoria" });
    store.dispatch({ type: "SET_PACE", area: "hardware", hoursPerWeek: 999, now: T1 });
    expect(calls).toBe(1);
  });
});

describe("reducer: aulas", () => {
  const solve = (s: AppStateV2, exerciseId: string, now = T1) =>
    appReducer(s, { type: "SOLVE_EXERCISE", topicId: "a", exerciseId, now });
  const chapter = (s: AppStateV2, list: string[], checked: boolean) =>
    appReducer(s, {
      type: "SET_SUBTOPICS",
      topicId: "b",
      ids: list,
      checked,
      subtopicIds: ids(B),
      now: T1,
    });

  it("o primeiro exercício põe o tópico em andamento e guarda o que foi resolvido", () => {
    const s = solve(createDefaultState(T0), "soma");
    expect(s.lessons).toEqual({ a: { solved: ["soma"], updatedAt: T1 } });
    expect(s.topics.a).toMatchObject({ status: "doing", startedAt: T1, checked: [] });
    expect(solve(s, "laco").lessons?.a?.solved).toEqual(["laco", "soma"]);
  });

  it("resolver de novo não muda nada, nem a data; tópico concluído continua concluído", () => {
    const s = solve(createDefaultState(T0), "soma", T0);
    expect(solve(s, "soma", T1)).toBe(s);
    const done = appReducer(s, { type: "SET_TOPIC_STATUS", topicId: "a", status: "done", now: T0 });
    expect(solve(done, "laco").topics.a).toMatchObject({ status: "done", completedAt: T0 });
  });

  it("voltar o tópico para 'a fazer' não apaga exercícios; o próximo põe em andamento de novo", () => {
    let s = solve(createDefaultState(T0), "soma");
    s = appReducer(s, { type: "SET_TOPIC_STATUS", topicId: "a", status: "todo", now: T1 });
    expect(s.lessons?.a?.solved).toEqual(["soma"]);
    expect(solve(s, "laco").topics.a?.status).toBe("doing");
  });

  it("capítulo concluído marca os subtópicos dele; o último capítulo conclui o tópico", () => {
    const first = chapter(createDefaultState(T0), ["b--s0", "b--s1"], true);
    expect(first.topics.b).toMatchObject({ status: "doing", checked: ["b--s0", "b--s1"] });
    expect(chapter(first, ["b--s0", "b--s1"], true)).toBe(first);
    const all = chapter(first, ["b--s2", "b--s3"], true);
    expect(all.topics.b).toMatchObject({ status: "done", completedAt: T1 });
  });

  it("reabrir um capítulo desmarca só os subtópicos dele e reabre o tópico", () => {
    const all = chapter(createDefaultState(T0), ids(B), true);
    const s = chapter(all, ["b--s2"], false);
    expect(s.topics.b).toMatchObject({ status: "doing", checked: ["b--s0", "b--s1", "b--s3"] });
    expect(s.topics.b?.completedAt).toBeUndefined();
    expect(chapter(s, ["b--s2"], false)).toBe(s);
  });
});

describe("seletores", () => {
  it("progresso ponderado por horas", () => {
    let s = createDefaultState(T0);
    s = appReducer(s, { type: "SET_TOPIC_STATUS", topicId: "a", status: "done", now: T1 });
    s = appReducer(s, {
      type: "TOGGLE_SUBTOPIC",
      topicId: "b",
      subtopicId: "b--s0",
      subtopicIds: ids(B),
      now: T1,
    });
    const o = overallProgress(content, s);
    // (10·1 + 30·0,25) / 40 = 0,4375
    expect(o.completion).toBeCloseTo(0.4375);
    expect(o.remainingHours).toBeCloseTo(22.5);
    expect(o).toMatchObject({ done: 1, doing: 1, todo: 0, totalHours: 40 });
    expect(essentialProgress(content, s).completion).toBe(1);
    expect(percent(o.completion)).toBe(44);
    expect(estimatedWeeks(22.5, 10)).toBe(3);
    expect(estimatedWeeks(20, 10)).toBe(2);
    expect(lastActiveTopic(content, s)?.id).toBe("b");
  });

  it("porcentagem: 100 só para quem terminou, 0 só para quem não começou", () => {
    expect([0, 0.0001, 0.004, 0.5, 0.996, 0.9999, 1].map(percent)).toEqual([
      0, 1, 1, 50, 99, 99, 100,
    ]);
    expect([-1, 2, 0.1 + 0.2 + 0.7, 0.9999999999999].map(percent)).toEqual([0, 100, 100, 100]);
  });

  it("áreas recentes: a última em que a pessoa mexeu vem primeiro, e a intocada fica fora", () => {
    const area = (id: string) => ({ id, topics: [topic(`${id}1`, 1, "essencial")] });
    const areas = [area("a"), area("b"), area("c"), area("d")];
    let s = createDefaultState(T0);
    for (const [id, now] of [
      ["a1", T0],
      ["c1", T1],
      ["d1", T0],
    ] as const)
      s = appReducer(s, { type: "SET_TOPIC_STATUS", topicId: id, status: "doing", now });
    expect(recentAreas(areas, s, 5).map((a) => a.id)).toEqual(["c", "a", "d"]);
    expect(recentAreas(areas, s, 1).map((a) => a.id)).toEqual(["c"]);
  });

  it("progresso de projetos por entregas", () => {
    let s = createDefaultState(T0);
    s = appReducer(s, {
      type: "TOGGLE_PROJECT_DELIVERABLE",
      projectId: "p01",
      deliverableId: "d1",
      now: T1,
    });
    expect(projectsProgress(content, s)).toEqual({ completion: 0.5, done: 0, total: 1 });
  });
});
