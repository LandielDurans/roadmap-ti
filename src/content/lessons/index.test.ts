// @vitest-environment node
import { execFileSync } from "node:child_process";
import { expect, it } from "vitest";
import { AREAS } from "@/content";
import { loadLesson } from "./index";
import { LESSON_TOPICS } from "./loaders";

it("índices das aulas em dia (senão, rode `npm run lessons:index`)", () => {
  expect(() =>
    execFileSync(process.execPath, ["scripts/lessons-index.mjs", "--check"]),
  ).not.toThrow();
});

// Pasta com o nome errado não dá erro na tela: o tópico só diria "aula sendo escrita".
it("toda aula está na pasta da fase do seu tópico e é encontrada pela página", async () => {
  const phaseOf = new Map(AREAS.flatMap((a) => a.topics.map((t) => [t.id, t.phase] as const)));
  for (const topicId of LESSON_TOPICS) {
    const phaseId = phaseOf.get(topicId);
    expect(phaseId, `${topicId} não é um tópico`).toBeDefined();
    const lesson = await loadLesson(topicId, phaseId as string);
    expect(lesson?.topicId, `${topicId} deveria estar na pasta ${phaseId}`).toBe(topicId);
  }
});

it("nenhum roadmap entra no ar sem aula", () => {
  const withLesson = new Set<string>(LESSON_TOPICS);
  const none = AREAS.filter((a) => !a.topics.some((t) => withLesson.has(t.id)));
  expect(none.map((a) => a.area.id)).toEqual([]);
});
