// Comparação do esperado com o recebido.
export interface Piece {
  text: string;
  /** Trecho diferente do outro lado. */
  odd: boolean;
}
export type MarkedLine = Piece[];

/** Marca o miolo diferente de uma linha: tira o começo e o fim iguais. */
function markLine(line: string, other: string | undefined): MarkedLine {
  if (other === undefined) return [{ text: line, odd: true }];
  if (line === other) return [{ text: line, odd: false }];
  let a = 0;
  while (a < line.length && line[a] === other[a]) a++;
  let b = 0;
  while (b < line.length - a && b < other.length - a && line.at(-1 - b) === other.at(-1 - b)) b++;
  return [
    { text: line.slice(0, a), odd: false },
    { text: line.slice(a, line.length - b), odd: true },
    { text: line.slice(line.length - b), odd: false },
  ].filter((p) => p.text !== "");
}

const trimmed = (s: string) => s.replace(/[ \t]+$/gm, "").replace(/\n+$/, "");

/** Pares de linhas iguais, na ordem (maior subsequência comum). */
function matches(a: string[], b: string[]): [number, number][] {
  const w = b.length + 1;
  const len = new Uint16Array((a.length + 1) * w);
  for (let i = a.length - 1; i >= 0; i--)
    for (let j = b.length - 1; j >= 0; j--)
      len[i * w + j] =
        a[i] === b[j]
          ? (len[(i + 1) * w + j + 1] ?? 0) + 1
          : Math.max(len[(i + 1) * w + j] ?? 0, len[i * w + j + 1] ?? 0);
  const out: [number, number][] = [];
  for (let i = 0, j = 0; i < a.length && j < b.length; ) {
    if (a[i] === b[j]) out.push([i++, j++]);
    else if ((len[(i + 1) * w + j] ?? 0) >= (len[i * w + j + 1] ?? 0)) i++;
    else j++;
  }
  return out;
}

/** Os dois lados com a diferença marcada. `blank`: a única diferença é espaço ou quebra de linha. */
export function compareTexts(expected: string, got: string) {
  const [te, tg] = [trimmed(expected), trimmed(got)];
  const e = te.split("\n");
  const g = tg.split("\n");
  const out = { expected: [] as MarkedLine[], got: [] as MarkedLine[], blank: false };
  let i = 0;
  let j = 0;
  // Saída enorme: compara linha com linha, sem alinhar.
  const same = e.length * g.length > 400_000 ? [] : matches(e, g);
  for (const [ni, nj] of [...same, [e.length, g.length] as const]) {
    // Entre duas linhas iguais, a primeira que sobrou de um lado fica com a primeira do outro.
    for (let k = 0; i + k < ni; k++)
      out.expected.push(markLine(e[i + k] ?? "", j + k < nj ? g[j + k] : undefined));
    for (let k = 0; j + k < nj; k++)
      out.got.push(markLine(g[j + k] ?? "", i + k < ni ? e[i + k] : undefined));
    if (ni < e.length) out.expected.push(markLine(e[ni] ?? "", e[ni]));
    if (nj < g.length) out.got.push(markLine(g[nj] ?? "", g[nj]));
    i = ni + 1;
    j = nj + 1;
  }
  out.blank = te !== tg && te.replace(/\s+/g, "") === tg.replace(/\s+/g, "");
  return out;
}
