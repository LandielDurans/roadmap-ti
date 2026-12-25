// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { CircuitExercise, CircuitSpec } from "@/domain/lesson";
import { describeCircuit, measure } from "./circuits";
import { type Chart, charts, decades, niceTicks } from "./curves";
import { checkCircuit, startValues } from "./index";
import { seriesValues } from "./series";

const make = (circuit: CircuitSpec, goals: CircuitExercise["goals"]): CircuitExercise => ({
  kind: "circuito",
  id: "x",
  title: "x",
  prompt: "x",
  level: "pratica",
  hints: ["x"],
  explain: "x",
  circuit,
  goals,
  solution: {},
});
const CASES = [
  make({ model: "divisor", vin: 12 }, [
    { name: "v", measure: "vout", min: 2.8, max: 3.2, unit: "V" },
  ]),
  make({ model: "divisor", vin: 5, loadOhms: 10_000 }, [
    { name: "v", measure: "vout", min: 3, max: 3.3, unit: "V" },
  ]),
  make({ model: "led", vin: 3.3, vf: 2 }, [
    { name: "i", measure: "current", min: 2, max: 6, unit: "mA" },
  ]),
  make({ model: "rc-passa-baixa", vin: 3.3, probeHz: 10_000 }, [
    { name: "s", measure: "settle", max: 10, unit: "ms" },
    { name: "g", measure: "gain", max: -20, unit: "dB" },
  ]),
  make({ model: "pull-up", vdd: 3.3, busPf: 200 }, [
    { name: "t", measure: "riseTime", max: 300, unit: "ns" },
  ]),
  make({ model: "transistor-chave", vdrive: 3.3, vcc: 5, loadOhms: 70, beta: 100 }, [
    { name: "s", measure: "saturation", min: 3, unit: "x" },
  ]),
];

/** Altura da linha em x, por interpolação. */
function yAt(c: Chart, channel: 1 | 2, x: number): number {
  const pts = c.lines.find((l) => l.channel === channel)?.points ?? [];
  for (const [i, b] of pts.entries()) {
    const a = pts[i - 1];
    if (a && x >= a[0] && x <= b[0] && b[0] > a[0])
      return a[1] + ((b[1] - a[1]) * (x - a[0])) / (b[0] - a[0]);
  }
  return Number.NaN;
}

describe.each(CASES)("$circuit.model", (e) => {
  const { parts } = describeCircuit(e.circuit);
  const grid = parts.reduce<Record<string, number>[]>(
    (acc, p) =>
      acc.flatMap((v) =>
        seriesValues("E12", p.min, p.max)
          .filter((_, i) => i % 3 === 0)
          .map((x) => ({ ...v, [p.id]: x })),
      ),
    [{}],
  );
  it("nada sai da área do gráfico em nenhum valor da gaveta", () => {
    for (const values of grid)
      for (const c of charts(e, values)) {
        const outside: string[] = [];
        const inside = (x: number, y: number) => {
          const ok =
            x >= c.x.min - 1e-12 &&
            x <= c.x.max * (1 + 1e-9) &&
            y >= c.y.min - 1e-12 &&
            y <= c.y.max * (1 + 1e-9) + 1e-12;
          if (!ok) outside.push(`${c.id} ${x};${y} ${JSON.stringify(values)}`);
        };
        for (const t of c.x.ticks) inside(t, c.y.min);
        for (const t of c.y.ticks) inside(c.x.min, t);
        for (const l of c.lines) for (const [x, y] of l.points) inside(x, y);
        for (const m of c.marks) inside(m.x, m.y);
        expect(outside).toEqual([]);
        expect(c.x.ticks.length).toBeGreaterThanOrEqual(3);
        expect(c.x.ticks.length).toBeLessThanOrEqual(8);
        expect(c.y.ticks.length).toBeGreaterThanOrEqual(3);
      }
  });
  it("a bancada não começa resolvida", () => {
    expect(checkCircuit(e, startValues(e)).every((g) => g.pass)).toBe(false);
  });
});

it("quando o valor padrão já resolveria, a bancada começa em outro", () => {
  const e = make({ model: "led", vin: 5, vf: 2 }, [
    { name: "i", measure: "current", min: 0.1, max: 1, unit: "mA" },
  ]);
  expect(checkCircuit(e, { r: 10_000 })[0]?.pass).toBe(true);
  expect(checkCircuit(e, startValues(e))[0]?.pass).toBe(false);
});

it("o ponto de operação está sobre as duas curvas", () => {
  const [led, bjt] = [CASES[2], CASES[5]] as [CircuitExercise, CircuitExercise];
  const [a] = charts(led, { r: 330 });
  expect(yAt(a as Chart, 1, 2)).toBeCloseTo(measure(led.circuit, { r: 330 }).current ?? 0, 9);
  // Na região ativa o ponto cai na reta da carga e no patamar do transistor.
  const [b] = charts(bjt, { rb: 10_000 });
  const m = measure(bjt.circuit, { rb: 10_000 });
  expect(yAt(b as Chart, 2, m.vce ?? 0)).toBeCloseTo(m.ic ?? 0, 9);
  expect(yAt(b as Chart, 1, m.vce ?? 0)).toBeCloseTo(m.ic ?? 0, 9);
});

it("marcas do eixo", () => {
  expect(niceTicks(0, 3.3, 4)).toEqual([0, 1, 2, 3]);
  expect(niceTicks(0, 0.04, 4)).toEqual([0, 0.01, 0.02, 0.03, 0.04]);
  expect(decades(100, 1e5)).toEqual([100, 1e3, 1e4, 1e5]);
});
