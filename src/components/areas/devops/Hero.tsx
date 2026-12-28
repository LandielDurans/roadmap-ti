// Ilustração da área DevOps: eclusa em planta girada, com as alturas retas. Descrição no <desc>.
import type { ReactNode } from "react";
import { range, round1 } from "@/components/lesson/draw";
import { COMPANION } from "./Companion";
import {
  BARK,
  BRICK,
  CLOTH,
  Crown,
  DEEP,
  FOAM,
  GLOW,
  INK,
  LIME,
  Sail,
  STONE,
  STONE2,
  STONE3,
  WATER,
} from "./cargas";

type P3 = readonly [u: number, v: number, z?: number];
/** Do chão para a tela: `u` segue o canal, da água baixa ao lago; `v` atravessa; `z` é a altura. */
const at = ([u, v, z = 0]: P3): [number, number] => [
  round1(290 + u * 0.95 + v * 0.55),
  round1(248 - u * 0.55 + v * 0.95 - z),
];
const wire = (...pts: P3[]) => `M${pts.map((p) => at(p).join(" ")).join(" L")}`;
const poly = (...pts: P3[]) => `${wire(...pts)} Z`;
const move = (p: P3) => `translate(${at(p).join(" ")})`;

/** Metade da largura da câmara, e onde ficam as duas comportas. */
const [HALF, LOW, HIGH] = [42, -112, 104];
/** Nível da água: embaixo, dentro e no lago. */
const [Z0, Z1, Z2] = [-36, -17, -5];
const GRASS = "#5aa568";

function House({
  u,
  v,
  w,
  d,
  h,
  roof,
}: {
  u: number;
  v: number;
  w: number;
  d: number;
  h: number;
  roof: readonly [string, string];
}) {
  const top = h + d * 0.44;
  const m = v + d / 2;
  const [a, b, e] = [u - 5, u + w + 5, 5];
  return (
    <>
      <path
        d={poly([u, v], [u + w, v], [u + w + 26, v + d + 16], [u + 12, v + d + 22], [u, v + d])}
        fill={INK}
        opacity="0.24"
      />
      <path
        d={poly([u, v, 0], [u, v, h], [u, m, top], [u, v + d, h], [u, v + d, 0])}
        fill={CLOTH}
      />
      <path
        d={poly([u, v + d, 0], [u, v + d, h], [u + w, v + d, h], [u + w, v + d, 0])}
        fill="#c9d8d4"
      />
      <path
        d={poly([a, v - e, h - 3], [b, v - e, h - 3], [b, m, top], [a, m, top])}
        fill={roof[1]}
      />
      <path
        d={poly([a, v + d + e, h - 3], [b, v + d + e, h - 3], [b, m, top], [a, m, top])}
        fill={roof[0]}
      />
      <path
        d={poly(
          [u + w * 0.36, v + d, 0],
          [u + w * 0.36, v + d, h * 0.62],
          [u + w * 0.58, v + d, h * 0.62],
          [u + w * 0.58, v + d, 0],
        )}
        fill={BARK}
      />
      <path
        d={poly(
          [u, m - 5, h * 0.4],
          [u, m - 5, h * 0.86],
          [u, m + 5, h * 0.86],
          [u, m + 5, h * 0.4],
        )}
        fill="#3f7fb5"
      />
    </>
  );
}

function Tree({ p, r, warm }: { p: P3; r: number; warm?: boolean }) {
  return (
    <g transform={`${move(p)} scale(${r / 14})`}>
      <Crown warm={warm} />
    </g>
  );
}

/** Folha de comporta, da dobradiça `a` à ponta `b`. */
function Leaf({ a: [u1, v1], b: [u2, v2], foot }: { a: P3; b: P3; foot: number }) {
  const on = (t: number, z: number): P3 => [u1 + (u2 - u1) * t, v1 + (v2 - v1) * t, z];
  const arm = wire(on(-0.9, 13), on(1, 13));
  return (
    <g strokeLinecap="round">
      <path d={poly(on(0, 9), on(1, 9), on(1, foot), on(0, foot))} fill={BARK} />
      <path
        d={[0.25, 0.5, 0.75].map((t) => wire(on(t, 9), on(t, foot))).join(" ")}
        stroke="#6d4029"
        strokeWidth="2"
      />
      <path d={arm} stroke={INK} strokeOpacity="0.28" strokeWidth="9" transform="translate(5 7)" />
      <path d={arm} stroke={CLOTH} strokeWidth="8" />
      <path d={`${wire(on(-0.9, 13))} h0.1`} stroke={BRICK} strokeWidth="8" />
    </g>
  );
}

const ripple = (p: P3, k = 1): ReactNode => (
  <path
    key={p.join()}
    transform={`${move(p)} scale(${k})`}
    d="M-14 0 q7 -6 14 0 t14 0"
    fill="none"
    stroke={FOAM}
    strokeOpacity="0.75"
    strokeWidth="2.4"
    strokeLinecap="round"
  />
);

function Coping({ v, from, to }: { v: number; from: number; to: number }) {
  const [a, b] = v < 0 ? [v - 17, v] : [v, v + 17];
  return (
    <>
      <path d={poly([from, a], [to, a], [to, b], [from, b])} fill={STONE} />
      <path
        d={range(Math.floor((to - from) / 24))
          .map((i) => from + 12 + i * 24)
          .map((u) => wire([u, a], [u, b]))
          .join(" ")}
        stroke={STONE3}
        strokeWidth="1.6"
      />
    </>
  );
}

const HULL: readonly P3[] = [
  [-74, -25],
  [34, -25],
  [66, -9],
  [66, 9],
  [34, 25],
  [-74, 25],
];
const hull = (z: number, k = 1) => poly(...HULL.map(([u, v]): P3 => [u * k, v * k, z]));
const DECK = Z1 + 13;
const [CU1, CU2, CV, CZ] = [-54, 28, 17, DECK + 33];
const FRAME =
  "M52 24 H506 C528 24 542 38 542 60 V372 C542 398 528 416 500 416 H60 C34 416 18 400 18 374 V58 C18 36 32 24 52 24 Z";

export function Hero({ className = "" }: { className?: string }) {
  const [px, py] = at([-24, -72]);
  const scale = 1.62;
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="dv-hero-title dv-hero-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="dv-hero-title">Câmara de eclusa vista de cima, numa manhã clara</title>
      <desc id="dv-hero-desc">
        Uma barcaça com um só volume, coberto de lona, espera dentro da câmara. A comporta de baixo
        está fechada e a de cima começa a abrir: a água do lago entra. Na margem, uma lontra de
        colete segura a corda, ao lado da régua que marca o nível. Em volta há casas e uma horta.
      </desc>
      <defs>
        <clipPath id="dv-hero-frame">
          <path d={FRAME} />
        </clipPath>
        <linearGradient id="dv-hero-land" x1="0" y1="0" x2="0.8" y2="1">
          <stop offset="0" stopColor="#a4cf76" />
          <stop offset="0.45" stopColor={GRASS} />
          <stop offset="1" stopColor="#2f7a5c" />
        </linearGradient>
        <linearGradient
          id="dv-hero-lake"
          gradientUnits="userSpaceOnUse"
          x1="400"
          y1="0"
          x2="450"
          y2="190"
        >
          <stop offset="0" stopColor="#bdeafb" />
          <stop offset="0.5" stopColor="#55bdf0" />
          <stop offset="1" stopColor={WATER} />
        </linearGradient>
        <radialGradient id="dv-hero-sun" cx="0.06" cy="0" r="1">
          <stop offset="0" stopColor="#fff2bd" stopOpacity="0.62" />
          <stop offset="0.6" stopColor="#fff2bd" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath="url(#dv-hero-frame)">
        <rect x="18" y="24" width="524" height="392" fill="url(#dv-hero-land)" />
        <path d={poly([-300, -78], [-146, -78], [-136, -260], [-300, -260])} fill="#8cbf68" />
        <path d={poly([-146, -78], [-40, -78], [-20, -260], [-136, -260])} fill="#79b566" />
        <g stroke="#5f9a52" strokeWidth="5">
          {range(6).map((i) => (
            <path key={i} d={wire([-290, -92 - i * 16], [-158, -92 - i * 16])} />
          ))}
        </g>
        <path
          d="M352 0 C356 40 392 52 392 84 C392 112 372 116 384 140 L460 190 L560 180 V0 Z"
          fill="#efe9bd"
        />
        <path
          d="M364 0 C368 38 404 50 404 84 C404 112 386 118 392 136 L460 190 L560 180 V0 Z"
          fill="url(#dv-hero-lake)"
        />
        <g transform="translate(474 80)">
          <Sail />
        </g>
        {ripple([170, -60], 0.9)}
        {ripple([205, 6])}

        <path
          d={poly([-330, -HALF], [LOW, -HALF], [LOW, -HALF, Z0], [-330, -HALF, Z0])}
          fill={STONE3}
        />
        <path
          d={poly([-330, -HALF, Z0], [LOW + 26, -HALF, Z0], [LOW + 26, HALF, 0], [-330, HALF, 0])}
          fill={DEEP}
        />
        {ripple([-164, -4, Z0])}

        <path
          d={poly([LOW, -HALF], [HIGH + 60, -HALF], [HIGH + 60, HALF], [LOW, HALF])}
          fill={WATER}
        />
        <path
          d={poly([LOW, -HALF], [HIGH, -HALF], [HIGH, -HALF, Z1], [LOW, -HALF, Z1])}
          fill={STONE2}
        />
        <path
          d={poly([LOW, -HALF, Z1 + 5], [HIGH, -HALF, Z1 + 5], [HIGH, -HALF, Z1], [LOW, -HALF, Z1])}
          fill="#5f8a6c"
        />
        <path
          d={poly(
            [HIGH, -HALF, Z2],
            [HIGH + 96, -HALF, Z2],
            [HIGH + 190, HALF, 0],
            [HIGH, HALF, 0],
          )}
          fill="url(#dv-hero-lake)"
        />
        {/* a água do lago entra */}
        <path
          d={poly([HIGH, -30, Z2], [HIGH, 30, Z2], [HIGH - 6, 32, Z1], [HIGH - 6, -32, Z1])}
          fill={FOAM}
        />
        <path
          d={`${wire([HIGH - 6, -26, Z1])} q-16 2 -24 14 ${wire([HIGH - 6, 0, Z1])} q-14 4 -20 16 ${wire([HIGH - 6, 24, Z1])} q-18 0 -26 12`}
          fill="none"
          stroke={FOAM}
          strokeWidth="7"
          strokeLinecap="round"
        />
        {ripple([70, 30, Z1], 0.7)}
        <Leaf a={[HIGH, -HALF]} b={[HIGH + 34, -HALF + 13]} foot={Z2} />
        <Coping v={-HALF} from={-330} to={HIGH + 66} />

        <House u={-176} v={-150} w={56} d={42} h={30} roof={["#d9694a", BRICK]} />
        <House u={50} v={-150} w={48} d={36} h={22} roof={["#4b7ba2", "#74a3c8"]} />
        <Tree p={[-226, -112]} r={19} warm />
        <Tree p={[-92, -146]} r={16} />
        <Tree p={[-70, -176]} r={20} warm />
        <Tree p={[112, -96]} r={15} />
        <Tree p={[-206, -196]} r={17} />

        <g transform={move([44, -52])}>
          <path d="M-7 4 H9 L22 12 H4 Z" fill={INK} opacity="0.3" />
          <path d="M-8 -66 H8 V4 H-8 Z" fill={CLOTH} />
          <path d="M8 -66 L12 -63 V6 L8 4 Z" fill={STONE3} />
          <path
            d={range(8)
              .map((i) => `M-8 ${-59 + i * 8} h${i % 2 ? 8 : 12}`)
              .join(" ")}
            stroke={INK}
            strokeWidth="2.4"
          />
          <path d="M-8 -26 L-19 -32 V-20 Z" fill={BRICK} />
        </g>

        <ellipse cx={px + 16} cy={py + 4} rx="42" ry="11" fill={INK} opacity="0.28" />
        <g
          className="dv-otter"
          transform={`translate(${round1(px - 32 * scale)} ${round1(py - 60 * scale)}) scale(${scale})`}
        >
          {COMPANION({ mood: "parado" })}
        </g>

        <path d={hull(Z1 - 3)} fill={INK} opacity="0.35" transform="translate(7 8)" />
        <path d={hull(Z1 - 2)} fill={INK} />
        <path
          d={poly([-74, 25, Z1 - 2], [34, 25, Z1 - 2], [34, 25, DECK], [-74, 25, DECK])}
          fill="#1d4657"
        />
        <path
          d={poly([34, 25, Z1 - 2], [66, 9, Z1 - 2], [66, 9, DECK], [34, 25, DECK])}
          fill={INK}
        />
        <path
          d={poly([-74, -25, Z1 - 2], [-74, 25, Z1 - 2], [-74, 25, DECK], [-74, -25, DECK])}
          fill="#2c6277"
        />
        <path d={hull(DECK)} fill={STONE} />
        <path d={hull(DECK, 0.9)} fill="#c98a55" />
        <path
          d={poly([-74, 25, DECK - 5], [34, 25, DECK - 5], [34, 25, DECK - 9], [-74, 25, DECK - 9])}
          fill={LIME}
        />
        <path
          d={poly([CU1, -CV, DECK], [CU1, CV, DECK], [CU1, CV, CZ], [CU1, -CV, CZ])}
          fill="#f08a68"
        />
        <path
          d={poly([CU1, CV, DECK], [CU2, CV, DECK], [CU2, CV, CZ], [CU1, CV, CZ])}
          fill="#a9472f"
        />
        <path d={poly([CU1, -CV, CZ], [CU2, -CV, CZ], [CU2, CV, CZ], [CU1, CV, CZ])} fill={BRICK} />
        <path
          d={poly([CU1, -CV, CZ], [CU2, -CV, CZ], [CU2 - 8, -4, CZ + 5], [CU1 + 8, -4, CZ + 5])}
          fill="#f29a7c"
        />
        <g fill="none" stroke={CLOTH} strokeWidth="3.4" strokeLinejoin="round">
          {[-34, 8].map((u) => (
            <path key={u} d={wire([u, -CV, CZ], [u, CV, CZ], [u, CV, DECK])} />
          ))}
          <path d={wire([CU1, 0, DECK], [CU1, 0, CZ], [CU2, 0, CZ])} />
        </g>
        <circle cx={at([-13, 0, CZ])[0]} cy={at([-13, 0, CZ])[1]} r="8" fill={LIME} />
        <circle cx={at([-13, 0, CZ])[0]} cy={at([-13, 0, CZ])[1]} r="3.4" fill={INK} />
        {/* cabeço da popa e a corda até a pata */}
        <path
          d={`${wire([-66, -14, DECK])} v-9`}
          stroke={INK}
          strokeWidth="6"
          strokeLinecap="round"
        />
        <path
          d={`${wire([-66, -14, DECK + 7])} C${round1(px - 26)} ${round1(py + 22)} ${round1(px + 30)} ${round1(py + 18)} ${round1(px + 15.6 * scale)} ${round1(py - 13 * scale)}`}
          fill="none"
          stroke={GLOW}
          strokeWidth="3.4"
          strokeLinecap="round"
        />

        <path
          d={poly([-330, HALF], [330, HALF], [330, 330], [-330, 330])}
          fill="url(#dv-hero-land)"
        />
        <Coping v={HALF} from={-330} to={330} />
        <Leaf a={[LOW, -HALF]} b={[LOW + 26, 0]} foot={Z0} />
        <Leaf a={[LOW, HALF]} b={[LOW + 26, 0]} foot={-10} />
        <Leaf a={[HIGH, HALF]} b={[HIGH + 34, HALF - 13]} foot={Z2} />

        <path d={poly([26, 84], [120, 84], [120, 152], [26, 152])} fill="#7c5a3c" />
        {range(4).map((l) =>
          range(6).map((c) => (
            <g key={`${l}-${c}`} transform={move([36 + c * 15, 93 + l * 17])}>
              <ellipse cx="2" cy="2.4" rx="6.4" ry="4.4" fill={INK} opacity="0.3" />
              <circle r="5.4" fill={l % 2 ? "#8fcf6a" : "#4fa35c"} />
              <circle cx="-1.4" cy="-1.6" r="2.4" fill={l === 2 ? BRICK : "#c9ea9a"} />
            </g>
          )),
        )}
        <Tree p={[-150, 100]} r={17} warm />
        <Tree p={[-112, 118]} r={14} />
        <Tree p={[-2, 176]} r={20} />
        <Tree p={[46, 186]} r={15} warm />
        <Tree p={[150, 118]} r={18} />
        <rect x="18" y="24" width="524" height="392" fill="url(#dv-hero-sun)" />
      </g>
      <path d={FRAME} fill="none" stroke={STONE} strokeOpacity="0.5" strokeWidth="2" />
    </svg>
  );
}
