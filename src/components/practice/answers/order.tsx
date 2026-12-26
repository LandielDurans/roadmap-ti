"use client";
import { ArrowDown, ArrowUp, GripVertical } from "lucide-react";
import {
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { gradeOrder, shuffledIndexes } from "@/application/practice/grading";
import { plain, RichText } from "@/components/ui/RichText";
import type { OrderExercise } from "@/domain/lesson";
import { indentStyle } from "./Code";
import { Mark } from "./Mark";
import { type AnswerSpec, type AnswerViewProps, asIndexes, markOf } from "./spec";

interface Drag {
  from: number;
  to: number;
  /** Quanto o item andou com o dedo ou o mouse, em px. */
  dy: number;
  /** Quanto os outros se afastam para abrir espaço. */
  gap: number;
}

const moved = (list: readonly number[], from: number, to: number) => {
  const next = [...list];
  next.splice(to, 0, ...next.splice(from, 1));
  return next;
};
/** Deslocamento do item na posição `i` enquanto alguém arrasta. */
const shift = (d: Drag, i: number) => {
  if (i === d.from) return d.dy;
  if (i > d.from && i <= d.to) return -d.gap;
  if (i < d.from && i >= d.to) return d.gap;
  return 0;
};

function OrderView(props: AnswerViewProps<OrderExercise, number[]>) {
  const { exercise, answer, onChange, locked } = props;
  const list = useRef<HTMLOListElement>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [said, setSaid] = useState("");
  /** Onde cada item estava na tela antes da troca, para animar até o lugar novo. */
  const before = useRef(new Map<string, number>());
  const refocus = useRef<{ item: number; dir: string } | null>(null);
  const stopDrag = useRef<(() => void) | null>(null);
  useEffect(() => () => stopDrag.current?.(), []);

  const rows = () => [...(list.current?.children ?? [])] as HTMLElement[];
  const place = (next: number[], at: (i: number) => number = () => 0) => {
    before.current = new Map(
      rows().map((li, i) => [li.dataset.item ?? "", li.offsetTop + at(i)] as const),
    );
    onChange(next);
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: roda quando a ordem muda
  useLayoutEffect(() => {
    const items = rows();
    for (const li of items) {
      const old = before.current.get(li.dataset.item ?? "") ?? li.offsetTop;
      li.style.transition = "none";
      li.style.transform = old === li.offsetTop ? "" : `translateY(${old - li.offsetTop}px)`;
    }
    before.current.clear();
    void list.current?.offsetWidth; // aplica a posição antiga antes de soltar a animação
    for (const li of items) {
      li.style.transition = "";
      li.style.transform = "";
    }
    const f = refocus.current;
    refocus.current = null;
    if (f)
      list.current
        ?.querySelector<HTMLElement>(`[data-item="${f.item}"] [data-dir="${f.dir}"]`)
        ?.focus();
  }, [answer]);

  const step = (from: number, delta: -1 | 1) => {
    const to = from + delta;
    const item = answer[from];
    if (item === undefined || to < 0 || to >= answer.length) return;
    refocus.current = { item, dir: String(delta) };
    place(moved(answer, from, to));
    setSaid(`Agora na posição ${to + 1} de ${answer.length}.`);
  };

  const startDrag = (e: ReactPointerEvent, from: number) => {
    const target = e.target as Element;
    // Com o dedo, só a alça arrasta: o resto da linha continua rolando a página.
    if (locked || e.button !== 0 || target.closest("button")) return;
    if (e.pointerType === "touch" && !target.closest(".ex-grip")) return;
    e.preventDefault();
    const boxes = rows().map((li) => ({ top: li.offsetTop, height: li.offsetHeight }));
    const own = boxes[from];
    if (!own) return;
    const space = boxes.length > 1 ? (boxes[1]?.top ?? 0) - (boxes[0]?.height ?? 0) : 0;
    const startY = e.clientY;
    let current: Drag = { from, to: from, dy: 0, gap: own.height + space };
    setDrag(current);
    const onMove = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      const dy = ev.clientY - startY;
      const center = own.top + own.height / 2 + dy;
      const to =
        from +
        boxes.filter((b, i) => i > from && center > b.top + b.height / 2).length -
        boxes.filter((b, i) => i < from && center < b.top + b.height / 2).length;
      current = { ...current, dy, to };
      setDrag(current);
    };
    const onEnd = (ev: PointerEvent) => {
      if (ev.pointerId !== e.pointerId) return;
      stopDrag.current?.();
      setDrag(null);
      if (ev.type === "pointerup" && current.to !== from) {
        const d = current;
        place(moved(answer, from, d.to), (i) => shift(d, i));
        setSaid(`Agora na posição ${d.to + 1} de ${answer.length}.`);
      }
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
    <>
      <ol ref={list} className="ex-order" data-dragging={drag !== null || undefined}>
        {answer.map((item, i) => {
          const text = exercise.items[item] ?? "";
          const name = plain(text).trim();
          const mark = markOf(props, i);
          return (
            <li
              key={item}
              className="ex-item"
              data-item={item}
              data-ok={mark}
              data-held={drag?.from === i || undefined}
              style={drag ? { transform: `translateY(${shift(drag, i)}px)` } : undefined}
              onPointerDown={(e) => startDrag(e, i)}
            >
              {locked ? null : (
                <span className="ex-grip" aria-hidden="true">
                  <GripVertical size={18} />
                </span>
              )}
              <span className="ex-order-n">{i + 1}</span>
              {exercise.code ? (
                <code style={indentStyle(text)}>{text.trimStart()}</code>
              ) : (
                <span className="ex-order-text">
                  <RichText text={text} />
                </span>
              )}
              <Mark ok={mark} />
              {locked ? null : (
                <span className="ex-order-moves">
                  <button
                    type="button"
                    className="ex-move"
                    data-dir="-1"
                    aria-label={`Subir: ${name}`}
                    aria-disabled={i === 0}
                    onClick={() => step(i, -1)}
                  >
                    <ArrowUp size={18} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    className="ex-move"
                    data-dir="1"
                    aria-label={`Descer: ${name}`}
                    aria-disabled={i === answer.length - 1}
                    onClick={() => step(i, 1)}
                  >
                    <ArrowDown size={18} aria-hidden="true" />
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      <span className="sr-only" aria-live="polite">
        {said}
      </span>
    </>
  );
}

export const ORDER: AnswerSpec<OrderExercise, number[]> = {
  blank: (e) => shuffledIndexes(e.items.length, e.id),
  solution: (e) => e.items.map((_, i) => i),
  parse: (e, draft) => {
    const order = asIndexes(draft, (n) => n >= 0 && n < e.items.length);
    return order?.length === e.items.length ? order : null;
  },
  grade: gradeOrder,
  View: OrderView,
};
