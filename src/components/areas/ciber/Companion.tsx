import type { CompanionDraw } from "@/components/area/visual";

/**
 * O vírus de computador. Corpo de blocos, olhos desiguais, um dente só e cabos no
 * lugar das pernas. Quando a pessoa comemora, ele está dentro do pote.
 */
export const COMPANION: CompanionDraw = ({ mood }) => {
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
