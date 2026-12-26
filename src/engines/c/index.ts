// Motor C (ADR 0011): roda C11 no navegador, com uma placa simulada quando o exercício pede.
// Caminho: pré-processador → parser com tipos → instruções → máquina com memória vigiada.
import type { CodeRunner, RunRequest, RunResult, TestOutcome } from "@/application/practice/runner";
import type { BoardSpec } from "@/domain/lesson";
import { arduinoLib } from "./arduino";
import type { FnDef } from "./ast";
import { Board } from "./board";
import { checkPin } from "./checks";
import { Program, UndefinedRef } from "./codegen";
import {
  BoardReset,
  CompileError,
  Exit,
  Fault,
  type Loc,
  SimEnd,
  Timeout,
  Unsupported,
  type Warning,
} from "./diagnostics";
import { floatText } from "./format";
import { fskDecls } from "./fsk32";
import { lex } from "./lexer";
import { libc } from "./libc";
import { type Code, Machine } from "./machine";
import { Parser } from "./parser";
import { Preprocessor } from "./preprocessor";
import { type CType, isCharLike, MCU, PC, unqual } from "./types";

/** O contrato não tem campo para avisos (o `-Wall` do gcc); vão aqui para quem quiser mostrar. */
export interface CRunResult extends RunResult {
  warnings?: Warning[];
}

/** Ciclos de CPU antes de desistir. Cada nó da árvore gasta 2. */
const LIMIT = 240_000_000;
/** Na placa o que corta é o fim da simulação. Isto só pega 30 s seguidos de conta sem pausa. */
const BOARD_LIMIT = 480_000_000;
const SLICE = 2_000_000;
/** Pilha da placa: generosa para um microcontrolador, curta para recursão sem fim. */
const BOARD_STACK = 64 << 10;
const DEFAULT_BOARD: BoardSpec = { durationMs: 2000 };
const NO_MAIN =
  "Compilou sem erros. Não há `main` (nem `setup` e `loop`) para executar: use Verificar para testar as suas funções.\n";

interface Built {
  m: Machine;
  prog: Program;
  parser: Parser;
  board: BoardSpec | null;
  arduino: boolean;
  /** Funções do programa pelo nome: a placa procura nelas os tratadores de interrupção. */
  byName: Map<string, Code>;
  entry: { main?: Code; setup?: Code; loop?: Code };
  /** Uma função por teste com `expr`, na ordem de `tests`. */
  exprs: (Code | undefined)[];
  warnings: Warning[];
}

const stripped = (src: string) => src.replace(/\/\*[\s\S]*?\*\/|\/\/[^\n]*/g, " ");

function build(req: RunRequest): Built {
  const all = stripped(`${req.setup ?? ""}\n${req.code}`);
  const includes = (h: string) => new RegExp(`#\\s*include\\s*[<"]${h}[>"]`).test(all);
  const sketch =
    /\bvoid\s+setup\s*\(/.test(all) && /\bvoid\s+loop\s*\(/.test(all) && !/\bmain\s*\(/.test(all);
  const arduino = sketch || includes("Arduino\\.h");
  const board = req.board ?? (arduino || includes("fsk32\\.h") ? DEFAULT_BOARD : null);
  const target = board ? MCU : PC;

  const pre = new Preprocessor(target);
  // `max`, `min`… são macros no Arduino. Se a pessoa escreveu a própria função, ela vale.
  pre.own = new Set([...all.matchAll(/\b(\w+)\s*\([^(){};]*\)\s*\{/g)].map((x) => x[1] as string));
  if (arduino) pre.include("Arduino.h");
  const parser = new Parser({
    target,
    arduino,
    headers: pre.headers,
    lib: (n) => libc.get(n) ?? arduinoLib.get(n),
    libNames: function* () {
      yield* libc.keys();
      yield* arduinoLib.keys();
    },
  });
  const hidden = req.setup ? pre.source(req.setup, "setup") : null;
  const toks = pre.source(req.code, "pessoa");
  if (pre.headers.has("fsk32.h")) parser.program(pre.system(lex(fskDecls, "motor")));
  if (hidden) parser.program(hidden);
  parser.program(toks);
  if (req.tests.some((t) => t.expr !== undefined)) pre.headers.add("teste");
  const defs = req.tests.map((t, i): FnDef | undefined => {
    if (t.expr === undefined) return undefined;
    try {
      return parser.testFn(pre.source(t.expr, "teste"), i);
    } catch (e) {
      if (!(e instanceof CompileError)) throw e;
      const gone = /'(\w+)' undeclared|implicit declaration of function '(\w+)'/.exec(e.original);
      if (gone)
        throw new CompileError(
          `O teste "${t.name}" procura \`${gone[1] ?? gone[2]}\`, que não existe no seu código. Confira o nome pedido no enunciado: maiúscula e minúscula contam.`,
          e.original,
        );
      throw new CompileError(
        `O teste "${t.name}" usa \`${t.expr}\`, que não combina com o seu código. ${e.message} Confira o nome, os parâmetros e o que o enunciado pede.`,
        e.original,
      );
    }
  });
  const m = new Machine(target.ptr);
  if (board) m.stackLimit = BOARD_STACK;
  const prog = new Program(m, parser, target);
  const byName = new Map<string, Code>();
  for (const d of parser.fns) {
    const c = prog.codes.get(d.sym);
    if (c && !defs.includes(d)) byName.set(d.sym.name, c);
  }
  return {
    m,
    prog,
    parser,
    board,
    arduino,
    byName,
    entry: { main: byName.get("main"), setup: byName.get("setup"), loop: byName.get("loop") },
    exprs: defs.map((d) => d && prog.codes.get(d.sym)),
    warnings: parser.warnings,
  };
}

// ---------- execução ----------

const pause = () => new Promise<void>((r) => setTimeout(r, 0));

class Runner {
  private last = 0;
  constructor(
    readonly b: Built,
    readonly signal?: AbortSignal,
  ) {}

  /** Devolve a vez à aba a cada poucos milissegundos, para ela não travar. */
  private async breathe() {
    if (this.signal?.aborted) throw new Timeout("A execução foi interrompida.");
    const now = performance.now();
    if (now - this.last < 12) return;
    await pause();
    this.last = performance.now();
  }

  /** Executa uma função até o fim. */
  private async call(c: Code, args: number[] = []): Promise<number | undefined> {
    const { m } = this.b;
    m.start(c, args);
    while (!m.run(SLICE)) await this.breathe();
    return m.ret;
  }

  /** Executa `main`. Quem pede `argc` e `argv` recebe só o nome do programa. */
  private main(c: Code) {
    const { m } = this.b;
    if (c.def.sym.t.params.length < 2) return this.call(c);
    const { tok } = c.def.sym;
    const name = m.hidden(9, tok);
    m.poke(name, [...new TextEncoder().encode("programa"), 0], tok);
    const argv = m.hidden(2 * m.ptr, tok);
    const cells = m.ptr === 8 ? new BigUint64Array([BigInt(name), 0n]) : new Uint32Array([name, 0]);
    m.poke(argv, new Uint8Array(cells.buffer), tok);
    return this.call(c, [1, argv]);
  }

  fresh(stdin: string, showErr: boolean): Board | null {
    const { m, board } = this.b;
    m.bus = null;
    m.cyc = 0;
    m.outLen = 0;
    m.warnings = [];
    m.showErr = showErr;
    m.stdin = new TextEncoder().encode(stdin);
    this.b.prog.reset();
    m.limits(LIMIT);
    if (!board) return null;
    const bd = new Board(m, board, this.b.arduino, this.b.byName);
    m.bus = bd;
    // Sem programa principal não há fim marcado: só as funções dos testes rodam.
    const { entry } = this.b;
    if (!entry.main && !entry.setup && !entry.loop) bd.end = Number.POSITIVE_INFINITY;
    m.limits(BOARD_LIMIT);
    return bd;
  }

  /** Programa inteiro. Devolve a placa, já parada no fim da simulação. */
  async program(stdin: string, showErr: boolean): Promise<Board | null> {
    const { m, prog, entry } = this.b;
    this.last = performance.now();
    const bd = this.fresh(stdin, showErr);
    if (!bd) {
      try {
        const code = (await this.main(entry.main as Code)) ?? 0;
        if (code) throw new Exit(code);
      } catch (e) {
        if (!(e instanceof Exit)) throw e;
        if (e.code & 255)
          throw new Fault(
            `O programa terminou com o código ${e.code & 255}. O \`main\` devolve 0 quando deu tudo certo, e outro número avisa que algo falhou: confira o \`return\` ou o \`exit\` que levou a isso.`,
            `exit status ${e.code & 255}`,
          );
      }
      const leak = m.leaked();
      if (leak.count)
        m.warnings.push({
          message: `O programa terminou com ${leak.bytes} byte${leak.bytes === 1 ? "" : "s"} de \`malloc\` sem \`free\`.`,
          line: leak.line || undefined,
          original: `ERROR: LeakSanitizer: detected memory leaks (${leak.bytes} byte(s) in ${leak.count} allocation(s))`,
        });
      return null;
    }
    for (;;) {
      try {
        if (entry.main) await this.main(entry.main);
        else {
          if (entry.setup) await this.call(entry.setup);
          const idle = [0, -1, -1];
          while (entry.loop) {
            await this.call(entry.loop);
            m.idle(idle, 1, entry.loop.def.sym.tok, null, "");
          }
        }
        // `main` terminou: a CPU fica parada, mas os periféricos e as interrupções continuam.
        for (;;) {
          bd.advance(Math.max(m.cyc + 1, Math.min(bd.next(), bd.end)));
          await this.breathe();
        }
      } catch (e) {
        if (e instanceof BoardReset) {
          prog.reset();
          bd.reset(e.motive);
          m.retime();
          continue;
        }
        if (e instanceof SimEnd || e instanceof Exit) {
          bd.freeze();
          for (const message of [...bd.gateNotes(), ...(bd.silent ? [bd.silent] : [])])
            m.warnings.push({ message });
          m.limits(LIMIT);
          return bd;
        }
        throw e;
      }
    }
  }

  async expr(c: Code): Promise<string> {
    const v = await this.call(c);
    return this.show(v, c.def.sym.t.ret);
  }

  /** Valor como texto: `%d`, `%u`, `%g` ou `%s`, conforme o tipo. */
  private show(v: number | undefined, t: CType): string {
    if (v === undefined || t.k === "void") return "";
    if (t.k === "float") {
      if (!Number.isFinite(v)) return Number.isNaN(v) ? "nan" : v < 0 ? "-inf" : "inf";
      return (v < 0 || Object.is(v, -0) ? "-" : "") + floatText(Math.abs(v), "g", 6);
    }
    if (t.k === "ptr") {
      if (v === 0) return "(nil)";
      if (isCharLike(unqual(t.to))) return this.b.m.text(v, { line: 0, col: 0, from: "teste" });
      return `0x${v.toString(16)}`;
    }
    return String(v);
  }
}

// ---------- resultado ----------

const trimOut = (s: string) =>
  s
    .replace(/\r/g, "")
    .split("\n")
    .map((l) => l.trimEnd())
    .join("\n")
    .trimEnd();

/** Transforma um problema em resultado; `null` se for defeito do próprio motor. */
function failure(e: unknown, m?: Machine): Pick<RunResult, "status" | "error"> {
  const at = (loc?: Loc) => {
    const l = loc?.from === "pessoa" ? loc : m?.userLoc(loc);
    return l ? { line: l.line, column: l.col } : {};
  };
  if (e instanceof CompileError) {
    const inSetup = e.loc?.from === "setup" ? " (no código que o exercício já traz)" : "";
    return {
      status: "erro-compilacao",
      error: {
        message: e.message + inSetup,
        original: `error: ${e.original}`,
        ...(e.loc?.from === "pessoa" && { line: e.loc.line, column: e.loc.col }),
      },
    };
  }
  if (e instanceof UndefinedRef)
    return {
      status: "erro-compilacao",
      error: {
        message: `\`${e.sym.name}\` foi declarada e chamada, mas a função nunca foi escrita: falta o corpo dela, com \`{ }\`.`,
        original: `undefined reference to \`${e.sym.name}'`,
        ...(e.loc.from === "pessoa" && { line: e.loc.line }),
      },
    };
  if (e instanceof Unsupported)
    return { status: "nao-suportado", error: { message: e.message, ...at(e.loc) } };
  if (e instanceof Fault)
    return {
      status: "erro-execucao",
      error: { message: e.message, original: e.original, ...at(e.loc) },
    };
  if (e instanceof Timeout)
    return { status: "tempo-esgotado", error: { message: e.message, ...at(e.loc) } };
  // Daqui para baixo o defeito é do motor: nunca contar como erro da pessoa.
  return {
    status: "nao-suportado",
    error: {
      message: `O simulador não conseguiu executar este programa (${e instanceof Error ? e.message : String(e)}). O código pode estar certo.`,
    },
  };
}

export async function runC(req: RunRequest): Promise<CRunResult> {
  let built: Built;
  try {
    built = build(req);
  } catch (e) {
    return { ...failure(e), stdout: "", tests: [] } as CRunResult;
  }
  const { m, entry } = built;
  const r = new Runner(built, req.signal);
  const runnable = !!(entry.main || entry.setup || entry.loop);
  const warnings = () => [...built.warnings, ...m.warnings];

  if (req.tests.length === 0) {
    if (!runnable) return { status: "ok", stdout: NO_MAIN, tests: [], warnings: warnings() };
    let bd: Board | null = null;
    try {
      bd = await r.program(req.stdin ?? "", true);
      return {
        status: "ok",
        stdout: m.output(),
        tests: [],
        pins: bd?.traces(),
        warnings: warnings(),
      };
    } catch (e) {
      const pins = (m.bus as Board | null)?.traces();
      return {
        ...failure(e, m),
        stdout: m.output(),
        tests: [],
        pins,
        warnings: warnings(),
      } as CRunResult;
    }
  }

  const tests: TestOutcome[] = [];
  let bad: Pick<RunResult, "status" | "error"> | null = null;
  let stdout = "";
  let shown = false;
  let pins: RunResult["pins"];
  /** Última simulação da placa: os testes sem entrada própria dividem a mesma. */
  let sim = null as { bd: Board; stdin: string; out: string } | null;
  let ran = null as { stdin: string; out: string } | null;

  for (const [i, t] of req.tests.entries()) {
    const base = { name: t.name, ...(t.hint !== undefined && { hint: t.hint }) };
    const stdin = t.stdin ?? req.stdin ?? "";
    const code = built.exprs[i];
    if (bad && bad.status !== "erro-execucao") {
      tests.push({ ...base, pass: false, got: "não chegou a rodar" });
      continue;
    }
    try {
      if (built.board && runnable) {
        if (sim?.stdin !== stdin) {
          const bd = (await r.program(stdin, false)) as Board;
          pins ??= bd.traces();
          sim = { bd, stdin, out: m.output() };
          if (!shown) stdout = sim.out;
          shown = true;
        }
      } else if (code) r.fresh(stdin, false);
      if (code) {
        const got = await r.expr(code);
        const expected = t.expect ?? "";
        tests.push({ ...base, pass: got.trim() === expected.trim(), expected, got });
        if (!built.board || !runnable) stdout += m.output();
      } else if (t.pin) {
        if (!sim)
          throw new Unsupported(
            "Este teste mede um pino, e o programa não tem `main` nem `setup` e `loop`.",
          );
        tests.push({ ...base, ...checkPin(sim.bd, t.pin, base.hint) });
      } else {
        const expected = t.stdout ?? t.expect ?? "";
        let out = sim?.out;
        if (out === undefined) {
          if (!runnable)
            throw new CompileError(
              "Falta a função `main`: é por ela que o programa começa.",
              "undefined reference to `main'",
            );
          if (ran?.stdin !== stdin) {
            await r.program(stdin, false);
            ran = { stdin, out: m.output() };
          }
          out = (ran as { out: string }).out;
        }
        const pass = trimOut(out) === trimOut(expected);
        if (!shown || (!pass && tests.every((x) => x.pass))) stdout = out;
        shown = true;
        // Serial muda: em vez de um texto vazio, a razão.
        const quiet = !out && sim ? sim.bd.silent || sim.bd.gateNotes()[0] : "";
        tests.push({ ...base, pass, expected, got: quiet ? `Nada saiu. ${quiet}` : out });
      }
    } catch (e) {
      const f = failure(e, m);
      if (m.outLen && (!shown || tests.every((x) => x.pass))) stdout = m.output();
      shown = true;
      bad ??= f;
      sim = null;
      ran = null;
      pins ??= (m.bus as Board | null)?.traces();
      tests.push({
        ...base,
        pass: false,
        ...((t.expect ?? t.stdout) !== undefined && { expected: t.expect ?? t.stdout }),
        got: f.error?.message ?? "",
      });
    }
  }
  return { status: "ok", ...bad, stdout, tests, pins, warnings: warnings() };
}

export function createRunner(): CodeRunner {
  return { run: runC };
}
