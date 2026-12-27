"use client";
// Voltar do navegador devolve a pessoa ao mesmo ponto da lista (ou da aula), com o foco no link que
// ela abriu. Um clique em link é navegação nova e começa do topo.
import { useEffect, useMemo, useRef } from "react";

export interface Place {
  y: number;
  el: HTMLElement | null;
}

/**
 * O link que a pessoa abriu, na tela de volta. Trocar de tela a desmonta, e na volta o link é outro
 * elemento com o mesmo endereço. Só vale para link do conteúdo: menu e painel não contam.
 */
export function linkAgain(main: HTMLElement | null, el: HTMLElement | null): HTMLElement | null {
  if (!main || !el) return null;
  if (el.isConnected) return main.contains(el) ? el : null;
  const href = el.getAttribute("href");
  if (!href || !cameFromMain.has(el)) return null;
  const same = [...main.querySelectorAll<HTMLElement>("a[href]")].filter(
    (a) => a.getAttribute("href") === href && !a.closest("[hidden]"),
  );
  // Dois links para o mesmo lugar: fica o de mesmo texto.
  return same.find((a) => a.textContent === el.textContent) ?? same[0] ?? null;
}
/** Depois de desmontado, o elemento não diz mais onde estava: anota-se no clique e ao sair da tela. */
const cameFromMain = new WeakSet<HTMLElement>();

const hashNow = () => {
  try {
    return window.location.hash;
  } catch {
    return "";
  }
};
const focused = () =>
  document.activeElement instanceof HTMLElement ? document.activeElement : null;

const HOLD_MS = 150;
const TAKEOVER = ["wheel", "touchstart", "pointerdown", "keydown"] as const;

/**
 * Leva a rolagem a `y` e a segura por alguns quadros. Ao reaparecer, uma tela escondida refaz os
 * efeitos de quando abriu (o mapa, por exemplo, rola até o painel da fase) e tiraria a pessoa do
 * lugar. Qualquer gesto dela encerra na hora. Devolve como desistir.
 */
export function holdScroll(y: number): () => void {
  window.scrollTo({ top: y });
  if (y <= 0) return () => {};
  const until = performance.now() + HOLD_MS;
  let frame = 0;
  let held = true;
  const stop = () => {
    held = false;
    cancelAnimationFrame(frame);
    for (const t of TAKEOVER) window.removeEventListener(t, stop, true);
  };
  const again = () => {
    if (Math.abs(window.scrollY - y) > 1) window.scrollTo({ top: y });
    if (performance.now() > until) stop();
    else frame = requestAnimationFrame(again);
  };
  for (const t of TAKEOVER) window.addEventListener(t, stop, { capture: true, passive: true });
  // Depois dos efeitos da tela: no mesmo quadro, a nossa rolagem é a última e nada pisca.
  queueMicrotask(() => {
    if (held) frame = requestAnimationFrame(again);
  });
  return stop;
}

export interface ScrollMemory {
  /** Lugar a devolver depois da última troca de tela; consome o valor. */
  take(): Place | null;
  /** A próxima ida a este hash é navegação nova (busca, botão). */
  visit(hash: string): void;
  /**
   * A próxima troca é uma volta, mesmo que tenha começado num clique. `to` pode ser outro endereço da
   * mesma tela (`#roadmap` e `#hardware-roadmap`): o lugar guardado vale para os dois.
   */
  goingBack(from: string, to: string): void;
}

export function useScrollMemory(): ScrollMemory {
  const saved = useRef(new Map<string, Place>());
  const pending = useRef<{ hash: string; el: HTMLElement | null } | null>(null);
  const restore = useRef<Place | null>(null);
  const sync = useRef<() => void>(() => {});

  useEffect(() => {
    let here = hashNow();
    let y = window.scrollY;
    // Guardada a cada rolagem: na volta, o navegador já mexeu na página quando o evento chega.
    const onScroll = () => {
      if (hashNow() === here) y = window.scrollY;
    };
    const onClick = (e: MouseEvent) => {
      const a = e.target instanceof Element ? e.target.closest<HTMLElement>('a[href^="#"]') : null;
      if (a?.closest("main")) cameFromMain.add(a);
      // Quem acaba de rolar e já clica sai antes de a rolagem avisar.
      y = window.scrollY;
      pending.current = a ? { hash: a.getAttribute("href") ?? "", el: a } : null;
    };
    // O roteador lê o hash a cada renderização, então a tela troca antes de `hashchange`, e o link com o
    // foco sai da página. `popstate` vem antes da troca. `take` também chama esta conferência, que só
    // age uma vez por endereço.
    const onHash = () => {
      const now = hashNow();
      if (now === here) return;
      const nav = pending.current;
      pending.current = null;
      const el = nav?.el ?? focused();
      // Avançar no navegador sai sem clique: vale o link que estava com o foco.
      if (el?.closest("main")) cameFromMain.add(el);
      saved.current.set(here, { y, el });
      restore.current = nav?.hash === now ? null : (saved.current.get(now) ?? null);
      here = now;
      y = window.scrollY;
    };
    const onHashChange = () => {
      onHash();
      // Num link para um trecho da página, o navegador já rolou até ele e não haverá outro aviso.
      y = window.scrollY;
    };
    sync.current = onHash;
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onClick, true);
    window.addEventListener("popstate", onHash, true);
    window.addEventListener("hashchange", onHashChange, true);
    return () => {
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onClick, true);
      window.removeEventListener("popstate", onHash, true);
      window.removeEventListener("hashchange", onHashChange, true);
    };
  }, []);

  return useMemo(
    () => ({
      take() {
        sync.current();
        const place = restore.current;
        restore.current = null;
        return place;
      },
      visit(hash) {
        pending.current = { hash: hash.startsWith("#") ? hash : `#${hash}`, el: focused() };
      },
      goingBack(from, to) {
        pending.current = null;
        const place = saved.current.get(from);
        if (place) saved.current.set(to, place);
      },
    }),
    [],
  );
}
