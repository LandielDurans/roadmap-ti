import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { AREA_CONTENTS } from "@/content";
import type { AreaContent } from "@/domain/content";
import { AREA_IDS, type AreaId } from "@/domain/ids";
import { lessonExercises } from "@/domain/lesson";
import { LESSON_LOADERS } from "./lessons/loaders";

// Tudo o que o progresso salvo guarda pelo id (domain/state.ts). Renomear ou tirar um id publicado
// some com o progresso de quem já estudou. A lista só cresce: `npm run ids:freeze` acrescenta os novos.
// Um arquivo por área, na pasta dela: duas branches de área nunca editam a mesma lista.
const fileOf = (area: AreaId) => path.join(import.meta.dirname, "areas", area, "saved-ids.json");
type Saved = Record<string, string[]>;

const lessons = (await Promise.all(Object.values(LESSON_LOADERS).map((load) => load()))).flatMap(
  (p) => p.LESSONS,
);

const savedBy = (content: AreaContent): Saved => ({
  topics: content.topics.map((t) => t.id),
  subtopics: content.topics.flatMap((t) => t.subtopics.map((s) => s.id)),
  projects: content.projects.map((p) => p.id),
  // Salvos dentro do projeto: o mesmo id pode existir em dois projetos.
  deliverables: content.projects.flatMap((p) => p.deliverables.map((d) => `${p.id}/${d.id}`)),
  checklist: content.checklist.map((c) => c.id),
  questions: content.questions.map((q) => q.id),
  tracks: content.tracks.map((t) => t.id),
  // Salvos dentro do tópico: o mesmo id pode existir em duas aulas.
  exercises: lessons
    .filter((l) => content.topics.some((t) => t.id === l.topicId))
    .flatMap((l) => lessonExercises(l).map((e) => `${l.topicId}/${e.id}`)),
});
/** Área reservada guarda nada. */
const currentOf = (area: AreaId): Saved => {
  const content = AREA_CONTENTS[area];
  return content ? savedBy(content) : {};
};
const read = (area: AreaId): Saved =>
  fs.existsSync(fileOf(area)) ? (JSON.parse(fs.readFileSync(fileOf(area), "utf8")) as Saved) : {};
/** O que está em `a` e não está em `b`, por tipo. */
const missing = (a: Saved, b: Saved) =>
  Object.entries(a).flatMap(([kind, ids]) => {
    const have = new Set(b[kind]);
    return ids.filter((id) => !have.has(id)).map((id) => `${kind}: ${id}`);
  });

if (process.env.FREEZE_IDS === "1")
  for (const area of AREA_IDS.filter((id) => AREA_CONTENTS[id])) {
    const old = read(area);
    // Lista em dia não é regravada: uma branch de área só mexe na lista dela.
    if (missing(currentOf(area), old).length === 0) continue;
    const union = Object.fromEntries(
      Object.entries(currentOf(area)).map(([kind, ids]) => [
        kind,
        [...new Set([...(old[kind] ?? []), ...ids])].sort(),
      ]),
    );
    fs.writeFileSync(fileOf(area), `${JSON.stringify(union, null, 2)}\n`);
  }

describe.each(AREA_IDS)("ids guardados no progresso: %s", (area) => {
  // Trocar uma área publicada por null também cai aqui: para tirá-la do ar, reverta o merge dela.
  it("nenhum id já gravado sumiu ou mudou de nome", () => {
    expect(missing(read(area), currentOf(area))).toEqual([]);
  });

  it("todo id atual está na lista (senão, rode `npm run ids:freeze`)", () => {
    expect(missing(currentOf(area), read(area))).toEqual([]);
  });

  it("nenhum tipo tem id repetido (a lista perderia um sumiço)", () => {
    for (const [kind, ids] of Object.entries(currentOf(area)))
      expect(new Set(ids).size, kind).toBe(ids.length);
  });
});

it("controle negativo: um id renomeado aparece dos dois lados", () => {
  const current = currentOf("hardware");
  const [first = "", ...rest] = current.topics ?? [];
  const renamed = { ...current, topics: [`${first}-novo`, ...rest] };
  expect(missing(current, renamed)).toEqual([`topics: ${first}`]);
  expect(missing(renamed, current)).toEqual([`topics: ${first}-novo`]);
});
