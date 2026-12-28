// O que ocupa cada uma das catorze eclusas, visto de cima e um pouco de lado. Cabe em -34..34. O que
// tem `data-x` é miudeza: some quando a câmara está vazia e só a marca do desenho aparece no fundo.
import type { ReactNode } from "react";
import { range, round1 } from "@/components/lesson/draw";

export const INK = "#0f2b36";
export const STONE = "#dbe4de";
export const STONE2 = "#a8bab4";
export const STONE3 = "#768d89";
const WOOD = "#d19a63";
export const BARK = "#8c5736";
export const BRICK = "#e0704f";
const RUST = "#a9472f";
export const LIME = "#d6f25c";
const MOSS = "#8fae28";
export const CLOTH = "#f6f8ef";
const FOLD = "#c2d0cc";
export const WATER = "#2f9fe0";
export const DEEP = "#1468a6";
export const FOAM = "#d9f3fd";
export const GLOW = "#ffdf85";
const SKIN = "#e9b48c";

/** Sombra de manhã: cai para baixo e para a direita. */
const Shade = ({ d }: { d: string }) => (
  <path d={d} transform="translate(3 4)" fill={INK} opacity="0.28" data-x="" />
);
const HULL = "M-29 -9.6 C-10 -15 14 -13 32 0 C14 13 -10 15 -29 9.6 Q-31.4 0 -29 -9.6 Z";

/** Casco visto de cima: borda clara, fundo escuro. */
function Boat({ rim, floor, d = HULL }: { rim: string; floor: string; d?: string }) {
  return (
    <>
      <Shade d={d} />
      <path d={d} fill={rim} />
      <path d={d} transform="translate(-0.4 0) scale(.84 .74)" fill={floor} data-x="" />
    </>
  );
}
/** Quem rema, visto de cima: ombros e chapéu. */
const Rower = ({ x, c }: { x: number; c: string }) => (
  <g transform={`translate(${x} 0)`} data-x="">
    <ellipse rx="3.4" ry="6" fill={c} />
    <circle r="3.6" fill={GLOW} />
    <circle r="1.7" fill={WOOD} />
  </g>
);
const Pier = ({ d }: { d: string }) => (
  <>
    <Shade d={d} />
    <path d={d} fill={STONE2} />
    <path d={d} transform="translate(0 -3)" fill={STONE} data-x="" />
  </>
);

export const CARGAS: readonly ReactNode[] = [
  <g key="remo" transform="rotate(-24)">
    <path
      d="M4 -8 L-7 -27 M4 8 L-7 27"
      stroke={WOOD}
      strokeWidth="2.6"
      strokeLinecap="round"
      fill="none"
    />
    <path d="M-5 -22 L-13 -31 L-8 -33 L-2 -24 Z M-5 22 L-13 31 L-8 33 L-2 24 Z" fill={CLOTH} />
    <Boat rim={WOOD} floor={BARK} />
    <path d="M14 -9 V9 M-20 -9.6 V9.6" stroke={WOOD} strokeWidth="4.4" data-x="" />
    <rect x="-13" y="-8.4" width="19" height="17" rx="1.4" fill={CLOTH} />
    <path
      d="M-13 4.6 H6 V7.2 a1.4 1.4 0 0 1 -1.4 1.4 H-11.6 a1.4 1.4 0 0 1 -1.4 -1.4 Z"
      fill={FOLD}
      data-x=""
    />
    <path
      d="M-3.5 -8.4 V8.6 M-13 0 H6 M-3.5 0 C-9 -6 -9.6 0 -3.5 0 C2.6 -6 3 0 -3.5 0"
      fill="none"
      stroke={RUST}
      strokeWidth="1.8"
      data-x=""
    />
  </g>,
  <g key="roda">
    <Pier d="M-33 21 H34 V31 H-33 Z" />
    <path d="M-36 -30 H-10 V-24 H-36 Z" fill={BARK} />
    <path d="M-36 -30 H-9 C-1 -30 4 -24 6 -14 L1 -12 C-1 -20 -4 -25 -10 -25 H-36 Z" fill={FOAM} />
    <path d="M-8 -1 H22 V4 H-8 Z" fill={BARK} />
    <g className="dv-wheel" style={{ transformOrigin: "-9px 1px" }}>
      <g transform="translate(-9 1)" fill="none" stroke={WOOD}>
        {range(10).map((i) => (
          <g key={i} transform={`rotate(${i * 36})`}>
            <path d="M0 0 V-20" strokeWidth="2" data-x="" />
            <path d="M-3.4 -23.6 L3 -14" stroke={BARK} strokeWidth="3.8" />
          </g>
        ))}
        <circle r="21" strokeWidth="2.8" />
        <circle r="13" strokeWidth="2.8" />
        <circle r="4" fill={INK} strokeWidth="2.4" />
      </g>
    </g>
    <path d="M-31 23 q4 -5 8 -1 q5 -5 9 0 q5 -4 9 1 Z" fill={FOAM} data-x="" />
    <path d="M18 22 V-7 a6.4 6.4 0 0 1 12.8 0 V22 Z" fill={BRICK} />
    <path d="M25.4 22 V-13 a6.4 6.4 0 0 1 5.4 6 V22 Z" fill={RUST} data-x="" />
    <path
      d="M24.4 -12 V-21 H14"
      fill="none"
      stroke={INK}
      strokeWidth="3.4"
      strokeLinejoin="round"
    />
    <path d="M30 0 H36 V8" fill="none" stroke={RUST} strokeWidth="4.4" strokeLinejoin="round" />
    <path d="M36 11 q3 4.6 0 6.6 q-3 -2 0 -6.6 Z" fill={FOAM} data-x="" />
  </g>,
  <g key="canoas" transform="rotate(-18)">
    {[
      [-13, 1, BRICK, RUST, LIME, -4],
      [13, -1, LIME, MOSS, BRICK, 4],
    ].map(([y, s, rim, floor, shirt, x]) => (
      <g key={y} transform={`translate(${x} ${y}) scale(${s} 1)`}>
        <path
          d="M-30 -6 L-41 -10 M-30 6 L-41 10"
          stroke={FOAM}
          strokeWidth="2"
          strokeLinecap="round"
          data-x=""
        />
        <Boat
          rim={rim as string}
          floor={floor as string}
          d="M-33 0 C-18 -10.6 16 -10.6 34 0 C16 10.6 -18 10.6 -33 0 Z"
        />
        <path d="M-6 -12 L5 12" stroke={WOOD} strokeWidth="2.2" strokeLinecap="round" />
        <Rower x={-9} c={shirt as string} />
      </g>
    ))}
  </g>,
  <g key="peneiras">
    <path d="M-34 -21 L-24 -31 L35 16 L26 28 Z" fill={BARK} />
    {[
      [-19, -13, 7.4, 1.8],
      [1, 3, 4.6, 1.3],
      [20, 18, 2.7, 0.9],
    ].map(([x = 0, y = 0, gap = 1, w]) => {
      const r = 11.6;
      const at = range(Math.floor(r / gap) * 2 + 1).map((i) => (i - Math.floor(r / gap)) * gap);
      const net = at.map((v) => {
        const h = round1(Math.sqrt(r * r - v * v));
        return `M${round1(v)} ${-h} V${h} M${-h} ${round1(v)} H${h}`;
      });
      return (
        <g key={x} transform={`translate(${x} ${y})`}>
          <circle cx="2.4" cy="3.6" r="14" fill={INK} opacity="0.3" data-x="" />
          <circle r="14" fill={WOOD} />
          <circle r={r} fill={INK} data-x="" />
          <path d={net.join(" ")} stroke={CLOTH} strokeWidth={w} data-x="" />
        </g>
      );
    })}
    <path
      d="M-25 -17 h5 v5 h-5 Z M-16 -9 h3.6 v3.6 h-3.6 Z M-3 -1 h3.4 v3.4 h-3.4 Z M18 15 h2.4 v2.4 h-2.4 Z"
      fill={LIME}
      data-x=""
    />
  </g>,
  <g key="barcaca" transform="rotate(-14)">
    <Boat rim={STONE} floor={INK} d="M-35 -17 H18 C30 -17 37 -8 37 0 C37 8 30 17 18 17 H-35 Z" />
    <path d="M-28 -12 H17 V12 H-28 Z" fill={BRICK} />
    <path d="M-28 4 H17 V12 H-28 Z" fill={RUST} data-x="" />
    <path d="M-28 -12 H17 L13 -8 H-24 Z" fill="#f29a7c" data-x="" />
    <path d="M-16 -12 V12 M5 -12 V12" stroke={CLOTH} strokeWidth="2.4" data-x="" />
    <path d="M-28 -1 H17" stroke={CLOTH} strokeWidth="2.4" data-x="" />
    <circle cx="-5.5" cy="-1" r="5.8" fill={LIME} data-x="" />
    <path d="M-8.4 -1 L-6.2 1.3 L-2.4 -3" fill="none" stroke={INK} strokeWidth="1.9" data-x="" />
    <circle cx="27" r="2.6" fill={WOOD} data-x="" />
  </g>,
  <g key="casinha">
    <Pier d="M-31 22 H31 L27 32 H-27 Z" />
    <path d="M-23 -10 H23 V26 H-23 Z" fill={STONE} />
    <path d="M13 -10 H23 V26 H13 Z" fill={STONE2} data-x="" />
    <path
      d="M-23 -2 H-17 M-23 14 H-16 M-20 6 H-14 M17 2 H23 M15 18 H23"
      stroke={STONE3}
      strokeWidth="1.8"
      data-x=""
    />
    <path d="M-31 -8 L-17 -31 H17 L31 -8 Z" fill="#3f7fb5" />
    <path
      d="M-31 -8 H31 L28.4 -12.4 H-28.4 Z M-24 -19.6 H24 M-20 -26 H20"
      fill="#28598a"
      stroke="#28598a"
      strokeWidth="1.6"
      data-x=""
    />
    <path d="M-12 -4 H11 V26 H-12 Z" fill={BARK} />
    {[1, 10, 19].map((y) => (
      <g key={y} data-x="">
        <rect x="-8.6" y={y - 3.4} width="8" height="7" rx="1.2" fill={GLOW} />
        <circle cx="-4.6" cy={y - 0.6} r="1.4" fill={INK} />
        <path d="M-4.6 -0.4 v2.8" transform={`translate(0 ${y})`} stroke={INK} strokeWidth="1.3" />
      </g>
    ))}
    <path d="M4 8 L1.6 19 L5 16.6 L8.6 19 L6.6 8 Z" fill={RUST} data-x="" />
    <circle cx="5.4" cy="7" r="5" fill={BRICK} />
    <circle cx="5.4" cy="7" r="2.3" fill="none" stroke={CLOTH} strokeWidth="1.2" data-x="" />
  </g>,
  <g key="planta" transform="rotate(-9)">
    <Shade d="M-33 -20 H33 V22 H-33 Z" />
    <path d="M-33 -20 H33 V22 H-33 Z" fill={CLOTH} />
    <path
      d="M-33 -20 a4 4 0 0 1 8 0 V22 a4 4 0 0 1 -8 0 Z M25 -20 a4 4 0 0 1 8 0 V22 a4 4 0 0 1 -8 0 Z"
      fill={FOLD}
    />
    <g fill="none" stroke={DEEP} strokeWidth="1.8" data-x="">
      <path d="M-19 -13 H18 M-19 14 H18 M-19 -9 H-8 L-2 0 L-8 9 H-19 M18 -9 H9 L15 0 L9 9 H18" />
      <path d="M-2 0 H15 M-4 -17 V-14 M9 -17 V-14 M-4 -16 H9" strokeWidth="1.2" />
    </g>
    <path
      d="M-29 -26 L29 -27 L30 27 L-30 28 Z"
      fill="none"
      stroke={LIME}
      strokeWidth="1.6"
      data-x=""
    />
    {[
      [-29, -26],
      [29, -27],
      [30, 27],
      [-30, 28],
    ].map(([x, y]) => (
      <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
        <path d="M-2.6 -8 H2.6 V3 L0 7 L-2.6 3 Z" fill={BARK} />
        <path d="M-2.6 -8 H2.6 V-3.6 H-2.6 Z" fill={LIME} />
      </g>
    ))}
  </g>,
  <g key="porto">
    <Shade d="M-36 -25 H36 V-7 H-36 Z" />
    <path d="M-36 -25 H36 V-7 H-36 Z" fill={STONE} />
    <path d="M-36 -11 H36 V-7 H-36 Z" fill={STONE3} data-x="" />
    {[-31, -12, 7, 26].map((x) => (
      <g key={x}>
        <path d={`M${x - 2.6} -8 h8 V30 h-8 Z`} fill={WOOD} />
        <path
          d={`M${x - 2.6} 0 h8 M${x - 2.6} 7 h8 M${x - 2.6} 14 h8 M${x - 2.6} 21 h8`}
          stroke={BARK}
          strokeWidth="1.5"
          data-x=""
        />
      </g>
    ))}
    {[
      [-18.9, 5, BRICK],
      [0, 11, LIME],
      [19, 3, CLOTH],
    ].map(([x, y, c]) => (
      <path
        key={x}
        d={`M${x} ${y} c7 6 6 14 4.4 20 h-8.8 c-1.6 -6 -2.6 -14 4.4 -20 Z M${x} ${(y as number) + 6} c-3 3 -2.8 6 -2 10 h4 c0.8 -4 1 -7 -2 -10 Z`}
        fill={c as string}
        fillRule="evenodd"
      />
    ))}
    <path
      d="M-13 -10 V-29 a13 12 0 0 1 26 0 V-10 H7.4 V-27 a7.4 7 0 0 0 -14.8 0 V-10 Z"
      fill={BRICK}
    />
    <path d="M7.4 -10 V-27 L13 -29 V-10 Z" fill={RUST} data-x="" />
    <path
      d="M-5.6 -20 V-9 M-1.9 -22 V-9 M1.9 -22 V-9 M5.6 -20 V-9"
      stroke={INK}
      strokeWidth="1.7"
      data-x=""
    />
  </g>,
  <g key="reparo">
    <path d="M-34 -21 H34 M-34 -13 H34" stroke={WOOD} strokeWidth="2.6" />
    {range(7).map((i) => (
      <path key={i} d={`M${-35 + i * 11} -9 V-26 l2.2 -3.4 l2.2 3.4 V-9 Z`} fill={CLOTH} />
    ))}
    <Pier d="M-34 10 H34 V20 H-34 Z" />
    <path d="M-19 -4 L-15 11 M15 -4 L11 11" stroke={BARK} strokeWidth="3.8" />
    <path d="M-28 -9 H30 C27 2 18 8 8 8 H-14 C-22 8 -27 0 -28 -9 Z" fill={BRICK} />
    <path d="M-26 -2 C-23 5 -19 8 -14 8 H8 C16 8 23 4 27 -2 Z" fill={RUST} data-x="" />
    <path d="M-30 -11.6 H32 V-7.4 H-30 Z" fill={STONE} />
    <path d="M-4 -4 H9 V5 H-4 Z" fill={WOOD} data-x="" />
    <path
      d="M-2 -2 h0.1 M7 -2 h0.1 M-2 3 h0.1 M7 3 h0.1"
      stroke={INK}
      strokeWidth="2"
      strokeLinecap="round"
      data-x=""
    />
    <path d="M-34 23 H34 V31 H-34 Z" fill={LIME} />
    <path
      d={range(9)
        .map((i) => `M${-28 + i * 7} 23 v${i % 2 ? 3.4 : 5.6}`)
        .join(" ")}
      stroke={INK}
      strokeWidth="1.6"
      data-x=""
    />
  </g>,
  <g key="torre">
    <Pier d="M-26 24 H26 L22 33 H-22 Z" />
    <path d="M-12 -18 H12 L15 28 H-15 Z" fill={STONE} />
    <path d="M4 -18 H12 L15 28 H5 Z" fill={STONE2} data-x="" />
    <path d="M-17 -16 L0 -37 L17 -16 Z" fill={BRICK} />
    <path d="M0 -37 L17 -16 H5 Z" fill={RUST} data-x="" />
    {[-11, 2, 15].map((y) => (
      <g key={y}>
        <path d={`M-5 ${y + 8} V${y + 1} a4.6 4.6 0 0 1 9.2 0 V${y + 8} Z`} fill={INK} />
        <path
          d={`M-3 ${y + 6.4} V${y + 1.4} a2.6 2.6 0 0 1 5.2 0 V${y + 6.4} Z`}
          fill={GLOW}
          data-x=""
        />
      </g>
    ))}
    {[
      [-28, 6],
      [21, -8],
    ].map(([x = 0, y = 0]) => (
      <g key={x}>
        <path d={`M${x} -18 h7.4 V30 h-7.4 Z`} fill={CLOTH} />
        <path d={`M${x} ${y} h7.4 V30 h-7.4 Z`} fill={WATER} data-x="" />
        <path
          d={range(7)
            .map((i) => `M${x} ${-12 + i * 6} h${i % 2 ? 3 : 5}`)
            .join(" ")}
          stroke={INK}
          strokeWidth="1.5"
          data-x=""
        />
      </g>
    ))}
  </g>,
  <g key="dividida">
    {[
      [-19, -14, STONE, BRICK],
      [-15, 15, BRICK, CLOTH],
    ].map(([x, y, rim, load]) => (
      <g key={y} transform={`translate(${x} ${y})`}>
        <Boat
          rim={rim as string}
          floor={INK}
          d="M-17 -10 H6 C15 -9 19 -4 19 0 C19 4 15 9 6 10 H-17 Z"
        />
        <path d="M-12 -5.6 H5 V5.6 H-12 Z" fill={load as string} data-x="" />
      </g>
    ))}
    <path
      d="M10 -35 C2 -22 16 -10 10 1 C5 12 15 22 9 34"
      fill="none"
      stroke={BARK}
      strokeWidth="2"
    />
    {[
      [9, -32],
      [7.4, -24],
      [10.4, -15],
      [11.6, -6],
      [8.8, 4],
      [8.4, 13],
      [11, 22],
      [9.8, 31],
    ].map(([x, y]) => (
      <circle key={y} cx={x} cy={y} r="3.2" fill={LIME} />
    ))}
    <g transform="translate(26 2) rotate(-90)">
      <path
        d="M-13 -4 L-22 -9 M-13 4 L-22 9"
        stroke={FOAM}
        strokeWidth="2"
        strokeLinecap="round"
        data-x=""
      />
      <Boat rim={LIME} floor={MOSS} d="M-11 -6 C0 -8 9 -5 15 0 C9 5 0 8 -11 6 Z" />
    </g>
  </g>,
  <g key="dique">
    <Shade d="M-37 -12 Q0 -34 37 -12 V8 Q0 -12 -37 8 Z" />
    <path d="M-37 -13 Q0 -35 37 -13 V22 Q0 4 -37 22 Z" fill={STONE2} />
    <path d="M-37 -13 Q0 -35 37 -13 V-5 Q0 -27 -37 -5 Z" fill={STONE} />
    <path
      d="M-30 6 L-24 3.6 M-30 14 L-20 10 M24 3.6 L30 6 M20 10 L30 14 M-22 -4 V3 M22 -4 V3"
      stroke={STONE3}
      strokeWidth="1.8"
      data-x=""
    />
    <path d="M-12 -23.4 Q0 -25 12 -23.4 L15 14 Q0 10 -15 14 Z" fill={WATER} />
    <path
      d="M-7 -20 L-8.6 12 M0 -21 V11 M7 -20 L8.6 12"
      stroke={FOAM}
      strokeWidth="2.6"
      strokeLinecap="round"
      data-x=""
    />
    <path
      d="M-22 18 q5 -9 11 -4 q5 -7 11 -1 q6 -6 11 1 q7 -4 11 4 q-3 10 -12 8 q-5 6 -11 1 q-7 4 -11 -1 q-8 1 -10 -8 Z"
      fill={FOAM}
    />
    <path d="M17 -1 Q28 1.6 37 6" fill="none" stroke={BRICK} strokeWidth="3" />
    <path d="M27 -6 L22 -16 H32 Z" fill={BRICK} />
  </g>,
  <g key="mesa">
    <Shade d="M-33 -26 H33 V30 H-33 Z" />
    <path d="M-33 -26 H33 V30 H-33 Z" fill={BARK} data-x="" />
    <path
      d="M-33 -15 H33 M-33 -4 H33 M-33 7 H33 M-33 18 H33"
      stroke="#6d4029"
      strokeWidth="1.8"
      data-x=""
    />
    <circle r="31" cy="2" fill="url(#dv-lamp)" data-x="" />
    {[
      [-24, 7, -74],
      [24, 7, 74],
      [0, 26, 180],
    ].map(([x, y, a]) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${a})`}>
        <rect x="-6.4" y="-6" width="12.8" height="12" rx="2.4" fill={LIME} />
        <rect x="-7.4" y="-8.4" width="14.8" height="4.6" rx="2" fill={MOSS} />
      </g>
    ))}
    <circle r="18" cy="2" fill={WOOD} />
    <path d="M-12 -4 L-3 -7 L4 -4 L12 -7 V10 L4 13 L-3 10 L-12 13 Z" fill={CLOTH} />
    <path d="M-3 -7 V10 M4 -4 V13" stroke={FOLD} strokeWidth="1.4" data-x="" />
    <path d="M-9 7 C-4 1 0 8 3 3 S8 0 9 -2" fill="none" stroke={DEEP} strokeWidth="2" data-x="" />
    <path d="M-4 -26 a4 4.4 0 0 1 8 0" fill="none" stroke={INK} strokeWidth="2" />
    <path d="M-6 -26 H6 L7.4 -12 H-7.4 Z" fill={INK} />
    <path d="M-3.6 -23.4 H3.6 L4.4 -14.6 H-4.4 Z" fill={GLOW} />
  </g>,
  <g key="embarcadouro">
    <Shade d="M-35 -27 H35 V-13 H-35 Z" />
    <path d="M-35 -28 H35 V30 H23 V-13 H-23 V30 H-35 Z" fill={WOOD} />
    <path
      d="M-23 -28 V-13 M-11 -28 V-13 M0 -28 V-13 M11 -28 V-13 M23 -28 V-13 M-35 -4 H-23 M-35 6 H-23 M-35 16 H-23 M23 -4 H35 M23 6 H35 M23 16 H35"
      stroke={BARK}
      strokeWidth="1.7"
      data-x=""
    />
    <path
      d="M-17 -1 V-7 H-9 M9 -7 H17 V-1 M-17 17 V23 H-9 M9 23 H17 V17"
      fill="none"
      stroke={LIME}
      strokeWidth="4"
    />
    <path
      d="M-23 -9 Q-14 4 -23 12 M23 -9 Q14 4 23 12"
      fill="none"
      stroke={CLOTH}
      strokeWidth="1.6"
      data-x=""
    />
    {[-29, 29].map((x) => (
      <g key={x}>
        <circle cx={x} cy="26" r="4" fill={INK} />
        <circle cx={x} cy="25" r="2" fill={STONE} data-x="" />
      </g>
    ))}
    <circle cx="0" cy="-20.6" r="6.4" fill={CLOTH} />
    <circle
      cx="0"
      cy="-20.6"
      r="6.4"
      fill="none"
      stroke={BRICK}
      strokeWidth="4"
      strokeDasharray="5 5"
      data-x=""
    />
    <circle cx="0" cy="-20.6" r="2.8" fill={BARK} data-x="" />
    <path d="M-29 -26 V-39" stroke={INK} strokeWidth="2.2" />
    <path d="M-29 -39 L-15 -35 L-29 -31 Z" fill={LIME} />
  </g>,
];

/** Gente na margem, quando a eclusa abre. */
export function Folk({ x, y, c }: { x: number; y: number; c: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <ellipse cx="2.4" cy="3" rx="5" ry="3" fill={INK} opacity="0.3" />
      <path d="M-4.4 2 C-4.4 -5.6 4.4 -5.6 4.4 2 Q0 4.6 -4.4 2 Z" fill={c} />
      <circle cy="-6" r="3.7" fill={SKIN} />
      <path d="M-3.7 -6.4 a3.7 3.7 0 0 1 7.4 0 Z" fill={BARK} />
    </g>
  );
}

/** Copa de árvore vista de cima, com raio de uns 14. */
export function Crown({ warm }: { warm?: boolean }) {
  return (
    <>
      <ellipse cx="6" cy="7" rx="14" ry="11" fill={INK} opacity="0.28" />
      <path
        d="M0 -15 C9 -16 14 -9 14 -3 C18 5 11 14 3 12 C-5 17 -15 10 -14 1 C-18 -7 -9 -16 0 -15 Z"
        fill={warm ? "#5a9446" : "#2f8059"}
      />
      <path
        d="M-2 -12 C5 -13 9 -8 7 -4 C7 2 1 1 -2 3 C-7 5 -12 1 -11 -4 C-11 -9 -7 -12 -2 -12 Z"
        fill={warm ? "#97c665" : "#5bb078"}
      />
    </>
  );
}

/** Veleiro do lago. */
export const Sail = () => (
  <>
    <path d="M-15 9 H16 L10 17 H-10 Z" fill={BARK} />
    <path d="M-1 6 V-21 L-14 6 Z" fill={CLOTH} />
    <path d="M2 6 V-16 L13 6 Z" fill={LIME} />
    <path
      d="M-24 22 q6 -5 12 0 t12 0 t12 0 t12 0"
      fill="none"
      stroke={FOAM}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </>
);
