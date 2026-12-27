import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

/** Um pinguim de penacho, de cachecol, sem parentesco com nenhum mascote. */
export const COMPANION: CompanionDraw = ({ mood }) => (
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
