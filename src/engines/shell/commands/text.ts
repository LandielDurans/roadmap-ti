// Texto: cat, head, tail, sort, uniq, cut, tr, wc e companhia.

import { isControl } from "../ansi";
import {
  base64,
  byteLen,
  byteSlice,
  digest,
  fromBytes,
  type HashName,
  isAscii,
  sha256bytes,
  toBytes,
  unbase64,
} from "../bytes";
import { type Cmd, type CommandFn, cq, human, lpad, pad, parseSize, q } from "../cmd";
import { convert } from "../format";
import { byCode, type Inode } from "../fs";
import { CLASSES } from "../glob";
import { type Co, Quit } from "../kernel";

/** Linhas sem o "\n" final. O último pedaço sem quebra também conta. */
export function linesOf(s: string): string[] {
  if (s === "") return [];
  const l = s.split("\n");
  if (l[l.length - 1] === "") l.pop();
  return l;
}
const endNl = (s: string) => (s === "" || s.endsWith("\n") ? s : `${s}\n`);

const cat: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("AbeEnstTuv", {
    "show-all": "A",
    "number-nonblank": "b",
    "show-ends": "E",
    number: "n",
    "squeeze-blank": "s",
    "show-tabs": "T",
    "show-nonprinting": "v",
  });
  const plain = o.list.every((x) => x.name === "u");
  const ends = o.has("A") || o.has("e") || o.has("E");
  const tabs = o.has("A") || o.has("t") || o.has("T");
  const ctrl = o.has("A") || o.has("e") || o.has("t") || o.has("v");
  let n = 0;
  let blank = false;
  let code = 0;
  let fresh = true;
  const emit = (s: string) => {
    if (plain) {
      c.out(s);
      return;
    }
    let out = "";
    for (const part of s.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
      const nl = part.endsWith("\n");
      let line = nl ? part.slice(0, -1) : part;
      if (fresh && line === "" && nl && o.has("s")) {
        if (blank) continue;
        blank = true;
      } else blank = false;
      const number = fresh && (o.has("b") ? line !== "" : o.has("n"));
      if (ctrl)
        line = [...line]
          .map((ch) =>
            isAscii(ch)
              ? isControl(ch)
                ? ch === "\x7f"
                  ? "^?"
                  : `^${String.fromCharCode(ch.charCodeAt(0) + 64)}`
                : ch
              : Array.from(
                  toBytes(ch),
                  (b) =>
                    `M-${b >= 160 ? (b === 255 ? "^?" : String.fromCharCode(b - 128)) : `^${String.fromCharCode(b - 64)}`}`,
                ).join(""),
          )
          .join("");
      if (tabs) line = line.replace(/\t/g, "^I");
      out += `${number ? `${String(++n).padStart(6)}\t` : ""}${line}${nl ? `${ends ? (line.endsWith("\r") ? "$" : "$") : ""}\n` : ""}`;
      fresh = nl;
    }
    c.out(out);
  };
  for (const path of o.rest.length > 0 ? o.rest : ["-"]) {
    if (path === "-") {
      // Lê aos poucos: no terminal, cada linha digitada volta na hora.
      for (let s = yield* c.k.read(c.p, 0); s !== null; s = yield* c.k.read(c.p, 0)) {
        emit(s);
        yield* c.k.drain(c.p);
      }
      continue;
    }
    try {
      const n = c.fs.stat(path);
      const out = c.p.fds.get(1);
      if (n.kind === "f" && out?.node === n && (out.append || n.data !== "")) {
        c.warn(`${path}: input file is output file`);
        code = 1;
        continue;
      }
      if (n.kind === "c" && n.data !== "null") {
        for (;;) {
          if (n.data === "random") c.k.hiss(c.p, 2048);
          c.out(n.data === "zero" || n.data === "full" ? "\0".repeat(4096) : c.k.random(2048));
          yield* c.k.drain(c.p);
          yield { t: "run" };
        }
      }
      emit(c.fs.read(path));
    } catch (e) {
      c.warn(`${path}: ${c.why(e)}`);
      code = 1;
    }
  }
  return code;
};

const count = (c: Cmd, s: string, what: string): number => {
  const n = parseSize(s.replace(/^[-+]/, "").replace(/b$/, ""));
  if (Number.isNaN(n)) c.fail(`invalid number of ${what}: ${cq(s)}`);
  return n;
};
/** `-5` antigo vira `-n 5`. */
function legacy(c: Cmd) {
  const a = c.args[0];
  const m = /^-(\d+)([cln]?)$/.exec(a ?? "");
  if (m) c.args.splice(0, 1, m[2] === "c" ? "-c" : "-n", m[1] as string);
  else if (c.name === "tail" && /^\+\d+$/.test(a ?? "")) c.args.splice(0, 1, "-n", a as string);
}
const head: CommandFn = function* (c: Cmd): Co {
  legacy(c);
  const o = c.opts("n:c:qvz", {
    "lines:": "n",
    "bytes:": "c",
    quiet: "q",
    silent: "q",
    verbose: "v",
  });
  const bytes = o.get("c");
  const spec = bytes ?? o.get("n") ?? "10";
  const n = count(c, spec, bytes ? "bytes" : "lines");
  const files = o.rest.length > 0 ? o.rest : ["-"];
  let code = 0;
  let first = true;
  for (const path of files) {
    let text = "";
    try {
      if (path !== "-") {
        const node = c.fs.stat(path);
        text =
          node.kind === "c" && node.data !== "null"
            ? node.data === "zero"
              ? "\0".repeat(n)
              : c.k.random(n)
            : c.fs.read(path);
      }
    } catch (e) {
      const why = c.why(e);
      c.warn(
        why === "Is a directory"
          ? `error reading ${q(path)}: ${why}`
          : `cannot open ${q(path)} for reading: ${why}`,
      );
      code = 1;
      continue;
    }
    if ((files.length > 1 && !o.has("q")) || o.has("v"))
      c.say(`${first ? "" : "\n"}==> ${path === "-" ? "standard input" : path} <==`);
    first = false;
    if (path === "-") {
      if (spec.startsWith("-")) text = yield* c.stdin();
      else if (bytes) {
        while (byteLen(text) < n) {
          const s = yield* c.k.read(c.p, 0);
          if (s === null) break;
          text += s;
        }
      } else {
        // Para na linha pedida e solta quem escreve, como o `head` de verdade.
        for (let i = 0; i < n; i++) {
          const l = yield* c.line();
          if (l === null) break;
          c.out(l);
        }
        continue;
      }
    }
    if (bytes) c.out(byteSlice(text, 0, spec.startsWith("-") ? Math.max(0, byteLen(text) - n) : n));
    else {
      const l = text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
      c.out(
        (spec.startsWith("-") ? l.slice(0, Math.max(0, l.length - n)) : l.slice(0, n)).join(""),
      );
    }
  }
  return code;
};
const tail: CommandFn = function* (c: Cmd): Co {
  legacy(c);
  const o = c.opts("n:c:fFqvs:z", {
    "lines:": "n",
    "bytes:": "c",
    "follow::": "f",
    quiet: "q",
    silent: "q",
    verbose: "v",
    retry: "retry",
    "sleep-interval:": "s",
    "pid:": "pid",
  });
  const bytes = o.get("c");
  const spec = bytes ?? o.get("n") ?? "10";
  const n = count(c, spec, bytes ? "bytes" : "lines");
  const files = o.rest.length > 0 ? o.rest : ["-"];
  const heads = (files.length > 1 && !o.has("q")) || o.has("v");
  let code = 0;
  let first = true;
  const sizes = new Map<string, number>();
  // `-f` segue o arquivo aberto, mesmo renomeado; `-F` segue o nome, mesmo que troque de arquivo.
  const held = new Map<string, Inode>();
  const byName = o.has("F") || o.get("f") === "name";
  let shown = "";
  for (const path of files) {
    let text: string;
    try {
      text = yield* c.input(path);
    } catch (e) {
      const why = c.why(e);
      c.warn(
        why === "Is a directory"
          ? `error reading ${q(path)}: ${why}`
          : `cannot open ${q(path)} for reading: ${why}`,
      );
      code = 1;
      if (o.has("F")) sizes.set(path, -1);
      continue;
    }
    const node = path === "-" ? undefined : c.fs.look(path);
    if (node && (o.has("f") || o.has("F"))) {
      held.set(path, node);
      c.k.put(c.p, 2 + held.size, { r: true, w: false, node });
    }
    if (heads) c.say(`${first ? "" : "\n"}==> ${path === "-" ? "standard input" : path} <==`);
    first = false;
    shown = path;
    sizes.set(path, text.length);
    if (bytes)
      c.out(
        spec.startsWith("+")
          ? byteSlice(text, Math.max(0, n - 1))
          : byteSlice(text, Math.max(0, byteLen(text) - n)),
      );
    else {
      const l = text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
      c.out(
        (spec.startsWith("+") ? l.slice(Math.max(0, n - 1)) : n === 0 ? [] : l.slice(-n)).join(""),
      );
    }
  }
  if (!o.has("f") && !o.has("F")) return code;
  if (sizes.size === 0) c.fail("no files remaining");
  for (;;) {
    yield { t: "sleep", until: c.now + 1000 };
    const pid = o.get("pid");
    if (pid !== undefined && !c.k.procs.has(Number(pid))) return code;
    for (const [path, old] of sizes) {
      if (path === "-") continue;
      const node = byName ? c.fs.look(path) : held.get(path);
      if (byName && old >= 0 && (!node || node !== held.get(path))) {
        c.warn(`${q(path)} has become inaccessible: No such file or directory`);
        sizes.set(path, -1);
        if (node) held.set(path, node);
        else held.delete(path);
        // O arquivo novo aparece na volta seguinte.
        continue;
      }
      if (!node) continue;
      held.set(path, node);
      const text = c.fs.content(node);
      if (old < 0) c.warn(`${q(path)} has appeared;  following new file`);
      else if (text.length < old) c.warn(`${path}: file truncated`);
      if (text.length === old) continue;
      if (heads && shown !== path) c.say(`\n==> ${path} <==`);
      shown = path;
      c.out(text.slice(old < 0 || text.length < old ? 0 : old));
      sizes.set(path, text.length);
    }
  }
};

const wc: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "lwcmL",
    { lines: "l", words: "w", bytes: "c", chars: "m", "max-line-length": "L", "total:": "total" },
    "--files0-from",
  );
  const keys = "lwmcL".split("").filter((k) => o.has(k));
  const use = keys.length > 0 ? keys : ["l", "w", "c"];
  const files = o.rest.length > 0 ? o.rest : ["-"];
  const rows: { path: string; n: number[] }[] = [];
  let code = 0;
  let pipes = false;
  let size = 0;
  for (const path of files) {
    let text = "";
    if (path === "-") {
      if (!c.p.fds.get(0)?.node) pipes = true;
      text = yield* c.stdin();
    } else {
      try {
        const node = c.fs.stat(path);
        if (node.kind === "d") {
          c.warn(`${path}: Is a directory`);
          code = 1;
          pipes = true;
          rows.push({ path, n: use.map(() => 0) });
          continue;
        }
        if (node.kind === "c") pipes = true;
        text = c.fs.read(path);
      } catch (e) {
        c.warn(`${path}: ${c.why(e)}`);
        code = 1;
        continue;
      }
    }
    const b = byteLen(text);
    size += b;
    rows.push({
      path,
      n: use.map((k) => {
        if (k === "l") return text.split("\n").length - 1;
        if (k === "w") return text.match(/[^\s]+/g)?.length ?? 0;
        if (k === "c") return b;
        if (k === "m") return [...text.replace(/[\udc80-\udcff]/g, "")].length;
        return Math.max(
          0,
          ...text.split("\n").map((l) => [...l.replace(/\t/g, "        ")].length),
        );
      }),
    });
  }
  const width = use.length === 1 && files.length === 1 ? 1 : pipes ? 7 : String(size).length;
  const show = (r: { path: string; n: number[] }) =>
    c.say(
      `${r.n.map((n) => lpad(String(n), width)).join(" ")}${r.path === "-" && o.rest.length === 0 ? "" : ` ${r.path}`}`,
    );
  const when = o.get("total") ?? "auto";
  if (when !== "only") for (const r of rows) show(r);
  if ((files.length > 1 && when === "auto") || when === "always" || when === "only") {
    const t = use.map((k, i) =>
      rows.reduce((a, r) => (k === "L" ? Math.max(a, r.n[i] ?? 0) : a + (r.n[i] ?? 0)), 0),
    );
    if (when === "only") c.say(t.join(" "));
    else show({ path: "total", n: t });
  }
  return code;
};

// ---------- sort ----------
interface Key {
  f1: number;
  c1: number;
  f2?: number;
  c2: number;
  opts: string;
}
const MONTHS = ["JAN", "FEB", "MAR", "APR", "MAY", "JUN", "JUL", "AUG", "SEP", "OCT", "NOV", "DEC"];
const numKey = (s: string): number =>
  Number(/^[ \t]*(-?\d*(?:\.\d*)?)/.exec(s)?.[1]?.replace(/^(-?)\.?$/, "") || 0) || 0;
/** Compara números longos sem perder precisão. */
function compareNum(a: string, b: string): number {
  const x = numKey(a);
  const y = numKey(b);
  if (Math.abs(x) < 2 ** 53 && Math.abs(y) < 2 ** 53) return x - y;
  const big = (s: string) => BigInt(/^[ \t]*(-?\d+)/.exec(s)?.[1] ?? "0");
  const [p, r] = [big(a), big(b)];
  return p < r ? -1 : p > r ? 1 : 0;
}
const humanKey = (s: string): [number, number] => {
  const m = /^[ \t]*(-?)(\d*(?:\.\d+)?)([KMGTPEZYkmgtpezy]?)/.exec(s);
  const v = Number(m?.[2] || 0);
  const sign = m?.[1] ? -1 : 1;
  return [
    v === 0 ? 0 : sign * (" KMGTPEZY".indexOf((m?.[3] ?? "").toUpperCase() || " ") + 1),
    sign * v,
  ];
};
/** Ordem de versão do GNU: trechos numéricos comparados como número, "~" antes de tudo. */
export function compareVersion(a: string, b: string): number {
  let i = 0;
  let j = 0;
  const rank = (ch: string | undefined) =>
    ch === undefined
      ? 0
      : ch === "~"
        ? -1
        : /[a-zA-Z]/.test(ch)
          ? ch.charCodeAt(0)
          : ch.charCodeAt(0) + 256;
  while (i < a.length || j < b.length) {
    while (
      (i < a.length && !/\d/.test(a[i] as string)) ||
      (j < b.length && !/\d/.test(b[j] as string))
    ) {
      const x = i < a.length && !/\d/.test(a[i] as string) ? rank(a[i]) : 0;
      const y = j < b.length && !/\d/.test(b[j] as string) ? rank(b[j]) : 0;
      if (x !== y) return x - y;
      if (x !== 0) i++;
      if (y !== 0) j++;
    }
    const x = /^\d*/.exec(a.slice(i))?.[0] ?? "";
    const y = /^\d*/.exec(b.slice(j))?.[0] ?? "";
    const d = Number(x || 0) - Number(y || 0);
    if (d !== 0) return d;
    i += x.length;
    j += y.length;
  }
  return 0;
}
const sort: CommandFn = function* (c: Cmd): Co {
  c.usageCode = 2;
  const o = c.opts(
    "nrk:t:uhVMgfbdisco:zmRCS:T:",
    {
      "numeric-sort": "n",
      reverse: "r",
      "key:": "k",
      "field-separator:": "t",
      unique: "u",
      "human-numeric-sort": "h",
      "version-sort": "V",
      "month-sort": "M",
      "general-numeric-sort": "g",
      "ignore-case": "f",
      "ignore-leading-blanks": "b",
      "dictionary-order": "d",
      "ignore-nonprinting": "i",
      stable: "s",
      "check::": "c",
      "output:": "o",
      "zero-terminated": "z",
      merge: "m",
      "random-sort": "R",
      "sort:": "sort",
      "parallel:": "nada",
      "buffer-size:": "S",
      "temporary-directory:": "T",
    },
    "--batch-size --compress-program --debug --files0-from --random-source",
  );
  const sep = o.get("t")?.replace(/^\\t$/, "\\t");
  if (sep !== undefined && sep !== "\\0" && [...sep].length !== 1)
    c.fail(sep === "" ? "empty tab" : `multi-character tab ${cq(sep)}`, 2);
  let global = o.list
    .filter((x) => "nrhVMgfbdiR".includes(x.name))
    .map((x) => x.name)
    .join("");
  const word = o.get("sort");
  if (word)
    global +=
      {
        numeric: "n",
        "human-numeric": "h",
        version: "V",
        month: "M",
        "general-numeric": "g",
        random: "R",
      }[word] ?? "";
  const keys: Key[] = o.all("k").map((k) => {
    const m = /^(\d+)(?:\.(\d+))?([a-zA-Z]*)(?:,(\d+)(?:\.(\d+))?([a-zA-Z]*))?$/.exec(k);
    if (!m) {
      const why = /^\D/.test(k)
        ? `invalid number at field start: invalid count at start of ${cq(k)}`
        : `stray character in field spec: invalid field specification ${cq(k)}`;
      c.fail(why, 2);
    }
    if (m[1] === "0")
      c.fail(`-: field number is zero: invalid field specification ${cq(k)}`.replace("-: ", ""), 2);
    return {
      f1: Number(m[1]),
      c1: Number(m[2] ?? 1),
      f2: m[4] ? Number(m[4]) : undefined,
      c2: Number(m[5] ?? 0),
      opts: (m[3] ?? "") + (m[6] ?? ""),
    };
  });
  const delim = o.has("z") ? "\0" : "\n";
  const files = yield* c.inputs(o.rest, (path, msg) => {
    c.warn(`cannot read: ${path}: ${msg}`);
    throw new Quit(2);
  });
  const lines = files.flatMap((f) =>
    f.text === "" ? [] : f.text.replace(new RegExp(`${delim}$`), "").split(delim),
  );
  const cut = (line: string, k: Key, opts: string): string => {
    // Limites de cada campo; sem -t, o espaço que vem antes faz parte do campo.
    const starts: number[] = [];
    const ends: number[] = [];
    if (sep !== undefined) {
      let at = 0;
      for (const f of line.split(sep)) {
        starts.push(at);
        ends.push(at + f.length);
        at += f.length + 1;
      }
    } else
      for (const m of line.matchAll(/[ \t]*[^ \t]+|[ \t]+$/g)) {
        starts.push(m.index);
        ends.push(m.index + m[0].length);
      }
    const skip = (at: number) =>
      opts.includes("b") ? at + (/^[ \t]*/.exec(line.slice(at))?.[0].length ?? 0) : at;
    const from = starts[k.f1 - 1];
    if (from === undefined) return "";
    const a = Math.min(line.length, skip(from) + k.c1 - 1);
    if (k.f2 === undefined) return line.slice(a);
    const last = starts[k.f2 - 1];
    if (last === undefined) return line.slice(a);
    const b =
      k.c2 === 0
        ? (ends[k.f2 - 1] as number)
        : Math.min(ends[k.f2 - 1] as number, skip(last) + k.c2);
    return line.slice(a, Math.max(a, b));
  };
  const rank = new Map<string, number>();
  const by = (a: string, b: string, opts: string): number => {
    if (opts.includes("n")) return compareNum(a, b);
    if (opts.includes("g")) {
      const g = (s: string) => {
        const v = Number.parseFloat(s);
        return Number.isNaN(v) ? Number.NEGATIVE_INFINITY : v;
      };
      const [x, y] = [g(a), g(b)];
      return x === y ? 0 : x - y;
    }
    if (opts.includes("h")) {
      const [x, y] = [humanKey(a), humanKey(b)];
      return x[0] - y[0] || x[1] - y[1];
    }
    if (opts.includes("M")) {
      const m = (s: string) => MONTHS.indexOf(s.trimStart().slice(0, 3).toUpperCase());
      return m(a) - m(b);
    }
    if (opts.includes("V")) return compareVersion(a, b);
    if (opts.includes("R")) {
      for (const s of [a, b]) if (!rank.has(s)) rank.set(s, c.k.sys.rand());
      return (rank.get(a) ?? 0) - (rank.get(b) ?? 0);
    }
    const norm = (s: string) => {
      let t = opts.includes("b") ? s.replace(/^[ \t]+/, "") : s;
      if (opts.includes("d")) t = t.replace(/[^\p{L}\p{N} \t]/gu, "");
      return opts.includes("f") ? t.toUpperCase() : t;
    };
    return byCode(norm(a), norm(b));
  };
  const list = lines.map((line) => ({ line, k: keys.map((k) => cut(line, k, k.opts || global)) }));
  const compare = (a: (typeof list)[number], b: (typeof list)[number]): number => {
    if (keys.length === 0) {
      const d = by(a.line, b.line, global);
      return global.includes("r") ? -d : d;
    }
    for (const [i, k] of keys.entries()) {
      const opts = k.opts || global;
      const d = by(a.k[i] as string, b.k[i] as string, opts);
      if (d !== 0) return opts.includes("r") ? -d : d;
    }
    return 0;
  };
  const full = (a: (typeof list)[number], b: (typeof list)[number]): number => {
    const d = compare(a, b);
    if (d !== 0 || o.has("s") || o.has("u")) return d;
    const l = byCode(a.line, b.line);
    return global.includes("r") ? -l : l;
  };
  if (o.has("c") || o.has("C")) {
    for (let i = 1; i < list.length; i++) {
      const d = full(list[i - 1] as (typeof list)[number], list[i] as (typeof list)[number]);
      if (d > 0 || (d === 0 && o.has("u"))) {
        if (!o.has("C") && o.get("c") !== "quiet")
          c.err(`sort: ${o.rest[0] ?? "-"}:${i + 1}: disorder: ${list[i]?.line}\n`);
        return 1;
      }
    }
    return 0;
  }
  list.sort(full);
  const out = o.has("u")
    ? list.filter((x, i) => i === 0 || compare(list[i - 1] as (typeof list)[number], x) !== 0)
    : list;
  const text = out.map((x) => x.line + delim).join("");
  const dest = o.get("o");
  if (dest === undefined) c.out(text);
  else {
    try {
      c.fs.write(dest, text);
    } catch (e) {
      c.fail(`open failed: ${dest}: ${c.why(e)}`, 2);
    }
  }
  return 0;
};

const uniq: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "cdDuif:s:w:z",
    {
      count: "c",
      repeated: "d",
      "all-repeated::": "D",
      unique: "u",
      "ignore-case": "i",
      "skip-fields:": "f",
      "skip-chars:": "s",
      "check-chars:": "w",
      "zero-terminated": "z",
    },
    "--group",
  );
  if (o.rest.length > 2) c.usage(`extra operand ${cq(o.rest[2] as string)}`);
  let text: string;
  try {
    text = yield* c.input(o.rest[0] ?? "-");
  } catch (e) {
    c.fail(`${o.rest[0]}: ${c.why(e)}`);
  }
  const key = (l: string) => {
    let s = l;
    for (let i = 0; i < Number(o.get("f") ?? 0); i++) s = s.replace(/^[ \t]*[^ \t]*/, "");
    s = s.slice(Number(o.get("s") ?? 0));
    if (o.has("w")) s = s.slice(0, Number(o.get("w")));
    return o.has("i") ? s.toLowerCase() : s;
  };
  const groups: string[][] = [];
  let last: string | undefined;
  for (const l of linesOf(text)) {
    const k = key(l);
    if (groups.length > 0 && k === last) groups[groups.length - 1]?.push(l);
    else groups.push([l]);
    last = k;
  }
  let out = "";
  for (const g of groups) {
    if (o.has("D")) {
      if (g.length > 1) out += g.map((l) => `${l}\n`).join("");
      continue;
    }
    if ((o.has("d") && g.length < 2) || (o.has("u") && g.length > 1)) continue;
    out += `${o.has("c") ? `${lpad(String(g.length), 7)} ` : ""}${g[0]}\n`;
  }
  if (o.rest[1]) c.fs.write(o.rest[1], out);
  else c.out(out);
  return 0;
};

/** "1,3-5,7-" → intervalos. */
function ranges(c: Cmd, spec: string, what: string): [number, number][] {
  return spec.split(/[, ]/).map((p) => {
    const m = /^(\d*)(-?)(\d*)$/.exec(p);
    if (!m || p === "")
      c.usage(p === "" || p === "-" ? `invalid ${what} range` : `invalid ${what} value ${cq(p)}`);
    if (p === "-") c.usage(`invalid range with no endpoint: -`);
    const a = m[1] === "" ? 1 : Number(m[1]);
    const b = m[2] === "" ? a : m[3] === "" ? Number.POSITIVE_INFINITY : Number(m[3]);
    if (a === 0 || b === 0)
      c.usage(
        what === "field"
          ? "fields are numbered from 1"
          : "byte/character positions are numbered from 1",
      );
    if (b < a) c.usage("invalid decreasing range");
    return [a, b];
  });
}
const cut: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("d:f:c:b:snz", {
    "delimiter:": "d",
    "fields:": "f",
    "characters:": "c",
    "bytes:": "b",
    "only-delimited": "s",
    complement: "complement",
    "output-delimiter:": "od",
    "zero-terminated": "z",
  });
  const kinds = ["f", "c", "b"].filter((k) => o.has(k));
  if (kinds.length === 0) c.usage("you must specify a list of bytes, characters, or fields");
  if (kinds.length > 1 || o.all(kinds[0] as string).length > 1)
    c.usage("only one list may be specified");
  const kind = kinds[0] as string;
  const d = o.get("d") ?? "\t";
  if (kind !== "f" && o.has("d"))
    c.usage("an input delimiter makes sense\n\tonly when operating on fields");
  if ([...d].length > 1) c.usage("the delimiter must be a single character");
  const list = ranges(
    c,
    o.get(kind) ?? "",
    kind === "f"
      ? "field"
      : "byte/character position".replace("byte/character position", "byte or character"),
  );
  const pick = (i: number) => list.some(([a, b]) => i >= a && i <= b) !== o.has("complement");
  const od = o.get("od");
  let code = 0;
  for (const f of yield* c.inputs(o.rest)) {
    let out = "";
    for (const line of linesOf(f.text)) {
      if (kind === "f") {
        if (!line.includes(d)) {
          if (!o.has("s")) out += `${line}\n`;
          continue;
        }
        out += `${line
          .split(d)
          .filter((_, i) => pick(i + 1))
          .join(od ?? d)}\n`;
      } else if (kind === "c" || isAscii(line)) {
        const chars = [...line];
        if (od === undefined) out += `${chars.filter((_, i) => pick(i + 1)).join("")}\n`;
        else {
          const runs: string[] = [];
          for (const [i, ch] of chars.entries()) {
            if (!pick(i + 1)) continue;
            const begins = i === 0 || !pick(i) || list.some(([a]) => a === i + 1);
            if (begins || runs.length === 0) runs.push(ch);
            else runs[runs.length - 1] += ch;
          }
          out += `${runs.join(od)}\n`;
        }
      } else out += `${fromBytes(toBytes(line).filter((_, i) => pick(i + 1)))}\n`;
    }
    c.out(out);
  }
  if (c.failed) code = 1;
  return code;
};

/** Conjunto do `tr`: intervalos, classes e escapes. */
function trSet(c: Cmd, s: string, other?: number): string[] {
  const out: string[] = [];
  const chars = [
    ...(isAscii(s) ? s : Array.from(toBytes(s), (b) => String.fromCharCode(b)).join("")),
  ];
  const read = (i: number): [string, number] => {
    if (chars[i] !== "\\") return [chars[i] as string, i + 1];
    const oct = /^[0-7]{1,3}/.exec(chars.slice(i + 1).join(""));
    if (oct) return [String.fromCharCode(Number.parseInt(oct[0], 8) & 255), i + 1 + oct[0].length];
    const n = chars[i + 1];
    if (n === undefined) return ["\\", i + 1];
    return [
      (
        { n: "\n", t: "\t", r: "\r", a: "\x07", b: "\b", f: "\f", v: "\v", "\\": "\\" } as Record<
          string,
          string
        >
      )[n] ?? n,
      i + 2,
    ];
  };
  for (let i = 0; i < chars.length; ) {
    const rest = chars.slice(i).join("");
    const cls = /^\[:(\w+):\]/.exec(rest);
    if (cls) {
      const k = CLASSES[cls[1] as string];
      if (!k) c.fail(`invalid character class ${cq(cls[1] as string)}`);
      const re = new RegExp(`[${k}]`, "u");
      for (let n = 0; n < 128; n++)
        if (re.test(String.fromCharCode(n))) out.push(String.fromCharCode(n));
      i += cls[0].length;
      continue;
    }
    const rep = /^\[(\\.|.)\*(\d*)\]/.exec(rest);
    if (rep && other !== undefined) {
      const n = rep[2]
        ? Number.parseInt(rep[2], rep[2].startsWith("0") ? 8 : 10)
        : Math.max(0, other - out.length);
      out.push(...Array<string>(n).fill(read(i + 1)[0]));
      i += [...rep[0]].length;
      continue;
    }
    const [a, next] = read(i);
    if (chars[next] === "-" && next + 1 < chars.length) {
      const [b, end] = read(next + 1);
      if (b < a) c.fail(`range-endpoints of '${a}-${b}' are in reverse collating sequence order`);
      for (let n = a.charCodeAt(0); n <= b.charCodeAt(0); n++) out.push(String.fromCharCode(n));
      i = end;
    } else {
      out.push(a);
      i = next;
    }
  }
  return out;
}
const tr: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "cCdst",
    { complement: "c", delete: "d", "squeeze-repeats": "s", "truncate-set1": "t" },
    "",
    { stop: true },
  );
  const [s1, s2] = o.rest;
  const del = o.has("d");
  const squeeze = o.has("s");
  if (s1 === undefined) c.usage("missing operand");
  if (s2 === undefined && !del && !squeeze) {
    c.warn(`missing operand after ${cq(s1)}`);
    c.err("Two strings must be given when translating.\nTry 'tr --help' for more information.\n");
    return 1;
  }
  if (del && !squeeze && s2 !== undefined) {
    c.warn(`extra operand ${cq(s2)}`);
    c.err(
      "Only one string may be given when deleting without squeezing repeats.\nTry 'tr --help' for more information.\n",
    );
    return 1;
  }
  if (o.rest.length > 2) c.usage(`extra operand ${cq(o.rest[2] as string)}`);
  let a = trSet(c, s1);
  if (o.has("c") || o.has("C")) {
    const has = new Set(a);
    a = Array.from({ length: 256 }, (_, i) => String.fromCharCode(i)).filter((x) => !has.has(x));
  }
  let b = s2 === undefined ? [] : trSet(c, s2, a.length);
  if (!del && s2 !== undefined && b.length === 0)
    c.fail("when not truncating set1, string2 must be non-empty");
  if (o.has("t")) a = a.slice(0, b.length);
  else if (b.length > 0 && b.length < a.length && !del)
    b = [...b, ...Array<string>(a.length - b.length).fill(b[b.length - 1] as string)];
  const plain = [...a, ...b].every((x) => x < "\x80");
  const map = new Map<string, string>();
  if (!del && s2 !== undefined) for (const [i, x] of a.entries()) map.set(x, b[i] ?? x);
  const setA = new Set(a);
  const sq = squeeze ? new Set(s2 === undefined ? a : b) : undefined;
  let last = "";
  // Escreve à medida que lê: a entrada pode não ter fim, como `/dev/urandom`.
  for (let text = yield* c.k.read(c.p, 0); text !== null; text = yield* c.k.read(c.p, 0)) {
    // O `tr` trabalha com bytes: letra acentuada são dois.
    const ascii = plain && isAscii(text);
    const src = ascii ? text : Array.from(toBytes(text), (x) => String.fromCharCode(x)).join("");
    let out = "";
    for (const ch of src) {
      if (del && setA.has(ch)) continue;
      const x = map.get(ch) ?? ch;
      if (sq?.has(x) && x === last) continue;
      out += x;
      last = x;
    }
    c.out(ascii ? out : fromBytes(Array.from(out, (x) => x.charCodeAt(0))));
    yield* c.k.drain(c.p);
  }
  return 0;
};

const paste: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("d:sz", { "delimiters:": "d", serial: "s", "zero-terminated": "z" });
  const ds = [...(o.get("d") ?? "\t").replace(/\\t/g, "\t").replace(/\\n/g, "\n")];
  const files = o.rest.length > 0 ? o.rest : ["-"];
  const stdin = files.includes("-") ? linesOf(yield* c.stdin()) : [];
  const dashes = files.filter((f) => f === "-").length;
  let nth = 0;
  const cols: string[][] = [];
  for (const path of files) {
    if (path === "-") {
      const n = nth++;
      cols.push(stdin.filter((_, i) => i % dashes === n));
    } else {
      try {
        cols.push(linesOf(c.fs.read(path)));
      } catch (e) {
        c.fail(`${path}: ${c.why(e)}`);
      }
    }
  }
  const link = (parts: string[]) =>
    parts.map((p, i) => (i === 0 ? p : (ds[(i - 1) % ds.length] ?? "") + p)).join("");
  if (o.has("s")) for (const col of cols) c.say(link(col));
  else {
    const n = Math.max(0, ...cols.map((x) => x.length));
    let out = "";
    for (let i = 0; i < n; i++) out += `${link(cols.map((x) => x[i] ?? ""))}\n`;
    c.out(out);
  }
  return 0;
};

const comm: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("123", {
    "output-delimiter:": "od",
    total: "total",
    "check-order": "nada",
    "nocheck-order": "nocheck",
  });
  if (o.rest.length < 2)
    c.usage(
      o.rest.length === 0 ? "missing operand" : `missing operand after ${cq(o.rest[0] as string)}`,
    );
  const read = function* (p: string): Co<string[]> {
    try {
      return linesOf(yield* c.input(p));
    } catch (e) {
      c.fail(`${p}: ${c.why(e)}`);
    }
  };
  const a = yield* read(o.rest[0] as string);
  const b = yield* read(o.rest[1] as string);
  const sep = o.get("od") ?? "\t";
  let code = 0;
  for (const [n, l] of [a, b].entries())
    if (!o.has("nocheck") && l.some((x, i) => i > 0 && byCode(l[i - 1] as string, x) > 0)) {
      c.warn(`file ${n + 1} is not in sorted order`);
      code = 1;
    }
  let out = "";
  const put = (col: 1 | 2 | 3, s: string) => {
    if (o.has(String(col))) return;
    const before = [1, 2].filter((x) => x < col && !o.has(String(x))).length;
    out += `${sep.repeat(before)}${s}\n`;
  };
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    const d = i >= a.length ? 1 : j >= b.length ? -1 : byCode(a[i] as string, b[j] as string);
    if (d === 0) {
      put(3, a[i] as string);
      i++;
      j++;
    } else if (d < 0) put(1, a[i++] as string);
    else put(2, b[j++] as string);
  }
  c.out(out);
  if (code) c.warn("input is not in sorted order");
  return code;
};

const joinCmd: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("t:1:2:j:a:v:io:e:", {
    "ignore-case": "i",
    header: "header",
    "nocheck-order": "nada",
    "check-order": "nada",
  });
  if (o.rest.length < 2)
    c.usage(
      o.rest.length === 0 ? "missing operand" : `missing operand after ${cq(o.rest[0] as string)}`,
    );
  const t = o.get("t");
  const read = function* (p: string): Co<string[][]> {
    return linesOf(yield* c.input(p)).map((l) =>
      t === undefined ? l.trim().split(/[ \t]+/) : l.split(t),
    );
  };
  const a = yield* read(o.rest[0] as string);
  const b = yield* read(o.rest[1] as string);
  const k1 = Number(o.get("1") ?? o.get("j") ?? 1) - 1;
  const k2 = Number(o.get("2") ?? o.get("j") ?? 1) - 1;
  const norm = (s: string | undefined) => (o.has("i") ? (s ?? "").toLowerCase() : (s ?? ""));
  const sep = t ?? " ";
  const fill = o.get("e") ?? "";
  const show = (x: string[] | undefined, y: string[] | undefined) => {
    const spec = o.get("o");
    if (spec && spec !== "auto") {
      c.say(
        spec
          .split(/[, ]/)
          .map((s) => {
            if (s === "0") return x?.[k1] ?? y?.[k2] ?? fill;
            const [f, n] = s.split(".");
            return (f === "1" ? x : y)?.[Number(n) - 1] || fill;
          })
          .join(sep),
      );
      return;
    }
    c.say(
      [
        x?.[k1] ?? y?.[k2] ?? "",
        ...(x ?? []).filter((_, i) => i !== k1),
        ...(y ?? []).filter((_, i) => i !== k2),
      ].join(sep),
    );
  };
  const extra = [...o.all("a"), ...o.all("v")];
  const pairs = !o.has("v");
  if (o.has("header") && a[0] && b[0]) show(a.shift(), b.shift());
  let i = 0;
  let j = 0;
  while (i < a.length || j < b.length) {
    const [x, y] = [norm(a[i]?.[k1]), norm(b[j]?.[k2])];
    const d = i >= a.length ? 1 : j >= b.length ? -1 : byCode(x, y);
    if (d < 0) {
      if (extra.includes("1")) show(a[i], undefined);
      i++;
    } else if (d > 0) {
      if (extra.includes("2")) show(undefined, b[j]);
      j++;
    } else {
      let ie = i;
      while (ie < a.length && norm(a[ie]?.[k1]) === x) ie++;
      let je = j;
      while (je < b.length && norm(b[je]?.[k2]) === x) je++;
      if (pairs) for (let p = i; p < ie; p++) for (let r = j; r < je; r++) show(a[p], b[r]);
      i = ie;
      j = je;
    }
  }
  return 0;
};

const nl: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "b:n:w:s:v:i:",
    {
      "body-numbering:": "b",
      "number-format:": "n",
      "number-width:": "w",
      "number-separator:": "s",
      "starting-line-number:": "v",
      "line-increment:": "i",
    },
    "-dfhlp --header-numbering --footer-numbering",
  );
  const style = o.get("b") ?? "t";
  const width = Number(o.get("w") ?? 6);
  const sep = o.get("s") ?? "\t";
  let n = Number(o.get("v") ?? 1);
  for (const f of yield* c.inputs(o.rest))
    for (const l of linesOf(f.text)) {
      if (style === "a" || (style === "t" && l !== "")) {
        const s = String(n);
        c.say(
          `${o.get("n") === "ln" ? pad(s, width) : o.get("n") === "rz" ? s.padStart(width, "0") : lpad(s, width)}${sep}${l}`,
        );
        n += Number(o.get("i") ?? 1);
      } else
        c.say(l === "" ? " ".repeat(width + sep.length) : `${" ".repeat(width + sep.length)}${l}`);
    }
  return c.failed ? 1 : 0;
};
const fold: CommandFn = function* (c: Cmd): Co {
  const m = /^-(\d+)$/.exec(c.args[0] ?? "");
  if (m) c.args.splice(0, 1, "-w", m[1] as string);
  const o = c.opts("w:sbc", { "width:": "w", spaces: "s", bytes: "b" });
  const w = Number(o.get("w") ?? 80);
  if (!(w > 0)) c.fail(`invalid number of columns: ${cq(o.get("w") ?? "")}`);
  /** Corta o que passa da largura. Devolve o que já saiu e o pedaço de linha que sobrou. */
  const cut = (text: string): [string, string] => {
    let out = "";
    const lines = text.split("\n");
    for (const [i, line] of lines.entries()) {
      const l = isAscii(line) ? line : [...line];
      let from = 0;
      while (l.length - from > w) {
        const part = l.slice(from, from + w);
        const sp = o.has("s") ? part.lastIndexOf(" ") : -1;
        const at = sp >= 0 ? sp + 1 : w;
        out += `${typeof part === "string" ? part.slice(0, at) : part.slice(0, at).join("")}\n`;
        from += at;
      }
      const rest = l.slice(from);
      const tail = typeof rest === "string" ? rest : rest.join("");
      if (i === lines.length - 1) return [out, tail];
      out += `${tail}\n`;
    }
    return [out, ""];
  };
  if (o.rest.length === 0) {
    // Escreve à medida que lê: a entrada pode não ter fim, como `/dev/urandom`.
    let half = "";
    for (let s = yield* c.k.read(c.p, 0); s !== null; s = yield* c.k.read(c.p, 0)) {
      // Um caractere de vários bytes pode vir partido: com acento, espera o resto.
      if (!isAscii(s)) s += yield* c.k.readAll(c.p, 0);
      const [out, rest] = cut(half + s);
      half = rest;
      c.out(out);
      yield* c.k.drain(c.p);
    }
    c.out(half);
    return c.failed ? 1 : 0;
  }
  for (const f of yield* c.inputs(o.rest)) c.out(cut(f.text).join(""));
  return c.failed ? 1 : 0;
};
const fmt: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("w:sut", { "width:": "w" });
  const w = Number(o.get("w") ?? 75);
  for (const f of yield* c.inputs(o.rest))
    for (const [i, para] of f.text
      .replace(/\n+$/, "")
      .split(/\n\s*\n/)
      .entries()) {
      if (i > 0) c.say("");
      let line = "";
      for (const word of para.split(/\s+/).filter(Boolean)) {
        if (line !== "" && line.length + 1 + word.length > w) {
          c.say(line);
          line = word;
        } else line = line === "" ? word : `${line} ${word}`;
      }
      if (line) c.say(line);
    }
  return 0;
};

const tee: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("aip", { append: "a", "ignore-interrupts": "i", "output-error::": "p" });
  const outs = [];
  let code = 0;
  for (const path of o.rest) {
    try {
      outs.push(c.fs.open(path, { append: o.has("a"), truncate: !o.has("a") }));
    } catch (e) {
      c.warn(`${path}: ${c.why(e)}`);
      code = 1;
    }
  }
  for (let s = yield* c.k.read(c.p, 0); s !== null; s = yield* c.k.read(c.p, 0)) {
    for (const n of outs) c.fs.store(n, n.dyn ? s : n.data + s);
    c.out(s);
    yield* c.k.drain(c.p);
  }
  return code;
};

const column: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "ts:o:c:nN:R:xe",
    {
      table: "t",
      "separator:": "s",
      "output-separator:": "o",
      "output-width:": "c",
      "table-columns:": "N",
      "table-right:": "R",
      "table-empty-lines": "L",
    },
    "-dEHJlmOrTWi --json --tree --table-hide --table-order",
  );
  const text = (yield* c.inputs(o.rest)).map((f) => endNl(f.text)).join("");
  const lines = linesOf(text).filter((l) => l.trim() !== "");
  if (!o.has("t")) {
    const w = Math.max(0, ...lines.map((l) => l.length));
    const width = Number(o.get("c") ?? c.cols);
    const col = Math.ceil((w + 1) / 8) * 8;
    const n = Math.max(1, Math.floor(width / col));
    const rows = Math.ceil(lines.length / n);
    for (let r = 0; r < rows; r++) {
      const row = Array.from(
        { length: n },
        (_, k) => lines[o.has("x") ? r * n + k : k * rows + r],
      ).filter((x) => x !== undefined);
      c.say(row.map((x, i) => (i < row.length - 1 ? pad(x, col) : x)).join(""));
    }
    return 0;
  }
  const s = o.get("s");
  const split = (l: string) =>
    s === undefined
      ? l.trim().split(/[ \t]+/)
      : l.split(new RegExp(`[${s.replace(/[\\\]^-]/g, "\\$&")}]`));
  const rows = lines.map(split);
  const names = o.get("N")?.split(",");
  if (names) rows.unshift(names);
  const widths: number[] = [];
  for (const r of rows)
    for (const [i, x] of r.entries()) widths[i] = Math.max(widths[i] ?? 0, [...x].length);
  const right = new Set(
    (o.get("R") ?? "")
      .split(",")
      .flatMap((x) =>
        x === "" ? [] : [/^\d+$/.test(x) ? Number(x) - 1 : (names?.indexOf(x) ?? -1)],
      ),
  );
  const gap = o.get("o") ?? "  ";
  for (const r of rows)
    c.say(
      r
        .map((x, i) => {
          const fill = " ".repeat((widths[i] ?? 0) - [...x].length);
          return right.has(i)
            ? fill + x
            : i === r.length - 1 && r.length === widths.length
              ? x
              : x + fill;
        })
        .join(gap),
    );
  return 0;
};

const seq: CommandFn = function* (c: Cmd): Co {
  const args = [...c.args];
  let sep = "\n";
  let format: string | undefined;
  let equal = false;
  while (/^-[^\d.]/.test(args[0] ?? "")) {
    const a = args.shift() as string;
    if (a === "-w" || a === "--equal-width") equal = true;
    else if (a === "-s" || a === "--separator") sep = args.shift() ?? "";
    else if (a.startsWith("-s")) sep = a.slice(2);
    else if (a.startsWith("--separator=")) sep = a.slice(12);
    else if (a === "-f" || a === "--format") format = args.shift();
    else if (a.startsWith("--format=")) format = a.slice(9);
    else if (a === "--help") {
      c.help();
      return 0;
    } else
      c.usage(a.startsWith("--") ? `unrecognized option '${a}'` : `invalid option -- '${a[1]}'`);
  }
  if (args.length === 0) c.usage("missing operand");
  if (args.length > 3) c.usage(`extra operand ${cq(args[3] as string)}`);
  for (const a of args)
    if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(a))
      c.usage(`invalid floating point argument: ${cq(a)}`);
  const [first, step, last] =
    args.length === 1 ? ["1", "1", args[0]] : args.length === 2 ? [args[0], "1", args[1]] : args;
  const dec = (s: string | undefined) => (s?.split(".")[1] ?? "").length;
  const prec = Math.max(dec(first), dec(step));
  const [a, s, b] = [Number(first), Number(step), Number(last)];
  if (s === 0) c.usage(`invalid Zero increment value: ${cq(step ?? "")}`);
  const w = equal ? Math.max(a.toFixed(prec).length, b.toFixed(prec).length) : 0;
  const n = Math.floor((b - a) / s + 1e-10);
  let out = "";
  for (let i = 0; i <= n; i++) {
    const v = a + i * s;
    const fm =
      format === undefined
        ? undefined
        : /^(.*?)%([-+ 0#]*)(\d*)(?:\.(\d+))?([feg])(.*)$/s.exec(format);
    if (format !== undefined && !fm) c.fail(`format ${cq(format)} has no % directive`);
    const t = fm
      ? (fm[1] ?? "") +
        convert(
          fm[2] ?? "",
          fm[5] as string,
          v,
          fm[3] ? Number(fm[3]) : undefined,
          fm[4] ? Number(fm[4]) : undefined,
        ) +
        (fm[6] ?? "")
      : v < 0
        ? `-${(-v).toFixed(prec).padStart(w - 1, "0")}`
        : v.toFixed(prec).padStart(w, "0");
    out += (i > 0 ? sep : "") + t;
    if (out.length > 65536) {
      c.out(out);
      out = "";
      yield* c.k.drain(c.p);
      yield { t: "run" };
    }
  }
  if (n >= 0) c.out(`${out}\n`);
  return 0;
};

const shuf: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "n:ei:ro:z",
    { "head-count:": "n", echo: "e", "input-range:": "i", repeat: "r", "output:": "o" },
    "--random-source",
  );
  const r = /^(\d+)-(\d+)$/.exec(o.get("i") ?? "");
  if (o.has("i") && !r) c.fail(`invalid input range: ${cq(o.get("i") ?? "")}`);
  const list = r
    ? Array.from({ length: Math.min(100000, Number(r[2]) - Number(r[1]) + 1) }, (_, i) =>
        String(Number(r[1]) + i),
      )
    : o.has("e")
      ? [...o.rest]
      : linesOf(yield* c.input(o.rest[0] ?? "-"));
  const n = Number(o.get("n") ?? (o.has("r") ? 1000 : list.length));
  const out: string[] = [];
  if (o.has("r"))
    for (let i = 0; i < n && list.length > 0; i++)
      out.push(list[Math.floor(c.k.sys.rand() * list.length)] as string);
  else {
    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(c.k.sys.rand() * (i + 1));
      [list[i], list[j]] = [list[j] as string, list[i] as string];
    }
    out.push(...list.slice(0, n));
  }
  const text = out.map((l) => `${l}\n`).join("");
  if (o.has("o")) c.fs.write(o.get("o") as string, text);
  else c.out(text);
  return 0;
};

// ---------- Bytes ----------
const hex2 = (n: number) => n.toString(16).padStart(2, "0");
const hexdump: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "Cn:s:vbcdox",
    { canonical: "C", "length:": "n", "skip:": "s" },
    "-ef --format --format-file --color",
  );
  let b = toBytes((yield* c.inputs(o.rest)).map((f) => f.text).join(""));
  const from = Number(o.get("s") ?? 0);
  b = b.slice(from, o.has("n") ? from + Number(o.get("n")) : undefined);
  const canon = o.has("C") || c.name === "hd";
  let last = "";
  let star = false;
  for (let i = 0; i < b.length; i += 16) {
    const row = b.slice(i, i + 16);
    const key = row.join();
    if (key === last && !o.has("v") && row.length === 16) {
      if (!star) c.say("*");
      star = true;
      continue;
    }
    last = key;
    star = false;
    if (canon) {
      const h = Array.from({ length: 16 }, (_, k) =>
        k < row.length ? hex2(row[k] as number) : "  ",
      );
      c.say(
        `${(from + i).toString(16).padStart(8, "0")}  ${h.slice(0, 8).join(" ")}  ${h.slice(8).join(" ")}  |${Array.from(row, (x) => (x >= 32 && x < 127 ? String.fromCharCode(x) : ".")).join("")}|`,
      );
    } else {
      const w: string[] = [];
      for (let k = 0; k < row.length; k += 2)
        w.push(hex2(row[k + 1] ?? 0) + hex2(row[k] as number));
      c.say(`${(from + i).toString(16).padStart(7, "0")} ${w.join(" ").padEnd(39)}`);
    }
  }
  if (b.length > 0) c.say((from + b.length).toString(16).padStart(canon ? 8 : 7, "0"));
  return 0;
};
const xxd: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("pl:s:c:g:urbi", {}, "-aeoE");
  if (o.has("r")) {
    const t = yield* c.input(o.rest[0] ?? "-");
    const h = o.has("p")
      ? t.replace(/\s/g, "")
      : linesOf(t)
          .map(
            (l) =>
              l
                .replace(/^[0-9a-f]+: /i, "")
                .split("  ")[0]
                ?.replace(/\s/g, "") ?? "",
          )
          .join("");
    c.out(fromBytes((h.match(/../g) ?? []).map((x) => Number.parseInt(x, 16))));
    return 0;
  }
  let b = toBytes(yield* c.input(o.rest[0] ?? "-"));
  const from = Number(o.get("s") ?? 0);
  b = b.slice(from, o.has("l") ? from + Number(o.get("l")) : undefined);
  const up = (s: string) => (o.has("u") ? s.toUpperCase() : s);
  if (o.has("p")) {
    const h = up(Array.from(b, hex2).join(""));
    for (let i = 0; i < h.length; i += 60) c.say(h.slice(i, i + 60));
    return 0;
  }
  const per = Number(o.get("c") ?? (o.has("b") ? 6 : 16));
  const g = Number(o.get("g") ?? (o.has("b") ? 1 : 2));
  for (let i = 0; i < b.length; i += per) {
    const row = b.slice(i, i + per);
    let h = "";
    for (let k = 0; k < per; k++) {
      h +=
        k < row.length
          ? o.has("b")
            ? (row[k] as number).toString(2).padStart(8, "0")
            : up(hex2(row[k] as number))
          : o.has("b")
            ? "        "
            : "  ";
      if (g > 0 && (k + 1) % g === 0) h += " ";
    }
    if (g > 0 && per % g !== 0) h += " ";
    c.say(
      `${(from + i).toString(16).padStart(8, "0")}: ${h} ${Array.from(row, (x) => (x >= 32 && x < 127 ? String.fromCharCode(x) : ".")).join("")}`,
    );
  }
  return 0;
};
const od: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "A:t:N:j:w::cxbdoav",
    {
      "address-radix:": "A",
      "format:": "t",
      "read-bytes:": "N",
      "skip-bytes:": "j",
      "width::": "w",
      "output-duplicates": "v",
    },
    "-S --strings --endian",
  );
  let b = toBytes((yield* c.inputs(o.rest)).map((f) => f.text).join(""));
  const from = Number(o.get("j") ?? 0);
  b = b.slice(from, o.has("N") ? from + Number(o.get("N")) : undefined);
  const t = o.has("c")
    ? "c"
    : o.has("x")
      ? "x2"
      : o.has("b")
        ? "o1"
        : o.has("d")
          ? "u2"
          : (o.get("t") ?? "o2").replace(/z$/, "");
  const radix = o.get("A") ?? "o";
  const addr = (n: number) =>
    radix === "n"
      ? ""
      : radix === "x"
        ? n.toString(16).padStart(6, "0")
        : radix === "d"
          ? String(n).padStart(7, "0")
          : n.toString(8).padStart(7, "0");
  const per = Number(o.get("w") ?? 16);
  const m = /^([acdoux])(\d?)/.exec(t);
  if (!m) c.fail(`invalid type string ${cq(t)}`);
  const kind = m[1] as string;
  const size = kind === "c" || kind === "a" ? 1 : Number(m[2] || (kind === "d" ? 4 : 4));
  const wide =
    kind === "c" || kind === "a"
      ? 3
      : {
          x: 2 * size,
          o: Math.ceil((8 * size) / 3),
          u: [0, 3, 5, 8, 10][size] ?? 20,
          d: [0, 4, 6, 9, 11][size] ?? 20,
        }[kind as "x"];
  const names: Record<number, string> = {
    0: "\\0",
    7: "\\a",
    8: "\\b",
    9: "\\t",
    10: "\\n",
    11: "\\v",
    12: "\\f",
    13: "\\r",
  };
  const an = [
    "nul",
    "soh",
    "stx",
    "etx",
    "eot",
    "enq",
    "ack",
    "bel",
    "bs",
    "ht",
    "nl",
    "vt",
    "ff",
    "cr",
    "so",
    "si",
    "dle",
    "dc1",
    "dc2",
    "dc3",
    "dc4",
    "nak",
    "syn",
    "etb",
    "can",
    "em",
    "sub",
    "esc",
    "fs",
    "gs",
    "rs",
    "us",
    "sp",
  ];
  let last = "";
  let star = false;
  for (let i = 0; i < b.length; i += per) {
    const row = b.slice(i, i + per);
    const key = row.join();
    if (key === last && !o.has("v") && row.length === per) {
      if (!star) c.say("*");
      star = true;
      continue;
    }
    last = key;
    star = false;
    let s = addr(from + i);
    for (let k = 0; k < row.length; k += size) {
      let v = 0n;
      for (let z = size - 1; z >= 0; z--) v = (v << 8n) | BigInt(row[k + z] ?? 0);
      const one =
        kind === "c"
          ? (names[Number(v)] ??
            (v >= 32n && v < 127n
              ? String.fromCharCode(Number(v))
              : Number(v).toString(8).padStart(3, "0")))
          : kind === "a"
            ? (an[Number(v)] ?? String.fromCharCode(Number(v)))
            : kind === "x"
              ? v.toString(16).padStart(wide, "0")
              : kind === "o"
                ? v.toString(8).padStart(wide, "0")
                : String(kind === "d" ? BigInt.asIntN(size * 8, v) : v);
      s += ` ${lpad(one, wide)}`;
    }
    c.say(s);
  }
  if (radix !== "n") c.say(addr(from + b.length));
  return 0;
};
const strings: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("an:t:", { all: "a", "bytes:": "n" });
  const min = Number(o.get("n") ?? 4);
  for (const f of yield* c.inputs(o.rest))
    for (const m of f.text.matchAll(/[\t\x20-\x7e]+/g)) if (m[0].length >= min) c.say(m[0]);
  return c.failed ? 1 : 0;
};

const baseCmd: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("dw:i", { decode: "d", "wrap:": "w", "ignore-garbage": "i" });
  if (o.rest.length > 1) c.usage(`extra operand ${cq(o.rest[1] as string)}`);
  let text: string;
  try {
    text = yield* c.input(o.rest[0] ?? "-");
  } catch (e) {
    c.fail(`${o.rest[0]}: ${c.why(e)}`);
  }
  const b32 = c.name === "base32";
  const A32 = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
  if (o.has("d")) {
    const clean = text.replace(o.has("i") ? /[^A-Za-z0-9+/=]/g : /\n/g, "");
    if (b32) {
      const bits = [...clean.replace(/=+$/, "")]
        .map((x) => A32.indexOf(x).toString(2).padStart(5, "0"))
        .join("");
      c.out(fromBytes((bits.match(/.{8}/g) ?? []).map((x) => Number.parseInt(x, 2))));
      return 0;
    }
    const good = /^[A-Za-z0-9+/]*/.exec(clean)?.[0] ?? "";
    const b = unbase64(clean);
    if (!b || (clean.length % 4 !== 0 && !b)) {
      c.out(
        fromBytes(unbase64(good.slice(0, good.length - (good.length % 4))) ?? new Uint8Array()),
      );
      c.fail("invalid input");
    }
    c.out(fromBytes(b));
    if (clean.length % 4 !== 0) c.fail("invalid input");
    return 0;
  }
  let s: string;
  if (b32) {
    const bits = Array.from(toBytes(text), (x) => x.toString(2).padStart(8, "0")).join("");
    s = (bits.match(/.{1,5}/g) ?? [])
      .map((x) => A32[Number.parseInt(x.padEnd(5, "0"), 2)])
      .join("");
    s = s.padEnd(Math.ceil(s.length / 8) * 8, "=");
  } else s = base64(toBytes(text));
  const w = Number(o.get("w") ?? 76);
  if (w === 0) c.out(s);
  else for (let i = 0; i < s.length; i += w) c.say(s.slice(i, i + w));
  return 0;
};

const sums: CommandFn = function* (c: Cmd): Co {
  const algo = c.name.replace(/sum$/, "") as HashName;
  const o = c.opts("cbtwz", {
    check: "c",
    binary: "b",
    text: "t",
    warn: "w",
    quiet: "quiet",
    status: "status",
    "ignore-missing": "missing",
    tag: "tag",
    strict: "strict",
  });
  const hash = (s: string) => digest(algo, s);
  if (!o.has("c")) {
    let code = 0;
    for (const path of o.rest.length > 0 ? o.rest : ["-"]) {
      try {
        const h = hash(yield* c.input(path));
        c.say(
          o.has("tag")
            ? `${algo.toUpperCase()} (${path}) = ${h}`
            : `${h} ${o.has("b") ? "*" : " "}${path}`,
        );
      } catch (e) {
        c.warn(`${path}: ${c.why(e)}`);
        code = 1;
      }
    }
    return code;
  }
  let bad = 0;
  let unread = 0;
  let good = 0;
  let malformed = 0;
  for (const path of o.rest.length > 0 ? o.rest : ["-"]) {
    let text: string;
    try {
      text = yield* c.input(path);
    } catch (e) {
      c.fail(`${path}: ${c.why(e)}`);
    }
    for (const l of linesOf(text)) {
      const bsd = /^(\w+) \((.+)\) = ([0-9a-fA-F]+)$/.exec(l);
      const m =
        bsd?.[1] === algo.toUpperCase() ? [l, bsd[3], bsd[2]] : /^([0-9a-fA-F]+) [ *](.+)$/.exec(l);
      if (!m || (m[1] as string).length !== { md5: 32, sha1: 40, sha256: 64, sha512: 128 }[algo]) {
        malformed++;
        continue;
      }
      const name = m[2] as string;
      try {
        if (hash(c.fs.read(name)) === (m[1] as string).toLowerCase()) {
          good++;
          if (!o.has("quiet") && !o.has("status")) c.say(`${name}: OK`);
        } else {
          bad++;
          if (!o.has("status")) c.say(`${name}: FAILED`);
        }
      } catch (e) {
        const why = c.why(e);
        if (o.has("missing")) continue;
        unread++;
        c.warn(`${name}: ${why}`);
        if (!o.has("status")) c.say(`${name}: FAILED open or read`);
      }
    }
    if (good + bad + unread === 0)
      c.fail(
        `${path === "-" ? "'standard input'" : path}: no properly formatted checksum lines found`,
      );
  }
  const s = (n: number, a: string, b: string) => `WARNING: ${n} ${n === 1 ? a : b}`;
  if (!o.has("status")) {
    if (malformed)
      c.warn(s(malformed, "line is improperly formatted", "lines are improperly formatted"));
    if (unread)
      c.warn(s(unread, "listed file could not be read", "listed files could not be read"));
    if (bad) c.warn(s(bad, "computed checksum did NOT match", "computed checksums did NOT match"));
  }
  return bad + unread > 0 ? 1 : 0;
};
const cksum: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("a:", { "algorithm:": "a", untagged: "u" });
  const table = Array.from({ length: 256 }, (_, n) => {
    let r = n << 24;
    for (let i = 0; i < 8; i++) r = r & 0x80000000 ? (r << 1) ^ 0x04c11db7 : r << 1;
    return r;
  });
  for (const f of yield* c.inputs(o.rest)) {
    const a = o.get("a");
    if (a && /^(md5|sha1|sha256|sha512)$/.test(a)) {
      c.say(`${a.toUpperCase()} (${f.path}) = ${digest(a as HashName, f.text)}`);
      continue;
    }
    const b = toBytes(f.text);
    let crc = 0;
    for (const x of b) crc = (crc << 8) ^ (table[((crc >>> 24) ^ x) & 255] as number);
    for (let n = b.length; n > 0; n = Math.floor(n / 256))
      crc = (crc << 8) ^ (table[((crc >>> 24) ^ (n & 255)) & 255] as number);
    c.say(`${~crc >>> 0} ${b.length}${f.path === "-" && o.rest.length === 0 ? "" : ` ${f.path}`}`);
  }
  return c.failed ? 1 : 0;
};

const expand: CommandFn = function* (c: Cmd): Co {
  const o = c.opts("t:ia", { "tabs:": "t", initial: "i", all: "a" });
  const w = Number(o.get("t") ?? 8);
  for (const f of yield* c.inputs(o.rest)) {
    let out = "";
    for (const l of f.text.match(/[^\n]*\n|[^\n]+$/g) ?? []) {
      if (c.name === "expand") {
        let col = 0;
        for (const ch of l) {
          if (ch === "\t") {
            const n = w - (col % w);
            out += " ".repeat(n);
            col += n;
          } else {
            out += ch;
            col++;
          }
        }
      } else
        out += l.replace(
          o.has("a") ? / {2,}/g : /^ +/,
          (s) => "\t".repeat(Math.floor(s.length / w)) + " ".repeat(s.length % w),
        );
    }
    c.out(out);
  }
  return 0;
};

const numfmt: CommandFn = function* (c: Cmd): Co {
  const o = c.opts(
    "d:z",
    {
      "to:": "to",
      "from:": "from",
      "suffix:": "suffix",
      "padding:": "padding",
      "field:": "field",
      "delimiter:": "d",
      "header::": "header",
      "format:": "format",
      "round:": "round",
      grouping: "grouping",
    },
    "--from-unit --to-unit --invalid --debug",
  );
  const field = Number(o.get("field") ?? 1);
  const one = (s: string): string => {
    const m = /^(-?\d+(?:\.\d+)?)([KMGTPEkmgtpe]?)(i?)$/.exec(s.trim());
    if (!m || (m[2] && !o.has("from")))
      c.fail(
        m
          ? `rejecting suffix in input: ${q(s)} (consider using --from)`
          : `invalid number: ${cq(s)}`,
        2,
      );
    const base = o.get("from") === "si" ? 1000 : 1024;
    const v =
      Number(m[1]) * base ** Math.max(0, " KMGTPE".indexOf((m[2] ?? "").toUpperCase() || " "));
    const to = o.get("to");
    let r =
      to === undefined || to === "none"
        ? String(v)
        : human(v, to === "si" ? 1000 : 1024).replace(/^(\d\.\d)([a-zA-Z])$/, "$1$2");
    if (to === "iec-i" && /[A-Z]$/i.test(r)) r += "i";
    r = r.replace(/k$/, "k") + (o.get("suffix") ?? "");
    const p = Number(o.get("padding") ?? 0);
    return p < 0 ? pad(r, -p) : lpad(r, p);
  };
  const list = o.rest.length > 0 ? o.rest : linesOf(yield* c.stdin());
  const d = o.get("d");
  const skip = o.has("header") ? Number(o.get("header") ?? 1) : 0;
  for (const [i, l] of list.entries()) {
    if (i < skip && o.rest.length === 0) {
      c.say(l);
      continue;
    }
    if (d !== undefined)
      c.say(
        l
          .split(d)
          .map((x, k) => (k + 1 === field ? one(x) : x))
          .join(d),
      );
    else {
      let k = 0;
      c.say(
        l.replace(/(\s*)(\S+)/g, (all, sp: string, x: string) =>
          ++k === field
            ? `${sp.slice(0, field === 1 ? undefined : 1)}${field === 1 ? one(x) : lpad(one(x), sp.length - 1 + x.length)}`
            : all,
        ),
      );
    }
  }
  return 0;
};

const cmp: CommandFn = function* (c: Cmd): Co {
  c.usageCode = 2;
  const o = c.opts("slbn:i:", {
    silent: "s",
    quiet: "s",
    verbose: "l",
    "print-bytes": "b",
    "bytes:": "n",
  });
  if (o.rest.length === 0) c.usage("missing operand after 'cmp'");
  const read = function* (p: string): Co<Uint8Array> {
    try {
      return toBytes(yield* c.input(p));
    } catch (e) {
      c.fail(`${p}: ${c.why(e)}`, 2);
    }
  };
  const [pa, pb] = [o.rest[0] as string, o.rest[1] ?? "-"];
  const a = yield* read(pa);
  const b = yield* read(pb);
  const n = Math.min(a.length, b.length, Number(o.get("n") ?? Number.POSITIVE_INFINITY));
  let differs = false;
  let line = 1;
  for (let i = 0; i < n; i++) {
    if (a[i] !== b[i]) {
      differs = true;
      if (o.has("s")) return 1;
      if (!o.has("l")) {
        c.say(`${pa} ${pb} differ: byte ${i + 1}, line ${line}`);
        return 1;
      }
      c.say(
        `${lpad(String(i + 1), String(n).length)} ${lpad((a[i] as number).toString(8), 3)} ${lpad((b[i] as number).toString(8), 3)}`,
      );
    }
    if (a[i] === 10) line++;
  }
  if (a.length !== b.length && !o.has("n")) {
    const short = a.length < b.length ? pa : pb;
    if (!o.has("s"))
      c.err(
        `cmp: EOF on ${short}${n === 0 ? " which is empty" : ` after byte ${n}, ${(a.length < b.length ? a : b)[n - 1] === 10 ? `line ${line - 1}` : `in line ${line}`}`}\n`,
      );
    return 1;
  }
  return differs ? 1 : 0;
};

export const TEXT: Record<string, CommandFn> = {
  cat,
  head,
  tail,
  wc,
  sort,
  uniq,
  cut,
  tr,
  paste,
  comm,
  join: joinCmd,
  nl,
  fold,
  fmt,
  tee,
  column,
  seq,
  shuf,
  od,
  hexdump,
  hd: hexdump,
  xxd,
  strings,
  base64: baseCmd,
  base32: baseCmd,
  md5sum: sums,
  sha1sum: sums,
  sha256sum: sums,
  sha512sum: sums,
  cksum,
  expand,
  unexpand: expand,
  numfmt,
  cmp,
  *tac(c: Cmd) {
    const o = c.opts("brs:", {});
    for (const f of yield* c.inputs(o.rest, (p, m) =>
      c.warn(`failed to open ${q(p)} for reading: ${m}`),
    ))
      c.out((f.text.match(/[^\n]*\n|[^\n]+$/g) ?? []).reverse().join(""));
    return c.failed ? 1 : 0;
  },
  *rev(c: Cmd) {
    for (const f of yield* c.inputs(c.args, (p, m) => c.warn(`cannot open ${p}: ${m}`)))
      c.out(
        f.text
          .split("\n")
          .map((l) => [...l].reverse().join(""))
          .join("\n"),
      );
    return c.failed ? 1 : 0;
  },
};
export { sha256bytes };
