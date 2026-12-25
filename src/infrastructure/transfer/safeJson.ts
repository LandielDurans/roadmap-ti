// Parse seguro compartilhado (03 §3.4). Único JSON.parse sobre dado de usuário.
import { type ImportIssue, joinPath, makeIssue } from "./issues";

/**
 * Teto de leitura (importação e storage). O localStorage guarda perto de 5 milhões de caracteres,
 * até 3 bytes cada em UTF-8: tudo o que o site consegue gravar tem de caber aqui, ou o progresso
 * seria salvo e depois recusado.
 */
export const MAX_IMPORT_BYTES = 16 * 1024 * 1024;
export const MAX_DEPTH = 32;
export const FORBIDDEN_KEYS: ReadonlySet<string> = new Set([
  "__proto__",
  "constructor",
  "prototype",
]);

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function byteLength(text: string): number {
  return new TextEncoder().encode(text).length;
}

/**
 * Reconstrói o valor descartando __proto__/constructor/prototype em qualquer nível
 * (aviso `chave_proibida` com o caminho exato) e cortando a profundidade em 32.
 * Objetos são recriados como literais comuns: chaves proibidas nunca são atribuídas.
 */
export function sanitizeJson(
  value: unknown,
  path: string,
  issues: ImportIssue[],
  depth = 0,
): unknown {
  if (typeof value !== "object" || value === null) return value;
  if (depth >= MAX_DEPTH) {
    issues.push(makeIssue(path || "$", "tipo_invalido"));
    return undefined;
  }
  if (Array.isArray(value)) {
    return value.map((v, i) => {
      const s = sanitizeJson(v, joinPath(path, i), issues, depth + 1);
      return s === undefined ? null : s;
    });
  }
  const out: Record<string, unknown> = {};
  for (const key of Object.keys(value)) {
    const child = joinPath(path, key);
    if (FORBIDDEN_KEYS.has(key)) {
      issues.push(makeIssue(child, "chave_proibida"));
      continue;
    }
    const s = sanitizeJson((value as Record<string, unknown>)[key], child, issues, depth + 1);
    if (s !== undefined) out[key] = s;
  }
  return out;
}

export type ParseResult =
  { ok: true; value: unknown; issues: ImportIssue[] } | { ok: false; issue: ImportIssue };

export function parseJsonSafe(text: string, maxBytes = MAX_IMPORT_BYTES): ParseResult {
  if (byteLength(text) > maxBytes) {
    return { ok: false, issue: makeIssue("$", "muito_grande", "erro") };
  }
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { ok: false, issue: makeIssue("$", "json_invalido", "erro") };
  }
  const issues: ImportIssue[] = [];
  const value = sanitizeJson(raw, "", issues);
  return { ok: true, value, issues };
}
