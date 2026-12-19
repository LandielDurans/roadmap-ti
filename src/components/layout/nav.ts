import type { ViewId } from "@/application/routing/hashRoute";

export interface NavItem {
  view: ViewId;
  label: string;
  short: string;
  icon: string;
}

export const NAV_ITEMS: NavItem[] = [
  { view: "inicio", label: "Início", short: "Início", icon: "house" },
  { view: "roadmap", label: "Roadmap", short: "Roadmap", icon: "map" },
  { view: "trilhas", label: "Trilhas", short: "Trilhas", icon: "route" },
  { view: "projetos", label: "Projetos", short: "Projetos", icon: "projects" },
  { view: "carreira", label: "Carreira & Entrevistas", short: "Carreira", icon: "career" },
  { view: "glossario", label: "Glossário", short: "Glossário", icon: "book" },
  { view: "plano", label: "Plano de estudo", short: "Plano", icon: "calendar" },
  { view: "sobre", label: "Sobre e como usar", short: "Sobre", icon: "info" },
];

export const BOTTOM_VIEWS: ViewId[] = ["inicio", "roadmap", "projetos", "plano"];
export const MORE_VIEWS: ViewId[] = ["trilhas", "carreira", "glossario", "sobre"];
