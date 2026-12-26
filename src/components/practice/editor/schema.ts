// Lê as tabelas de um `CREATE TABLE` para mostrar a estrutura do banco sem baixar o SQLite.
export interface SqlColumn {
  name: string;
  type: string;
  /** Chave primária. */
  key: boolean;
  /** Tabela para onde a chave estrangeira aponta. */
  ref?: string;
}
export interface SqlTable {
  name: string;
  columns: SqlColumn[];
}

const unquote = (s: string) => s.replace(/^["`[]|["`\]]$/g, "");

/** Separa por vírgula fora de parênteses e de texto. */
function split(body: string): string[] {
  const out: string[] = [];
  let depth = 0;
  let start = 0;
  let text = false;
  for (let i = 0; i < body.length; i++) {
    const c = body[i];
    if (c === "'") text = !text;
    if (text) continue;
    if (c === "(") depth++;
    if (c === ")") depth--;
    if (c === "," && depth === 0) {
      out.push(body.slice(start, i));
      start = i + 1;
    }
  }
  out.push(body.slice(start));
  return out.map((s) => s.trim()).filter(Boolean);
}

/** Corpo entre o parêntese em `open` e o que o fecha. */
function inside(sql: string, open: number): string {
  let depth = 0;
  let text = false;
  for (let i = open; i < sql.length; i++) {
    const c = sql[i];
    if (c === "'") text = !text;
    if (text) continue;
    if (c === "(") depth++;
    if (c === ")" && --depth === 0) return sql.slice(open + 1, i);
  }
  return sql.slice(open + 1);
}

export function tablesOf(setup: string): SqlTable[] {
  const sql = setup.replace(/--[^\n]*|\/\*[\s\S]*?\*\//g, " ");
  const out: SqlTable[] = [];
  const re =
    /\bcreate\s+table\s+(?:if\s+not\s+exists\s+)?("[^"]+"|`[^`]+`|\[[^\]]+\]|[\w.]+)\s*\(/gi;
  for (const m of sql.matchAll(re)) {
    const table: SqlTable = { name: unquote(m[1] ?? ""), columns: [] };
    for (const part of split(inside(sql, m.index + m[0].length - 1))) {
      const rule = /^(?:constraint\s+\S+\s+)?(primary\s+key|foreign\s+key|unique|check)\b/i.exec(
        part,
      );
      if (rule) {
        const cols = (/\(([^)]*)\)/.exec(part)?.[1] ?? "").split(",").map((c) => unquote(c.trim()));
        const ref = /\breferences\s+(\S+?)\s*(?:\(|$)/i.exec(part)?.[1];
        for (const c of table.columns) {
          if (!cols.includes(c.name)) continue;
          if (/^primary/i.test(rule[1] ?? "")) c.key = true;
          if (ref) c.ref = unquote(ref);
        }
        continue;
      }
      const [, name = "", rest = ""] =
        /^("[^"]+"|`[^`]+`|\[[^\]]+\]|\S+)\s*([\s\S]*)$/.exec(part) ?? [];
      const type =
        /^((?!primary|not|null|unique|check|default|references|collate|generated)[a-z]+(?:\s*\([^)]*\))?)/i.exec(
          rest,
        )?.[1] ?? "";
      const ref = /\breferences\s+(["`[]?[\w.]+["`\]]?)/i.exec(rest)?.[1];
      table.columns.push({
        name: unquote(name),
        type: type.toUpperCase(),
        key: /\bprimary\s+key\b/i.test(rest),
        ref: ref ? unquote(ref) : undefined,
      });
    }
    out.push(table);
  }
  return out;
}
