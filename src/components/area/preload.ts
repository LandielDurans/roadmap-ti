// Adianta downloads: a pessoa aponta para um link e o conteúdo já está a caminho quando ela clica.
import {
  parseHash,
  type Route,
  type RouteLookup,
  routeLookup,
} from "@/application/routing/hashRoute";
import { hasLesson, loadLesson } from "@/content/lessons";
import type { AreaId } from "@/domain/ids";
import type { SiteIndex } from "@/domain/site-index";
import { openArea } from "./openArea";

/** Se falhar, quem avisa é a tela que precisar da área. */
function preloadArea(area: AreaId): void {
  openArea(area).catch(() => {});
}

const areaOf = (r: Route) => ("area" in r ? r.area : null);

/** Link direto: área e aula são pedidas juntas, antes de a página responder ao toque. */
export function preloadAddress(site: SiteIndex): void {
  if (typeof window === "undefined") return;
  let hash = "";
  try {
    hash = window.location.hash;
  } catch {
    return; // ambiente restrito: a rota abre a área quando a página montar
  }
  const route = parseHash(hash, routeLookup(site));
  const area = areaOf(route);
  if (area) preloadArea(area);
  if ("topicId" in route && hasLesson(route.topicId)) {
    const phase = site.topics.find((t) => t.id === route.topicId)?.phase;
    if (phase) loadLesson(route.topicId, phase).catch(() => {}); // quem avisa é a página do tópico
  }
}

/** Pede a área quando o navegador estiver sem nada para fazer. Devolve como desistir. */
export function preloadWhenIdle(area: AreaId): () => void {
  // O Safari só ganhou `requestIdleCallback` há pouco.
  if (typeof window.requestIdleCallback !== "function") {
    const timer = setTimeout(() => preloadArea(area), 1500);
    return () => clearTimeout(timer);
  }
  const id = window.requestIdleCallback(() => preloadArea(area));
  return () => window.cancelIdleCallback(id);
}

/** Menos que isto é passagem, não intenção. */
const DWELL_MS = 150;

/**
 * Pede a área do link interno em que o ponteiro ou o foco parar. Dedo não conta: ele passa por cima
 * dos links ao rolar a página. Devolve como parar.
 */
export function preloadOnIntent(lookup: RouteLookup): () => void {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const onIntent = (e: Event) => {
    clearTimeout(timer);
    if ("pointerType" in e && e.pointerType === "touch") return;
    const link = e.target instanceof Element ? e.target.closest('a[href^="#"]') : null;
    const area = link && areaOf(parseHash(link.getAttribute("href") ?? "", lookup));
    if (area) timer = setTimeout(() => preloadArea(area), DWELL_MS);
  };
  document.addEventListener("pointerover", onIntent, { passive: true });
  document.addEventListener("focusin", onIntent);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("pointerover", onIntent);
    document.removeEventListener("focusin", onIntent);
  };
}
