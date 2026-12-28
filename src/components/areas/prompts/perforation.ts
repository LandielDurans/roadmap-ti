// Picote: a borda furada do selo. Serve ao mapa e ao desenho da aula.
import { range, round1 } from "@/components/lesson/draw";

export type P = readonly [number, number];

/** Contorno picotado de um polígono dado no sentido do relógio: cada mordida é um meio furo. */
export function perforated(corners: readonly P[], pitch = 7): string {
  let d = "";
  corners.forEach(([x, y], i) => {
    const [bx, by] = corners[(i + 1) % corners.length] as P;
    const side = Math.hypot(bx - x, by - y);
    const n = Math.max(1, Math.round(side / pitch));
    const at = (t: number) => `${round1(x + (bx - x) * t)} ${round1(y + (by - y) * t)}`;
    const r = round1((side / n) * 0.29);
    if (i === 0) d = `M${at(0)}`;
    for (const k of range(n)) d += ` L${at((k + 0.21) / n)} A${r} ${r} 0 0 0 ${at((k + 0.79) / n)}`;
    d += ` L${at(1)}`;
  });
  return `${d} Z`;
}

export const box = (x0: number, y0: number, x1: number, y1: number): P[] => [
  [x0, y0],
  [x1, y0],
  [x1, y1],
  [x0, y1],
];

/** Pontos de um arco de elipse, em graus, com um dente de picote entre um ponto e o seguinte. */
export function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  from: number,
  to: number,
  pitch = 7,
): P[] {
  const span = ((to - from) * Math.PI) / 180;
  const n = Math.max(3, Math.round((Math.abs(span) * (rx + ry)) / 2 / pitch));
  return range(n + 1).map((k) => {
    const a = (from * Math.PI) / 180 + (span * k) / n;
    return [cx + rx * Math.cos(a), cy + ry * Math.sin(a)];
  });
}

export const polygon = (points: readonly P[]) =>
  `M${points.map(([x, y]) => `${round1(x)} ${round1(y)}`).join(" L")} Z`;
