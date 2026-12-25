// Geometria do mapa: onde fica cada estação e por onde passa a rota. Pura e em pixels da tela
// (o SVG do fundo usa a mesma medida), para rótulo, alvo de toque e desenho nunca se separarem.

export interface Pt {
  x: number;
  y: number;
}

/** Trecho de caminho: reta até `to` ou, com `c1` e `c2`, curva de Bézier. */
export interface Step {
  to: Pt;
  c1?: Pt;
  c2?: Pt;
}

export interface Path {
  from: Pt;
  steps: Step[];
}

/** "largo": linhas em vaivém; "coluna": celular, de cima para baixo; "compacto": página inicial. */
export type MapMode = "largo" | "coluna" | "compacto";

export interface Row {
  /** Índices das estações, na ordem da jornada. */
  items: number[];
  /** 1 da esquerda para a direita; -1 da direita para a esquerda. */
  dir: 1 | -1;
  /** Grupo (camada) da linha. */
  group: number;
  top: number;
  bottom: number;
}

export interface Geometry {
  mode: MapMode;
  width: number;
  height: number;
  /** Lado do quadrado em que a estação é desenhada. */
  size: number;
  /** Largura do rótulo: cabe entre a volta da rota e a estação vizinha. */
  cell: number;
  points: Pt[];
  rows: Row[];
  /** Linha de cada estação. */
  rowOf: number[];
  /** Trecho de cada estação até a seguinte (n − 1). */
  links: Path[];
  /** Espaço aberto abaixo da linha da estação aberta. */
  band: { row: number; top: number; height: number } | null;
}

export interface LinkContext {
  index: number;
  geometry: Omit<Geometry, "links">;
  /** Lado em que a rota dá a volta para a linha seguinte (1 = direita); 0 na mesma linha. */
  turn: 1 | -1 | 0;
}

/** Medidas de uma cena. Cada área tem as suas: é o que faz as rotas terem desenhos diferentes. */
export interface SceneLayout {
  /** Altura da linha e lado da estação em cada modo. */
  row: Record<MapMode, number>;
  size: Record<MapMode, number>;
  /** Respiro acima da primeira linha e abaixo da última. */
  top: Record<MapMode, number>;
  bottom: Record<MapMode, number>;
  /** Espaço antes de cada camada, para o nome dela. */
  groupGap?: Record<MapMode, number>;
  /** Desloca a estação do centro da célula. */
  shift?: (cell: { index: number; col: number; count: number; row: number; mode: MapMode }) => Pt;
  link: (a: Pt, b: Pt, ctx: LinkContext) => Path;
}

export function modeFor(width: number, compact: boolean): MapMode {
  if (compact) return "compacto";
  return width < 620 ? "coluna" : "largo";
}

function columns(width: number, mode: MapMode): number {
  if (mode === "coluna") return 1;
  if (mode === "compacto") return Math.max(4, Math.min(11, Math.floor(width / 84)));
  return width >= 900 ? 4 : 3;
}

/**
 * Quebra um rótulo em duas linhas parecidas quando ele não cabe em uma. Quem decide é o código, e não o
 * navegador, porque uma caixa de texto quebrada continua larga e o rótulo sairia do centro da estação.
 */
export function balanced(text: string, room: number): string[] {
  const CHAR = 8.6;
  const words = text.split(" ");
  if (text.length * CHAR <= room || words.length < 2) return [text];
  const cuts = words.slice(1).map((_, i) => {
    return [words.slice(0, i + 1).join(" "), words.slice(i + 1).join(" ")];
  });
  const widest = (lines: string[]) => Math.max(...lines.map((l) => l.length));
  return cuts.reduce((best, cut) => (widest(cut) < widest(best) ? cut : best));
}

/** Divide `n` em linhas de até `max`, parelhas, com as maiores primeiro: 11 em 4 → 4, 4, 3. */
export function splitRows(n: number, max: number): number[] {
  if (n <= 0) return [];
  const rows = Math.ceil(n / max);
  const base = Math.floor(n / rows);
  const extra = n % rows;
  return Array.from({ length: rows }, (_, i) => base + (i < extra ? 1 : 0));
}

export interface LayoutInput {
  layout: SceneLayout;
  /** Quantas estações em cada grupo (camadas). Um grupo só nas áreas sem camadas. */
  groups: readonly number[];
  width: number;
  compact?: boolean;
  /** Estação aberta e altura do painel dela. */
  open?: number | null;
  bandHeight?: number;
}

/** Espaço entre a linha e o painel aberto, em cima e embaixo. */
const BAND_GAP = 12;

export function buildGeometry(input: LayoutInput): Geometry {
  const { layout, groups, compact = false, open = null, bandHeight = 0 } = input;
  const width = Math.max(280, Math.round(input.width));
  const mode = modeFor(width, compact);
  const max = columns(width, mode);
  const size = layout.size[mode];
  const rowHeight = layout.row[mode];
  const points: Pt[] = [];
  const rows: Row[] = [];
  const rowOf: number[] = [];
  let band: Geometry["band"] = null;
  let y = layout.top[mode];
  let index = 0;
  groups.forEach((count, group) => {
    y += layout.groupGap?.[mode] ?? 0;
    for (const k of splitRows(count, max)) {
      const row = rows.length;
      const dir = row % 2 === 0 ? 1 : -1;
      const items: number[] = [];
      for (let col = 0; col < k; col++) {
        const slot = dir === 1 ? col : k - 1 - col;
        const d = layout.shift?.({ index, col, count: k, row, mode }) ?? { x: 0, y: 0 };
        const x = mode === "coluna" ? size / 2 + 10 : ((slot + 0.5) / k) * width;
        points.push({ x: Math.round(x + d.x), y: Math.round(y + size / 2 + d.y) });
        rowOf.push(row);
        items.push(index);
        index++;
      }
      rows.push({ items, dir, group, top: y, bottom: y + rowHeight });
      y += rowHeight;
      if (open !== null && items.includes(open)) {
        band = { row, top: y + BAND_GAP, height: bandHeight };
        y += bandHeight + BAND_GAP * 2;
      }
    }
  });
  const height = y + layout.bottom[mode];
  const cell = Math.min(216, Math.floor(width / max) - (mode === "compacto" ? 8 : 72));
  const partial = { mode, width, height, size, cell, points, rows, rowOf, band };
  const links = points.slice(1).map((b, i) => {
    const a = points[i] as Pt;
    const row = rows[rowOf[i] ?? 0];
    const turn = rowOf[i] === rowOf[i + 1] || mode === "coluna" ? 0 : (row?.dir ?? 1);
    return layout.link(a, b, { index: i, geometry: partial, turn });
  });
  return { ...partial, links };
}

const f = (n: number) => String(Math.round(n * 10) / 10);
const xy = (p: Pt) => `${f(p.x)} ${f(p.y)}`;

/** Atributo `d` do SVG. */
export function toD(path: Path): string {
  const rest = path.steps.map((s) =>
    s.c1 && s.c2 ? `C${xy(s.c1)} ${xy(s.c2)} ${xy(s.to)}` : `L${xy(s.to)}`,
  );
  return `M${xy(path.from)} ${rest.join(" ")}`;
}

const mix = (a: number, b: number, t: number) => a + (b - a) * t;

/** Ponto da curva em `t` (0 a 1). */
export function pointAt(from: Pt, s: Step, t: number): Pt {
  if (!s.c1 || !s.c2) return { x: mix(from.x, s.to.x, t), y: mix(from.y, s.to.y, t) };
  const u = 1 - t;
  const axis = (k: "x" | "y") =>
    u ** 3 * from[k] +
    3 * u * u * t * (s.c1 as Pt)[k] +
    3 * u * t * t * (s.c2 as Pt)[k] +
    t ** 3 * s.to[k];
  return { x: axis("x"), y: axis("y") };
}

/** Caminho em pontos próximos, para animar por `transform`. Reta vira dois pontos. */
export function samplePath(path: Path, perCurve = 14): Pt[] {
  const out: Pt[] = [path.from];
  let from = path.from;
  for (const s of path.steps) {
    const n = s.c1 && s.c2 ? perCurve : 1;
    for (let i = 1; i <= n; i++) out.push(pointAt(from, s, i / n));
    from = s.to;
  }
  return out;
}

export function lengthOf(points: readonly Pt[]): number {
  return points.slice(1).reduce((sum, p, i) => {
    const q = points[i] as Pt;
    return sum + Math.hypot(p.x - q.x, p.y - q.y);
  }, 0);
}

/** Ponto a uma fração do comprimento do caminho. */
export function along(path: Path, fraction: number): Pt {
  const pts = samplePath(path);
  let rest = lengthOf(pts) * Math.max(0, Math.min(1, fraction));
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as Pt;
    const b = pts[i] as Pt;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    if (rest <= d && d > 0) return { x: mix(a.x, b.x, rest / d), y: mix(a.y, b.y, rest / d) };
    rest -= d;
  }
  return pts.at(-1) as Pt;
}

/** Número "aleatório" fixo de 0 a 1: enfeite sempre igual, sem piscar a cada desenho. */
export function noise(seed: number): number {
  const s = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
}
