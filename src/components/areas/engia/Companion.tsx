import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw, CompanionMood } from "@/components/area/visual";

const FUR = "#fff0da";
const WING = "#f2bd80";
const EDGE = "#b8662f";
const INK = "#2a1038";
const PHONE = "#e30df2";
const LAMP = "#ffd98a";

/** Asa esquerda; a direita é o espelho. Parada, ela desce como capa; nas outras, abre. */
function Wing({ mood }: { mood: CompanionMood }) {
  if (mood === "parado")
    return (
      <>
        <path d="M31 27 C17 26 7 40 5 58 C15 63 27 60 31 52 Z" fill={WING} />
        <path d="M5 58 C15 63 27 60 31 52 L31 47 C25 54 15 57 6 53 Z" fill={EDGE} />
        <circle cx="17" cy="44" r="4.6" fill={EDGE} />
        <circle cx="17" cy="44" r="2" fill={LAMP} />
      </>
    );
  const party = mood === "comemora";
  return (
    <>
      <path d="M29 39 C14 37 4 46 8 56 C16 64 27 57 31 47 Z" fill={EDGE} />
      <path d="M27 45 C17 43 11 48 13.5 54 C18 58 25 54 28 48 Z" fill={WING} />
      <path d="M30 29 C25 15 11 4 -4 7 C-8 23 3 42 29 44 Z" fill={WING} />
      <path d="M-4 7 C-8 23 3 42 29 44 L29 39 C10 37 1 22 2 6.6 Z" fill={EDGE} />
      {party ? (
        <>
          <path
            d="M9 9.5 V12 M-1 14 L1.4 15.8 M18 13 L16.4 15"
            stroke="#fff6dc"
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="8.5" cy="23.5" r="7" fill={PHONE} />
          <circle cx="8.5" cy="23.5" r="4.4" fill="#fff6dc" />
        </>
      ) : (
        <>
          <circle cx="8.5" cy="22.5" r="4.8" fill={EDGE} />
          <circle cx="8.5" cy="22.5" r="2.1" fill={LAMP} />
        </>
      )}
    </>
  );
}

/** Antena em pena, como a das mariposas: folha estreita e deitada, com a borda em pente. */
const antenna = (
  <g>
    <path
      d="M29 14 C27 3 16 -3 3 1.4 C12 3.4 20 9 25.5 15.5 Z"
      fill={LAMP}
      stroke={INK}
      strokeWidth="2"
      strokeLinejoin="round"
      paintOrder="stroke"
    />
    <path
      d="M23.4 3 L20.4 8 M18 0 L15.6 5 M12.4 -1.4 L10.8 3 M27.4 7.4 L23.6 11.4"
      stroke={INK}
      strokeWidth="1.5"
    />
  </g>
);

/** Mariposa contrarregra, de fone com microfone. Ela segue a luz, como a equipe segue a cena. */
export const COMPANION: CompanionDraw = ({ mood }) => {
  const party = mood === "comemora";
  return (
    <g className="c-body">
      <g className="ae-wing-a">
        <Wing mood={mood} />
      </g>
      <g transform="matrix(-1 0 0 1 64 0)">
        <g className="ae-wing-a">
          <Wing mood={mood} />
        </g>
      </g>
      <g className="ae-antennae">
        {antenna}
        <g transform="matrix(-1 0 0 1 64 0)">{antenna}</g>
      </g>
      <g className="c-legs" fill={EDGE}>
        <rect className="c-leg-a" x="26.5" y="56" width="4" height="6" rx="2" />
        <rect className="c-leg-b" x="33.5" y="56" width="4" height="6" rx="2" />
      </g>
      <path
        d="M32 30 C24 30 22 40 23.5 48 C25 55 28 58.5 32 58.5 C36 58.5 39 55 40.5 48 C42 40 40 30 32 30 Z"
        fill={FUR}
      />
      <path
        d="M24 46 Q32 50 40 46 M25.6 52 Q32 55.6 38.4 52"
        fill="none"
        stroke="#e2b98d"
        strokeWidth="2.4"
      />
      {/* gola de pelo e cabeça */}
      <path
        d="M19 31 Q20 37 24.5 35.5 Q28 40 32 36.5 Q36 40 39.5 35.5 Q44 37 45 31 Z"
        fill="#e2b98d"
      />
      <circle cx="32" cy="23.4" r="12" fill={FUR} />
      {/* fone de ouvido com microfone */}
      <path
        d="M19.4 22 C19 7 45 7 44.6 22"
        fill="none"
        stroke={PHONE}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <rect x="15.8" y="17.4" width="7" height="12.6" rx="3.4" fill={PHONE} />
      <rect x="41.2" y="17.4" width="7" height="12.6" rx="3.4" fill={PHONE} />
      <path
        d="M18.4 29 Q19.4 34.4 26 33.6"
        fill="none"
        stroke={PHONE}
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      <circle cx="27.2" cy="33.2" r="2.5" fill={INK} />
      {party ? (
        <HappyEyes x={32} y={22.6} gap={11} r={3.8} ink={INK} />
      ) : (
        <Eyes
          x={32}
          y={22.6}
          gap={11}
          r={3.8}
          look={mood === "andando" ? 0.8 : 0.2}
          lookY={mood === "andando" ? 0.4 : -0.5}
          skin={FUR}
          ink={INK}
        />
      )}
      <path
        d={party ? "M29 28.4 q3 4.4 6 0z" : "M30 29 q2 1.8 4 0"}
        fill={party ? INK : "none"}
        stroke={INK}
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      {/* lanterna de quem trabalha no escuro */}
      {mood === "andando" ? (
        <g>
          <path d="M54 48 L72 40 V62 L54 54 Z" fill={LAMP} opacity="0.55" />
          <path d="M37 48 H48 L54 45 V57 L48 54 H37 Z" fill="#8d7ba8" />
          <path d="M54 45.6 V56.4" stroke="#fff6dc" strokeWidth="3" strokeLinecap="round" />
        </g>
      ) : null}
    </g>
  );
};
