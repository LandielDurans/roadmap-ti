// As plantas da casa de sementes. Cada canteiro tem o que já estava ali (vaso, estaca, cerca), a
// semente na terra cortada e a planta adulta. Medidas em -60 a 60; o pé da planta fica em y = 14.
import type { ReactNode } from "react";
import { range, round1 } from "@/components/lesson/draw";
import { noise, type Path, type Pt } from "@/components/map/geometry";

export const INK = "#22130d";
export const SOIL = ["#8a5338", "#683c29", "#4a2a1d", "#2f1a12"] as const;
export const STRAW = "#f1d9a7";
export const CREAM = "#fdf3df";
export const CLAY = "#cf7044";
export const CLAY2 = "#9b4629";
export const GREEN = "#7f9a3c";
export const LIGHT = "#b9d46a";
export const DARK = "#4c6a2a";
export const DEEP = "#2f4a22";
export const RED = "#e4572e";
export const GOLD = "#ffc83d";
export const WOOD = "#b27a48";
export const WOOD2 = "#744a2b";

/** Curva macia por todos os pontos. */
export function smooth(pts: readonly Pt[], min = -40, max = 9999): Path {
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))] as Pt;
  const pull = (i: number, s: number) => ({
    x: Math.max(min, Math.min(max, at(i).x + (s * (at(i + 1).x - at(i - 1).x)) / 6)),
    y: at(i).y + (s * (at(i + 1).y - at(i - 1).y)) / 6,
  });
  return {
    from: at(0),
    steps: pts.slice(1).map((to, i) => ({ c1: pull(i, 1), c2: pull(i + 1, -1), to })),
  };
}

/** Raiz ou haste que afina de uma ponta à outra. */
export function taper(pts: readonly Pt[], from: number, to: number): string {
  const edge = pts.map((q, i) => {
    const [a, b] = [pts[Math.max(0, i - 1)] ?? q, pts[Math.min(pts.length - 1, i + 1)] ?? q];
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const r = (from + ((to - from) * i) / (pts.length - 1)) * (0.88 + noise(i * 1.3) * 0.24);
    return [(-(b.y - a.y) / d) * r, ((b.x - a.x) / d) * r] as const;
  });
  const side = (s: number) =>
    pts.map(
      (q, i) => `${round1(q.x + s * (edge[i]?.[0] ?? 0))} ${round1(q.y + s * (edge[i]?.[1] ?? 0))}`,
    );
  return `M${[...side(1), ...side(-1).reverse()].join(" L")} Z`;
}

/** O mesmo texto, em pontos. */
export const points = (text: string): Pt[] => rows(text).map(([x = 0, y = 0]) => ({ x, y }));

/** Folhas com o pé em 0,0 e a ponta para cima: contorno e metade iluminada. */
export const LEAVES = {
  oval: ["M0 0 C-8 -5 -8 -17 0 -25 C8 -17 8 -5 0 0 Z", "M0 0 C-8 -5 -8 -17 0 -25 Z"],
  coracao: [
    "M0 0 C-5 5 -13 0 -12 -8 C-11 -15 -4 -18 0 -25 C4 -18 11 -15 12 -8 C13 0 5 5 0 0 Z",
    "M0 0 C-5 5 -13 0 -12 -8 C-11 -15 -4 -18 0 -25 Z",
  ],
  lamina: [
    "M0 0 C-5 -10 -4 -26 7 -38 C7 -24 6 -10 0 0 Z",
    "M0 0 C-5 -10 -4 -26 7 -38 C1 -26 0 -12 0 0 Z",
  ],
  larga: [
    "M0 0 C-9 -8 -11 -28 -1 -42 C10 -34 11 -12 0 0 Z",
    "M0 0 C-9 -8 -11 -28 -1 -42 C1 -28 1 -12 0 0 Z",
  ],
  trevo: [
    "M0 0 C-5 0 -9 1 -14 -3 C-15 -9 -10 -12 -6 -11 C-8 -17 -4 -22 0 -24 C4 -22 8 -17 6 -11 C10 -12 15 -9 14 -3 C9 1 5 0 0 0 Z",
    "M0 0 C-5 0 -9 1 -14 -3 C-15 -9 -10 -12 -6 -11 C-8 -17 -4 -22 0 -24 Z",
  ],
} as const;
type LeafKind = keyof typeof LEAVES;
type Spot = readonly number[];
/** Tabela de números em texto: "x y, x y". Bem mais curta que a lista de listas. */
export const rows = (text: string): Spot[] =>
  text.split(", ").map((row) => row.split(" ").map(Number));

export function Leaves({
  at,
  kind = "oval",
  dark = DARK,
  light = GREEN,
}: {
  /** x, y, giro e tamanho de cada folha. */
  at: string | readonly Spot[];
  kind?: LeafKind;
  dark?: string;
  light?: string;
}) {
  const [full, half] = LEAVES[kind];
  return (typeof at === "string" ? rows(at) : at).map(([x, y, turn, size = 1]) => (
    <g key={`${x} ${y} ${turn}`} transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <path d={full} fill={dark} />
      <path d={half} fill={light} />
    </g>
  ));
}

export const Line = ({ d, c = DARK, w = 3 }: { d: string; c?: string; w?: number }) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);

const dots = (at: string, r: number, c: string) => (
  <path
    d={rows(at)
      .map(([x, y]) => `M${x} ${y} h0.01`)
      .join(" ")}
    stroke={c}
    strokeWidth={r * 2}
    strokeLinecap="round"
  />
);

/** Palmeira ao longe, com o pé em 0,0. */
export const Palm = () => (
  <>
    <Line d="M0 0 Q3 -20 0 -40" c={DEEP} w={3.4} />
    <Leaves
      kind="lamina"
      at="0 -39 -108 0.6, 0 -39 -66 0.6, 0 -39 -24 0.6, 0 -39 14 0.6, 0 -39 52 0.6, 0 -39 88 0.6"
      dark={DEEP}
      light={DARK}
    />
  </>
);

/** Copa de árvore em tufos: sombra, corpo e luz. */
const crown = (at: string, c: readonly string[]) =>
  rows("0 0 1, -1.6 -2.4 0.84, -3.6 -5 0.5").map(([dx = 0, dy = 0, k = 1], i) => (
    <g key={c[i]} fill={c[i]}>
      {rows(at).map(([x = 0, y = 0, r = 0]) => (
        <circle key={`${x} ${y}`} cx={x + dx} cy={y + dy} r={round1(r * k)} />
      ))}
    </g>
  ));

interface At {
  x: number;
  y: number;
}
/** Vaso de barro com a boca em y = 0. */
const Pot = ({
  x,
  y,
  w = 15,
  h = 24,
  c = CLAY,
  d = CLAY2,
  soil = SOIL[3],
}: At & { w?: number; h?: number; c?: string; d?: string; soil?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d={`M${-w} 0 H${w} L${w * 0.72} ${h} H${-w * 0.72} Z`} fill={d} />
    <path d={`M${-w} 0 H${w * 0.25} L${w * 0.1} ${h} H${-w * 0.72} Z`} fill={c} />
    <path d={`M${-w - 2} -4 H${w + 2} V3 H${-w - 2} Z`} fill={c} />
    <path d={`M${-w + 1} -4 H${w - 1} V-1.6 H${-w + 1} Z`} fill={soil} />
  </g>
);

export const SEEDS = [
  "M-7 -1 C-7 -7 1 -7 5 -4 C9 -1 8 6 3 5 C0 4 0 2 -3 3 C-6 4 -7 2 -7 -1 Z",
  "M0 -6 C5 -6 6 -1 5 2 C4 6 -4 6 -5 2 C-6 -1 -5 -6 0 -6 Z",
  "M0 -7 C2 -4 6 -1 5 3 C4 6 -4 6 -5 3 C-6 -1 -2 -4 0 -7 Z",
  "M-8 0 C-5 -6 5 -6 8 0 C5 6 -5 6 -8 0 Z",
] as const;

export function Seed({ x, y, form, c, turn = 0 }: At & { form: number; c: string; turn?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn})`}>
      <path
        d={SEEDS[form % SEEDS.length]}
        fill={c}
        stroke={INK}
        strokeOpacity="0.45"
        strokeWidth="1.4"
      />
      <path
        d="M-3.4 -1.4 Q-1.6 -3.8 1.4 -3.4"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.75"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Frasco com rolha e etiqueta, com o pé em 0,0. */
export function Jar({ x, y, s = 1, c = STRAW }: At & { s?: number; c?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path
        d="M-8 -20 C-11 -18 -11 -16 -11 -13 V-3 Q-11 0 -8 0 H8 Q11 0 11 -3 V-13 C11 -16 11 -18 8 -20 Z"
        fill="#cfe3d2"
        fillOpacity="0.5"
      />
      <path d="M-11 -7 H11 V-3 Q11 0 8 0 H-8 Q-11 0 -11 -3 Z" fill={c} />
      <path
        d="M-8 -20 C-11 -18 -11 -16 -11 -13 V-3"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.8"
        strokeWidth="1.6"
      />
      <path d="M-7 -25 H7 V-19 H-7 Z" fill={WOOD} />
      <path d="M-6 -15 H8 V-6 H-6 Z" fill={CREAM} />
      <path d="M-3 -12 H5 M-3 -9 H2" stroke={CLAY2} strokeWidth="1.5" />
    </g>
  );
}

/** Folhas em leque, como as do buriti. */
const fan = (turn: number, x: number, y: number, r: number) => {
  const pts = range(9).map((i) => {
    const a = ((turn - 90 + (i - 4) * 17) * Math.PI) / 180;
    const k = i % 2 ? r * 0.7 : r;
    return `${round1(x + Math.cos(a) * k)} ${round1(y + Math.sin(a) * k)}`;
  });
  return `M${x} ${y} L${pts.join(" L")} Z`;
};

const flower = (x: number, y: number, r: number, c: string, eye = GOLD, petals = 5) => (
  <g key={`${x} ${y}`} transform={`translate(${x} ${y})`}>
    {range(petals).map((i) => (
      <ellipse
        key={i}
        cy={-r * 0.62}
        rx={r * 0.42}
        ry={r * 0.62}
        fill={c}
        transform={`rotate(${(i * 360) / petals})`}
      />
    ))}
    <circle r={r * 0.3} fill={eye} />
  </g>
);

const corn = (x: number, h: number) => (
  <g key={x} transform={`translate(${x} 14)`}>
    <Line d={`M0 0 V${-h}`} c={GREEN} w={4} />
    <Leaves
      kind="lamina"
      at={[
        [0, -8, 34, 0.72],
        [0, -h * 0.4, -62, 0.7],
        [0, -h * 0.55, 30, 0.76],
        [0, -h * 0.78, -48, 0.6],
      ]}
    />
    <Line
      d={`M0 ${-h} V${-h - 9} M0 ${-h - 2} L-6 ${-h - 8} M0 ${-h - 2} L6 ${-h - 8}`}
      c={STRAW}
      w={2.2}
    />
    <g transform={`translate(4 ${round1(-h * 0.42)}) rotate(16)`}>
      <path d="M-5 0 C-6 -10 -3 -17 0 -19 C3 -17 6 -10 5 0 Z" fill={GOLD} />
      <path
        d="M-5 2 C-8 -6 -6 -10 -4 -12 C-3 -6 0 -2 0 2 Z M5 2 C8 -6 6 -10 4 -12 C3 -6 0 -2 0 2 Z"
        fill={LIGHT}
      />
    </g>
  </g>
);

const pineapple = (x: number) => (
  <g key={x} transform={`translate(${x} 12)`}>
    <Leaves kind="lamina" at="-5 2 -74 0.72, 5 2 62 0.72, -3 2 -48 0.6, 3 2 36 0.6" />
    <Leaves
      kind="lamina"
      at="-3 -25 -46 0.5, 3 -25 26 0.5, -1 -26 -10 0.62"
      light={LIGHT}
      dark={GREEN}
    />
    <path
      d="M-10 -8 C-10 -22 -6 -28 0 -28 C6 -28 10 -22 10 -8 C10 0 6 3 0 3 C-6 3 -10 0 -10 -8 Z"
      fill="#e08a2c"
    />
    <path
      d="M-10 -8 C-10 -22 -6 -28 0 -28 C-3 -20 -4 -8 -2 3 C-7 3 -10 0 -10 -8 Z"
      fill="#f6b13f"
    />
    <path
      d="M-8 -18 L6 0 M-3 -26 L10 -8 M-10 -8 L0 3 M8 -18 L-6 0 M3 -26 L-10 -8 M10 -8 L0 3"
      stroke="#a85a1c"
      strokeWidth="1.3"
    />
  </g>
);

const banana = (x: number, h: number, s: number) => (
  <g key={x} transform={`translate(${x} 14)`}>
    <Leaves
      kind="larga"
      at={[
        [0, -h, -84, s],
        [0, -h, 52, s],
        [0, -h, -46, s * 1.05],
        [0, -h, 18, s * 1.02],
        [0, -h, -16, s * 1.05],
      ]}
      light={LIGHT}
      dark={GREEN}
    />
    <path d={`M${-4 * s - 1} 0 L${-2.4 * s} ${-h} H${2.4 * s} L${4 * s + 1} 0 Z`} fill="#9aa84a" />
    <path d={`M0 0 V${-h} H${2.4 * s} L${4 * s + 1} 0 Z`} fill="#6f7d33" />
  </g>
);

export interface Plant {
  /** Contorno do canteiro. */
  bed: number;
  /** O que já está ali antes de plantar: atrás e na frente da planta. */
  back?: ReactNode;
  front?: ReactNode;
  /** Onde estão as sementes, de onde sai o broto, e a cor delas. */
  seeds: string;
  sprouts?: string;
  form: number;
  c: string;
  grown: ReactNode;
  /** O que a planta adulta guarda debaixo da terra. */
  under?: ReactNode;
  /** A semente está num vaso: o broto sai da boca, sem raiz no corte. */
  pot?: boolean;
  jar?: readonly [x: number, y: number];
}

const carrot = (x: number) => (
  <path
    key={x}
    d={`M${x - 5} 23 H${x + 5} C${x + 5} 34 ${x + 1} 42 ${x} 46 C${x - 1} 42 ${x - 5} 34 ${x - 5} 23 Z M${x - 5} 29 h4 M${x + 1} 34 h3`}
    fill="#f08a3a"
    stroke="#c4602a"
    strokeWidth="1.2"
  />
);
/** Folha de mandioca: dedos largos e caídos. */
const hand = (x: number, y: number, s: number) => (
  <Leaves
    key={x}
    at={[-126, 126, -78, 78, -28, 28].map((t): Spot => [x, y, t, s])}
    light={LIGHT}
    dark={GREEN}
  />
);

export const PLANTS: readonly Plant[] = [
  {
    // feijão no copo de barro
    bed: 0,
    front: (
      <>
        <Pot x={0} y={-14} w={18} h={32} />
        <path d="M-11 -8 H11 L8 12 Q0 16 -8 12 Z" fill={SOIL[3]} />
        <path d="M-11 -8 H11 L10.4 -4 H-10.4 Z" fill={SOIL[1]} />
      </>
    ),
    seeds: "0 4",
    sprouts: "0 -16",
    form: 0,
    c: "#e9c9a0",
    grown: (
      <>
        <Line d="M3 -16 V-58" c={WOOD} w={3} />
        <Line
          d="M0 -16 C12 -22 12 -28 3 -31 C-7 -35 -5 -41 3 -44 C11 -47 10 -53 4 -56"
          c={GREEN}
          w={2.8}
        />
        <Leaves
          kind="coracao"
          at="8 -23 84 0.8, -4 -34 -72 0.9, 9 -43 62 0.8, 0 -47 -52 0.74, 4 -54 12 0.62"
          light={LIGHT}
          dark={GREEN}
        />
        <Line d="M-8 -29 C-17 -26 -19 -18 -18 -9 M12 -39 C23 -37 26 -28 25 -18" c={DARK} w={6} />
        <Line d="M-8 -29 C-17 -26 -19 -18 -18 -9 M12 -39 C23 -37 26 -28 25 -18" c={LIGHT} w={3.4} />
      </>
    ),
    jar: [38, 22],
  },
  {
    // maracujá: duas estacas, e as pontas se juntam
    bed: 1,
    back: (
      <>
        <Line d="M-38 16 V-38 M38 16 V-38" c={WOOD2} w={5} />
        <Line d="M-39 16 V-38 M37 16 V-38" c={WOOD} w={2.6} />
        <Line d="M-38 -34 Q0 -24 38 -34" c={STRAW} w={1.8} />
      </>
    ),
    seeds: "-24 33, 24 33",
    sprouts: "-24 14, 24 14",
    form: 3,
    c: "#5b3a4a",
    grown: (
      <>
        <Line
          d="M-24 14 C-46 4 -28 -10 -40 -20 C-44 -30 -30 -40 -18 -32 C-10 -27 -6 -30 0 -31 M24 14 C46 4 28 -10 40 -20 C44 -30 30 -40 18 -32 C10 -27 6 -30 0 -31"
          c={GREEN}
        />
        <Leaves
          kind="trevo"
          at="-40 -4 -70 0.72, -38 -26 -40 0.8, -24 -35 -8 0.8, 40 -4 70 0.72, 38 -26 40 0.8, 24 -35 8 0.8, -31 6 60 0.6, 31 6 -60 0.6"
        />
        {rows("-17 -17, 17 -16").map(([x = 0, y = 0]) => (
          <g key={x} transform={`translate(${x} ${y})`}>
            <Line d="M0 -8 V-15" w={1.8} />
            <ellipse rx="8" ry="9" fill="#d9902a" />
            <ellipse cx="-2" cy="-2" rx="5" ry="6" fill={GOLD} />
          </g>
        ))}
        {flower(0, -33, 17, "#efe3ff", "#6d3f9a", 9)}
      </>
    ),
    jar: [0, 20],
  },
  {
    // milho em leira
    bed: 2,
    front: (
      <path d="M-44 16 Q-29 4 -14 16 Z M-15 16 Q0 4 15 16 Z M14 16 Q29 4 44 16 Z" fill={SOIL[1]} />
    ),
    seeds: "-28 31, 0 35, 28 31",
    sprouts: "-28 10, 0 10, 28 10",
    form: 2,
    c: GOLD,
    grown: [corn(-28, 46), corn(28, 48), corn(0, 58)],
    jar: [50, 24],
  },
  {
    // mandioca: o que interessa está embaixo
    bed: 0,
    seeds: "0 36",
    form: 3,
    c: "#caa67a",
    under: (
      <g stroke={CLAY2} strokeWidth="1.2">
        {rows("-9 24 62, 9 24 -62, -3 26 22, 4 26 -20").map(([x = 0, y = 0, t = 0]) => (
          <path
            key={x}
            transform={`translate(${x} ${y}) rotate(${t})`}
            d="M-3 0 C-7 8 -6 20 0 27 C6 20 7 8 3 0 Z"
            fill="#d79a6e"
          />
        ))}
      </g>
    ),
    grown: (
      <>
        <Line
          d="M-4 16 C-6 -2 -14 -10 -18 -22 M4 16 C4 -4 14 -14 18 -30 M0 8 C0 -14 -1 -26 -2 -40"
          c={WOOD}
          w={4}
        />
        {hand(-28, -22, 0.82)}
        {hand(28, -29, 0.82)}
        {hand(-1, -40, 0.86)}
      </>
    ),
    jar: [46, 22],
  },
  {
    // corte com camadas, formigas e raiz funda
    bed: 3,
    seeds: "0 48",
    form: 1,
    c: "#f3dfb6",
    under: <Line d="M0 18 C-3 28 3 38 0 54 M-1 28 L-14 35 M1 36 L13 42" c={STRAW} w={2.6} />,
    grown: (
      <>
        <Line d="M0 18 C-3 4 3 -6 0 -18 M0 -4 L-14 -16 M0 -8 L13 -20" c={WOOD2} w={5.4} />
        {crown("-18 -24 15, 18 -26 15, 0 -38 18, -2 -22 14", [DEEP, DARK, GREEN])}
        {dots("-20 -30, -6 -46, 8 -34, 20 -33, -8 -24, 16 -20", 2.2, CREAM)}
      </>
    ),
    jar: [-42, 20],
  },
  {
    // buriti, com o caminho marcado até o cacho
    bed: 0,
    back: (
      <>
        <Line d="M-30 18 L-18 -40 M-19 20 L-7 -38" c={WOOD} w={3.2} />
        <Line
          d="M-28 8 L-17 10 M-26 -2 L-15 0 M-24 -12 L-13 -10 M-22 -22 L-11 -20 M-20 -32 L-9 -30"
          c={STRAW}
          w={3}
        />
      </>
    ),
    seeds: "0 36",
    form: 1,
    c: "#a8432b",
    grown: (
      <>
        {rows("-108 27, 108 27, -66 30, 66 30, 0 28").map(([t = 0, r = 0], i) => {
          const a = ((t - 90) * Math.PI) / 180;
          return (
            <path
              key={t}
              d={fan(t, round1(6 + Math.cos(a) * 11), round1(-30 + Math.sin(a) * 9), r)}
              fill={["#3d5a26", "#3d5a26", GREEN, GREEN, LIGHT][i]}
              stroke={DEEP}
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
          );
        })}
        <path d="M0 18 L3 -32 H10 L13 18 Z" fill={WOOD2} />
        <path d="M0 18 L3 -32 H6.4 L6 18 Z" fill={WOOD} />
        <Line d="M2 8 H11 M2.4 -2 H10.6 M3 -12 H10.4 M3.4 -22 H10" c={INK} w={1.4} />
        <Line d="M9 -28 C20 -28 22 -22 22 -14" c={GOLD} w={2.4} />
        {dots("19 -12, 25 -11, 22 -6, 18 -5, 26 -4, 22 1", 3.8, "#a8432b")}
      </>
    ),
    jar: [42, 22],
  },
  {
    // pimenteira e a fila
    bed: 1,
    back: (
      <>
        <path
          d="M-52 4 C-52 -4 -46 -6 -40 -6 H38 C46 -6 50 -2 50 4 C50 10 46 12 40 12 H-42 C-48 12 -52 10 -52 4 Z"
          fill={WOOD2}
        />
        <path d="M-46 -5 H36 C44 -5 46 -1 40 0 H-44 C-50 0 -50 -4 -46 -5 Z" fill={WOOD} />
        <ellipse cx="43" cy="3" rx="7" ry="8.6" fill={STRAW} />
        <ellipse cx="43" cy="3" rx="3.6" ry="4.6" fill="none" stroke={WOOD} strokeWidth="1.6" />
      </>
    ),
    front: (
      <>
        <g transform="translate(-45 -7)">
          <path d="M-7 0 H9 C12 -1 12 -6 9 -8 L7 -3 H-4 Z" fill={STRAW} />
          <circle cx="0" cy="-6" r="6" fill={CLAY} />
          <path d="M-3 -6 a3 3 0 1 1 3 3" fill="none" stroke={CLAY2} strokeWidth="1.6" />
          <Line d="M9 -8 L8 -12 M10 -8 L12 -11" c={STRAW} w={1.4} />
        </g>
        <g transform="translate(31 -7)">
          <path d="M-9 -4 C-7 -14 6 -14 8 -6 L16 -9 C13 0 4 2 -3 1 Z" fill="#7fb4b8" />
          <path d="M-9 -4 L-14 -6 L-8 -9 Z" fill={GOLD} />
          <circle cx="-4" cy="-8" r="1.4" fill={INK} />
        </g>
      </>
    ),
    seeds: "0 35",
    form: 1,
    c: "#f6cf8a",
    grown: (
      <>
        <Line d="M2 16 V-14 M2 0 L-10 -14 M2 -2 L15 -16" c={DARK} w={4} />
        <Leaves at="-6 -12 -76 0.9, 10 -12 76 0.9, -8 -18 -44 1.05, 12 -18 46 1.05, -4 -26 -16 1.1, 8 -26 20 1.1, 2 -12 2 1.1" />
        {rows("-16 -24 -18, -3 -36 -8, 12 -35 10, 22 -22 24, 2 -18 4").map(
          ([x = 0, y = 0, t = 0]) => (
            <g key={x} transform={`translate(${x} ${y}) rotate(${t})`}>
              <path d="M-4 0 C-6 -9 -2 -16 5 -21 C5 -13 6 -6 4 0 Z" fill={RED} />
              <path
                d="M-2 -3 C-3 -9 -1 -13 2 -16"
                fill="none"
                stroke="#ffb08a"
                strokeWidth="1.5"
                strokeLinecap="round"
              />
              <path d="M-4.6 2 Q0 -5 4.6 2 Z" fill={LIGHT} />
            </g>
          ),
        )}
      </>
    ),
    jar: [42, 27],
  },
  {
    // horta com regador, régua de chuva e mourão
    bed: 2,
    back: (
      <>
        <path d="M34 16 V-44 L40 -50 L46 -44 V16 Z" fill={WOOD2} />
        <path d="M34 16 V-44 L40 -50 V16 Z" fill={WOOD} />
        <path d="M18 -42 H30 V-8 Q24 -3 18 -8 Z" fill="#cfe3d2" fillOpacity="0.55" />
        <path d="M18 -24 H30 V-8 Q24 -3 18 -8 Z" fill="#63b4c9" />
        <Line
          d="M18 -36 H23 M18 -30 H21 M18 -24 H23 M18 -18 H21 M18 -12 H23 M30 -34 H36 M30 -16 H36"
          c={CREAM}
          w={1.7}
        />
      </>
    ),
    front: (
      <g transform="translate(-40 14)">
        <path d="M-9 -20 C-20 -20 -20 -4 -9 -4" fill="none" stroke="#a9bdb2" strokeWidth="3.2" />
        <path d="M8 -6 L22 -20 L25 -17 L11 0 Z" fill="#a9bdb2" />
        <path d="M18 -23 L28 -14 L26 -12 L16 -21 Z" fill={CREAM} />
        <path d="M-10 -22 H10 L12 2 H-12 Z" fill="#7f978c" />
        <path d="M-10 -22 H0 L-1 2 H-12 Z" fill="#c4d3c9" />
      </g>
    ),
    seeds: "-12 34, 4 36, 20 34",
    sprouts: "-12 14, 4 14, 20 14",
    form: 2,
    c: "#d8b27a",
    under: [-14, 20].map(carrot),
    grown: (
      <>
        <Line
          d="M-14 22 V6 M-14 18 L-20 6 M-14 18 L-8 6 M20 22 V6 M20 18 L14 6 M20 18 L26 6"
          c={LIGHT}
          w={3}
        />
        <g transform="translate(3 14) scale(1.35)">
          <Leaves at="-2 2 -80 0.8, 2 2 80 0.8, -1 2 -44 0.84, 1 2 44 0.84" />
          <circle cy="-7" r="9" fill={GREEN} />
          <path d="M-9 -7 C-9 -20 7 -20 8 -9 C2 -14 -4 -13 -9 -7 Z" fill={LIGHT} />
          <path
            d="M0 1 V-8 M0 -4 L-5 -8 M0 -3 L5 -7"
            stroke={DARK}
            strokeWidth="1.3"
            strokeLinecap="round"
          />
        </g>
      </>
    ),
    jar: [54, 24],
  },
  {
    // dois canteiros iguais, um coberto de palha
    bed: 4,
    seeds: "-29 32, 29 32",
    sprouts: "-29 12, 29 12",
    form: 2,
    c: "#e8b25a",
    front: (
      <>
        <path d="M7 18 C10 5 20 3 29 3 C40 3 49 7 52 18 Q30 27 7 18 Z" fill="#d6b06a" />
        <Line
          d="M12 15 L23 7 M18 18 L31 6 M27 19 L20 9 M34 19 L43 8 M40 18 L33 7 M47 15 L38 6 M24 13 H37"
          c={STRAW}
          w={2}
        />
      </>
    ),
    grown: [pineapple(-29), pineapple(29)],
    jar: [0, 24],
  },
  {
    // bananeira e os filhotes, na beira do brejo
    bed: 1,
    back: (
      <>
        <path d="M22 14 C22 6 36 4 46 6 C58 8 60 16 52 20 C42 24 22 22 22 14 Z" fill="#3f7f86" />
        <Line
          d="M46 8 C46 -6 48 -12 51 -18 M40 7 C40 -2 38 -8 36 -12 M52 10 C53 0 55 -4 58 -7"
          c={GREEN}
          w={2.4}
        />
        <Line d="M51 -18 V-26" c={WOOD2} w={5} />
      </>
    ),
    seeds: "-6 36",
    sprouts: "-6 14",
    form: 1,
    c: "#8f6a4a",
    under: <path d="M-24 28 C-20 24 8 24 14 28 C12 36 -20 36 -24 28 Z" fill="#a9785a" />,
    grown: (
      <>
        {banana(-34, 16, 0.5)}
        {banana(20, 12, 0.44)}
        {banana(-6, 34, 0.96)}
        <Line d="M-4 -20 C8 -22 13 -16 13 -6" c={GREEN} w={2.6} />
        <Line
          d="M8 -13 C6 -9 6 -6 8 -3 M13 -13 C11 -9 11 -6 13 -3 M18 -13 C17 -9 18 -6 20 -4"
          c={GOLD}
          w={4}
        />
        <path d="M13 4 C9 8 10 13 13 17 C16 13 17 8 13 4 Z" fill="#a33a3a" />
      </>
    ),
    jar: [-50, 27],
  },
  {
    // a muda troca de vaso sem perder a flor
    bed: 1,
    front: (
      <>
        <g transform="translate(-30 -6)">
          <path d="M-13 0 L-9 22 H9 L12 6 L6 9 L3 2 L-3 8 L-7 1 Z" fill={CLAY2} />
          <path d="M-13 0 L-9 22 H0 L-3 8 L-7 1 Z" fill={CLAY} />
          <path d="M14 22 L18 13 L26 20 Z M-22 23 L-16 16 L-12 23 Z" fill={CLAY} />
          <path d="M-8 10 L-3 8 L3 5 L8 9 L7 14 H-7 Z" fill={SOIL[3]} />
        </g>
        <Pot x={18} y={-8} w={19} h={28} c="#e08a5c" />
        <Line d="M3 4 Q18 10 33 3" c={CREAM} w={2.4} />
      </>
    ),
    pot: true,
    seeds: "18 -11",
    sprouts: "18 -10",
    form: 0,
    c: "#f0b08a",
    grown: (
      <>
        <Line d="M18 -10 C16 -22 20 -30 17 -40" c={GREEN} w={3.4} />
        <Leaves
          at="18 -14 -72 0.96, 18 -16 70 0.96, 18 -24 -52 0.8, 18 -26 56 0.8"
          light={LIGHT}
          dark={GREEN}
        />
        {flower(17, -43, 15, "#f2668b", GOLD, 5)}
        <Line d="M-30 2 C-24 -14 -14 -18 -4 -16" c={STRAW} w={1.6} />
      </>
    ),
    jar: [50, 22],
  },
  {
    // mandacaru por dentro da cerca
    bed: 2,
    back: (
      <>
        <path d="M-58 20 L-52 2 L-38 -4 L-26 6 L-24 20 Z" fill="#8d8478" />
        <path d="M-58 20 L-52 2 L-38 -4 L-42 10 L-46 20 Z" fill="#b8ad9c" />
      </>
    ),
    front: (
      <>
        <Line d="M-46 4 L46 1 M-46 14 L46 12" c={WOOD2} w={3.4} />
        {[-42, -14, 14, 42].map((x) => (
          <g key={x}>
            <path d={`M${x - 4} 24 V-8 L${x} -13 L${x + 4} -8 V24 Z`} fill={WOOD2} />
            <path d={`M${x - 4} 24 V-8 L${x} -13 V24 Z`} fill={WOOD} />
          </g>
        ))}
      </>
    ),
    seeds: "0 40",
    form: 1,
    c: "#3a2430",
    grown: (
      <>
        <Line
          d="M0 18 V-46 M0 -8 H-14 Q-22 -8 -22 -17 V-34 M0 -16 H14 Q22 -16 22 -25 V-38"
          c={DARK}
          w={15}
        />
        <Line d="M-3 18 V-46 M-25 -17 V-34 M19 -25 V-38" c={GREEN} w={4} />
        <path
          d="M4 14 V-46 M-18 -16 V-34 M26 -24 V-38"
          stroke={STRAW}
          strokeWidth="1.6"
          strokeDasharray="1.6 5"
        />
        <circle cx="-22" cy="-43" r="4" fill={RED} />
        <circle cx="22" cy="-47" r="3.6" fill={RED} />
        {flower(1, -53, 11, "#fff7ea", GOLD, 7)}
      </>
    ),
    jar: [52, 26],
  },
  {
    // quatro vasos, quatro terras
    bed: 2,
    front: (
      <>
        <Pot x={-41} y={-2} w={11} h={20} c="#7f978c" d="#566b62" soil="#1f1a18" />
        <Pot x={-14} y={2} w={12} h={18} c={STRAW} d="#c79a5c" soil="#e8c78c" />
        <Pot x={14} y={-4} w={11} h={24} />
        <Pot x={41} y={1} w={11.5} h={18} c="#7d6fae" d="#54487f" soil="#a8432b" />
      </>
    ),
    pot: true,
    seeds: "-41 -6, -14 -2, 14 -8, 41 -3",
    sprouts: "-41 -4, -14 0, 14 -6, 41 -1",
    form: 3,
    c: "#cdb8ee",
    grown: (
      <>
        <Leaves
          kind="lamina"
          at="-41 -4 -70 0.66, -41 -4 44 0.66, -41 -4 -36 0.8, -41 -4 12 0.8, -41 -4 -10 0.9"
          light={LIGHT}
          dark={GREEN}
        />
        <circle cx="-14" cy="-11" r="12.4" fill={DARK} />
        <path
          d="M-25 -8 C-26 -20 -18 -24 -13 -23.4 C-18 -16 -19 -8 -17 1 C-22 0 -25 -4 -25 -8 Z"
          fill={GREEN}
        />
        {dots("-20 -14, -13 -16, -7 -12, -15 -8, -9 -4, -21 -5", 1.2, CREAM)}
        {flower(-13, -25, 7, "#ff9e7a")}
        <Line d="M14 -6 V-42" c={GREEN} />
        <Leaves at="14 -6 -44 0.8, 14 -6 42 0.8" />
        <path
          d="M14 -32 C4 -36 4 -46 6 -53 L11 -46 L14 -55 L17 -46 L22 -53 C24 -46 24 -36 14 -32 Z"
          fill={RED}
        />
        <path d="M14 -32 C4 -36 4 -46 6 -53 L11 -46 L14 -55 Z" fill="#ff8a5c" />
        <Line d="M41 0 V-22 M41 0 L33 -20 M41 0 L49 -20" c={GREEN} w={2.4} />
        <Line d="M41 -20 V-38 M33 -18 L30 -32 M49 -18 L52 -32" c="#b7a2ee" w={6} />
      </>
    ),
    jar: [0, 27],
  },
  {
    // ipê florido, com frascos na sombra
    bed: 4,
    back: (
      <>
        <path d="M22 16 H56 V11 H22 Z" fill={WOOD} />
        <path d="M26 16 H30 V25 H26 Z M48 16 H52 V25 H48 Z" fill={WOOD2} />
      </>
    ),
    seeds: "-26 33",
    sprouts: "-22 14",
    form: 3,
    c: "#f7e2a0",
    under: (
      <Line
        d="M-14 22 C-22 28 -30 28 -36 36 M-8 22 C-8 30 -18 34 -16 42 M-4 22 C2 28 10 28 14 30"
        c={WOOD}
        w={3}
      />
    ),
    grown: (
      <>
        <path
          d="M-18 20 C-12 8 -10 -2 -12 -12 L-26 -24 L-22 -27 L-9 -17 L-6 -32 L-1 -32 L0 -16 L16 -26 L19 -23 L3 -8 C1 2 2 12 6 20 Z"
          fill={WOOD2}
        />
        <path d="M-18 20 C-12 8 -10 -2 -12 -12 L-9 -17 C-6 -6 -8 8 -8 20 Z" fill={WOOD} />
        {crown("-30 -28 14, -14 -38 15, 6 -42 16, 24 -30 14, -4 -28 12, 14 -24 9", [
          "#c9861a",
          "#f2ab22",
          "#ffd95e",
        ])}
        <Jar x={34} y={11} s={0.72} c={RED} />
        <Jar x={50} y={11} s={0.62} c="#8f6a4a" />
      </>
    ),
    jar: [-46, 26],
  },
];
