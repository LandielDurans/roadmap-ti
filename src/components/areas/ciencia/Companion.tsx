import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

/**
 * Coruja Astrônoma: coruja-suindara estilizada em índigo-ardósia e azul-celeste,
 * com monóculo de latão ajustável, pequena luneta graduada e caderno de efemérides.
 */
export const COMPANION: CompanionDraw = ({ mood }) => {
  const cheering = mood === "comemora";
  const walking = mood === "andando";

  return (
    <g>
      {/* Garras em latão apoiadas no observatório */}
      <g
        className="c-legs"
        fill="none"
        stroke="#c8a152"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path className="c-leg-a" d="M25 53 L23 59 M25 58 L20 60 M25 58 L27 60" />
        <path className="c-leg-b" d="M39 53 L41 59 M39 58 L37 60 M39 58 L44 60" />
      </g>

      <g className="c-body">
        {/* Arco orbital de comemoração com três estrelas */}
        {cheering ? (
          <g>
            <path
              d="M11 16 Q32 2 53 16"
              fill="none"
              stroke="#9eb7fa"
              strokeWidth="1.6"
              strokeDasharray="3 3"
              strokeLinecap="round"
            />
            <path
              d="M32 3 L33.5 7 L37.5 8.5 L33.5 10 L32 14 L30.5 10 L26.5 8.5 L30.5 7 Z"
              fill="#e8c574"
            />
            <circle cx="14" cy="14" r="2.2" fill="#9eb7fa" />
            <circle cx="50" cy="14" r="2.2" fill="#9eb7fa" />
          </g>
        ) : null}

        {/* Asas laterais (a esquerda segura o caderno; a direita segura a luneta) */}
        <g className="c-wing">
          <path
            d={
              cheering
                ? "M18 35 C9 30 7 22 12 19 C16 17 20 24 22 33 Z"
                : "M18 34 C11 36 10 46 15 51 C19 52 22 47 22 39 Z"
            }
            fill="#43578f"
          />
          <path
            d={
              cheering
                ? "M46 35 C55 30 57 22 52 19 C48 17 44 24 42 33 Z"
                : "M46 34 C53 36 54 46 49 51 C45 52 42 47 42 39 Z"
            }
            fill="#43578f"
          />
        </g>

        {/* Corpo arredondado da coruja */}
        <ellipse cx="32" cy="43" rx="14" ry="13.5" fill="#2e3c68" />
        {/* Peito claro com plumagem sutil */}
        <ellipse cx="32" cy="45" rx="9.2" ry="9.5" fill="#d9e4ff" />
        <path
          d="M27.5 43 Q32 45.5 36.5 43 M28.5 48 Q32 50 35.5 48"
          fill="none"
          stroke="#9eb7fa"
          strokeWidth="1.5"
          strokeLinecap="round"
        />

        {/* Cabeça e pequenos tufos auriculares */}
        <path
          d="M17 27 C17 18.5 23 15 32 15 C41 15 47 18.5 47 27 C47 34.5 40.5 38.5 32 38.5 C23.5 38.5 17 34.5 17 27 Z"
          fill="#2e3c68"
        />
        <path d="M19 20 L16 13 L25 16 Z M45 20 L48 13 L39 16 Z" fill="#43578f" />

        {/* Disco facial em coração da suindara */}
        <path
          d="M32 22 C28.5 18 20.5 19.5 20.5 26.5 C20.5 32.5 26.5 35.5 32 36.5 C37.5 35.5 43.5 32.5 43.5 26.5 C43.5 19.5 35.5 18 32 22 Z"
          fill="#edf2ff"
        />

        {/* Olhos expressivos */}
        {cheering ? (
          <HappyEyes x={32} y={27} gap={11.5} r={3.6} ink="#131a32" />
        ) : (
          <Eyes
            x={32}
            y={27}
            gap={11.5}
            r={3.5}
            look={walking ? 0.45 : 0.15}
            lookY={walking ? -0.1 : 0}
            skin="#edf2ff"
            ink="#0d1224"
          />
        )}

        {/* Monóculo de latão sobre o olho direito + correntinha */}
        <circle
          cx="37.8"
          cy="27"
          r="5.2"
          fill="#9eb7fa"
          fillOpacity="0.22"
          stroke="#e8c574"
          strokeWidth="1.7"
        />
        <path
          d="M42.8 28.5 Q45.5 33 43.5 38.5"
          fill="none"
          stroke="#e8c574"
          strokeWidth="1.1"
          strokeLinecap="round"
        />

        {/* Bico de latão */}
        <path d="M29.8 30.2 L32 34.4 L34.2 30.2 Z" fill="#e8c574" />

        {/* Caderno de efemérides junto à asa esquerda */}
        <g transform="translate(10 42) rotate(-10)">
          <rect
            x="0"
            y="0"
            width="9"
            height="11"
            rx="1.6"
            fill="#131a32"
            stroke="#9eb7fa"
            strokeWidth="1.2"
          />
          <path
            d="M2.5 3.5 H6.5 M2.5 6.5 H6.5"
            stroke="#e8c574"
            strokeWidth="1.1"
            strokeLinecap="round"
          />
        </g>

        {/* Luneta de latão (aponta para o alto na comemoração) */}
        <g
          transform={
            cheering
              ? "translate(49 26) rotate(-42)"
              : walking
                ? "translate(48 41) rotate(-22)"
                : "translate(47 42) rotate(-12)"
          }
        >
          <rect
            x="-2"
            y="-2.2"
            width="13"
            height="4.4"
            rx="1.4"
            fill="#e8c574"
            stroke="#9d7a36"
            strokeWidth="0.9"
          />
          <rect x="9" y="-3" width="3.5" height="6" rx="1" fill="#9eb7fa" />
        </g>
      </g>
    </g>
  );
};
