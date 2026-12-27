// Importação de progresso (02 §3.3, 03 §3.5): envelope v2, v2 bruto ou v1 (delegado a migrateV1).
import type { ProgressCatalog } from "@/domain/site-index";
import type { AppStateV2 } from "@/domain/state";
import { isV1State, migrateV1 } from "@/infrastructure/migration/migrateV1";
import { type ImportIssue, type ImportIssueCode, makeIssue } from "./issues";
import { isPlainObject, parseJsonSafe } from "./safeJson";
import { validateState } from "./validateState";

export type { ImportIssue, ImportIssueCode };

export interface ImportSummary {
  topicsWithProgress: number;
  checkedSubtopics: number;
  notes: number;
  checklist: number;
}

export type ImportResult =
  | {
      ok: true;
      source: "v2-envelope" | "v2-bruto" | "v1";
      state: AppStateV2;
      warnings: ImportIssue[];
      summary: ImportSummary;
    }
  | { ok: false; errors: ImportIssue[] };

export function summarize(state: AppStateV2): ImportSummary {
  const entries = Object.values(state.topics);
  return {
    topicsWithProgress: entries.length,
    checkedSubtopics: entries.reduce((s, e) => s + e.checked.length, 0),
    notes: entries.filter((e) => e.notes !== "").length,
    checklist: Object.values(state.checklist).filter(Boolean).length,
  };
}

function fromV2(
  value: unknown,
  source: "v2-envelope" | "v2-bruto",
  prior: ImportIssue[],
  content: ProgressCatalog,
  now: string,
): ImportResult {
  const v = validateState(value, content, now);
  if (!v.ok) return { ok: false, errors: v.errors };
  return {
    ok: true,
    source,
    state: v.state,
    warnings: [...prior, ...v.warnings],
    summary: summarize(v.state),
  };
}

/** Interpreta um valor já parseado e sanitizado (usado pela importação e pela reimportação da v1). */
export function importValue(
  value: unknown,
  prior: ImportIssue[],
  content: ProgressCatalog,
  now: string,
  sourceKey = "arquivo-v1",
): ImportResult {
  if (!isPlainObject(value)) return { ok: false, errors: [makeIssue("$", "nao_objeto", "erro")] };
  if (value.app === "roadmap-ti-2026" && value.kind === "progress" && value.version === 2) {
    return fromV2(value.state, "v2-envelope", prior, content, now);
  }
  if (typeof value.version === "number" && value.version > 2) {
    return { ok: false, errors: [makeIssue("version", "versao_nao_suportada", "erro")] };
  }
  if (value.version === 2) return fromV2(value, "v2-bruto", prior, content, now);
  if (isV1State(value)) {
    const { state, report } = migrateV1(value, content, now, { sourceKey, priorIssues: prior });
    if (!state) return { ok: false, errors: report.issues };
    return {
      ok: true,
      source: "v1",
      state,
      warnings: report.issues,
      summary: {
        topicsWithProgress: report.counts.topicsWritten,
        checkedSubtopics: report.counts.checkedSubtopics,
        notes: report.counts.notesCarried,
        checklist: report.counts.checklistChecked,
      },
    };
  }
  return { ok: false, errors: [makeIssue("$", "formato_desconhecido", "erro")] };
}

export function importState(raw: string, content: ProgressCatalog, now: string): ImportResult {
  const parsed = parseJsonSafe(raw);
  if (!parsed.ok) return { ok: false, errors: [parsed.issue] };
  return importValue(parsed.value, parsed.issues, content, now);
}
