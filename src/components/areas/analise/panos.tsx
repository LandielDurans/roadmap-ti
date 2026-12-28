// Os catorze panos da casa. Cada um tem o apoio que já estava no pátio (muro, bambu, janela, tina,
// galho), o contorno e o desenho. Medidas em -60 a 60; o pé do apoio fica perto de y = 52.
import type { ReactNode } from "react";
import { range, round1 } from "@/components/lesson/draw";
import { noise } from "@/components/map/geometry";

export const INK = "#2a1626";
export const LINEN = "#f2dcb3";
export const CREAM = "#fff3dc";
export const RUST = "#ff9b6a";
export const RED = "#e2604a";
export const LIME = "#87f53d";
export const LEAF = "#6f9a45";
export const LEAF2 = "#3f6438";
export const PINK = "#ffa8c0";
export const SKY = "#8ecbff";
export const TEAL = "#7fe3cf";
export const LILAC = "#d9b3ff";
export const GOLD = "#ffd27a";
export const PLUM = "#6b2f5c";
export const NAVY = "#2f4f86";
export const PINE = "#1f6b62";
export const WOOD = "#b9794a";
export const WOOD2 = "#7a4a30";
export const BAMBOO = "#d8b25e";
export const BAMBOO2 = "#9c7436";
export const WALL = "#dba68c";
export const WALL2 = "#a86f72";

export const P = ({ d, c, o }: { d: string; c: string; o?: number }) => (
  <path d={d} fill={c} fillOpacity={o} />
);
export const S = ({ d, c, w = 3, o }: { d: string; c: string; w?: number; o?: number }) => (
  <path
    d={d}
    fill="none"
    stroke={c}
    strokeWidth={w}
    strokeOpacity={o}
    strokeLinecap="round"
    strokeLinejoin="round"
  />
);
const box = (x: number, y: number, w: number, h: number) =>
  `M${round1(x)} ${round1(y)} h${round1(w)} v${round1(h)} h${round1(-w)} Z`;
const dot = (x: number, y: number, r: number) =>
  `M${round1(x - r)} ${round1(y)} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
const rhomb = (x: number, y: number, a: number, b: number) =>
  `M${x} ${y - b} L${x + a} ${y} L${x} ${y + b} L${x - a} ${y} Z`;

/** Vara de bambu, em pé ou deitada, com os nós. */
export function Bamboo({ d, w = 5 }: { d: string; w?: number }) {
  return (
    <>
      <S d={d} c={BAMBOO2} w={w} />
      <S d={d} c={BAMBOO} w={w * 0.5} />
      <path d={d} stroke={BAMBOO2} strokeWidth={w} strokeDasharray="1.4 17" strokeDashoffset="-9" />
    </>
  );
}

/** Muro baixo caiado, com telha em cima. Topo em `y`. */
export const Wall = ({ x, y, w, h }: { x: number; y: number; w: number; h: number }) => (
  <>
    <P d={box(x, y, w, h)} c={WALL} />
    <P d={box(x + w * 0.62, y, w * 0.38, h)} c={WALL2} o={0.55} />
    <P d={box(x, y + h - 7, w, 7)} c={WALL2} />
    <path d={`M${x - 3} ${y} h${w + 6}`} stroke="#b9573f" strokeWidth="9" strokeLinecap="round" />
    <path
      d={`M${x} ${y - 2} h${w}`}
      stroke="#e98a63"
      strokeWidth="5"
      strokeLinecap="round"
      strokeDasharray="4 7"
    />
  </>
);

export interface Cloth {
  /** Canto de cima, largura e altura. */
  at: readonly [number, number, number, number];
  /** Inclinação ou perspectiva, em volta de 0,0. */
  turn?: string;
  /** Cor do novelo e do fio da urdidura. */
  c: string;
  /** Desenho de 0,0 à largura e altura do pano. */
  art: ReactNode;
  /** Contorno próprio (só o pano que não é retângulo). */
  shape?: string;
  /** O mesmo contorno, sem a ponta cortada. */
  whole?: string;
  /** Pregas: posições na largura, de 0 a 1. */
  folds?: readonly number[];
  /** Sem ponta virada nem franja: quem desenha é o próprio pano. */
  bare?: boolean;
}

export interface Pano {
  back?: ReactNode;
  cloths: readonly Cloth[];
  front?: ReactNode;
  /** Só com o pano pronto. */
  done?: ReactNode;
  /** Onde o novelo espera. */
  ball: readonly [number, number];
  /** Metade da largura ocupada: o bicho-preguiça fica depois dela. */
  half: number;
  /** Quando sobra mais para a esquerda. */
  left?: number;
}

/** Contorno de pano: barriga em cima, lados soltos, barra ondulada e, pronto, a ponta cortada. */
export function outline(w: number, h: number, cut = 0): string {
  const n = Math.max(2, Math.round((w - cut) / 26));
  const step = (w - cut) / n;
  const hem = range(n)
    .map((i) => `q${round1(-step / 2)} ${i % 2 ? -3 : 3} ${round1(-step)} 0`)
    .join(" ");
  return `M0 0 Q${w / 2} 5 ${w} 0 Q${w - 2.4} ${h / 2} ${w} ${h - cut} L${w - cut} ${h} ${hem} Q2.4 ${h / 2} 0 0 Z`;
}

/** Fios soltos da urdidura, de comprimentos diferentes. */
export const warp = (w: number, y: number, h: number, seed: number) =>
  range(Math.floor(w / 6))
    .map((i) => {
      const x = round1(3 + (i * (w - 6)) / (Math.floor(w / 6) - 1));
      const l = round1(h * (0.5 + noise(seed + i * 2.3) * 0.5));
      return `M${x} ${y} q${i % 2 ? 2.4 : -2.4} ${round1(l / 2)} ${round1((noise(i + seed) - 0.5) * 6)} ${l}`;
    })
    .join(" ");

export const fringe = (w: number, y: number, l = 7) =>
  range(Math.floor(w / 5))
    .map((i) => `M${round1(2.5 + i * 5)} ${y} v${round1(l * (0.8 + noise(i * 1.9) * 0.4))}`)
    .join(" ");

/** Ponta virada: o avesso, com os nós e as pontas de fio à mostra. */
export function Flap({ w, h, s = 21, c }: { w: number; h: number; s?: number; c: string }) {
  const [x, y] = [w - s, h - s];
  return (
    <>
      <P d={`M${w} ${y} L${x} ${h} L${x - 4} ${y - 5} Z`} c={INK} o={0.35} />
      <P
        d={`M${w} ${y} L${x} ${h} Q${x - 1.4} ${h - s / 2} ${x} ${y} Q${w - s / 2} ${y - 1.4} ${w} ${y} Z`}
        c="#cbb3a0"
      />
      <P d={`M${x} ${y} h5 V${h - 5} l-5 5 Z M${x + 9} ${y} h4 V${h - 13} l-4 4 Z`} c={c} />
      <S
        d={`M${x + 7} ${y + 3.4} l-7 3.4 M${x + 7} ${y + 7.6} l-8 1.4 M${x + 7} ${y + 12} l-6 5`}
        c="#6b3a58"
        w={1.3}
      />
      <P d={[3.4, 7.6, 12].map((k) => dot(x + 7, y + k, 1.7)).join(" ")} c="#6b3a58" />
    </>
  );
}

const SHAPES = [
  dot(0, 0, 5.4),
  rhomb(0, 0, 6, 7),
  "M-6 5 L0 -6 L6 5 Z",
  box(-5, -5, 10, 10),
  "M0 -7 C7 1 6 6 0 6 C-6 6 -7 1 0 -7 Z",
  "M0 6 C-9 0 -5 -7 0 -3 C5 -7 9 0 0 6 Z",
];

const prato = (
  <>
    <P d="M-2 -2 H62 V74 H-2 Z" c={CREAM} />
    <P d="M-2 34 H62 V40 H-2 Z M-2 44 H62 V46.6 H-2 Z" c={RED} />
    <P d="M-2 52 H62 V60 H-2 Z" c={SKY} />
    <P d="M-2 9 L62 17 V24 L-2 15 Z" c={RED} />
    <S d="M4 14 l5 5 M12 14 l5 5 M21 16 l4 5 M29 17 l5 5 M38 17 l4 6 M46 19 l5 4" c={INK} w={1.8} />
  </>
);

const xadrez = (
  <>
    <P d="M-2 -2 H94 V80 H-2 Z" c={TEAL} />
    <P
      d={range(35)
        .filter((i) => (i % 7) % 2 === Math.floor(i / 7) % 2 && i !== 17)
        .map((i) => box((i % 7) * 13.2, Math.floor(i / 7) * 14.6, 13.2, 14.6))
        .join(" ")}
      c={PINE}
    />
    <path d={box(43, 25, 13.2, 14.6)} fill={RUST} transform="rotate(17 50 32)" />
  </>
);

/** Triângulo, círculo e barra, sempre nessa ordem. */
const seq = (n: number) =>
  range(n)
    .map((i) => {
      const y = 11 + i * 14;
      return i % 3 === 0
        ? `M9 ${y + 5} L17 ${y - 6} L25 ${y + 5} Z`
        : i % 3 === 1
          ? dot(17, y, 5.4)
          : `${box(8, y - 4.6, 18, 3.4)} ${box(8, y + 1.4, 18, 3.4)}`;
    })
    .join(" ");
const tira = (
  <>
    <P d="M-2 -2 H36 V130 H-2 Z" c={NAVY} />
    <P d={seq(9)} c={LINEN} />
    <P d="M0 0 H3 V130 H0 Z M31 0 H34 V130 H31 Z" c={SKY} />
  </>
);

const lavado = (
  <>
    <P d="M-2 -2 H60 V84 H-2 Z" c="#d9f7ef" />
    <P d="M-2 8 H60 V14 H-2 Z M-2 24 H60 V33 H-2 Z M-2 42 H60 V46 H-2 Z" c="#4fbfae" />
    <P
      d="M-2 60 C8 48 14 58 22 54 C32 48 34 60 44 55 C52 52 56 58 60 54 V84 H-2 Z"
      c="#8a5a63"
      o={0.75}
    />
    <P d={`${dot(14, 40, 4)} ${dot(42, 44, 3)} ${dot(33, 30, 2)}`} c="#8a5a63" o={0.5} />
  </>
);

const TILES =
  "0 0 34 30 0, 34 0 18 16 1, 52 0 30 26 2, 82 0 24 18 3, 34 16 18 22 4, 0 30 20 34 5, 20 38 32 26 3, 52 26 14 14 0, 66 26 16 14 5, 82 18 24 30 1, 52 40 30 24 4, 82 48 24 16 2, 20 30 14 8 1";
const HUES = [LILAC, GOLD, "#a85d9c", RUST, PLUM, PINK];
const manta = (
  <>
    <P d="M-2 -2 H108 V68 H-2 Z" c={PLUM} />
    {TILES.split(", ").map((t) => {
      const [x = 0, y = 0, w = 0, h = 0, i = 0] = t.split(" ").map(Number);
      return (
        <g key={t}>
          <P d={box(x + 1, y + 1, w - 2, h - 2)} c={HUES[i] as string} />
          {w > 28 ? (
            <P d={box(x + 6, y + 6, w - 12, h - 12)} c={HUES[(i + 2) % 6] as string} />
          ) : null}
        </g>
      );
    })}
  </>
);

const peixe = (
  <>
    <P d="M-2 -2 H118 V94 H-2 Z" c="#c9415f" />
    <P d="M-2 -2 H118 V7 H-2 Z M-2 80 H118 V94 H-2 Z" c={PINK} />
    <P
      d="M14 45 C30 18 66 16 84 40 L103 24 C100 38 100 52 104 66 L84 50 C66 74 30 72 14 45 Z"
      c={CREAM}
    />
    <P d="M44 27 C50 14 64 13 72 20 L66 28 Z M46 64 C52 74 62 76 68 72 L62 62 Z" c={GOLD} />
    <S d="M42 32 Q50 45 42 58 M56 33 Q63 45 56 58 M69 36 Q74 45 69 54" c="#c9415f" w={3.4} />
    <P d={dot(28, 41, 4)} c={INK} />
  </>
);

const seis = (
  <>
    <P d="M-2 -2 H72 V96 H-2 Z" c={LINEN} />
    {range(6).map((i) => {
      const [x, y] = [6 + (i % 2) * 31, 5 + Math.floor(i / 2) * 24];
      return (
        <g key={i}>
          <P d={box(x, y, 27, 20)} c={[RUST, NAVY, PINE, GOLD, PLUM, RED][i] as string} />
          <path
            d={SHAPES[[0, 4, 5, 2, 1, 3][i] ?? 0]}
            transform={`translate(${x + 13.5} ${y + 10})`}
            fill={CREAM}
          />
        </g>
      );
    })}
    {/* a data, bordada na barra */}
    <S
      d="M5 80 l3 -3 v11 M14 79 q5 -5 6 0 q0 3 -6 9 h7 M27 88 l4 -11 M36 79 q6 -5 6 0 q0 3 -4 3 q5 1 4 4 q-2 4 -7 1"
      c={RED}
      w={2.4}
    />
  </>
);

const maquina = (
  <>
    <P d="M-2 -2 H66 V94 H-2 Z" c={GOLD} />
    <S
      d={range(8)
        .map((i) => `M-2 ${6 + i * 12} l11 8 l11 -8 l11 8 l11 -8 l11 8 l11 -8`)
        .join(" ")}
      c="#a8542c"
      w={3.6}
    />
    <P
      d={range(12)
        .map((i) => dot(9 + (i % 3) * 22, 5 + Math.floor(i / 3) * 24, 2.6))
        .join(" ")}
      c={PINE}
    />
  </>
);

const JAR = "M-9 -20 H9 L6 -13 C18 -6 18 16 8 24 H-8 C-18 16 -18 -6 -6 -13 Z";
const borrado = (
  <>
    <P d="M-2 -2 H84 V76 H-2 Z" c="#ecdcff" />
    <P d="M-2 6 H84 V9 H-2 Z M-2 62 H84 V65 H-2 Z" c="#8d64c8" />
    {[
      [25, 34, 0.32],
      [56, 40, 0.42],
      [41, 36, 0.9],
    ].map(([x, y, o]) => (
      <path
        key={x}
        d={JAR}
        transform={`translate(${x} ${y})`}
        fill="#7a48b8"
        fillOpacity={o}
        stroke="#7a48b8"
        strokeOpacity={(o ?? 0) * 0.4}
        strokeWidth="5"
      />
    ))}
  </>
);

const ROWS =
  "M0 0 H115 Q113 9 114 17 L97 20 Q95 26 96 33 L79 35 Q77 41 78 47 L61 49 Q59 55 60 61 L43 63 Q41 69 42 75 L25 77 Q23 84 24 90";
/** Fileiras de 7 a 1 casas, encostadas à esquerda. */
const fileiras = (
  <>
    <P d="M-2 -2 H120 V94 H-2 Z" c="#14566b" />
    {range(6).map((r) => (
      <P
        key={r}
        d={range(6 - r)
          .map((i) => box(5 + i * 18, 6 + r * 14, 14, 10))
          .join(" ")}
        c={["#7ce0f5", "#a3e9f7", RUST, "#7ce0f5", "#a3e9f7", GOLD][r] as string}
      />
    ))}
  </>
);

const gemeo = (extra: boolean) => (
  <>
    <P d="M-2 -2 H54 V84 H-2 Z" c="#4a4f9e" />
    <P
      d={range(8)
        .map((i) => rhomb(12 + (i % 2) * 24, 13 + Math.floor(i / 2) * 18, 8, 6.4))
        .join(" ")}
      c="#d5daff"
    />
    {extra ? <P d="M-2 57 H54 V71 H-2 Z" c={LIME} /> : null}
  </>
);

const xale = (
  <>
    <P d="M-2 -2 H72 V44 H-2 Z" c="#b8433c" />
    <P
      d={range(10)
        .map((i) => rhomb(8 + (i % 5) * 13.4, 9 + Math.floor(i / 5) * 16, 5.6, 6.6))
        .join(" ")}
      c={GOLD}
    />
    <P
      d={range(10)
        .map((i) => rhomb(8 + (i % 5) * 13.4, 9 + Math.floor(i / 5) * 16, 2.4, 3))
        .join(" ")}
      c="#b8433c"
    />
  </>
);

const rosto = (
  <>
    <P d="M-2 -2 H60 V94 H-2 Z" c="#f7a58e" />
    <P d="M-2 -2 H60 V6 H-2 Z M-2 82 H60 V94 H-2 Z" c="#8f3550" />
    <P d="M8 82 C8 62 18 60 28 60 C40 60 50 62 50 82 Z" c={PINE} />
    <P
      d="M10 40 C8 14 20 11 29 11 C39 11 50 14 48 40 C48 54 44 60 40 62 H18 C14 60 10 54 10 40 Z"
      c={INK}
    />
    <P d="M24 48 H34 V64 Q29 69 24 64 Z" c="#d9a27c" />
    <P
      d="M17 34 C17 24 22 21 29 21 C36 21 41 24 41 34 C41 46 36 53 29 53 C22 53 17 46 17 34 Z"
      c={CREAM}
    />
  </>
);

/** Um retalho: o pano inteiro, visto por uma janela menor. */
const patch = (
  art: ReactNode,
  w: number,
  h: number,
  x: number,
  y: number,
  pw: number,
  ph: number,
) => (
  <svg
    key={`${x} ${y}`}
    x={x}
    y={y}
    width={pw}
    height={ph}
    viewBox={`0 0 ${w} ${h}`}
    preserveAspectRatio="xMidYMid slice"
    aria-hidden="true"
  >
    {art}
  </svg>
);
const colcha = (
  <>
    {(
      [
        [prato, 60, 66],
        [xadrez, 92, 72],
        [tira, 34, 60],
        [lavado, 58, 74],
        [manta, 106, 64],
        [seis, 68, 80],
        [maquina, 64, 70],
        [borrado, 82, 72],
        [fileiras, 90, 70],
        [gemeo(true), 50, 72],
        [xale, 68, 34],
        [rosto, 58, 70],
      ] as const
    ).map(([art, w, h], i) => {
      const k = i < 6 ? i : i + 3;
      return patch(art, w, h, (k % 5) * 25.6, Math.floor(k / 5) * 32, 25.6, 32);
    })}
    {patch(peixe, 116, 88, 25.6, 32, 76.8, 32)}
    <S
      d="M0 32 H128 M0 64 H128 M25.6 0 V96 M51.2 0 V32 M76.8 0 V32 M102.4 0 V96 M51.2 64 V96 M76.8 64 V96"
      c={CREAM}
      w={2.2}
    />
  </>
);

const Posts = ({ x, y, to = 52 }: { x: number; y: number; to?: number }) => (
  <>
    <Bamboo d={`M${-x} ${y - 6} V${to} M${x} ${y - 6} V${to}`} w={5.6} />
    <Bamboo d={`M${-x - 7} ${y} H${x + 7}`} w={4.6} />
  </>
);

/** Pérgola: dois pilares caiados e a viga com os caibros. */
const Pergola = () => (
  <>
    <P d="M-72 -56 h14 V52 h-14 Z M60 -56 h14 V52 h-14 Z" c={WALL} />
    <P d="M-64 -56 h6 V52 h-6 Z M68 -56 h6 V52 h-6 Z" c={WALL2} o={0.7} />
    <P
      d={range(8)
        .map((i) => box(-74 + i * 20.4, -76, 7, 14))
        .join(" ")}
      c={WOOD2}
    />
    <P d="M-73 -65 H75 V-53 H-73 Z" c={WOOD} />
    <P d="M-73 -65 H75 V-61 H-73 Z" c="#e0a56c" />
  </>
);

/** Parede de cobogó: deixa passar a luz do outro lado. */
export const HOLE = "M5 0 H9 Q14 0 14 5 V9 Q14 14 9 14 H5 Q0 14 0 9 V5 Q0 0 5 0 Z";
const Cobogo = () => (
  <>
    <P d="M-70 -74 H70 V52 H-70 Z" c={WALL2} />
    <P d="M-74 -80 H74 V-70 H-74 Z" c="#efc3a4" />
    {range(28).map((i) => (
      <path
        key={i}
        d={HOLE}
        transform={`translate(${-64 + (i % 7) * 19} ${-64 + Math.floor(i / 7) * 19})`}
        fill={["#ffd493", "#f7b27a", "#e48f72"][(i + Math.floor(i / 7)) % 3]}
      />
    ))}
    <P d="M-70 12 H70 V18 H-70 Z M-70 45 H70 V52 H-70 Z" c="#8a5566" />
    <Bamboo d="M-68 -54 H68" w={4.6} />
  </>
);

const Leafy = ({ at }: { at: string }) => (
  <>
    {at.split(", ").map((t) => {
      const [x = 0, y = 0, r = 0] = t.split(" ").map(Number);
      return (
        <g key={t} transform={`translate(${x} ${y}) scale(${r / 10})`}>
          <P
            d="M-11 3 C-14 -4 -8 -11 -2 -9 C4 -14 12 -8 11 -1 C14 6 6 10 1 7 C-4 11 -11 9 -11 3 Z"
            c={LEAF2}
          />
          <P d="M-9 0 C-10 -6 -5 -9 -1 -7 C4 -11 9 -6 7 -2 C2 1 -4 -1 -9 0 Z" c={LEAF} />
        </g>
      );
    })}
  </>
);

/** Goiabeira, com o galho para a direita. Pé em 0,0. */
export const Tree = ({ branch = false }: { branch?: boolean }) => (
  <>
    <S d="M0 0 C-3 -30 5 -50 0 -84 M1 -56 C-10 -66 -14 -74 -18 -84" c={WOOD2} w={9} />
    <S d="M-1 -4 C-4 -30 3 -50 -2 -80" c={WOOD} w={3} />
    {branch ? <S d="M0 -76 C30 -84 90 -80 138 -86" c={WOOD2} w={7} /> : null}
    <Leafy at="-20 -90 20, 6 -104 22, 20 -84 15" />
    <P d={`${dot(-26, -80, 4.4)} ${dot(12, -94, 4.8)} ${dot(-4, -108, 4)}`} c="#d6e07a" />
    <P d={dot(12, -94, 2.8)} c="#ff8fa6" />
  </>
);

export const PANOS: readonly Pano[] = [
  {
    back: <Wall x={-56} y={-12} w={112} h={62} />,
    cloths: [{ at: [-32, -20, 60, 62], c: RED, art: prato, folds: [0.3, 0.72] }],
    front: (
      <>
        <P d="M36 -16 h16 l-2.4 -14 h-11.2 Z" c="#c9654a" />
        <S d="M44 -30 q-2 -10 -8 -12 M44 -30 q1 -10 7 -14 M44 -30 V-46" c={LEAF} w={4} />
      </>
    ),
    ball: [-44, -24],
    half: 60,
  },
  {
    back: <Posts x={54} y={-56} />,
    cloths: [{ at: [-46, -56, 92, 72], c: TEAL, art: xadrez, folds: [0.2, 0.55, 0.84] }],
    ball: [-28, 44],
    half: 62,
  },
  {
    back: (
      <>
        <P d="M-46 -92 H46 V52 H-46 Z" c={WALL} />
        <P d="M18 -92 H46 V52 H18 Z" c={WALL2} o={0.6} />
        <P d="M-46 44 H46 V52 H-46 Z" c={WALL2} />
        <path d="M-50 -94 H50" stroke="#b9573f" strokeWidth="11" strokeLinecap="round" />
        <path
          d="M-47 -96 H48"
          stroke="#e98a63"
          strokeWidth="6"
          strokeLinecap="round"
          strokeDasharray="5 8.6"
        />
        <P d="M-25 -80 H25 V-44 H-25 Z" c="#4a2440" />
        <P d="M-40 -82 H-26 V-42 H-40 Z M26 -82 H40 V-42 H26 Z" c="#4c8f86" />
        <S
          d="M-37 -74 h8 M-37 -67 h8 M-37 -60 h8 M-37 -53 h8 M29 -74 h8 M29 -67 h8 M29 -60 h8 M29 -53 h8"
          c="#2f6661"
          w={2}
        />
        <P d="M-30 -44 H30 V-38 H-30 Z" c={WOOD} />
      </>
    ),
    cloths: [{ at: [-17, -45, 34, 94], c: SKY, art: tira }],
    ball: [-32, 40],
    half: 52,
  },
  {
    back: (
      <>
        <Posts x={38} y={-54} to={26} />
        <P d="M-52 22 C-52 10 52 10 52 22 C52 34 -52 34 -52 22 Z" c={WOOD2} />
      </>
    ),
    cloths: [{ at: [-29, -54, 58, 78], c: TEAL, art: lavado, folds: [0.36, 0.76], bare: true }],
    front: (
      <>
        <P d="M-47 23 C-47 13 47 13 47 23 C47 33 -47 33 -47 23 Z" c="#5aa5a0" o={0.86} />
        <P
          d="M-30 24 C-22 18 -8 22 4 21 C16 20 24 25 14 27 C0 30 -26 29 -30 24 Z"
          c="#8a5a63"
          o={0.7}
        />
        <P d="M-52 22 C-52 34 52 34 52 22 L46 50 C40 57 -40 57 -46 50 Z" c={WOOD} />
        <P d="M22 29 C40 28 52 26 52 22 L46 50 C40 54 30 55 20 55 Z" c={WOOD2} o={0.6} />
        <S d="M-49 36 C-30 44 30 44 49 36" c={BAMBOO} w={3.4} />
      </>
    ),
    ball: [42, 8],
    half: 56,
  },
  {
    back: (
      <>
        <P
          d="M-68 30 C-72 6 -40 -8 0 -6 C44 -10 76 8 70 30 C66 50 30 56 -4 54 C-40 58 -66 50 -68 30 Z"
          c={LEAF2}
        />
        <S
          d="M-60 24 l-3 -7 M-55 21 l0 -8 M56 10 l2 -8 M61 13 l5 -6 M48 48 l1 -7 M-30 52 l-2 -7"
          c={LEAF}
          w={2.6}
        />
      </>
    ),
    cloths: [{ at: [-46, -6, 106, 60], turn: "matrix(1 0 -.34 .86 0 -4)", c: LILAC, art: manta }],
    ball: [48, -10],
    half: 70,
  },
  {
    back: (
      <g transform="translate(-66 52)">
        <Tree branch />
      </g>
    ),
    cloths: [{ at: [-52, -29, 116, 82], c: PINK, art: peixe, folds: [0.16, 0.88] }],
    ball: [-40, 44],
    half: 70,
    left: 98,
  },
  {
    back: (
      <>
        {range(4).map((i) => (
          <g key={i}>
            <P
              d={box(-42 - i * 7, -46 + i * 25, 84 + i * 14, 25)}
              c={["#9a6a7e", "#a87688", "#b58293", "#c08e9c"][i] as string}
            />
            <P d={box(-42 - i * 7, -46 + i * 25, 84 + i * 14, 8)} c="#e0ad9c" />
          </g>
        ))}
      </>
    ),
    cloths: [{ at: [-35, -48, 70, 94], c: LINEN, art: seis }],
    front: (
      <P
        d={range(4)
          .map((i) => box(-35, -38 + i * 25, 70, 5))
          .join(" ")}
        c={INK}
        o={0.16}
      />
    ),
    ball: [-50, 22],
    half: 64,
  },
  {
    back: (
      <>
        <P d="M-46 -70 h10 v122 h-10 Z M36 -70 h10 v122 h-10 Z" c="#5d6f86" />
        <P d="M-50 -76 H50 V-60 H-50 Z" c="#7f93ab" />
        <P d="M-46 -74 H46 V-70 H-46 Z" c="#b8c8d8" />
      </>
    ),
    cloths: [{ at: [-32, -36, 64, 72], c: GOLD, art: maquina, bare: true }],
    front: (
      <>
        <P d="M-50 -46 H50 V-30 H-50 Z" c="#7f93ab" />
        <P d="M-50 -46 H50 V-42 H-50 Z" c="#b8c8d8" />
        <circle cx="54" cy="-38" r="17" fill="none" stroke={RED} strokeWidth="5.4" />
        <path d="M54 -54 V-22 M38 -38 H70" stroke={RED} strokeWidth="3.4" />
        <circle cx="54" cy="-38" r="4.6" fill={CREAM} />
        <S
          d={range(9)
            .map((i) => `M${-30 + i * 7.5} -30 v-10`)
            .join(" ")}
          c={INK}
          w={1.8}
        />
      </>
    ),
    done: (
      <>
        <P d="M-38 34 H38 V52 H-38 Z" c={GOLD} />
        <S
          d={range(8)
            .map((i) => `M${-32 + i * 9} 36 q5 7 0 14`)
            .join(" ")}
          c="#a8542c"
          w={3}
        />
        <P d={`${dot(-38, 43, 9.4)} ${dot(38, 43, 9.4)}`} c="#c98a3a" />
        <S d="M38 47 a4 4 0 1 1 3 -6 M-38 47 a4 4 0 1 1 3 -6" c={INK} w={2} />
      </>
    ),
    ball: [-20, 44],
    half: 74,
    left: 56,
  },
  {
    back: <Bamboo d="M-50 -60 V52 M-58 -50 L56 -62" w={5.6} />,
    cloths: [
      { at: [-38, -52, 82, 74], turn: "rotate(-6)", c: LILAC, art: borrado, folds: [0.3, 0.8] },
    ],
    done: (
      <g transform="rotate(-6)">
        <S
          d={range(13)
            .map(
              (i) =>
                `M44 ${-48 + i * 4.4} l${5 + noise(i) * 6} ${noise(i * 3) * 5 - 1} M-38 ${-48 + i * 5.4} l${-5 - noise(i + 7) * 6} ${noise(i * 2) * 5 - 1}`,
            )
            .join(" ")}
          c="#ecdcff"
          w={1.8}
        />
      </g>
    ),
    ball: [-28, 44],
    half: 58,
  },
  {
    back: <Pergola />,
    cloths: [
      {
        at: [-54, -52, 116, 90],
        c: "#7ce0f5",
        art: fileiras,
        shape: `${ROWS} H21 L0 69 Q3 40 0 0 Z`,
        whole: `${ROWS} H0 Q3 45 0 0 Z`,
        bare: true,
      },
    ],
    done: (
      <g transform="translate(-54 -52)">
        <S
          d="M99 20 v7 M106 19 v8 M112 18 v7 M81 35 v7 M88 34 v8 M94 33 v7 M63 49 v7 M70 48 v8 M76 47 v7 M45 63 v7 M52 62 v8 M58 61 v7 M27 77 v7 M34 76 v8 M40 75 v7 M22 90 v8"
          c="#a3e9f7"
          w={2}
        />
        <g transform="matrix(-1 0 0 1 21 0)">
          <Flap w={21} h={90} c="#7ce0f5" />
        </g>
      </g>
    ),
    ball: [28, 40],
    half: 68,
  },
  {
    back: <Cobogo />,
    cloths: [
      { at: [6, -54, 50, 80], c: "#c3c9ff", art: gemeo(true), folds: [0.6] },
      { at: [-54, -54, 50, 80], c: "#c3c9ff", art: gemeo(false), folds: [0.4] },
    ],
    ball: [0, 44],
    half: 70,
  },
  {
    back: (
      <>
        <P d="M-40 26 h9 v26 h-9 Z M31 26 h9 v26 h-9 Z" c={WOOD2} />
        <P d="M-54 14 H54 V28 H-54 Z" c={WOOD} />
        <P d="M-54 14 H54 V19 H-54 Z" c="#e0a56c" />
      </>
    ),
    cloths: [
      {
        at: [-36, -20, 72, 34],
        c: RED,
        art: xale,
        shape: "M7 0 H66 C74 2 74 32 66 34 H7 C-3 32 -3 2 7 0 Z",
        bare: true,
      },
    ],
    done: (
      <>
        <P d="M-28 -19 C-42 -21 -40 -36 -28 -36 H24 C38 -36 38 -21 26 -19 Z" c="#d9604f" />
        <S d="M-31 -27.6 H29 M-26 -20 H25" c="#8f2f34" w={2} />
        <P d="M-30 12 H6 L-14 36 Z" c="#d9604f" />
        <P d="M-18 17 h10 l-5.6 7 Z" c={GOLD} />
        <S
          d="M-28 16 v7 M-24 20 v8 M-20 26 v8 M-14 37 v8 M-9 31 v8 M-4 25 v8 M1 20 v7"
          c={GOLD}
          w={2}
        />
        <S
          d="M18 -36 V14 M18 -36 q-9 -9 -10 -1 q2 4 10 1 q8 -9 11 -2 q-1 5 -11 2"
          c={CREAM}
          w={2.6}
        />
      </>
    ),
    ball: [46, 6],
    half: 58,
  },
  {
    back: (
      <>
        <P d="M-24 -86 H24 V46 H-24 Z" c={WALL} />
        <P d="M6 -86 H24 V46 H6 Z" c={WALL2} o={0.7} />
        <P d="M-32 -94 H32 V-82 H-32 Z M-32 42 H32 V53 H-32 Z" c="#efc3a4" />
        <P d="M8 -94 H32 V-82 H8 Z M8 42 H32 V53 H8 Z" c={WALL2} o={0.7} />
      </>
    ),
    cloths: [{ at: [-29, -70, 58, 90], c: RUST, art: rosto }],
    done: <P d="M12 -68 H29 V4 L14 18 Z" c={INK} o={0.16} />,
    ball: [-36, 40],
    half: 40,
  },
  {
    back: <Wall x={-70} y={-46} w={140} h={98} />,
    cloths: [{ at: [-64, -54, 128, 96], c: LINEN, art: colcha, folds: [0.1, 0.92] }],
    ball: [-40, 34],
    half: 74,
  },
];
