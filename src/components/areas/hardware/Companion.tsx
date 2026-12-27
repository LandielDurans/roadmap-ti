import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

/** A faísca que corre pela trilha. */
export const COMPANION: CompanionDraw = ({ mood }) => (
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
