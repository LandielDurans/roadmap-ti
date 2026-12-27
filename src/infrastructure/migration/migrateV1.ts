// Migração v1 → v2 (03 §3.3). Função pura, determinística e idempotente; serve também de dry-run.
// Nunca lê relógio, storage, DOM ou Math.random; nunca muta a entrada; nunca põe notas no relatório.
import type { ProgressCatalog } from "@/domain/site-index";
import {
  type AppStateV2,
  createDefaultState,
  NOTES_MAX,
  PACE_MAX,
  PACE_MIN,
  STORAGE_KEY_V1,
  sortedUnique,
  TOPIC_STATUSES,
  type TopicProgress,
  type TopicStatus,
} from "@/domain/state";
import { type ImportIssue, IssueList, joinPath } from "@/infrastructure/transfer/issues";
import { FORBIDDEN_KEYS, isPlainObject, sanitizeJson } from "@/infrastructure/transfer/safeJson";
import {
  LEGACY_CHECKLIST,
  LEGACY_SUBTOPICS,
  LEGACY_TOPICS,
  ORPHAN_PREFIX,
  V1_PACE_DEFAULT,
} from "./legacyMap";

export type { ImportIssue };

export interface MigrationCounts {
  legacyTopicsFound: number;
  topicsWritten: number;
  topicsSkippedDefault: number;
  status: { todo: number; doing: number; done: number };
  checkedSubtopics: number;
  notesCarried: number;
  notesTruncated: number;
  checklistChecked: number;
  orphanedTopics: number;
  orphanedSubtopics: number;
  orphanedChecklist: number;
}

export interface MigrationReport {
  status: "migrado" | "vazio" | "rejeitado";
  sourceKey: string;
  counts: MigrationCounts;
  pace: { found: "ausente" | "valido" | "coagido" | "invalido"; hoursPerWeek: number };
  issues: ImportIssue[];
}

export interface MigrationResult {
  state: AppStateV2 | null;
  report: MigrationReport;
}

export interface MigrateOptions {
  sourceKey?: string;
  priorIssues?: readonly ImportIssue[];
}

const LEGACY_TOPIC_RE = /^t([1-9]|1\d|2[0-3])$/;
const LEGACY_ATS_RE = /^ats[1-7]$/;
const ROOT_KEYS = new Set(["pace", "topics", "ats", "version"]);
const TOPIC_KEYS = new Set(["status", "subtopics", "notes"]);

const has = (o: object, k: string) => Object.hasOwn(o, k);
const legacyNumber = (k: string) => Number(k.replace(/\D/g, ""));

function emptyCounts(): MigrationCounts {
  return {
    legacyTopicsFound: 0,
    topicsWritten: 0,
    topicsSkippedDefault: 0,
    status: { todo: 0, doing: 0, done: 0 },
    checkedSubtopics: 0,
    notesCarried: 0,
    notesTruncated: 0,
    checklistChecked: 0,
    orphanedTopics: 0,
    orphanedSubtopics: 0,
    orphanedChecklist: 0,
  };
}

/** Detecção única de estado v1 (usada também por importState). */
export function isV1State(raw: unknown): boolean {
  if (!isPlainObject(raw)) return false;
  if (has(raw, "app")) return false;
  if (has(raw, "version") && raw.version !== 1) return false;
  return isPlainObject(raw.topics);
}

/** Ordena chaves conhecidas (t1..t23 / ats1..ats7) numericamente e as demais por sort(). */
function orderedKeys(obj: Record<string, unknown>, known: RegExp): string[] {
  const keys = Object.keys(obj);
  const a = keys.filter((k) => known.test(k)).sort((x, y) => legacyNumber(x) - legacyNumber(y));
  const b = keys.filter((k) => !known.test(k)).sort();
  return [...a, ...b];
}

/** Trunca em NOTES_MAX unidades UTF-16 sem partir par substituto. */
export function truncateNotes(text: string): { text: string; truncated: boolean } {
  if (text.length <= NOTES_MAX) return { text, truncated: false };
  let end = NOTES_MAX;
  const last = text.charCodeAt(end - 1);
  if (last >= 0xd800 && last <= 0xdbff) end -= 1;
  return { text: text.slice(0, end), truncated: true };
}

function migratePace(raw: Record<string, unknown>, issues: IssueList): MigrationReport["pace"] {
  if (!has(raw, "pace")) return { found: "ausente", hoursPerWeek: V1_PACE_DEFAULT };
  const v = raw.pace;
  let n: number | null = null;
  let coerced = false;
  if (typeof v === "number") {
    if (!Number.isFinite(v)) {
      issues.add("pace", "tipo_invalido");
      return { found: "invalido", hoursPerWeek: V1_PACE_DEFAULT };
    }
    n = v;
  } else if (typeof v === "string" && /^\s*\d+(?:\.\d+)?\s*$/.test(v)) {
    n = Number(v.trim());
    coerced = true;
  } else {
    issues.add("pace", "tipo_invalido");
    return { found: "invalido", hoursPerWeek: V1_PACE_DEFAULT };
  }
  const r = Math.round(n);
  if (r < PACE_MIN || r > PACE_MAX) {
    issues.add("pace", "fora_do_dominio");
    return { found: "invalido", hoursPerWeek: V1_PACE_DEFAULT };
  }
  if (coerced || r !== n) {
    issues.add("pace", "tipo_invalido");
    return { found: "coagido", hoursPerWeek: r };
  }
  return { found: "valido", hoursPerWeek: r };
}

function rejected(
  sourceKey: string,
  issues: IssueList,
  path: string,
  code: "nao_objeto" | "formato_desconhecido",
): MigrationResult {
  issues.add(path, code, "erro");
  return {
    state: null,
    report: {
      status: "rejeitado",
      sourceKey,
      counts: emptyCounts(),
      pace: { found: "ausente", hoursPerWeek: V1_PACE_DEFAULT },
      issues: issues.items.filter((i) => i.severity === "erro"),
    },
  };
}

export function migrateV1(
  raw: unknown,
  content: ProgressCatalog,
  now: string,
  opts: MigrateOptions = {},
): MigrationResult {
  const sourceKey = opts.sourceKey ?? STORAGE_KEY_V1;
  const issues = new IssueList(opts.priorIssues ?? []);

  // 1–2) Estrutura raiz
  if (!isPlainObject(raw)) return rejected(sourceKey, new IssueList(), "$", "nao_objeto");
  if (has(raw, "app")) return rejected(sourceKey, new IssueList(), "app", "formato_desconhecido");
  if (has(raw, "version") && raw.version !== 1)
    return rejected(sourceKey, new IssueList(), "version", "formato_desconhecido");
  if (!isPlainObject(raw.topics))
    return rejected(sourceKey, new IssueList(), "topics", "formato_desconhecido");

  // 3) Base
  const state = createDefaultState(now);
  const counts = emptyCounts();
  const contentTopics = new Set(content.topics.map((t) => t.id));
  const contentSubtopics = new Set(content.topics.flatMap((t) => t.subtopics.map((s) => s.id)));
  const contentChecklist = new Set(content.checklist.map((c) => c.id));
  const orphanSub = (key: string, value: string) => {
    const list = state.orphaned.subtopics[key] ?? [];
    list.push(value);
    state.orphaned.subtopics[key] = list;
  };
  const sanitize = (v: unknown, path: string) => sanitizeJson(v, path, []);

  // 4) Chaves da raiz
  for (const key of Object.keys(raw).sort()) {
    if (FORBIDDEN_KEYS.has(key)) issues.add(key, "chave_proibida");
    else if (!ROOT_KEYS.has(key)) issues.add(key, "id_desconhecido");
  }

  // 5) Ritmo
  const pace = migratePace(raw, issues);
  state.plan.hoursPerWeek = pace.hoursPerWeek;

  // 6) Tópicos
  const topics = raw.topics as Record<string, unknown>;
  for (const key of orderedKeys(topics, LEGACY_TOPIC_RE)) {
    const path = joinPath("topics", key);
    if (FORBIDDEN_KEYS.has(key)) {
      issues.add(path, "chave_proibida");
      continue;
    }
    const value = topics[key];
    const legacy = LEGACY_TOPIC_RE.test(key) ? LEGACY_TOPICS.get(key) : undefined;
    if (!legacy) {
      state.orphaned.topics[ORPHAN_PREFIX + key] = sanitize(value, path);
      issues.add(path, "id_desconhecido");
      continue;
    }
    counts.legacyTopicsFound++;
    if (!isPlainObject(value)) {
      state.orphaned.topics[ORPHAN_PREFIX + key] = sanitize(value, path);
      issues.add(path, "tipo_invalido");
      continue;
    }

    // chaves internas (D14)
    for (const inner of Object.keys(value).sort()) {
      if (FORBIDDEN_KEYS.has(inner)) issues.add(joinPath(path, inner), "chave_proibida");
      else if (!TOPIC_KEYS.has(inner)) issues.add(joinPath(path, inner), "id_desconhecido");
    }

    // status (D10)
    let status: TopicStatus = "todo";
    if (!has(value, "status")) issues.add(joinPath(path, "status"), "tipo_invalido");
    else if (typeof value.status === "string") {
      if ((TOPIC_STATUSES as readonly string[]).includes(value.status))
        status = value.status as TopicStatus;
      else issues.add(joinPath(path, "status"), "fora_do_dominio");
    } else issues.add(joinPath(path, "status"), "tipo_invalido");

    // subtópicos (D4, D5, D11)
    const byTopic = new Map<string, string[]>();
    const subPath = joinPath(path, "subtopics");
    const subs = has(value, "subtopics") ? value.subtopics : undefined;
    if (!Array.isArray(subs)) {
      issues.add(subPath, "tipo_invalido");
      if (subs !== undefined && subs !== null) {
        state.orphaned.topics[`${ORPHAN_PREFIX}${key}.subtopics`] = sanitize(subs, subPath);
      }
    } else {
      const targets = LEGACY_SUBTOPICS.get(key) ?? [];
      subs.forEach((item, i) => {
        const itemPath = joinPath(subPath, i);
        if (typeof item !== "boolean") issues.add(itemPath, "tipo_invalido");
        if (!item) return;
        if (i >= legacy.count) {
          orphanSub(ORPHAN_PREFIX + key, `${key}#${i}`);
          issues.add(itemPath, "id_desconhecido");
          return;
        }
        const target = targets[i];
        if (!target) return;
        if (!contentSubtopics.has(target.subtopicId) || !contentTopics.has(target.topicId)) {
          orphanSub(target.topicId, target.subtopicId);
          issues.add(itemPath, "id_desconhecido");
          return;
        }
        const list = byTopic.get(target.topicId) ?? [];
        list.push(target.subtopicId);
        byTopic.set(target.topicId, list);
      });
    }

    // notas (D12)
    let notes = "";
    const notesPath = joinPath(path, "notes");
    if (has(value, "notes")) {
      const n = value.notes;
      if (typeof n === "string") {
        const t = truncateNotes(n);
        notes = t.text;
        if (t.truncated) {
          counts.notesTruncated++;
          issues.add(notesPath, "texto_longo_truncado");
        }
      } else if ((typeof n === "number" && Number.isFinite(n) && n !== 0) || n === true) {
        notes = String(n);
        issues.add(notesPath, "tipo_invalido");
      } else if (isPlainObject(n) || Array.isArray(n)) {
        state.orphaned.topics[`${ORPHAN_PREFIX}${key}.notes`] = sanitize(n, notesPath);
        issues.add(notesPath, "tipo_invalido");
      } else {
        issues.add(notesPath, "tipo_invalido");
      }
    }

    // entrada do sucessor primário (D13)
    const primary = legacy.topicId;
    const writeEntry = (topicId: string, entry: Omit<TopicProgress, "updatedAt">) => {
      state.topics[topicId] = { ...entry, checked: sortedUnique(entry.checked), updatedAt: now };
    };
    const primaryChecked = byTopic.get(primary) ?? [];
    if (status !== "todo" || primaryChecked.length > 0 || notes !== "") {
      if (contentTopics.has(primary)) {
        writeEntry(primary, { status, checked: primaryChecked, notes });
      } else {
        state.orphaned.topics[ORPHAN_PREFIX + key] = sanitize(value, path);
        issues.add(path, "id_desconhecido");
      }
    } else {
      counts.topicsSkippedDefault++;
    }
    // destinos secundários (só t17, D1)
    for (const [topicId, ids] of byTopic) {
      if (topicId === primary || ids.length === 0) continue;
      writeEntry(topicId, { status: "doing", checked: ids, notes: "" });
    }
  }

  // 8) Checklist ATS
  if (has(raw, "ats")) {
    const ats = raw.ats;
    if (!isPlainObject(ats)) issues.add("ats", "tipo_invalido");
    else {
      for (const key of orderedKeys(ats, LEGACY_ATS_RE)) {
        const path = joinPath("ats", key);
        if (FORBIDDEN_KEYS.has(key)) {
          issues.add(path, "chave_proibida");
          continue;
        }
        const v = ats[key];
        if ((LEGACY_CHECKLIST as readonly string[]).includes(key)) {
          if (typeof v !== "boolean") issues.add(path, "tipo_invalido");
          if (!v) continue;
          if (contentChecklist.has(key)) state.checklist[key] = true;
          else {
            state.orphaned.checklist[ORPHAN_PREFIX + key] = true;
            issues.add(path, "id_desconhecido");
          }
        } else {
          state.orphaned.checklist[ORPHAN_PREFIX + key] = Boolean(v);
          issues.add(path, "id_desconhecido");
        }
      }
    }
  }

  // 9) Contagens e relatório
  for (const entry of Object.values(state.topics)) {
    counts.topicsWritten++;
    counts.status[entry.status]++;
    counts.checkedSubtopics += entry.checked.length;
    if (entry.notes !== "") counts.notesCarried++;
  }
  counts.checklistChecked = Object.values(state.checklist).filter(Boolean).length;
  counts.orphanedTopics = Object.keys(state.orphaned.topics).length;
  counts.orphanedSubtopics = Object.values(state.orphaned.subtopics).reduce(
    (s, l) => s + l.length,
    0,
  );
  counts.orphanedChecklist = Object.keys(state.orphaned.checklist).length;

  const orphanedTotal = counts.orphanedTopics + counts.orphanedSubtopics + counts.orphanedChecklist;
  const status: MigrationReport["status"] =
    counts.topicsWritten === 0 && counts.checklistChecked === 0 && orphanedTotal === 0
      ? "vazio"
      : "migrado";
  const issueList = issues.items;
  state.migratedFrom = {
    version: 1,
    at: now,
    sourceKey,
    report: {
      mapped: counts.topicsWritten + counts.checklistChecked,
      orphaned: orphanedTotal,
      warnings: issueList.length,
    },
  };
  return { state, report: { status, sourceKey, counts, pace, issues: issueList } };
}
