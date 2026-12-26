import { describe, expect, it } from "vitest";
import { AREAS } from "@/content";
import type { Phase, Topic, Track } from "@/domain/content";
import { type AppStateV2, createDefaultState, type TopicStatus } from "@/domain/state";
import { buildTrail, focusOn } from "./trail";

const NOW = "2026-12-26T00:00:00.000Z";
const appWith = (states: Record<string, TopicStatus> = {}): AppStateV2 => ({
  ...createDefaultState(NOW),
  topics: Object.fromEntries(
    Object.entries(states).map(([id, status]) => [
      id,
      { status, checked: [], notes: "", updatedAt: NOW },
    ]),
  ),
});
const noLesson = () => false;

const phase = (n: number) => ({ id: `fase-${n}`, order: n, code: `FASE ${n}`, title: `T${n}` });
const topic = (id: string, n: number, track: string, prerequisites: string[] = []) =>
  ({ id, phase: `fase-${n}`, track, title: id, prerequisites }) as unknown as Topic;
/** a → b → d e a → c → d; e depende de d e, sem precisar dizer, de a. */
const SMALL = {
  phases: [phase(0), phase(1), phase(2)] as unknown as Phase[],
  tracks: [
    { id: "x", label: "X", description: "", color: "#fff", icon: "" },
    { id: "y", label: "Y", description: "", color: "#ccc", icon: "" },
    { id: "vazia", label: "Vazia", description: "", color: "#ccc", icon: "" },
  ] as unknown as Track[],
  topics: [
    topic("a", 0, "x"),
    topic("b", 0, "y", ["a"]),
    topic("c", 0, "x", ["a", "nao-existe"]),
    topic("d", 1, "y", ["b", "c"]),
    topic("e", 2, "x", ["d", "a"]),
    topic("f", 2, "x", ["e", "d"]),
  ],
};

describe("buildTrail", () => {
  it("agrupa a etapa por fio, na ordem em que cada fio aparece nela", () => {
    const trail = buildTrail(SMALL, appWith(), noLesson);
    expect(trail.stages.map((s) => s.nodes)).toEqual([["a", "c", "b"], ["d"], ["e", "f"]]);
  });

  it("fio: tópicos na ordem do caminho e as etapas por onde passa; trilha sem tópico não vira fio", () => {
    const { threads } = buildTrail(SMALL, appWith({ a: "done" }), noLesson);
    expect(threads.map((t) => [t.id, t.nodes, t.stages, t.done])).toEqual([
      ["x", ["a", "c", "e", "f"], [0, 2], 1],
      ["y", ["b", "d"], [0, 1], 0],
    ]);
  });

  it("pronto só quando é 'a fazer' e tudo o que vem antes está concluído", () => {
    const ready = (states: Record<string, TopicStatus>) =>
      [...buildTrail(SMALL, appWith(states), noLesson).nodes.values()]
        .filter((n) => n.ready)
        .map((n) => n.id);
    expect(ready({})).toEqual(["a"]);
    expect(ready({ a: "doing" })).toEqual([]);
    expect(ready({ a: "done" })).toEqual(["c", "b"]);
    expect(ready({ a: "done", b: "done" })).toEqual(["c"]);
    expect(ready({ a: "done", b: "done", c: "done" })).toEqual(["d"]);
    // Os diretos feitos não bastam: "pronto" e "faltam N antes" saem da mesma conta.
    expect(ready({ b: "done", c: "done" })).toEqual(["a"]);
  });

  it("conta o que falta antes em cadeia e ignora pré-requisito que não existe na área", () => {
    const { nodes, before } = buildTrail(SMALL, appWith({ b: "done" }), noLesson);
    expect(nodes.get("a")?.pending).toBe(0);
    expect(nodes.get("d")?.pending, "c e, antes dele, a").toBe(2);
    expect(before.get("c")).toEqual(["a"]);
  });

  it("andamento da etapa e sinal de aula", () => {
    const trail = buildTrail(SMALL, appWith({ a: "done", b: "doing" }), (id) => id === "d");
    expect(trail.stages.map((s) => [s.done, s.progress])).toEqual([
      [1, 1 / 3],
      [0, 0],
      [0, 0],
    ]);
    expect([...trail.nodes.values()].filter((n) => n.lesson).map((n) => n.id)).toEqual(["d"]);
  });

  it("área sem conteúdo não quebra", () => {
    const trail = buildTrail({ phases: [], tracks: [], topics: [] }, appWith(), noLesson);
    expect(trail.stages).toEqual([]);
    expect(focusOn(trail, "a")).toBeNull();
  });

  it.each(AREAS.map((a) => [a.area.id, a] as const))(
    "%s: todo tópico aparece uma vez, no fio e na etapa dele",
    (_, area) => {
      const trail = buildTrail(area, appWith(), noLesson);
      const ids = area.topics.map((t) => t.id).sort();
      expect(trail.stages.flatMap((s) => s.nodes).sort()).toEqual(ids);
      expect(trail.threads.flatMap((t) => t.nodes).sort()).toEqual(ids);
      expect(trail.threads).toHaveLength(area.tracks.length);
      for (const t of area.topics) {
        const node = trail.nodes.get(t.id);
        expect(trail.stages[node?.stage ?? -1]?.id).toBe(t.phase);
      }
      expect(
        [...trail.nodes.values()].some((n) => n.ready),
        "há por onde começar",
      ).toBe(true);
    },
  );
});

describe("focusOn", () => {
  const trail = buildTrail(SMALL, appWith({ a: "done" }), noLesson);

  it("acende tudo o que vem antes, em cadeia, e só o que ele libera direto", () => {
    const focus = focusOn(trail, "d");
    expect([...(focus?.before ?? [])].sort()).toEqual(["a", "b", "c"]);
    expect([...(focus?.after ?? [])]).toEqual(["e", "f"]);
  });

  it("a ligação mais distante acende primeiro; a que sai do escolhido, por último", () => {
    const links = focusOn(trail, "d")?.links ?? [];
    const step = (from: string, to: string) =>
      links.find((l) => l.from === from && l.to === to)?.step;
    expect(step("a", "b")).toBe(0);
    expect(step("b", "d")).toBe(1);
    expect(step("d", "e")).toBe(2);
  });

  it("não repete uma ligação que outra já explica, menos as do próprio escolhido", () => {
    const names = (id: string) => (focusOn(trail, id)?.links ?? []).map((l) => l.from + l.to);
    // a → e está implícita em a → b → d → e.
    expect(names("f")).not.toContain("ae");
    expect(names("f")).toContain("df");
    expect(names("e")).toContain("ae");
  });

  it("tópico sem nada antes acende só o que libera", () => {
    const focus = focusOn(trail, "a");
    expect(focus?.before.size).toBe(0);
    expect([...(focus?.after ?? [])]).toEqual(["b", "c", "e"]);
  });

  it("um ciclo no conteúdo não trava", () => {
    const loop = { ...SMALL, topics: [topic("a", 0, "x", ["b"]), topic("b", 0, "x", ["a"])] };
    const focus = focusOn(buildTrail(loop, appWith(), noLesson), "a");
    expect([...(focus?.before ?? [])]).toEqual(["b"]);
  });

  it.each(AREAS.map((a) => [a.area.id, a] as const))(
    "%s: a cadeia chega a quem não depende de ninguém",
    (_, area) => {
      const real = buildTrail(area, appWith(), noLesson);
      for (const t of area.topics) {
        const focus = focusOn(real, t.id);
        if (!focus) throw new Error(t.id);
        const inside = new Set([...focus.before, t.id]);
        // Fechada: tudo de que alguém da cadeia depende também está nela.
        for (const id of inside)
          for (const p of real.before.get(id) ?? [])
            expect(inside.has(p), `${t.id}: ${p}`).toBe(true);
        expect(focus.before.has(t.id)).toBe(false);
        // Tirar as ligações repetidas não deixa ninguém solto.
        const linked = new Set(focus.links.map((l) => l.from));
        for (const id of focus.before) expect(linked.has(id), `${t.id}: ${id}`).toBe(true);
      }
    },
  );
});
