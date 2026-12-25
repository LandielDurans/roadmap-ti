// Exportação: envelope v2 (02 §3.3). Sem efeitos: o download/cópia fica em infrastructure/browser.
import type { AppStateV2 } from "@/domain/state";
import { toSavedForm } from "./savedForm";

export interface ExportEnvelopeV2 {
  app: "roadmap-ti-2026";
  kind: "progress";
  version: 2;
  exportedAt: string;
  contentRevision: string;
  state: AppStateV2;
}

export function buildEnvelope(
  state: AppStateV2,
  now: string,
  contentRevision: string,
): ExportEnvelopeV2 {
  return {
    app: "roadmap-ti-2026",
    kind: "progress",
    version: 2,
    exportedAt: now,
    contentRevision,
    state: toSavedForm(state),
  };
}

export function exportStateJson(state: AppStateV2, now: string, contentRevision: string): string {
  return JSON.stringify(buildEnvelope(state, now, contentRevision), null, 2);
}

export function exportFileName(now: string): string {
  return `roadmap-ti-2026-progresso-${now.slice(0, 10)}.json`;
}
