// Vocabulário visual das áreas que não é conteúdo (o conteúdo fica em content/areas/<área>/area.ts).
import type { Phase, Project } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import type { TopicStatus } from "@/domain/state";

/** Estado de uma fase na linha do tempo, nas palavras de cada área. */
export const PHASE_STATE_LABEL: Record<AreaId, Record<TopicStatus, string>> = {
  hardware: { todo: "A fazer", doing: "Em andamento", done: "Concluída" },
  backend: { todo: "pendente", doing: "rodando", done: "verde" },
  frontend: { todo: "rascunho", doing: "em edição", done: "publicado" },
  ia: { todo: "Inativa", doing: "Ativando", done: "Ativa" },
  ciber: { todo: "A liberar", doing: "Em curso", done: "Liberado" },
  linux: { todo: "À frente", doing: "No caminho", done: "Atravessada" },
};

/** Como ler a linha do tempo, já que a forma muda em cada área. */
export const TIMELINE_HINT: Record<AreaId, string> = {
  hardware: "Comprimento proporcional às horas de cada fase; o preenchimento mostra seu progresso.",
  backend: "Cada bloco é um tópico do estágio e acende conforme você avança.",
  frontend: "Cada quadro é uma fase. A régua tem uma marca por tópico e a cota mostra as horas.",
  ia: "Três camadas: usar, construir e entender por dentro. Cada ponto é um tópico; em telas largas, as linhas ligam cada pré-requisito ao tópico que ele alimenta na fase seguinte.",
  ciber: "Cada degrau é um nível e cada traço, um tópico: conclua todos para liberá-lo.",
  linux: "Cada placa de gelo é uma etapa e cada marca, um tópico. O que você conclui fica firme.",
};

/** Áreas em que a linha do tempo ocupa a largura toda da página inicial. */
export const WIDE_TIMELINE: readonly AreaId[] = ["frontend"];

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
