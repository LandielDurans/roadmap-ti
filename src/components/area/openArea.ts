// Abrir uma área exige duas coisas, baixadas em paralelo: o conteúdo dela e, uma vez só, as telas.
import { loadArea, readyArea } from "@/application/content/loadArea";
import type { AreaContent } from "@/domain/content";
import type { AreaId } from "@/domain/ids";

export type Screens = typeof import("./screens");
export interface OpenArea {
  content: AreaContent;
  screens: Screens;
}

let screens: Screens | undefined;
/** Rejeita se a rede falhar; chamar de novo repete. */
export async function loadScreens(): Promise<void> {
  screens ??= await import("./screens");
}

/** Já baixada: a tela abre direto, sem passar por "carregando". */
export function readyToOpen(area: AreaId): OpenArea | undefined {
  const content = readyArea(area);
  return content && screens && { content, screens };
}

export async function openArea(area: AreaId): Promise<void> {
  await Promise.all([loadArea(area), loadScreens()]);
}
