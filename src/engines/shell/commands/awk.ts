// awk (GNU): o programa vira uma árvore de funções e roda registro a registro.
import type { Cmd, CommandFn } from "../cmd";
import { convert } from "../format";
import { FsError, type Inode } from "../fs";
import { type Co, Quit, Runaway } from "../kernel";
import { RegexError, toJs } from "../regex";
import { strftime } from "../time";

/** Texto que veio de fora e parece número: compara como número. */
class StrNum {
  constructor(
    readonly s: string,
    readonly n: number,
  ) {}
}
type Val = string | number | StrNum | undefined;
type Arr = Map<string, Val>;
interface Cell {
  v?: Val;
  arr?: Arr;
  /** Parâmetro ainda sem tipo: se virar vetor, o de quem chamou também vira. */
  ref?: Cell;
}
type Ex = () => Val;
type Run = () => void;

class Next extends Error {}
class NextFile extends Error {}
class Break extends Error {}
class Continue extends Error {}
class Exit extends Error {}
class Return extends Error {
  constructor(readonly v: Val) {
    super("return");
  }
}
class Fatal extends Error {}
class Syntax extends Error {
  constructor(
    readonly at: number,
    msg: string,
  ) {
    super(msg);
  }
}

const NUM = /^\s*[-+]?(?:\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?)/;
const LOOKS = /^\s*[-+]?(?:\d+\.?\d*(?:[eE][-+]?\d+)?|\.\d+(?:[eE][-+]?\d+)?)\s*$/;
const toNum = (s: string): number => {
  const m = NUM.exec(s);
  return m ? Number(m[0]) || 0 : 0;
};
/** Texto de campo ou de entrada: numérico se parecer número. */
const input = (s: string): Val => (LOOKS.test(s) ? new StrNum(s, Number(s)) : s);

interface Tok {
  t: "num" | "str" | "re" | "name" | "func" | "kw" | "op" | "nl" | "eof";
  v: string;
  n?: number;
  at: number;
  call?: boolean;
}
const KEYWORDS = new Set(
  "BEGIN END BEGINFILE ENDFILE function func if else while for do break continue next nextfile exit return delete in getline print printf switch case default".split(
    " ",
  ),
);
const FUNCS = new Set(
  "length substr index split sub gsub gensub match sprintf sin cos atan2 exp log sqrt int rand srand tolower toupper system close fflush systime strftime mktime asort asorti strtonum and or xor lshift rshift compl patsplit typeof isarray".split(
    " ",
  ),
);
const SIMPLE: Record<string, string> = {
  n: "\n",
  t: "\t",
  r: "\r",
  "\\": "\\",
  '"': '"',
  "/": "/",
  a: "\x07",
  b: "\b",
  f: "\f",
  v: "\v",
  "\n": "",
};

function lex(src: string, warn: (s: string) => void): Tok[] {
  const out: Tok[] = [];
  let i = 0;
  const operand = () => {
    const p = out[out.length - 1];
    return (
      p !== undefined &&
      (/^(num|str|name|func)$/.test(p.t) || (p.t === "op" && /^(\)|\]|\$|\+\+|--)$/.test(p.v)))
    );
  };
  while (i < src.length) {
    const ch = src[i] as string;
    const at = i;
    if (ch === "\n") {
      out.push({ t: "nl", v: "\n", at });
      i++;
    } else if (/\s/.test(ch)) i++;
    else if (ch === "\\" && /^\\\r?\n/.test(src.slice(i))) i += src[i + 1] === "\r" ? 3 : 2;
    else if (ch === "#") while (i < src.length && src[i] !== "\n") i++;
    else if (/\d/.test(ch) || (ch === "." && /\d/.test(src[i + 1] ?? ""))) {
      const m = /^(?:0[xX][0-9a-fA-F]+|(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?)/.exec(
        src.slice(i),
      ) as RegExpExecArray;
      // Como no gawk, `010` no programa é octal; na entrada, continua dez.
      const n = /^0[0-7]+$/.test(m[0]) ? Number.parseInt(m[0], 8) : Number(m[0]);
      out.push({ t: "num", v: m[0], n, at });
      i += m[0].length;
    } else if (/[A-Za-z_]/.test(ch)) {
      const m = /^\w+/.exec(src.slice(i)) as RegExpExecArray;
      i += m[0].length;
      out.push({
        t: KEYWORDS.has(m[0]) ? "kw" : FUNCS.has(m[0]) ? "func" : "name",
        v: m[0] === "func" ? "function" : m[0],
        at,
        call: src[i] === "(",
      });
    } else if (ch === '"') {
      let s = "";
      i++;
      for (;;) {
        const c = src[i];
        if (c === undefined || c === "\n") throw new Syntax(at, "unterminated string");
        if (c === '"') break;
        if (c !== "\\") {
          s += c;
          i++;
          continue;
        }
        const n = src[++i] ?? "";
        i++;
        if (SIMPLE[n] !== undefined) s += SIMPLE[n];
        else if (/[0-7]/.test(n)) {
          const m = /^[0-7]{1,3}/.exec(src.slice(i - 1)) as RegExpExecArray;
          s += String.fromCharCode(Number.parseInt(m[0], 8));
          i += m[0].length - 1;
        } else if (n === "x" && /[0-9a-fA-F]/.test(src[i] ?? "")) {
          const m = /^[0-9a-fA-F]{1,2}/.exec(src.slice(i)) as RegExpExecArray;
          s += String.fromCharCode(Number.parseInt(m[0], 16));
          i += m[0].length;
        } else if (/[&SsWwyB<>]/.test(n)) s += `\\${n}`;
        else {
          warn(`warning: escape sequence \`\\${n}' treated as plain \`${n}'`);
          s += n;
        }
      }
      i++;
      out.push({ t: "str", v: s, at });
    } else if (ch === "/" && !operand()) {
      let s = "";
      let inside = false;
      i++;
      for (;;) {
        const c = src[i];
        if (c === undefined || c === "\n") throw new Syntax(at, "unterminated regexp");
        if (c === "\\") {
          s += src[i + 1] === "/" ? "/" : c + (src[i + 1] ?? "");
          i += 2;
          continue;
        }
        if (c === "[" && !inside) {
          inside = true;
          s += c;
          i++;
          if (src[i] === "^") s += src[i++];
          if (src[i] === "]") s += src[i++];
          continue;
        }
        if (inside && c === "[" && src[i + 1] === ":") {
          const e = src.indexOf(":]", i);
          if (e > 0) {
            s += src.slice(i, e + 2);
            i = e + 2;
            continue;
          }
        }
        if (c === "]") inside = false;
        if (c === "/" && !inside) break;
        s += c;
        i++;
      }
      i++;
      out.push({ t: "re", v: s, at });
    } else {
      const m =
        /^(\*\*=|\*\*|\+\+|--|\+=|-=|\*=|\/=|%=|\^=|==|<=|>=|!=|!~|&&|\|\||>>|\|&|[-+*/%^!<>|?:~$=,;(){}[\]])/.exec(
          src.slice(i),
        );
      if (!m) throw new Syntax(at, "syntax error");
      out.push({ t: "op", v: m[0] === "**" ? "^" : m[0] === "**=" ? "^=" : m[0], at });
      i += m[0].length;
    }
  }
  out.push({ t: "eof", v: "", at: src.length });
  return out;
}

interface Func {
  params: string[];
  body?: Run;
}
type Source = { text: string; at: number };

export const awk: CommandFn = function* (c: Cmd): Co {
  c.usageCode = 2;
  const o = c.opts(
    "F:v:f:e:Vh",
    { "field-separator:": "F", "assign:": "v", "file:": "f", "source:": "e", csv: "csv" },
    "-bcCdDEgiIklLMnNoOprSst --characters-as-bytes --traditional --posix --re-interval --sandbox --lint --profile --pretty-print --include",
    { stop: true },
  );
  const parts = o.list.filter((x) => x.name === "f" || x.name === "e");
  let src = "";
  let named = "cmd. line";
  if (parts.length === 0) {
    const s = o.rest.shift();
    if (s === undefined) {
      c.err(
        "Usage: awk [POSIX or GNU style options] -f progfile [--] file ...\nUsage: awk [POSIX or GNU style options] [--] 'program' file ...\n",
      );
      c.err("Veja: man awk\n");
      return 1;
    }
    src = s;
  } else
    for (const p of parts) {
      if (p.name === "e") {
        src += `${p.value}\n`;
        continue;
      }
      try {
        src += `${yield* c.input(p.value ?? "-")}\n`;
        named = p.value ?? "-";
      } catch (e) {
        c.warn(`fatal: cannot open source file \`${p.value}' for reading: ${c.why(e)}`);
        return 2;
      }
    }
  const lineOf = (at: number) => src.slice(0, at).split("\n").length;
  let nowAt = 0;
  const fatal = (msg: string): never => {
    throw new Fatal(msg);
  };

  // ---------- Valores ----------
  const globals = new Map<string, Cell>();
  const cell = (name: string): Cell => {
    let x = globals.get(name);
    if (!x) {
      x = {};
      globals.set(name, x);
    }
    return x;
  };
  const special = (name: string, v: Val) => {
    cell(name).v = v;
  };
  const defaults: Record<string, Val> = {
    FS: " ",
    OFS: " ",
    ORS: "\n",
    RS: "\n",
    SUBSEP: "\x1c",
    CONVFMT: "%.6g",
    OFMT: "%.6g",
    NR: 0,
    FNR: 0,
    NF: 0,
    FILENAME: "",
    RSTART: 0,
    RLENGTH: -1,
    RT: "",
    IGNORECASE: 0,
  };
  for (const [k, v] of Object.entries(defaults)) special(k, v);
  cell("PROCINFO").arr = new Map();
  cell("ENVIRON").arr = new Map([...c.p.env].map(([k, v]) => [k, input(v)]));
  const F = {
    FS: cell("FS"),
    OFS: cell("OFS"),
    ORS: cell("ORS"),
    RS: cell("RS"),
    NR: cell("NR"),
    FNR: cell("FNR"),
    NF: cell("NF"),
    SUBSEP: cell("SUBSEP"),
    CONVFMT: cell("CONVFMT"),
    OFMT: cell("OFMT"),
  };
  const fmtNum = (n: number, f: string): string => {
    if (Number.isInteger(n))
      return Math.abs(n) < 1e16 ? String(n === 0 ? 0 : n) : BigInt(n).toString();
    if (Number.isNaN(n)) return "nan";
    if (!Number.isFinite(n)) return n < 0 ? "-inf" : "inf";
    const m = /^%([-0# +]*)(\d*)(?:\.(\d+))?([a-zA-Z])$/.exec(f);
    return m
      ? convert(
          m[1] ?? "",
          m[4] as string,
          n,
          m[2] ? Number(m[2]) : undefined,
          m[3] ? Number(m[3]) : undefined,
        )
      : String(n);
  };
  const str = (v: Val): string =>
    typeof v === "string"
      ? v
      : v === undefined
        ? ""
        : typeof v === "number"
          ? fmtNum(v, F.CONVFMT.v as string)
          : v.s;
  const num = (v: Val): number =>
    typeof v === "number" ? v : v === undefined ? 0 : typeof v === "string" ? toNum(v) : v.n;
  const truth = (v: Val): boolean =>
    typeof v === "number"
      ? v !== 0
      : v === undefined
        ? false
        : typeof v === "string"
          ? v !== ""
          : v.n !== 0;
  const compare = (a: Val, b: Val): number => {
    const text = typeof a === "string" || typeof b === "string";
    const [x, y] = text ? [str(a), str(b)] : [num(a), num(b)];
    return x < y ? -1 : x > y ? 1 : 0;
  };
  const arrOf = (x: Cell): Arr => {
    if (x.arr) return x.arr;
    if (x.v !== undefined) fatal("attempt to use a scalar value as array");
    x.arr = x.ref ? arrOf(x.ref) : new Map();
    return x.arr;
  };
  const regex = (s: string, global = false): RegExp => {
    try {
      return toJs(s, { ere: true, awk: true, icase: truth(cell("IGNORECASE").v), global });
    } catch (e) {
      if (e instanceof RegexError) return fatal(`invalid regexp: ${e.message}: /${s}/`);
      throw e;
    }
  };

  // ---------- Registro e campos ----------
  let record = "";
  let fields: string[] = [];
  let split = true;
  let whole = true;
  let recFs = " ";
  const cut = (s: string, fs: string): string[] => {
    if (s === "") return [];
    if (fs === " ") return s.match(/[^ \t\n]+/g) ?? [];
    if (fs === "") return [...s];
    if (fs.length === 1 && fs !== "\\") return s.split(fs);
    const re = regex(fs, true);
    const out: string[] = [];
    let at = 0;
    for (let m = re.exec(s); m; m = re.exec(s)) {
      if (m[0] === "") {
        re.lastIndex++;
        if (re.lastIndex > s.length) break;
        continue;
      }
      out.push(s.slice(at, m.index));
      at = m.index + m[0].length;
    }
    out.push(s.slice(at));
    return out;
  };
  const parseFields = () => {
    if (split) return;
    split = true;
    let fs = recFs;
    // No modo parágrafo a quebra de linha também separa campos.
    if (str(F.RS.v) === "" && fs !== " ")
      fs = `${fs.length === 1 ? fs.replace(/[\\|.*+?()[\]{}^$]/, "\\$&") : fs}|\n`;
    fields = cut(record, fs);
    F.NF.v = fields.length;
  };
  const setRecord = (s: string) => {
    record = s;
    split = false;
    whole = true;
    recFs = o.has("csv") ? "," : str(F.FS.v);
  };
  const getRecord = (): string => {
    if (!whole) {
      record = fields.join(str(F.OFS.v));
      whole = true;
    }
    return record;
  };
  const getField = (n: number): Val => {
    if (n < 0) fatal(`attempt to access field ${n}`);
    if (n === 0) return input(getRecord());
    parseFields();
    const s = fields[Math.floor(n) - 1];
    return s === undefined ? undefined : input(s);
  };
  const setNF = (n: number) => {
    parseFields();
    if (n < 0) fatal("NF set to negative value");
    while (fields.length < n) fields.push("");
    fields.length = n;
    F.NF.v = n;
    whole = false;
  };
  const setField = (n: number, v: string) => {
    if (n < 0) fatal(`attempt to access field ${n}`);
    if (n === 0) {
      setRecord(v);
      return;
    }
    parseFields();
    if (fields.length < n) setNF(n);
    fields[n - 1] = v;
    whole = false;
  };

  // ---------- Saída e canais ----------
  let buf = "";
  const flush = () => {
    if (buf !== "") c.out(buf);
    buf = "";
  };
  const outs = new Map<string, { node?: Inode; text: string }>();
  const ins = new Map<string, Source>();
  const finish = (name: string): number => {
    const x = outs.get(name);
    let r = -1;
    if (x) {
      outs.delete(name);
      r = 0;
      if (!x.node) {
        flush();
        r = c.sync(["sh", "-c", name], { stdin: x.text }).code;
      }
    }
    if (ins.delete(name)) r = Math.max(r, 0);
    return r;
  };
  const emit = (s: string, to?: { kind: string; name: string }) => {
    if (!to || to.name === "/dev/stdout" || (to.kind !== "|" && to.name === "-")) {
      buf += s;
      if (buf.length > 32768) flush();
      return;
    }
    const { name } = to;
    if (name === "") fatal(`expression for \`${to.kind}' redirection has null string value`);
    if (name === "/dev/stderr" || (to.kind === "|" && /^cat\s*(1>|>)\s*&2$/.test(name))) {
      flush();
      c.err(s);
      return;
    }
    let x = outs.get(name);
    if (!x) {
      x = { text: "" };
      if (to.kind !== "|") {
        try {
          x.node = c.fs.open(name, to.kind === ">>" ? { append: true } : { truncate: true });
        } catch (e) {
          fatal(`cannot redirect to \`${name}': ${c.why(e)}`);
        }
      }
      outs.set(name, x);
    }
    if (x.node) c.fs.store(x.node, x.node.data + s);
    else x.text += s;
  };

  /** Ordem do `for (k in a)`: a que `PROCINFO["sorted_in"]` pedir. */
  const inOrder = (a: Arr): string[] => {
    const keys = [...a.keys()];
    const how = /^@(ind|val)_(str|num|type)_(asc|desc)$/.exec(
      str(cell("PROCINFO").arr?.get("sorted_in") ?? ""),
    );
    if (!how) return keys;
    const [, by, as, way] = how;
    const pickOf = (k: string): Val => (by === "ind" ? k : (a.get(k) ?? ""));
    const text = (l: string, r: string) => (l < r ? -1 : l > r ? 1 : 0);
    const sign = way === "desc" ? -1 : 1;
    return keys.sort((l, r) => {
      const [x, y] = [pickOf(l), pickOf(r)];
      const main = as === "str" ? text(str(x), str(y)) : num(x) - num(y) || text(str(x), str(y));
      return sign * (main || text(l, r));
    });
  };

  // ---------- Leitura ----------
  const ARGV: Arr = new Map([c.name, ...o.rest].map((a, i) => [String(i), input(a)]));
  cell("ARGV").arr = ARGV;
  special("ARGC", o.rest.length + 1);
  let slurped: string | undefined;
  let cur: Source | "stdin" | null = null;
  let argi = 1;
  let usedFile = false;
  let exitCode = 0;
  let begin: Run = () => {};
  let endfile: Run = () => {};
  const assign = (a: string) => {
    const m = /^([A-Za-z_]\w*)=([\s\S]*)$/.exec(a) as RegExpExecArray;
    const v = (m[2] as string).replace(/\\(.)/g, (_, x: string) => SIMPLE[x] ?? `\\${x}`);
    if (m[1] === "NF") setNF(toNum(v));
    else cell(m[1] as string).v = input(v);
  };
  const openNext = (): boolean => {
    while (argi < num(cell("ARGC").v)) {
      const a = str(ARGV.get(String(argi++)));
      if (a === "") continue;
      if (/^[A-Za-z_]\w*=/.test(a)) {
        assign(a);
        continue;
      }
      usedFile = true;
      F.FNR.v = 0;
      special("FILENAME", a);
      try {
        cur =
          a === "-"
            ? slurped !== undefined
              ? { text: slurped, at: 0 }
              : "stdin"
            : { text: c.fs.read(a), at: 0 };
        begin();
        return true;
      } catch (e) {
        if (!(e instanceof FsError)) throw e;
        flush();
        if (e.errno === "EISDIR")
          c.err(`${c.name}: warning: command line argument \`${a}' is a directory: skipped\n`);
        else {
          c.err(`${c.name}: fatal: cannot open file \`${a}' for reading: ${e.message}\n`);
          throw new Quit(2);
        }
      }
    }
    if (usedFile) return false;
    usedFile = true;
    cur = slurped !== undefined ? { text: slurped, at: 0 } : "stdin";
    return true;
  };
  /** Corta o próximo registro de um texto. */
  const next = (from: Source): string | null => {
    const rs = str(F.RS.v);
    if (rs === "") while (from.text[from.at] === "\n") from.at++;
    if (from.at >= from.text.length) return null;
    let end = -1;
    let len = 1;
    if (rs.length === 1) end = from.text.indexOf(rs, from.at);
    else {
      const re = rs === "" ? /\n\n+/g : regex(rs, true);
      re.lastIndex = from.at;
      const x = re.exec(from.text);
      if (x && x[0] !== "") [end, len] = [x.index, x[0].length];
    }
    if (end < 0) {
      const s = from.text.slice(from.at);
      from.at = from.text.length;
      special("RT", "");
      return rs === "" ? s.replace(/\n$/, "") : s;
    }
    const s = from.text.slice(from.at, end);
    special("RT", from.text.slice(end, end + len));
    from.at = end + len;
    return s;
  };
  /** Próximo registro principal, sem esperar ninguém (usado pelo `getline`). */
  const nextMain = (): string | null => {
    for (;;) {
      if (!cur && !openNext()) return null;
      if (cur === "stdin") cur = { text: slurped ?? "", at: 0 };
      const s = next(cur as Source);
      if (s !== null) return s;
      endfile();
      cur = null;
      if (argi >= num(cell("ARGC").v)) return null;
    }
  };
  const getline = (
    kind: "main" | "file" | "cmd",
    name: string,
    set: ((v: Val) => void) | null,
  ): number => {
    let s: string | null;
    if (kind === "main") s = nextMain();
    else {
      let x = ins.get(name);
      if (!x) {
        if (kind === "cmd") {
          flush();
          x = { text: c.sync(["sh", "-c", name], { capture: true }).out, at: 0 };
        } else {
          try {
            x = { text: name === "-" ? (slurped ?? "") : c.fs.read(name), at: 0 };
          } catch (e) {
            if (e instanceof FsError) return -1;
            throw e;
          }
        }
        ins.set(name, x);
      }
      s = next(x);
    }
    if (s === null) return 0;
    if (kind !== "file") F.NR.v = num(F.NR.v) + 1;
    if (kind === "main") F.FNR.v = num(F.FNR.v) + 1;
    if (set) set(input(s));
    else setRecord(s);
    return 1;
  };

  // ---------- Análise ----------
  let toks: Tok[];
  const syntaxError = (at: number, msg: string): number => {
    const start = src.lastIndexOf("\n", Math.max(0, at - 1)) + 1;
    const stop = src.indexOf("\n", start);
    const n = lineOf(start);
    c.err(
      `${c.name}: ${named}:${n}: ${src.slice(start, stop < 0 ? undefined : stop)}\n${c.name}: ${named}:${n}: ${" ".repeat(Math.max(0, at - start))}^ ${msg}\n`,
    );
    return 1;
  };
  try {
    toks = lex(src, (m) => c.err(`${c.name}: ${named}:1: ${m}\n`));
  } catch (e) {
    if (e instanceof Syntax) return syntaxError(e.at, e.message);
    throw e;
  }
  let p = 0;
  const peek = () => toks[p] as Tok;
  const is = (v: string) => (peek().t === "op" || peek().t === "kw") && peek().v === v;
  const bad = (t = peek()): never => {
    throw new Syntax(
      t.at,
      t.t === "nl" || t.t === "eof" ? "unexpected newline or end of string" : "syntax error",
    );
  };
  const accept = (v: string) => (is(v) ? (toks[p++] as Tok) : undefined);
  const expect = (v: string) => accept(v) ?? bad();
  const skipNl = () => {
    while (peek().t === "nl") p++;
  };
  const skipEnd = () => {
    while (peek().t === "nl" || is(";")) p++;
  };
  const funcs = new Map<string, Func>();
  let frame: Cell[] = [];
  let locals: string[] = [];
  let loops = 0;
  const spin = () => {
    if (++loops > 5_000_000) throw new Runaway();
  };

  interface LValue {
    get: Ex;
    set: (v: Val) => void;
    /** Só nome de variável: pode ser um vetor. */
    at?: () => Cell;
  }
  const cellOf = (name: string): (() => Cell) => {
    const i = locals.indexOf(name);
    if (i >= 0) return () => frame[i] as Cell;
    const g = cell(name);
    return () => g;
  };
  const key = (v: Val): string =>
    typeof v === "number" && Number.isInteger(v) ? String(v) : str(v);
  const subscript = (): Ex => {
    const list = [expr()];
    while (accept(",")) list.push(expr());
    if (list.length === 1) return list[0] as Ex;
    return () => list.map((e) => key(e())).join(str(F.SUBSEP.v));
  };
  const lvalue = (): LValue | null => {
    const t = peek();
    if (t.t === "name" && !t.call) {
      p++;
      const at = cellOf(t.v);
      if (accept("[")) {
        const s = subscript();
        expect("]");
        return {
          get: () => {
            const a = arrOf(at());
            const k = key(s());
            // Consultar um elemento cria o elemento: é assim no awk.
            if (!a.has(k)) a.set(k, undefined);
            return a.get(k);
          },
          set: (v) => arrOf(at()).set(key(s()), v),
        };
      }
      if (t.v === "NF")
        return {
          get: () => {
            parseFields();
            return F.NF.v;
          },
          set: (v) => setNF(num(v)),
        };
      const scalar = (): Cell => {
        const x = at();
        if (x.arr) fatal(`attempt to use array \`${t.v}' in a scalar context`);
        return x;
      };
      return {
        at,
        get: () => scalar().v,
        set: (v) => {
          scalar().v = v;
        },
      };
    }
    if (!accept("$")) return null;
    const e = is("++") || is("--") || is("-") ? unary() : (lvalue()?.get ?? primary());
    return { get: () => getField(num(e())), set: (v) => setField(num(e()), str(v)) };
  };
  const tryLvalue = (): LValue | null => {
    const start = p;
    try {
      return lvalue();
    } catch (e) {
      if (!(e instanceof Syntax)) throw e;
      p = start;
      return null;
    }
  };
  let noIn = false;
  let noGt = false;
  /** Dentro de parênteses, `>` e `in` voltam a ser operadores. */
  const inside = <T>(f: () => T): T => {
    const [oi, og] = [noIn, noGt];
    noIn = noGt = false;
    const r = f();
    [noIn, noGt] = [oi, og];
    return r;
  };
  const expr = (): Ex => {
    const start = p;
    // Atribuição: lvalue seguido de um operador `=`.
    const lv = tryLvalue();
    if (lv) {
      const t = peek();
      if (t.t === "op" && /^[-+*/%^]?=$/.test(t.v)) {
        p++;
        skipNl();
        const r = expr();
        const op = t.v[0] as string;
        return () => {
          const v = t.v === "=" ? r() : calc(op, num(lv.get()), num(r()));
          lv.set(v);
          return v;
        };
      }
      p = start;
    }
    const cond = or();
    if (!accept("?")) return cond;
    skipNl();
    const a = expr();
    skipNl();
    expect(":");
    skipNl();
    const b = expr();
    return () => (truth(cond()) ? a() : b());
  };
  const calc = (op: string, a: number, b: number): number => {
    switch (op) {
      case "+":
        return a + b;
      case "-":
        return a - b;
      case "*":
        return a * b;
      case "/":
        return b === 0 ? fatal("division by zero attempted") : a / b;
      case "%":
        return b === 0 ? fatal("division by zero attempted in `%'") : a % b;
      default:
        return a ** b;
    }
  };
  const or = (): Ex => {
    let a = and();
    while (accept("||")) {
      skipNl();
      const [x, y] = [a, and()];
      a = () => (truth(x()) || truth(y()) ? 1 : 0);
    }
    return a;
  };
  const and = (): Ex => {
    let a = member();
    while (accept("&&")) {
      skipNl();
      const [x, y] = [a, member()];
      a = () => (truth(x()) && truth(y()) ? 1 : 0);
    }
    return a;
  };
  const member = (): Ex => {
    let a = matching();
    while (!noIn && accept("in")) {
      const t = peek();
      if (t.t !== "name") bad();
      p++;
      const at = cellOf(t.v);
      const x = a;
      a = () => (arrOf(at()).has(key(x())) ? 1 : 0);
    }
    return a;
  };
  /** Padrão à direita do `~`: literal ou texto. */
  const pattern = (): (() => RegExp) => {
    const t = peek();
    if (t.t === "re") {
      p++;
      return () => regex(t.v);
    }
    const e = comparison();
    return () => regex(str(e()));
  };
  const matching = (): Ex => {
    let a = comparison();
    while (is("~") || is("!~")) {
      const neg = (toks[p++] as Tok).v === "!~";
      const [x, re] = [a, pattern()];
      a = () => (re().test(str(x())) !== neg ? 1 : 0);
    }
    return a;
  };
  const comparison = (): Ex => {
    let a = concat();
    for (;;) {
      const t = peek();
      const x = a;
      if (t.t === "op" && t.v === "|" && toks[p + 1]?.v === "getline") {
        p += 2;
        const lv = tryLvalue();
        a = () => getline("cmd", str(x()), lv ? lv.set : null);
        continue;
      }
      if (t.t !== "op" || !/^([<>]=?|[!=]=)$/.test(t.v) || (noGt && t.v === ">")) return a;
      p++;
      const y = concat();
      const op = t.v;
      a = () => {
        const d = compare(x(), y());
        return (
          op === "<"
            ? d < 0
            : op === ">"
              ? d > 0
              : op === "<="
                ? d <= 0
                : op === ">="
                  ? d >= 0
                  : op === "=="
                    ? d === 0
                    : d !== 0
        )
          ? 1
          : 0;
      };
    }
  };
  const concat = (): Ex => {
    let a = additive();
    for (;;) {
      const t = peek();
      if (
        !/^(num|str|re|name|func)$/.test(t.t) &&
        !(t.t === "op" && /^(\$|!|\(|\+\+|--)$/.test(t.v))
      )
        return a;
      const [x, y] = [a, additive()];
      a = () => str(x()) + str(y());
    }
  };
  const additive = (): Ex => {
    let a = multiplicative();
    while (is("+") || is("-")) {
      const op = (toks[p++] as Tok).v;
      const [x, y] = [a, multiplicative()];
      a = op === "+" ? () => num(x()) + num(y()) : () => num(x()) - num(y());
    }
    return a;
  };
  const multiplicative = (): Ex => {
    let a = unary();
    while (is("*") || is("/") || is("%")) {
      const op = (toks[p++] as Tok).v;
      const [x, y] = [a, unary()];
      a = () => calc(op, num(x()), num(y()));
    }
    return a;
  };
  const unary = (): Ex => {
    if (accept("!")) {
      const x = unary();
      return () => (truth(x()) ? 0 : 1);
    }
    if (accept("-")) {
      const x = unary();
      return () => -num(x());
    }
    if (accept("+")) {
      const x = unary();
      return () => num(x());
    }
    const a = postfix();
    if (!accept("^")) return a;
    // Associa à direita, e aceita sinal no expoente.
    const b = unary();
    return () => num(a()) ** num(b());
  };
  const postfix = (): Ex => {
    if (is("++") || is("--")) {
      const d = (toks[p++] as Tok).v === "++" ? 1 : -1;
      const lv = lvalue() ?? bad();
      return () => {
        const v = num(lv.get()) + d;
        lv.set(v);
        return v;
      };
    }
    const lv = lvalue();
    if (!lv) return primary();
    if (!is("++") && !is("--")) return lv.get;
    const d = (toks[p++] as Tok).v === "++" ? 1 : -1;
    return () => {
      const v = num(lv.get());
      lv.set(v + d);
      return v;
    };
  };
  const primary = (): Ex => {
    const t = peek();
    if (t.t === "num" || t.t === "str") {
      p++;
      const v = t.t === "num" ? (t.n as number) : t.v;
      return () => v;
    }
    if (t.t === "re") {
      p++;
      return () => (regex(t.v).test(getRecord()) ? 1 : 0);
    }
    if (t.t === "func") return builtin();
    if (t.t === "name" && t.call) {
      p += 2;
      const args = callArgs();
      return () => call(t.v, args);
    }
    if (accept("(")) {
      const list = inside(() => {
        const l = [expr()];
        while (accept(",")) {
          skipNl();
          l.push(expr());
        }
        skipNl();
        expect(")");
        return l;
      });
      if (list.length === 1) return list[0] as Ex;
      if (!is("in")) return bad();
      return () => list.map((e) => key(e())).join(str(F.SUBSEP.v));
    }
    if (accept("getline")) {
      const lv = tryLvalue();
      if (!accept("<")) return () => getline("main", "", lv ? lv.set : null);
      const file = postfix();
      return () => getline("file", str(file()), lv ? lv.set : null);
    }
    return bad();
  };
  interface Arg {
    ex: Ex;
    re: () => RegExp;
    lv?: LValue;
    /** Expressão literal, `/…/`. */
    src?: string;
  }
  const callArgs = (): Arg[] =>
    inside(() => {
      const args: Arg[] = [];
      skipNl();
      while (!is(")")) {
        const t = peek();
        const start = p;
        const lv = tryLvalue();
        if (lv && (is(",") || is(")")))
          args.push({ ex: lv.get, lv, re: () => regex(str(lv.get())) });
        else if (t.t === "re" && /^[,)]$/.test(toks[start + 1]?.v ?? "")) {
          p = start + 1;
          args.push({
            ex: () => (regex(t.v).test(getRecord()) ? 1 : 0),
            re: () => regex(t.v),
            src: t.v,
          });
        } else {
          p = start;
          const ex = expr();
          args.push({ ex, re: () => regex(str(ex())) });
        }
        skipNl();
        if (!accept(",")) break;
        skipNl();
      }
      expect(")");
      return args;
    });
  let depth = 0;
  const call = (name: string, args: Arg[]): Val => {
    const f = funcs.get(name) as Func;
    if (args.length > f.params.length)
      fatal(`function \`${name}' called with more arguments than declared`);
    if (++depth > 700) fatal(`function call nesting too deep in \`${name}'`);
    spin();
    const cells: Cell[] = f.params.map((_, i) => {
      const a = args[i];
      if (!a) return {};
      const x = a.lv?.at?.();
      if (x?.arr) return { arr: x.arr };
      if (x && x.v === undefined) return { ref: x };
      return { v: a.ex() };
    });
    const saved = frame;
    frame = cells;
    try {
      f.body?.();
      return undefined;
    } catch (e) {
      if (e instanceof Return) return e.v;
      throw e;
    } finally {
      frame = saved;
      depth--;
    }
  };
  const sprintf = (vals: Val[]): string => {
    const f = str(vals[0]);
    let n = 1;
    let out = "";
    const re = /%([-0# +']*)(\*|\d*)(?:\.(\*|\d*))?(?:hh?|ll?|[jztLq])?([a-zA-Z%])/g;
    let at = 0;
    for (let m = re.exec(f); m; m = re.exec(f)) {
      out += f.slice(at, m.index);
      at = m.index + m[0].length;
      const type = m[4] as string;
      if (type === "%") {
        out += "%";
        continue;
      }
      const take = (): Val => {
        if (n >= vals.length)
          fatal(
            `not enough arguments to satisfy format string\n\t\`${f}'\n\t${" ".repeat(at)}^ ran out for this one`,
          );
        return vals[n++];
      };
      let flags = m[1] ?? "";
      let w = m[2] === "*" ? num(take()) : m[2] ? Number(m[2]) : undefined;
      if (w !== undefined && w < 0) {
        flags += "-";
        w = -w;
      }
      const pr = m[3] === undefined ? undefined : m[3] === "*" ? num(take()) : Number(m[3] || 0);
      const v = take();
      if (type === "s") out += convert(flags, "s", str(v), w, pr);
      else if (type === "c")
        out += convert(flags, "c", typeof v === "number" ? v : str(v), w, undefined);
      else if (/[feEgGF]/.test(type)) out += convert(flags, type, num(v), w, pr);
      else if (/[diuoxX]/.test(type)) {
        const x = Math.trunc(num(v));
        out += Number.isFinite(x)
          ? convert(flags, type, BigInt(x), w, pr)
          : convert(flags, "f", num(v), w, 0);
      } else out += m[0];
    }
    return out + f.slice(at);
  };
  /** Troca: `&` é o que casou, `\\&` é o "e" comercial; `gensub` aceita `\\1`. */
  const substitute = (
    re: RegExp,
    r: string,
    s: string,
    which: number | "g",
    groups: boolean,
  ): { s: string; n: number } => {
    const g = new RegExp(re.source, re.flags.includes("g") ? re.flags : `${re.flags}g`);
    let out = "";
    let at = 0;
    let n = 0;
    let hits = 0;
    let end = -1;
    for (let m = g.exec(s); m; m = g.exec(s)) {
      const [text, from] = [m[0], m.index];
      if (text !== "" || from !== end) {
        hits++;
        end = from + text.length;
        if (which === "g" || hits === which) {
          const found = m;
          out +=
            s.slice(at, from) +
            r.replace(/\\\\|\\&|\\(\d)|&/g, (x, d: string | undefined) =>
              x === "&"
                ? text
                : x === "\\&"
                  ? "&"
                  : x === "\\\\"
                    ? "\\"
                    : groups
                      ? (found[Number(d)] ?? "")
                      : x,
            );
          at = end;
          n++;
          if (which !== "g") break;
        }
      }
      if (text === "") {
        if (from >= s.length) break;
        g.lastIndex = from + 1;
      }
    }
    return { s: out + s.slice(at), n };
  };
  let seed = 0;
  let rand = () => c.k.sys.rand();
  const chars = (s: string) => [...s].length;
  const builtin = (): Ex => {
    const t = toks[p++] as Tok;
    const name = t.v;
    if (!accept("(")) return name === "length" ? () => chars(getRecord()) : bad();
    const a = callArgs();
    const n = a.length;
    const x = (i: number): Val => a[i]?.ex();
    const sv = (i: number) => str(x(i));
    const nv = (i: number) => num(x(i));
    const rx = (i: number) => (a[i] as Arg).re();
    const arr = (i: number): Arr => {
      const at = a[i]?.lv?.at;
      return at ? arrOf(at()) : fatal(`${name}: argument is not an array`);
    };
    const limits: Record<string, [number, number]> = {
      length: [0, 1],
      substr: [2, 3],
      index: [2, 2],
      split: [2, 4],
      patsplit: [2, 4],
      sub: [2, 3],
      gsub: [2, 3],
      gensub: [3, 4],
      match: [2, 3],
      atan2: [2, 2],
      srand: [0, 1],
      rand: [0, 0],
      fflush: [0, 1],
      systime: [0, 0],
      strftime: [0, 3],
      asort: [1, 3],
      asorti: [1, 3],
      sprintf: [1, 999],
      and: [2, 99],
      or: [2, 99],
      xor: [2, 99],
      lshift: [2, 2],
      rshift: [2, 2],
      close: [1, 2],
    };
    const [lo, hi] = limits[name] ?? [1, 1];
    if (n < lo || n > hi)
      throw new Syntax(t.at, `${n} is invalid as number of arguments for ${name}`);
    const target: LValue =
      n === 3 && a[2]?.lv
        ? a[2].lv
        : {
            get: () => (n === 3 ? x(2) : getRecord()),
            set: (v) => (n === 3 ? undefined : setRecord(str(v))),
          };
    switch (name) {
      case "length":
        if (n === 0) return () => chars(getRecord());
        return () => {
          const at = a[0]?.lv?.at?.();
          return at && (at.arr || at.ref?.arr) ? arrOf(at).size : chars(sv(0));
        };
      case "substr":
        return () => {
          const s = [...sv(0)];
          const st = Math.round(nv(1));
          const from = Math.max(0, st - 1);
          return s
            .slice(from, n === 3 ? from + Math.max(0, Math.round(nv(2))) : undefined)
            .join("");
        };
      case "index":
        return () => {
          const s = sv(0);
          const i = s.indexOf(sv(1));
          return i < 0 ? 0 : chars(s.slice(0, i)) + 1;
        };
      case "split":
      case "patsplit":
        return () => {
          const s = sv(0);
          const list =
            name === "patsplit"
              ? [...s.matchAll(new RegExp(n > 2 ? rx(2).source : "\\S+", "gu"))].map((m) => m[0])
              : cut(s, n > 2 ? (a[2]?.src ?? sv(2)) : str(F.FS.v));
          const to = arr(1);
          to.clear();
          for (const [i, v] of list.entries()) to.set(String(i + 1), input(v));
          return list.length;
        };
      case "sub":
      case "gsub":
        return () => {
          const r = substitute(rx(0), sv(1), str(target.get()), name === "sub" ? 1 : "g", false);
          if (r.n > 0) target.set(r.s);
          return r.n;
        };
      case "gensub":
        return () => {
          const how = sv(2);
          return substitute(
            rx(0),
            sv(1),
            n === 4 ? sv(3) : getRecord(),
            /^[gG]/.test(how) ? "g" : Math.max(1, toNum(how)),
            true,
          ).s;
        };
      case "match":
        return () => {
          const s = sv(0);
          const m = rx(1).exec(s);
          const start = m ? chars(s.slice(0, m.index)) + 1 : 0;
          special("RSTART", start);
          special("RLENGTH", m ? chars(m[0]) : -1);
          if (n === 3) {
            const to = arr(2);
            to.clear();
            for (const [i, g] of [...(m ?? [])].entries())
              if (g !== undefined) to.set(String(i), input(g));
          }
          return start;
        };
      case "sprintf":
        return () => sprintf(a.map((y) => y.ex()));
      case "sin":
      case "cos":
      case "exp":
      case "log":
      case "sqrt":
        return () => Math[name](nv(0));
      case "atan2":
        return () => Math.atan2(nv(0), nv(1));
      case "int":
        return () => Math.trunc(nv(0));
      case "rand":
        return () => rand();
      case "srand":
        return () => {
          const old = seed;
          seed = n > 0 ? nv(0) : Math.floor(c.now / 1000);
          let s = (Math.trunc(seed) * 2654435761) >>> 0 || 1;
          rand = () => {
            s = (s ^ (s << 13)) >>> 0;
            s = (s ^ (s >>> 17)) >>> 0;
            s = (s ^ (s << 5)) >>> 0;
            return s / 4294967296;
          };
          return old;
        };
      case "tolower":
        return () => sv(0).toLowerCase();
      case "toupper":
        return () => sv(0).toUpperCase();
      case "system":
        return () => {
          flush();
          return c.sync(["sh", "-c", sv(0)]).code;
        };
      case "close":
        return () => finish(sv(0));
      case "fflush":
        return () => {
          flush();
          return 0;
        };
      case "systime":
        return () => Math.floor(c.now / 1000);
      case "strftime":
        return () =>
          strftime(
            n > 0 ? sv(0) : "%a %b %e %H:%M:%S %Z %Y",
            n > 1 ? nv(1) * 1000 : c.now,
            n > 2 && truth(x(2)) ? "UTC" : (c.env("TZ") ?? c.k.sys.timezone),
          );
      case "mktime":
        return () => {
          const m = /^(-?\d+) (\d+) (\d+) (\d+) (\d+) (\d+)/.exec(sv(0))?.slice(1).map(Number) as
            | [number, number, number, number, number, number]
            | undefined;
          return m
            ? Date.UTC(m[0], m[1] - 1, m[2], m[3], m[4], m[5]) / 1000 -
                c.k.sys.tzOffset(c.env("TZ")) * 60
            : -1;
        };
      case "asort":
      case "asorti":
        return () => {
          const from = arr(0);
          const list: Val[] = name === "asorti" ? [...from.keys()] : [...from.values()];
          const cls = (v: Val) => (typeof v === "string" ? 1 : 0);
          list.sort((l, r) => cls(l) - cls(r) || compare(l, r));
          const to = n > 1 ? arr(1) : from;
          to.clear();
          for (const [i, v] of list.entries()) to.set(String(i + 1), v);
          return list.length;
        };
      case "strtonum":
        return () => {
          const v = x(0);
          if (typeof v === "number") return v;
          const s = str(v).trim();
          return /^0[xX][0-9a-fA-F]+/.test(s)
            ? Number.parseInt(s, 16)
            : /^0[0-7]+$/.test(s)
              ? Number.parseInt(s, 8)
              : toNum(s);
        };
      case "and":
      case "or":
      case "xor":
        return () =>
          Number(
            a
              .map((y) => BigInt(Math.trunc(num(y.ex()))))
              .reduce((l, r) => (name === "and" ? l & r : name === "or" ? l | r : l ^ r)),
          );
      case "lshift":
        return () => nv(0) * 2 ** nv(1);
      case "rshift":
        return () => Math.floor(nv(0) / 2 ** nv(1));
      case "compl":
        return () => 2 ** 53 - 1 - nv(0);
      case "isarray":
        return () => (a[0]?.lv?.at?.().arr ? 1 : 0);
      default:
        return () => {
          if (a[0]?.lv?.at?.().arr) return "array";
          const v = x(0);
          return v === undefined ? "untyped" : typeof v === "object" ? "strnum" : typeof v;
        };
    }
  };

  // ---------- Comandos ----------
  const block = (): Run => {
    expect("{");
    const list: Run[] = [];
    skipEnd();
    while (!is("}")) {
      if (peek().t === "eof") bad();
      list.push(statement());
      skipEnd();
    }
    p++;
    return () => {
      for (const s of list) s();
    };
  };
  const atEnd = () => peek().t === "nl" || peek().t === "eof" || is(";") || is("}");
  const end = () => {
    if (!atEnd()) bad();
    if (is(";") || peek().t === "nl") p++;
  };
  const body = (): Run => {
    skipNl();
    return accept(";") ? () => {} : statement();
  };
  const loop = (f: Run): boolean => {
    spin();
    try {
      f();
      return true;
    } catch (e) {
      if (e instanceof Break) return false;
      if (e instanceof Continue) return true;
      throw e;
    }
  };
  const printing = (): Run => {
    const f = (toks[p++] as Tok).v === "printf";
    const done = () => atEnd() || is(">") || is(">>") || is("|");
    let list: Ex[] = [];
    const commas = () => {
      const l = [expr()];
      while (accept(",")) {
        skipNl();
        l.push(expr());
      }
      return l;
    };
    const old = noGt;
    noGt = true;
    if (!done()) {
      // `print (a, b) > "x"`: os parênteses são da lista.
      const start = p;
      if (accept("(")) list = inside(commas);
      if (list.length === 0 || !accept(")") || !done()) {
        p = start;
        list = commas();
      }
    }
    noGt = old;
    if (f && list.length === 0) bad();
    const kind = is(">") || is(">>") || is("|") ? (toks[p++] as Tok).v : "";
    const to = kind ? concat() : undefined;
    const show = (v: Val) => (typeof v === "number" ? fmtNum(v, F.OFMT.v as string) : str(v));
    return () => {
      const s = f
        ? sprintf(list.map((e) => e()))
        : (list.length === 0 ? getRecord() : list.map((e) => show(e())).join(str(F.OFS.v))) +
          str(F.ORS.v);
      emit(s, to && { kind, name: str(to()) });
    };
  };
  const simple = (): Run => {
    const at = peek().at;
    if (is("print") || is("printf")) {
      const run = printing();
      return () => {
        nowAt = at;
        run();
      };
    }
    if (accept("delete")) {
      const t = peek();
      if (t.t !== "name") bad();
      p++;
      const ar = cellOf(t.v);
      if (!accept("[")) return () => arrOf(ar()).clear();
      const s = subscript();
      expect("]");
      return () => {
        arrOf(ar()).delete(key(s()));
      };
    }
    const e = expr();
    return () => {
      nowAt = at;
      e();
    };
  };
  const paren = (): Ex => {
    expect("(");
    const e = inside(expr);
    skipNl();
    expect(")");
    return e;
  };
  const statement = (): Run => {
    if (is("{")) return block();
    if (accept(";")) return () => {};
    if (accept("if")) {
      const cond = paren();
      const a = body();
      const save = p;
      skipEnd();
      if (!accept("else")) {
        p = save;
        return () => {
          if (truth(cond())) a();
        };
      }
      const b = body();
      return () => (truth(cond()) ? a() : b());
    }
    if (accept("while")) {
      const cond = paren();
      const b = body();
      return () => {
        while (truth(cond())) if (!loop(b)) break;
      };
    }
    if (accept("do")) {
      const b = body();
      skipEnd();
      expect("while");
      const cond = paren();
      end();
      return () => {
        do if (!loop(b)) break;
        while (truth(cond()));
      };
    }
    if (accept("for")) {
      expect("(");
      const t = peek();
      if (
        t.t === "name" &&
        toks[p + 1]?.v === "in" &&
        toks[p + 2]?.t === "name" &&
        toks[p + 3]?.v === ")"
      ) {
        const a = cellOf((toks[p + 2] as Tok).v);
        p += 4;
        const v = cellOf(t.v);
        const b = body();
        return () => {
          for (const k of inOrder(arrOf(a()))) {
            v().v = input(k);
            if (!loop(b)) break;
          }
        };
      }
      const init = is(";") ? undefined : simple();
      expect(";");
      skipNl();
      const cond = is(";") ? undefined : expr();
      expect(";");
      skipNl();
      const step = is(")") ? undefined : simple();
      expect(")");
      const b = body();
      return () => {
        for (init?.(); !cond || truth(cond()); step?.()) if (!loop(b)) break;
      };
    }
    if (accept("switch")) return choose();
    for (const [word, make] of [
      ["break", () => new Break()],
      ["continue", () => new Continue()],
      ["next", () => new Next()],
      ["nextfile", () => new NextFile()],
    ] as const)
      if (accept(word)) {
        end();
        return () => {
          throw make();
        };
      }
    if (is("exit") || is("return")) {
      const word = (toks[p++] as Tok).v;
      const e = atEnd() ? undefined : expr();
      end();
      return () => {
        if (word === "return") throw new Return(e?.());
        if (e) exitCode = num(e()) & 255;
        throw new Exit();
      };
    }
    const s = simple();
    end();
    return s;
  };
  const choose = (): Run => {
    const v = paren();
    skipNl();
    expect("{");
    const cases: { test?: (v: Val) => boolean; list: Run[] }[] = [];
    skipEnd();
    while (!accept("}")) {
      if (accept("default")) cases.push({ list: [] });
      else {
        expect("case");
        const t = peek();
        if (t.t === "re") {
          p++;
          cases.push({ test: (x) => regex(t.v).test(str(x)), list: [] });
        } else {
          const e = unary();
          cases.push({ test: (x) => compare(x, e()) === 0, list: [] });
        }
      }
      expect(":");
      skipEnd();
      while (!is("case") && !is("default") && !is("}")) {
        cases[cases.length - 1]?.list.push(statement());
        skipEnd();
      }
    }
    return () => {
      const x = v();
      let i = cases.findIndex((k) => k.test?.(x));
      if (i < 0) i = cases.findIndex((k) => !k.test);
      if (i < 0) return;
      try {
        for (const k of cases.slice(i)) for (const s of k.list) s();
      } catch (e) {
        if (!(e instanceof Break)) throw e;
      }
    };
  };

  const rules: { kind: string; test?: () => boolean; run?: Run }[] = [];
  try {
    skipEnd();
    while (peek().t !== "eof") {
      const t = peek();
      if (accept("function")) {
        const name = peek();
        if (name.t !== "name") bad();
        p++;
        expect("(");
        const params: string[] = [];
        while (!is(")")) {
          if (peek().t !== "name") bad();
          params.push((toks[p++] as Tok).v);
          if (!accept(",")) break;
          skipNl();
        }
        expect(")");
        skipNl();
        const f: Func = { params };
        funcs.set(name.v, f);
        locals = params;
        f.body = block();
        locals = [];
      } else if (t.t === "kw" && /^(BEGIN|END|BEGINFILE|ENDFILE)$/.test(t.v)) {
        p++;
        if (!is("{")) bad();
        rules.push({ kind: t.v, run: block() });
      } else {
        let test: (() => boolean) | undefined;
        if (!is("{")) {
          const a = expr();
          test = () => truth(a());
          if (accept(",")) {
            skipNl();
            const b = expr();
            let on = false;
            test = () => {
              if (!on && !truth(a())) return false;
              on = !truth(b());
              return true;
            };
          }
        }
        rules.push({ kind: "main", test, run: is("{") ? block() : undefined });
      }
      if (!atEnd() && toks[p - 1]?.v !== "}") bad();
      if (is("}")) bad();
      skipEnd();
    }
  } catch (e) {
    if (e instanceof Syntax) return syntaxError(e.at, e.message);
    throw e;
  }
  for (const t of toks)
    if (t.t === "name" && t.call && !funcs.has(t.v)) {
      c.err(`${c.name}: ${named}:${lineOf(t.at)}: fatal: function \`${t.v}' not defined\n`);
      return 2;
    }

  // ---------- Execução ----------
  if (o.has("F")) {
    const f = o.get("F") as string;
    special(
      "FS",
      f === "t"
        ? "\t"
        : f.replace(/\\(.)/g, (all, x: string) =>
            x === "t" || x === "n" ? (SIMPLE[x] as string) : all,
          ),
    );
  }
  for (const v of o.all("v")) {
    if (!/^[A-Za-z_]\w*=/.test(v)) {
      c.err(`${c.name}: fatal: \`${v}' argument to \`-v' not in \`var=value' form\n`);
      return 2;
    }
    assign(v);
  }
  // `getline` e separador de registro especial precisam da entrada inteira na mão.
  const reads = o.rest.filter((a) => !/^[A-Za-z_]\w*=/.test(a));
  const early =
    toks.some((t) => t.v === "getline" && t.t === "kw") ||
    (reads.length > 1 && reads.includes("-"));
  if (
    (early ||
      (rules.some((r) => r.kind !== "BEGIN") &&
        (str(F.RS.v).length !== 1 || /\bRS\s*=/.test(src)))) &&
    (reads.length === 0 || reads.includes("-")) &&
    !c.tty(0)
  )
    slurped = yield* c.stdin();
  const group = (kind: string) => rules.filter((r) => r.kind === kind).map((r) => r.run as Run);
  const [begins, ends, bf, ef] = [
    group("BEGIN"),
    group("END"),
    group("BEGINFILE"),
    group("ENDFILE"),
  ];
  const mains = rules.filter((r) => r.kind === "main");
  begin = () => {
    for (const r of bf) r();
  };
  endfile = () => {
    for (const r of ef) r();
  };
  const record1 = (raw: string) => {
    F.NR.v = num(F.NR.v) + 1;
    F.FNR.v = num(F.FNR.v) + 1;
    setRecord(raw);
    try {
      for (const r of mains) {
        if (r.test && !r.test()) continue;
        if (r.run) r.run();
        else emit(getRecord() + str(F.ORS.v));
      }
    } catch (e) {
      if (e instanceof NextFile) {
        endfile();
        cur = null;
      } else if (!(e instanceof Next)) throw e;
    }
  };
  try {
    try {
      for (const b of begins) b();
      while (rules.length > begins.length && (cur || openNext())) {
        let raw: string | null;
        if (cur === "stdin" && slurped === undefined) {
          const rs = str(F.RS.v) || "\n";
          const l: string | null = yield* c.line(rs);
          raw = l?.endsWith(rs) ? l.slice(0, -rs.length) : l;
          if (raw === null) {
            endfile();
            cur = null;
            if (argi >= num(cell("ARGC").v)) break;
            continue;
          }
        } else {
          raw = nextMain();
          if (raw === null) break;
        }
        record1(raw);
        if (c.tty(1) || c.tty(0)) flush();
        else if (++loops % 500 === 0) {
          flush();
          yield* c.k.drain(c.p);
        }
      }
    } catch (e) {
      if (!(e instanceof Exit)) throw e;
    }
    try {
      for (const b of ends) b();
    } catch (e) {
      if (!(e instanceof Exit)) throw e;
    }
  } catch (e) {
    if (!(e instanceof Fatal) && !(e instanceof RangeError)) throw e;
    flush();
    const where = cur ? `(FILENAME=${str(cell("FILENAME").v) || "-"} FNR=${num(F.FNR.v)}) ` : "";
    c.err(
      `${c.name}: ${named}:${lineOf(nowAt)}: ${where}fatal: ${e instanceof Fatal ? e.message : "recursion too deep"}\n`,
    );
    exitCode = 2;
  }
  flush();
  for (const name of [...outs.keys()]) finish(name);
  return exitCode;
};
export type { Cmd };
