// Pré-processador: #define (com e sem parâmetro, #, ##, __VA_ARGS__), condicionais e #include.
import { CompileError, type Origin, Unsupported } from "./diagnostics";
import { HEADER_USES, HEADERS, headerMacros, notSimulatedHeader } from "./headers";
import { lex, type Tok } from "./lexer";
import { near } from "./text";
import type { Target } from "./types";

interface Macro {
  params: string[] | null;
  variadic: boolean;
  body: Tok[];
}

const has = (t: Tok | undefined, s: string) => t?.k === "p" && t.s === s;
const uni = (a: ReadonlySet<string> | undefined, b: Iterable<string>) =>
  new Set([...(a ?? []), ...b]);

export class Preprocessor {
  private macros = new Map<string, Macro>();
  readonly headers = new Set<string>();
  private pack: number[] = [];
  private counter = 0;
  /** Funções que a pessoa escreveu: macros do sistema com o mesmo nome não entram. */
  own: ReadonlySet<string> = new Set();
  /** Linha de cada macro que a pessoa redefiniu com outro valor (o gcc avisa). */
  readonly redefined: { name: string; line: number }[] = [];

  constructor(readonly target: Target) {
    this.define(
      `#define __STDC__ 1
#define __STDC_VERSION__ 201112L
#define __STDC_HOSTED__ 1
#define __GNUC__ 16
#define __GNUC_MINOR__ 2
#define __CHAR_BIT__ 8
#define __ORDER_LITTLE_ENDIAN__ 1234
#define __ORDER_BIG_ENDIAN__ 4321
#define __BYTE_ORDER__ 1234
#define __SIZEOF_INT__ 4
#define __SIZEOF_POINTER__ ${target.ptr}
#define __SIZEOF_LONG__ ${target.long}
#define __DATE__ "Jan  1 2026"
#define __TIME__ "00:00:00"
`,
    );
  }

  private define(text: string) {
    if (text) this.run(lex(text, "motor"));
  }
  isMacro(name: string) {
    return this.macros.has(name);
  }

  include(h: string) {
    if (this.headers.has(h)) return;
    this.headers.add(h);
    for (const u of HEADER_USES[h] ?? []) this.include(u);
    this.define(headerMacros(h, this.target));
  }

  source(text: string, from: Origin): Tok[] {
    return this.run(lex(text, from));
  }

  /** Declarações de um cabeçalho do motor. As macros da pessoa vêm depois do `#include`. */
  system(toks: Tok[]): Tok[] {
    const { macros } = this;
    this.macros = new Map();
    const out = this.run(toks);
    this.macros = macros;
    return out;
  }

  private run(toks: Tok[]): Tok[] {
    // O gcc aponta o fim do arquivo na linha do último token, e não na linha vazia depois dele.
    const eof = toks[toks.length - 1] as Tok;
    const last = toks[toks.length - 2];
    if (last) Object.assign(eof, { line: last.line, col: last.col });
    const out: Tok[] = [];
    /** Pilha de `#if`: `on` = este ramo vale; `done` = algum ramo já valeu. */
    const conds: { on: boolean; done: boolean; outer: boolean; tok: Tok; els: boolean }[] = [];
    let text: Tok[] = [];
    const flush = () => {
      if (text.length) out.push(...this.expand(text));
      text = [];
    };
    let i = 0;
    while ((toks[i] as Tok).k !== "eof") {
      const t = toks[i] as Tok;
      const active = conds.length === 0 || (conds[conds.length - 1] as { on: boolean }).on;
      if (!(t.bol && has(t, "#"))) {
        if (active) {
          const pk = this.pack[this.pack.length - 1];
          text.push(
            pk && t.k === "id" && (t.s === "struct" || t.s === "union")
              ? Object.assign({}, t, { pack: pk })
              : t,
          );
        }
        i++;
        continue;
      }
      let j = i + 1;
      while (!(toks[j] as Tok).bol) j++;
      const line = toks.slice(i + 1, j);
      i = j;
      const d = line[0];
      const rest = line.slice(1);
      const cur = conds[conds.length - 1];
      switch (d?.s) {
        case undefined:
          break;
        case "if":
        case "ifdef":
        case "ifndef": {
          let on = false;
          if (active) {
            if (d.s === "if") on = this.cond(rest, d);
            else {
              if (rest[0]?.k !== "id")
                throw new CompileError(
                  `\`#${d.s}\` precisa do nome de uma macro.`,
                  `no macro name given in #${d.s} directive`,
                  d,
                );
              on = this.macros.has(rest[0].s) === (d.s === "ifdef");
            }
          }
          conds.push({ on, done: on, outer: active, tok: d, els: false });
          break;
        }
        case "elif":
        case "else":
        case "endif":
          if (!cur)
            throw new CompileError(`\`#${d.s}\` sem um \`#if\` antes.`, `#${d.s} without #if`, d);
          if (d.s === "endif") conds.pop();
          else if (d.s === "else") {
            if (cur.els) throw new CompileError("`#else` repetido.", "#else after #else", d);
            cur.els = true;
            cur.on = cur.outer && !cur.done;
            cur.done = true;
          } else {
            cur.on = cur.outer && !cur.done && this.cond(rest, d);
            cur.done ||= cur.on;
          }
          break;
        default:
          if (!active) break;
          flush();
          this.directive(d as Tok, rest);
      }
    }
    const open = conds[conds.length - 1];
    if (open)
      throw new CompileError(
        `Este \`#${open.tok.s}\` não foi fechado com \`#endif\`.`,
        `unterminated #${open.tok.s}`,
        open.tok,
      );
    flush();
    out.push(toks[i] as Tok);
    return out;
  }

  private directive(d: Tok, rest: Tok[]) {
    const words = rest
      .map((t) => (t.sp ? " " : "") + t.s)
      .join("")
      .trim();
    switch (d.s) {
      case "define": {
        const name = rest[0];
        if (name?.k !== "id")
          throw new CompileError(
            "`#define` precisa de um nome.",
            name ? "macro names must be identifiers" : "no macro name given in #define directive",
            name ?? d,
          );
        const opt = rest.find((x) => x.s === "__VA_OPT__" && x.k === "id");
        if (opt)
          throw new Unsupported(
            "`__VA_OPT__` é do C23 e não é simulado aqui. Use `##__VA_ARGS__`, que o gcc também aceita.",
            opt,
          );
        const m: Macro = { params: null, variadic: false, body: rest.slice(1) };
        if (has(rest[1], "(") && !(rest[1] as Tok).sp) {
          const params: string[] = [];
          let k = 2;
          while (k < rest.length && !has(rest[k], ")")) {
            const p = rest[k] as Tok;
            if (has(p, "...")) {
              m.variadic = true;
              params.push("__VA_ARGS__");
            } else if (p.k === "id" && has(rest[k + 1], "..."))
              throw new Unsupported(
                "Parâmetro variável com nome (`args...`) é uma extensão do gcc. Use `...` e `__VA_ARGS__`.",
                p,
              );
            else if (p.k === "id") params.push(p.s);
            else
              throw new CompileError(
                `Parâmetro inválido na macro \`${name.s}\`.`,
                `expected parameter name, found "${p.s}"`,
                p,
              );
            k++;
            if (has(rest[k], ",")) k++;
          }
          if (k >= rest.length)
            throw new CompileError(
              `Falta o \`)\` da lista de parâmetros da macro \`${name.s}\`.`,
              "expected ')' in macro parameter list",
              d,
            );
          m.params = params;
          m.body = rest.slice(k + 1);
        }
        if (name.from === "motor" && this.own.has(name.s)) break;
        const old = this.macros.get(name.s);
        const key = (x: Macro) => `${x.params}|${x.body.map((t) => t.s).join(" ")}`;
        if (old && name.from === "pessoa" && key(old) !== key(m))
          this.redefined.push({ name: name.s, line: name.line });
        this.macros.set(name.s, m);
        break;
      }
      case "undef":
        if (rest[0]) this.macros.delete(rest[0].s);
        break;
      case "include": {
        const m = /^(?:<([^>]+)>|"([^"]+)")/.exec(words.replace(/\s+/g, ""));
        const h = (m?.[1] ?? m?.[2] ?? "").trim();
        if (!m)
          throw new CompileError(
            "`#include` espera o nome entre `<` e `>` ou entre aspas.",
            '#include expects "FILENAME" or <FILENAME>',
            d,
          );
        if (HEADERS.includes(h)) {
          this.include(h);
          break;
        }
        const why = notSimulatedHeader(h);
        if (why) throw new Unsupported(`\`${h}\` ${why}.`, d);
        const close = near(h, HEADERS, 2);
        if (!close && m[2])
          throw new Unsupported(
            `\`${h}\` seria outro arquivo do seu projeto, e o editor daqui tem um arquivo só. Coloque as declarações dele neste arquivo.`,
            d,
          );
        if (!close)
          throw new Unsupported(
            `\`${h}\` não faz parte deste simulador. Se for de uma biblioteca, o exercício precisa ser feito na sua máquina; se não, confira o nome.`,
            d,
          );
        throw new CompileError(
          `O cabeçalho \`${h}\` não existe. Você quis dizer \`${close}\`?`,
          `${h}: No such file or directory`,
          d,
        );
      }
      case "error":
        throw new CompileError(`O \`#error\` foi alcançado: ${words}`, `#error ${words}`, d);
      case "pragma": {
        const m = /^pack\s*\((?:(push|pop)\s*,?)?\s*(\d*)\s*\)/.exec(words.replace(/\s+/g, " "));
        if (!m) break;
        const n = Number(m[2] || 0);
        if (m[1] === "push") this.pack.push(n || (this.pack[this.pack.length - 1] ?? 0));
        else if (m[1] === "pop") this.pack.pop();
        else this.pack = n ? [n] : [];
        break;
      }
      case "warning":
      case "line":
      case "ident":
        break;
      default:
        throw new CompileError(
          `A diretiva \`#${d.s}\` não existe.`,
          `invalid preprocessing directive #${d.s}`,
          d,
        );
    }
  }

  // ---------- expansão ----------

  private expand(list: Tok[]): Tok[] {
    const out: Tok[] = [];
    const st = list.slice().reverse();
    while (st.length) {
      const t = st.pop() as Tok;
      if (t.k !== "id" || t.hide?.has(t.s)) {
        out.push(t);
        continue;
      }
      const num = (n: number) => out.push({ ...t, k: "num", s: String(n) });
      if (t.s === "__LINE__") {
        num(t.line);
        continue;
      }
      if (t.s === "__COUNTER__") {
        num(this.counter++);
        continue;
      }
      if (t.s === "__FILE__") {
        out.push({ ...t, k: "str", s: '"main.c"' });
        continue;
      }
      const m = this.macros.get(t.s);
      if (!m) {
        out.push(t);
        continue;
      }
      let body: Tok[];
      if (m.params === null) body = this.subst(m, [], t, uni(t.hide, [t.s]));
      else {
        if (!has(st[st.length - 1], "(")) {
          out.push(t);
          continue;
        }
        const { args, close } = this.args(st, t);
        const np = m.params.length;
        if (np === 1 && args.length === 0) args.push([]);
        if (np === 0 && args.length === 1 && (args[0] as Tok[]).length === 0) args.pop();
        if (m.variadic) {
          if (args.length >= np) {
            const tail = args.splice(np - 1);
            args.push(
              tail.flatMap((a, i) =>
                i ? [{ ...t, k: "p" as const, s: ",", sp: false }, ...a] : a,
              ),
            );
          } else if (args.length === np - 1) args.push([]);
        }
        if (args.length !== np)
          throw new CompileError(
            `A macro \`${t.s}\` recebe ${np} argumento${np === 1 ? "" : "s"}, mas aqui tem ${args.length}.`,
            args.length < np
              ? `macro "${t.s}" requires ${np} arguments, but only ${args.length} given`
              : `macro "${t.s}" passed ${args.length} arguments, but takes just ${np}`,
            t,
          );
        const common = [...(t.hide ?? [])].filter((h) => close.hide?.has(h));
        body = this.subst(m, args, t, uni(new Set(common), [t.s]));
      }
      for (let i = body.length - 1; i >= 0; i--) st.push(body[i] as Tok);
    }
    return out;
  }

  /** Lê os argumentos de uma macro do topo da pilha. */
  private args(st: Tok[], at: Tok): { args: Tok[][]; close: Tok } {
    st.pop();
    const args: Tok[][] = [];
    let cur: Tok[] = [];
    let depth = 0;
    while (st.length) {
      const t = st.pop() as Tok;
      if (depth === 0 && has(t, ")")) {
        args.push(cur);
        return { args, close: t };
      }
      if (depth === 0 && has(t, ",")) {
        args.push(cur);
        cur = [];
        continue;
      }
      if (has(t, "(")) depth++;
      if (has(t, ")")) depth--;
      cur.push(t);
    }
    throw new CompileError(
      `A chamada da macro \`${at.s}\` não foi fechada com \`)\`.`,
      `unterminated argument list invoking macro "${at.s}"`,
      at,
    );
  }

  private subst(m: Macro, args: Tok[][], at: Tok, hide: Set<string>): Tok[] {
    const out: Tok[] = [];
    const pos = (t: Tok | undefined) => (t?.k === "id" && m.params ? m.params.indexOf(t.s) : -1);
    const place = (t: Tok): Tok => ({
      ...t,
      line: at.line,
      col: at.col,
      from: at.from,
      hide: uni(t.hide, hide),
      mac: t.mac ?? { name: at.s, line: t.line, col: t.col, from: t.from },
    });
    const own = (list: Tok[], sp: boolean) =>
      list.map((t, i) => ({ ...t, sp: i ? t.sp : sp, hide: uni(t.hide, hide) }));
    for (let i = 0; i < m.body.length; i++) {
      const t = m.body[i] as Tok;
      const next = m.body[i + 1];
      if (has(t, "#") && m.params && pos(next) >= 0) {
        const s = (args[pos(next)] as Tok[]).map((x, k) => (k && x.sp ? " " : "") + x.s).join("");
        out.push(place({ ...t, k: "str", s: `"${s.replace(/(["\\])/g, "\\$1")}"` }));
        i++;
        continue;
      }
      if (has(t, "##") && next && out.length) {
        const k = pos(next);
        const right = k >= 0 ? (args[k] as Tok[]) : [next];
        i++;
        // `, ## __VA_ARGS__`: some com a vírgula quando não há argumentos.
        if (has(out[out.length - 1], ",") && next.s === "__VA_ARGS__") {
          if (right.length === 0) out.pop();
          else out.push(...own(this.expand(right), true));
          continue;
        }
        if (right.length === 0) continue;
        const l = out.pop() as Tok;
        const glued = lex(l.s + (right[0] as Tok).s, at.from).slice(0, -1);
        if (glued.length !== 1)
          throw new CompileError(
            `\`##\` não consegue juntar \`${l.s}\` e \`${(right[0] as Tok).s}\` num nome só.`,
            `pasting "${l.s}" and "${(right[0] as Tok).s}" does not give a valid preprocessing token`,
            at,
          );
        out.push(place({ ...(glued[0] as Tok), sp: l.sp }), ...own(right.slice(1), false));
        continue;
      }
      const k = pos(t);
      if (k >= 0) {
        const raw = args[k] as Tok[];
        if (has(next, "##")) {
          // Argumento vazio à esquerda de ##: o resultado é só o lado direito.
          if (raw.length === 0) {
            const after = m.body[i + 2];
            const ka = pos(after);
            if (after) out.push(...(ka >= 0 ? own(args[ka] as Tok[], t.sp) : [place(after)]));
            i += 2;
          } else out.push(...own(raw, t.sp));
        } else out.push(...own(this.expand(raw), t.sp));
        continue;
      }
      out.push(place(t));
    }
    return out;
  }

  // ---------- #if ----------

  private cond(line: Tok[], at: Tok): boolean {
    const toks: Tok[] = [];
    for (let i = 0; i < line.length; i++) {
      const t = line[i] as Tok;
      if (t.k === "id" && t.s === "defined") {
        const par = has(line[i + 1], "(");
        const name = line[i + (par ? 2 : 1)];
        i += par ? 3 : 1;
        toks.push({ ...t, k: "num", s: name && this.macros.has(name.s) ? "1" : "0" });
      } else toks.push(t);
    }
    const ts = this.expand(toks);
    let p = 0;
    const fail = (): never => {
      throw new CompileError(
        `A condição de \`#${at.s}\` não é uma conta de inteiros válida.`,
        ts.length
          ? "missing binary operator or operand in preprocessor expression"
          : `#${at.s} with no expression`,
        at,
      );
    };
    const PREC: Record<string, number> = {
      "||": 1,
      "&&": 2,
      "|": 3,
      "^": 4,
      "&": 5,
      "==": 6,
      "!=": 6,
      "<": 7,
      ">": 7,
      "<=": 7,
      ">=": 7,
      "<<": 8,
      ">>": 8,
      "+": 9,
      "-": 9,
      "*": 10,
      "/": 10,
      "%": 10,
    };
    const unary = (): bigint => {
      const t = ts[p++];
      if (!t) return fail();
      if (t.k === "num") {
        const s = t.s.replace(/'/g, "").replace(/[uUlL]+$/, "");
        try {
          return BigInt(/^0[0-7]+$/.test(s) ? `0o${s.slice(1)}` : s);
        } catch {
          return fail();
        }
      }
      if (t.k === "chr") return BigInt(t.s.charCodeAt(1));
      if (t.k === "id") return t.s === "true" ? 1n : 0n;
      if (t.s === "(") {
        const v = ternary();
        if (ts[p++]?.s !== ")") fail();
        return v;
      }
      if (t.s === "!") return unary() === 0n ? 1n : 0n;
      if (t.s === "-") return -unary();
      if (t.s === "+") return unary();
      if (t.s === "~") return ~unary();
      return fail();
    };
    const binary = (min: number): bigint => {
      let a = unary();
      for (;;) {
        const op = ts[p];
        const pr = op?.k === "p" ? PREC[op.s] : undefined;
        if (!op || !pr || pr < min) return a;
        p++;
        const b = binary(pr + 1);
        const bit = (x: boolean) => (x ? 1n : 0n);
        if ((op.s === "/" || op.s === "%") && b === 0n) fail();
        const f: Record<string, () => bigint> = {
          "||": () => bit(a !== 0n || b !== 0n),
          "&&": () => bit(a !== 0n && b !== 0n),
          "|": () => a | b,
          "^": () => a ^ b,
          "&": () => a & b,
          "==": () => bit(a === b),
          "!=": () => bit(a !== b),
          "<": () => bit(a < b),
          ">": () => bit(a > b),
          "<=": () => bit(a <= b),
          ">=": () => bit(a >= b),
          "<<": () => a << b,
          ">>": () => a >> b,
          "+": () => a + b,
          "-": () => a - b,
          "*": () => a * b,
          "/": () => a / b,
          "%": () => a % b,
        };
        a = (f[op.s] as () => bigint)();
      }
    };
    const ternary = (): bigint => {
      const c = binary(1);
      if (ts[p]?.s !== "?") return c;
      p++;
      const a = ternary();
      if (ts[p++]?.s !== ":") fail();
      const b = ternary();
      return c !== 0n ? a : b;
    };
    const v = ternary();
    if (p < ts.length) fail();
    return v !== 0n;
  }
}
