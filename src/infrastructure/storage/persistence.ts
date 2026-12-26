// Carga, gravação, backup e reimportação (02 §3.3, 03 §3.6). A chave V1 é SOMENTE leitura.
import type { ProgressCatalog } from "@/domain/site-index";
import {
  type AppStateV2,
  createDefaultState,
  STORAGE_KEY_DRAFTS,
  STORAGE_KEY_V1,
  STORAGE_KEY_V2,
  STORAGE_KEY_V2_BACKUP,
  STORAGE_KEY_V2_CORRUPT,
} from "@/domain/state";
import { type MigrationReport, migrateV1 } from "@/infrastructure/migration/migrateV1";
import { type ImportResult, importValue } from "@/infrastructure/transfer/importState";
import { parseJsonSafe } from "@/infrastructure/transfer/safeJson";
import { toSavedForm } from "@/infrastructure/transfer/savedForm";
import { validateState } from "@/infrastructure/transfer/validateState";
import type { SafeStorage, StorageResult } from "./safeStorage";

export type PersistenceStatus = "ok" | "memoria" | "erro";

export type LoadNotice =
  | { kind: "migracao-concluida"; counts: MigrationReport["counts"]; warnings: number }
  | { kind: "v2-corrompida" }
  | { kind: "v2-corrompida-recuperada-da-v1" }
  /** A cópia da V2 danificada não pôde ser guardada: gravação suspensa até o usuário liberar. */
  | { kind: "v2-corrompida-sem-copia" }
  | { kind: "v1-ilegivel" };

export interface LoadOutcome {
  state: AppStateV2;
  persistence: PersistenceStatus;
  notices: LoadNotice[];
  /** Verdadeiro se existe a chave v1 (habilita "Trazer progresso da versão anterior"). */
  hasV1: boolean;
  hasBackup: boolean;
  migrateCalled: boolean;
  /**
   * Verdadeiro quando a V2 danificada é a ÚNICA cópia (não conseguimos preservá-la em
   * `_corrupt`): nada pode gravar na V2 até o usuário copiar os dados e liberar (auditoria #2).
   */
  holdWrites?: boolean;
}

export class V1WriteForbiddenError extends Error {
  constructor() {
    super("A chave da v1 é somente leitura.");
    this.name = "V1WriteForbiddenError";
  }
}

/** Única porta de escrita. Guarda absoluta contra escrever/remover a chave v1 (03 §3.1.1). */
export function writeKey(storage: SafeStorage, key: string, value: string): StorageResult<void> {
  if (key === STORAGE_KEY_V1) throw new V1WriteForbiddenError();
  return storage.set(key, value);
}

/**
 * Guarda a V2 danificada no slot `_corrupt` sem nunca apagar uma cópia anterior diferente
 * (uma segunda corrupção não pode destruir a primeira). Falha se o slot estiver ocupado
 * por outro conteúdo ou se a escrita falhar (cota).
 */
export function preserveCorrupt(storage: SafeStorage, raw: string): boolean {
  const existing = storage.get(STORAGE_KEY_V2_CORRUPT);
  if (!existing.ok) return false;
  if (existing.value === raw) return true;
  if (existing.value !== null) return false;
  return writeKey(storage, STORAGE_KEY_V2_CORRUPT, raw).ok;
}

/** Textos brutos danificados recuperáveis pela UI (Sobre → Cópia danificada). */
export function readCorruptCopies(
  storage: SafeStorage,
  includeCurrentV2: boolean,
): { key: string; raw: string }[] {
  const out: { key: string; raw: string }[] = [];
  const c = storage.get(STORAGE_KEY_V2_CORRUPT);
  if (c.ok && typeof c.value === "string") out.push({ key: STORAGE_KEY_V2_CORRUPT, raw: c.value });
  if (includeCurrentV2) {
    const v = storage.get(STORAGE_KEY_V2);
    if (v.ok && typeof v.value === "string" && v.value !== out[0]?.raw)
      out.push({ key: STORAGE_KEY_V2, raw: v.value });
  }
  return out;
}

function readValidV2(
  storage: SafeStorage,
  content: ProgressCatalog,
  now: string,
): AppStateV2 | null | "corrompida" {
  const r = storage.get(STORAGE_KEY_V2);
  if (!r.ok || r.value === null) return null;
  const p = parseJsonSafe(r.value);
  if (!p.ok) return "corrompida";
  const v = validateState(p.value, content, now);
  return v.ok ? v.state : "corrompida";
}

export function loadState(
  storage: SafeStorage,
  content: ProgressCatalog,
  now: string,
): LoadOutcome {
  const base = { hasV1: false, hasBackup: false, migrateCalled: false };
  if (!storage.available) {
    return { ...base, state: createDefaultState(now), persistence: "memoria", notices: [] };
  }
  const hasV1 = (() => {
    const r = storage.get(STORAGE_KEY_V1);
    return r.ok && typeof r.value === "string";
  })();
  const hasBackup = (() => {
    const r = storage.get(STORAGE_KEY_V2_BACKUP);
    return r.ok && typeof r.value === "string";
  })();
  const notices: LoadNotice[] = [];

  const raw2 = storage.get(STORAGE_KEY_V2);
  let corrupted = false;
  if (raw2.ok && typeof raw2.value === "string") {
    const v2 = readValidV2(storage, content, now);
    if (v2 && v2 !== "corrompida") {
      return { state: v2, persistence: "ok", notices, hasV1, hasBackup, migrateCalled: false };
    }
    if (!preserveCorrupt(storage, raw2.value)) {
      // Sem cópia segura: não migrar (gravaria por cima) nem autosalvar. Estado em memória.
      return {
        state: createDefaultState(now),
        persistence: "erro",
        notices: [{ kind: "v2-corrompida-sem-copia" }],
        hasV1,
        hasBackup,
        migrateCalled: false,
        holdWrites: true,
      };
    }
    corrupted = true;
  }

  const r1 = storage.get(STORAGE_KEY_V1);
  if (!r1.ok || typeof r1.value !== "string") {
    if (corrupted) notices.push({ kind: "v2-corrompida" });
    return {
      state: createDefaultState(now),
      persistence: "ok",
      notices,
      hasV1,
      hasBackup,
      migrateCalled: false,
    };
  }
  const p1 = parseJsonSafe(r1.value);
  if (!p1.ok) {
    if (corrupted) notices.push({ kind: "v2-corrompida" });
    notices.push({ kind: "v1-ilegivel" });
    return {
      state: createDefaultState(now),
      persistence: "ok",
      notices,
      hasV1,
      hasBackup,
      migrateCalled: false,
    };
  }
  const { state, report } = migrateV1(p1.value, content, now, { priorIssues: p1.issues });
  if (!state) {
    if (corrupted) notices.push({ kind: "v2-corrompida" });
    notices.push({ kind: "v1-ilegivel" });
    return {
      state: createDefaultState(now),
      persistence: "ok",
      notices,
      hasV1,
      hasBackup,
      migrateCalled: true,
    };
  }
  // Corrida entre abas: se outra aba gravou uma V2 válida enquanto migrávamos, ela vence (S11).
  const again = readValidV2(storage, content, now);
  if (again && again !== "corrompida") {
    return { state: again, persistence: "ok", notices, hasV1, hasBackup, migrateCalled: true };
  }
  const w = saveState(storage, state);
  notices.push(
    corrupted
      ? { kind: "v2-corrompida-recuperada-da-v1" }
      : { kind: "migracao-concluida", counts: report.counts, warnings: report.issues.length },
  );
  return {
    state,
    persistence: w.ok ? "ok" : "erro",
    notices,
    hasV1,
    hasBackup,
    migrateCalled: true,
  };
}

/** Progresso e backup valem mais que rascunho: com o espaço cheio, os rascunhos cedem o lugar. */
function writeProgress(storage: SafeStorage, key: string, text: string): StorageResult<void> {
  const first = writeKey(storage, key, text);
  if (first.ok || first.reason !== "cota") return first;
  const drafts = storage.get(STORAGE_KEY_DRAFTS);
  if (!drafts.ok || drafts.value === null) return first;
  storage.remove(STORAGE_KEY_DRAFTS);
  const second = writeKey(storage, key, text);
  if (!second.ok) storage.set(STORAGE_KEY_DRAFTS, drafts.value);
  return second;
}

export function saveState(storage: SafeStorage, state: AppStateV2): StorageResult<void> {
  return writeProgress(storage, STORAGE_KEY_V2, JSON.stringify(toSavedForm(state)));
}

/** Copia a V2 atual (se houver) para o slot de backup. */
export function backupCurrent(storage: SafeStorage): StorageResult<void> {
  const r = storage.get(STORAGE_KEY_V2);
  if (!r.ok) return r;
  if (r.value === null) return { ok: true, value: undefined };
  return writeProgress(storage, STORAGE_KEY_V2_BACKUP, r.value);
}

/** Substitui o estado (importar/reimportar): backup → grava a nova V2. */
export function replaceState(storage: SafeStorage, state: AppStateV2): StorageResult<void> {
  const b = backupCurrent(storage);
  if (!b.ok && storage.available) return b;
  return saveState(storage, state);
}

/** Reset (D17): backup → grava o padrão. Nunca remove a V2 (senão a v1 seria re-migrada). */
export function resetState(
  storage: SafeStorage,
  now: string,
): { state: AppStateV2; result: StorageResult<void> } {
  const state = createDefaultState(now);
  return { state, result: replaceState(storage, state) };
}

/** Restaurar backup (S14): troca V2 ↔ V2_BACKUP. */
export function restoreBackup(
  storage: SafeStorage,
  content: ProgressCatalog,
  now: string,
): { ok: true; state: AppStateV2 } | { ok: false } {
  const b = storage.get(STORAGE_KEY_V2_BACKUP);
  if (!b.ok || typeof b.value !== "string") return { ok: false };
  const p = parseJsonSafe(b.value);
  if (!p.ok) return { ok: false };
  const v = validateState(p.value, content, now);
  if (!v.ok) return { ok: false };
  const current = storage.get(STORAGE_KEY_V2);
  const w = writeKey(storage, STORAGE_KEY_V2, b.value);
  if (!w.ok) return { ok: false };
  if (current.ok && typeof current.value === "string")
    writeKey(storage, STORAGE_KEY_V2_BACKUP, current.value);
  return { ok: true, state: v.state };
}

/** Prévia (dry-run) de "Trazer progresso da versão anterior" (S12). Não grava nada. */
export function previewV1Reimport(
  storage: SafeStorage,
  content: ProgressCatalog,
  now: string,
): ImportResult | null {
  const r = storage.get(STORAGE_KEY_V1);
  if (!r.ok || typeof r.value !== "string") return null;
  const p = parseJsonSafe(r.value);
  if (!p.ok) return { ok: false, errors: [p.issue] };
  return importValue(p.value, p.issues, content, now, STORAGE_KEY_V1);
}

/** Gravação com debounce (notas não gravam a cada tecla) e flush explícito. */
export function createPersister(
  save: (state: AppStateV2) => StorageResult<void>,
  onResult: (ok: boolean) => void,
  delay = 400,
) {
  let timer: ReturnType<typeof setTimeout> | null = null;
  let pending: AppStateV2 | null = null;
  const flush = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    if (!pending) return;
    const s = pending;
    pending = null;
    onResult(save(s).ok);
  };
  return {
    schedule(state: AppStateV2) {
      pending = state;
      if (timer) clearTimeout(timer);
      timer = setTimeout(flush, delay);
    },
    flush,
    cancel() {
      if (timer) clearTimeout(timer);
      timer = null;
      pending = null;
    },
  };
}
