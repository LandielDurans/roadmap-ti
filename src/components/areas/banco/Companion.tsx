import type { ReactNode } from "react";
import { Eyes, HappyEyes } from "@/components/area/eyes";
import type { CompanionDraw } from "@/components/area/visual";

const FUR = "#a9552f";
const DARK = "#6f3319";
const RUMP = "#e09a55";
const CREAM = "#f7dcb0";
const INK = "#22130d";
const BAG = "#f1d9a7";
const SEAM = "#c79a5c";

/** Cabeça de três quartos, focinho para a direita. */
function Head({ happy = false, pen = true }: { happy?: boolean; pen?: boolean }) {
  return (
    <g>
      <circle cx="7" cy="-12.6" r="4.6" fill={DARK} />
      <path
        d="M-12 -2 C-12 -12 -3 -15 5 -12 C12 -9.6 19.6 -4 20 2.4 C20.2 8.4 14 11.4 6 11.4 C-5 11.6 -12 7 -12 -2 Z"
        fill={FUR}
      />
      <path
        d="M20 2.4 C20.2 8.4 14 11.4 6 11.4 C1 11.4 -3 10.6 -6 9 C0 9 4 3 11 1 C14 0 18 0 20 2.4 Z"
        fill={CREAM}
      />
      {pen ? (
        <>
          <path d="M-15 -5.4 L0.6 -18" stroke="#ffc83d" strokeWidth="3.4" />
          <path d="M-0.4 -19 L4.4 -21 L1.8 -16.4 Z" fill={CREAM} />
        </>
      ) : null}
      <circle cx="-6.4" cy="-10.6" r="6" fill={DARK} />
      <circle cx="-6" cy="-10" r="3.4" fill="#e8a08a" />
      {happy ? (
        <HappyEyes x={4.6} y={-2.6} gap={11.4} r={3.4} ink={INK} />
      ) : (
        <Eyes x={4.4} y={-2.4} gap={11.4} r={3.3} look={0.5} lookY={0.5} skin={FUR} ink={INK} />
      )}
      <path
        d="M17 -1.6 C20 -2 22 0 21.4 2.2 C20.8 4 18.4 3.8 17.4 2.4 C16.6 1.2 16 -1 17 -1.6 Z"
        fill={INK}
      />
      {happy ? (
        <path d="M10 5.6 Q15 11.6 18 5 Z" fill={INK} />
      ) : (
        <path
          d="M18.6 4 Q17 8 11.6 7.2"
          fill="none"
          stroke={INK}
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      )}
      <path d="M15.4 6.4 h3 v2.8 h-2.6 Z" fill="#fff" />
    </g>
  );
}

const Bag = () => (
  <g>
    <path d="M-9 -7 H9 L10 6 Q10 9 7 9 H-7 Q-10 9 -10 6 Z" fill={BAG} />
    <path d="M-9.4 -7.6 H9.4 V-1 Q0 5 -9.4 -1 Z" fill={SEAM} />
    <circle cy="1.4" r="2" fill={DARK} />
  </g>
);

const Nut = () => (
  <g>
    <path d="M-6.4 1 C-7 -5 -2 -7 0 -8 C2 -7 7 -5 6.4 1 C6 6 -6 6 -6.4 1 Z" fill="#7a3f1f" />
    <path d="M-6.4 1.6 C-6 6 6 6 6.4 1.6 C3 3.4 -3 3.4 -6.4 1.6 Z" fill={BAG} />
  </g>
);

const limb = (d: string, c = FUR, w = 4.6) => (
  <path d={d} fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" />
);

/** Sentada, com a castanha ou com o que `tag` puser nas mãos. */
export const sentada = (tag?: ReactNode) => (
  <g>
    <ellipse cx="30" cy="60.6" rx="23" ry="2.8" fill={INK} opacity="0.35" />
    <g className="c-body">
      <path
        d="M6 49 C4 36 16 31 25 27 C31 24 41 24 43 32 C46 42 45 54 38 59 H16 C10 59 7 55 6 49 Z"
        fill={FUR}
      />
      <path d="M6 49 C4 36 14 32 22 29 C18 38 20 50 28 59 H16 C10 59 7 55 6 49 Z" fill={RUMP} />
      <path
        d="M34 34 C42 32 45 40 44 48 C43 54 41 57 38 59 H30 C34 52 32 42 34 34 Z"
        fill={CREAM}
      />
      <path d="M14 60.6 C13 55 20 53 27 55 C32 56 35 58 35 60.6 Z" fill={DARK} />
      <path d="M38 60.6 C38 57 42 56 46 57.4 C49 58.4 50 59.4 50 60.6 Z" fill={DARK} />
      <path d="M27 27 Q35 36 25 46" fill="none" stroke={SEAM} strokeWidth="2.6" />
      <g transform="translate(18 47) rotate(-6)">
        <Bag />
      </g>
      <g className="bd-roer">
        {limb("M43 38 Q51 38 51 42", DARK, 4)}
        {tag ?? (
          <g transform="translate(51 38)">
            <Nut />
          </g>
        )}
        {limb(tag ? "M37 40 Q44 47 49 38" : "M37 40 Q43 47 48 43")}
      </g>
      <g className="bd-cabeca">
        <g transform="translate(34 20)">
          <Head pen={!tag} />
        </g>
      </g>
    </g>
  </g>
);

/** Parada, segura a castanha; andando, fareja; comemorando, pula com as quatro patas. */
export const COMPANION: CompanionDraw = ({ mood }) => {
  if (mood === "comemora")
    return (
      <g>
        <ellipse cx="31" cy="61" rx="17" ry="2.6" fill={INK} opacity="0.35" />
        <g className="c-body">
          {limb("M17 44 L6 52 L3 50", DARK, 4)}
          {limb("M44 42 L55 48 L58 45", DARK, 4)}
          <path
            d="M7 38 C5 26 18 22 30 25 C42 27 50 32 49 40 C48 49 34 51 24 50 C14 50 8 46 7 38 Z"
            fill={FUR}
          />
          <path d="M7 38 C5 26 14 22 23 24 C16 30 16 42 24 50 C14 50 8 46 7 38 Z" fill={RUMP} />
          <path d="M26 50 C34 51 46 49 49 41 C42 44 32 43 26 50 Z" fill={CREAM} />
          {limb("M20 47 L13 56 L8 56")}
          {limb("M42 45 L47 54 L52 54")}
          <path d="M26 26 Q34 36 28 48" fill="none" stroke={SEAM} strokeWidth="2.6" />
          <g transform="translate(24 42) rotate(-8) scale(.9)">
            <Bag />
          </g>
          <g transform="translate(43 24) rotate(-20)">
            <Head happy />
          </g>
        </g>
        <g transform="translate(24 9) rotate(-16)">
          <Nut />
        </g>
      </g>
    );
  if (mood === "andando")
    return (
      <g>
        <ellipse cx="32" cy="60" rx="24" ry="2.8" fill={INK} opacity="0.35" />
        <g className="c-body">
          <g className="c-leg-b">
            {limb("M18 40 L23 50 L20 59 H24", DARK, 3.4)}
            {limb("M41 40 L39 50 L41 59 H45", DARK, 3.4)}
          </g>
          <path
            d="M4 38 C3 24 16 18 28 20 C40 22 47 30 46 39 C45 48 34 50 24 50 C12 50 5 46 4 38 Z"
            fill={FUR}
          />
          <path d="M4 38 C3 24 13 18 23 19.6 C14 27 13 41 22 50 C12 50 5 46 4 38 Z" fill={RUMP} />
          <path d="M22 50 C32 51 44 48 46 40 C38 44 28 42 22 50 Z" fill={CREAM} />
          <g className="c-leg-a">
            {limb("M12 46 L15 51 L11 59 H15", "#c67c43", 3.8)}
            {limb("M35 42 L34 51 L32 59 H36", FUR, 3.8)}
          </g>
          <path d="M23 20 Q34 30 27 43" fill="none" stroke={SEAM} strokeWidth="2.6" />
          <g transform="translate(23 38) rotate(6) scale(.92)">
            <Bag />
          </g>
          <g transform="translate(43 37) rotate(20) scale(.94)">
            <Head />
          </g>
        </g>
      </g>
    );
  return sentada();
};
