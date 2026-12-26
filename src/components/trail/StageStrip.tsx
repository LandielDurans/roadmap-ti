"use client";
// A trilha inteira numa linha só: quanto falta em cada etapa, o que está à vista e o atalho até ela.
import { type CSSProperties, useRef } from "react";
import type { TrailStage } from "@/application/trail/trail";
import { useKeepInView } from "./useBoard";

export function StageStrip({
  stages,
  view,
  here,
  onGo,
}: {
  stages: readonly TrailStage[];
  view: { first: number; last: number };
  /** Etapa em que a pessoa está; -1 quando a trilha acabou. */
  here: number;
  onGo: (stage: number) => void;
}) {
  const ref = useRef<HTMLOListElement>(null);
  useKeepInView(ref, view.first);
  return (
    <nav aria-label="Etapas" className="trilha-strip">
      <ol ref={ref}>
        {stages.map((s, i) => (
          <li
            key={s.id}
            data-index={i}
            data-seen={i >= view.first && i <= view.last ? "" : undefined}
          >
            <button
              type="button"
              className="trilha-step"
              title={s.title}
              aria-current={i === view.first ? "step" : undefined}
              onClick={() => onGo(i)}
            >
              <span className="sr-only">
                {s.code}: {s.title}. {s.done} de {s.nodes.length} concluídos.
                {i === here ? " Você está aqui." : ""}
              </span>
              <span className="trilha-strip-bar" aria-hidden="true">
                <i style={{ "--p": s.progress } as CSSProperties} />
              </span>
              <span
                className="trilha-strip-num"
                aria-hidden="true"
                data-here={i === here || undefined}
              >
                {s.order}
              </span>
            </button>
          </li>
        ))}
      </ol>
    </nav>
  );
}
