"use client";
import { createContext, type ReactNode, useContext } from "react";
import type { AreaVisual } from "./visual";

const VisualContext = createContext<AreaVisual | null>(null);

/** Desenhos da área aberta. Quem fornece é o AreaGate, junto com o conteúdo. */
export function VisualProvider({ visual, children }: { visual: AreaVisual; children: ReactNode }) {
  return <VisualContext.Provider value={visual}>{children}</VisualContext.Provider>;
}

export function useVisual(): AreaVisual {
  const visual = useContext(VisualContext);
  if (!visual) throw new Error("useVisual() fora de uma área aberta");
  return visual;
}
