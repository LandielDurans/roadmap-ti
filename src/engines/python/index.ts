// Motor Python (ADR 0011): o CPython de verdade, compilado para WebAssembly pelo Pyodide, num
// worker isolado. Os arquivos vêm do próprio site, no primeiro uso.
import type {
  CodeRunner,
  RunError,
  RunRequest,
  RunResult,
  TestOutcome,
} from "@/application/practice/runner";
import { unavailable } from "@/application/practice/runner";
import type { CodeTest } from "@/domain/lesson";
import { groupByStdin, sameOutput, tidy } from "@/engines/js/compare";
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
import { PYODIDE_INFO, PYTHON_ASSETS } from "./assets";
import { explainPython, unsupportedPython } from "./messages";
import { PYTHON_HOST } from "./program";
import {
  type FromPython,
  loadInBrowser,
  type PythonEnd,
  pythonRuntime,
  type ToPython,
} from "./runtime";

/** Por execução do programa, sem contar o download e a partida. */
const LIMIT_MS = 8_000;
const BOOT_MS = 60_000;
/** Conjuntos e dicionários na mesma ordem em toda execução. */
const ENV = { PYTHONHASHSEED: "0", HOME: "/tmp" };

interface Python {
  worker: IsolatedWorker;
  listeners: Map<number, (m: FromPython) => void>;
}
let live: Promise<Python> | null = null;
let files: Promise<ArrayBuffer[]> | null = null;
let nextId = 1;

async function sourceAndFiles(): Promise<{ browser: string; boot: ToPython }> {
  if (inNode()) return { browser: "", boot: { t: "boot", wasm: null, stdlib: null } };
  if (!(await wasmAllowed())) throw new EngineUnavailable(WASM_BLOCKED);
  files ??= downloadEngine("python", PYTHON_ASSETS);
  files.catch(() => {
    files = null;
  });
  const [loader, wasm, stdlib] = await files;
  const scope = `{load:__carregarPyodide,create:__criarPyodide,info:${JSON.stringify(PYODIDE_INFO)},env:${JSON.stringify(ENV)}}`;
  return {
    browser: `${BROWSER_CHANNEL}\n${CLASSIC_WORKER}\n${new TextDecoder().decode(loader)}\n(${pythonRuntime})(__canal,f=>(${loadInBrowser})(f,${scope}),${JSON.stringify(PYTHON_HOST)});`,
    boot: { t: "boot", wasm: wasm ?? null, stdlib: stdlib ?? null },
  };
}
/** O Pyodide só aceita worker de módulo e testa isso com `importScripts`. Aqui o código já vem junto. */
const CLASSIC_WORKER = "self.importScripts=undefined;";
/** No Node, direto de node_modules. A pasta vai explícita: dentro da thread ele não a descobre. */
const nodeSource = () =>
  `const dir=require("node:path").dirname(require.resolve("pyodide"));(${pythonRuntime})(__canal,async()=>(await import("pyodide")).loadPyodide({indexURL:dir,env:${JSON.stringify(ENV)}}),${JSON.stringify(PYTHON_HOST)});`;

/** Um interpretador ligado, reaproveitado entre execuções. */
function python(): Promise<Python> {
  live ??= (async () => {
    const { browser, boot } = await sourceAndFiles();
    const listeners: Python["listeners"] = new Map();
    return new Promise<Python>((resolve, reject) => {
      let worker: IsolatedWorker | null = null;
      const fail = (message: string) => {
        worker?.terminate();
        reject(new EngineUnavailable(message));
      };
      const timer = setTimeout(
        () => fail("O Python demorou demais para ligar neste aparelho. Tente de novo."),
        BOOT_MS,
      );
      startWorker(
        { browser, node: inNode() ? nodeSource() : "" },
        {
          onMessage(data) {
            const m = data as FromPython;
            if (m.t === "ready") {
              clearTimeout(timer);
              if (!inNode()) setDownload("python", { ...downloadState("python"), phase: "pronto" });
              if (worker) resolve({ worker, listeners });
            } else if (m.t === "failed") {
              clearTimeout(timer);
              fail("O Python não conseguiu ligar neste navegador.");
            } else listeners.get(m.id)?.(m);
          },
          onCrash(crash) {
            clearTimeout(timer);
            if (crash.blocked) fail(WASM_BLOCKED);
            else fail("O Python não conseguiu ligar neste navegador.");
            for (const [id, l] of listeners) l({ t: "fatal", id, message: crash.message });
          },
        },
      ).then((w) => {
        worker = w;
        w.post(boot);
      }, reject);
    });
  })();
  live.catch(() => {
    live = null;
  });
  return live;
}

interface Outcome {
  end: PythonEnd | "tempo" | "interrompido" | "quebrou";
  out: string;
}

async function execute(
  req: RunRequest,
  tests: readonly CodeTest[],
  stdin: string,
): Promise<Outcome> {
  const { worker, listeners } = await python();
  const id = nextId++;
  let out = "";
  return new Promise<Outcome>((resolve) => {
    const finish = (end: Outcome["end"]) => {
      clearTimeout(timer);
      listeners.delete(id);
      req.signal?.removeEventListener("abort", onAbort);
      if (typeof end === "string") {
        // Interpretador preso ou quebrado: joga fora e já deixa outro ligando.
        worker.terminate();
        live = null;
        if (!inNode()) void python().catch(() => {});
      }
      resolve({ end, out });
    };
    const onAbort = () => finish("interrompido");
    const timer = setTimeout(() => finish("tempo"), LIMIT_MS);
    listeners.set(id, (m) => {
      if (m.t === "out") out += m.text;
      else if (m.t === "end") finish(m.end);
      else if (m.t === "fatal") finish("quebrou");
    });
    req.signal?.addEventListener("abort", onAbort);
    if (req.signal?.aborted) return onAbort();
    const run: ToPython = {
      t: "run",
      id,
      code: req.code,
      setup: req.setup ?? "",
      stdin,
      exprs: tests.map((t) => t.expr ?? null),
    };
    worker.post(run);
  });
}

const finished = (end: Outcome["end"]): end is PythonEnd => typeof end !== "string";
const lastLine = (s: string) => s.trimEnd().split("\n").at(-1) ?? "";

function outcomeOf(test: CodeTest, i: number, r: Outcome): TestOutcome {
  const base = { name: test.name, hint: test.hint };
  const ok = finished(r.end) && !r.end.erro && r.end.codigo === 0;
  const error = finished(r.end) && r.end.erro ? lastLine(r.end.erro.texto) : undefined;
  if (test.stdout !== undefined)
    return {
      ...base,
      pass: ok && sameOutput(r.out, test.stdout),
      expected: tidy(test.stdout),
      got: error ?? tidy(r.out),
    };
  const expected = (test.expect ?? "").trim();
  const v = finished(r.end) ? r.end.valores[i] : null;
  if (v && "valor" in v) return { ...base, pass: v.valor === expected, expected, got: v.valor };
  return {
    ...base,
    pass: false,
    expected,
    got: v && "erro" in v ? v.erro : (error ?? "não chegou a rodar"),
  };
}

async function run(req: RunRequest): Promise<RunResult> {
  const groups = groupByStdin(req.tests, req.stdin);
  const outcomes: (TestOutcome | undefined)[] = req.tests.map(() => undefined);
  let first: Outcome | null = null;
  let worst: Outcome | null = null;
  const good = (r: Outcome) => finished(r.end) && !r.end.erro && r.end.codigo === 0;
  for (const g of groups) {
    const r = await execute(
      req,
      g.tests.map((t) => t.test),
      g.stdin,
    );
    first ??= r;
    if (!good(r)) worst ??= r;
    for (const [i, t] of g.tests.entries()) outcomes[t.index] = outcomeOf(t.test, i, r);
    if (!finished(r.end) || r.end.erro?.sintaxe) break;
  }
  const stdout = first?.out ?? "";
  const tests =
    first && good(first)
      ? req.tests.map(
          (t, i): TestOutcome =>
            outcomes[i] ?? { name: t.name, hint: t.hint, pass: false, got: "não chegou a rodar" },
        )
      : [];
  if (!worst) return { status: "ok", stdout, tests };
  const { end } = worst;
  if (end === "interrompido")
    return {
      status: "tempo-esgotado",
      stdout,
      tests,
      error: { message: "Você interrompeu a execução." },
    };
  if (end === "tempo")
    return {
      status: "tempo-esgotado",
      stdout,
      tests,
      error: {
        message:
          "O programa passou de 8 segundos e foi encerrado. Procure um laço cuja condição nunca fica falsa.",
      },
    };
  if (end === "quebrou")
    return {
      status: "erro-execucao",
      stdout,
      tests,
      error: {
        message:
          "O programa estourou a memória ou a pilha. Costuma ser recursão sem fim ou uma lista que cresce sem parar.",
      },
    };
  if (!end.erro)
    return {
      status: "erro-execucao",
      stdout,
      tests,
      error: {
        message: `O programa se encerrou com o código ${end.codigo}. Por convenção, zero é sucesso e o resto é falha.`,
      },
    };
  const error: RunError = {
    message: explainPython(end.erro),
    line: end.erro.linha ?? undefined,
    column: end.erro.coluna ?? undefined,
    original: end.erro.texto,
  };
  const missing = unsupportedPython(end.erro);
  if (missing)
    return { status: "nao-suportado", stdout, tests: [], error: { ...error, message: missing } };
  return { status: end.erro.sintaxe ? "erro-compilacao" : "erro-execucao", stdout, tests, error };
}

export function createRunner(): CodeRunner {
  // Um interpretador atende um pedido por vez.
  let queue: Promise<unknown> = Promise.resolve();
  return {
    run(req) {
      const mine = queue
        .then(() => run(req))
        .catch((error: unknown) =>
          unavailable(
            error instanceof EngineUnavailable
              ? error.message
              : "O Python não conseguiu ligar neste navegador.",
          ),
        );
      queue = mine;
      return mine;
    },
    dispose() {
      const current = live;
      live = null;
      void current?.then((p) => p.worker.terminate()).catch(() => {});
    },
  };
}
