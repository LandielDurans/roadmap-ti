/** Trecho de um sinal: a onda longa quebra em linhas, como texto. */
export const chunkSignal = (bits: string, from: number, size: number) =>
  bits.slice(from, from + size);

const TICK_CHAR = 8;
const tickWidth = (t: string) => t.length * TICK_CHAR + 4;

/**
 * Largura de cada instante e quantos cabem por linha. Um rótulo maior que o instante (`start`, `stop`)
 * desce para a segunda linha; se dois deles ainda se encostam, os instantes alargam e a onda quebra.
 */
export function waveLayout(bits: number, ticks: readonly string[], room: number) {
  let slot = Math.min(44, Math.max(20, Math.floor(room / Math.max(1, bits))));
  const long = ticks.flatMap((t, i) => (tickWidth(t) > slot ? [{ i, w: tickWidth(t) }] : []));
  const touch = long.some((a, k) => {
    const b = long[k + 1];
    return b !== undefined && (a.w + b.w) / 2 > (b.i - a.i) * slot;
  });
  if (touch) slot = Math.min(room / 2, Math.max(...long.map((l) => l.w)));
  const low = new Set(touch ? [] : long.map((l) => l.i));
  return { slot, per: Math.max(2, Math.floor(room / slot)), low };
}

/** Traço da onda digital: nível alto em `top`, baixo em `bottom`, alta impedância no meio. */
export function wavePath(bits: string, slot: number, top: number, bottom: number): string {
  const y = (b: string) => (b === "1" ? top : b === "0" ? bottom : (top + bottom) / 2);
  return [...bits]
    .map((b, i) => `${i === 0 ? `M0 ${y(b)}` : `V${y(b)}`} H${(i + 1) * slot}`)
    .join(" ");
}
