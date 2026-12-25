// Contas da bancada de eletrônica: funções puras, sem tela (ADR 0011).
import type {
  CircuitExercise,
  CircuitSpec,
  RegisterExercise,
  SignalExercise,
} from "@/domain/lesson";

export interface GoalOutcome {
  name: string;
  pass: boolean;
  /** Valor calculado, já na unidade da meta. */
  value: number;
}

/** Todas as medidas do circuito para os valores escolhidos (ohms, farads, volts, ampères). */
export function measure(
  _circuit: CircuitSpec,
  _values: Record<string, number>,
): Record<string, number> {
  return {};
}
export function checkCircuit(
  exercise: CircuitExercise,
  _values: Record<string, number>,
): GoalOutcome[] {
  return exercise.goals.map((g) => ({ name: g.name, pass: false, value: Number.NaN }));
}
export function checkSignal(exercise: SignalExercise, _answers: readonly string[]): boolean[] {
  return exercise.asks.map(() => false);
}
export function checkRegister(_exercise: RegisterExercise, _value: number): boolean {
  return false;
}
