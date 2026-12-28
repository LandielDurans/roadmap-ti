import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

const BODY = "#a9c9ee";
const BREAST = "#dcebfb";
const WING = "#7ba3d6";
const BAR = "#3c5c8a";
const INK = "#17233a";
const BAG = "#e0523d";
const BAG_DARK = "#a83526";
const CAP = "#3a5a88";
const CAP_DARK = "#253f66";
const BEAK = "#ffb9a4";
const PAPER = "#f6f9fd";

const feet = (
  <g className="c-legs" fill="none" stroke="#ff9b8a" strokeWidth="3" strokeLinecap="round">
    <path className="c-leg-a" d="M25 56 V61.5 H30" />
    <path className="c-leg-b" d="M35 56 V61.5 H40" />
  </g>
);

/** Boné mole, caído para trás, sem emblema. */
const cap = (
  <g>
    <path d="M32.5 13.5 C25 12 25.5 2.5 35 1 C45 -2 55.5 3 54.5 12.4 Z" fill={CAP} />
    <path
      d="M32.5 13.5 C28 12.6 26.4 9.4 27.6 6.4 C31 10 42 10.4 54.6 9.6 L54.5 12.4 Z"
      fill={CAP_DARK}
    />
    <path d="M46 10.6 Q58 8.4 62 13.6 Q55 15.8 46 13.6 Z" fill={CAP_DARK} />
  </g>
);

const satchel = (
  <g className="pc-bag">
    <path d="M36 35 L47 33.4 L48.4 43 H37 Z" fill={PAPER} />
    <rect x="31" y="39" width="20.5" height="15.5" rx="3" fill={BAG} />
    <path
      d="M31 42 a3 3 0 0 1 3 -3 H48.5 a3 3 0 0 1 3 3 V44.5 Q41.2 52 31 44.5 Z"
      fill={BAG_DARK}
    />
    <circle cx="41.2" cy="47" r="2" fill={PAPER} />
  </g>
);

/** Pomba-correio de bairro: bolsa a tiracolo e boné mole. Comemorando, abre as asas com a carta. */
export const COMPANION: CompanionDraw = ({ mood }) => {
  if (mood === "comemora")
    return (
      <g className="c-body">
        {[0, 1].map((side) => (
          <g key={side} transform={side ? "matrix(-1 0 0 1 64 0)" : undefined}>
            <g className="pc-wing">
              <path
                d="M27 42 C8 40 -5 24 -5 3 C2 5 5 8 7 12 C7 7 9 4 12 3 C15 6 16 10 16.4 14 C18 11 20 10 22 10 C27 18 30 28 31 36 Z"
                fill={WING}
              />
              <path
                d="M0 21 C8 27 18 30 29 31 M4 30 C11 35 19 37 28 37"
                fill="none"
                stroke={BAR}
                strokeWidth="3.4"
                strokeLinecap="round"
              />
            </g>
          </g>
        ))}
        {feet}
        <path
          d="M32 24 C20 24 15 36 17 46 C19 55 25 59 32 59 C39 59 45 55 47 46 C49 36 44 24 32 24 Z"
          fill={BODY}
        />
        <ellipse cx="32" cy="49" rx="10" ry="9" fill={BREAST} />
        <path d="M21 31 Q32 42 43 31 L41 27 H23 Z" fill="#67b7a9" />
        <path d="M18.5 36 Q24 48 40 57" fill="none" stroke={BAG_DARK} strokeWidth="3.4" />
        <circle cx="32" cy="19" r="11.4" fill={BODY} />
        <g transform="translate(-11.5 1.5)">{cap}</g>
        <HappyEyes x={32} y={19} gap={11} r={3.8} ink={INK} />
        {/* carta com lacre, presa no bico */}
        <g transform="rotate(-7 32 36)">
          <rect x="19" y="27" width="26" height="18" rx="1.6" fill={PAPER} />
          <path d="M19.6 28 L32 37.6 L44.4 28" fill="none" stroke="#9db4d0" strokeWidth="1.8" />
          <circle cx="32" cy="37" r="4.6" fill={BAG} />
          <circle cx="32" cy="37" r="2.1" fill={BAG_DARK} />
        </g>
        <path d="M27.4 22.6 H36.6 L32 29.6 Z" fill={BEAK} />
        <ellipse cx="32" cy="22.6" rx="4.2" ry="2" fill={PAPER} />
      </g>
    );
  const reading = mood === "parado";
  return (
    <g>
      {feet}
      <g className="c-body">
        <path d="M14 42 L-3 50.5 L-1 56 L17 54 Z" fill={BAR} />
        <path
          d="M9 47 C10 35 21 29 31 28 C34 25 34 20 34 17 H53 C54 28 56 38 50 48 C45 57 32 60 23 57.4 C15 55 10 52 9 47 Z"
          fill={BODY}
        />
        <path
          d="M53.6 30 C54.6 37 53.6 43 50 48 C46.6 54 40 57.4 33 58.2 C41 50 45 41 43 32 Z"
          fill={BREAST}
        />
        {/* o brilho do pescoço, que todo pombo tem */}
        <path d="M33.4 23 Q43 31 53.6 24 L54.2 29 Q43 36.6 30.6 28.2 Z" fill="#67b7a9" />
        <path d="M30.6 28.2 Q43 36.6 54.2 29 L54.6 32.4 Q42 40 27.6 29 Z" fill="#a58ad0" />
        {/* asa fechada, com as duas faixas */}
        <path
          d="M13 38 C18 30 29 29 36 35 C36 46 28 53 17 53.4 C10 53.6 3 55.6 -3 58 C0 51 9 47 13 38 Z"
          fill={WING}
        />
        <path
          d="M17.6 52 C22 47 23.4 40 22 33 M25.4 50 C29 45.4 30 39.4 29 33"
          fill="none"
          stroke={BAR}
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <path
          d="M29 29.6 Q42 33 46 41"
          fill="none"
          stroke={BAG_DARK}
          strokeWidth="3.4"
          strokeLinecap="round"
        />
        {satchel}
        <g className="pc-head">
          <g transform={reading ? "rotate(11 42 24)" : undefined}>
            <circle cx="43" cy="17.4" r="11" fill={BODY} />
            <path d="M51.4 18.6 L62.4 22.8 L51.4 25.6 Z" fill={BEAK} />
            <ellipse cx="53.4" cy="18.8" rx="3.4" ry="2.3" fill={PAPER} />
            <Eyes
              x={44}
              y={17.2}
              gap={9.4}
              r={3.7}
              look={0.9}
              lookY={reading ? 0.7 : 0}
              skin={BODY}
              ink={INK}
            />
            {cap}
          </g>
        </g>
      </g>
    </g>
  );
};
