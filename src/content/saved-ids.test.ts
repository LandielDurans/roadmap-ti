import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { CONTENT } from "@/content";
import { lessonExercises } from "@/domain/lesson";
import { LESSON_LOADERS } from "./lessons/loaders";

// Tudo o que o progresso salvo guarda pelo id (domain/state.ts). Renomear ou tirar um id publicado
// some com o progresso de quem já estudou. A lista só cresce: `npm run ids:freeze` acrescenta os novos.
const FILE = path.join(import.meta.dirname, "saved-ids.json");
type Saved = Record<string, string[]>;

const phases = await Promise.all(Object.values(LESSON_LOADERS).map((load) => load()));

const current: Saved = {
  topics: CONTENT.topics.map((t) => t.id),
  subtopics: CONTENT.topics.flatMap((t) => t.subtopics.map((s) => s.id)),
  projects: CONTENT.projects.map((p) => p.id),
  // Salvos dentro do projeto: o mesmo id pode existir em dois projetos.
  deliverables: CONTENT.projects.flatMap((p) => p.deliverables.map((d) => `${p.id}/${d.id}`)),
  checklist: CONTENT.checklist.map((c) => c.id),
  questions: CONTENT.questions.map((q) => q.id),
  tracks: CONTENT.tracks.map((t) => t.id),
  // Salvos dentro do tópico: o mesmo id pode existir em duas aulas.
  exercises: phases.flatMap((p) =>
    p.LESSONS.flatMap((l) => lessonExercises(l).map((e) => `${l.topicId}/${e.id}`)),
  ),
};
const read = (): Saved =>
  fs.existsSync(FILE) ? (JSON.parse(fs.readFileSync(FILE, "utf8")) as Saved) : {};
/** O que está em `a` e não está em `b`, por tipo. */
const missing = (a: Saved, b: Saved) =>
  Object.entries(a).flatMap(([kind, ids]) => {
    const have = new Set(b[kind]);
    return ids.filter((id) => !have.has(id)).map((id) => `${kind}: ${id}`);
  });

if (process.env.FREEZE_IDS === "1") {
  const old = read();
  const union = Object.fromEntries(
    Object.entries(current).map(([kind, ids]) => [
      kind,
      [...new Set([...(old[kind] ?? []), ...ids])].sort(),
    ]),
  );
  fs.writeFileSync(FILE, `${JSON.stringify(union, null, 2)}\n`);
}

describe("ids guardados no progresso", () => {
  it("nenhum id já gravado sumiu ou mudou de nome", () => {
    expect(missing(read(), current)).toEqual([]);
  });

  it("todo id atual está na lista (senão, rode `npm run ids:freeze`)", () => {
    expect(missing(current, read())).toEqual([]);
  });

  it("nenhum tipo tem id repetido (a lista perderia um sumiço)", () => {
    for (const [kind, ids] of Object.entries(current))
      expect(new Set(ids).size, kind).toBe(ids.length);
  });

  it("controle negativo: um id renomeado aparece dos dois lados", () => {
    const [first = "", ...rest] = current.topics ?? [];
    const renamed = { ...current, topics: [`${first}-novo`, ...rest] };
    expect(missing(current, renamed)).toEqual([`topics: ${first}`]);
    expect(missing(renamed, current)).toEqual([`topics: ${first}-novo`]);
  });
});
