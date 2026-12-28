import { range } from "@/components/lesson/draw";
import { INK, Jar, RED, STRAW, WOOD, WOOD2 } from "./plantas";

/** A casa de sementes: barro, telhado de palha, porta acesa e três frascos na janela. Pé em 0,0. */
export const Casa = () => (
  <g>
    <path d="M-60 0 C-62 -22 -60 -42 -55 -56 H55 C60 -42 62 -22 60 0 Z" fill="#d98f5f" />
    <path d="M24 0 C28 -20 28 -40 24 -56 H55 C60 -42 62 -22 60 0 Z" fill="#b4683f" />
    <path
      d="M-60 0 C-61 -4 -61 -8 -61 -12 C-20 -8 20 -8 61 -12 C61 -8 61 -4 60 0 Z"
      fill="#a35a37"
    />
    <path d="M-36 0 V-30 C-36 -47 -8 -47 -8 -30 V0 Z" fill={WOOD2} />
    <path d="M-32 0 V-29 C-32 -42 -12 -42 -12 -29 V0 Z" fill="#ffe6a6" />
    <path d="M-32 0 V-29 C-32 -34 -29 -37 -26 -38 L-24 2 Z" fill={WOOD} />
    <path d="M4 -44 H48 V-14 H4 Z" fill={WOOD2} />
    <path d="M7 -41 H45 V-17 H7 Z" fill="#ffd98a" />
    <Jar x={14} y={-17} s={0.62} c={RED} />
    <Jar x={26.5} y={-17} s={0.7} c="#7f9a3c" />
    <Jar x={38.5} y={-17} s={0.58} c={INK} />
    <path d="M1 -17 H51 V-12 H1 Z" fill={WOOD} />
    <path
      d="M-78 -44 C-62 -58 -40 -98 0 -100 C40 -98 62 -58 78 -44 C70 -46 64 -42 58 -45 C48 -49 40 -44 30 -47 C16 -51 6 -45 -6 -48 C-20 -51 -30 -45 -42 -48 C-54 -50 -66 -42 -78 -44 Z"
      fill="#c9954f"
    />
    <path
      d="M-78 -44 C-62 -58 -40 -98 0 -100 C14 -92 22 -66 30 -47 C16 -51 6 -45 -6 -48 C-20 -51 -30 -45 -42 -48 C-54 -50 -66 -42 -78 -44 Z"
      fill="#e6bd74"
    />
    <path
      d={range(9)
        .map((i) => `M${-56 + i * 13} ${-54 - (4 - Math.abs(i - 4)) * 3} l${(i - 4) * -2.4} -16`)
        .join(" ")}
      stroke="#9c6a35"
      strokeOpacity="0.6"
      strokeWidth="2"
      strokeLinecap="round"
    />
    <path d="M-14 -98 C-8 -106 8 -106 14 -98 L10 -90 H-10 Z" fill={STRAW} />
  </g>
);
