// Contas sobre a identidade das áreas (o que cada uma declara está em `visual.ts`).
import type { Phase, Project } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import type { PhaseLayer } from "./visual";

type Layers = readonly PhaseLayer[] | undefined;

const COMPACT_LABEL: Partial<Record<AreaId, string>> = { ia: "IA" };
/** Rótulo para colunas de ~60px (barra inferior e seletor de área no celular). */
export function compactLabel(area: { id: AreaId; short: string }): string {
  return COMPACT_LABEL[area.id] ?? area.short;
}

/** Camada de uma fase, ou null nas áreas que não dividem as fases em camadas. */
export function phaseLayer(layers: Layers, phase: Pick<Phase, "order">): PhaseLayer | null {
  return layers?.find((l) => phase.order >= l.from && phase.order <= l.to) ?? null;
}

/** Fases na ordem, agrupadas por camada. Sem camadas, um grupo só. */
export function groupByLayer(
  layers: Layers,
  phases: readonly Phase[],
): { layer: PhaseLayer | null; phases: Phase[] }[] {
  const groups: { layer: PhaseLayer | null; phases: Phase[] }[] = [];
  for (const p of phases) {
    const layer = phaseLayer(layers, p);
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
