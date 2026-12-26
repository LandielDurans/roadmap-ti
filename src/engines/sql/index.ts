// Motor SQL (ADR 0011): o SQLite de verdade, compilado para WebAssembly (sql.js), num worker
// isolado. Cada teste recebe um banco novo: preparo do exercício, dados do teste, código da pessoa.
import type {
  CodeRunner,
  ResultTable,
  RunRequest,
  RunResult,
  TestOutcome,
} from "@/application/practice/runner";
import { unavailable } from "@/application/practice/runner";
import type { CodeTest } from "@/domain/lesson";
import { downloadEngine, downloadState, setDownload } from "@/engines/web/downloads";
import {
  BROWSER_CHANNEL,
  EngineUnavailable,
  type IsolatedWorker,
  inNode,
  startWorker,
  WASM_BLOCKED,
  wasmAllowed,
} from "@/engines/web/isolated-worker";
import { SQL_ASSETS } from "./assets";
import { explainSql, foreignSql, quotedText } from "./messages";
import { type FromSql, type SqlJob, type SqlRun, sqlRuntime, type ToSql } from "./runtime";

const LIMIT_MS = 5_000;
const NODE_SOURCE = `(${sqlRuntime})(__canal,()=>require("sql.js")());`;

type Runs = (SqlRun & { probe?: ResultTable })[];
interface Sqlite {
  worker: IsolatedWorker;
  listeners: Map<number, (runs: Runs | null) => void>;
}
let live: Promise<Sqlite> | null = null;
let files: Promise<ArrayBuffer[]> | null = null;
let nextId = 1;

function sqlite(): Promise<Sqlite> {
  live ??= (async () => {
    let browser = "";
    let wasm: ArrayBuffer | null = null;
    if (!inNode()) {
      if (!(await wasmAllowed())) throw new EngineUnavailable(WASM_BLOCKED);
      files ??= downloadEngine("sql", SQL_ASSETS);
      files.catch(() => {
        files = null;
      });
      const [script, binary] = await files;
      wasm = binary ?? null;
      browser = `${BROWSER_CHANNEL}\n${new TextDecoder().decode(script)}\n(${sqlRuntime})(__canal,w=>initSqlJs({wasmBinary:w}));`;
    }
    const listeners: Sqlite["listeners"] = new Map();
    return new Promise<Sqlite>((resolve, reject) => {
      let worker: IsolatedWorker | null = null;
      const fail = () => {
        worker?.terminate();
        reject(new EngineUnavailable("O banco de dados não conseguiu ligar neste navegador."));
        for (const l of listeners.values()) l(null);
      };
      startWorker(
        { browser, node: NODE_SOURCE },
        {
          onMessage(data) {
            const m = data as FromSql;
            if (m.t === "ready") {
              if (!inNode()) setDownload("sql", { ...downloadState("sql"), phase: "pronto" });
              if (worker) resolve({ worker, listeners });
            } else if (m.t === "failed") fail();
            else listeners.get(m.id)?.(m.runs);
          },
          onCrash: fail,
        },
      ).then((w) => {
        worker = w;
        const boot: ToSql = { t: "boot", wasm };
        w.post(boot);
      }, reject);
    });
  })();
  live.catch(() => {
    live = null;
  });
  return live;
}

async function execute(
  jobs: SqlJob[],
  signal?: AbortSignal,
): Promise<Runs | "tempo" | "interrompido"> {
  const { worker, listeners } = await sqlite();
  const id = nextId++;
  return new Promise((resolve) => {
    const finish = (r: Runs | "tempo" | "interrompido") => {
      clearTimeout(timer);
      listeners.delete(id);
      signal?.removeEventListener("abort", onAbort);
      if (typeof r === "string") {
        worker.terminate();
        live = null;
      }
      resolve(r);
    };
    const onAbort = () => finish("interrompido");
    const timer = setTimeout(() => finish("tempo"), LIMIT_MS);
    listeners.set(id, (runs) => finish(runs ?? "tempo"));
    signal?.addEventListener("abort", onAbort);
    if (signal?.aborted) return onAbort();
    const run: ToSql = { t: "run", id, jobs };
    worker.post(run);
  });
}

type Row = readonly (string | number | null)[];
function sameCell(a: string | number | null | undefined, b: string | number | null | undefined) {
  if (typeof a === "number" && typeof b === "number")
    return a === b || Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
  return a === b;
}
const sameRow = (a: Row, b: Row) => a.length === b.length && a.every((v, i) => sameCell(v, b[i]));

export function sameRows(got: readonly Row[], expected: readonly Row[], ordered: boolean): boolean {
  if (got.length !== expected.length) return false;
  if (ordered) return got.every((r, i) => sameRow(r, expected[i] ?? []));
  const left = [...expected];
  return got.every((r) => {
    const at = left.findIndex((e) => sameRow(r, e));
    if (at === -1) return false;
    left.splice(at, 1);
    return true;
  });
}
/** Sem ordem combinada, põe as linhas certas na ordem do esperado: a comparação fica legível. */
function alike(got: readonly Row[], expected: readonly Row[]): Row[] {
  const rest = [...got];
  const matched = expected.flatMap((e) => {
    const at = rest.findIndex((r) => sameRow(r, e));
    return at === -1 ? [] : rest.splice(at, 1);
  });
  return [...matched, ...rest];
}
const SHOWN = 12;
function show(rows: readonly Row[]): string {
  if (rows.length === 0) return "(nenhuma linha)";
  const text = rows.slice(0, SHOWN).map((r) => r.map((v) => v ?? "NULL").join(" | "));
  if (rows.length > SHOWN) text.push(`(mais ${rows.length - SHOWN})`);
  return text.join("\n");
}

function outcomeOf(test: CodeTest, r: Runs[number] | undefined): TestOutcome {
  const base = { name: test.name, hint: test.hint };
  const rows = r?.probe?.rows;
  if (test.rows) {
    const expected = show(test.rows);
    if (r?.fail) return { ...base, pass: false, expected, got: r.fail.message };
    if (!rows) return { ...base, pass: false, expected, got: "(nenhuma consulta com resultado)" };
    const pass = sameRows(rows, test.rows, test.ordered ?? false);
    const shuffled = !pass && test.ordered && sameRows(rows, test.rows, false);
    return {
      ...base,
      pass,
      expected,
      got: show(test.ordered ? rows : alike(rows, test.rows)),
      hint: shuffled
        ? "As linhas estão certas, mas a ordem não. Quem garante a ordem é o `ORDER BY`."
        : test.hint,
    };
  }
  const got = r?.fail?.message ?? String(rows?.[0]?.[0] ?? "NULL");
  const expected = test.expect ?? "";
  return { ...base, pass: !r?.fail && got === expected.trim(), expected, got };
}

async function run(req: RunRequest): Promise<RunResult> {
  const setup = req.setup ?? "";
  // O primeiro banco é o que a pessoa vê: só o preparo, sem os dados extras dos testes.
  const jobs: SqlJob[] = [
    { setup, extra: req.stdin ?? "", code: req.code },
    ...req.tests.map((t) => ({ setup, extra: t.stdin ?? "", code: req.code, probe: t.expr })),
  ];
  const runs = await execute(jobs, req.signal);
  if (typeof runs === "string")
    return {
      status: "tempo-esgotado",
      stdout: "",
      tests: [],
      error: {
        message:
          runs === "interrompido"
            ? "Você interrompeu a execução."
            : "A consulta passou de 5 segundos e foi encerrada. Procure um `JOIN` sem condição ou uma recursão sem fim.",
      },
    };
  const [shown, ...rest] = runs;
  const quoted = quotedText(req.code, setup);
  const stdout = [...(shown?.notes ?? []), ...(quoted ? [quoted] : [])]
    .map((n) => `${n}\n`)
    .join("");
  const tables = shown?.tables ?? [];
  if (shown?.fail) {
    const error = explainSql(req.code, shown.fail);
    const foreign = foreignSql(req.code);
    if (foreign && /syntax error|no such function|unrecognized token/.test(shown.fail.message))
      return {
        status: "nao-suportado",
        stdout,
        tables,
        tests: [],
        error: { ...error, message: foreign },
      };
    // O banco entendeu o comando e recusou o dado: é outra conversa.
    const refused = /constraint failed|mismatch|transaction|overflow|malformed/.test(
      shown.fail.message,
    );
    return {
      status: refused ? "erro-execucao" : "erro-compilacao",
      stdout,
      tables,
      tests: [],
      error,
    };
  }
  return { status: "ok", stdout, tables, tests: req.tests.map((t, i) => outcomeOf(t, rest[i])) };
}

export function createRunner(): CodeRunner {
  let queue: Promise<unknown> = Promise.resolve();
  return {
    run(req) {
      const mine = queue
        .then(() => run(req))
        .catch((error: unknown) =>
          unavailable(
            error instanceof EngineUnavailable
              ? error.message
              : "O banco de dados não conseguiu ligar neste navegador.",
          ),
        );
      queue = mine;
      return mine;
    },
    dispose() {
      const current = live;
      live = null;
      void current?.then((s) => s.worker.terminate()).catch(() => {});
    },
  };
}
