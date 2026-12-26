// Contas da bancada de eletrônica: funções puras, sem tela (ADR 0011). Manual: docs/motores/bancada.md
import type { CircuitExercise } from "@/domain/lesson";
import { describeCircuit, measure } from "./circuits";
import { parseUnit } from "./units";

export { measure } from "./circuits";
export { checkRegister } from "./register";
export { checkSignal } from "./signal";

export interface GoalOutcome {
  name: string;
  pass: boolean;
  /** Valor calculado, já na unidade da meta. */
  value: number;
}

type Goal = CircuitExercise["goals"][number];

/** Fator que leva a medida (unidade-base) à unidade da meta. Lança em meta escrita errada. */
export function goalScale(e: CircuitExercise, goal: Goal): number {
  const info = describeCircuit(e.circuit).measures.find((m) => m.id === goal.measure);
  if (!info)
    throw new Error(`${e.id}: "${goal.measure}" não é medida do circuito ${e.circuit.model}`);
  const { base, scale } = parseUnit(goal.unit);
  if (base !== info.unit)
    throw new Error(`${e.id}: ${goal.measure} é medida em ${info.unit}, não em ${goal.unit}`);
  return scale;
}

/** Folga de ponto flutuante: 3,3 V que a conta devolve como 3,3000000000000003 está na meta. */
const EPS = 1e-9;

export function checkCircuit(
  exercise: CircuitExercise,
  values: Record<string, number>,
): GoalOutcome[] {
  const all = measure(exercise.circuit, values);
  return exercise.goals.map((g) => {
    const value = (all[g.measure] ?? Number.NaN) / goalScale(exercise, g);
    const slack = EPS * Math.max(1, Math.abs(value));
    const pass =
      value >= (g.min ?? Number.NEGATIVE_INFINITY) - slack &&
      value <= (g.max ?? Number.POSITIVE_INFINITY) + slack;
    return { name: g.name, pass, value };
  });
}

export interface Tolerance {
  /** Menor e maior valor da meta com os componentes no limite da tolerância. */
  low: number;
  high: number;
  pass: boolean;
}

/** Metas no pior caso: todas as combinações de resistor a ±5% e capacitor a ±10%. */
export function toleranceOf(
  exercise: CircuitExercise,
  values: Record<string, number>,
): Tolerance[] {
  let corners: Record<string, number>[] = [values];
  for (const p of describeCircuit(exercise.circuit).parts) {
    const t = p.kind === "resistor" ? 0.05 : 0.1;
    corners = corners.flatMap((c) => {
      const v = c[p.id] ?? Number.NaN;
      return [c, { ...c, [p.id]: v * (1 - t) }, { ...c, [p.id]: v * (1 + t) }];
    });
  }
  const runs = corners.map((c) => checkCircuit(exercise, c));
  return exercise.goals.map((_, i) => {
    const each = runs.map((r) => r[i]?.value ?? Number.NaN);
    return {
      low: Math.min(...each),
      high: Math.max(...each),
      pass: runs.every((r) => r[i]?.pass ?? false),
    };
  });
}

/** Valores com que a bancada começa. Nunca cumprem todas as metas. */
export function startValues(e: CircuitExercise): Record<string, number> {
  const { parts } = describeCircuit(e.circuit);
  const passes = (v: Record<string, number>) => checkCircuit(e, v).every((g) => g.pass);
  const start = Object.fromEntries(parts.map((p) => [p.id, p.start]));
  if (!passes(start)) return start;
  for (const p of parts)
    for (const v of [p.max, p.min])
      if (!passes({ ...start, [p.id]: v })) return { ...start, [p.id]: v };
  return start;
}
