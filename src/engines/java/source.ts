// Texto-fonte, posições e diagnósticos no formato do `javac`.
import type { RunError } from "@/application/practice/runner";

export class Source {
  readonly starts: number[] = [0];
  constructor(
    readonly text: string,
    readonly file = "Main.java",
    /** Linhas de código escondido antes do código da pessoa. */
    readonly hidden = 0,
    readonly isLib = false,
  ) {
    for (let i = 0; i < text.length; i++) if (text.charCodeAt(i) === 10) this.starts.push(i + 1);
  }
  private index(pos: number): number {
    let lo = 0;
    let hi = this.starts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if ((this.starts[mid] as number) <= pos) lo = mid;
      else hi = mid - 1;
    }
    return lo;
  }
  /** 1 = primeira linha do código da pessoa. */
  line(pos: number): number {
    return this.index(pos) + 1 - this.hidden;
  }
  column(pos: number): number {
    return pos - (this.starts[this.index(pos)] as number) + 1;
  }
  lineText(pos: number): string {
    const i = this.index(pos);
    const end = i + 1 < this.starts.length ? (this.starts[i + 1] as number) - 1 : this.text.length;
    return this.text.slice(this.starts[i], end).replace(/\r$/, "");
  }
}

export interface Diag {
  src: Source;
  pos: number;
  /** Texto original do `javac`, sem o prefixo com arquivo e linha. */
  original: string;
  /** Explicação em português. */
  pt: string;
}

/** Recurso de Java que existe, mas que este motor não simula. */
export class Unsupported extends Error {
  constructor(
    readonly what: string,
    readonly src?: Source,
    readonly pos?: number,
  ) {
    super(what);
  }
}

/** Erro que impede continuar a leitura do código (sintaxe). */
export class FatalDiag extends Error {
  constructor(readonly diag: Diag) {
    super(diag.original);
  }
}

// biome-ignore lint/suspicious/noControlCharactersInRegex: marcas internas, nunca vistas em código.
const MARK = /([\w$]+)\u0001(\d+)\u0002/g;
export const plainNames = (s: string): string => s.replace(MARK, "$1");
export function numberNames(s: string): string {
  const byName = new Map<string, string[]>();
  for (const [, name, id] of s.matchAll(MARK)) {
    const ids = byName.get(name as string) ?? [];
    if (!ids.includes(id as string)) ids.push(id as string);
    byName.set(name as string, ids);
  }
  return s.replace(MARK, (_, name: string, id: string) => {
    const ids = byName.get(name) as string[];
    return ids.length > 1 ? `${name}#${ids.indexOf(id) + 1}` : name;
  });
}
export class Log {
  readonly diags: Diag[] = [];
  /** O `javac` avisa que resumiu mensagens de método incompatível. */
  simplified = false;
  private readonly seen = new Set<string>();
  add(src: Source, pos: number, original: string, pt: string): void {
    // Como no `javac`: um erro por posição.
    const key = `${src.file}:${pos}`;
    if (this.seen.has(key)) return;
    this.seen.add(key);
    this.diags.push({ src, pos, original: numberNames(original), pt: plainNames(pt) });
  }
}

function render(d: Diag): string {
  const [first, ...rest] = d.original.split("\n");
  const tail = rest.length > 0 ? `\n${rest.join("\n")}` : "";
  const caret = " ".repeat(Math.max(0, d.src.column(d.pos) - 1));
  return `${d.src.file}:${d.src.line(d.pos)}: error: ${first}\n${d.src.lineText(d.pos)}\n${caret}^${tail}`;
}

/** Junta os diagnósticos como o `javac` imprime e escolhe o primeiro para a mensagem principal. */
export function toRunError(diags: readonly Diag[], simplified = false): RunError {
  const first = diags[0];
  if (!first) return { message: "O código não compila." };
  const n = diags.length;
  const note = simplified
    ? "Note: Some messages have been simplified; recompile with -Xdiags:verbose to get full output\n"
    : "";
  const line = first.src.line(first.pos);
  const more =
    n > 1
      ? ` Há mais ${n - 1} ${n === 2 ? "erro" : "erros"} depois deste; corrija o primeiro e verifique de novo.`
      : "";
  return {
    message: `${line > 0 ? `Linha ${line}: ` : ""}${first.pt}${more}`,
    ...(line > 0 ? { line, column: first.src.column(first.pos) } : {}),
    original: `${diags.map(render).join("\n")}\n${note}${n} ${n === 1 ? "error" : "errors"}`,
  };
}
/** Nome mais parecido, para "você quis dizer". */
export function closest(name: string, options: Iterable<string>): string | null {
  let best: string | null = null;
  let bd = Math.min(3, Math.floor(name.length / 3) + 1);
  const n = name.toLowerCase();
  for (const o of options) {
    if (o === name || o.startsWith("$")) continue;
    const d = o.toLowerCase() === n ? 0 : distance(n, o.toLowerCase(), bd);
    if (d < bd) {
      bd = d;
      best = o;
    }
  }
  return best;
}
function distance(a: string, b: string, max: number): number {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++)
      cur[j] = Math.min(
        (prev[j] as number) + 1,
        (cur[j - 1] as number) + 1,
        (prev[j - 1] as number) + (a[i - 1] === b[j - 1] ? 0 : 1),
      );
    prev = cur;
  }
  return prev[b.length] as number;
}
