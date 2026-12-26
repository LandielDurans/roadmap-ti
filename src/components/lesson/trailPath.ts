// O caminho do trilho lateral: cada área anda de um jeito (chanfro de placa, curva entre nós,
// degrau). O mesmo traço serve para o desenho, para o trecho aceso e para o personagem.
export interface TrailPath {
  d: string;
  stops: { x: number; y: number }[];
  height: number;
}

type Shape = "reta" | "chanfro" | "curva" | "degrau";
const SHAPE: Partial<Record<string, { shape: Shape; swing: number }>> = {
  hardware: { shape: "chanfro", swing: 9 },
  backend: { shape: "reta", swing: 0 },
  frontend: { shape: "reta", swing: 0 },
  ia: { shape: "curva", swing: 11 },
  ciber: { shape: "degrau", swing: 9 },
  linux: { shape: "curva", swing: 7 },
};
export const TRAIL_WIDTH = 48;
const PAD = 22;

export function trailPath(area: string, count: number, gap: number): TrailPath {
  const { shape, swing } = SHAPE[area] ?? { shape: "reta" as const, swing: 0 };
  const stops = Array.from({ length: count }, (_, i) => ({
    x: TRAIL_WIDTH / 2 + (i % 2 === 0 ? -swing : swing),
    y: PAD + i * gap,
  }));
  let d = "";
  for (const [i, b] of stops.entries()) {
    const a = stops[i - 1];
    if (!a) {
      d = `M${b.x} ${b.y}`;
      continue;
    }
    const mid = (a.y + b.y) / 2;
    const half = Math.abs(b.x - a.x) / 2;
    if (shape === "chanfro") d += ` V${mid - half} L${b.x} ${mid + half} V${b.y}`;
    else if (shape === "curva") d += ` C${a.x} ${mid} ${b.x} ${mid} ${b.x} ${b.y}`;
    else if (shape === "degrau") d += ` V${mid} H${b.x} V${b.y}`;
    else d += ` V${b.y}`;
  }
  return { d, stops, height: PAD * 2 + Math.max(0, count - 1) * gap };
}

/** Posição de leitura (0 a 1) a partir do topo de cada seção, medido contra a linha dos olhos. */
export function trailProgress(
  tops: readonly number[],
  line: number,
): { at: number; index: number } {
  if (tops.length === 0) return { at: 0, index: 0 };
  let i = -1;
  while (i + 1 < tops.length && (tops[i + 1] as number) <= line) i++;
  if (i < 0) return { at: 0, index: 0 };
  if (i >= tops.length - 1) return { at: 1, index: tops.length - 1 };
  const [from, to] = [tops[i] as number, tops[i + 1] as number];
  const part = to > from ? (line - from) / (to - from) : 0;
  return { at: (i + part) / (tops.length - 1), index: i };
}
