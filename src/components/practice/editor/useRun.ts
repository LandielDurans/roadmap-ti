"use client";
import { useCallback, useEffect, useRef, useState } from "react";

export type Action = "executar" | "verificar";

/**
 * Uma execução por vez. "Parar" responde na hora mesmo se o motor demorar a obedecer, e o
 * resultado que chegar depois é ignorado.
 */
export function useRun<R>() {
  const [busy, setBusy] = useState<Action | null>(null);
  const current = useRef<AbortController | null>(null);
  useEffect(() => () => current.current?.abort(), []);

  const start = useCallback(
    async (action: Action, work: (signal: AbortSignal) => Promise<R>): Promise<R | "parou"> => {
      if (current.current) return "parou";
      const control = new AbortController();
      current.current = control;
      setBusy(action);
      const stopped = new Promise<"parou">((resolve) =>
        control.signal.addEventListener("abort", () => resolve("parou")),
      );
      try {
        return await Promise.race([work(control.signal), stopped]);
      } finally {
        if (current.current === control) current.current = null;
        setBusy(null);
      }
    },
    [],
  );
  const stop = useCallback(() => current.current?.abort(), []);
  return { busy, start, stop };
}
