// sed: endereços, espaço de padrão e de reserva, desvios, arquivos e edição no lugar.
import { type Cmd, type CommandFn, cq } from "../cmd";
import { dirname, FsError, type Inode, join } from "../fs";
import { type Co, Quit, Runaway } from "../kernel";
import { RegexError, toJs } from "../regex";

type Addr =
  | { t: "line"; n: number }
  | { t: "last" }
  | { t: "re"; re: RegExp | null }
  | { t: "step"; first: number; step: number }
  | { t: "zero" }
  | { t: "plus"; n: number }
  | { t: "mult"; n: number };
interface Command {
  a?: Addr;
  b?: Addr;
  not: boolean;
  cmd: string;
  /** Fim do bloco `{`, ou destino do desvio. */
  jump?: number;
  text?: string;
  re?: RegExp | null;
  to?: Piece[];
  flags?: { g: boolean; p: boolean; n: number; w?: string; e: boolean };
  map?: Map<string, string>;
  arg?: string;
  n?: number;
  active?: boolean;
  end?: number;
}
type Piece = { t: "text"; s: string } | { t: "group"; n: number } | { t: "case"; c: string };

class SedError extends Error {}

/** Escape que vale um caractere: `\t`, `\r`, `\cM`, `\d013`, `\o015` e `\x0d`. */
const CHAR = /^\\([afrtv]|c[\s\S]|d\d{1,3}|o[0-7]{1,3}|x[0-9a-fA-F]{1,2})/;
function char(code: string): string {
  const named: Record<string, string> = { a: "\x07", f: "\f", r: "\r", t: "\t", v: "\v" };
  const rest = code.slice(1);
  if (rest === "") return named[code] ?? code;
  if (code[0] === "c") return String.fromCharCode(rest.toUpperCase().charCodeAt(0) ^ 0x40);
  const base = { d: 10, o: 8, x: 16 }[code[0] as string];
  return String.fromCharCode(Number.parseInt(rest, base) & 255);
}
/** Troca os escapes de caractere antes de ler a expressão, como o GNU sed; o resto passa intacto. */
const cook = (s: string): string =>
  s.replace(new RegExp(`${CHAR.source.slice(1)}|\\\\[^]`, "g"), (all, code?: string) =>
    code !== undefined ? char(code) : all === "\\n" || all === "\\\n" ? "\n" : all,
  );

function parse(c: Cmd, src: string, o: { ere: boolean; multi: boolean }, from: string): Command[] {
  const out: Command[] = [];
  const labels = new Map<string, number>();
  const blocks: number[] = [];
  let i = 0;
  const err = (msg: string): never => {
    throw new SedError(`-e expression #1, char ${i}: ${msg}`.replace("-e expression #1", from));
  };
  const ws = () => {
    while (/[ \t]/.test(src[i] ?? "")) i++;
  };
  /** Lê até o delimitador, respeitando `\` e colchetes. */
  const until = (d: string, isRe: boolean, what: string): string => {
    let s = "";
    let inside = false;
    for (; ; i++) {
      const ch = src[i];
      if (ch === undefined) {
        i = src.length;
        err(what);
      }
      if (ch === "\\" && !inside) {
        const n = src[++i];
        if (n === d) s += isRe && /[.*+?|(){}^$[\]]/.test(d) ? d : n;
        else s += `\\${n ?? ""}`;
        continue;
      }
      if (isRe && ch === "[" && !inside) {
        inside = true;
        s += ch;
        if (src[i + 1] === "^") s += src[++i];
        if (src[i + 1] === "]") s += src[++i];
        continue;
      }
      if (inside && ch === "[" && /[:.=]/.test(src[i + 1] ?? "")) {
        const e = src.indexOf(`${src[i + 1]}]`, i + 2);
        if (e > 0) {
          s += src.slice(i, e + 2);
          i = e + 1;
          continue;
        }
      }
      if (inside && ch === "]") inside = false;
      // O delimitador dentro de colchetes não encerra a expressão no GNU sed.
      if (ch === d && !inside) {
        i++;
        return s;
      }
      if (ch === "\n" && isRe && !inside && what.includes("address")) err(what);
      s += ch;
    }
  };
  const regex = (s: string, flags: string): RegExp | null => {
    if (s === "") return null;
    try {
      return toJs(cook(s), {
        ere: o.ere,
        icase: /[iI]/.test(flags),
        multiline: /[mM]/.test(flags),
        global: true,
      });
    } catch (e) {
      if (e instanceof RegexError)
        return err(e.message === "Invalid back reference" ? "Invalid back reference" : e.message);
      throw e;
    }
  };
  const addr = (): Addr | undefined => {
    const ch = src[i];
    if (ch === undefined) return undefined;
    if (/\d/.test(ch)) {
      const m = /^\d+/.exec(src.slice(i)) as RegExpExecArray;
      i += m[0].length;
      const n = Number(m[0]);
      ws();
      if (src[i] === "~") {
        const s = /^~\s*(\d*)/.exec(src.slice(i)) as RegExpExecArray;
        i += s[0].length;
        return { t: "step", first: n, step: Number(s[1] || 0) };
      }
      return n === 0 ? { t: "zero" } : { t: "line", n };
    }
    if (ch === "$") {
      i++;
      return { t: "last" };
    }
    if (ch === "/" || ch === "\\") {
      if (ch === "\\") i++;
      const d = src[i++] as string;
      const s = until(d, true, "unterminated address regex");
      const f = /^[IM]*/.exec(src.slice(i)) as RegExpExecArray;
      i += f[0].length;
      return { t: "re", re: regex(s, f[0]) };
    }
    return undefined;
  };
  const pieces = (s: string, groups: number): Piece[] => {
    const list: Piece[] = [];
    let text = "";
    const flush = () => {
      if (text) list.push({ t: "text", s: text });
      text = "";
    };
    for (let k = 0; k < s.length; k++) {
      const ch = s[k] as string;
      if (ch === "&") {
        flush();
        list.push({ t: "group", n: 0 });
      } else if (ch === "\\") {
        const n = s[++k] ?? "";
        if (/\d/.test(n)) {
          if (Number(n) > groups) err(`invalid reference \\${n} on 's' command's RHS`);
          flush();
          list.push({ t: "group", n: Number(n) });
        } else if (/[ULEul]/.test(n)) {
          flush();
          list.push({ t: "case", c: n });
        } else if (n === "n") text += "\n";
        else {
          const m = CHAR.exec(s.slice(k - 1));
          text += m ? char(m[1] as string) : n;
          if (m) k += m[0].length - 2;
        }
      } else text += ch;
    }
    flush();
    return list;
  };
  const finish = () => {
    ws();
    const ch = src[i];
    if (ch === undefined || ch === "\n" || ch === ";") {
      i++;
      return;
    }
    if (ch === "}" || ch === "#") return;
    i++;
    err("extra characters after command");
  };
  const label = () => {
    ws();
    const m = /^[^\n;}]*/.exec(src.slice(i)) as RegExpExecArray;
    i += m[0].length;
    return m[0].trim();
  };
  const filename = () => {
    ws();
    const e = src.indexOf("\n", i);
    const s = src.slice(i, e < 0 ? undefined : e);
    i = e < 0 ? src.length : e + 1;
    if (s === "") err("missing filename in r/R/w/W commands");
    return s;
  };
  while (i < src.length) {
    while (/[\s;]/.test(src[i] ?? "")) i++;
    if (i >= src.length) break;
    if (src[i] === "#") {
      const e = src.indexOf("\n", i);
      i = e < 0 ? src.length : e;
      continue;
    }
    const cmd: Command = { not: false, cmd: "" };
    cmd.a = addr();
    ws();
    if (cmd.a && src[i] === ",") {
      i++;
      ws();
      const m = /^([+~])(\d+)/.exec(src.slice(i));
      if (m) {
        cmd.b = { t: m[1] === "+" ? "plus" : "mult", n: Number(m[2]) };
        i += m[0].length;
      } else cmd.b = addr();
      if (!cmd.b) {
        i++;
        err("unexpected `,'");
      }
      ws();
    }
    if (cmd.a?.t === "zero" && cmd.b?.t !== "re") {
      i++;
      err("invalid usage of line address 0");
    }
    while (src[i] === "!") {
      if (cmd.not) {
        i++;
        err("multiple `!'s");
      }
      cmd.not = true;
      i++;
      ws();
    }
    const name = src[i++];
    if (name === undefined) {
      i = src.length;
      err("missing command");
    }
    cmd.cmd = name as string;
    switch (name) {
      case "{":
        blocks.push(out.length);
        out.push(cmd);
        continue;
      case "}": {
        if (cmd.a) err("} doesn't want any addresses");
        const b = blocks.pop();
        if (b === undefined) err("unexpected `}'");
        (out[b as number] as Command).jump = out.length;
        finish();
        continue;
      }
      case ":": {
        if (cmd.a) err(": doesn't want any addresses");
        const l = label();
        if (l === "") err('":" lacks a label');
        labels.set(l, out.length);
        continue;
      }
      case "b":
      case "t":
      case "T":
        cmd.arg = label();
        if (src[i] === ";" || src[i] === "\n") i++;
        break;
      case "a":
      case "i":
      case "c": {
        ws();
        if (src[i] === undefined) err("expected \\ after `a', `c' or `i'");
        if (src[i] === "\\") {
          // `a\  texto` guarda os espaços do começo.
          const text = ++i;
          ws();
          if (src[i] === "\n") i++;
          else if (src[i] !== undefined) i = text;
          else {
            // `$a\` sem texto: não escreve nada, só garante a quebra no fim do arquivo.
            cmd.text = "";
            break;
          }
        }
        let t = "";
        while (i < src.length && src[i] !== "\n") {
          if (src[i] === "\\") {
            i++;
            if (src[i] === undefined) break;
            const m = CHAR.exec(src.slice(i - 1));
            // `\\n` no meio do texto também quebra a linha.
            t += m ? char(m[1] as string) : src[i] === "n" ? "\n" : src[i];
            i += m ? m[0].length - 1 : 1;
          } else t += src[i++];
        }
        i++;
        cmd.text = `${t}\n`;
        break;
      }
      case "s": {
        const d = src[i++];
        if (d === undefined || d === "\n" || d === "\\") err("unterminated `s' command");
        const re = until(d as string, true, "unterminated `s' command");
        const to = until(d as string, false, "unterminated `s' command");
        const f = { g: false, p: false, n: 0, w: undefined as string | undefined, e: false };
        let reFlags = "";
        for (;;) {
          const x = src[i];
          if (x === "g") {
            if (f.g) {
              i++;
              err("multiple `g' options to `s' command");
            }
            f.g = true;
          } else if (x === "p") {
            if (f.p) {
              i++;
              err("multiple `p' options to `s' command");
            }
            f.p = true;
          } else if (x !== undefined && /[iImM]/.test(x)) reFlags += x;
          else if (x === "e") f.e = true;
          else if (x !== undefined && /\d/.test(x)) {
            const m = /^\d+/.exec(src.slice(i)) as RegExpExecArray;
            f.n = Number(m[0]);
            i += m[0].length;
            if (f.n === 0) err("number option to `s' command may not be zero");
            continue;
          } else if (x === "w") {
            i++;
            f.w = filename();
            break;
          } else if (x === undefined || /[\s;}#]/.test(x)) {
            finish();
            break;
          } else {
            i++;
            err("unknown option to `s'");
          }
          i++;
        }
        cmd.re = regex(re, reFlags);
        const groups = cmd.re ? (new RegExp(`${cmd.re.source}|`, "us").exec("")?.length ?? 1) : 10;
        cmd.to = pieces(to, groups - 1);
        cmd.flags = f;
        break;
      }
      case "y": {
        const d = src[i++] as string;
        const un = (s: string) => [...cook(s).replace(/\\\\/g, "\\")];
        const x = un(until(d, false, "unterminated `y' command"));
        const y = un(until(d, false, "unterminated `y' command"));
        if (x.length !== y.length) err("strings for `y' command are different lengths");
        cmd.map = new Map(x.map((k, n) => [k, y[n] as string]));
        finish();
        break;
      }
      case "r":
      case "R":
      case "w":
      case "W":
        cmd.arg = filename();
        break;
      case "q":
      case "Q":
      case "l":
      case "L": {
        ws();
        const m = /^\d+/.exec(src.slice(i));
        if (m) {
          cmd.n = Number(m[0]);
          i += m[0].length;
        }
        if (cmd.b && name !== "l") err("command only uses one address");
        finish();
        break;
      }
      case "e":
        c.unsupported(
          "O comando `e` do `sed`",
          "Ele executa a linha como comando do shell.",
          "Use `xargs` ou um laço `while read`.",
        );
        break;
      default:
        if (!/[=dDgGhHnNpPxzF]/.test(name as string)) err(`unknown command: \`${name}'`);
        finish();
    }
    out.push(cmd);
  }
  if (blocks.length > 0) {
    i = 0;
    err("unmatched `{'");
  }
  for (const x of out)
    if (/[btT]/.test(x.cmd)) {
      const to = x.arg === "" ? out.length : labels.get(x.arg ?? "");
      if (to === undefined)
        throw new SedError(
          `-e expression #1, char ${src.length}: can't find label for jump to \`${x.arg}'`.replace(
            /^.*?: /,
            "",
          ),
        );
      x.jump = to;
    }
  return out;
}

export const sed: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("nEre:f:i::suzl:", {
    quiet: "n",
    silent: "n",
    "regexp-extended": "E",
    "expression:": "e",
    "file:": "f",
    "in-place::": "i",
    separate: "s",
    unbuffered: "u",
    "null-data": "z",
    posix: "posix",
    debug: "debug",
    sandbox: "sandbox",
    "line-length:": "l",
    "follow-symlinks": "follow",
  });
  const parts: string[] = [];
  let from = "-e expression #1";
  for (const x of o.list) {
    if (x.name === "e") parts.push(x.value ?? "");
    if (x.name === "f") {
      try {
        parts.push((yield* c.input(x.value ?? "-")).replace(/\n$/, ""));
        from = `file ${x.value} line 1`;
      } catch (e) {
        c.fail(`couldn't open file ${x.value}: ${c.why(e)}`);
      }
    }
  }
  if (parts.length === 0) {
    const s = o.rest.shift();
    if (s === undefined) {
      c.err("Usage: sed [OPTION]... {script-only-if-no-other-script} [input-file]...\n\n");
      c.err("Veja: man sed\n");
      return 1;
    }
    parts.push(s);
  }
  let quiet = o.has("n");
  const src = parts.join("\n");
  if (src.startsWith("#n\n")) quiet = true;
  let prog: Command[];
  try {
    prog = parse(c, src, { ere: o.has("E") || o.has("r"), multi: false }, from);
  } catch (e) {
    if (e instanceof SedError) c.fail(e.message);
    throw e;
  }
  const inPlace = o.has("i");
  const files = o.rest.length > 0 ? o.rest : ["-"];
  const D = o.has("z") ? "\0" : "\n";
  let code = 0;
  let out = "";
  let where: Inode | null = null;
  const flush = () => {
    if (!where) c.out(out);
    if (!where) out = "";
  };
  const writers = new Map<string, Inode>();
  const writeTo = (path: string, s: string) => {
    if (path === "/dev/stdout") {
      out += s;
      return;
    }
    if (path === "/dev/stderr") {
      c.err(s);
      return;
    }
    const n = writers.get(path) as Inode;
    c.fs.store(n, n.data + s);
  };
  for (const x of prog) {
    const w = x.cmd === "w" || x.cmd === "W" ? x.arg : x.flags?.w;
    if (w === undefined || w.startsWith("/dev/std") || writers.has(w)) continue;
    try {
      writers.set(w, c.fs.open(w, { truncate: true }));
    } catch (e) {
      c.fail(`couldn't open file ${w}: ${c.why(e)}`, 4);
    }
  }
  // ---------- Entrada, com uma linha de folga para saber qual é a última ----------
  let line = 0;
  let current: { path: string; lines: string[]; at: number; node?: Inode; tty?: boolean } | null =
    null;
  let ahead: string | null | undefined;
  let nextFile = 0;
  let owed = false;
  // O arquivo temporário do `sed -i`, na mesma pasta do original. O nome real é sorteado.
  const temporary = (path: string) => join(dirname(path), "sedZ1kQxu");
  const closeFile = () => {
    if (where && current) {
      owed = false;
      const { path } = current;
      const at = path.lastIndexOf("/") + 1;
      const base = path.slice(at);
      const suf = o.get("i");
      const copy = suf && (suf.includes("*") ? suf.replaceAll("*", base) : base + suf);
      try {
        c.fs.replace(path, out, copy && (copy.includes("/") ? copy : path.slice(0, at) + copy));
      } catch (e) {
        c.fail(`cannot rename ${temporary(path)}: ${c.why(e)}`, 4);
      }
      out = "";
      where = null;
    }
    current = null;
  };
  const openNext = function* (): Co<boolean> {
    while (nextFile < files.length) {
      const path = files[nextFile++] as string;
      if (path === "-" && !inPlace) {
        current = { path, lines: [], at: 0, tty: true };
        ahead = yield* c.line(D);
        if (ahead === null) {
          current = null;
          continue;
        }
        return true;
      }
      try {
        const n = c.fs.stat(path);
        if (n.kind === "d") {
          c.warn(
            inPlace
              ? `couldn't edit ${path}: not a regular file`
              : `read error on ${path}: Is a directory`,
          );
          code = inPlace ? 4 : 2;
          if (inPlace) throw new Quit(4);
          continue;
        }
        const text = c.fs.read(path);
        if (inPlace) {
          try {
            c.fs.enterable(dirname(path), path);
          } catch (e) {
            c.fail(`couldn't open temporary file ${temporary(path)}: ${c.why(e)}`, 4);
          }
        }
        const lines = text.match(o.has("z") ? /[^\0]*\0|[^\0]+$/g : /[^\n]*\n|[^\n]+$/g) ?? [];
        current = { path, lines, at: 0, node: n };
        if (inPlace) {
          flush();
          where = n;
          line = 0;
        } else if (o.has("s")) line = 0;
        if (lines.length === 0) {
          closeFile();
          continue;
        }
        return true;
      } catch (e) {
        if (!(e instanceof FsError)) throw e;
        c.warn(`can't read ${path}: ${e.message}`);
        code = 2;
      }
    }
    return false;
  };
  const separate = inPlace || o.has("s");
  let ps = "";
  let hs = "";
  let nl = true;
  const read = function* (): Co<string | null> {
    for (;;) {
      if (!current && !(yield* openNext())) return null;
      const cur = current as NonNullable<typeof current> | null;
      if (!cur) return null;
      if (cur.tty) {
        const s: string | null = ahead === undefined ? yield* c.line(D) : ahead;
        if (s === null) {
          current = null;
          continue;
        }
        ahead = undefined;
        line++;
        return s;
      }
      const s = cur.lines[cur.at++];
      if (s === undefined) {
        closeFile();
        continue;
      }
      line++;
      return s;
    }
  };
  const isLast = function* (): Co<boolean> {
    const cur = current as NonNullable<typeof current> | null;
    if (cur?.tty) {
      if (ahead === undefined) ahead = yield* c.line(D);
      if (ahead !== null) return false;
    } else if (cur && cur.at < cur.lines.length) return false;
    if (separate) return true;
    for (let k = nextFile; k < files.length; k++) {
      const p = files[k] as string;
      if (p === "-") return false;
      const n = c.fs.look(p);
      if (n?.kind === "f" && c.fs.can(p, 4) && c.fs.content(n) !== "") return false;
    }
    return true;
  };
  const take = (raw: string): string => {
    nl = raw.endsWith(D);
    return nl ? raw.slice(0, -1) : raw;
  };
  let lastRe: RegExp | null = null;
  const re = (r: RegExp | null | undefined): RegExp => {
    const x = r ?? lastRe;
    if (!x) c.fail("-e expression #1, char 0: no previous regular expression");
    lastRe = x;
    x.lastIndex = 0;
    return x;
  };
  const hits = function* (a: Addr): Co<boolean> {
    if (a.t === "line") return line === a.n;
    if (a.t === "last") return yield* isLast();
    if (a.t === "re") return re(a.re).test(ps);
    if (a.t === "step")
      return a.step === 0 ? line === a.first : line >= a.first && (line - a.first) % a.step === 0;
    return false;
  };
  const selected = function* (x: Command): Co<boolean> {
    if (!x.a) return true;
    if (!x.b) return yield* hits(x.a);
    if (x.active === undefined && x.a.t === "zero") {
      x.active = true;
      x.end = undefined;
    }
    if (x.active) {
      if (x.end !== undefined) {
        // O fim já passou: só a primeira linha contaria.
        if (line >= x.end) x.active = false;
        return line <= x.end;
      }
      if (yield* hits(x.b)) x.active = false;
      return true;
    }
    if (x.a.t === "zero" || !(yield* hits(x.a))) return false;
    x.end =
      x.b.t === "line"
        ? x.b.n
        : x.b.t === "plus"
          ? line + x.b.n
          : x.b.t === "mult"
            ? x.b.n > 0
              ? Math.ceil(line / x.b.n) * x.b.n
              : line
            : undefined;
    x.active = x.end === undefined ? !(x.b.t === "last" && (yield* isLast())) : line < x.end;
    return true;
  };
  const substitute = (x: Command): boolean => {
    const r = re(x.re);
    const f = x.flags as NonNullable<Command["flags"]>;
    let res = "";
    let at = 0;
    let n = 0;
    let done = false;
    r.lastIndex = 0;
    let prevEnd = -1;
    for (let m = r.exec(ps); m; m = r.exec(ps)) {
      // Casamento vazio logo depois de outro não conta (regra do POSIX).
      if (m[0] === "" && m.index === prevEnd) {
        if (m.index >= ps.length) break;
        r.lastIndex = m.index + ((ps.codePointAt(m.index) ?? 0) > 0xffff ? 2 : 1);
        continue;
      }
      n++;
      const end = m.index + m[0].length;
      prevEnd = end;
      if (n >= (f.n || 1)) {
        res += ps.slice(at, m.index) + render(x.to as Piece[], m);
        at = end;
        done = true;
        if (!f.g) break;
      }
      if (m[0] === "") {
        if (m.index >= ps.length) break;
        r.lastIndex = m.index + ((ps.codePointAt(m.index) ?? 0) > 0xffff ? 2 : 1);
      }
    }
    if (done) ps = res + ps.slice(at);
    return done;
  };
  let work = 0;
  let after: (() => void)[] = [];
  const emit = (s: string) => {
    if (s === "") return;
    if (owed) out += D;
    owed = false;
    out += s;
  };
  /** Mostra o espaço de trabalho. Sem quebra no fim do arquivo, ela só sai se vier algo depois. */
  const show = () => {
    emit(ps + (nl ? D : ""));
    if (!nl) owed = true;
  };
  const rfile = new Map<string, string[]>();
  let quit: number | null = null;
  let restart = false;
  cycle: for (;;) {
    if (!restart) {
      const raw = yield* read();
      if (raw === null) break;
      ps = take(raw);
    }
    restart = false;
    let changed = false;
    let print = !quiet;
    const endCycle = () => {
      if (print) show();
      for (const f of after) f();
      after = [];
    };
    for (let pc = 0; pc < prog.length; pc++) {
      if (++work > 3_000_000) throw new Runaway();
      const x = prog[pc] as Command;
      const yes = (yield* selected(x)) !== x.not;
      if (x.cmd === "{") {
        if (!yes) pc = (x.jump as number) - 1;
        continue;
      }
      if (!yes) continue;
      switch (x.cmd) {
        case "s":
          if (substitute(x)) {
            changed = true;
            if (x.flags?.p) show();
            if (x.flags?.w !== undefined) writeTo(x.flags.w, ps + (nl ? D : ""));
          }
          break;
        case "y":
          ps = [...ps].map((ch) => x.map?.get(ch) ?? ch).join("");
          break;
        case "p":
          show();
          break;
        case "P":
          emit(ps.split("\n")[0] + D);
          break;
        case "d":
          print = false;
          endCycle();
          flush();
          continue cycle;
        case "D":
          if (!ps.includes("\n")) {
            print = false;
            endCycle();
            continue cycle;
          }
          ps = ps.slice(ps.indexOf("\n") + 1);
          print = false;
          endCycle();
          restart = true;
          continue cycle;
        case "n": {
          if (yield* isLast()) {
            // Sem próxima linha, o GNU sed imprime e sai.
            endCycle();
            if (!separate || nextFile >= files.length) break cycle;
            continue cycle;
          }
          if (print) show();
          for (const f of after) f();
          after = [];
          const raw = yield* read();
          if (raw === null) break cycle;
          ps = take(raw);
          break;
        }
        case "N": {
          if (yield* isLast()) {
            endCycle();
            if (!separate || nextFile >= files.length) break cycle;
            continue cycle;
          }
          for (const f of after) f();
          after = [];
          const raw = yield* read();
          if (raw === null) break cycle;
          ps += `\n${take(raw)}`;
          break;
        }
        case "g":
          ps = hs;
          break;
        case "G":
          ps += `\n${hs}`;
          break;
        case "h":
          hs = ps;
          break;
        case "H":
          hs += `\n${ps}`;
          break;
        case "x":
          [ps, hs] = [hs, ps];
          break;
        case "z":
          ps = "";
          break;
        case "F":
          emit(`${(current as { path: string } | null)?.path ?? "-"}\n`);
          break;
        case "=":
          emit(`${line}\n`);
          break;
        case "l":
          emit(`${unambiguous(ps, x.n ?? Number(o.get("l") ?? 70))}\n`);
          break;
        case "a": {
          const t = x.text as string;
          after.push(() => {
            if (t === "" && owed) out += D;
            if (t === "") owed = false;
            else emit(t);
          });
          break;
        }
        case "i":
          emit(x.text as string);
          break;
        case "c":
          print = false;
          if (!x.b || x.not || !x.active) emit(x.text as string);
          endCycle();
          continue cycle;
        case "r": {
          const path = x.arg as string;
          after.push(() => {
            const n = c.fs.look(path);
            if (n?.kind === "f" && c.fs.can(path, 4)) emit(c.fs.content(n));
          });
          break;
        }
        case "R": {
          const path = x.arg as string;
          if (!rfile.has(path)) {
            const n = c.fs.look(path);
            rfile.set(path, n ? c.fs.content(n).replace(/\n$/, "").split("\n") : []);
          }
          const l = rfile.get(path)?.shift();
          if (l !== undefined) after.push(() => emit(`${l}\n`));
          break;
        }
        case "w":
          writeTo(x.arg as string, ps + (nl ? D : ""));
          break;
        case "W":
          writeTo(x.arg as string, ps.split("\n")[0] + D);
          break;
        case "b":
          pc = (x.jump as number) - 1;
          break;
        case "t":
          if (changed) {
            changed = false;
            pc = (x.jump as number) - 1;
          }
          break;
        case "T":
          if (!changed) pc = (x.jump as number) - 1;
          changed = false;
          break;
        case "q":
          endCycle();
          quit = x.n ?? 0;
          break cycle;
        case "Q":
          quit = x.n ?? 0;
          break cycle;
      }
    }
    endCycle();
    if (!where) {
      flush();
      yield* c.k.drain(c.p);
    }
  }
  if (quit !== null && where && current) {
    // `q` com -i mantém o resto do arquivo.
    const cur = current as { lines: string[]; at: number };
    out += cur.lines.slice(cur.at).join("");
  }
  closeFile();
  flush();
  return quit ?? code;
};

function render(to: Piece[], m: RegExpExecArray): string {
  let out = "";
  let mode = "";
  let once = "";
  for (const p of to) {
    if (p.t === "case") {
      if (p.c === "u" || p.c === "l") once = p.c;
      else {
        mode = p.c === "E" ? "" : p.c;
        once = "";
      }
      continue;
    }
    let s = p.t === "text" ? p.s : (m[p.n] ?? "");
    if (s === "") continue;
    if (mode === "U") s = s.toUpperCase();
    if (mode === "L") s = s.toLowerCase();
    if (once) {
      const f = [...s][0] as string;
      s = (once === "u" ? f.toUpperCase() : f.toLowerCase()) + s.slice(f.length);
      once = "";
    }
    out += s;
  }
  return out;
}
function unambiguous(s: string, width: number): string {
  const names: Record<string, string> = {
    "\\": "\\\\",
    "\x07": "\\a",
    "\b": "\\b",
    "\f": "\\f",
    "\n": "\\n",
    "\r": "\\r",
    "\t": "\\t",
    "\v": "\\v",
  };
  let out = "";
  let col = 0;
  for (const ch of s) {
    const t =
      names[ch] ??
      (ch < " " || ch === "\x7f"
        ? `\\${ch.charCodeAt(0).toString(8).padStart(3, "0")}`
        : ch > "~"
          ? Array.from(new TextEncoder().encode(ch), (b) => `\\${b.toString(8)}`).join("")
          : ch);
    if (width > 1 && col + t.length > width - 1) {
      out += "\\\n";
      col = 0;
    }
    out += t;
    col += t.length;
  }
  return `${out}$`;
}
void cq;
