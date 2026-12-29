import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

/**
 * Saúva: formiga-saúva geométrica estilizada em verde-esmeralda (#35b37e) e grafite quente,
 * com capacete/viseira de engenheira equilibrando um recorte poligonal de folha que se alinha
 * como bloco de dado estruturado.
 */
export const COMPANION: CompanionDraw = ({ mood }) => {
  const cheering = mood === "comemora";
  return (
    <g>
      {/* Pernas geométricas articuladas */}
      <g
        className="c-legs"
        fill="none"
        stroke="#4f4338"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path className="c-leg-a" d="M22 47 L13 51 L10 59 M42 47 L51 51 L54 59" />
        <path className="c-leg-b" d="M25 51 L18 56 L17 61 M39 51 L46 56 L47 61" />
      </g>

      <g className="c-body">
        {/* Recorte poligonal de folha-bloco estruturado */}
        <g className="c-wing" transform={cheering ? "translate(0 -5)" : undefined}>
          <path
            d="M17 16 L24 6 L41 6 L47 16 L39 21 L25 21 Z"
            fill="#35b37e"
            stroke="#15533a"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M24 6 L33 13 L41 6" fill="#66dfa9" opacity="0.65" />
          <path
            d="M23 13 H41 M32 7 V20"
            fill="none"
            stroke="#113b29"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </g>

        {/* Faíscas geométricas saindo das antenas na comemoração */}
        {cheering ? (
          <g stroke="#f4d06f" strokeWidth="2.2" strokeLinecap="round" fill="none">
            <path d="M9 12 L13 15 M12 6 L15 10 M55 12 L51 15 M52 6 L49 10" />
            <circle cx="32" cy="2.5" r="1.8" fill="#66dfa9" stroke="none" />
          </g>
        ) : null}

        {/* Antenas atentas */}
        <path
          d={
            cheering
              ? "M24 23 L16 14 L11 16 M40 23 L48 14 L53 16"
              : "M24 24 L16 16 L11 19 M40 24 L48 16 L53 19"
          }
          fill="none"
          stroke="#66dfa9"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx={cheering ? 11 : 11} cy={cheering ? 16 : 19} r="2.2" fill="#35b37e" />
        <circle cx={cheering ? 53 : 53} cy={cheering ? 16 : 19} r="2.2" fill="#35b37e" />

        {/* Abdômen e tórax em grafite quente */}
        <ellipse cx="32" cy="51" rx="11.5" ry="7.5" fill="#2c251f" />
        <path
          d="M23 50 Q32 54 41 50"
          fill="none"
          stroke="#35b37e"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <ellipse cx="32" cy="41.5" rx="7.5" ry="5.5" fill="#3f352d" />

        {/* Cabeça geométrica */}
        <path
          d="M19 30 C19 22 24 19 32 19 C40 19 45 22 45 30 C45 36.5 39.5 40 32 40 C24.5 40 19 36.5 19 30 Z"
          fill="#4a3e34"
        />

        {/* Capacete e viseira de engenheira */}
        <path
          d="M18.5 27 C19.5 19.5 25 17 32 17 C39 17 44.5 19.5 45.5 27 Z"
          fill="#e7b963"
          stroke="#b8834a"
          strokeWidth="1.2"
          strokeLinejoin="round"
        />
        <path d="M27 17.5 H37 L35.5 22.5 H28.5 Z" fill="#35b37e" />
        <path d="M17 26.5 H47" stroke="#2c251f" strokeWidth="2.2" strokeLinecap="round" />

        {/* Olhos expressivos */}
        {cheering ? (
          <HappyEyes x={32} y={32} gap={12} r={3.6} ink="#f5f1ea" />
        ) : (
          <Eyes x={32} y={32} gap={12} r={3.4} look={0.25} skin="#4a3e34" ink="#15120f" />
        )}

        {/* Mandíbulas curtas e sorriso firme */}
        <path
          d="M27 37.5 L30 40 L32 38.5 L34 40 L37 37.5"
          fill="none"
          stroke="#66dfa9"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </g>
    </g>
  );
};
