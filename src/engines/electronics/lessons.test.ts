// @vitest-environment node
// O juiz das aulas prova que a solução passa. Aqui se prova que o exercício é bom de bancada: peça que
// existe para comprar, meta que faz diferença, registrador sem campo sobreposto.
import { describe, expect, it } from "vitest";
import { AREAS } from "@/content";
import { LESSON_LOADERS } from "@/content/lessons/loaders";
import {
  type CircuitExercise,
  lessonExercises,
  type RegisterExercise,
  type SignalExercise,
} from "@/domain/lesson";
import { describeCircuit } from "./circuits";
import { checkCircuit, startValues } from "./index";
import { allBits, fieldMask, fieldValue, meaning, parseLiteral } from "./register";
import { isCommercial, seriesValues } from "./series";

function circuit(e: CircuitExercise) {
  const { parts } = describeCircuit(e.circuit);
  expect(Object.keys(e.solution).sort(), "ids de `solution`").toEqual(
    parts.map((p) => p.id).sort(),
  );
  for (const p of parts) {
    const v = e.solution[p.id] ?? Number.NaN;
    const series = p.kind === "resistor" ? "E24" : "E12";
    expect(isCommercial(v, series), `${p.id} = ${v} não existe em ${series}`).toBe(true);
    expect(v >= p.min && v <= p.max, `${p.id} = ${v} fora da gaveta`).toBe(true);
  }
  expect(
    checkCircuit(e, startValues(e)).every((g) => g.pass),
    "já começa resolvido",
  ).toBe(false);
  // Todas as combinações da gaveta E12: meta que nunca falha só ocupa a tela.
  let combos: Record<string, number>[] = [{}];
  for (const p of parts)
    combos = combos.flatMap((c) =>
      seriesValues("E12", p.min, p.max).map((v) => ({ ...c, [p.id]: v })),
    );
  const runs = combos.map((c) => checkCircuit(e, c));
  for (const [i, g] of e.goals.entries())
    expect(
      runs.some((r) => !r[i]?.pass),
      `a meta "${g.name}" passa com qualquer valor`,
    ).toBe(true);
}

function signal(e: SignalExercise) {
  if (e.signal.bus === "spi")
    expect(e.signal.miso.length, "MOSI e MISO com tamanhos diferentes").toBe(e.signal.mosi.length);
  for (const a of e.asks)
    if (/hexadecimal/i.test(a.label))
      expect(a.accept[0], `"${a.label}": escreva com 0x`).toMatch(/^0x/i);
}

function register(e: RegisterExercise) {
  const { bits, fields, initial } = e.register;
  for (const v of [initial, e.target, e.mask ?? 0])
    expect(
      Number.isInteger(v) && v >= 0 && v <= allBits(bits),
      `${v} não cabe em ${bits} bits`,
    ).toBe(true);
  let used = 0;
  for (const f of fields) {
    expect(f.low >= 0 && f.high >= f.low && f.high < bits, `${f.name}: bits`).toBe(true);
    expect((used & fieldMask(f)) >>> 0, `${f.name}: sobrepõe outro campo`).toBe(0);
    used = (used | fieldMask(f)) >>> 0;
    for (const key of Object.keys(f.values ?? {})) {
      const v = parseLiteral(key);
      expect(v !== null && v <= allBits(f.high - f.low + 1), `${f.name}: valor "${key}"`).toBe(
        true,
      );
    }
    if (f.values)
      expect(meaning(f, fieldValue(e.target, f)), `${f.name}: valor certo sem descrição`).not.toBe(
        null,
      );
  }
}

const loaded = await Promise.all(Object.values(LESSON_LOADERS).map((load) => load()));
const bench = loaded.flatMap((m) =>
  m.LESSONS.flatMap((l) =>
    lessonExercises(l).flatMap((e) =>
      e.kind === "circuito" || e.kind === "sinal" || e.kind === "registrador"
        ? [[`${l.topicId}/${e.id}`, e] as const]
        : [],
    ),
  ),
);

describe("exercícios de bancada das aulas", () => {
  it("há aulas carregadas de fases que existem", () => {
    const phases = new Set<string>(AREAS.flatMap((a) => a.phases.map((p) => p.id)));
    expect(Object.keys(LESSON_LOADERS).filter((id) => !phases.has(id))).toEqual([]);
    expect(bench.length).toBeGreaterThan(0);
  });
  it.each(bench)("%s", (_, e) => {
    if (e.kind === "circuito") circuit(e);
    else if (e.kind === "sinal") signal(e);
    else register(e);
  });
});
