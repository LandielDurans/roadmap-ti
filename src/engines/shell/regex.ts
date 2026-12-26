// Expressões regulares POSIX (básicas e estendidas, com as extensões GNU) → RegExp.
import { bracket, inClass, literal } from "./glob";

export class RegexError extends Error {}

interface Opts {
  ere?: boolean;
  icase?: boolean;
  global?: boolean;
  multiline?: boolean;
  /**
   * awk: `\` dentro de colchetes também é escape, e `\t`, `\r` e `\015` são o caractere. No resto
   * (`grep`, `find`, `expr`, `[[ =~ ]]`) `\t` é um "t"; o `sed` troca os dele antes de chegar aqui.
   */
  awk?: boolean;
}
/** Escapes de caractere do awk, dentro e fora de colchetes. */
const AWK_CHAR: Record<string, string> = {
  n: "\\n",
  t: "\\t",
  r: "\\r",
  f: "\\f",
  v: "\\v",
  a: "\\x07",
};
/** `\015`: devolve a expressão e quantos dígitos usou. */
const octal = (s: string, at: number): { re: string; len: number } | undefined => {
  const m = /^[0-7]{1,3}/.exec(s.slice(at));
  return m
    ? { re: inClass(String.fromCharCode(Number.parseInt(m[0], 8) & 255)), len: m[0].length }
    : undefined;
};
const W = "[\\p{L}\\p{N}_]";
const cache = new Map<string, RegExp>();

/** Traduz e guarda. Lança RegexError com a mensagem do GNU se a expressão for inválida. */
export function toJs(src: string, o: Opts = {}): RegExp {
  const key = `${o.ere ? "e" : "b"}${o.icase ? "i" : ""}${o.global ? "g" : ""}${o.multiline ? "m" : ""}${o.awk ? "a" : ""}:${src}`;
  let re = cache.get(key);
  if (!re) {
    if (cache.size > 300) cache.clear();
    const js = translate(src, o);
    try {
      re = new RegExp(js, `us${o.icase ? "i" : ""}${o.global ? "g" : ""}${o.multiline ? "m" : ""}`);
    } catch {
      throw new RegexError("Invalid preceding regular expression");
    }
    cache.set(key, re);
  }
  re.lastIndex = 0;
  return re;
}

function translate(src: string, o: Opts): string {
  const ere = o.ere ?? false;
  // Cada nível guarda as alternativas para pôr a mais longa primeiro (POSIX: vence a maior).
  interface Level {
    alts: string[];
    cur: string;
  }
  const stack: Level[] = [{ alts: [], cur: "" }];
  let groups = 0;
  const top = () => stack[stack.length - 1] as Level;
  let last = "";
  const emit = (s: string) => {
    top().cur += last;
    last = s;
  };
  const flush = () => {
    top().cur += last;
    last = "";
  };
  const close = (l: Level): string => {
    const alts = [...l.alts, l.cur];
    if (alts.length > 1 && alts.every((a) => !/[\\[\](){}*+?.^$|]/.test(a)))
      alts.sort((a, b) => b.length - a.length);
    return alts.join("|");
  };
  const alternate = () => {
    flush();
    const l = top();
    l.alts.push(l.cur);
    l.cur = "";
  };
  const atStart = () => last === "" && top().cur === "";
  const quant = (q: string) => {
    if (last === "") {
      if (ere) throw new RegexError("Invalid preceding regular expression");
      emit(literal(q[0] as string));
      return;
    }
    if (/^\(\?[<!=]|^[\^$]$|^\\b/.test(last)) last = `(?:${last})`;
    // `a**` e `a+*` são válidos no POSIX: agrupa em vez de virar quantificador preguiçoso.
    if (/(?:^|[^\\])[*+?}]$/.test(last)) last = `(?:${last})`;
    last += q;
  };
  for (let i = 0; i < src.length; i++) {
    const c = String.fromCodePoint(src.codePointAt(i) as number);
    if (c.length > 1) {
      emit(c);
      i++;
      continue;
    }
    if (c === "\\") {
      const n = src[++i];
      if (n === undefined) throw new RegexError("Trailing backslash");
      if (!ere) {
        if (n === "(") {
          flush();
          groups++;
          stack.push({ alts: [], cur: "" });
          continue;
        }
        if (n === ")") {
          if (stack.length === 1) throw new RegexError("Unmatched ) or \\)");
          flush();
          const l = stack.pop() as Level;
          emit(`(${close(l)})`);
          continue;
        }
        if (n === "|") {
          alternate();
          continue;
        }
        if (n === "{") {
          const m = /^(\d*)(,?)(\d*)\\\}/.exec(src.slice(i + 1));
          if (!m)
            throw new RegexError(
              src.indexOf("\\}", i) < 0 ? "Unmatched \\{" : "Invalid content of \\{\\}",
            );
          i += m[0].length;
          if (last !== "") quant(`{${m[1] || 0}${m[2]}${m[3]}}`);
          continue;
        }
        if ((n === "+" || n === "?") && last !== "") {
          quant(n);
          continue;
        }
      }
      const code = o.awk ? octal(src, i) : undefined;
      if (code) {
        emit(code.re);
        i += code.len - 1;
      } else if (o.awk && AWK_CHAR[n]) emit(AWK_CHAR[n]);
      else if (/[1-9]/.test(n)) {
        if (Number(n) > groups) throw new RegexError("Invalid back reference");
        emit(`(?:\\${n})`);
      } else if (n === "<") emit(`(?<!${W})(?=${W})`);
      else if (n === ">") emit(`(?<=${W})(?!${W})`);
      else if (n === "b") emit(`(?:(?<!${W})(?=${W})|(?<=${W})(?!${W}))`);
      else if (n === "B") emit(`(?:(?<!${W})(?!${W})|(?<=${W})(?=${W}))`);
      else if (n === "w") emit(W);
      else if (n === "W") emit("[^\\p{L}\\p{N}_]");
      else if (n === "s") emit("\\s");
      else if (n === "S") emit("\\S");
      else if (n === "`") emit("(?<![^])");
      else if (n === "'") emit("(?![^])");
      else if (o.awk && n === "/") emit("\\/");
      else if (o.awk && n === '"') emit('"');
      else if (o.awk && n === "y") emit(`(?:(?<!${W})(?=${W})|(?<=${W})(?!${W}))`);
      else emit(literal(n));
      continue;
    }
    if (c === "[") {
      const b = o.awk ? bracketAwk(src, i) : bracket(src, i, false);
      if (!b) throw new RegexError("Unmatched [, [^, [:, [., or [=");
      emit(b.re);
      i = b.end;
      continue;
    }
    if (c === ".") {
      emit(".");
      continue;
    }
    if (c === "*") {
      if (atStart() || (!ere && last === "^")) {
        emit("\\*");
        continue;
      }
      quant("*");
      continue;
    }
    if (c === "^") {
      if (ere || atStart()) emit("^");
      else emit("\\^");
      continue;
    }
    if (c === "$") {
      const rest = src.slice(i + 1);
      if (ere || rest === "" || rest.startsWith("\\)") || rest.startsWith("\\|")) emit("$");
      else emit("\\$");
      continue;
    }
    if (ere) {
      if (c === "(") {
        flush();
        groups++;
        stack.push({ alts: [], cur: "" });
        continue;
      }
      if (c === ")") {
        if (stack.length === 1) {
          emit("\\)");
          continue;
        }
        flush();
        const l = stack.pop() as Level;
        emit(`(${close(l)})`);
        continue;
      }
      if (c === "|") {
        alternate();
        continue;
      }
      if (c === "+" || c === "?") {
        if (atStart()) emit(`\\${c}`);
        else quant(c);
        continue;
      }
      if (c === "{") {
        const m = /^\{(\d*)(,?)(\d*)\}/.exec(src.slice(i));
        if (m && (m[1] || m[2]) && last !== "") {
          if (m[3] && Number(m[1] || 0) > Number(m[3]))
            throw new RegexError("Invalid content of \\{\\}");
          quant(`{${m[1] || 0}${m[2]}${m[3]}}`);
          i += m[0].length - 1;
        } else emit("\\{");
        continue;
      }
    }
    emit(literal(c));
  }
  if (stack.length > 1) throw new RegexError("Unmatched ( or \\(");
  flush();
  return close(top());
}

function bracketAwk(s: string, i: number): { re: string; end: number } | null {
  // No awk, `\]`, `\\`, `\/` e `\t` valem dentro do colchete.
  let j = i + 1;
  if (s[j] === "^") j++;
  if (s[j] === "]") j++;
  let has = false;
  while (j < s.length && s[j] !== "]") {
    if (s[j] === "\\") {
      has = true;
      j++;
    } else if (s.startsWith("[:", j)) j = s.indexOf(":]", j) + 1;
    j++;
  }
  if (!has) return bracket(s, i, false);
  if (j >= s.length) return null;
  const body = s.slice(i + 1, j);
  const neg = body.startsWith("^");
  let out = "";
  for (let k = neg ? 1 : 0; k < body.length; k++) {
    const c = body[k] as string;
    if (c === "\\") {
      const n = body[++k] ?? "\\";
      const code = octal(body, k);
      out += code?.re ?? AWK_CHAR[n] ?? inClass(n);
      if (code) k += code.len - 1;
    } else if (c === "[" && body[k + 1] === ":") {
      const b = bracket(`[${body.slice(k, body.indexOf(":]", k) + 2)}]`, 0, false);
      out += b?.re.slice(1, -1) ?? "";
      k = body.indexOf(":]", k) + 1;
    } else out += c === "-" && k > 0 && k < body.length - 1 ? "-" : inClass(c);
  }
  return { re: `[${neg ? "^" : ""}${out}]`, end: j };
}

/** Perl (`grep -P`): quase tudo é igual no JavaScript. Lança RegexError no que não é. */
export function perl(src: string, o: Opts = {}): RegExp {
  let s = src
    .replace(/\\h/g, "[ \\t]")
    .replace(/\\A/g, "^")
    .replace(/\\[zZ]/g, "$")
    .replace(/\(\?P</g, "(?<");
  let flags = `${o.icase ? "i" : ""}${o.global ? "g" : ""}`;
  const inline = /^\(\?([imsx]+)\)/.exec(s);
  if (inline) {
    s = s.slice(inline[0].length);
    for (const f of inline[1] as string) if ("ims".includes(f) && !flags.includes(f)) flags += f;
  }
  s = s.replace(/\[\[:(\w+):\]\]/g, (_, n: string) => bracket(`[[:${n}:]]`, 0, false)?.re ?? "");
  // `\K` descarta o que veio antes: vira "olhar para trás".
  const k = s.lastIndexOf("\\K");
  if (k >= 0) s = `(?<=${s.slice(0, k)})${s.slice(k + 2)}`;
  try {
    return new RegExp(s, `u${flags}`);
  } catch {
    try {
      return new RegExp(s, flags);
    } catch {
      throw new RegexError("nao-suportado");
    }
  }
}
export const escapeRe = (s: string) => s.replace(/[\\^$.*+?()[\]{}|/]/g, "\\$&");
