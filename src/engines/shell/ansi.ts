// Sequências de escape do terminal: cor e negrito viram estilo; o resto é ignorado.

/** Caractere de controle, fora tabulação e quebra de linha. */
export const isControl = (ch: string): boolean => {
  const n = ch.charCodeAt(0);
  return (n < 32 && n !== 9 && n !== 10) || n === 127;
};
export const hasControl = (s: string, anyBlank = false): boolean => {
  for (const ch of s) if (isControl(ch) || (anyBlank && (ch === "\t" || ch === "\n"))) return true;
  return false;
};

export interface Style {
  bold?: boolean;
  dim?: boolean;
  italic?: boolean;
  underline?: boolean;
  invert?: boolean;
  /** 0 a 15, da paleta clássica. */
  fg?: number;
  bg?: number;
}
export interface Span {
  text: string;
  style: Style;
}

/** Tamanho da sequência que começa em `i` (no ESC), ou 0 se não for uma completa. */
function sequence(s: string, i: number): number {
  const kind = s[i + 1];
  if (kind === "[") {
    let j = i + 2;
    while (j < s.length && /[0-9;?]/.test(s[j] as string)) j++;
    return j < s.length ? j - i + 1 : 0;
  }
  if (kind === "(" || kind === ")") return 3;
  if (kind === "]") {
    const end = s.indexOf("\x07", i);
    return end < 0 ? 0 : end - i + 1;
  }
  return kind === undefined ? 0 : 2;
}

function apply(style: Style, codes: string): Style {
  let s = { ...style };
  const list = codes === "" ? [0] : codes.split(";").map(Number);
  for (let i = 0; i < list.length; i++) {
    const n = list[i] as number;
    if (n === 0) s = {};
    else if (n === 1) s.bold = true;
    else if (n === 2) s.dim = true;
    else if (n === 3) s.italic = true;
    else if (n === 4) s.underline = true;
    else if (n === 7) s.invert = true;
    else if (n === 22) s.bold = s.dim = undefined;
    else if (n === 23) s.italic = undefined;
    else if (n === 24) s.underline = undefined;
    else if (n === 27) s.invert = undefined;
    else if (n >= 30 && n <= 37) s.fg = n - 30;
    else if (n >= 90 && n <= 97) s.fg = n - 82;
    else if (n >= 40 && n <= 47) s.bg = n - 40;
    else if (n >= 100 && n <= 107) s.bg = n - 92;
    else if (n === 39) s.fg = undefined;
    else if (n === 49) s.bg = undefined;
    else if (n === 38 || n === 48) {
      // Paleta de 256 cores: só as 16 primeiras têm equivalente aqui.
      const v = list[i + 1] === 5 ? list[i + 2] : undefined;
      i += list[i + 1] === 5 ? 2 : 4;
      if (v !== undefined && v < 16) s[n === 38 ? "fg" : "bg"] = v;
    }
  }
  return s;
}

/** Separa o texto em trechos com o mesmo estilo. Devolve também o estilo que continua valendo. */
export function parseAnsi(s: string, from: Style = {}): { spans: Span[]; style: Style } {
  const spans: Span[] = [];
  let style = from;
  let text = "";
  const flush = () => {
    if (text !== "") spans.push({ text, style });
    text = "";
  };
  for (let i = 0; i < s.length; i++) {
    const ch = s[i] as string;
    if (ch === "\x1b") {
      const n = sequence(s, i);
      if (n === 0) break;
      if (s[i + n - 1] === "m" && s[i + 1] === "[") {
        flush();
        style = apply(style, s.slice(i + 2, i + n - 1));
      }
      i += n - 1;
    } else if (ch === "\b") text = text.slice(0, -1);
    else if (!isControl(ch)) text += ch;
  }
  flush();
  return { spans, style };
}
export const strip = (s: string): string =>
  s.includes("\x1b")
    ? parseAnsi(s)
        .spans.map((x) => x.text)
        .join("")
    : s;
