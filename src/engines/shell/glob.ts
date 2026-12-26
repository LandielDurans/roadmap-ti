// Curingas do shell: `*`, `?`, `[…]`, classes e extglob, para nomes de arquivo e para textos.
import { byCode, type Files } from "./fs";

export const escapeGlob = (s: string) => s.replace(/[\\*?[\]()|+@!&^~{},-]/g, "\\$&");
export const unescapeGlob = (s: string) => s.replace(/\\([\s\S])/g, "$1");
/** Tem curinga fora de escape? */
export const hasGlob = (pat: string, ext = true) =>
  /(?:^|[^\\])(?:\\\\)*(?:[*?]|\[[^\]]*\])/.test(pat) ||
  (ext && /(?:^|[^\\])(?:\\\\)*[+@!]\([^)]*\)/.test(pat));

export const CLASSES: Record<string, string> = {
  alpha: "\\p{L}",
  digit: "0-9",
  alnum: "\\p{L}\\p{N}",
  upper: "\\p{Lu}",
  lower: "\\p{Ll}",
  space: "\\s",
  blank: " \\t",
  punct: "!-\\/:-@\\[-`{-~",
  print: "\\P{C}",
  graph: "\\p{L}\\p{N}\\p{P}\\p{S}",
  cntrl: "\\p{Cc}",
  xdigit: "0-9A-Fa-f",
};
/** Um item de colchete em JavaScript com a flag `u`. */
export const inClass = (c: string) => (/[\\\]^[-]/.test(c) ? `\\${c}` : c);
export const literal = (c: string) => (/[\\^$.*+?()[\]{}|/]/.test(c) ? `\\${c}` : c);

/** Lê um colchete POSIX em `s[i]` = "[". Devolve null se não fecha (aí é um "[" comum). */
export function bracket(
  s: string,
  i: number,
  escapes: boolean,
): { re: string; end: number } | null {
  let j = i + 1;
  let neg = false;
  if (s[j] === "^" || (escapes && s[j] === "!")) {
    neg = true;
    j++;
  }
  let out = "";
  let first = true;
  for (;;) {
    const c = s[j];
    if (c === undefined) return null;
    if (c === "]" && !first) break;
    first = false;
    const cls = /^\[:(\w+):\]/.exec(s.slice(j));
    if (cls) {
      const k = CLASSES[cls[1] as string];
      if (!k) return null;
      out += k;
      j += cls[0].length;
      continue;
    }
    const eq = /^\[([=.])(.)\1\]/u.exec(s.slice(j));
    let from = eq?.[2] ?? "";
    if (eq) j += eq[0].length;
    else {
      if (c === "\\" && escapes && s[j + 1] !== undefined) j++;
      from = String.fromCodePoint(s.codePointAt(j) as number);
      j += from.length;
    }
    if (s[j] === "-" && s[j + 1] !== undefined && s[j + 1] !== "]") {
      let k = j + 1;
      if (s[k] === "\\" && escapes) k++;
      const to = String.fromCodePoint(s.codePointAt(k) as number);
      if (to >= from) out += `${inClass(from)}-${inClass(to)}`;
      j = k + to.length;
    } else out += inClass(from);
  }
  return { re: out === "" ? (neg ? "[^]" : "[]") : `[${neg ? "^" : ""}${out}]`, end: j };
}

/** Curinga → fonte de expressão regular. `path`: `*` e `?` não atravessam "/". */
export function globSource(pat: string, path = false): string {
  const any = path ? "[^/]" : "[^]";
  let out = "";
  for (let i = 0; i < pat.length; i++) {
    const c = pat[i] as string;
    if (c === "\\" && i + 1 < pat.length) {
      i++;
      const cp = String.fromCodePoint(pat.codePointAt(i) as number);
      out += literal(cp);
      i += cp.length - 1;
    } else if (/[?*+@!]/.test(c) && pat[i + 1] === "(") {
      let depth = 0;
      let j = i + 1;
      const alts: string[] = [];
      let from = i + 2;
      for (; j < pat.length; j++) {
        if (pat[j] === "\\") {
          j++;
          continue;
        }
        if (pat[j] === "(") depth++;
        if (pat[j] === "|" && depth === 1) {
          alts.push(pat.slice(from, j));
          from = j + 1;
        }
        if (pat[j] === ")" && --depth === 0) break;
      }
      if (depth !== 0) {
        out += literal(c);
        continue;
      }
      alts.push(pat.slice(from, j));
      const inner = alts.map((a) => globSource(a, path)).join("|");
      if (c === "!") out += `(?:(?!(?:${inner})${globSource(pat.slice(j + 1), path)}$)${any}*?)`;
      else out += `(?:${inner})${c === "@" ? "" : c}`;
      i = j;
    } else if (c === "*") {
      while (pat[i + 1] === "*") i++;
      out += `${any}*`;
    } else if (c === "?") out += any;
    else if (c === "[") {
      const b = bracket(pat, i, true);
      if (b) {
        out += b.re;
        i = b.end;
      } else out += "\\[";
    } else out += literal(c);
  }
  return out;
}
const cache = new Map<string, RegExp>();
export function globRe(pat: string, nocase = false): RegExp {
  const key = `${nocase ? "i" : ""}:${pat}`;
  let re = cache.get(key);
  if (!re) {
    if (cache.size > 500) cache.clear();
    re = new RegExp(`^(?:${globSource(pat)})$`, nocase ? "iu" : "u");
    cache.set(key, re);
  }
  return re;
}
export const globMatch = (pat: string, s: string, nocase = false) => globRe(pat, nocase).test(s);

/** Expande um caminho com curingas. Vazio se nada casa. */
export function pathGlob(
  pat: string,
  files: Files,
  opts: { dot?: boolean; star?: boolean; nocase?: boolean } = {},
): string[] {
  const abs = pat.startsWith("/");
  const segs = pat.split("/").filter((s, i) => s !== "" || i > 0);
  let found = [abs ? "/" : ""];
  const list = (dir: string): string[] => {
    try {
      return files.readdir(dir === "" ? "." : dir);
    } catch {
      return [];
    }
  };
  const add = (dir: string, name: string) =>
    dir === "" || dir.endsWith("/") ? dir + name : `${dir}/${name}`;
  for (const [n, seg] of segs.entries()) {
    const last = n === segs.length - 1;
    const next: string[] = [];
    for (const dir of found) {
      if (seg === "") {
        if (!last) next.push(dir);
        else if (files.isDir(dir)) next.push(dir.endsWith("/") ? dir : `${dir}/`);
      } else if (opts.star && seg === "**") {
        const walk = (d: string) => {
          if (d !== dir || !last) next.push(d);
          for (const name of list(d)) {
            if (name.startsWith(".")) continue;
            const p = add(d, name);
            if (files.look(p, false)?.kind === "d") walk(p);
            else if (last) next.push(p);
          }
        };
        walk(dir);
      } else if (!hasGlob(seg)) {
        const p = add(dir, unescapeGlob(seg));
        if (files.look(p, false)) next.push(p);
      } else {
        const re = globRe(seg, opts.nocase);
        const names = seg.startsWith(".") ? [".", "..", ...list(dir)] : list(dir);
        for (const name of names) {
          if (name.startsWith(".") && !opts.dot && !/^\\?\./.test(seg)) continue;
          if (!re.test(name)) continue;
          const p = add(dir, name);
          if (last || files.isDir(p)) next.push(p);
        }
      }
    }
    found = next;
  }
  return found.filter((p) => p !== "").sort(byCode);
}
