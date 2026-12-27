// Abrir uma área exige três coisas, baixadas em paralelo: o conteúdo dela, os desenhos dela e, uma vez
// só, as telas.
import { loadArea, readyArea } from "@/application/content/loadArea";
import { AREA_VISUALS } from "@/components/areas/visuals";
import type { AreaContent } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import type { AreaVisual } from "./visual";

export type Screens = typeof import("./screens");
export interface OpenArea {
  content: AreaContent;
  visual: AreaVisual;
  screens: Screens;
}

let screens: Screens | undefined;
/** Rejeita se a rede falhar; chamar de novo repete. */
export async function loadScreens(): Promise<void> {
  screens ??= await import("./screens");
}

const visuals = new Map<AreaId, AreaVisual>();
/** Como `loadScreens`. */
export async function loadVisual(area: AreaId): Promise<void> {
  if (visuals.has(area)) return;
  const { VISUAL } = await AREA_VISUALS[area]();
  if (!VISUAL) throw new Error(`área sem desenhos: ${area}`);
  visuals.set(area, VISUAL);
}

/** Já baixada: a tela abre direto, sem passar por "carregando". */
export function readyToOpen(area: AreaId): OpenArea | undefined {
  const content = readyArea(area);
  const visual = visuals.get(area);
  return content && visual && screens && { content, visual, screens };
}

export async function openArea(area: AreaId): Promise<void> {
  await Promise.all([loadArea(area), loadVisual(area), loadScreens()]);
}
