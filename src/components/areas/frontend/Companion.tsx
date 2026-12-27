import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

/** A caneta que desenha a rota. A ponta fica no canto de baixo, à esquerda. */
export const COMPANION: CompanionDraw = ({ mood }) => (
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
