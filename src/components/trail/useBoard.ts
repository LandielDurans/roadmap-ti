"use client";
// Medidas e rolagem do quadro da trilha.
import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "@/infrastructure/browser/environment";
import { type Columns, stagesInView } from "./geometry";

/** Rolagem suave, a menos que a pessoa peça menos movimento. */
export const motion = (): ScrollBehavior => (prefersReducedMotion() ? "auto" : "smooth");

/** Altura de cada cartão (`data-topic`), medida antes da pintura e a cada mudança de tamanho. */
export function useCardHeights(root: RefObject<HTMLElement | null>): ReadonlyMap<string, number> {
  const [heights, setHeights] = useState<ReadonlyMap<string, number>>(new Map());
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    const cards = [...el.querySelectorAll<HTMLElement>("[data-topic]")];
    const read = () => {
      // Tela escondida ou sem layout (testes): valem as medidas que já existem.
      // Com a fração: arredondada, a diferença se soma na coluna e o fio sai do centro da marca.
      const next = new Map(
        cards
          .map((c): [string, number] => [
            c.dataset.topic as string,
            c.getBoundingClientRect().height,
          ])
          .filter(([, height]) => height > 0),
      );
      if (next.size === 0) return;
      setHeights((old) =>
        old.size === next.size && [...next].every(([id, h]) => old.get(id) === h) ? old : next,
      );
    };
    read();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    for (const c of cards) ro.observe(c);
    return () => ro.disconnect();
  }, [root]);
  return heights;
}

export interface BoardScroll {
  view: { first: number; last: number };
  /** Leva a etapa à borda esquerda. */
  goTo: (stage: number) => void;
  /** Mostra a etapa ao lado do painel que cobre a direita, com a anterior junto se couber. */
  goBeside: (stage: number, covered: number) => void;
}

/**
 * Abre na etapa `start`, assim que o progresso salvo chega (`ready`). Depois disso quem manda é a
 * pessoa: mudar a largura ou voltar para a tela mantém a etapa em que ela estava.
 */
export function useBoardScroll(
  root: RefObject<HTMLElement | null>,
  columns: Columns,
  count: number,
  start: number,
  ready: boolean,
): BoardScroll {
  const { pitch, card } = columns;
  const [view, setView] = useState({ first: start, last: start });
  const anchor = useRef(start);
  const placed = useRef(false);
  const startRef = useRef(start);
  startRef.current = start;
  useLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    if (ready && !placed.current) {
      placed.current = true;
      anchor.current = startRef.current;
    }
    el.scrollLeft = anchor.current * pitch;
    let frame = 0;
    const read = () => {
      frame = 0;
      if (el.clientWidth === 0) return;
      const next = stagesInView(el.scrollLeft, el.clientWidth, { pitch, card }, count);
      setView((v) => (v.first === next.first && v.last === next.last ? v : next));
    };
    const onScroll = () => {
      if (el.clientWidth > 0) anchor.current = Math.round(el.scrollLeft / pitch);
      if (frame === 0) frame = requestAnimationFrame(read);
    };
    read();
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", onScroll);
    };
  }, [root, pitch, card, count, ready]);

  const goTo = useCallback(
    (stage: number) => root.current?.scrollTo?.({ left: stage * pitch, behavior: motion() }),
    [root, pitch],
  );
  const goBeside = useCallback(
    (stage: number, covered: number) => {
      const el = root.current;
      if (!el) return;
      const right = el.getBoundingClientRect().right;
      const free = el.clientWidth - Math.max(0, right - (window.innerWidth - covered));
      const lead = stage > 0 && free >= pitch * 2 - 20 ? stage - 1 : stage;
      el.scrollTo?.({ left: lead * pitch, behavior: motion() });
    },
    [root, pitch],
  );
  return { view, goTo, goBeside };
}

/** Mantém à vista, na faixa de etapas, o item `index`, sem mexer na rolagem da página. */
export function useKeepInView(root: RefObject<HTMLElement | null>, index: number) {
  useEffect(() => {
    const box = root.current;
    const item = box?.querySelector<HTMLElement>(`[data-index="${index}"]`);
    if (!box || !item || box.scrollWidth <= box.clientWidth) return;
    const left = item.offsetLeft + item.offsetWidth / 2 - box.clientWidth / 2;
    box.scrollTo?.({ left, behavior: motion() });
  }, [root, index]);
}
