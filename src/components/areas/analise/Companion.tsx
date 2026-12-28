import type { ReactNode } from "react";
import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

const FUR = "#c3ae90";
const SHADE = "#917b63";
const FACE = "#f3e3c6";
const MASK = "#5a4238";
const INK = "#2a1a1c";
const CLAW = "#fff3da";
const YARN = "#87f53d";
const TAPE = "#ffc857";

export const limb = (d: string, c = FUR, w = 8) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);

/** Três garras por cima da vara. */
const Claws = ({ x, y = 8, c = CLAW }: { x: number; y?: number; c?: string }) => (
  <path
    d={`M${x - 3.6} ${y + 2.6} V${y - 3} M${x} ${y + 3} V${y - 3.8} M${x + 3.6} ${y + 2.6} V${y - 3}`}
    stroke={c}
    strokeWidth="2.6"
    strokeLinecap="round"
  />
);

/** Novelo com o fio dando a volta. */
export const Yarn = ({
  x,
  y,
  r = 6,
  c = YARN,
}: {
  x: number;
  y: number;
  r?: number;
  c?: string;
}) => (
  <g transform={`translate(${x} ${y}) scale(${r / 6})`}>
    <circle r="6" fill={c} />
    <path
      d="M-5.4 -1.6 C-2 -4.4 2 -4.4 5.2 -2 M-5.6 1.8 C-2 -1.2 2.6 -1 5.6 1.4 M-3.6 4.6 C-1 2 2.4 2 4.4 3.8"
      fill="none"
      stroke={INK}
      strokeOpacity="0.42"
      strokeWidth="1.3"
      strokeLinecap="round"
    />
  </g>
);

const Rod = () => (
  <g>
    <path d="M1 8 H63" stroke="#8a5636" strokeWidth="5" strokeLinecap="round" />
    <path d="M2 7 H62" stroke="#d99a5f" strokeWidth="1.8" strokeLinecap="round" />
  </g>
);

/** Rosto largo, com as manchas dos olhos caídas para fora. */
function Head({ happy = false }: { happy?: boolean }) {
  return (
    <g>
      <path
        d="M-16 0 C-17 -11 -8 -16 0 -16 C8 -16 17 -11 16 0 C15 10 8 13 0 13 C-8 13 -15 10 -16 0 Z"
        fill={SHADE}
      />
      <path
        d="M-6 -15 L-4 -19 L-1 -15.6 L2 -19.4 L5 -15 Z"
        fill={SHADE}
        stroke={SHADE}
        strokeLinejoin="round"
      />
      <path
        d="M-13.4 1 C-14 -8 -7 -11.6 0 -11.6 C7 -11.6 14 -8 13.4 1 C12.8 8.6 7 11.4 0 11.4 C-7 11.4 -12.8 8.6 -13.4 1 Z"
        fill={FACE}
      />
      <path
        d="M-2.4 -4 C-3.6 -7.6 -9.6 -7 -11.8 -2.6 C-14 1.4 -14 5.4 -11.6 5.6 C-8 5.8 -1.4 0.4 -2.4 -4 Z M2.4 -4 C3.6 -7.6 9.6 -7 11.8 -2.6 C14 1.4 14 5.4 11.6 5.6 C8 5.8 1.4 0.4 2.4 -4 Z"
        fill={MASK}
      />
      {happy ? (
        <HappyEyes x={0} y={-1.6} gap={13.4} r={3} ink={FACE} />
      ) : (
        <Eyes x={0} y={-1.8} gap={13.4} r={3} look={0.5} lookY={0.3} skin={MASK} ink={INK} />
      )}
      <path
        d="M-3.4 2.4 C-3.4 0.4 3.4 0.4 3.4 2.4 C3.4 4.6 1.4 5.4 0 5.4 C-1.4 5.4 -3.4 4.6 -3.4 2.4 Z"
        fill={INK}
      />
      {happy ? (
        <path d="M-4.6 6.6 Q0 12 4.6 6.6 Z" fill={INK} />
      ) : (
        <path
          d="M-5 6.6 Q0 10 5 6.6"
          fill="none"
          stroke={INK}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

/** Fita métrica de pano no pescoço, com as pontas soltas. */
const Tape = () => (
  <g fill="none">
    <path
      d="M22 38 Q32 46 42 38 M25 40 L23.4 55"
      stroke={TAPE}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
    <path
      d="M25.4 45 h-2.6 M25 49 h-2.6 M24.6 53 h-2.6 M29 42.8 v-2 M35 42.8 v-2"
      stroke={INK}
      strokeWidth="1.1"
    />
  </g>
);

/** Tronco e pernas encolhidas, para quem está de frente. */
const Trunk = () => (
  <g>
    <path
      d="M18 44 C17 34 24 30 32 30 C40 30 47 34 46 44 C46 54 41 59 32 59 C23 59 18 54 18 44 Z"
      fill={FUR}
    />
    <path
      d="M24 46 C24 40 28 38 32 38 C36 38 40 40 40 46 C40 53 37 56 32 56 C27 56 24 53 24 46 Z"
      fill={FACE}
      opacity="0.75"
    />
    {limb("M22 52 Q15 56 20 60", SHADE, 7)}
    {limb("M42 52 Q49 56 44 60", SHADE, 7)}
    <path
      d="M17 60 l-1.6 2.6 M20.4 61.6 l-1 2.2 M43.6 61.6 l1 2.2 M47 60 l1.6 2.6"
      stroke={CLAW}
      strokeWidth="2"
      strokeLinecap="round"
    />
  </g>
);

/** Pendurado de frente. `pull` troca o braço da direita pelo que ele estiver fazendo. */
export const pendurado = (pull?: ReactNode) => (
  <g>
    {pull ? null : <Rod />}
    <g className="an-balanco">
      {limb("M21 40 C12 32 12 20 15 10")}
      {pull ?? limb("M43 40 C52 32 52 20 49 10")}
      <Trunk />
      <Tape />
      <g className="an-cabeca">
        <g transform="translate(32 26) rotate(-7)">
          <Head />
        </g>
      </g>
      <Claws x={15} />
      {pull ? null : (
        <>
          <Claws x={49} />
          <path d="M49 15 Q57 20 56 27" fill="none" stroke={YARN} strokeWidth="1.6" />
          <Yarn x={56} y={32} r={5.6} />
        </>
      )}
    </g>
  </g>
);

/** Parado, pendurado de frente; andando, vai pela vara de barriga para cima; comemorando, solta o fio. */
export const COMPANION: CompanionDraw = ({ mood }) => {
  if (mood === "comemora")
    return (
      <g>
        <Rod />
        <path
          className="c-extra"
          d="M53 29 C58 20 63 13 56 11 C49 10 50 19 56 20 C64 21 63 34 58 38 C52 43 47 37 53 34 C62 31 63 50 55 58"
          fill="none"
          stroke={YARN}
          strokeWidth="2.6"
          strokeLinecap="round"
        />
        <g className="an-balanco">
          {limb("M21 40 C12 32 12 20 15 10")}
          {limb("M43 41 C48 41 52 37 53 31")}
          <path
            d="M50 29 L48.6 25.4 M53 28 V24 M56 29 L58 26"
            stroke={CLAW}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <Trunk />
          <Tape />
          <g transform="translate(31 26) rotate(-12)">
            <Head happy />
          </g>
          <Claws x={15} />
        </g>
      </g>
    );
  if (mood === "andando")
    return (
      <g>
        <Rod />
        <g className="c-leg-b">
          {limb("M15 40 C11 30 9 20 9 11", SHADE, 7)}
          <Claws x={9} c="#d9c4a0" />
          {limb("M40 40 C39 28 38 20 38 11", SHADE, 7)}
          <Claws x={38} c="#d9c4a0" />
        </g>
        <path
          d="M6 38 C5 30 14 32 22 35 C32 38 40 34 47 36 C54 40 50 52 38 56 C24 60 8 52 6 38 Z"
          fill={FUR}
        />
        <path d="M14 36 C22 40 34 40 42 37 C40 46 20 46 14 36 Z" fill={FACE} opacity="0.75" />
        <g className="c-leg-a">
          {limb("M22 42 C24 30 24 20 23 11")}
          <Claws x={23} />
          {limb("M46 44 C57 34 57 20 55 11")}
          <Claws x={55} />
        </g>
        <path
          d="M37 40 Q42 50 50 48"
          fill="none"
          stroke={TAPE}
          strokeWidth="4"
          strokeLinecap="round"
        />
        <g transform="translate(46 34) rotate(10) scale(.94)">
          <Head />
        </g>
        <Yarn x={20} y={56} r={5.4} />
      </g>
    );
  return pendurado();
};
