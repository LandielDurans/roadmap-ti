import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

const SKIN = "#4fd6bd";
const SHADE = "#2a9f8c";
const BELLY = "#c9fbef";
const INK = "#0e2b2f";
const CAP = "#ff8f68";
const CAP_DARK = "#c9553a";

/** Pata de lagartixa: a perna e os três dedos de ponta redonda, que grudam em qualquer parede. */
function Leg({ d, x, y, a, on }: { d: string; x: number; y: number; a: number; on: "a" | "b" }) {
  return (
    <g className={`c-leg-${on}`}>
      <path d={d} fill="none" stroke={SHADE} strokeWidth="5.4" strokeLinecap="round" />
      <g transform={`translate(${x} ${y}) rotate(${a})`} fill={SKIN}>
        <circle cx="0.6" cy="-4.4" r="2.5" />
        <circle cx="3.4" cy="0" r="2.7" />
        <circle cx="0.6" cy="4.4" r="2.5" />
        <circle r="3" />
      </g>
    </g>
  );
}

/** Cauda que afina: três traços emendados. */
const tail = (parts: readonly [string, number][]) => (
  <g className="fs-tail" fill="none" stroke={SHADE} strokeLinecap="round">
    {parts.map(([d, w]) => (
      <path key={d} d={d} strokeWidth={w} />
    ))}
  </g>
);

/** Cabeça de frente, com focinho largo e boné baixo de condutora. Centro em 0 0. */
function Head({ happy = false, down = false }: { happy?: boolean; down?: boolean }) {
  return (
    <g>
      <path
        d="M0 -11 C10 -11 16.4 -5.6 16.4 1 C16.4 8.4 9 12.4 0 12.4 C-9 12.4 -16.4 8.4 -16.4 1 C-16.4 -5.6 -10 -11 0 -11 Z"
        fill={SKIN}
      />
      <path d="M-12.6 6.4 Q0 12.6 12.6 6.4 Q8.6 12.4 0 12.4 Q-8.6 12.4 -12.6 6.4 Z" fill={BELLY} />
      {happy ? (
        <HappyEyes x={0} y={0.4} gap={16} r={4.4} ink={INK} />
      ) : (
        <Eyes
          x={0}
          y={0.4}
          gap={16.4}
          r={5}
          lookY={down ? 1 : 0}
          look={0.5}
          skin={SKIN}
          ink={INK}
        />
      )}
      <path
        d={happy ? "M-4.6 5.8 Q0 11 4.6 5.8 Z" : "M-4 7 Q0 9.6 4 7"}
        fill={happy ? INK : "none"}
        stroke={INK}
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </g>
  );
}

const cap = (
  <g>
    <path d="M-12.6 -6.6 C-14 -15.6 -7 -17.6 0 -17.6 C7 -17.6 14 -15.6 12.6 -6.6 Z" fill={CAP} />
    <path d="M-12.9 -9.4 Q0 -13 12.9 -9.4 L12.6 -5.8 Q0 -9.4 -12.6 -5.8 Z" fill={CAP_DARK} />
    <path d="M-10.6 -6.6 Q0 -10.4 10.6 -6.6 Q8 -3.4 0 -4.6 Q-8 -3.4 -10.6 -6.6 Z" fill={INK} />
    <circle cy="-13.6" r="1.9" fill="#ffe3d6" />
  </g>
);

const whistle = (
  <g>
    <path d="M-7 -5 Q0 3 7 -5" fill="none" stroke={CAP_DARK} strokeWidth="1.8" />
    <path d="M-2.4 -0.6 H6.4 V2 H3 A3.6 3.6 0 1 1 -2.4 -0.6 Z" fill={CAP} />
  </g>
);

/** Lagartixa condutora: gruda em parede e em ladeira. Comemorando, pendura-se pela cauda. */
export const COMPANION: CompanionDraw = ({ mood }) => {
  if (mood === "comemora")
    return (
      <g className="c-body">
        {tail([
          ["M32 26 C32 18 33 13 38 11", 8.4],
          ["M38 11 C46 8 51 2 46 -3", 6],
          ["M46 -3 C41 -7 35 -3 38 1.6", 4],
        ])}
        <Leg d="M29 24 Q22 20 20 14" x={19.4} y={12.6} a={-110} on="a" />
        <Leg d="M36 25 Q44 24 47 19" x={48} y={17.6} a={-50} on="b" />
        <Leg d="M27 34 Q16 34 10 27" x={8.6} y={25.6} a={-135} on="b" />
        <Leg d="M37 34 Q48 35 54 29" x={55.4} y={27.8} a={-45} on="a" />
        <path d="M32 25 C33 30 31 34 32 39" stroke={SKIN} strokeWidth="14" strokeLinecap="round" />
        <path d="M32 26 V38" stroke={BELLY} strokeWidth="6" strokeLinecap="round" />
        <g transform="translate(32 46) rotate(180)">
          <Head happy />
        </g>
        <g className="fs-cap" transform="translate(37 48) rotate(158)">
          {cap}
        </g>
      </g>
    );
  if (mood === "andando")
    return (
      <g className="c-body">
        {tail([
          ["M24 47 C19 55 12 55 9 50", 8],
          ["M9 50 C5 44 9 38 14 40", 5.6],
          ["M14 40 C18 42 16 46 13 45.4", 3.6],
        ])}
        <Leg d="M27 33 Q17 31 13 25" x={12} y={23.6} a={-140} on="a" />
        <Leg d="M39 34 Q48 36 52 41" x={53} y={42.4} a={40} on="b" />
        <Leg d="M22 46 Q15 48 14 54" x={13.6} y={56} a={110} on="b" />
        <Leg d="M31 49 Q38 52 40 57" x={40.6} y={58.6} a={60} on="a" />
        <path
          d="M34 29 C40 38 20 40 26 48"
          fill="none"
          stroke={SKIN}
          strokeWidth="14.5"
          strokeLinecap="round"
        />
        <g transform="translate(35 32)">{whistle}</g>
        <g transform="translate(35 18) rotate(6)">
          <Head />
          {cap}
        </g>
      </g>
    );
  return (
    <g className="c-body">
      {tail([
        ["M31 47 C32 56 40 61 48 57", 8.4],
        ["M48 57 C57 52 55 41 47 42", 6],
        ["M47 42 C41 43.4 43 51 48 49", 4],
      ])}
      <Leg d="M26 33 Q15 34 10 30" x={8.6} y={29} a={-160} on="a" />
      <Leg d="M38 33 Q48 33 53 28" x={54.6} y={27} a={-30} on="b" />
      <Leg d="M27 47 Q18 48 14 54" x={13} y={55.6} a={130} on="b" />
      <path
        d="M32 30 C27 36 34 40 31 48"
        fill="none"
        stroke={SKIN}
        strokeWidth="15"
        strokeLinecap="round"
      />
      <Leg d="M35 47 Q38 50 37 55" x={36.6} y={56.6} a={92} on="a" />
      <g transform="translate(32 33)">{whistle}</g>
      <g className="fs-head">
        <g transform="translate(32 19) rotate(-5)">
          <Head down />
          {cap}
        </g>
      </g>
    </g>
  );
};
