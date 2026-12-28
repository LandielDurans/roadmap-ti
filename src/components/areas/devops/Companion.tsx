import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

const FUR = "#a56c48";
const DARK = "#754730";
const CREAM = "#f6e3c6";
const INK = "#24140f";
const VEST = "#d6f25c";
const SEAM = "#9dba2c";
const WOOD = "#e0bd86";
const STEEL = "#d5e6ec";

/** Cabeça de lontra, de frente: larga e chata, orelha pequena, focinho claro e nariz largo. Centro em 0 0. */
function Head({ happy = false }: { happy?: boolean }) {
  return (
    <g>
      <circle cx="-13.6" cy="-6" r="3.6" fill={DARK} />
      <circle cx="13.6" cy="-6" r="3.6" fill={DARK} />
      <path
        d="M0 -10.6 C8.4 -10.6 14.6 -7.8 16.6 0 C18.8 8.6 10 13 0 13 C-10 13 -18.8 8.6 -16.6 0 C-14.6 -7.8 -8.4 -10.6 0 -10.6 Z"
        fill={FUR}
      />
      <path
        d="M0 -0.4 C3.4 -2.6 8 -1.4 10.4 1.6 C14.6 6.4 9 13 0 13 C-9 13 -14.6 6.4 -10.4 1.6 C-8 -1.4 -3.4 -2.6 0 -0.4 Z"
        fill={CREAM}
      />
      {happy ? (
        <HappyEyes x={0} y={-3.4} gap={16.4} r={3.6} ink={INK} />
      ) : (
        <Eyes x={0} y={-3.2} gap={16.6} r={3.4} look={-0.5} lookY={0.7} skin={FUR} ink={INK} />
      )}
      <path
        d={happy ? "M-5 6.4 Q0 13 5 6.4 Z" : "M0 4 V6.4 M-4.6 6 Q-2.4 8.8 0 6.4 Q2.4 8.8 4.6 6"}
        fill={happy ? INK : "none"}
        stroke={INK}
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M-4.8 -0.6 C-4.8 -2.8 4.8 -2.8 4.8 -0.6 C4.8 2 1.8 4.4 0 4.4 C-1.8 4.4 -4.8 2 -4.8 -0.6 Z"
        fill={INK}
      />
      <path
        d="M-11 4 L-19 2.4 M-11 7 L-18.4 8 M11 4 L19 2.4 M11 7 L18.4 8"
        stroke={CREAM}
        strokeWidth="1"
        strokeLinecap="round"
      />
    </g>
  );
}

/** Croque: vara com ponta de ferro e gancho, do cabo, em 0 0, à ponta. `s` é o lado do gancho. */
const pole = (h: number, s: 1 | -1 = 1) => (
  <g fill="none" strokeLinecap="round">
    <path d={`M0 0 V${-h}`} stroke={WOOD} strokeWidth="3" />
    <path
      d={`M0 ${-h + 3} V${-h - 4} M0 ${-h} C${s * 6.6} ${-h - 3} ${s * 8} ${-h + 5} ${s * 3.6} ${-h + 6}`}
      stroke={STEEL}
      strokeWidth="2.6"
    />
  </g>
);

const paw = (x: number, y: number, r = 3.6) => <circle cx={x} cy={y} r={r} fill={DARK} />;
/** Pata de trás, espalmada, com a membrana entre os dedos. */
const foot = (x: number, y: number, a: number) => (
  <path
    transform={`translate(${x} ${y}) rotate(${a})`}
    d="M-3 4 C-5 0 -5.4 -4 -3.6 -5 Q-2 -5.4 -1.6 -3.6 Q0 -7.6 1.6 -3.6 Q2 -5.4 3.6 -5 C5.4 -4 5 0 3 4 Z"
    fill={DARK}
  />
);
const limb = (d: string, w = 6) => (
  <path d={d} fill="none" stroke={FUR} strokeWidth={w} strokeLinecap="round" />
);

/** Lontra eclusseira, de colete e croque. Andando, nada de costas; comemorando, rodopia na água. */
export const COMPANION: CompanionDraw = ({ mood }) => {
  if (mood === "comemora")
    return (
      <g>
        <ellipse cx="32" cy="55" rx="27" ry="7" fill="#1b9be0" />
        <g className="c-body">
          <path d="M42 54 C54 54 60 46 55 37 C53 33 49 35 50 39 C51 44 47 47 40 48 Z" fill={DARK} />
          {limb("M25 40 Q9 38 8 20")}
          {limb("M39 40 Q55 36 56 13")}
          <g transform="translate(0 20.5) rotate(82)">{pole(56)}</g>
          <path d="M22 55 C20 44 21 32 32 32 C43 32 44 44 42 55 Z" fill={FUR} />
          <path
            d="M22 53 C20 42 23 33 28 33 L31 53 Z M42 53 C44 42 41 33 36 33 L33 53 Z"
            fill={VEST}
          />
          <path d="M28 33 L32 45 L36 33 Z" fill={CREAM} />
          {paw(8, 19)}
          {paw(56, 12.4)}
          <g transform="translate(32 26) rotate(-7)">
            <Head happy />
          </g>
        </g>
        <path
          d="M6 55 C12 49 18 56 24 52 C30 49 36 56 42 52 C48 49 54 55 58 54 C54 61 44 63 32 63 C18 63 9 61 6 55 Z"
          fill="#57c4f2"
        />
        <path
          className="dv-drops"
          d="M4 42 q3 4 0 6 q-3 -2 0 -6 Z M61 30 q3 4 0 6 q-3 -2 0 -6 Z M22 4 q2.6 3.6 0 5.4 q-2.6 -1.8 0 -5.4 Z"
          fill="#a9e2fb"
        />
      </g>
    );
  if (mood === "andando")
    return (
      <g>
        <ellipse cx="33" cy="50" rx="30" ry="6.4" fill="#1b9be0" />
        <g className="c-body">
          <path d="M50 48 C56 50 62 46 62 39 C62 35 58 36 57 39 C56 42 52 43 48 43 Z" fill={DARK} />
          <g className="c-leg-b">
            {limb("M44 44 Q50 40 49 34", 5.4)}
            {foot(48.6, 31, -8)}
          </g>
          <g className="c-leg-a">
            {limb("M40 42 Q42 36 40 31", 5.4)}
            {foot(39.6, 28, -16)}
          </g>
          <path d="M22 34 C32 32 48 36 52 45 C50 53 30 55 20 50 Z" fill={FUR} />
          <path d="M22 36 C27 33 33 33 37.6 35 L38 53 C31 54 26 53 21 50 Z" fill={VEST} />
          <path d="M34 33.8 L37.6 35 L38 53 H34.4 Z" fill={SEAM} />
          <g transform="translate(15 52) rotate(74)">{pole(42)}</g>
          {limb("M26 41 Q32 40 34 45", 5.4)}
          {paw(35, 46, 3.4)}
          <g transform="translate(18 27) rotate(-14)">
            <Head />
          </g>
        </g>
        <path
          d="M2 51 C8 48 13 53 19 51 C25 49 30 54 36 52 C42 50 47 54 53 52 C57 50.6 61 52 64 51 C60 56 48 58 33 58 C17 58 6 56 2 51 Z"
          fill="#57c4f2"
        />
      </g>
    );
  return (
    <g className="c-body">
      <path
        d="M36 56 C46 60 58 60 61 50 C62.4 45 58 44 56.6 48 C54.6 52.6 48 51 42 46 Z"
        fill={DARK}
      />
      <g transform="translate(9 62) rotate(2)">{pole(54, -1)}</g>
      <path d="M21 58 C19 46 22 36 24 26 H42 C44 36 47 46 45 58 Q33 62 21 58 Z" fill={FUR} />
      <path d="M27 26 H39 L41 57 Q33 60 25 57 Z" fill={CREAM} />
      <path
        d="M23.6 29.6 C21.6 37 20.6 43 20.8 49 L30 50 L29.4 31 Z M42.4 29.6 C44.4 37 45.4 43 45.2 49 L36 50 L36.6 31 Z"
        fill={VEST}
      />
      <path
        d="M21.4 41 L29.8 42 V45.6 L20.9 44.6 Z M44.6 41 L36.2 42 V45.6 L45.1 44.6 Z"
        fill={SEAM}
      />
      <path
        d="M17 60.6 Q18 55.4 25 55.4 Q31 55.4 31 60.6 Z M35 60.6 Q35 55.4 41 55.4 Q48 55.4 49 60.6 Z"
        fill={DARK}
      />
      {limb("M43 34 Q50 38 48 45")}
      {paw(47.6, 46)}
      {limb("M24 34 Q17 38 12.4 34")}
      {paw(12, 33.6)}
      <g className="dv-head">
        <g transform="translate(34 17) rotate(-6)">
          <Head />
        </g>
      </g>
    </g>
  );
};
