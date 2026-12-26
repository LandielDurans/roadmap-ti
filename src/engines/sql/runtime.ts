// O que roda dentro do worker do SQL: um banco SQLite novo, em memória, para cada execução.
//
// ATENÇÃO: `sqlRuntime` vai como texto (`toString()`) para dentro do worker. Nada de fora dela
// pode ser usado, nem import: tudo o que precisa chega por parâmetro.
import type { ResultTable } from "@/application/practice/runner";

export interface SqlFail {
  message: string;
  /** Posição, no código da pessoa, do comando que falhou. Ausente se falhou no preparo. */
  at?: number;
}
export interface SqlRun {
  tables: ResultTable[];
  /** O que cada comando sem resultado fez, por exemplo "UPDATE: 3 linhas". */
  notes: string[];
  fail?: SqlFail;
}
export interface SqlJob {
  setup: string;
  /** Dados a mais deste teste, rodados depois do preparo. */
  extra: string;
  code: string;
  /** Consulta de conferência, depois do código da pessoa. */
  probe?: string;
}
export type ToSql =
  { t: "boot"; wasm: ArrayBuffer | null } | { t: "run"; id: number; jobs: SqlJob[] };
export type FromSql =
  | { t: "ready" }
  | { t: "failed"; message: string }
  | { t: "end"; id: number; runs: (SqlRun & { probe?: ResultTable })[] };

type Cell = string | number | null;
interface Statement {
  getSQL(): string;
  getColumnNames(): string[];
  step(): boolean;
  get(): unknown[];
}
interface Database {
  run(sql: string): void;
  iterateStatements(sql: string): Iterator<Statement> & { getRemainingSQL(): string };
  getRowsModified(): number;
  close(): void;
}
export type LoadSql = (wasm: ArrayBuffer | null) => Promise<{ Database: new () => Database }>;

export function sqlRuntime(
  channel: { send(m: FromSql): void; on(f: (m: ToSql) => void): void },
  load: LoadSql,
) {
  const MAX_ROWS = 2_000;
  let engine: { Database: new () => Database } | null = null;
  const cell = (v: unknown): Cell => {
    if (v === null || typeof v === "number" || typeof v === "string") return v;
    if (v instanceof Uint8Array)
      return `x'${[...v].map((b) => b.toString(16).padStart(2, "0")).join("")}'`;
    return String(v);
  };

  function execute(db: Database, sql: string, out: SqlRun): ResultTable | undefined {
    let last: ResultTable | undefined;
    const it = db.iterateStatements(sql);
    let at = 0;
    try {
      for (;;) {
        at = sql.length - (it.getRemainingSQL() || sql).length;
        const { value: st, done } = it.next();
        if (done) return last;
        const text = st.getSQL();
        const columns = st.getColumnNames();
        const rows: Cell[][] = [];
        let more = false;
        while (st.step()) {
          if (rows.length === MAX_ROWS) {
            more = true;
            break;
          }
          rows.push(st.get().map(cell));
        }
        if (columns.length > 0) {
          last = { columns, rows };
          out.tables.push(last);
          if (more) out.notes.push(`Só as primeiras ${MAX_ROWS} linhas aparecem.`);
        } else {
          const verb = /^(?:\s|--[^\n]*\n|\/\*[\s\S]*?\*\/)*([a-z]+)/i
            .exec(text)?.[1]
            ?.toUpperCase();
          if (verb && ["INSERT", "UPDATE", "DELETE", "REPLACE"].includes(verb)) {
            const n = db.getRowsModified();
            out.notes.push(`${verb}: ${n} ${n === 1 ? "linha" : "linhas"}`);
          } else if (verb) out.notes.push(`${verb}: feito`);
        }
      }
    } catch (error) {
      out.fail = { message: error instanceof Error ? error.message : String(error), at };
      return last;
    }
  }

  function runJob(job: SqlJob): SqlRun & { probe?: ResultTable } {
    const out: SqlRun & { probe?: ResultTable } = { tables: [], notes: [] };
    if (!engine) throw new Error("SQLite ainda não está pronto");
    const db = new engine.Database();
    try {
      db.run("PRAGMA foreign_keys = ON");
      try {
        db.run(job.setup);
        if (job.extra) db.run(job.extra);
      } catch (error) {
        out.fail = { message: `preparo do exercício: ${String(error)}` };
        return out;
      }
      out.probe = execute(db, job.code, out);
      if (job.probe !== undefined && !out.fail) {
        const quiet: SqlRun = { tables: [], notes: [] };
        out.probe = execute(db, job.probe, quiet);
        if (quiet.fail) out.fail = { message: quiet.fail.message };
      }
      return out;
    } finally {
      db.close();
    }
  }

  channel.on(async (m) => {
    if (m.t === "boot") {
      try {
        engine = await load(m.wasm);
        channel.send({ t: "ready" });
      } catch (error) {
        channel.send({ t: "failed", message: String(error) });
      }
      return;
    }
    channel.send({ t: "end", id: m.id, runs: m.jobs.map(runJob) });
  });
}
