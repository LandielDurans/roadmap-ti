// Expansões do bash, na ordem dele: chaves, til, variáveis, comando, aritmética, divisão de
// palavras e curingas.
import { ArithError, arith } from "./arith";
import { escapeGlob, globRe, globSource, hasGlob, pathGlob, unescapeGlob } from "./glob";
import type { Co } from "./kernel";
import type { Shell } from "./shell";
import { type ParamPart, type Part, unescapeC, type Word } from "./syntax";
import { MathError, ShellError } from "./vars";

/** `text` é o valor; `pat` é o mesmo texto com o que estava entre aspas escapado. */
interface Field {
  text: string;
  pat: string;
  keep: boolean;
}
class Fields {
  done: Field[] = [];
  cur?: Field;
  constructor(readonly ifs: string) {}
  open(): Field {
    this.cur ??= { text: "", pat: "", keep: false };
    return this.cur;
  }
  add(text: string, pat: string) {
    if (text === "") return;
    const f = this.open();
    f.text += text;
    f.pat += pat;
  }
  quoted(s: string) {
    this.open().keep = true;
    this.add(s, escapeGlob(s));
  }
  brk() {
    if (this.cur) this.done.push(this.cur);
    this.cur = undefined;
  }
  /** Resultado de expansão sem aspas: divide por IFS. */
  split(s: string) {
    const active = (t: string) => t.replace(/\\/g, "\\\\");
    if (this.ifs === "") {
      this.add(s, active(s));
      return;
    }
    const ws = (c: string | undefined) =>
      c !== undefined && " \t\n".includes(c) && this.ifs.includes(c);
    const sep = (c: string | undefined) =>
      c !== undefined && this.ifs.includes(c) && !" \t\n".includes(c);
    let i = 0;
    let from = 0;
    const flush = () => {
      const t = s.slice(from, i);
      this.add(t, active(t));
    };
    while (i < s.length) {
      const c = s[i];
      if (!ws(c) && !sep(c)) {
        i++;
        continue;
      }
      flush();
      while (ws(s[i])) i++;
      if (sep(s[i])) {
        this.open().keep = true;
        i++;
        while (ws(s[i])) i++;
      }
      this.brk();
      from = i;
    }
    flush();
  }
}

interface Value {
  s?: string;
  /** `$@`, `${v[@]}`: vários valores; `star` junta com o primeiro caractere de IFS. */
  list?: string[];
  star?: boolean;
  /** `${x:-…}` e `${x+…}`: a palavra entra no lugar com as próprias aspas, que protegem os espaços. */
  word?: Word;
}

const ifsOf = (sh: Shell) => sh.vars.get("IFS") ?? " \t\n";

function* walk(
  sh: Shell,
  parts: readonly Part[],
  out: Fields,
  quoted: boolean,
  split: boolean,
  inner = false,
): Co<void> {
  const put = (s: string) => {
    if (quoted) out.quoted(s);
    else if (split) out.split(s);
    else out.add(s, s.replace(/\\/g, "\\\\"));
  };
  for (const p of parts) {
    switch (p.t) {
      case "lit":
        if (quoted) out.quoted(p.s);
        // O texto solto de `${x:-a b}` é resultado de expansão: também se divide.
        else if (inner && split) out.split(p.s);
        else out.add(p.s, p.s);
        break;
      case "sq":
        out.quoted(p.s);
        break;
      case "dq": {
        // "$@" sem argumentos some; qualquer outra aspa mantém o campo.
        const only = p.parts.length === 1 && p.parts[0]?.t === "param" ? p.parts[0] : undefined;
        const v =
          only && (only.name === "@" || only.index?.raw === "@")
            ? yield* param(sh, only)
            : undefined;
        if (v?.list && !v.star) spread(sh, out, v, true, split);
        else if (v?.word) {
          out.open().keep = true;
          yield* walk(sh, v.word.parts, out, true, split, true);
        } else if (v) out.quoted(v.s ?? "");
        else {
          out.open().keep = true;
          yield* walk(sh, p.parts, out, true, split);
        }
        break;
      }
      case "param": {
        const v = yield* param(sh, p);
        if (v.list) spread(sh, out, v, quoted, split);
        else if (v.word)
          yield* walk(
            sh,
            quoted ? v.word.parts : withTilde(sh, v.word, false),
            out,
            quoted,
            split,
            true,
          );
        else put(v.s ?? "");
        break;
      }
      case "cmd":
        put((yield* sh.capture(p.body)).replace(/\0/g, "").replace(/\n+$/, ""));
        break;
      case "arith":
        put(String(yield* calc(sh, p.expr)));
        break;
      case "proc":
        out.quoted(yield* sh.processSub(p.dir, p.body));
        break;
    }
  }
}
function spread(sh: Shell, out: Fields, v: Value, quoted: boolean, split: boolean) {
  const items = v.list ?? [];
  const ifs = ifsOf(sh);
  if (quoted && (v.star || !split)) {
    out.quoted(items.join(v.star ? (ifs[0] ?? "") : " "));
    return;
  }
  if (!split) {
    const s = items.join(" ");
    out.add(s, s.replace(/\\/g, "\\\\"));
    return;
  }
  for (const [i, s] of items.entries()) {
    if (i > 0) out.brk();
    if (quoted) out.quoted(s);
    else out.split(s);
  }
}

function tilde(sh: Shell, s: string, atEnd: boolean): string | undefined {
  const m = /^~([^/:]*)(?=[/:]|$)/.exec(s);
  if (!m || (m[0].length === s.length && !atEnd)) return undefined;
  const who = m[1] ?? "";
  const home =
    who === ""
      ? (sh.vars.get("HOME") ?? sh.k.accounts.user(sh.proc.ruid)?.home)
      : who === "+"
        ? sh.vars.get("PWD")
        : who === "-"
          ? sh.vars.get("OLDPWD")
          : sh.k.accounts.user(who)?.home;
  return home === undefined ? undefined : home;
}
/** Aplica o til no começo da palavra (e depois de ":" em atribuições). */
function withTilde(sh: Shell, w: Word, assign: boolean): Part[] {
  const first = w.parts[0];
  if (first?.t !== "lit" || !(first.s.startsWith("~") || (assign && first.s.includes("~"))))
    return w.parts;
  const out: Part[] = [];
  let rest = first.s;
  while (rest !== "") {
    const home = rest.startsWith("~") ? tilde(sh, rest, w.parts.length === 1) : undefined;
    if (home !== undefined) {
      out.push({ t: "sq", s: home });
      rest = rest.replace(/^~[^/:]*/, "");
    }
    const i = assign ? rest.indexOf(":~") : -1;
    if (i < 0) {
      out.push({ t: "lit", s: rest });
      break;
    }
    out.push({ t: "lit", s: rest.slice(0, i + 1) });
    rest = rest.slice(i + 1);
  }
  return [...out, ...w.parts.slice(1)];
}

// ---------- Chaves ----------
type Atom = string | Part;
function braces(w: Word): Word[] {
  if (!w.parts.some((p) => p.t === "lit" && p.s.includes("{"))) return [w];
  const atoms: Atom[] = w.parts.flatMap((p): Atom[] => (p.t === "lit" ? [...p.s] : [p]));
  return braceAtoms(atoms).map((a) => {
    const parts: Part[] = [];
    for (const x of a) {
      const last = parts[parts.length - 1];
      if (typeof x !== "string") parts.push(x);
      else if (last?.t === "lit") last.s += x;
      else parts.push({ t: "lit", s: x });
    }
    return { parts, raw: w.raw };
  });
}
function braceAtoms(a: Atom[]): Atom[][] {
  for (let i = 0; i < a.length; i++) {
    if (a[i] !== "{") continue;
    let depth = 0;
    const commas: number[] = [];
    let end = -1;
    for (let j = i; j < a.length; j++) {
      if (a[j] === "{") depth++;
      else if (a[j] === "," && depth === 1) commas.push(j);
      else if (a[j] === "}" && --depth === 0) {
        end = j;
        break;
      }
    }
    if (end < 0) continue;
    let items: Atom[][] | undefined;
    if (commas.length > 0) {
      const cuts = [i, ...commas, end];
      items = cuts.slice(1).flatMap((c, n) => braceAtoms(a.slice((cuts[n] as number) + 1, c)));
    } else {
      const inner = a.slice(i + 1, end);
      if (inner.every((x) => typeof x === "string"))
        items = range(inner.join(""))?.map((s) => [...s]);
    }
    if (!items) continue;
    const tail = braceAtoms(a.slice(end + 1));
    return items.flatMap((m) => tail.map((t) => [...a.slice(0, i), ...m, ...t]));
  }
  return [a];
}
function range(s: string): string[] | undefined {
  const m =
    /^(-?\d+)\.\.(-?\d+)(?:\.\.(-?\d+))?$/.exec(s) ??
    /^([A-Za-z])\.\.([A-Za-z])(?:\.\.(-?\d+))?$/.exec(s);
  if (!m) return undefined;
  const [a, b] = [m[1] as string, m[2] as string];
  const num = /\d/.test(a);
  const from = num ? Number(a) : a.charCodeAt(0);
  const to = num ? Number(b) : b.charCodeAt(0);
  const step = Math.abs(Number(m[3] ?? 1)) || 1;
  const pad = num && (/^-?0\d/.test(a) || /^-?0\d/.test(b)) ? Math.max(a.length, b.length) : 0;
  const out: string[] = [];
  for (let n = from; from <= to ? n <= to : n >= to; n += from <= to ? step : -step) {
    if (out.length > 200_000) throw new ShellError("brace expansion: failed to allocate memory");
    out.push(
      num
        ? n < 0
          ? `-${String(-n).padStart(pad - 1, "0")}`
          : String(n).padStart(pad, "0")
        : String.fromCharCode(n),
    );
  }
  return out;
}

// ---------- Entradas públicas ----------
/** Palavras de um comando → argumentos. */
export function* words(sh: Shell, list: readonly Word[]): Co<string[]> {
  const out: string[] = [];
  for (const raw of list)
    for (const w of sh.flag("B") ? braces(raw) : [raw]) {
      const f = new Fields(ifsOf(sh));
      yield* walk(sh, withTilde(sh, w, false), f, false, true);
      f.brk();
      for (const x of f.done) {
        if (x.text === "" && !x.keep) continue;
        if (sh.flag("f") || !hasGlob(x.pat)) {
          out.push(x.text);
          continue;
        }
        const found = pathGlob(x.pat, sh.proc.files, {
          dot: sh.shopt("dotglob"),
          star: sh.shopt("globstar"),
          nocase: sh.shopt("nocaseglob"),
        });
        if (found.length > 0) out.push(...found);
        else if (sh.shopt("failglob")) throw new ShellError(`no match: ${x.text}`);
        else if (!sh.shopt("nullglob")) out.push(x.text);
      }
    }
  return out;
}
/** Uma palavra só, sem dividir nem expandir curingas (atribuição, redirecionamento, `case`). */
export function* one(sh: Shell, w: Word | undefined, assign = false): Co<string> {
  if (!w) return "";
  const f = new Fields("");
  yield* walk(sh, withTilde(sh, w, assign), f, false, false);
  return f.cur?.text ?? "";
}
/** Como padrão: o que estava entre aspas perde o poder de curinga. */
export function* pattern(sh: Shell, w: Word | undefined): Co<string> {
  if (!w) return "";
  const f = new Fields("");
  yield* walk(sh, withTilde(sh, w, false), f, false, false);
  return f.cur?.pat ?? "";
}
export function* calc(sh: Shell, w: Word | undefined): Co<bigint> {
  return evalArith(sh, yield* one(sh, w));
}
export function evalArith(sh: Shell, expr: string): bigint {
  const key = (name: string, index: string) =>
    sh.vars.find(name)?.map ? index.replace(/^(["'])(.*)\1$/, "$2") : Number(evalArith(sh, index));
  try {
    return arith(expr, {
      get(name, index) {
        const v = index === undefined ? sh.vars.get(name) : sh.vars.item(name, key(name, index));
        if (v === undefined && sh.flag("u"))
          throw new ShellError(`${name}: unbound variable`, true, 127);
        return v ?? "";
      },
      set(name, index, value) {
        sh.vars.set(name, value, { key: index === undefined ? undefined : key(name, index) });
      },
    });
  } catch (e) {
    if (e instanceof ArithError) throw new MathError(e.message);
    throw e;
  }
}

const quoteFor = (s: string) => (s === "" ? "''" : `'${s.replace(/'/g, "'\\''")}'`);

function* param(sh: Shell, p: ParamPart): Co<Value> {
  const { vars } = sh;
  if (p.bad) throw new ShellError(p.bad);
  let name = p.name;
  if (p.pre === "names") {
    return { list: vars.names().filter((n) => n.startsWith(name)) };
  }
  if (p.pre === "keys") return { list: vars.keys(name), star: p.index?.raw === "*" };
  let index = p.index;
  if (p.pre === "indirect") {
    const target = sh.lookup(name) ?? "";
    const m = /^([A-Za-z_]\w*|[@*#?$!]|\d+)(?:\[(.*)\])?$/.exec(target);
    if (!m) throw new ShellError(`${name}: invalid indirect expansion`);
    name = m[1] as string;
    index = m[2] === undefined ? undefined : { parts: [{ t: "lit", s: m[2] }], raw: m[2] };
  }

  let v: Value;
  const all = index?.raw === "@" || index?.raw === "*";
  if (name === "@" || name === "*") v = { list: sh.args, star: name === "*" };
  else if (all) v = { list: vars.values(name), star: index?.raw === "*" };
  else if (index) {
    const isMap = vars.find(name)?.map !== undefined;
    v = { s: vars.item(name, isMap ? yield* one(sh, index) : Number(yield* calc(sh, index))) };
  } else v = { s: sh.lookup(name) };

  if (p.pre === "len") return { s: String(v.list ? v.list.length : [...(v.s ?? "")].length) };
  const label = index ? `${name}[${index.raw}]` : name;
  const op = p.op;
  const missing = v.list ? v.list.length === 0 : v.s === undefined;
  const empty = missing || (v.list ? v.list.every((x) => x === "") : v.s === "");
  if (op && /^:?[-=?+]$/.test(op)) {
    const lacks = op.startsWith(":") ? empty : missing;
    switch (op[op.length - 1]) {
      case "+":
        if (!lacks) return { word: p.arg };
        return v.list?.length === 0 && !v.star ? { list: [] } : { s: "" };
      case "-":
        return lacks ? { word: p.arg } : v;
      case "=":
        if (lacks) {
          if (!/^[A-Za-z_]/.test(name)) throw new ShellError(`$${name}: cannot assign in this way`);
          v = { s: yield* one(sh, p.arg) };
          vars.set(name, v.s ?? "");
        }
        return v;
      default:
        if (lacks) {
          const msg = yield* one(sh, p.arg);
          throw new ShellError(
            `${label}: ${msg || (op.startsWith(":") ? "parameter null or not set" : "parameter not set")}`,
            true,
            127,
          );
        }
        return v;
    }
  }
  if (missing && !v.list && sh.flag("u"))
    throw new ShellError(`${label}: unbound variable`, true, 127);
  if (!op) return v;

  if (op === ":") {
    const total = v.list ? 0 : [...(v.s ?? "")].length;
    let from = Number(yield* calc(sh, p.arg));
    const len = p.arg2 ? Number(yield* calc(sh, p.arg2)) : undefined;
    if (v.list) {
      const items = name === "@" || name === "*" ? [sh.name, ...v.list] : v.list;
      if (from < 0) from += items.length;
      if (len !== undefined && len < 0)
        throw new ShellError(`${p.arg2?.raw}: substring expression < 0`);
      return {
        list: from < 0 ? [] : items.slice(from, len === undefined ? undefined : from + len),
        star: v.star,
      };
    }
    if (from < 0) from += total;
    if (from < 0 || from > total) return { s: "" };
    const to = len === undefined ? total : len < 0 ? total + len : from + len;
    if (to < from) throw new ShellError(`${p.arg2?.raw}: substring expression < 0`);
    return { s: [...(v.s ?? "")].slice(from, to).join("") };
  }
  const each = yield* transform(sh, p, op);
  return v.list
    ? { list: v.list.map(each), star: v.star }
    : { s: missing && op === "@" ? "" : each(v.s ?? "") };
}
function* transform(sh: Shell, p: ParamPart, op: string): Co<(s: string) => string> {
  if (op === "#" || op === "##" || op === "%" || op === "%%") {
    const pat = yield* pattern(sh, p.arg);
    const re = globRe(pat, false);
    return (s) => {
      const chars = [...s];
      const n = chars.length;
      const order = Array.from({ length: n + 1 }, (_, i) => (op.length === 1 ? i : n - i));
      for (const k of order) {
        const cut = op[0] === "#" ? chars.slice(0, k) : chars.slice(n - k);
        if (re.test(cut.join("")))
          return (op[0] === "#" ? chars.slice(k) : chars.slice(0, n - k)).join("");
      }
      return s;
    };
  }
  if (op.startsWith("/")) {
    const pat = yield* pattern(sh, p.arg);
    if (pat === "" && op !== "/#" && op !== "/%") return (s) => s;
    const rep = yield* pattern(sh, p.arg2);
    const src = globSource(pat);
    const re = new RegExp(
      op === "/#" ? `^(?:${src})` : op === "/%" ? `(?:${src})$` : src,
      op === "//" ? "gu" : "u",
    );
    // `&` sem aspas na troca é o trecho encontrado.
    return (s) =>
      s.replace(re, (m) =>
        m === "" && op === "//" ? "" : rep.replace(/\\([\s\S])|&/g, (_, c) => c ?? m),
      );
  }
  if (op === "^" || op === "^^" || op === "," || op === ",,") {
    const pat = (yield* pattern(sh, p.arg)) || "?";
    const re = globRe(pat);
    const up = op[0] === "^";
    return (s) =>
      [...s]
        .map((c, i) =>
          (op.length === 2 || i === 0) && re.test(c) ? (up ? c.toUpperCase() : c.toLowerCase()) : c,
        )
        .join("");
  }
  const kind = yield* one(sh, p.arg);
  switch (kind) {
    case "Q":
      return quoteFor;
    case "U":
      return (s) => s.toUpperCase();
    case "u":
      return (s) => s.charAt(0).toUpperCase() + s.slice(1);
    case "L":
      return (s) => s.toLowerCase();
    case "E":
      return unescapeC;
    case "P":
      return (s) => sh.promptText(s);
    case "a": {
      const v = sh.vars.find(p.name);
      return () =>
        `${v?.map ? "A" : ""}${v?.list ? "a" : ""}${v?.integer ? "i" : ""}${v?.readonly ? "r" : ""}${v?.exported ? "x" : ""}`;
    }
    case "A":
      return (s) => `${p.name}=${quoteFor(s)}`;
    default:
      throw new ShellError(`\${${p.name}@${kind}}: bad substitution`);
  }
}

export { unescapeGlob };
