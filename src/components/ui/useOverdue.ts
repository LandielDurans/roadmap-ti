"use client";
import { useEffect, useState } from "react";

/** Em 4G lento uma área chega em uns 6 s; daqui em diante é hora de dar uma saída à pessoa. */
export const OVERDUE_MS = 20_000;

/**
 * Verdadeiro quando a espera por `key` passou do razoável. Um download pode não terminar nem falhar
 * (conexão parada; servidor que responde 200 com outra página), e aí nenhum erro chega.
 */
export function useOverdue(waiting: boolean, key: string): boolean {
  const [late, setLate] = useState<string | null>(null);
  useEffect(() => {
    if (!waiting) return;
    const timer = setTimeout(() => setLate(key), OVERDUE_MS);
    return () => {
      clearTimeout(timer);
      setLate(null);
    };
  }, [waiting, key]);
  return waiting && late === key;
}
