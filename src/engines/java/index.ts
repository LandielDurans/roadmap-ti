// Motor Java: compila e executa um subconjunto de Java 21 no navegador (docs/motores/java.md).
import type {
  CodeRunner,
  RunError,
  RunRequest,
  RunResult,
  TestOutcome,
} from "@/application/practice/runner";
import type { CodeTest } from "@/domain/lesson";
import { Attr } from "./attr";
import { checked, findMethod, resetLambdaNames, setAttr, setNatives } from "./codegen";
import { explain } from "./explain";
import { flowClass, flowMethod } from "./flow";
import { NATIVES, userFrames } from "./natives";
import { Parser } from "./parser";
import { FatalDiag, Log, Source, toRunError, Unsupported } from "./source";
import { type ClassSym, core, type MethodSym, type VarSym } from "./types";
import { addMethods, boot, declare, enterUnit, type UnitScope } from "./universe";
import { initBoxes, JStr, type Obj, type Value } from "./values";
import { ExitSignal, LimitSignal, type Trace, Uncaught, VM } from "./vm";
import { findWarnings } from "./warnings";

/** Passos de uma execução. Um laço infinito para em cerca de 1 a 2 segundos. */
const MAX_FUEL = 60_000_000;
const SLICE = 40_000;
const SLICE_MS = 12;
const MAX_MS = 10_000;

let ready = false;
function init(): void {
  if (ready) return;
  boot();
  initBoxes();
  setNatives(NATIVES);
  ready = true;
}

interface Program {
  classes: ClassSym[];
  /** Escopo do arquivo em que as expressões de teste são lidas. */
  unit: UnitScope;
  attr: Attr;
  main: MethodSym | null;
  /** Classe onde as expressões de teste entram. */
  host: ClassSym;
  /** Arquivo compacto: os métodos soltos são de objeto. */
  instance: boolean;
  warnings: RunError[];
}
class CompileError extends Error {
  constructor(readonly error: RunError) {
    super(error.message);
  }
}
class Aborted extends Error {}

function hasMain(c: ClassSym): MethodSym | null {
  const list = c.members().methods.get("main") ?? [];
  const isArgs = (m: MethodSym): boolean => {
    const p = m.params[0];
    return (
      m.params.length === 1 &&
      p?.tag === "array" &&
      p.elem.tag === "class" &&
      p.elem.sym === core().String
    );
  };
  const ok = list.filter((m) => m.ret.tag === "prim" && m.ret.name === "void" && !m.isAbstract);
  return (
    ok.find((m) => m.isStatic && isArgs(m)) ??
    ok.find((m) => m.isStatic && m.params.length === 0) ??
    ok.find((m) => isArgs(m)) ??
    ok.find((m) => m.params.length === 0) ??
    null
  );
}

function compile(code: string, setup = ""): Program {
  const clean = (s: string): string => s.replace(/\r\n?/g, "\n");
  const hidden = setup ? `${clean(setup)}\n` : "";
  const src = new Source(
    hidden + clean(code),
    "Main.java",
    hidden ? hidden.split("\n").length - 1 : 0,
  );
  const log = new Log();
  const stop = (): void => {
    if (log.diags.length > 0) throw new CompileError(toRunError(log.diags, log.simplified));
  };
  resetLambdaNames();
  try {
    const tree = new Parser(src, log, hidden.length).unit(true);
    stop();
    const { unit, classes } = enterUnit(tree, src, log);
    const attr = new Attr(unit, log);
    attr.sealedSubs(classes);
    for (const c of classes) c.members();
    for (const c of classes) {
      setAttr(c, attr);
      const from = attr.captures.length;
      attr.attribClass(c);
      if (log.diags.length === 0 && c.decl) flowClass(c.decl, log, src, attr.captures.slice(from));
    }
    stop();
    attr.closeCaptures();
    const mainClass =
      classes.find((c) => c.name === "Main" && hasMain(c)) ??
      classes.find((c) => hasMain(c)) ??
      null;
    const compact = tree.classes[0]?.implicit === true;
    let host = compact
      ? classes[0]
      : (classes.find((c) => c.name === "Main" && c.kind === "class" && !c.inner) ?? undefined);
    let scope = unit;
    if (!host) {
      const t = new Source("class $T { }", "Teste.java");
      const d = new Parser(t, log).unit().classes[0];
      if (!d) throw new Error("classe de teste");
      scope = { ...unit, src: t };
      host = declare(d, null, scope);
      setAttr(host, attr);
    }
    return {
      classes,
      unit: scope,
      attr,
      main: mainClass ? hasMain(mainClass) : null,
      host,
      instance: compact,
      warnings: findWarnings(tree.classes, src),
    };
  } catch (e) {
    if (e instanceof FatalDiag) throw new CompileError(toRunError([...log.diags, e.diag]));
    throw e;
  }
}

/** Compila um pedaço de teste como método `static` que devolve texto. */
let serial = 0;
function testMethod(p: Program, expr: string): MethodSym {
  const id = ++serial;
  const text = expr.trim().replace(/;$/, "");
  const log = new Log();
  const make = `new ${p.host.name}()`;
  const mod = p.instance ? "" : "static ";
  const body = text.startsWith("{")
    ? `${mod}Object $b${id}() throws Throwable ${text}
       ${mod}String $t${id}() throws Throwable { return String.valueOf($b${id}()); }`
    : `${mod}String $t${id}() throws Throwable { return String.valueOf(${text}\n); }`;
  const go = p.instance
    ? `static String $g${id}() throws Throwable { return ${make}.$t${id}(); }`
    : "";
  const src = new Source(`class $X { ${body} ${go} }`, "Teste.java");
  const old = p.attr.log;
  p.attr.log = log;
  p.unit.log = log;
  p.unit.auto = true;
  const from = p.attr.captures.length;
  const stop = (): void => {
    if (log.diags.length > 0) throw new CompileError(toRunError(log.diags));
  };
  try {
    const ms = addMethods(p.host, src, log);
    stop();
    for (const m of ms) {
      checked(m);
      p.attr.attribMethod(m);
    }
    stop();
    // As mesmas conferências do código da pessoa: um `switch` que não cobre tudo não compila.
    for (const m of ms) if (m.decl) flowMethod(m.decl, log, src, p.attr.captures.slice(from));
    stop();
    p.attr.closeCaptures();
    return ms.at(-1) as MethodSym;
  } catch (e) {
    if (e instanceof FatalDiag) throw new CompileError(toRunError([e.diag]));
    throw e;
  } finally {
    p.attr.log = old;
  }
}

const pause = (): Promise<void> => new Promise((done) => setTimeout(done, 0));
/** Roda em fatias, devolvendo a vez à página entre elas. */
async function drive(vm: VM, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) throw new Aborted();
  const start = performance.now();
  let fuel = MAX_FUEL;
  for (;;) {
    const t0 = performance.now();
    vm.until = t0 + SLICE_MS;
    do {
      if (vm.run(SLICE)) return;
      fuel -= SLICE - vm.spare;
      vm.spare = 0;
      if (fuel <= 0) throw new LimitSignal("passos");
    } while (performance.now() - t0 < SLICE_MS);
    if (performance.now() - start > MAX_MS) throw new LimitSignal("passos");
    await pause();
    if (signal?.aborted) throw new Aborted();
  }
}

const LIMITS: Record<LimitSignal["kind"], string> = {
  passos:
    "o programa passou do limite de passos e foi interrompido. Quase sempre é um laço que nunca termina: confira se a condição muda a cada volta.",
  memoria:
    "o programa criou objetos demais e foi interrompido. Procure um laço que só acumula ou um texto que cresce sem parar.",
  saida:
    "o programa imprimiu texto demais e foi interrompido. Confira se o laço que imprime termina.",
};

interface Outcome {
  status: RunResult["status"];
  stdout: string;
  value: string | null;
  error?: RunError;
}
async function execute(
  m: MethodSym,
  args: readonly Value[],
  stdin: string,
  errToOut: boolean,
  signal?: AbortSignal,
): Promise<Outcome> {
  const vm = new VM();
  vm.stdin = stdin.replace(/\r\n?/g, "\n");
  vm.errToOut = errToOut;
  const end = (status: Outcome["status"], error?: RunError): Outcome => ({
    status,
    stdout: vm.stdout(),
    value: null,
    ...(error ? { error } : {}),
  });
  try {
    vm.start(m, args);
    await drive(vm, signal);
    const v = vm.result;
    return { status: "ok", stdout: vm.stdout(), value: v instanceof JStr ? v.s : null };
  } catch (e) {
    if (e instanceof Uncaught) return end("erro-execucao", await describe(e.ex, vm));
    if (e instanceof LimitSignal)
      return end("tempo-esgotado", {
        message: `${LIMITS[e.kind][0]?.toUpperCase()}${LIMITS[e.kind].slice(1)}`,
      });
    if (e instanceof Aborted) return end("tempo-esgotado", { message: "Execução interrompida." });
    if (e instanceof ExitSignal)
      return e.code === 0
        ? end("ok")
        : end("erro-execucao", {
            message: `O programa encerrou com \`System.exit(${e.code})\`, que indica erro.`,
          });
    throw e;
  }
}
async function describe(ex: Obj, vm: VM): Promise<RunError> {
  const cls = ex.c.bin;
  const frames = userFrames(ex);
  const line = frames.find((f) => f.l > 0)?.l;
  const c = core().Throwable;
  let original: string;
  const say = new VM();
  const field = (n: string): Value => ex.f[(c.fields.get(n) as VarSym).idx] as Value;
  let msg = field("$msg") instanceof JStr ? (field("$msg") as JStr).s : null;
  const ask = async (name: string, args: Value[]): Promise<string | null> => {
    say.start(findMethod(c, name, args.length - 1), args);
    await drive(say);
    return say.result instanceof JStr ? say.result.s : null;
  };
  try {
    // `getMessage` e `toString` podem ter sido reescritos pela pessoa.
    say.stdin = vm.stdin;
    original = (await ask("$text", [ex, new JStr('Exception in thread "main" '), null])) ?? cls;
    msg = /^[^:\n]+: ([\s\S]*?)(?:\n\tat |\n?$)/.exec(original.slice(28))?.[1] ?? msg;
  } catch {
    original = `Exception in thread "main" ${cls}${msg === null ? "" : `: ${msg}`}`;
  }
  // Lançada de propósito pela pessoa: o que vale é a mensagem dela, não a causa mais comum.
  const text = explain(cls, msg, !ex.c.lib || (ex.x as Trace | undefined)?.own === true);
  return {
    message: line ? `Linha ${line}: ${text}` : `${text[0]?.toUpperCase()}${text.slice(1)}`,
    ...(line ? { line } : {}),
    original: original.trimEnd(),
  };
}

const clean = (s: string): string =>
  s
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trimEnd();

function launcher(p: Program): { m: MethodSym; args: Value[] } | null {
  const main = p.main;
  if (!main) return null;
  if (main.isStatic && main.params.length === 0) return { m: main, args: [] };
  const name = main.owner.name;
  const call = `${main.isStatic ? `${name}.` : `new ${name}().`}main(${main.params.length ? "new String[0]" : ""})`;
  const src = new Source(
    `class $X { static void $main() throws Throwable { ${call}; } }`,
    "Teste.java",
    0,
    true,
  );
  const log = new Log();
  const old = p.attr.log;
  p.attr.log = log;
  const [m] = addMethods(main.owner, src, log);
  if (!m) return null;
  checked(m);
  p.attr.attribMethod(m);
  p.attr.log = old;
  return { m, args: [] };
}

const NO_MAIN: RunError[] = [
  {
    message:
      "Este código não tem `main`, então não há o que executar. Use “Verificar”, que chama os seus métodos, ou escreva um `main` que os use.",
  },
];
async function go(req: RunRequest): Promise<RunResult> {
  if (!ready) {
    // Só na primeira vez: a vez volta à página entre montar a biblioteca e compilar.
    init();
    await pause();
  }
  const p = compile(req.code, req.setup);
  const start = launcher(p);
  await pause();
  const warned = (extra: RunError[] = []): Pick<RunResult, "warnings"> => {
    const all = [...extra, ...p.warnings];
    return all.length > 0 ? { warnings: all } : {};
  };
  if (req.tests.length === 0) {
    if (!start)
      return {
        status: "ok",
        stdout: "",
        tests: [],
        ...warned(p.classes.length > 0 ? NO_MAIN : []),
      };
    const r = await execute(start.m, start.args, req.stdin ?? "", true, req.signal);
    return {
      status: r.status,
      stdout: r.stdout,
      tests: [],
      ...(r.error ? { error: r.error } : {}),
      ...warned(),
    };
  }
  const tests: TestOutcome[] = [];
  let status: RunResult["status"] = "ok";
  let error: RunError | undefined;
  let mainOut: string | null = null;
  let exprOut = "";
  for (const t of req.tests) {
    if (tests.length > 0) await pause();
    if (status === "tempo-esgotado") {
      tests.push({
        name: t.name,
        pass: false,
        got: "não rodou, porque o teste anterior foi interrompido",
        ...expected(t),
      });
      continue;
    }
    if (t.stdout !== undefined || t.expr === undefined) {
      if (!start) {
        tests.push(fail(t, "o programa não tem um método `main` para executar"));
        continue;
      }
      const r = await execute(start.m, start.args, t.stdin ?? req.stdin ?? "", false, req.signal);
      mainOut ??= r.stdout;
      const pass = r.status === "ok" && clean(r.stdout) === clean(t.stdout ?? "");
      tests.push(pass ? { name: t.name, pass } : fail(t, clean(r.stdout)));
      if (r.status !== "ok" && status === "ok") {
        status = r.status;
        error = r.error;
      }
      continue;
    }
    let m: MethodSym;
    try {
      m = testMethod(p, t.expr);
    } catch (e) {
      if (!(e instanceof CompileError)) throw e;
      const why = e.error.message
        .replace(/^Linha \d+: /, "")
        .replace(/ Há mais \d+ erros? depois deste.*$/, "");
      tests.push(fail(t, plain(`o teste não encaixou no seu código: ${why}`)));
      continue;
    }
    const r = await execute(m, [], t.stdin ?? req.stdin ?? "", false, req.signal);
    exprOut += r.stdout;
    if (r.status === "ok") {
      const got = r.value ?? "null";
      tests.push(got === t.expect ? { name: t.name, pass: true } : fail(t, got));
    } else {
      tests.push(fail(t, plain(r.error?.message ?? "")));
      if (status === "ok") {
        status = r.status;
        error = r.error;
      }
    }
  }
  return { status, stdout: mainOut ?? exprOut, tests, ...(error ? { error } : {}), ...warned() };
}
const expected = (t: CodeTest): Partial<TestOutcome> => {
  const e = t.stdout ?? t.expect;
  return { ...(e === undefined ? {} : { expected: e }), ...(t.hint ? { hint: t.hint } : {}) };
};
/** A tela mostra o recebido como texto puro: ali as crases apareceriam. */
const plain = (s: string): string => s.replaceAll("`", "");
const fail = (t: CodeTest, got: string): TestOutcome => ({
  name: t.name,
  pass: false,
  got,
  ...expected(t),
});

export function createRunner(): CodeRunner {
  // Uma execução por vez: a biblioteca compilada é compartilhada.
  let last: Promise<unknown> = Promise.resolve();
  const one = async (req: RunRequest): Promise<RunResult> => {
    try {
      return await go(req);
    } catch (e) {
      if (e instanceof CompileError)
        return { status: "erro-compilacao", stdout: "", error: e.error, tests: [] };
      if (e instanceof Unsupported) {
        const line = e.src && e.pos !== undefined && !e.src.isLib ? e.src.line(e.pos) : 0;
        return {
          status: "nao-suportado",
          stdout: "",
          error: {
            message: `${line > 0 ? `Linha ${line}: ` : ""}este editor não simula ${e.what}. Seu código pode estar certo: rode no seu computador para conferir.`,
            ...(line > 0 ? { line } : {}),
          },
          tests: [],
        };
      }
      return {
        status: "nao-suportado",
        stdout: "",
        error: {
          message:
            "Este editor não conseguiu rodar este código, por uma falha dele e não sua. Rode no seu computador para conferir.",
          original: e instanceof Error ? e.message : String(e),
        },
        tests: [],
      };
    }
  };
  return {
    run(req) {
      const r = last.then(() => one(req));
      last = r;
      return r;
    },
  };
}
