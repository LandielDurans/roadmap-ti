"use client";
import { useState } from "react";
import { Icon } from "@/components/ui/icons";
import { RichText } from "@/components/ui/RichText";
import type { GoalState } from "./session";

/** O que a máquina precisa ter no fim. Cada item se marca sozinho quando o estado bate. */
export function Goals({ goals }: { goals: readonly GoalState[] }) {
  const [open, setOpen] = useState<ReadonlySet<string>>(new Set());
  return (
    <ul className="term-goals" aria-label="Objetivos">
      {goals.map((g) => {
        const showing = !g.pass && open.has(g.name);
        return (
          <li key={g.name} data-pass={g.pass || undefined}>
            <span className="term-goal-mark" aria-hidden="true">
              {g.pass ? <Icon name="check" size={14} strokeWidth={3} /> : null}
            </span>
            <span className="term-goal-name">
              <span className="sr-only">{g.pass ? "Cumprido: " : "Falta: "}</span>
              <RichText text={g.name} />
            </span>
            {g.hint && !g.pass ? (
              <button
                type="button"
                className="term-goal-why"
                aria-expanded={showing}
                onClick={() =>
                  setOpen((s) => {
                    const n = new Set(s);
                    if (!n.delete(g.name)) n.add(g.name);
                    return n;
                  })
                }
              >
                O que falta?
              </button>
            ) : null}
            {showing && g.hint ? (
              <p className="term-goal-hint">
                <RichText text={g.hint} />
              </p>
            ) : null}
          </li>
        );
      })}
    </ul>
  );
}
