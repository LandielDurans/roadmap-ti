"use client";
import { useEffect, useReducer, useState } from "react";
import type { AreaId } from "@/domain/ids";
import { type OpenArea, openArea, readyToOpen } from "./openArea";

export type AreaLoad =
  | { status: "carregando" }
  | { status: "erro"; retry: () => void }
  | ({ status: "pronta" } & OpenArea);

/** Baixa o que a área precisa; se já chegou, a primeira renderização sai pronta. */
export function useArea(id: AreaId): AreaLoad {
  const [failed, setFailed] = useState<AreaId | null>(null);
  const [, arrived] = useReducer((n: number) => n + 1, 0);
  const ready = readyToOpen(id);
  const waiting = !ready && failed !== id;
  useEffect(() => {
    if (!waiting) return;
    let alive = true;
    openArea(id).then(
      () => alive && arrived(),
      () => alive && setFailed(id),
    );
    return () => {
      alive = false;
    };
  }, [id, waiting]);
  if (ready) return { status: "pronta", ...ready };
  if (failed === id) return { status: "erro", retry: () => setFailed(null) };
  return { status: "carregando" };
}
