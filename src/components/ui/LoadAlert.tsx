"use client";
// Aviso no lugar de um conteúdo que não chegou. Ele some sozinho (o conteúdo chega, a pessoa repete) com
// o foco num botão dele: sem isto, o teclado volta ao começo da página.
import { type ReactNode, useLayoutEffect, useRef } from "react";

export function LoadAlert({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = ref.current;
    // A limpeza roda antes de o elemento sair da página: ainda dá para saber onde estava o foco.
    return () => {
      if (!el?.contains(document.activeElement)) return;
      let box = el.parentElement;
      while (box && !box.querySelector("[data-view-title]")) box = box.parentElement;
      box?.querySelector<HTMLElement>("[data-view-title]")?.focus({ preventScroll: true });
    };
  }, []);
  return (
    <div ref={ref} role="alert" className="load-error">
      {children}
    </div>
  );
}
