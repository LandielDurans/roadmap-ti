"use client";
import { type RefObject, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { loadLesson } from "@/content/lessons";
import type { Topic } from "@/domain/content";
import type { Lesson } from "@/domain/lesson";
import { prefersReducedMotion } from "@/infrastructure/browser/environment";
import type { Box } from "./diagrams/flow";

export type LessonState =
  | { status: "carregando" }
  | { status: "sem-aula" }
  | { status: "erro"; retry: () => void }
  | { status: "pronta"; lesson: Lesson };

/** Baixa a aula do tópico. Use com `key={topic.id}`: o estado é de um tópico só. */
export function useLesson(topic: Topic, available: boolean): LessonState {
  const [state, setState] = useState<LessonState>({
    status: available ? "carregando" : "sem-aula",
  });
  const [attempt, setAttempt] = useState(0);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` existe para repetir a busca
  useEffect(() => {
    if (!available) return;
    let alive = true;
    loadLesson(topic.id, topic.phase).then(
      (lesson) => {
        if (alive) setState(lesson ? { status: "pronta", lesson } : { status: "sem-aula" });
      },
      () => {
        if (!alive) return;
        const retry = () => {
          setState({ status: "carregando" });
          setAttempt((n) => n + 1);
        };
        setState({ status: "erro", retry });
      },
    );
    return () => {
      alive = false;
    };
  }, [topic.id, topic.phase, available, attempt]);
  return state;
}

/**
 * Marca `data-in="false"` até o elemento entrar na tela, e então `"true"`. Sem observador, com
 * movimento reduzido ou já visível, nada é escondido.
 */
export function useReveal<T extends HTMLElement>(): RefObject<T | null> {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || prefersReducedMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight * 0.85) return;
    el.dataset.in = "false";
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        el.dataset.in = "true";
        io.disconnect();
      },
      { rootMargin: "0px 0px -18% 0px" },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      delete el.dataset.in;
    };
  }, []);
  return ref;
}

/** Largura do elemento em px; 0 antes de medir (e fora do navegador). */
export function useWidth<T extends HTMLElement>(): [RefObject<T | null>, number] {
  const ref = useRef<T>(null);
  const [width, setWidth] = useState(0);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const measure = () => setWidth(Math.round(el.clientWidth));
    measure();
    if (typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(measure);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  return [ref, width];
}

export interface Measured {
  w: number;
  h: number;
  boxes: ReadonlyMap<string, Box>;
}

/** Posição de cada `[data-box]` dentro do elemento, refeita quando algo muda de tamanho. */
export function useBoxes<T extends HTMLElement>(
  ref: RefObject<T | null>,
  layoutKey: string,
): Measured | null {
  const [m, setM] = useState<Measured | null>(null);
  const read = useCallback(() => {
    const el = ref.current;
    if (!el) return;
    const base = el.getBoundingClientRect();
    if (base.width === 0) return;
    const boxes = new Map<string, Box>();
    for (const node of el.querySelectorAll<HTMLElement>("[data-box]")) {
      // Caminha pelos offsets: a animação de entrada desloca o retângulo visível, não o layout.
      let [x, y] = [0, 0];
      let at: HTMLElement | null = node;
      while (at && at !== el) {
        x += at.offsetLeft;
        y += at.offsetTop;
        at = at.offsetParent as HTMLElement | null;
      }
      boxes.set(node.dataset.box ?? "", { x, y, w: node.offsetWidth, h: node.offsetHeight });
    }
    setM({ w: el.clientWidth, h: el.clientHeight, boxes });
  }, [ref]);
  // biome-ignore lint/correctness/useExhaustiveDependencies: `layoutKey` muda quando a disposição muda
  useLayoutEffect(() => {
    read();
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(read);
    ro.observe(el);
    for (const node of el.querySelectorAll("[data-box]")) ro.observe(node);
    return () => ro.disconnect();
  }, [read, layoutKey, ref]);
  return m;
}
