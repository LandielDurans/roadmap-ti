// Navegação de uma área: rótulos e ícones vêm de `area.tabs`; aqui fica só a ordem.
import type { ViewId } from "@/application/routing/hashRoute";
import type { AreaViewId } from "@/domain/content";

/** Telas da navegação inferior (celular); as demais ficam em "Mais". */
export const BOTTOM_VIEWS: readonly AreaViewId[] = ["inicio", "roadmap", "projetos", "plano"];
export const MORE_VIEWS: readonly AreaViewId[] = ["trilhas", "carreira", "glossario"];

export const SITE_TITLES: Record<"escolha" | "sobre", string> = {
  escolha: "Escolha seu roadmap",
  sobre: "Sobre e como usar",
};

/** Tela a manter ao trocar de área; fora de uma área (escolha, Sobre) abre a página inicial. */
export function viewToKeep(current: ViewId): AreaViewId {
  return current === "escolha" || current === "sobre" ? "inicio" : current;
}
