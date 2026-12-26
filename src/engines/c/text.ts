/** Distância de edição, com troca de letras vizinhas contando 1. */
function distance(a: string, b: string): number {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i, ...Array(b.length).fill(0)]);
  for (let j = 1; j <= b.length; j++) (d[0] as number[])[j] = j;
  const at = (i: number, j: number) => (d[i] as number[])[j] as number;
  for (let i = 1; i <= a.length; i++)
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      let v = Math.min(at(i - 1, j) + 1, at(i, j - 1) + 1, at(i - 1, j - 1) + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        v = Math.min(v, at(i - 2, j - 2) + 1);
      (d[i] as number[])[j] = v;
    }
  return at(a.length, b.length);
}

/** Nome mais parecido, para o "você quis dizer". */
export function near(
  name: string,
  options: Iterable<string>,
  most = Number.POSITIVE_INFINITY,
): string | undefined {
  let best: string | undefined;
  let min = name.length <= 3 ? 1.5 : name.length <= 6 ? 2.5 : 3.5;
  min = Math.min(min, most + 0.5);
  for (const o of options) {
    if (o === name || Math.abs(o.length - name.length) > 3) continue;
    const d = o.toLowerCase() === name.toLowerCase() ? 0.5 : distance(name, o);
    if (d < min) {
      min = d;
      best = o;
    }
  }
  return best;
}
