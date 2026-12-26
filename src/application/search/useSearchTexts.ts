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

/** Pede o texto de todas as áreas quando `wanted` vira verdadeiro. */
export function useSearchTexts(site: SiteIndex, wanted: boolean): SearchTexts {
  const [, arrived] = useReducer((n: number) => n + 1, 0);
  const [failed, setFailed] = useState<readonly AreaId[]>([]);
  const missing = site.areas.filter(({ area }) => !readyTexts(area.id));
  useEffect(() => {
    if (!wanted) return;
    let alive = true;
    for (const [id, file] of Object.entries(site.searchFiles) as [AreaId, string][]) {
      if (readyTexts(id) || failed.includes(id)) continue;
      loadTexts(id, file).then(
        () => alive && arrived(),
        () => alive && setFailed((f) => [...f, id]),
      );
    }
    return () => {
      alive = false;
    };
  }, [site, wanted, failed]);
  const ids = missing.map(({ area }) => area.id);
  return {
    missing: missing.length,
    waiting: wanted ? ids.filter((id) => !failed.includes(id)) : [],
    failed: ids.filter((id) => failed.includes(id)),
    retry: () => setFailed([]),
  };
}
