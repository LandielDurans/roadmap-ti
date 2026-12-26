// Motor JavaScript (ADR 0011): o do próprio navegador, num worker isolado.
import type {
  CodeRunner,
  RunError,
  RunRequest,
  RunResult,
  TestOutcome,
} from "@/application/practice/runner";
import { unavailable } from "@/application/practice/runner";
import type { CodeTest } from "@/domain/lesson";
import { BROWSER_CHANNEL, EngineUnavailable, startWorker } from "@/engines/web/isolated-worker";
import { groupByStdin, sameJson, sameOutput, tidy } from "./compare";
import { createInspector } from "./inspect";
import { explainJs, explainSyntax, usesModules } from "./messages";
import { type JsMessage, jsRuntime } from "./runtime";

/** Tempo de verdade. O relógio do programa é acelerado, então isto só pega laço sem fim. */
const LIMIT_MS = 4_000;

interface Outcome {
  end: "ok" | "sintaxe" | "erro" | "tempo" | "parado" | "bloqueado" | "interrompido";
  out: string;
  error?: RunError;
  values: Map<number, { value?: string; error?: string }>;
}

/** Programa completo do worker e a linha em que o código da pessoa começa. */
function compose(code: string, setup: string, tests: readonly CodeTest[], stdin: string) {
  const head = [
    `const __ide=(${jsRuntime})(__maquina,(${createInspector})(),${JSON.stringify(stdin)});`,
    '__ide.run(async function(){"use strict";',
    setup,
    "",
  ].join("\n");
  const list = tests
    .map((t) => (t.expr === undefined ? "null" : `async()=>(${t.expr.replace(/;\s*$/, "")}\n)`))
    .join(",");
  return {
    offset: head.split("\n").length - 1,
    text: `${head}${code}\n;return [${list}].map(f=>f??(()=>null))});\n//# sourceURL=programa.js`,
  };
}

const BROWSER_HOST = `${BROWSER_CHANNEL}
const __maquina=(()=>{const c=new MessageChannel(),q=[],d=setTimeout.bind(self);
c.port1.onmessage=()=>q.shift()?.();
return{send:__canal.send,tick:()=>new Promise(r=>{q.push(r);c.port2.postMessage(0)}),sleep:ms=>new Promise(r=>d(r,ms))}})();
`;
/** No Node, um contexto novo só com o que o navegador também tem: sem `require` nem `process`. */
const nodeHost = (program: string) => `
const vm=require("node:vm");
const c={__maquina:{send:__canal.send,tick:()=>new Promise(r=>setImmediate(r)),sleep:ms=>new Promise(r=>setTimeout(r,ms))},
structuredClone,queueMicrotask,URL,URLSearchParams,TextEncoder,TextDecoder,AbortController,AbortSignal,Event,EventTarget,crypto,atob,btoa,Intl};
vm.createContext(c);c.self=c;
process.on("unhandledRejection",e=>c.__rejeitou?.(e));
try{new vm.Script(${JSON.stringify(program)},{filename:"programa.js"}).runInContext(c)}
catch(e){const l=/programa\\.js:(\\d+)/.exec(String(e.stack));__canal.send({t:"syntax",head:String(e),line:l?Number(l[1]):undefined})}`;

function lineIn(stack: string, offset: number, total: number): number | undefined {
  for (const m of stack.matchAll(/programa\.js:(\d+)(?::\d+)?/g)) {
    const line = Number(m[1]) - offset;
    if (line >= 1 && line <= total) return line;
  }
  return undefined;
}

async function execute(
  req: RunRequest,
  tests: readonly CodeTest[],
  stdin: string,
): Promise<Outcome> {
  const { text, offset } = compose(req.code, req.setup ?? "", tests, stdin);
  const total = req.code.split("\n").length;
  const values: Outcome["values"] = new Map();
  let out = "";
  return new Promise<Outcome>((resolve, reject) => {
    let stop = () => {};
    let settled = false;
    const finish = (end: Outcome["end"], error?: RunError) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      req.signal?.removeEventListener("abort", onAbort);
      stop();
      resolve({ end, out, error, values });
    };
    const onAbort = () => finish("interrompido");
    let timer = setTimeout(() => finish("tempo"), LIMIT_MS);
    const syntax = (head: string, line: number | undefined) => {
      const original = head.replace(/^Uncaught /, "");
      const at = line === undefined ? undefined : line - offset;
      finish("sintaxe", { ...explainSyntax(original, req.code, at), original });
    };
    req.signal?.addEventListener("abort", onAbort);
    if (req.signal?.aborted) return onAbort();

    startWorker(
      { browser: `${BROWSER_HOST.replace(/\n/g, "")}${text}`, node: nodeHost(text) },
      {
        onMessage(data) {
          const m = data as JsMessage | { t: "syntax"; head: string; line?: number };
          if (m.t === "out") out += m.text;
          else if (m.t === "test") values.set(m.i, m);
          else if (m.t === "done") finish("ok");
          else if (m.t === "syntax") syntax(m.head, m.line);
          else if (m.t === "stuck")
            finish("parado", {
              message:
                m.why === "intervalo"
                  ? "O programa não termina: algum `setInterval` nunca é cancelado, ou um `setTimeout` se agenda para sempre. Guarde o retorno e chame `clearInterval`."
                  : "O programa ficou esperando uma `Promise` que nunca se resolve. Confira se `resolve` é chamado em todos os caminhos.",
            });
          else if (m.t === "fail")
            finish("erro", {
              message: explainJs(m.head),
              line: lineIn(m.stack, offset, total),
              original: m.head,
            });
        },
        onCrash(crash) {
          if (crash.blocked) finish("bloqueado");
          else if (/SyntaxError/.test(crash.message)) syntax(crash.message, crash.line);
          else finish("erro", { message: explainJs(crash.message), original: crash.message });
        },
      },
    ).then(
      (w) => {
        if (settled) w.terminate();
        else stop = w.terminate;
        // O relógio conta a partir daqui: abrir a área isolada pela primeira vez não é culpa dela.
        if (!settled) {
          clearTimeout(timer);
          timer = setTimeout(() => finish("tempo"), LIMIT_MS);
        }
      },
      (error: unknown) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

function outcomeOf(test: CodeTest, i: number, r: Outcome): TestOutcome {
  const base = { name: test.name, hint: test.hint };
  if (test.stdout !== undefined)
    return {
      ...base,
      pass: r.end === "ok" && sameOutput(r.out, test.stdout),
      expected: tidy(test.stdout),
      got: r.end === "ok" ? tidy(r.out) : (r.error?.original ?? tidy(r.out)),
    };
  const v = r.values.get(i);
  const expected = test.expect ?? "";
  if (v?.value !== undefined)
    return { ...base, pass: sameJson(v.value, expected), expected, got: v.value };
  return {
    ...base,
    pass: false,
    expected,
    got: v?.error ?? r.error?.original ?? "não chegou a rodar",
  };
}

async function run(req: RunRequest): Promise<RunResult> {
  const groups = groupByStdin(req.tests, req.stdin);
  const outcomes: TestOutcome[] = [];
  let first: Outcome | null = null;
  let worst: Outcome | null = null;
  for (const g of groups) {
    const r = await execute(
      req,
      g.tests.map((t) => t.test),
      g.stdin,
    );
    first ??= r;
    if (r.end !== "ok") worst ??= r;
    for (const [i, t] of g.tests.entries()) outcomes[t.index] = outcomeOf(t.test, i, r);
    // Nem compila, demora demais ou foi interrompido: repetir com outra entrada não muda nada.
    if (r.end !== "ok" && r.end !== "erro") break;
  }
  const stdout = first?.out ?? "";
  // Só há resultado de teste se ao menos uma execução chegou ao fim.
  const tests = first?.end === "ok" ? groupsFilled(req.tests, outcomes) : [];
  if (!worst) return { status: "ok", stdout, tests };
  const { error, end } = worst;
  switch (end) {
    case "bloqueado":
      return unavailable(
        "Este navegador, ou o site onde a página está embutida, não deixa executar código isolado.",
      );
    case "sintaxe":
      if (usesModules(error?.original ?? ""))
        return {
          status: "nao-suportado",
          stdout,
          tests: [],
          error: {
            message:
              "`import` e `export` ligam arquivos, e aqui há um só. Tire essas linhas: tudo o que o exercício precisa já está disponível.",
            line: error?.line,
            original: error?.original,
          },
        };
      return { status: "erro-compilacao", stdout, error, tests: [] };
    case "interrompido":
      return {
        status: "tempo-esgotado",
        stdout,
        tests,
        error: { message: "Você interrompeu a execução." },
      };
    case "tempo":
      return {
        status: "tempo-esgotado",
        stdout,
        tests,
        error: {
          message:
            "O programa passou de 4 segundos e foi encerrado. Procure um laço cuja condição nunca fica falsa.",
        },
      };
    case "parado":
      return { status: "tempo-esgotado", stdout, tests, error };
    default:
      return { status: "erro-execucao", stdout, error, tests };
  }
}

const groupsFilled = (tests: readonly CodeTest[], done: readonly (TestOutcome | undefined)[]) =>
  tests.map(
    (t, i): TestOutcome =>
      done[i] ?? { name: t.name, hint: t.hint, pass: false, got: "não chegou a rodar" },
  );

export function createRunner(): CodeRunner {
  return {
    run: (req) =>
      run(req).catch((error: unknown) =>
        unavailable(
          error instanceof EngineUnavailable
            ? error.message
            : "Não deu para executar JavaScript aqui. Recarregue a página e tente de novo.",
        ),
      ),
  };
}
