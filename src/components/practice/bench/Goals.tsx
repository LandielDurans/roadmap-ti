"use client";
import { Icon } from "@/components/ui/icons";
import type { CircuitExercise } from "@/domain/lesson";
import type { GoalOutcome, Tolerance } from "@/engines/electronics";
import { explain } from "@/engines/electronics/circuits";
import { formatIn, formatSI, parseUnit } from "@/engines/electronics/units";

type Goal = CircuitExercise["goals"][number];

export const sideOf = (g: Goal, value: number): "acima" | "abaixo" =>
  g.max !== undefined && value > g.max ? "acima" : "abaixo";

function limits(g: Goal): string {
  const f = (v: number) => formatIn(v, g.unit);
  if (g.min !== undefined && g.max !== undefined)
    return `de ${f(g.min).split(" ")[0]} a ${f(g.max)}`;
  if (g.max !== undefined) return `até ${f(g.max)}`;
  return g.min !== undefined ? `no mínimo ${f(g.min)}` : "";
}

/** Leitura com o prefixo que o multímetro mostraria, venha a meta em que unidade vier. */
export function reading(g: Goal, value: number): string {
  const { base, scale } = parseUnit(g.unit);
  return formatSI(value * scale, base);
}

/** Posição de 0 a 1 numa escala que põe a faixa da meta no meio. */
function gauge(g: Goal): (v: number) => number {
  const lo = g.min ?? g.max ?? 0;
  const hi = g.max ?? g.min ?? 1;
  const clamp = (k: number) => Math.min(1, Math.max(0, k));
  if (lo > 0) {
    // Medidas positivas variam por décadas: escala logarítmica, mais aberta quanto mais estreita a meta.
    const around = g.min === undefined || g.max === undefined ? 10 : Math.max(2, (hi / lo) ** 2);
    const [a, b] = [Math.log(lo / around), Math.log(hi * around)];
    return (v) => (v <= 0 ? 0 : clamp((Math.log(v) - a) / (b - a)));
  }
  const span = Math.max(hi - lo, Math.abs(lo), 1);
  return (v) => clamp((v - (lo - span)) / (hi - lo + 2 * span));
}

const pct = (k: number) => `${(k * 100).toFixed(1)}%`;

/** Metas com agulha: verde quando a medida cai na faixa, e a causa quando não cai. */
export function Goals({
  exercise,
  outcomes,
  tolerance,
}: {
  exercise: CircuitExercise;
  outcomes: readonly GoalOutcome[];
  /** Pior caso; aparece depois de verificar. */
  tolerance: readonly Tolerance[] | null;
}) {
  return (
    <ul className="bench-goals" aria-label="Metas">
      {exercise.goals.map((g, i) => {
        const o = outcomes[i];
        if (!o) return null;
        const side = sideOf(g, o.value);
        const pos = gauge(g);
        const from = g.min === undefined ? 0 : pos(g.min);
        const to = g.max === undefined ? 1 : pos(g.max);
        const t = tolerance?.[i];
        return (
          <li key={g.name} data-pass={o.pass}>
            <p className="bench-goal-head">
              <Icon name={o.pass ? "done" : "close"} size={18} />
              <span className="bench-goal-name">{g.name}</span>
              <b className="bench-goal-value">{reading(g, o.value)}</b>
            </p>
            <div className="bench-gauge" aria-hidden="true">
              <i className="bench-gauge-ok" style={{ left: pct(from), right: pct(1 - to) }} />
              <i className="bench-gauge-pin" style={{ left: pct(pos(o.value)) }} />
            </div>
            <p className="bench-goal-why">
              {o.pass ? (
                <>
                  Na meta: {limits(g)}.
                  {t ? (
                    <span data-ok={t.pass}>
                      {" "}
                      Com a tolerância das peças vai de {reading(g, t.low)} a {reading(g, t.high)}
                      {t.pass ? "." : ", e pode sair da meta."}
                    </span>
                  ) : null}
                </>
              ) : (
                <>
                  Meta: {limits(g)}. Está {side}. {explain(exercise.circuit, g.measure, side)}
                </>
              )}
            </p>
          </li>
        );
      })}
    </ul>
  );
}
