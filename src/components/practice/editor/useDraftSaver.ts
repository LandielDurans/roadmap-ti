"use client";
import { useCallback, useEffect, useRef } from "react";

/** Guarda o rascunho um instante depois da última tecla, e na hora de sair da página. */
export function useDraftSaver(onDraft: (draft: string) => void) {
  const pending = useRef<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const save = useRef(onDraft);
  save.current = onDraft;

  const flush = useCallback(() => {
    clearTimeout(timer.current);
    if (pending.current === null) return;
    const text = pending.current;
    pending.current = null;
    save.current(text);
  }, []);
  const later = useCallback(
    (text: string) => {
      pending.current = text;
      clearTimeout(timer.current);
      timer.current = setTimeout(flush, 400);
    },
    [flush],
  );
  useEffect(() => {
    // Na captura: roda antes de quem grava tudo ao esconder a página.
    addEventListener("pagehide", flush, true);
    document.addEventListener("visibilitychange", flush, true);
    return () => {
      removeEventListener("pagehide", flush, true);
      document.removeEventListener("visibilitychange", flush, true);
      flush();
    };
  }, [flush]);
  return { later, flush };
}
