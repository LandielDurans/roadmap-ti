"use client";
import { useEffect, useReducer, useState } from "react";
import type { AreaId } from "@/domain/ids";
import type { SiteIndex } from "@/domain/site-index";
import { loadTexts, readyTexts } from "./searchPack";

export interface SearchTexts {
  /**
   * Quantas áreas ainda estão sem texto: quando muda, a busca precisa ser refeita. O texto chega pelo
   * arquivo da busca ou por a área ter sido aberta, e o segundo caminho não avisa ninguém.
   */
  missing: number;
  /** Áreas cujo texto ainda está a caminho. */
  waiting: readonly AreaId[];
  /** Áreas em que a busca ficou só nos títulos, porque o texto não chegou. */
  failed: readonly AreaId[];
  retry: () => void;
}

/** Pede o texto de todas as áreas quando `wanted` vira verdadeiro: um pedido por área a cada tentativa. */
export function useSearchTexts(site: SiteIndex, wanted: boolean): SearchTexts {
  const [, arrived] = useReducer((n: number) => n + 1, 0);
  const [attempt, again] = useReducer((n: number) => n + 1, 0);
  const [failed, setFailed] = useState<readonly AreaId[]>([]);
  // `failed` fica fora das dependências de propósito: com ele, duas falhas quase juntas faziam a
  // segunda área ser pedida outra vez sem ninguém tentar de novo.
  // biome-ignore lint/correctness/useExhaustiveDependencies: `attempt` existe para repetir os pedidos
  useEffect(() => {
    if (!wanted) return;
    let alive = true;
    for (const [id, file] of Object.entries(site.searchFiles) as [AreaId, string][]) {
      if (readyTexts(id)) continue;
      loadTexts(id, file).then(
        () => alive && arrived(),
        () => alive && setFailed((f) => (f.includes(id) ? f : [...f, id])),
      );
    }
    return () => {
      alive = false;
    };
  }, [site, wanted, attempt]);
  const missing = site.areas.filter(({ area }) => !readyTexts(area.id)).map(({ area }) => area.id);
  return {
    missing: missing.length,
    waiting: wanted ? missing.filter((id) => !failed.includes(id)) : [],
    failed: missing.filter((id) => failed.includes(id)),
    retry: () => {
      setFailed([]);
      again();
    },
  };
}
