import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

/** O pacote que atravessa os serviços. */
export const COMPANION: CompanionDraw = ({ mood }) => (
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
