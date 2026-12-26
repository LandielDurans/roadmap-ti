// @vitest-environment node
// Trava do progresso de quem já usa o site: ids, rotas, validação, importação, exportação, perda,
// progresso e plano saem iguais aos da 2.1.0. Corrigir texto não quebra nada daqui.
//
// Quebrou? Quase sempre é defeito: alguém perderia progresso ou veria outra conta. Só regrave se a
// mudança foi decidida (por exemplo, as horas de um tópico): `GOLDEN=trava npx vitest run src/test/golden`
// `ids.json` nunca é regravado: id publicado não some.
import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatRoute, parseHash, routeLookup } from "@/application/routing/hashRoute";
import { CONTENT } from "@/content";
import { exportStateJson } from "@/infrastructure/transfer/exportState";
import { importState } from "@/infrastructure/transfer/importState";
import { validateState } from "@/infrastructure/transfer/validateState";
import {
  exports,
  GOLDEN_AREAS,
  imports,
  losses,
  NOW,
  plans,
  progress,
  routes,
  VALID_STATES,
  validation,
} from "./capture";

const FILE = path.join(import.meta.dirname, "trava.json");
const capture = () => ({
  rotas: routes(CONTENT),
  validar: validation(CONTENT),
  exportar: exports(CONTENT),
  importar: imports(CONTENT),
  perda: losses(CONTENT),
  progresso: progress(CONTENT),
  plano: plans(CONTENT),
});
if (process.env.GOLDEN === "trava")
  fs.writeFileSync(FILE, `${JSON.stringify(capture(), null, 2)}\n`);
const recorded = JSON.parse(fs.readFileSync(FILE, "utf8")) as ReturnType<typeof capture>;

describe("ids publicados na 2.1.0", () => {
  it("nenhum saiu das listas que os testes de conteúdo conferem", () => {
    const lost = GOLDEN_AREAS.flatMap((a) => {
      const saved = JSON.parse(
        fs.readFileSync(`src/content/areas/${a.id}/saved-ids.json`, "utf8"),
      ) as Record<string, string[]>;
      return Object.entries({
        topics: a.topics.map((t) => t.id),
        subtopics: a.topics.flatMap((t) => t.subtopics),
        projects: a.projects.map((p) => p.id),
        deliverables: a.projects.flatMap((p) => p.deliverables.map((d) => `${p.id}/${d}`)),
        checklist: a.checklist,
        questions: a.questions,
        tracks: a.tracks,
        exercises: a.exercises.flatMap((t) => t.exercises.map((e) => `${t.id}/${e}`)),
      }).flatMap(([kind, ids]) => {
        const have = new Set(saved[kind]);
        return ids.filter((id) => !have.has(id)).map((id) => `${kind} ${id}`);
      });
    });
    expect(lost).toEqual([]);
  });

  it("todo link antigo abre o mesmo item, na mesma área", () => {
    const lookup = routeLookup(CONTENT);
    for (const a of GOLDEN_AREAS) {
      const links = [
        ...a.topics.map((t) => ["topico", t.id, { view: "roadmap", topicId: t.id }] as const),
        ...a.projects.map((p) => ["projeto", p.id, { view: "projetos", projectId: p.id }] as const),
        ...a.glossary.map((id) => ["termo", id, { view: "glossario", termId: id }] as const),
        ...a.questions.map((id) => ["pergunta", id, { view: "carreira", questionId: id }] as const),
      ];
      for (const [kind, id, want] of links) {
        const route = parseHash(`#${kind}-${id}`, lookup);
        expect(route).toEqual({ ...want, area: a.id });
        expect(formatRoute(route)).toBe(`#${kind}-${id}`);
      }
    }
  });
});

describe("progresso de quem já usa", () => {
  it.each(Object.entries(VALID_STATES))("estado %s passa inteiro, sem aviso", (_, state) => {
    expect(validateState(state, CONTENT, NOW)).toEqual({ ok: true, state, warnings: [] });
    const back = importState(exportStateJson(state, NOW, CONTENT.revision), CONTENT, NOW);
    expect(back).toMatchObject({ ok: true, source: "v2-envelope", state, warnings: [] });
  });

  // Uma parte por vez: a mensagem diz qual delas mudou.
  it.each(Object.keys(recorded) as (keyof typeof recorded)[])("%s igual à gravação", (part) => {
    expect(JSON.parse(JSON.stringify(capture()[part]))).toEqual(recorded[part]);
  });
});
