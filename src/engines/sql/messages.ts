// Erros do SQLite em português, com a linha. A mensagem original vai junto.
import type { RunError } from "@/application/practice/runner";
import type { SqlFail } from "./runtime";

const RULES: readonly [RegExp, (m: string[]) => string][] = [
  [
    /^near "(.+)": syntax error$/,
    ([, t]) =>
      `O banco não entendeu o comando perto de \`${t}\`. Olhe a palavra logo antes: costuma ser erro de escrita, vírgula sobrando ou faltando, ou cláusula fora de ordem.`,
  ],
  [
    /^incomplete input$/,
    () => "O comando acabou no meio. Falta fechar um parêntese ou completar a última cláusula.",
  ],
  [
    /^unrecognized token: "([\s\S]*)"$/,
    ([, t = ""]) =>
      t.startsWith("'")
        ? "Um texto começou com aspas simples e não fechou."
        : `Não entendi \`${t}\`: esse sinal não faz parte do SQL.`,
  ],
  [
    /^no such table: (?:main\.)?(.+)$/,
    ([, t]) => `Não existe tabela \`${t}\`. Confira o nome na estrutura do banco.`,
  ],
  [
    /^no such column: "(.+)" - should this be a string literal in single-quotes\?$/,
    ([, c]) =>
      `\`"${c}"\` com aspas duplas é nome de coluna. Texto em SQL usa aspas simples: \`'${c}'\`.`,
  ],
  [
    /^no such column: (.+)$/,
    ([, c]) =>
      `Não existe coluna \`${c}\` nas tabelas do \`FROM\`. Se for um texto, ponha entre aspas simples.`,
  ],
  [
    /^table (.+) has no column named (.+)$/,
    ([, t, c]) => `A tabela \`${t}\` não tem a coluna \`${c}\`.`,
  ],
  [
    /^ambiguous column name: (.+)$/,
    ([, c]) =>
      `\`${c}\` existe em mais de uma tabela da consulta. Diga de qual você quer, como \`tabela.${c}\`.`,
  ],
  [
    /^misuse of aggregate(?: function)?:? (.+?)(?:\(\))?$/,
    ([, f]) =>
      `\`${f}\` resume um grupo, então não pode ficar no \`WHERE\`, que filtra linha por linha. Filtro sobre o grupo vai no \`HAVING\`.`,
  ],
  [
    /^(?:a GROUP BY clause is required before HAVING|HAVING clause on a non-aggregate query)$/,
    () => "`HAVING` filtra grupos e precisa de um `GROUP BY`.",
  ],
  [
    /^UNIQUE constraint failed: (.+)$/,
    ([, c]) => `Já existe uma linha com esse valor em \`${c}\`, que não aceita repetição.`,
  ],
  [/^NOT NULL constraint failed: (.+)$/, ([, c]) => `\`${c}\` é obrigatória e ficou sem valor.`],
  [
    /^FOREIGN KEY constraint failed$/,
    () =>
      "A chave estrangeira não bate: a linha aponta para um registro que não existe, ou você tentou apagar um registro que outros ainda usam.",
  ],
  [/^CHECK constraint failed: (.+)$/, ([, c]) => `O valor não passa na regra \`${c}\` da tabela.`],
  [
    /^table (.+) has (\d+) columns but (\d+) values were supplied$/,
    ([, t, a, b]) =>
      `\`${t}\` tem ${a} colunas e você passou ${b} valores. Liste as colunas no \`INSERT\` para não depender da ordem.`,
  ],
  [
    /^(\d+) values for (\d+) columns$/,
    ([, a, b]) => `O \`INSERT\` cita ${b} colunas e passa ${a} valores.`,
  ],
  [/^table (.+) already exists$/, ([, t]) => `A tabela \`${t}\` já existe.`],
  [
    /^SELECTs to the left and right of (.+) do not have the same number of result columns$/,
    ([, op]) => `Os dois lados do \`${op}\` precisam ter a mesma quantidade de colunas.`,
  ],
  [
    /^sub-select returns (\d+) columns - expected (\d+)$/,
    ([, a, b]) => `A subconsulta devolve ${a} colunas, e aqui cabe ${b}.`,
  ],
  [
    /^wrong number of arguments to function (.+?)\(\)$/,
    ([, f]) => `\`${f}\` recebeu a quantidade errada de argumentos.`,
  ],
  [/^no such function: (.+)$/, ([, f]) => `O SQLite não tem a função \`${f}\`.`],
  [/^datatype mismatch$/, () => "O tipo do valor não combina com a coluna."],
  [
    /^cannot start a transaction within a transaction$/,
    () => "Já há uma transação aberta. Termine com `COMMIT` ou `ROLLBACK` antes de abrir outra.",
  ],
  [
    /^cannot (?:commit|rollback) - no transaction is active$/,
    () => "Não há transação aberta: falta o `BEGIN`.",
  ],
];

/** Texto e comentários viram espaço, para a busca não achar SQL dentro deles. */
const bare = (sql: string) =>
  sql.replace(/'(?:[^']|'')*'|--[^\n]*|\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, " "));

/** O que é de outros bancos e um curso de PostgreSQL usa. O código pode estar certo lá. */
const ELSEWHERE: readonly [RegExp, string][] = [
  [/::\s*[a-z]/i, "`::tipo` é do PostgreSQL. O padrão, que funciona nos dois, é `CAST(x AS tipo)`"],
  [
    /\bilike\b/i,
    "`ILIKE` é do PostgreSQL. Aqui, `LIKE` já ignora maiúsculas nas letras sem acento",
  ],
  [/\bdistinct\s+on\b/i, "`DISTINCT ON` é do PostgreSQL. Aqui dá para usar `ROW_NUMBER()`"],
  [/\bnow\s*\(/i, "`NOW()` é do PostgreSQL e do MySQL. Aqui, use `CURRENT_TIMESTAMP`"],
  [/\binterval\s/i, "`INTERVAL` é do PostgreSQL. Aqui, use `date(coluna, '+7 days')`"],
  [
    /\b(?:date_trunc|extract|to_char|to_date|age)\s*\(/i,
    "Essa função de data é do PostgreSQL. Aqui, use `strftime`",
  ],
  [/\bgenerate_series\s*\(/i, "`generate_series` é do PostgreSQL. Aqui, use `WITH RECURSIVE`"],
  [/\bas\s+identity\b/i, "`AS IDENTITY` é do PostgreSQL. Aqui, use `INTEGER PRIMARY KEY`"],
  [/\bauto_increment\b/i, "`AUTO_INCREMENT` é do MySQL. Aqui, use `INTEGER PRIMARY KEY`"],
  [
    /\bexplain\s*(?:\(|analyze\b)/i,
    "`EXPLAIN ANALYZE` é do PostgreSQL. Aqui, use `EXPLAIN QUERY PLAN`",
  ],
  [/\btruncate\b/i, "`TRUNCATE` não existe no SQLite. Aqui, use `DELETE FROM tabela`"],
  [
    /\bfor\s+(?:update|share)\b/i,
    "`FOR UPDATE` não existe no SQLite, que trava o banco inteiro ao escrever",
  ],
  [/\blateral\b/i, "`LATERAL` não existe no SQLite"],
  [
    /\bcreate\s+(?:extension|sequence|schema|type|function|procedure|role|user|materialized)\b/i,
    "Esse `CREATE` não existe no SQLite",
  ],
  [/\b(?:grant|revoke)\b/i, "O SQLite não tem usuários nem permissões"],
  [/\busing\s+(?:gin|gist|hash|btree|brin)\b/i, "O tipo de índice com `USING` é do PostgreSQL"],
  [/\balter\s+table\s+\S+\s+alter\s+column\b/i, "`ALTER COLUMN` não existe no SQLite"],
];

export function foreignSql(code: string): string | null {
  const text = bare(code);
  const found = ELSEWHERE.find(([re]) => re.test(text));
  return found ? `${found[1]}. Este motor roda SQLite.` : null;
}

/**
 * O SQLite aceita `"Ana"` como texto quando não há coluna com esse nome, e os outros bancos não.
 * Deixar passar calado ensinaria errado.
 */
export function quotedText(code: string, setup: string): string | null {
  const known = `${bare(setup)}\n${bare(code).replace(/"[^"]*"/g, " ")}`.toLowerCase();
  for (const [, alias, word = ""] of bare(code).matchAll(/(\bas\s+)?"([^"\n]+)"/gi)) {
    if (alias) continue;
    const name = word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").toLowerCase();
    if (!new RegExp(`(?<![\\p{L}\\d_])${name}(?![\\p{L}\\d_])`, "u").test(known))
      return `"${word}" passou aqui por tolerância do SQLite. Em SQL, texto usa aspas simples: '${word}'.`;
  }
  return null;
}

/** Linha do erro: a da palavra citada, se der para achar; senão, a do começo do comando. */
function lineOf(code: string, fail: SqlFail): number | undefined {
  if (fail.at === undefined) return undefined;
  const text = bare(code);
  let at = fail.at;
  while (at < text.length && /[\s;]/.test(text[at] ?? "")) at++;
  const cited =
    /^near "(.+)": syntax error$/.exec(fail.message)?.[1] ??
    /^(?:no such (?:table|column|function)|ambiguous column name): "?([^"\s]+)/.exec(
      fail.message,
    )?.[1];
  if (cited) {
    const word = cited.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const edge = /^\w/.test(cited) ? "\\b" : "";
    const m = new RegExp(`${edge}${word}${edge}`, "i").exec(text.slice(at));
    if (m) at += m.index;
  }
  if (fail.message === "incomplete input") at = code.trimEnd().length;
  return code.slice(0, at).split("\n").length;
}

export function explainSql(code: string, fail: SqlFail): RunError {
  let message = `O banco recusou o comando: ${fail.message}`;
  for (const [re, say] of RULES) {
    const m = re.exec(fail.message);
    if (m) {
      message = say([...m]);
      break;
    }
  }
  return { message, line: lineOf(code, fail), original: fail.message };
}
