// Progresso das aulas no estado (ADR 0011): arquivo antigo abre igual, estado novo sobrevive a
// uma versão antiga do site e nada some em silêncio.
import { describe, expect, it } from "vitest";
import { CONTENT } from "@/content";
import { type AppStateV2, createDefaultState } from "@/domain/state";
import { exportStateJson } from "./exportState";
import { importState } from "./importState";
import { toSavedForm } from "./savedForm";
import { validateState } from "./validateState";

const T0 = "2026-12-20T10:00:00.000Z";
const T1 = "2026-12-25T10:00:00.000Z";
const NOW = "2026-12-26T10:00:00.000Z";
const [A, B] = CONTENT.topics.map((t) => t.id) as [string, string];

const withLessons: AppStateV2 = {
  ...createDefaultState(T0),
  topics: { [A]: { status: "doing", checked: [], notes: "minha nota", updatedAt: T0 } },
  lessons: {
    [A]: { solved: ["primeiro", "segundo"], updatedAt: T0 },
    [B]: { solved: ["outro"], updatedAt: T1 },
  },
};
const saved = (s: AppStateV2) => JSON.parse(JSON.stringify(toSavedForm(s))) as AppStateV2;
/** O que as versões 2.0.0 e a das cinco áreas fazem ao ler e regravar (medido com o código delas):
 *  descartam o campo que não conhecem e copiam `orphaned.topics` inteiro. */
const throughOldVersion = (s: AppStateV2): AppStateV2 => {
  const { lessons: _, ...rest } = saved(s);
  return rest;
};
const load = (value: unknown) => {
  const r = validateState(value, CONTENT, NOW);
  if (!r.ok) throw new Error(JSON.stringify(r.errors));
  return r;
};

describe("exercícios resolvidos no estado", () => {
  it("arquivo antigo, sem o campo, abre exatamente igual e sem aviso", () => {
    const { lessons: _, ...old } = withLessons;
    const r = load(structuredClone(old));
    expect(r.state).toEqual(old);
    expect("lessons" in r.state).toBe(false);
    expect(r.warnings).toEqual([]);
    expect(toSavedForm(r.state)).toBe(r.state);
  });

  it("gravar e ler de volta não muda nada nem avisa, quantas vezes for", () => {
    let state = withLessons;
    for (let i = 0; i < 3; i++) {
      const r = load(saved(state));
      expect(r.warnings).toEqual([]);
      expect(r.state).toEqual(withLessons);
      state = r.state;
    }
  });

  it("uma versão antiga regrava o estado: os exercícios voltam", () => {
    const old = throughOldVersion(withLessons);
    expect("lessons" in old).toBe(false);
    const entry = old.topics[A];
    if (!entry) throw new Error("sem tópico");
    entry.notes = "editada na versão antiga";
    const r = load(old);
    expect(r.state.lessons).toEqual(withLessons.lessons);
    expect(r.state.topics[A]?.notes).toBe("editada na versão antiga");
    expect(r.state.orphaned.topics).toEqual({});
    expect(r.warnings).toEqual([]);
  });

  it("zerar numa versão antiga continua zerando", () => {
    expect(load(createDefaultState(T1)).state.lessons).toBeUndefined();
  });

  it("campo e cópia diferentes: soma os dois e fica com a data mais nova", () => {
    const s = saved(withLessons);
    s.orphaned.topics[`aula:${A}`] = { solved: ["terceiro", "primeiro"], updatedAt: T1 };
    expect(load(s).state.lessons?.[A]).toEqual({
      solved: ["primeiro", "segundo", "terceiro"],
      updatedAt: T1,
    });
  });

  it("tópico desconhecido é guardado à parte, com aviso, e volta quando o tópico existir", () => {
    const s = { ...withLessons, lessons: { "topico-futuro": { solved: ["x"], updatedAt: T0 } } };
    const r = load(saved(s));
    expect(r.state.lessons).toBeUndefined();
    expect(r.state.orphaned.topics["aula:topico-futuro"]).toEqual({ solved: ["x"], updatedAt: T0 });
    expect(r.warnings).toMatchObject([
      { path: "lessons.topico-futuro", code: "id_desconhecido", severity: "aviso" },
    ]);
    const topic = CONTENT.topics.find((t) => t.id === A);
    if (!topic) throw new Error(A);
    const future = { ...CONTENT, topics: [...CONTENT.topics, { ...topic, id: "topico-futuro" }] };
    const back = validateState(saved(r.state), future, NOW);
    expect(back.ok && back.state.lessons).toEqual(s.lessons);
    expect(back.ok && back.state.orphaned.topics).toEqual({});
  });

  it("valores estranhos viram aviso, sem derrubar o resto", () => {
    const r = load({
      ...withLessons,
      lessons: {
        [A]: { solved: ["ok", 3, "Id Ruim", "ok"], updatedAt: 7 },
        [B]: "nada",
      },
    });
    expect(r.state.lessons).toEqual({ [A]: { solved: ["ok"], updatedAt: NOW } });
    expect(r.state.orphaned.subtopics[`aula:${A}`]).toEqual(["Id Ruim"]);
    expect(r.state.orphaned.topics[`aula:${B}`]).toBe("nada");
    expect(r.state.topics[A]?.notes).toBe("minha nota");
    expect(r.warnings.map((w) => w.code).sort()).toEqual([
      "id_desconhecido",
      "tipo_invalido",
      "tipo_invalido",
      "tipo_invalido",
    ]);
    const list = load({ ...withLessons, lessons: ["x"] });
    expect(list.state.lessons).toBeUndefined();
    expect(list.warnings).toMatchObject([{ path: "lessons", code: "tipo_invalido" }]);
  });

  it("exportar e importar traz tudo; o arquivo leva a cópia para versões antigas", () => {
    const text = exportStateJson(withLessons, NOW, "rev");
    const r = importState(text, CONTENT, NOW);
    expect(r).toMatchObject({ ok: true, source: "v2-envelope", warnings: [] });
    expect(r.ok && r.state).toEqual(withLessons);
    expect(JSON.parse(text).state.orphaned.topics).toHaveProperty(`aula:${B}`);
  });
});
