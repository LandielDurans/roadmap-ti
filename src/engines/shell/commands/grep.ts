// grep: linhas, contexto, recursão, contagem e cores, com as mensagens do GNU grep.
import { byteLen } from "../bytes";
import { type Cmd, type CommandFn, cq } from "../cmd";
import { basename, FsError, join } from "../fs";
import { globMatch } from "../glob";
import { type Co, Quit } from "../kernel";
import { escapeRe, perl, RegexError, toJs } from "../regex";

/** Barra antes de caractere comum: o grep avisa e ignora a barra. */
function tame(c: Cmd, src: string): string {
  let out = "";
  const told = new Set<string>();
  const warn = (s: string) => {
    if (!told.has(s)) c.warn(`warning: ${s}`);
    told.add(s);
  };
  let bracket = false;
  for (let i = 0; i < src.length; i++) {
    const ch = src[i] as string;
    if (!bracket && ch === "\\" && i + 1 < src.length) {
      const n = src[++i] as string;
      if (/[0A-Za-z!"#%&,\-/:;=@_~]/.test(n) && !/[wWsSbB]/.test(n)) {
        warn(`stray \\ before ${n}`);
        out += n;
      } else if (/\s/.test(n)) {
        warn("stray \\ before white space");
        out += n;
      } else out += ch + n;
      continue;
    }
    if (!bracket && ch === "[") {
      bracket = true;
      out += ch;
      if (src[i + 1] === "^") out += src[++i];
      if (src[i + 1] === "]") out += src[++i];
      continue;
    }
    if (bracket && ch === "[" && /[:.=]/.test(src[i + 1] ?? "")) {
      const end = src.indexOf(`${src[i + 1]}]`, i + 2);
      if (end > 0) {
        out += src.slice(i, end + 2);
        i = end + 1;
        continue;
      }
    }
    if (bracket && ch === "]") bracket = false;
    out += ch;
  }
  if (/^\[:\w+:\]$/.test(src)) {
    c.warn("character class syntax is [[:space:]], not [:space:]");
    throw new Quit(2);
  }
  return out;
}

const C = { match: "01;31", file: "35", line: "32", sep: "36" };
const color = (s: string, code: string) => `\x1b[${code}m\x1b[K${s}\x1b[m\x1b[K`;

export const grep: CommandFn = function* (c: Cmd): Co {
  c.usageCode = 2;
  c.args.splice(
    0,
    c.args.length,
    ...c.args.flatMap((a) => (/^-\d+$/.test(a) ? [`-C${a.slice(1)}`] : [a])),
  );
  const o = c.opts(
    "EFGPivcnlLoqsrRwxA:B:C:e:f:hHm:abzITUyud:D:",
    {
      "extended-regexp": "E",
      "fixed-strings": "F",
      "basic-regexp": "G",
      "perl-regexp": "P",
      "ignore-case": "i",
      "invert-match": "v",
      count: "c",
      "line-number": "n",
      "files-with-matches": "l",
      "files-without-match": "L",
      "only-matching": "o",
      quiet: "q",
      silent: "q",
      "no-messages": "s",
      recursive: "r",
      "dereference-recursive": "R",
      "word-regexp": "w",
      "line-regexp": "x",
      "after-context:": "A",
      "before-context:": "B",
      "context:": "C",
      "regexp:": "e",
      "file:": "f",
      "no-filename": "h",
      "with-filename": "H",
      "max-count:": "m",
      text: "a",
      "byte-offset": "b",
      "null-data": "z",
      "color::": "color",
      "colour::": "color",
      "include:": "include",
      "exclude:": "exclude",
      "exclude-dir:": "exdir",
      "exclude-from:": "exfrom",
      "no-ignore-case": "noi",
      "initial-tab": "T",
      "line-buffered": "u",
      "binary-files:": "bin",
      null: "Z",
      "group-separator:": "gs",
      "no-group-separator": "nogs",
      "label:": "label",
      binary: "U",
    },
    "-Z",
  );
  let patterns = [...o.all("e")];
  for (const f of o.all("f")) {
    try {
      patterns.push(...(yield* c.input(f)).replace(/\n$/, "").split("\n"));
    } catch (e) {
      c.fail(`${f}: ${c.why(e)}`, 2);
    }
  }
  if (!o.has("e") && !o.has("f")) {
    const p = o.rest.shift();
    if (p === undefined) {
      c.err(
        `Usage: ${c.name} [OPTION]... PATTERNS [FILE]...\nTry '${c.name} --help' for more information.\n`,
      );
      return 2;
    }
    patterns = [p];
  }
  patterns = patterns.flatMap((p) => p.split("\n"));
  const kind =
    c.name === "egrep"
      ? "E"
      : c.name === "fgrep"
        ? "F"
        : (o.list.filter((x) => "EFGP".includes(x.name)).pop()?.name ?? "G");
  const icase = (o.has("i") || o.has("y")) && !o.has("noi");
  const W = "[\\p{L}\\p{N}_]";
  const compile = (p: string): RegExp => {
    try {
      const base =
        kind === "F"
          ? new RegExp(escapeRe(p), "us")
          : kind === "P"
            ? perl(p, { icase })
            : toJs(tame(c, p), { ere: kind === "E" });
      let src = base.source === "(?:)" ? "" : base.source;
      if (o.has("x")) src = `^(?:${src})$`;
      else if (o.has("w")) src = `(?<!${W})(?:${src})(?!${W})`;
      const flags = `${base.flags.replace(/[gi]/g, "")}g${icase ? "i" : ""}`;
      return new RegExp(src, flags);
    } catch (e) {
      if (!(e instanceof RegexError)) throw e;
      if (e.message === "nao-suportado")
        c.unsupported(
          "Esta expressão Perl",
          "O simulador usa um motor parecido, sem todos os recursos do PCRE.",
          "Tente `grep -E`.",
        );
      c.fail(kind === "P" ? `${e.message}` : e.message, 2);
    }
  };
  const regs = patterns.map(compile);
  const find = (s: string, from: number): [number, number] | null => {
    let best: [number, number] | null = null;
    for (const re of regs) {
      re.lastIndex = from;
      const m = re.exec(s);
      if (
        m &&
        (!best || m.index < best[0] || (m.index === best[0] && m.index + m[0].length > best[1]))
      )
        best = [m.index, m.index + m[0].length];
    }
    return best;
  };
  const num = (k: string) => {
    const v = o.get(k) ?? o.get("C");
    if (v === undefined) return 0;
    if (!/^\d+$/.test(v)) c.fail(`${v}: invalid context length argument`, 2);
    return Number(v);
  };
  const [after, before] = [num("A"), num("B")];
  const context = o.has("A") || o.has("B") || o.has("C");
  const max = o.has("m") ? Number(o.get("m")) : Number.POSITIVE_INFINITY;
  if (Number.isNaN(max)) c.fail("invalid max count", 2);
  const recursive = o.has("r") || o.has("R") || o.get("d") === "recurse";
  const tint = o.list.some(
    (x) =>
      x.name === "color" &&
      (x.value === "always" || ((x.value === undefined || x.value === "auto") && c.tty())),
  );
  const quiet = o.has("q");
  const invert = o.has("v");
  let found = false;
  let failed = false;
  const paths = o.rest.length > 0 ? o.rest : recursive ? ["."] : ["-"];
  const named =
    !o.has("h") &&
    (o.has("H") || paths.length > 1 || (recursive && c.fs.isDir(paths[0] as string)));
  const gs = o.has("nogs") ? null : (o.get("gs") ?? "--");
  let printed = false;

  /** Processa um arquivo linha a linha; devolve true quando pode parar. */
  const search = function* (
    path: string,
    next: () => Co<string | null> | string | null,
    binary: boolean,
  ): Co<boolean> {
    const label = path === "-" ? (o.get("label") ?? "(standard input)") : path;
    const prefix = (n: number, off: number, sep: string) => {
      const s = tint ? color(sep, C.sep) : sep;
      return (
        (named ? (tint ? color(label, C.file) : label) + s : "") +
        (o.has("n") ? (tint ? color(String(n), C.line) : n) + s : "") +
        (o.has("b") ? off + s : "") +
        (o.has("T") ? "\t" : "")
      );
    };
    const past: { n: number; off: number; s: string }[] = [];
    let n = 0;
    let off = 0;
    let hits = 0;
    let left = 0;
    let lastShown = 0;
    let told = false;
    const showContext = (l: { n: number; off: number; s: string }) => {
      if (gs !== null && printed && (before > 0 || after > 0) && l.n !== lastShown + 1)
        c.say(tint ? color(gs, C.sep) : gs);
      printed = true;
      lastShown = l.n;
    };
    for (;;) {
      if (hits >= max && left <= 0) break;
      const got = next();
      const raw = got && typeof got === "object" ? yield* got : got;
      if (raw === null) break;
      const s = raw.replace(o.has("z") ? /\0$/ : /\n$/, "");
      n++;
      const at = off;
      off += o.has("b") ? byteLen(raw) : 0;
      const m = hits >= max ? null : find(s, 0);
      const hit = hits < max && (m !== null) !== invert;
      if (hit) {
        hits++;
        found = true;
        if (quiet) return true;
        if (o.has("l") || o.has("L")) break;
        if (o.has("c")) continue;
        if (binary) {
          told = true;
          break;
        }
        if (o.has("o")) {
          if (invert) continue;
          for (let p: [number, number] | null = m; p; p = find(s, p[1] > p[0] ? p[1] : p[1] + 1)) {
            if (p[1] === p[0]) {
              if (p[1] >= s.length) break;
              continue;
            }
            const t = s.slice(p[0], p[1]);
            c.say(
              prefix(n, at + (o.has("b") ? byteLen(s.slice(0, p[0])) : 0), ":") +
                (tint ? color(t, C.match) : t),
            );
          }
          continue;
        }
        for (const l of past.splice(0)) {
          showContext(l);
          c.say(prefix(l.n, l.off, "-") + l.s);
        }
        if (context) showContext({ n, off: at, s });
        let text = s;
        if (tint && !invert) {
          text = "";
          let i = 0;
          for (let p: [number, number] | null = m; p; p = find(s, p[1] > p[0] ? p[1] : p[1] + 1)) {
            if (p[1] > p[0]) {
              text += s.slice(i, p[0]) + color(s.slice(p[0], p[1]), C.match);
              i = p[1];
            }
            if (p[1] >= s.length) break;
          }
          text += s.slice(i);
        }
        c.out(prefix(n, at, ":") + text + (o.has("z") ? "\0" : "\n"));
        left = after;
        lastShown = n;
        yield* c.k.drain(c.p);
      } else if (!quiet && !o.has("c") && !o.has("l") && !o.has("L") && !o.has("o")) {
        if (left > 0) {
          left--;
          c.say(prefix(n, at, "-") + s);
          lastShown = n;
        } else if (before > 0) {
          past.push({ n, off: at, s });
          if (past.length > before) past.shift();
        }
      }
    }
    if (told) c.err(`${c.name}: ${label}: binary file matches\n`);
    if (o.has("c") && !o.has("l") && !o.has("L"))
      c.say(
        `${named ? (tint ? color(label, C.file) + color(":", C.sep) : `${label}:`) : ""}${hits}`,
      );
    if ((o.has("l") && hits > 0) || (o.has("L") && hits === 0))
      c.out((tint ? color(label, C.file) : label) + (o.has("Z") ? "\0" : "\n"));
    return false;
  };
  const complain = (path: string, e: unknown) => {
    failed = true;
    if (!o.has("s")) c.warn(`${path}: ${c.why(e)}`);
    else c.why(e);
  };
  const visit = function* (path: string, top: boolean): Co<boolean> {
    if (path === "-") return yield* search("-", () => c.line(o.has("z") ? "\0" : "\n"), false);
    let text: string;
    try {
      const n = c.fs.stat(path);
      if (n.kind === "d") {
        if (recursive) {
          for (const name of c.fs.readdir(path)) {
            const p = path === "." && o.rest.length === 0 ? name : join(path, name);
            const kid = c.fs.look(p, false);
            if (!kid) continue;
            if (kid.kind === "l" && !o.has("R")) continue;
            const real = kid.kind === "l" ? c.fs.look(p) : kid;
            if (real?.kind === "d") {
              if (o.all("exdir").some((g) => globMatch(g, name))) continue;
            } else {
              if (real?.kind !== "f") continue;
              if (o.has("include") && !o.all("include").some((g) => globMatch(g, name))) continue;
              if (o.all("exclude").some((g) => globMatch(g, name))) continue;
            }
            if (yield* visit(p, false)) return true;
          }
          return false;
        }
        if (o.get("d") === "skip") return false;
        c.warn(`${path}: Is a directory`);
        failed = true;
        return false;
      }
      if (
        top &&
        recursive &&
        o.has("include") &&
        !o.all("include").some((g) => globMatch(g, basename(path)))
      )
        return false;
      const out = c.p.fds.get(1);
      if (out?.node === n && !quiet && !o.has("l") && !o.has("c")) {
        c.warn(`${path}: input file is also the output`);
        failed = true;
        return false;
      }
      text = c.fs.read(path);
    } catch (e) {
      complain(path, e);
      return false;
    }
    const lines = text.match(o.has("z") ? /[^\0]*\0|[^\0]+$/g : /[^\n]*\n|[^\n]+$/g) ?? [];
    let i = 0;
    const binary =
      !o.has("a") && o.get("bin") !== "text" && !o.has("z") && /[\0\udc80-\udcff]/.test(text);
    if (binary && (o.has("I") || o.get("bin") === "without-match")) return false;
    return yield* search(path, () => lines[i++] ?? null, binary);
  };
  try {
    for (const p of paths) if (yield* visit(p, true)) return 0;
  } catch (e) {
    if (e instanceof FsError) c.fail(e.message, 2);
    throw e;
  }
  if (o.has("L")) return failed ? 2 : found ? 0 : 1;
  return failed ? 2 : found ? 0 : 1;
};
void cq;
