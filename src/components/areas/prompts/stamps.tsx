// Os treze selos do álbum, em viewBox -60 -60 120 120. Cada um tem um formato só dele: contorno
// picotado, fundo impresso e desenho. O mesmo desenho serve vazado: aí o `theme.css` troca a tinta
// por traço, e o que é miudeza (`data-x`) some.
import type { ReactNode } from "react";
import { range } from "@/components/lesson/draw";
import { arc, box, type P, perforated, polygon } from "./perforation";

export const INK = "#16243a";
export const PAPER = "#f6f9fd";
const SHADE = "#c3d3e7";
const LINE = "#8fa6c4";
const LACRE = "#e0523d";
const LACRE_DARK = "#a83526";
const GOLD = "#f2c063";
const STEEL = "#7d96b8";
const SLATE = "#35527a";

export interface Stamp {
  /** Borda picotada. */
  outline: string;
  /** Fundo impresso e desenho. */
  panel: ReactNode;
  art: ReactNode;
  /** Furos internos: par, quadra e bloco. */
  holes?: readonly P[];
  /** Cantoneiras que esperam o selo. */
  mounts: string;
  /** O quanto ficou torto na folha. */
  tilt: number;
  /** Centro do carimbo e para que lado correm as ondas. */
  mark: readonly [number, number, 1 | -1];
  /** Linha da dobra (dois pontos) e o canto que levanta. */
  fold: readonly [P, P, P];
}

/** Cantoneira nas quinas do polígono (todas, ou só as de `only`): um triângulo um pouco para fora. */
function corners(points: readonly P[], leg = 15, only = range(points.length)): string {
  return only
    .map((i) => {
      const [x, y] = points[i] as P;
      const [px, py] = points[(i + points.length - 1) % points.length] as P;
      const [nx, ny] = points[(i + 1) % points.length] as P;
      const [a, b] = [Math.hypot(px - x, py - y), Math.hypot(nx - x, ny - y)];
      const u: P = [(px - x) / a, (py - y) / a];
      const w: P = [(nx - x) / b, (ny - y) / b];
      const o = Math.hypot(u[0] + w[0], u[1] + w[1]) || 1;
      const v: P = [x - ((u[0] + w[0]) / o) * 3.4, y - ((u[1] + w[1]) / o) * 3.4];
      return polygon([
        v,
        [v[0] + w[0] * leg, v[1] + w[1] * leg],
        [v[0] + u[0] * leg, v[1] + u[1] * leg],
      ]);
    })
    .join(" ");
}
/** O mesmo papel de cantoneira numa borda curva. */
const clips = (cx: number, cy: number, rx: number, ry: number, angles: readonly number[]) =>
  angles
    .map((deg) => {
      const at = (d: number, k: number): P => {
        const a = ((deg + d) * Math.PI) / 180;
        return [cx + (rx + k) * Math.cos(a), cy + (ry + k) * Math.sin(a)];
      };
      return polygon([at(-15, 1.5), at(0, 7), at(15, 1.5), at(0, -6)]);
    })
    .join(" ");

const column = (x: number, y0: number, y1: number): P[] =>
  range(Math.round((y1 - y0) / 7)).map((k) => [x, y0 + 3.5 + k * 7]);
const row = (y: number, x0: number, x1: number): P[] =>
  column(y, x0, x1).map(([a, b]) => [b, a] as const);

/** Envelope visto de frente, com a aba desenhada. */
const envelope = (x: number, y: number, w: number, h: number, seal = false) => (
  <g key={`${x}:${y}`}>
    <rect x={x} y={y} width={w} height={h} rx="1.4" fill={PAPER} />
    <path
      d={`M${x} ${y + 0.8} L${x + w / 2} ${y + h * 0.58} L${x + w} ${y + 0.8}`}
      fill="none"
      stroke={LINE}
      strokeWidth="1.8"
    />
    {seal ? <circle cx={x + w / 2} cy={y + h * 0.56} r={h * 0.17} fill={LACRE} /> : null}
  </g>
);

const portrait = box(-39, -51, 39, 51);
const landscape = box(-55, -36, 55, 36);
const half = arc(0, 34, 58, 70, 180, 360);
const square = box(-44, -44, 44, 44);
const arch: P[] = [...arc(0, -13, 39, 39, 180, 360), [39, 51], [-39, 51]];
const diamond: P[] = [
  [0, -57],
  [60, 0],
  [0, 57],
  [-60, 0],
];
const hexagon: P[] = [
  [-31, -48],
  [31, -48],
  [59, 0],
  [31, 48],
  [-31, 48],
  [-59, 0],
];
const pair = box(-60, -35, 60, 35);
const round = arc(0, 0, 49, 49, -90, 270);
const triangle: P[] = [
  [0, -61],
  [64, 47],
  [-64, 47],
];
const octagon: P[] = [
  [-27, -53],
  [27, -53],
  [42, -38],
  [42, 38],
  [27, 53],
  [-27, 53],
  [-42, 38],
  [-42, -38],
];
const sheet = box(-58, -47, 58, 47);
const block = box(-54, -47, 54, 47);

/** Gavetinha do escaninho: vão escuro, o que tem dentro e a etiqueta embaixo. */
const slot = (x: number, y: number, inside: ReactNode, fresh = false) => (
  <g key={`${x}:${y}`} transform={`translate(${x} ${y})`}>
    <rect x="-18" y="-15" width="36" height="20" rx="1.5" fill={SLATE} />
    <path data-x="" d="M-18 -15 h36 v4.4 h-36 Z" fill={INK} />
    {inside}
    <rect
      x={fresh ? -14 : -10}
      y="8"
      width={fresh ? 28 : 20}
      height={fresh ? 8.4 : 6}
      rx="1.4"
      fill={fresh ? LACRE : PAPER}
    />
    {fresh ? <path data-x="" d="M-9 12.2 h18" stroke={PAPER} strokeWidth="2.6" /> : null}
  </g>
);

export const STAMPS: readonly Stamp[] = [
  // 0. em pé: folha em branco e lápis apontado
  {
    outline: perforated(portrait),
    mounts: corners(portrait),
    panel: <rect x="-32" y="-44" width="64" height="88" fill="#8fbdea" />,
    art: (
      <g>
        <path data-x="" d="M-32 24 H32 V44 H-32 Z" fill="#6c9fd3" />
        <g transform="rotate(-6)">
          <path d="M-23 -34 H12 L22 -24 V30 H-23 Z" fill={PAPER} />
          <path d="M12 -34 L22 -24 H12 Z" fill={SHADE} />
        </g>
        <g transform="translate(9 9) rotate(33)">
          <rect x="-5.4" y="-39" width="10.8" height="8" rx="2.6" fill="#ffb9a4" />
          <rect x="-5.4" y="-33" width="10.8" height="5" fill={STEEL} />
          <rect x="-5.4" y="-28" width="10.8" height="42" fill={LACRE} />
          <path data-x="" d="M1.6 -28 h3.8 v42 h-3.8 Z" fill={LACRE_DARK} />
          <path d="M-5.4 14 H5.4 L0 29 Z" fill="#ffe3c9" />
          <path data-x="" d="M-1.9 23.8 H1.9 L0 29 Z" fill={INK} />
        </g>
      </g>
    ),
    tilt: -4,
    mark: [-27, 38, -1],
    fold: [
      [8, -51],
      [39, -17],
      [39, -51],
    ],
  },
  // 1. deitado: envelope com o endereço pela metade
  {
    outline: perforated(landscape),
    mounts: corners(landscape),
    panel: <rect x="-48" y="-29" width="96" height="58" fill="#f6a692" />,
    art: (
      <g transform="rotate(3)">
        <path data-x="" d="M-35 -18 H40 V25 H-35 Z" fill="#c9705d" />
        <rect x="-39" y="-22" width="76" height="44" rx="1.5" fill={PAPER} />
        <rect x="20" y="-17" width="12" height="14" fill={LACRE} />
        <path
          d="M-30 1 H4 M-30 11 H-14"
          fill="none"
          stroke={INK}
          strokeWidth="4.6"
          strokeLinecap="round"
        />
        <path d="M-3 11 H22" fill="none" stroke={LINE} strokeWidth="2.4" strokeDasharray="4 4" />
        <path data-x="" d="M-30 -14 H-14 M-30 -9 H-20" stroke={LINE} strokeWidth="2.2" />
      </g>
    ),
    tilt: 5,
    mark: [-42, -24, -1],
    fold: [
      [24, 36],
      [55, 6],
      [55, 36],
    ],
  },
  // 2. meia-lua: três cartões em leque, o do meio riscado
  {
    outline: perforated(half),
    mounts: `${corners(half, 16, [0, half.length - 1])} ${clips(0, 34, 58, 70, [236, 304])}`,
    panel: <path d={polygon(arc(0, 27, 49, 55, 180, 360))} fill="#63b89f" />,
    art: (
      <g>
        {[-35, 35, 0].map((turn) => (
          <g key={turn} transform={`rotate(${turn} 0 40)`}>
            <path data-x="" d="M-9.5 -17 H14.5 V13.6 H-9.5 Z" fill="#3b8570" />
            <rect x="-12" y="-20" width="24" height="34" rx="2.4" fill={PAPER} />
            {turn ? (
              <path
                data-x=""
                d="M-6.5 -11 H6.5 M-6.5 -5 H6.5 M-6.5 1 H2"
                stroke={LINE}
                strokeWidth="2.6"
              />
            ) : (
              <path
                d="M-7.5 -13 L7.5 9 M7.5 -13 L-7.5 9"
                fill="none"
                stroke={LACRE}
                strokeWidth="4.6"
                strokeLinecap="round"
              />
            )}
          </g>
        ))}
      </g>
    ),
    tilt: -3,
    mark: [36, 25, 1],
    fold: [
      [-58, 4],
      [-26, 34],
      [-58, 34],
    ],
  },
  // 3. quadrado: lupa sobre uma linha sublinhada
  {
    outline: perforated(square),
    mounts: corners(square),
    panel: <rect x="-37" y="-37" width="74" height="74" fill={GOLD} />,
    art: (
      <g>
        <path data-x="" d="M-22 -31 H26 V37 H-22 Z" fill="#c98f35" />
        <rect x="-27" y="-32" width="48" height="66" fill={PAPER} />
        <path data-x="" d="M-20 -23 H13 M-20 23 H4" stroke={LINE} strokeWidth="3.4" />
        <path d="M-20 -9 H-6 M-20 0 H-9" fill="none" stroke={LINE} strokeWidth="3.4" />
        <path d="M17 14 L31 29" fill="none" stroke={INK} strokeWidth="8.6" strokeLinecap="round" />
        <circle cx="6" cy="2" r="18.5" fill={INK} />
        <circle cx="6" cy="2" r="13.8" fill="#dcebfb" />
        <path d="M-3.5 -1 H15.5" fill="none" stroke={INK} strokeWidth="4.8" />
        <path d="M-3.5 7 H15.5" fill="none" stroke={LACRE} strokeWidth="3.8" />
      </g>
    ),
    tilt: 4,
    mark: [28, -33, 1],
    fold: [
      [-44, 12],
      [-12, 44],
      [-44, 44],
    ],
  },
  // 4. arco: balança de carta, com o ponteiro perto do limite
  {
    outline: perforated(arch),
    mounts: `${corners(arch, 15, [arch.length - 2, arch.length - 1])} ${clips(0, -13, 39, 39, [225, 315])}`,
    panel: (
      <path d={polygon([...arc(0, -13, 32, 32, 180, 360), [32, 44], [-32, 44]])} fill="#83b4e6" />
    ),
    art: (
      <g>
        <path data-x="" d="M-32 34 H32 V44 H-32 Z" fill="#5c8fc4" />
        <g transform="rotate(-5 0 -20)">{envelope(-19, -36, 38, 19)}</g>
        <path d="M-27 -16 H27 L23 -10 H-23 Z" fill={PAPER} />
        <path d="M-4 -10 H4 V2 H-4 Z" fill={STEEL} />
        <path d="M-21 36 L-16 -1 H16 L21 36 Z" fill={SLATE} />
        <path d="M-26 34 H26 V40 H-26 Z" fill={INK} />
        <circle cy="17" r="14" fill={PAPER} />
        <path d="M5.6 8 A10.6 10.6 0 0 1 10.4 19" fill="none" stroke={LACRE} strokeWidth="4.6" />
        <path
          data-x=""
          d="M-10.6 17 h4 M-7.6 9.4 l2.8 2.8 M0 6.4 v4"
          stroke={LINE}
          strokeWidth="2"
        />
        <path d="M0 18 L3.4 8" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
        <circle data-x="" cy="18" r="2.8" fill={INK} />
      </g>
    ),
    tilt: -5,
    mark: [22, 38, 1],
    fold: [
      [8, 51],
      [39, 20],
      [39, 51],
    ],
  },
  // 5. losango: pilha de páginas, com uma fita saindo do meio
  {
    outline: perforated(diamond),
    mounts: corners(diamond, 17),
    panel: <path d="M0 -47 L49.5 0 L0 47 L-49.5 0 Z" fill="#b8a2dc" />,
    art: (
      <g>
        <path data-x="" d="M-27 12 L3 30 L36 11 L8 -4 Z" fill="#8f77ba" />
        <path d="M-31 -9 L0 8 V27 L-31 10 Z" fill={SHADE} />
        <path d="M31 -9 L0 8 V27 L31 10 Z" fill="#e2ecf8" />
        <path
          data-x=""
          d="M-31 -4 L0 13 L31 -4 M-31 1 L0 18 L31 1 M-31 6 L0 23 L31 6"
          fill="none"
          stroke={LINE}
          strokeWidth="1.3"
        />
        <path d="M0 -26 L31 -9 L0 8 L-31 -9 Z" fill={PAPER} />
        <path
          data-x=""
          d="M-14 -11 L5 -21 M-7 -7 L12 -17 M0 -3 L10 -8"
          stroke={LINE}
          strokeWidth="2.4"
        />
        <path
          d="M-22 5.4 L-12 10.8 C-15 17 -11 20 -14 29 L-19.5 24 L-25 25 C-21 17 -25 12 -22 5.4 Z"
          fill={LACRE}
        />
      </g>
    ),
    tilt: 3,
    mark: [37, 15, 1],
    fold: [
      [-22, -36],
      [22, -36],
      [0, -57],
    ],
  },
  // 6. hexágono: maço de cartas amarrado com barbante
  {
    outline: perforated(hexagon),
    mounts: corners(hexagon, 13),
    panel: <path d="M-27 -41 H27 L51 0 L27 41 H-27 L-51 0 Z" fill="#5fb9c2" />,
    art: (
      <g>
        <path data-x="" d="M-31 -13 H39 V30 H-31 Z" fill="#35838c" />
        <rect x="-31" y="-29" width="66" height="40" rx="1.5" fill={SHADE} />
        <rect x="-33" y="-23" width="66" height="40" rx="1.5" fill="#e2ecf8" />
        {envelope(-36, -16, 70, 42)}
        <path d="M-36 6 H34 M-1 -29 V26" fill="none" stroke={LACRE} strokeWidth="4" />
        <path
          d="M-1 6 C-14 -10 -24 0 -1 6 C12 -10 23 0 -1 6 M-1 6 L-10 18 M-1 6 L9 18"
          fill="none"
          stroke={LACRE_DARK}
          strokeWidth="3.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    ),
    tilt: -3,
    mark: [33, 34, 1],
    fold: [
      [-46, -22],
      [-9, -48],
      [-31, -48],
    ],
  },
  // 7. par: uma moldura pequena ao lado de uma concha
  {
    outline: perforated(pair),
    mounts: corners(pair),
    holes: column(0, -35, 35),
    panel: (
      <g>
        <rect x="-53" y="-28" width="47" height="56" fill="#63b89f" />
        <rect x="6" y="-28" width="47" height="56" fill="#f6a692" />
      </g>
    ),
    art: (
      <g>
        <path data-x="" d="M-43 -18 H-11 V23 H-43 Z" fill="#3b8570" />
        <rect x="-46" y="-21" width="33" height="41" rx="1.5" fill={GOLD} />
        <rect x="-40" y="-15" width="21" height="29" fill="#dcebfb" />
        <path d="M-40 14 V5 L-33 -3 L-28 3 L-25 0 L-19 6 V14 Z" fill={SLATE} />
        <circle data-x="" cx="-25" cy="-8" r="3.2" fill={LACRE} />
        <path data-x="" d="M14 23 Q30 28 47 23 L44 18 H17 Z" fill="#c9705d" />
        <path
          d="M23 21 L25 14 C16 9 10 2 9.6 -6 C11 -11 15 -11 17 -9 C17 -15 22 -18 25 -14.6 C27 -19.6 32 -19.6 34 -14.6 C37 -18 42 -15 42 -9 C44 -11 48.6 -11 49.4 -6 C49 2 43 9 34 14 L36 21 Z"
          fill={PAPER}
        />
        <path
          d="M27.4 13 L17.6 -7 M28.8 13 L25.2 -12 M30.2 13 L33.8 -12 M31.6 13 L41.4 -7"
          fill="none"
          stroke={LINE}
          strokeWidth="2"
          strokeLinecap="round"
        />
      </g>
    ),
    tilt: 4,
    mark: [-48, 25, -1],
    fold: [
      [28, -35],
      [60, -6],
      [60, -35],
    ],
  },
  // 8. redondo: tecla de máquina de escrever com um til
  {
    outline: perforated(round.slice(0, -1)),
    mounts: clips(0, 0, 49, 49, [45, 135, 225, 315]),
    panel: <circle r="41" fill={GOLD} />,
    art: (
      <g>
        <path data-x="" d="M-7 26 H7 V40 Q0 41.4 -7 40 Z" fill="#a8762a" />
        <circle data-x="" cx="2.5" cy="4.5" r="29.5" fill="#c98f35" />
        <circle r="29.5" fill={PAPER} />
        <circle r="24.5" fill={INK} />
        <path
          data-x=""
          d="M-17.4 -8 A19 19 0 0 1 -4 -18.6"
          fill="none"
          stroke={STEEL}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        <path
          d="M-14 5.6 C-11.6 -7.4 -4 -7.4 0 -1 C4 5.4 11.6 5.4 14 -7.4"
          fill="none"
          stroke={PAPER}
          strokeWidth="6.4"
          strokeLinecap="round"
        />
      </g>
    ),
    tilt: -7,
    mark: [33, 33, 1],
    fold: [
      [-46, -17],
      [-10, -48],
      [-38, -40],
    ],
  },
  // 9. triângulo: duas cartas numa gangorra
  {
    outline: perforated(triangle),
    mounts: corners(triangle, 18),
    panel: <path d="M0 -46 L51.5 40 H-51.5 Z" fill="#8fbdea" />,
    art: (
      <g>
        <path data-x="" d="M-51.5 40 L-46 31 H46 L51.5 40 Z" fill="#6c9fd3" />
        <path d="M0 18 L11 37 H-11 Z" fill={SLATE} />
        <path d="M0 17 V-20" fill="none" stroke={SLATE} strokeWidth="3" />
        <path
          data-x=""
          d="M-9 -17 A20 20 0 0 1 9 -17"
          fill="none"
          stroke={PAPER}
          strokeWidth="2.6"
        />
        <g transform="rotate(-11 0 18)">
          {envelope(-29, 2, 23, 14)}
          {envelope(6, 2, 23, 14, true)}
          <rect x="-34" y="15.5" width="68" height="5" rx="2" fill={INK} />
        </g>
        <circle cy="18" r="4" fill={GOLD} />
      </g>
    ),
    tilt: 2,
    mark: [-45, 36, -1],
    fold: [
      [24, 47],
      [47, 18],
      [64, 47],
    ],
  },
  // 10. oitavado: carimbo de data com rodinhas que giram
  {
    outline: perforated(octagon),
    mounts: corners(octagon, 10),
    panel: <path d="M-24 -46 H24 L35 -35 V35 L24 46 H-24 L-35 35 V-35 Z" fill="#f6a692" />,
    art: (
      <g>
        <path data-x="" d="M-35 30 H35 V35 L24 46 H-24 L-35 35 Z" fill="#d98270" />
        <path d="M-6 -22 L-8 -12 H8 L6 -22 Z" fill={INK} />
        <ellipse cy="-30" rx="13" ry="11" fill={LACRE} />
        <path
          data-x=""
          d="M-8 -34 Q-5 -38.4 1 -38.4"
          fill="none"
          stroke="#ffd3c7"
          strokeWidth="2.8"
          strokeLinecap="round"
        />
        <path d="M-25 -13 H25 V24 H-25 Z" fill={SLATE} />
        {[-15, 0, 15].map((x, i) => (
          <g key={x}>
            <rect x={x - 6} y="-10" width="12" height="31" rx="2" fill={PAPER} />
            <path
              data-x=""
              d={`M${x - 6} -4 h12 M${x - 6} 15 h12`}
              stroke={LINE}
              strokeWidth="1.6"
            />
            <path
              d={
                [
                  "M-3 1.6 q0 -2.6 3 -2.6 q3 0 3 3 q0 3 -6 8 h6",
                  "M-3 -1 h6 l-4 11",
                  "M-3 10 q6 0 6 -5.4 q0 -5.6 -3 -5.6 q-3 0 -3 3.2 q0 3 3 3 q3 0 3 -3",
                ][i]
              }
              transform={`translate(${x} 1)`}
              fill="none"
              stroke={LACRE}
              strokeWidth="2.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </g>
        ))}
        <path d="M-32 0 h7 v11 h-7 Z M25 0 h7 v11 h-7 Z" fill={STEEL} />
        <path
          data-x=""
          d="M-32 3.6 h7 M-32 7.4 h7 M25 3.6 h7 M25 7.4 h7"
          stroke={INK}
          strokeWidth="1.4"
        />
        <path d="M-28 24 H28 V32 H-28 Z" fill={INK} />
      </g>
    ),
    tilt: -4,
    mark: [29, -40, 1],
    fold: [
      [-42, 16],
      [-6, 53],
      [-42, 53],
    ],
  },
  // 11. bloco: uma carta dentro de outra, vista contra a luz
  {
    outline: polygon(sheet),
    mounts: corners(sheet, 16),
    holes: [
      ...row(-33, -43, 43),
      ...row(33, -43, 43),
      ...column(-43, -33, 33),
      ...column(43, -33, 33),
    ],
    panel: <path d={polygon(box(-38, -28, 38, 28))} fill="#2f4f7d" />,
    art: (
      <g>
        <circle data-x="" cy="0" r="27" fill="#5d86bd" />
        <circle data-x="" cy="0" r="20" fill="#ffe2a0" />
        <rect x="-31" y="-20" width="62" height="40" rx="1.5" fill="#fff3d3" fillOpacity="0.62" />
        <path
          d="M-31 -19.4 L0 5 L31 -19.4 M-31 20 L-10 -2 M31 20 L10 -2"
          fill="none"
          stroke={INK}
          strokeOpacity="0.5"
          strokeWidth="1.8"
        />
        <g transform="rotate(-7)">
          <rect x="-18" y="-9" width="36" height="23" rx="1.2" fill="#c98f35" />
          <path d="M-18 -8.6 L0 5 L18 -8.6" fill="none" stroke={PAPER} strokeWidth="2.2" />
          <circle cy="4" r="4.6" fill={LACRE} />
        </g>
      </g>
    ),
    tilt: 3,
    mark: [-46, 35, -1],
    fold: [
      [24, -47],
      [58, -14],
      [58, -47],
    ],
  },
  // 12. quadra: escaninho de parede com etiquetas, uma delas nova
  {
    outline: perforated(block),
    mounts: corners(block),
    holes: [...column(0, -47, 47), ...row(0, -54, 54)],
    panel: (
      <path
        d={[box(-47, -40, -5, -5), box(5, -40, 47, -5), box(-47, 5, -5, 40), box(5, 5, 47, 40)]
          .map(polygon)
          .join(" ")}
        fill="#8fbdea"
      />
    ),
    art: (
      <g>
        {slot(
          -26,
          -23.5,
          <path d="M-12 5 L-14 -8 L-3 -9.6 L-1 5 Z M0 5 V-6 H11 V5 Z" fill={PAPER} />,
        )}
        {slot(26, -23.5, <path d="M-13 5 V-2 H13 V5 Z" fill={SHADE} />)}
        {slot(-26, 21.5, null)}
        {slot(26, 21.5, <path d="M-7 5 L-9.6 -9 L8 -10.6 L10 5 Z" fill={GOLD} />, true)}
      </g>
    ),
    tilt: -3,
    mark: [43, -36, 1],
    fold: [
      [22, -47],
      [54, -14],
      [54, -47],
    ],
  },
];
