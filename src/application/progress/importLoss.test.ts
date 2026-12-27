import { describe, expect, it } from "vitest";
import { CONTENT } from "@/content";
import type { AreaId } from "@/domain/ids";
import { type AppStateV2, createDefaultState } from "@/domain/state";
import { importLoss, lossText, storedLoss } from "./importLoss";

const NOW = "2026-12-25T12:00:00.000Z";
const area = (id: AreaId) => {
  const found = CONTENT.areas.find((a) => a.area.id === id);
  if (!found) throw new Error(id);
  return found;
};
const at = <T>(list: readonly T[], i: number): T => {
  const item = list[i];
  if (item === undefined) throw new Error(`sem item ${i}`);
  return item;
};
const base = createDefaultState(NOW);
const ids = (id: AreaId) => ({
  topic: at(area(id).topics, 0),
  project: at(area(id).projects, 0),
  question: at(area(id).questions, 0),
  item: at(area(id).checklist, 0),
});

function filled(id: AreaId): AppStateV2 {
  const { topic, project, question, item } = ids(id);
  return {
    ...base,
    topics: {
      [topic.id]: {
        status: "done",
        checked: [at(topic.subtopics, 0).id],
        notes: "minha nota",
        updatedAt: NOW,
      },
    },
    projects: {
      [project.id]: { status: "doing", deliverables: [], notes: "", updatedAt: NOW },
    },
    questions: { [question.id]: "confiante" },
    checklist: { [item.id]: true },
  };
}

describe("o que a importação tira", () => {
  it("nada, quando o arquivo tem o mesmo progresso ou o atual está vazio", () => {
    expect(importLoss(CONTENT, filled("backend"), filled("backend"))).toEqual([]);
    expect(importLoss(CONTENT, base, filled("backend"))).toEqual([]);
  });

  it("arquivo só de Hardware: diz o que sai de cada um dos outros roadmaps", () => {
    const back = filled("backend");
    const cyber = filled("ciber");
    const now: AppStateV2 = {
      ...base,
      topics: { ...back.topics, ...cyber.topics },
      projects: { ...back.projects, ...cyber.projects },
      questions: { ...back.questions, ...cyber.questions },
      checklist: { ...back.checklist, ...cyber.checklist },
    };
    const losses = importLoss(CONTENT, now, filled("hardware"));
    expect(losses.map((l) => l.area)).toEqual(["backend", "ciber"]);
    for (const l of losses) {
      expect(l).toMatchObject({ topics: 1, notes: 1, projects: 1, questions: 1, checklist: 1 });
      expect(lossText(l)).toBe("1 tópico, 1 projeto, 1 anotação, 1 pergunta e 1 item do checklist");
    }
  });

  it("conta quem volta atrás no status, perde subtópico marcado ou perde a anotação", () => {
    const now = filled("ia");
    const { topic } = ids("ia");
    const entry = now.topics[topic.id];
    if (!entry) throw new Error("sem entrada");
    const change = (patch: Partial<typeof entry>) => ({
      ...now,
      topics: { [topic.id]: { ...entry, ...patch } },
    });
    expect(importLoss(CONTENT, now, change({ status: "doing" }))).toMatchObject([
      { area: "ia", topics: 1, notes: 0 },
    ]);
    expect(importLoss(CONTENT, now, change({ checked: [] }))).toMatchObject([
      { area: "ia", topics: 1, notes: 0 },
    ]);
    expect(importLoss(CONTENT, now, change({ notes: " " }))).toMatchObject([
      { area: "ia", topics: 0, notes: 1 },
    ]);
  });

  it("conta os exercícios que o arquivo não tem, mesmo com o tópico igual", () => {
    const { topic } = ids("ia");
    const now = {
      ...filled("ia"),
      lessons: { [topic.id]: { solved: ["um", "dois", "tres"], updatedAt: NOW } },
    };
    const kept = { ...now, lessons: { [topic.id]: { solved: ["dois", "novo"], updatedAt: NOW } } };
    expect(importLoss(CONTENT, now, now)).toEqual([]);
    const [loss] = importLoss(CONTENT, now, kept);
    expect(loss).toMatchObject({ area: "ia", topics: 0, exercises: 2 });
    expect(loss && lossText(loss)).toBe("2 exercícios");
    // Arquivo de antes das aulas: nada de `lessons` nele.
    expect(importLoss(CONTENT, now, filled("ia"))).toMatchObject([{ exercises: 3 }]);
  });

  it("guardado à parte com nome igual ao de método do JavaScript também conta", () => {
    const stored = (subtopics: Record<string, string[]>) => ({
      ...base,
      orphaned: { topics: {}, subtopics, checklist: {} },
    });
    const now = stored({ toString: ["a", "b"], "zz-topico": ["c"] });
    expect(storedLoss(now, base)).toBe(3);
    expect(storedLoss(now, stored({ toString: ["b"] }))).toBe(2);
    expect(storedLoss(now, now)).toBe(0);
  });
});
