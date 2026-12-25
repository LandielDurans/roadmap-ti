"use client";
import { type RefObject, useCallback, useEffect, useRef, useState } from "react";

/** Largura real do elemento, para desenhar gráfico em pixels e o texto nunca encolher. */
export function useWidth(ref: RefObject<HTMLElement | null>, fallback = 320): number {
  const [width, setWidth] = useState(fallback);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const seen = new ResizeObserver(([entry]) => {
      const w = Math.round(entry?.contentRect.width ?? 0);
      if (w > 0) setWidth(w);
    });
    seen.observe(el);
    return () => seen.disconnect();
  }, [ref]);
  return width;
}

/**
 * Salva o rascunho pouco depois da última mudança, e ao sair da tela. `current` é o rascunho do que
 * está na tela: salvar o mesmo não conta, porque a moldura libera "Ver solução" ao primeiro rascunho.
 */
export function useDraft(
  onDraft: (draft: string) => void,
  current: string,
): (draft: string) => void {
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const latest = useRef({ onDraft, current });
  useEffect(() => {
    latest.current = { onDraft, current };
  }, [onDraft, current]);
  const flush = useCallback(() => {
    clearTimeout(timer.current);
    if (pending.current !== null) latest.current.onDraft(pending.current);
    pending.current = null;
  }, []);
  useEffect(() => flush, [flush]);
  return useCallback(
    (draft: string) => {
      if (draft === latest.current.current) return;
      pending.current = draft;
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, 300);
    },
    [flush],
  );
}

/** Repete `text` só depois que ele para de mudar: o leitor de tela não lê cada passo do controle. */
export function useSettled(text: string, ms = 700): string {
  const [settled, setSettled] = useState("");
  useEffect(() => {
    const t = setTimeout(() => setSettled(text), ms);
    return () => clearTimeout(t);
  }, [text, ms]);
  return settled;
}

export function readDraft(draft: string | null): unknown {
  if (draft === null) return null;
  try {
    return JSON.parse(draft);
  } catch {
    // Rascunho estragado não pode impedir a pessoa de estudar: começa do zero.
    return null;
  }
}
