// Vocabulário visual das áreas que não é conteúdo (o conteúdo fica em content/areas/<área>/area.ts).
import type { Phase, Project } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import type { TopicStatus } from "@/domain/state";

const COMMON_STATE_LABEL: Record<TopicStatus, string> = {
  todo: "A fazer",
  doing: "Em andamento",
  done: "Concluída",
};
const PHASE_STATE_LABEL: Partial<Record<AreaId, Record<TopicStatus, string>>> = {
  hardware: COMMON_STATE_LABEL,
  backend: { todo: "pendente", doing: "rodando", done: "verde" },
  frontend: { todo: "rascunho", doing: "em edição", done: "publicado" },
  ia: { todo: "Inativa", doing: "Ativando", done: "Ativa" },
  ciber: { todo: "A liberar", doing: "Em curso", done: "Liberado" },
  linux: { todo: "À frente", doing: "No caminho", done: "Atravessada" },
};

/** Estado de uma fase no mapa, nas palavras de cada área. */
export const phaseStateLabel = (area: AreaId, state: TopicStatus): string =>
  (PHASE_STATE_LABEL[area] ?? COMMON_STATE_LABEL)[state];

/**
 * Título que cabe embaixo de uma estação do mapa. Só para as fases de título comprido; o título
 * inteiro aparece ao abrir a fase e é o que o leitor de tela lê. A chave é texto porque uma área nova
 * pode registrar aqui as fases dela.
 */
export const SHORT_TITLE: Readonly<Record<string, string>> = {
  "fase-0": "Base científica",
  "fase-1": "Computação e ferramentas",
  "fase-3": "Por dentro do chip",
  "fase-4": "Firmware bare-metal",
  "fase-5": "Sinais e placas",
  "fase-6": "RTOS e IoT",
  "fase-8": "Qualidade e normas",
  "fase-9": "Edge AI",
  "fase-10": "Carreira",
  "be-fase-0": "Antes do servidor",
  "be-fase-5": "Sistemas distribuídos",
  "be-fase-6": "Nuvem e entrega",
  "be-fase-7": "IA no back-end",
  "be-fase-8": "IA em produção",
  "be-fase-9": "Carreira",
  "fe-fase-6": "Produtos com IA",
  "fe-fase-9": "Portfólio e carreira",
  "ia-fase-1": "Prompt e contexto",
  "ia-fase-3": "Claude Code",
  "ia-fase-4": "API do Claude",
  "ia-fase-9": "Qualidade e produção",
  "ia-fase-11": "A base do modelo",
  "ia-fase-13": "Larga escala",
  "cs-fase-0": "Ética, lei e laboratório",
  "cs-fase-8": "Binários",
  "lx-fase-0": "Terminal",
  "lx-fase-1": "Arquivos e permissões",
  "lx-fase-3": "Processos e pacotes",
  "lx-fase-9": "Contêineres e nuvem",
  "lx-fase-10": "Provas e carreira",
};

export const shortTitle = (phase: Pick<Phase, "id" | "title">): string =>
  SHORT_TITLE[phase.id] ?? phase.title;

const COMPACT_LABEL: Partial<Record<AreaId, string>> = { ia: "IA" };
/** Rótulo para colunas de ~60px (barra inferior e seletor de área no celular). */
export function compactLabel(area: { id: AreaId; short: string }): string {
  return COMPACT_LABEL[area.id] ?? area.short;
}

/** Grupo de fases seguidas, da `from` à `to` (pela ordem da fase). */
export interface PhaseLayer {
  title: string;
  text: string;
  from: number;
  to: number;
}

const PHASE_LAYERS: Partial<Record<AreaId, readonly PhaseLayer[]>> = {
  ia: [
    {
      title: "Usar",
      text: "Pedir com precisão, conferir a resposta e gastar pouco.",
      from: 0,
      to: 3,
    },
    {
      title: "Construir",
      text: "Aplicações com API, busca, RAG, grafos, agentes e avaliação.",
      from: 4,
      to: 10,
    },
    {
      title: "Modelos por dentro",
      text: "Especialização: treinar, comprimir e servir um modelo. Fica fora do escopo essencial do plano.",
      from: 11,
      to: 13,
    },
  ],
};

/** Camada de uma fase, ou null nas áreas que não dividem as fases em camadas. */
export function phaseLayer(area: AreaId, phase: Pick<Phase, "order">): PhaseLayer | null {
  return PHASE_LAYERS[area]?.find((l) => phase.order >= l.from && phase.order <= l.to) ?? null;
}

/** Fases na ordem, agrupadas por camada. Sem camadas, um grupo só. */
export function groupByLayer(
  area: AreaId,
  phases: readonly Phase[],
): { layer: PhaseLayer | null; phases: Phase[] }[] {
  const groups: { layer: PhaseLayer | null; phases: Phase[] }[] = [];
  for (const p of phases) {
    const layer = phaseLayer(area, p);
    const last = groups.at(-1);
    if (last && last.layer === layer) last.phases.push(p);
    else groups.push({ layer, phases: [p] });
  }
  return groups;
}

/** "Console (início)" → nome "Console" e explicação "início" (segunda linha da aba). */
export function splitTabLabel(label: string): { name: string; hint: string | null } {
  const m = /^(.+?)\s*\(([^()]+)\)$/.exec(label);
  return m?.[1] && m[2] ? { name: m[1], hint: m[2] } : { name: label, hint: null };
}

/** Código curto do projeto: "be-p01-cli-de-…" → "P01". */
export function projectCode(project: Pick<Project, "id" | "order">): string {
  const m = /(?:^|-)p(\d{1,3})(?:-|$)/.exec(project.id);
  return `P${(m?.[1] ?? String(project.order)).padStart(2, "0")}`;
}
