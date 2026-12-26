import type { ReactNode } from "react";
import type { CompanionMood } from "@/components/area/Companion";
import { Eyes, HappyEyes } from "./parts";

type Draw = (p: { mood: CompanionMood }) => ReactNode;

/** Hardware: a faísca que corre pela trilha. */
const Spark: Draw = ({ mood }) => (
  <g className="c-body">
    <path
      d="M40 5 L15 35 H29 L23 59 L50 26 H36 Z"
      fill="#ffc93c"
      stroke="#ffc93c"
      strokeWidth="7"
      strokeLinejoin="round"
    />
    <path d="M39 6 L16 34 H24 L42 6 Z" fill="#fff1b8" opacity="0.85" />
    <path d="M36 28 H47 L27 53 L32 32 H26 Z" fill="#f59e0b" opacity="0.55" />
    {mood === "comemora" ? (
      <HappyEyes x={32} y={27} gap={12} ink="#3b1d00" />
    ) : (
      <Eyes
        x={32}
        y={27}
        gap={12}
        look={mood === "andando" ? 1 : 0.4}
        skin="#ffc93c"
        ink="#3b1d00"
      />
    )}
    <path
      d={mood === "comemora" ? "M28.5 33.5 q3.5 4.5 7 0z" : "M29.5 34 q2.5 2 5 0"}
      fill={mood === "comemora" ? "#3b1d00" : "none"}
      stroke="#3b1d00"
      strokeWidth="1.6"
      strokeLinecap="round"
    />
    <g className="c-extra" stroke="#ffe08a" strokeWidth="3" strokeLinecap="round">
      <path d="M8 18 l-4 -3 M10 48 l-4 3 M57 40 l4 2 M56 12 l4 -3" />
    </g>
  </g>
);

/** Back-end: o pacote que atravessa os serviços. */
const Parcel: Draw = ({ mood }) => (
  <g>
    <g className="c-legs" stroke="#7c2d12" strokeWidth="3.4" strokeLinecap="round">
      <path className="c-leg-a" d="M24 50 V59" />
      <path className="c-leg-b" d="M38 52 V60" />
    </g>
    <g className="c-body">
      <path d="M32 6 L58 18 L32 31 L6 18 Z" fill="#fdba74" />
      <path d="M6 18 L32 31 V58 L6 44 Z" fill="#f97316" />
      <path d="M58 18 L32 31 V58 L58 44 Z" fill="#c2410c" />
      <path d="M18 12.4 L44.5 24.8 L44.5 33 L49 30.6 V22.6 L22.6 10.3 Z" fill="#fff7ed" />
      <path
        d="M6 18 L32 31 L58 18 M32 31 V58"
        fill="none"
        stroke="#7c2d12"
        strokeOpacity="0.45"
        strokeWidth="1.2"
      />
      <g transform="translate(0 3) skewY(24)">
        {mood === "comemora" ? (
          <HappyEyes x={19} y={25} gap={11} r={4} ink="#2a0f02" />
        ) : (
          <Eyes x={19} y={25} gap={11} r={3.9} look={0.7} skin="#f97316" ink="#2a0f02" />
        )}
        <path
          d="M16.6 31.4 q2.6 2.6 5.2 0"
          fill="none"
          stroke="#2a0f02"
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      </g>
    </g>
  </g>
);

/** Front-end: a caneta que desenha a rota. A ponta fica no canto de baixo, à esquerda. */
const Pen: Draw = ({ mood }) => (
  <g className="c-body">
    <path
      d="M7 58 L14 37 L28 51 Z"
      fill="#f6f1e6"
      stroke="#1d1b26"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M7 58 L17 48" stroke="#1d1b26" strokeWidth="2" strokeLinecap="round" />
    <circle cx="18.5" cy="46.5" r="2.4" fill="#1d1b26" />
    <path
      d="M14 37 L28 51 L33 46 L19 32 Z"
      fill="#ffd45e"
      stroke="#1d1b26"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M19 32 L42 9 Q49 3 55.5 9.5 Q62 16 56 23 L33 46 Z"
      fill="#ff4f87"
      stroke="#1d1b26"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path
      d="M25 31 L45 11 Q48 8.5 50.5 10"
      fill="none"
      stroke="#ffb3cb"
      strokeWidth="3"
      strokeLinecap="round"
    />
    <g transform="rotate(-8 41 26)">
      {mood === "comemora" ? (
        <HappyEyes x={41} y={25} gap={11} />
      ) : (
        <Eyes x={41} y={25} gap={11} look={-0.6} lookY={0.7} skin="#ff4f87" />
      )}
      <path
        d={mood === "comemora" ? "M36.5 31 q3.5 4.5 7 0z" : "M37.5 31.5 q2.5 2.2 5 0"}
        fill={mood === "comemora" ? "#1d1b26" : "none"}
        stroke="#1d1b26"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </g>
  </g>
);

/** IA: o neurônio. Corpo em estrela, com galhos que se dividem e um axônio comprido de contas. */
const Neuron: Draw = ({ mood }) => (
  <g className="c-body">
    <g className="c-arms" fill="none" stroke="#22b8d6" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22 18 Q17 12 17 4 M17.5 10 Q12 8 8 9" strokeWidth="3.5" />
      <path d="M40 16 Q43 10 50 6 M45 9 Q45 4 43 1" strokeWidth="3.5" />
      <path d="M14 28 Q7 28 2 23 M8 27 Q5 31 2 34" strokeWidth="3.5" />
      <path d="M46 36 Q54 40 52 48 Q50 57 60 60" strokeWidth="3.5" />
    </g>
    <g fill="#c4b5fd">
      <ellipse cx="52.5" cy="43" rx="3.6" ry="5" transform="rotate(-6 52.5 43)" />
      <ellipse cx="51.5" cy="53" rx="3.6" ry="4.6" transform="rotate(-16 51.5 53)" />
    </g>
    <path
      className="c-extra"
      d="M60 60 l3 -3 M60 60 l4 1.5 M60 60 l1 3.5"
      stroke="#c4b5fd"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <path
      d="M20 13 Q30 17 42 12 Q43 21 49 27 Q53 33 48 40 Q40 46 38 53 Q32 48 24 50 Q22 43 14 38 Q9 33 12 25 Q19 21 20 13 Z"
      fill="#22b8d6"
      stroke="#22b8d6"
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <path
      d="M21 17 Q20 24 14 28"
      fill="none"
      stroke="#cffafe"
      strokeWidth="3.5"
      strokeLinecap="round"
      opacity="0.8"
    />
    {mood === "comemora" ? (
      <HappyEyes x={31} y={29} gap={14} r={4.6} ink="#062a33" />
    ) : (
      <Eyes x={31} y={29} gap={14} r={4.8} look={0.3} lookY={0.4} skin="#22b8d6" ink="#062a33" />
    )}
    <path
      d={mood === "comemora" ? "M27 37 q4 5 8 0z" : "M28 38 q3 2.5 6 0"}
      fill={mood === "comemora" ? "#062a33" : "none"}
      stroke="#062a33"
      strokeWidth="1.8"
      strokeLinecap="round"
    />
  </g>
);

/**
 * Cibersegurança: o vírus de computador. Corpo de blocos, olhos desiguais, um dente só e cabos no
 * lugar das pernas. Quando a pessoa comemora, ele está dentro do pote.
 */
const Virus: Draw = ({ mood }) => {
  const caught = mood === "comemora";
  const body = (
    <>
      <g className="c-legs" fill="none" stroke="#a81e3f" strokeWidth="4" strokeLinecap="round">
        <path className="c-leg-a" d="M20 46 q-7 3 -7 11" />
        <path className="c-leg-b" d="M32 48 v11" />
        <path className="c-leg-a" d="M44 46 q7 3 7 11" />
      </g>
      <g className="c-body">
        <path d="M17 16 L10 5 L25 11 Z M45 14 L56 6 L50 20 Z" fill="#a81e3f" />
        <path
          d="M18 12 H46 V17 H52 V24 H56 V38 H52 V44 H46 V49 H18 V44 H12 V38 H8 V24 H12 V17 H18 Z"
          fill="#f43f5e"
        />
        <path
          d="M18 12 H46 V17 H20 V22 H14 V32 H8 V24 H12 V17 H18 Z"
          fill="#fda4af"
          opacity="0.7"
        />
        <circle cx="24" cy="27" r="8" fill="#fff" />
        <circle cx={caught ? 24 : 21.5} cy={caught ? 30 : 28} r="4.2" fill="#22060e" />
        <rect x="38" y="22" width="11" height="8" fill="#fff" />
        <rect x={caught ? 42 : 39} y="24" width="5" height="6" fill="#22060e" />
        {caught ? (
          <path
            d="M14 18 L30 22 M36 19 L51 19"
            stroke="#22060e"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        ) : (
          <path
            d="M14 21 L31 17 M36 16 L51 21"
            stroke="#22060e"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        )}
        {caught ? (
          <path
            d="M25 42 q7 -5 14 0"
            fill="none"
            stroke="#22060e"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
        ) : (
          <>
            <path d="M20 37 H46 V40 H42 V43 H24 V40 H20 Z" fill="#22060e" />
            <path d="M37 37 h5 l-2.5 5.5 z" fill="#fff" />
          </>
        )}
      </g>
    </>
  );
  if (!caught) return body;
  return (
    <g>
      <g transform="translate(12.5 17) scale(0.61)">{body}</g>
      <path
        d="M13 14 H51 Q56 18 56 26 V54 Q56 61 49 61 H15 Q8 61 8 54 V26 Q8 18 13 14 Z"
        fill="#bbf7d0"
        fillOpacity="0.16"
        stroke="#bbf7d0"
        strokeWidth="2.4"
      />
      <rect x="11" y="4" width="42" height="10" rx="2" fill="#22c55e" />
      <path d="M18 4 V14 M26 4 V14 M34 4 V14 M42 4 V14" stroke="#14532d" strokeWidth="2" />
      <path d="M15 27 V48" stroke="#f0fdf4" strokeWidth="3" strokeLinecap="round" opacity="0.8" />
    </g>
  );
};

/** Linux: um pinguim de penacho, de cachecol, sem parentesco com nenhum mascote. */
const Penguin: Draw = ({ mood }) => (
  <g>
    <g className="c-legs" fill="#ff9f43">
      <ellipse className="c-leg-a" cx="25" cy="59" rx="7" ry="3.4" />
      <ellipse className="c-leg-b" cx="40" cy="59" rx="7" ry="3.4" />
    </g>
    <g className="c-body">
      <path className="c-wing" d="M15 31 Q4 38 6 50 Q13 49 18 42 Z" fill="#27408b" />
      <path className="c-wing" d="M50 31 Q61 38 59 50 Q52 49 47 42 Z" fill="#27408b" />
      <path
        d="M32.5 6 C18 6 14 18 14 32 C14 48 20 59 32.5 59 C45 59 51 48 51 32 C51 18 47 6 32.5 6 Z"
        fill="#3b5bb5"
      />
      <path
        d="M32.5 32 C22 32 20 41 21 48 C22 55 26 57.5 32.5 57.5 C39 57.5 43 55 44 48 C45 41 43 32 32.5 32 Z"
        fill="#f4f8ff"
      />
      <path
        d="M32.5 15 C24 12 18.5 17 19 23.5 C19.4 29 25 32 32.5 32 C40 32 45.6 29 46 23.5 C46.5 17 41 12 32.5 15 Z"
        fill="#f4f8ff"
      />
      <path
        d="M22 14 Q13 15 6 20 M23 12 Q13 10 7 13 M43 14 Q52 15 59 20 M42 12 Q52 10 58 13"
        fill="none"
        stroke="#ffd43b"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      {mood === "comemora" ? (
        <HappyEyes x={32.5} y={22} gap={14} r={4} ink="#101a36" />
      ) : (
        <Eyes x={32.5} y={22} gap={14} r={3.4} look={0.3} skin="#f4f8ff" ink="#101a36" />
      )}
      <path
        d="M27.5 25 H37.5 L32.5 31 Z"
        fill="#ff9f43"
        stroke="#ff9f43"
        strokeWidth="1.6"
        strokeLinejoin="round"
      />
      <path d="M16 34 Q32.5 42 49 34 L49.5 39.5 Q32.5 47 15.5 39.5 Z" fill="#ffd43b" />
      <path d="M40 41 L47 40 L49 53 L42 54 Z" fill="#f2b705" />
    </g>
  </g>
);

/** Por texto, e não por AreaId: a área pode chegar depois do personagem. */
export const COMPANIONS: Readonly<Record<string, Draw>> = {
  hardware: Spark,
  backend: Parcel,
  frontend: Pen,
  ia: Neuron,
  ciber: Virus,
  linux: Penguin,
};
