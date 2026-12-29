import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

const CORAL = "#e8846b";
const SHADE = "#c66149";
const SUCKER = "#f7cbb8";
const BRASS = "#f2b84b";
const BRASS_DARK = "#b98020";
const TEAL = "#2b676c";
const STEEL = "#1b3a40";
const INK = "#122226";

/** Pino telefônico de latão segurado pela ponta do tentáculo. */
const plug = (x: number, y: number, angle: number, glow = false) => (
  <g transform={`translate(${x} ${y}) rotate(${angle})`}>
    {glow ? <circle cy="-9" r="5.5" fill={BRASS} opacity="0.34" /> : null}
    <rect x="-2.4" y="-3.2" width="4.8" height="6.8" rx="1.6" fill={TEAL} />
    <path d="M-1.2 -3.2 V-9.2 Q0 -11.4 1.2 -9.2 V-3.2 Z" fill={BRASS} />
    <path d="M-1.2 -6.2 H1.2" stroke={BRASS_DARK} strokeWidth="0.9" />
  </g>
);

const arm = (d: string, w = 4.6, color = CORAL) => (
  <path d={d} fill="none" stroke={color} strokeWidth={w} strokeLinecap="round" />
);

/** Cabeça do polvo com fone de operadora e óculos redondos de latão. */
function Head({ happy = false, look = 0.3 }: { happy?: boolean; look?: number }) {
  return (
    <g>
      {/* arco do fone de operadora */}
      <path
        d="M15.5 24 C15.5 10.5 23 5.5 32 5.5 C41 5.5 48.5 10.5 48.5 24"
        fill="none"
        stroke={STEEL}
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      {/* manto / cabeça */}
      <path
        d="M16 25 C16 13.5 23 8.5 32 8.5 C41 8.5 48 13.5 48 25 C48 33.5 41.5 37.5 32 37.5 C22.5 37.5 16 33.5 16 25 Z"
        fill={CORAL}
      />
      {/* brilho suave no alto do manto */}
      <path
        d="M22.5 14 C25.5 11.4 31 11 35 12.6"
        fill="none"
        stroke={SUCKER}
        strokeWidth="2.4"
        strokeLinecap="round"
        opacity="0.65"
      />
      {/* concha do fone + haste curva do microfone */}
      <rect
        x="13"
        y="20.5"
        width="4.6"
        height="9.4"
        rx="2.2"
        fill={TEAL}
        stroke={STEEL}
        strokeWidth="1.2"
      />
      <rect x="46.4" y="21.5" width="4.2" height="7.4" rx="2" fill={STEEL} />
      <path
        d="M15.5 28.5 Q16.5 35.5 26.5 34.8"
        fill="none"
        stroke={STEEL}
        strokeWidth="1.8"
        strokeLinecap="round"
      />
      <circle cx="27.2" cy="34.8" r="2.1" fill={BRASS} />
      {/* olhos + óculos redondos de latão */}
      {happy ? (
        <HappyEyes x={32} y={24.5} gap={13} r={3.6} ink={INK} />
      ) : (
        <Eyes x={32} y={24.5} gap={13} r={3.5} look={look} skin={CORAL} ink={INK} />
      )}
      <g fill="none" stroke={BRASS} strokeWidth="2.1">
        <circle cx="25.5" cy="24.5" r="5.3" />
        <circle cx="38.5" cy="24.5" r="5.3" />
        <path d="M30.8 24.5 H33.2" strokeLinecap="round" />
      </g>
      {/* boca */}
      {happy ? (
        <path
          d="M29 31 Q32 34.6 35 31"
          fill="none"
          stroke={INK}
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      ) : (
        <path
          d="M30.2 31.6 Q32 33 33.8 31.6"
          fill="none"
          stroke={INK}
          strokeWidth="1.6"
          strokeLinecap="round"
        />
      )}
    </g>
  );
}

/** Polvo comutador da Central de Comutação. */
export const COMPANION: CompanionDraw = ({ mood }) => {
  if (mood === "comemora")
    return (
      <g>
        {/* lâmpada piloto acesa no topo da comemoração */}
        <circle cx="32" cy="4.2" r="6.5" fill={BRASS} opacity="0.28" />
        <circle cx="32" cy="4.2" r="2.8" fill={BRASS} />
        <g className="c-body">
          {/* 4 tentáculos de apoio */}
          <g className="c-leg-a">
            {arm("M25 36 Q18 46 13 55", 4.4, SHADE)}
            {arm("M30 37 Q27 49 24 58", 4.4)}
          </g>
          <g className="c-leg-b">
            {arm("M34 37 Q37 49 40 58", 4.4)}
            {arm("M39 36 Q46 46 51 55", 4.4, SHADE)}
          </g>
          {/* 2 tentáculos médios abertos */}
          {arm("M21 35 Q12 42 8 47", 4.2)}
          {arm("M43 35 Q52 42 56 47", 4.2)}
          {/* 2 tentáculos erguidos comemorando com pinos de latão brilhando */}
          <g className="c-wing">
            {arm("M20 31 Q9 27 8 15", 4.4)}
            {plug(8, 13, -18, true)}
          </g>
          <g className="c-wing">
            {arm("M44 31 Q55 27 56 15", 4.4)}
            {plug(56, 13, 18, true)}
          </g>
          {/* ventosas claras */}
          <g fill={SUCKER}>
            <circle cx="15" cy="51" r="1.4" />
            <circle cx="25.5" cy="54" r="1.4" />
            <circle cx="38.5" cy="54" r="1.4" />
            <circle cx="49" cy="51" r="1.4" />
            <circle cx="10.5" cy="44" r="1.3" />
            <circle cx="53.5" cy="44" r="1.3" />
          </g>
          <Head happy />
        </g>
      </g>
    );

  if (mood === "andando")
    return (
      <g>
        <g className="c-body">
          {/* tentáculos traseiros em passada */}
          <g className="c-leg-b">
            {arm("M22 36 Q15 44 10 53", 4.3, SHADE)}
            {arm("M35 37 Q38 48 43 56", 4.3, SHADE)}
          </g>
          {/* tentáculos frontais em passada */}
          <g className="c-leg-a">
            {arm("M27 37 Q23 49 18 58", 4.5)}
            {arm("M31 37 Q32 49 34 58", 4.5)}
            {arm("M40 36 Q48 45 53 53", 4.4)}
          </g>
          {/* tentáculos laterais levando pinos de latão */}
          <g className="c-wing">
            {arm("M19 32 Q10 34 8 41", 4.2)}
            {plug(7.5, 42, -135)}
          </g>
          <g className="c-wing">
            {arm("M45 32 Q54 31 56 24", 4.3)}
            {plug(56.5, 22, 32)}
          </g>
          {arm("M25 36 Q17 41 13 44", 3.8, SHADE)}
          <g fill={SUCKER}>
            <circle cx="19.5" cy="54" r="1.4" />
            <circle cx="33.5" cy="54" r="1.4" />
            <circle cx="50" cy="49.5" r="1.4" />
            <circle cx="12.5" cy="49" r="1.3" />
          </g>
          <g transform="translate(0 1) rotate(3 32 25)">
            <Head look={0.65} />
          </g>
        </g>
      </g>
    );

  return (
    <g>
      <g className="c-body">
        {/* par traseiro */}
        <g className="c-leg-b">
          {arm("M23 36 Q16 47 12 56", 4.3, SHADE)}
          {arm("M41 36 Q48 47 52 56", 4.3, SHADE)}
        </g>
        {/* par central */}
        <g className="c-leg-a">
          {arm("M28 37 Q26 49 23 58", 4.5)}
          {arm("M36 37 Q38 49 41 58", 4.5)}
        </g>
        {/* par médio interno segurando cordão trançado */}
        {arm("M24 36 Q18 43 16 49", 4.1)}
        {arm("M40 36 Q46 43 48 49", 4.1)}
        {/* par superior com pinos de latão */}
        <g className="c-wing">
          {arm("M19 32 Q9 34 8 24", 4.3)}
          {plug(8, 22, -26)}
        </g>
        <g className="c-wing">
          {arm("M45 32 Q55 34 56 24", 4.3)}
          {plug(56, 22, 26)}
        </g>
        {/* cordão curvo entre as pontas inferiores */}
        <path
          d="M16 49 Q32 55 48 49"
          fill="none"
          stroke={BRASS}
          strokeWidth="2.2"
          strokeDasharray="3 2.5"
          strokeLinecap="round"
        />
        {/* ventosas claras */}
        <g fill={SUCKER}>
          <circle cx="14" cy="52" r="1.4" />
          <circle cx="24" cy="54" r="1.4" />
          <circle cx="40" cy="54" r="1.4" />
          <circle cx="50" cy="52" r="1.4" />
          <circle cx="17.5" cy="46.5" r="1.3" />
          <circle cx="46.5" cy="46.5" r="1.3" />
        </g>
        <Head look={0.35} />
      </g>
    </g>
  );
};
