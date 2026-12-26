"use client";
import { type PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from "react";
import { gradeMatch, shuffledIndexes } from "@/application/practice/grading";
import { Icon } from "@/components/ui/icons";
import { plain, RichText } from "@/components/ui/RichText";
import type { MatchExercise } from "@/domain/lesson";
import { Mark } from "./Mark";
import { type AnswerSpec, type AnswerViewProps, asIndexes, markOf } from "./spec";

/** Distância, em px, a partir da qual o clique vira arrasto. */
const DRAG_FROM = 6;

type Links = (number | null)[];

/**
 * Toque: escolhe um item da esquerda (o primeiro vazio já vem escolhido) e depois o par dele.
 * Mouse: também dá para arrastar o par até o lugar. O dedo não arrasta, para a página rolar.
 */
function MatchView(props: AnswerViewProps<MatchExercise, Links>) {
  const { exercise, answer, onChange, locked } = props;
  const { pairs } = exercise;
  const root = useRef<HTMLDivElement>(null);
  const [chosen, setChosen] = useState<number | null>(null);
  const [said, setSaid] = useState("");
  const [drag, setDrag] = useState<{ option: number; x: number; y: number; over: number } | null>(
    null,
  );
  const focusNext = useRef<string | null>(null);
  const stopDrag = useRef<(() => void) | null>(null);
  useEffect(() => () => stopDrag.current?.(), []);

  const firstEmpty = (links: Links) => links.indexOf(null);
  const active = chosen !== null && answer[chosen] === null ? chosen : firstEmpty(answer);
  const pool = shuffledIndexes(pairs.length, exercise.id).filter((i) => !answer.includes(i));
  const left = (i: number) => plain(pairs[i]?.left ?? "");
  const rightText = (i: number) => plain(pairs[i]?.right ?? "");

  // O botão tocado some: leva o foco para o próximo passo.
  useEffect(() => {
    const selector = focusNext.current;
    if (!selector) return;
    focusNext.current = null;
    root.current?.querySelector<HTMLElement>(selector)?.focus();
  });

  const link = (slot: number, option: number, keepFocus: boolean) => {
    const next = answer.map((o, i) => (i === slot ? option : o === option ? null : o));
    const then = firstEmpty(next);
    if (keepFocus) focusNext.current = then < 0 ? `[data-slot="${slot}"]` : "[data-option]";
    setChosen(null);
    onChange(next);
    setSaid(
      `${left(slot)}: ${rightText(option)}. ${then < 0 ? "Todos ligados." : `Agora o par de ${left(then)}.`}`,
    );
  };
  const unlink = (slot: number) => {
    setChosen(slot);
    if (answer[slot] === null) return;
    onChange(answer.map((o, i) => (i === slot ? null : o)));
    setSaid(`${left(slot)} ficou sem par.`);
  };

  const startDrag = (e: ReactPointerEvent, option: number) => {
    if (e.pointerType === "touch" || e.button !== 0) return;
    const [x0, y0] = [e.clientX, e.clientY];
    let over = -1;
    let dragging = false;
    const onMove = (ev: PointerEvent) => {
      const [x, y] = [ev.clientX - x0, ev.clientY - y0];
      dragging ||= Math.hypot(x, y) > DRAG_FROM;
      if (!dragging) return;
      const slot = document
        .elementFromPoint(ev.clientX, ev.clientY)
        ?.closest<HTMLElement>("[data-slot]");
      over = slot && root.current?.contains(slot) ? Number(slot.dataset.slot) : -1;
      setDrag({ option, x, y, over });
    };
    const onEnd = (ev: PointerEvent) => {
      stopDrag.current?.();
      setDrag(null);
      if (dragging && ev.type === "pointerup" && over >= 0) link(over, option, false);
    };
    window.addEventListener("pointermove", onMove);
    window.addEventListener("pointerup", onEnd);
    window.addEventListener("pointercancel", onEnd);
    stopDrag.current = () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
    };
  };

  return (
    <div ref={root} className="ex-match">
      <ul className="ex-pairs">
        {pairs.map((pair, i) => {
          const option = answer[i] ?? null;
          const mark = markOf(props, i);
          const isActive = !locked && active === i;
          return (
            <li
              key={pair.left}
              className="ex-pair"
              data-ok={mark}
              data-active={isActive || undefined}
            >
              <span className="ex-pair-left">
                <RichText text={pair.left} />
              </span>
              {locked ? (
                <span className="ex-slot" data-full>
                  <RichText text={pairs[option ?? -1]?.right ?? ""} />
                </span>
              ) : (
                <button
                  type="button"
                  className="ex-slot"
                  data-slot={i}
                  data-full={option !== null || undefined}
                  data-over={drag?.over === i || undefined}
                  aria-current={isActive || undefined}
                  aria-label={
                    option === null
                      ? `Par de ${left(i)}: vazio`
                      : `Par de ${left(i)}: ${rightText(option)}. Tocar tira daqui.`
                  }
                  onClick={() => unlink(i)}
                >
                  {option === null ? (
                    <span className="ex-slot-empty">{isActive ? "escolha abaixo" : "vazio"}</span>
                  ) : (
                    <>
                      <span>
                        <RichText text={pairs[option]?.right ?? ""} />
                      </span>
                      {mark === null ? <Icon name="close" size={16} /> : null}
                    </>
                  )}
                </button>
              )}
              <Mark ok={mark} />
            </li>
          );
        })}
      </ul>
      {!locked && pool.length > 0 ? (
        <div className="ex-pool">
          <p>
            Par de{" "}
            <strong>
              <RichText text={pairs[active]?.left ?? ""} />
            </strong>
          </p>
          <ul>
            {pool.map((option) => (
              <li key={option}>
                <button
                  type="button"
                  className="ex-card"
                  data-option={option}
                  data-held={drag?.option === option || undefined}
                  style={
                    drag?.option === option
                      ? { transform: `translate(${drag.x}px, ${drag.y}px)` }
                      : undefined
                  }
                  onPointerDown={(e) => startDrag(e, option)}
                  onClick={() => link(active, option, true)}
                >
                  <RichText text={pairs[option]?.right ?? ""} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
      <span className="sr-only" aria-live="polite">
        {said}
      </span>
    </div>
  );
}

export const MATCH: AnswerSpec<MatchExercise, Links> = {
  blank: (e) => e.pairs.map(() => null),
  solution: (e) => e.pairs.map((_, i) => i),
  parse: (e, draft) => {
    if (!Array.isArray(draft) || draft.length !== e.pairs.length) return null;
    const used = draft.filter((n) => n !== null);
    return asIndexes(used, (n) => n >= 0 && n < e.pairs.length) ? (draft as Links) : null;
  },
  grade: gradeMatch,
  View: MatchView,
};
