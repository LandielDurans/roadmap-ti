// @vitest-environment node
import { expect, it } from "vitest";
import { CONTENT } from "@/content";
import type { SiteContent } from "./content";
import { packSiteIndex, unpackSiteIndex } from "./site-index";

const EXTRAS = { allowedDomains: 7, searchFiles: { linux: "busca/linux.abc.js" } };
/** Ida e volta como no site: o índice viaja como JSON dentro do HTML. */
const travel = (site: SiteContent) => {
  const text = JSON.stringify(packSiteIndex(site, EXTRAS));
  return { text, index: unpackSiteIndex(JSON.parse(text)) };
};

it("o índice devolve exatamente os campos leves do conteúdo, na mesma ordem", () => {
  const { index } = travel(CONTENT);
  const ids = (list: { id: string }[]) => list.map(({ id }) => ({ id }));
  const areas = CONTENT.areas.map((a) => ({
    area: a.area,
    phases: a.phases.map(({ id, order, code, title }) => ({ id, order, code, title })),
    topics: a.topics.map(({ id, title, hours, phase, priority, subtopics }) => {
      return { id, title, hours, phase, priority, subtopics: ids(subtopics) };
    }),
    projects: a.projects.map(({ id, title, deliverables }) => {
      return { id, title, deliverables: ids(deliverables) };
    }),
    questions: a.questions.map(({ id, question }) => ({ id, question })),
    glossary: a.glossary.map(({ id, term, expansion }) =>
      expansion === undefined ? { id, term } : { id, term, expansion },
    ),
    checklist: ids(a.checklist),
    tracks: ids(a.tracks),
  }));
  expect(index.areas).toStrictEqual(areas);
  for (const key of [
    ...(["phases", "topics", "projects", "questions", "glossary", "checklist", "tracks"] as const),
  ])
    expect(index[key], key).toEqual(areas.flatMap((a) => a[key] as unknown[]));
  expect(index).toMatchObject({ revision: CONTENT.revision, ...EXTRAS });
});

it("subtópico que mudou de tópico mantém o id de nascimento", () => {
  const [area] = CONTENT.areas;
  const topic = area?.topics[0];
  if (!area || !topic) throw new Error("sem conteúdo");
  const subtopics = [`${topic.id}--nasceu-aqui`, "outro--veio-de-fora", `outro-${topic.id}--fora`];
  const moved = { ...topic, subtopics: subtopics.map((id) => ({ id, text: "" })) };
  const { index } = travel({ ...CONTENT, areas: [{ ...area, topics: [moved] }] });
  expect(index.topics[0]?.subtopics.map((s) => s.id)).toEqual(subtopics);
});

it("texto longo de área não entra no índice", () => {
  const { text } = travel(CONTENT);
  for (const { topics, glossary, questions } of CONTENT.areas) {
    expect(text).not.toContain(JSON.stringify(topics[0]?.why).slice(1, 60));
    expect(text).not.toContain(JSON.stringify(topics[0]?.subtopics[0]?.text).slice(1, 60));
    expect(text).not.toContain(JSON.stringify(glossary[0]?.definition).slice(1, 60));
    expect(text).not.toContain(JSON.stringify(questions[0]?.answer[0]).slice(1, 60));
  }
});
