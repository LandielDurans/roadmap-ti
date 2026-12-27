import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

/** O neurônio. Corpo em estrela, com galhos que se dividem e um axônio comprido de contas. */
export const COMPANION: CompanionDraw = ({ mood }) => (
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
