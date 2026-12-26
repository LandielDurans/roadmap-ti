// Expressões regulares de `java.util.regex`. Motor próprio para seguir a sintaxe de Java e para
// ter limite de passos: a do navegador trava a aba com padrões como `(a+)+$`.
export class RxError extends Error {
  constructor(
    readonly desc: string,
    readonly index: number,
  ) {
    super(desc);
  }
}
/** Recurso de expressão regular que existe em Java e este motor não tem. */
export class RxUnsupported extends Error {}
export class RxLimit extends Error {}

type K = (i: number) => boolean;
type M = (i: number, k: K) => boolean;
type Pred = (c: number) => boolean;
interface Node {
  m: M;
  /** Casa exatamente um caractere. */
  one?: Pred;
}

export const CASE_INSENSITIVE = 2;
const MULTILINE = 8;
const DOTALL = 32;
const MAX_STEPS = 3_000_000;

const range = (a: string, b: string): Pred => {
  const x = a.charCodeAt(0);
  const y = b.charCodeAt(0);
  return (c) => c >= x && c <= y;
};
const or =
  (...ps: Pred[]): Pred =>
  (c) =>
    ps.some((p) => p(c));
const not =
  (p: Pred): Pred =>
  (c) =>
    !p(c);
const uni = (src: string): Pred => {
  const re = new RegExp(src, "u");
  return (c) => re.test(String.fromCodePoint(c));
};
const digit = range("0", "9");
const lower = range("a", "z");
const upper = range("A", "Z");
const alpha = or(lower, upper);
const word = or(alpha, digit, (c) => c === 95);
const space: Pred = (c) => c === 32 || (c >= 9 && c <= 13);
const hspace: Pred = (c) =>
  c === 32 ||
  c === 9 ||
  c === 0xa0 ||
  c === 0x1680 ||
  c === 0x180e ||
  (c >= 0x2000 && c <= 0x200a) ||
  c === 0x202f ||
  c === 0x205f ||
  c === 0x3000;
const eol: Pred = (c) => c === 10 || c === 13 || c === 0x85 || c === 0x2028 || c === 0x2029;
const NAMED: Record<string, Pred> = {
  Lower: lower,
  Upper: upper,
  ASCII: (c) => c < 128,
  Alpha: alpha,
  Digit: digit,
  Alnum: or(alpha, digit),
  Punct: or(range("!", "/"), range(":", "@"), range("[", "`"), range("{", "~")),
  Graph: range("!", "~"),
  Print: range(" ", "~"),
  Blank: (c) => c === 32 || c === 9,
  Space: space,
  XDigit: or(digit, range("a", "f"), range("A", "F")),
  InCombiningDiacriticalMarks: (c) => c >= 0x300 && c <= 0x36f,
  IsAlphabetic: uni("^\\p{Alphabetic}$"),
  IsLetter: uni("^\\p{L}$"),
  IsDigit: uni("^\\p{Nd}$"),
  IsUppercase: uni("^\\p{Uppercase}$"),
  IsLowercase: uni("^\\p{Lowercase}$"),
  IsPunctuation: uni("^\\p{P}$"),
  IsWhite_Space: uni("^\\p{White_Space}$"),
  IsLatin: uni("^\\p{Script=Latin}$"),
};

export class Regex {
  groups = 0;
  readonly names = new Map<string, number>();
  private s = "";
  private caps: number[] = [];
  private steps = 0;
  private p = 0;
  private flags: number;
  private readonly root: Node;

  constructor(
    readonly src: string,
    flags: number,
  ) {
    this.flags = flags;
    this.root = this.alt();
    if (this.p < src.length) throw new RxError("Unmatched closing ')'", this.p - 1);
  }

  /** mode 0 procura a partir de `from`; 1 casa só no começo; 2 casa a entrada inteira. */
  exec(s: string, from: number, mode: number): number[] | null {
    this.s = s;
    this.steps = 0;
    for (let i = from; i <= s.length; i++) {
      this.caps = new Array<number>((this.groups + 1) * 2).fill(-1);
      let end = -1;
      const ok = this.root.m(i, (j) => {
        if (mode === 2 && j !== s.length) return false;
        end = j;
        return true;
      });
      if (ok) {
        this.caps[0] = i;
        this.caps[1] = end;
        return this.caps;
      }
      if (mode !== 0) return null;
    }
    return null;
  }

  private tick(): void {
    if (++this.steps > MAX_STEPS) throw new RxLimit();
  }
  private peek(): string {
    return this.src[this.p] ?? "";
  }

  // ---------- Leitura do padrão ----------
  private alt(): Node {
    const saved = this.flags;
    const list = [this.seq()];
    while (this.peek() === "|") {
      this.p++;
      list.push(this.seq());
    }
    this.flags = saved;
    if (list.length === 1) return list[0] as Node;
    return {
      m: (i, k) => {
        this.tick();
        for (const n of list) if (n.m(i, k)) return true;
        return false;
      },
    };
  }
  private seq(): Node {
    const list: Node[] = [];
    for (;;) {
      const c = this.peek();
      if (c === "" || c === "|" || c === ")") break;
      const n = this.quant(this.atom());
      if (n) list.push(n);
    }
    if (list.length === 1) return list[0] as Node;
    const step = (at: number, i: number, k: K): boolean => {
      const n = list[at];
      return n ? n.m(i, (j) => step(at + 1, j, k)) : k(i);
    };
    return { m: (i, k) => step(0, i, k) };
  }
  private single(one: Pred): Node {
    return {
      one,
      m: (i, k) => {
        const c = this.s.codePointAt(i);
        return c !== undefined && one(c) && k(i + (c > 0xffff ? 2 : 1));
      },
    };
  }
  private literal(c: number): Node {
    if (this.flags & CASE_INSENSITIVE && c < 128) {
      const a = String.fromCharCode(c).toLowerCase().charCodeAt(0);
      const b = String.fromCharCode(c).toUpperCase().charCodeAt(0);
      return this.single((x) => x === a || x === b);
    }
    return this.single((x) => x === c);
  }
  private atom(): Node | null {
    const at = this.p;
    const c = this.src.codePointAt(at) as number;
    const ch = String.fromCodePoint(c);
    this.p += ch.length;
    switch (ch) {
      case "*":
      case "+":
      case "?":
        throw new RxError(`Dangling meta character '${ch}'`, at);
      case "{":
        throw new RxError("Illegal repetition", at - 1);
      case "^": {
        const multi = (this.flags & MULTILINE) !== 0;
        return {
          m: (i, k) =>
            (i === 0 || (multi && i < this.s.length && eol(this.s.charCodeAt(i - 1)))) && k(i),
        };
      }
      case "$": {
        const multi = (this.flags & MULTILINE) !== 0;
        return {
          m: (i, k) => {
            const rest = this.s.length - i;
            const ok =
              rest === 0 ||
              (rest === 1 &&
                eol(this.s.charCodeAt(i)) &&
                !(this.s[i] === "\n" && this.s[i - 1] === "\r")) ||
              (rest === 2 && this.s.startsWith("\r\n", i)) ||
              (multi && eol(this.s.charCodeAt(i)));
            return ok && k(i);
          },
        };
      }
      case ".":
        return this.single(this.flags & DOTALL ? () => true : not(eol));
      case "[":
        return this.single(this.fold(this.set()));
      case "(":
        return this.group();
      case "\\":
        return this.escape(at);
      default:
        return this.literal(c);
    }
  }
  /** Sem diferenciar maiúsculas dentro de colchetes. */
  private fold(p: Pred): Pred {
    if (!(this.flags & CASE_INSENSITIVE)) return p;
    return (c) => p(c) || (lower(c) && p(c - 32)) || (upper(c) && p(c + 32));
  }
  private group(): Node | null {
    let node: Node;
    let index = 0;
    const close = (): void => {
      if (this.peek() !== ")") throw new RxError("Unclosed group", this.src.length);
      this.p++;
    };
    if (this.peek() === "?") {
      const rest = this.src.slice(this.p);
      const look = /^\?(<?)([=!])/.exec(rest);
      const name = /^\?<([a-zA-Z][a-zA-Z0-9]*)>/.exec(rest);
      const flags = /^\?([a-zA-Z]*)(?:-([a-zA-Z]+))?([:)])/.exec(rest);
      if (look) {
        this.p += look[0].length;
        node = this.alt();
        close();
        const inner = node.m;
        const want = look[2] === "=";
        const behind = look[1] === "<";
        return {
          m: (i, k) => {
            let ok = false;
            if (behind) {
              for (let st = i; st >= 0 && !ok; st--) ok = inner(st, (j) => j === i);
            } else ok = inner(i, () => true);
            return ok === want && k(i);
          },
        };
      }
      if (rest.startsWith("?>")) {
        this.p += 2;
        node = this.alt();
        close();
        return this.atomic(node.m);
      }
      if (name) {
        this.p += name[0].length;
        index = ++this.groups;
        if (this.names.has(name[1] as string))
          throw new RxError(`Named capturing group <${name[1]}> is already defined`, this.p);
        this.names.set(name[1] as string, index);
      } else if (flags) {
        this.p += flags[0].length;
        const saved = this.flags;
        const bit = (t: string): number => {
          let r = 0;
          for (const f of t) {
            if (f === "i") r |= CASE_INSENSITIVE;
            else if (f === "m") r |= MULTILINE;
            else if (f === "s") r |= DOTALL;
            else if ("dux".includes(f)) throw new RxUnsupported(`a opção \`(?${f})\``);
            else throw new RxError("Unknown inline modifier", this.p);
          }
          return r;
        };
        this.flags = (this.flags | bit(flags[1] ?? "")) & ~bit(flags[2] ?? "");
        if (flags[3] === ")") return null;
        node = this.alt();
        this.flags = saved;
        close();
        return { m: node.m };
      } else throw new RxError("Unknown inline modifier", this.p + 1);
    } else index = ++this.groups;
    node = this.alt();
    close();
    const inner = node.m;
    return {
      m: (i, k) => {
        const a = this.caps[index * 2] as number;
        const b = this.caps[index * 2 + 1] as number;
        if (
          inner(i, (j) => {
            const x = this.caps[index * 2] as number;
            const y = this.caps[index * 2 + 1] as number;
            this.caps[index * 2] = i;
            this.caps[index * 2 + 1] = j;
            if (k(j)) return true;
            this.caps[index * 2] = x;
            this.caps[index * 2 + 1] = y;
            return false;
          })
        )
          return true;
        this.caps[index * 2] = a;
        this.caps[index * 2 + 1] = b;
        return false;
      },
    };
  }
  private atomic(m: M): Node {
    return {
      m: (i, k) => {
        let end = -1;
        return (
          m(i, (j) => {
            end = j;
            return true;
          }) && k(end)
        );
      },
    };
  }
  private quant(n: Node | null): Node | null {
    if (!n) return null;
    let node = n;
    const c = this.peek();
    let min: number;
    let max: number;
    if (c === "*") [min, max] = [0, Number.POSITIVE_INFINITY];
    else if (c === "+") [min, max] = [1, Number.POSITIVE_INFINITY];
    else if (c === "?") [min, max] = [0, 1];
    else if (c === "{") {
      const m = /^\{(\d+)(,(\d*))?/.exec(this.src.slice(this.p));
      if (!m) throw new RxError("Illegal repetition", this.p + 1);
      this.p += m[0].length;
      if (this.peek() !== "}") throw new RxError("Unclosed counted closure", this.p);
      min = Number(m[1]);
      max = m[2] === undefined ? min : m[3] ? Number(m[3]) : Number.POSITIVE_INFINITY;
      if (max < min) throw new RxError("Illegal repetition range", this.p);
    } else return n;
    this.p++;
    const mode = this.peek();
    if (mode === "?" || mode === "+") this.p++;
    node = mode === "?" ? this.lazy(n.m, min, max) : this.greedy(n, min, max);
    return mode === "+" ? this.atomic(node.m) : node;
  }
  private greedy(n: Node, min: number, max: number): Node {
    const one = n.one;
    if (one)
      return {
        m: (i, k) => {
          let j = i;
          let count = 0;
          const wide: number[] = [];
          while (count < max) {
            const c = this.s.codePointAt(j);
            if (c === undefined || !one(c)) break;
            if (c > 0xffff) wide.push(j);
            j += c > 0xffff ? 2 : 1;
            count++;
          }
          this.steps += count;
          for (; count >= min; count--) {
            this.tick();
            if (k(j)) return true;
            j--;
            if (wide.at(-1) === j - 1) {
              wide.pop();
              j--;
            }
          }
          return false;
        },
      };
    const rec = (i: number, count: number, k: K): boolean => {
      this.tick();
      if (count < max && n.m(i, (j) => (j === i ? count + 1 >= min && k(j) : rec(j, count + 1, k))))
        return true;
      return count >= min && k(i);
    };
    return { m: (i, k) => rec(i, 0, k) };
  }
  private lazy(m: M, min: number, max: number): Node {
    const rec = (i: number, count: number, k: K): boolean => {
      this.tick();
      if (count >= min && k(i)) return true;
      return (
        count < max && m(i, (j) => (j === i ? count + 1 >= min && k(j) : rec(j, count + 1, k)))
      );
    };
    return { m: (i, k) => rec(i, 0, k) };
  }

  // ---------- Escapes ----------
  private escape(at: number): Node | null {
    const ch = this.peek();
    if (ch === "") throw new RxError("Unescaped trailing backslash", this.src.length);
    const p = this.classEscape(at);
    if (typeof p === "function") return this.single(p);
    if (typeof p === "number") return this.literal(p);
    this.p++;
    if (ch >= "1" && ch <= "9") return this.backref(Number(ch));
    switch (ch) {
      case "b":
      case "B": {
        const w = (i: number): boolean => i >= 0 && i < this.s.length && word(this.s.charCodeAt(i));
        return { m: (i, k) => (w(i - 1) !== w(i)) === (ch === "b") && k(i) };
      }
      case "A":
        return { m: (i, k) => i === 0 && k(i) };
      case "z":
        return { m: (i, k) => i === this.s.length && k(i) };
      case "Z":
        return {
          m: (i, k) =>
            (i === this.s.length || (i === this.s.length - 1 && eol(this.s.charCodeAt(i)))) && k(i),
        };
      case "R":
        return {
          m: (i, k) => {
            if (this.s.startsWith("\r\n", i) && k(i + 2)) return true;
            const c = this.s.charCodeAt(i);
            return i < this.s.length && (eol(c) || c === 11 || c === 12) && k(i + 1);
          },
        };
      case "Q": {
        const end = this.src.indexOf("\\E", this.p);
        const text = this.src.slice(this.p, end < 0 ? undefined : end);
        this.p = end < 0 ? this.src.length : end + 2;
        const list = [...text].map((c) => this.literal(c.codePointAt(0) as number));
        if (list.length === 0) return null;
        const step = (n: number, i: number, k: K): boolean => {
          const x = list[n];
          return x ? x.m(i, (j) => step(n + 1, j, k)) : k(i);
        };
        return { m: (i, k) => step(0, i, k) };
      }
      case "E":
        return null;
      case "k": {
        const m = /^<([a-zA-Z][a-zA-Z0-9]*)>/.exec(this.src.slice(this.p));
        const g = m ? this.names.get(m[1] as string) : undefined;
        if (!m || g === undefined)
          throw new RxError(`named capturing group <${m?.[1] ?? ""}> does not exist`, this.p);
        this.p += m[0].length;
        return this.backref(g);
      }
      case "G":
      case "X":
      case "N":
        throw new RxUnsupported(`\`\\${ch}\``);
      default:
        throw new RxError("Illegal/unsupported escape sequence", at + 1);
    }
  }
  private backref(g: number): Node {
    return {
      m: (i, k) => {
        const a = this.caps[g * 2] ?? -1;
        if (a < 0) return false;
        const t = this.s.slice(a, this.caps[g * 2 + 1]);
        return this.s.startsWith(t, i) && k(i + t.length);
      },
    };
  }
  /** Escapes que valem também dentro de colchetes. `null` = não é um deles (posição preservada). */
  private classEscape(at: number): Pred | number | null {
    const ch = this.peek();
    const take = <T>(v: T): T => {
      this.p++;
      return v;
    };
    switch (ch) {
      case "d":
        return take(digit);
      case "D":
        return take(not(digit));
      case "w":
        return take(word);
      case "W":
        return take(not(word));
      case "s":
        return take(space);
      case "S":
        return take(not(space));
      case "h":
        return take(hspace);
      case "H":
        return take(not(hspace));
      case "v":
        return take((c: number) => eol(c) || c === 11 || c === 12);
      case "t":
        return take(9);
      case "n":
        return take(10);
      case "r":
        return take(13);
      case "f":
        return take(12);
      case "a":
        return take(7);
      case "e":
        return take(27);
      case "u":
      case "x": {
        const m = (ch === "u" ? /^u([0-9a-fA-F]{4})/ : /^x([0-9a-fA-F]{2})/).exec(
          this.src.slice(this.p),
        );
        if (!m)
          throw new RxError(
            `Illegal ${ch === "u" ? "Unicode" : "hexadecimal"} escape sequence`,
            at + 1,
          );
        this.p += m[0].length;
        return Number.parseInt(m[1] as string, 16);
      }
      case "p":
      case "P": {
        const m = /^[pP](?:\{([^}]*)\}|(.))/.exec(this.src.slice(this.p));
        if (!m) throw new RxError("Unclosed character family", this.src.length);
        this.p += m[0].length;
        const name = m[1] ?? m[2] ?? "";
        const pred = this.property(name);
        return ch === "P" ? not(pred) : pred;
      }
      default:
        if (/[a-zA-Z0-9]/.test(ch)) return null;
        return take(ch.codePointAt(0) as number);
    }
  }
  private property(name: string): Pred {
    const p = NAMED[name];
    if (p) return p;
    const bare = name.replace(/^Is/, "");
    if (
      /^(L|Lu|Ll|Lt|Lm|Lo|M|Mn|Mc|Me|N|Nd|Nl|No|P|Pc|Pd|Ps|Pe|Pi|Pf|Po|S|Sm|Sc|Sk|So|Z|Zs|Zl|Zp|C|Cc|Cf)$/.test(
        bare,
      )
    )
      return uni(`^\\p{${bare}}$`);
    throw new RxUnsupported(`a propriedade \`\\p{${name}}\``);
  }
  private set(): Pred {
    const bad = (): never => {
      throw new RxError("Unclosed character class", this.src.length - 1);
    };
    let neg = false;
    if (this.peek() === "^") {
      neg = true;
      this.p++;
    }
    let cur: Pred | null = null;
    const and: Pred[] = [];
    const add = (p: Pred): void => {
      const old = cur;
      cur = old ? (c) => old(c) || p(c) : p;
    };
    let first = true;
    for (;;) {
      if (this.p >= this.src.length) bad();
      const ch = this.peek();
      if (ch === "]" && !first) {
        this.p++;
        break;
      }
      first = false;
      if (ch === "[") {
        this.p++;
        add(this.set());
        continue;
      }
      if (ch === "&" && this.src[this.p + 1] === "&") {
        this.p += 2;
        if (cur) and.push(cur);
        cur = null;
        continue;
      }
      const lo = this.setChar();
      if (typeof lo === "function") {
        add(lo);
        continue;
      }
      if (
        this.peek() === "-" &&
        this.p + 1 < this.src.length &&
        !"][".includes(this.src[this.p + 1] as string)
      ) {
        this.p++;
        const hi = this.setChar();
        if (typeof hi === "function") {
          add((c) => c === lo || c === 45);
          add(hi);
          continue;
        }
        if (hi < lo) throw new RxError("Illegal character range", this.p - 1);
        add((c) => c >= lo && c <= hi);
      } else add((c) => c === lo);
    }
    const last = cur;
    if (last) and.push(last);
    const all: Pred = and.length === 1 ? (and[0] as Pred) : (c) => and.every((p) => p(c));
    return neg ? not(all) : all;
  }
  private setChar(): Pred | number {
    const at = this.p;
    const c = this.src.codePointAt(at) as number;
    this.p += c > 0xffff ? 2 : 1;
    if (c !== 92) return c;
    if (this.p >= this.src.length)
      throw new RxError("Unclosed character class", this.src.length - 1);
    const r = this.classEscape(at);
    if (r === null) throw new RxError("Illegal/unsupported escape sequence", at + 1);
    return r;
  }
}
