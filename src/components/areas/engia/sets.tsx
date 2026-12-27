// O cenário de cada ato. A base fica em y = 34 e a boca de cena vai de -34 a 34. As cores chegam de
// fora: com a cortina fechada, o mesmo desenho vira a sombra que a luz de trás projeta no pano.
import type { ReactNode } from "react";

export interface Paint {
  wood: string;
  woodDark: string;
  linen: string;
  linenDark: string;
  metal: string;
  metalDark: string;
  amber: string;
  magenta: string;
  magentaDark: string;
  /** Tinta fria dos adereços grandes: separa o objeto do pano magenta. */
  accent: string;
  accentDark: string;
  pink: string;
  ink: string;
}

export const FULL: Paint = {
  wood: "#c4824c",
  woodDark: "#7d4a2c",
  linen: "#fbeeda",
  linenDark: "#d9bfa4",
  metal: "#b3a6cd",
  metalDark: "#6c5c88",
  amber: "#ffc86b",
  magenta: "#e30df2",
  magentaDark: "#8b0f96",
  accent: "#3fa9b8",
  accentDark: "#1f5f77",
  pink: "#f9a8ff",
  ink: "#2a1038",
};

/** Sombra no pano: massa escura e, por cima, só os recortes que deixam ler o objeto. */
const [MASS, CUT, GAP] = ["#1b0722", "#4d1758", "#7f2f8c"];
export const SHADOW: Paint = {
  wood: MASS,
  woodDark: MASS,
  linen: MASS,
  linenDark: CUT,
  metal: MASS,
  metalDark: CUT,
  amber: GAP,
  magenta: MASS,
  magentaDark: CUT,
  accent: MASS,
  accentDark: MASS,
  pink: GAP,
  ink: CUT,
};

type Set = (p: Paint) => ReactNode;

const bulb = (p: Paint, x: number, y: number, r = 5) => (
  <circle key={`${x}:${y}`} cx={x} cy={y} r={r} fill={p.amber} />
);

export const SETS: readonly Set[] = [
  // 0. o modelo dentro de um sistema: a mala aberta, o boneco de fio e um ponto de luz
  (p) => (
    <g>
      <rect x="-28" y="-18" width="56" height="30" rx="4" fill={p.woodDark} />
      <rect x="-23" y="-13" width="46" height="25" rx="2" fill={p.linenDark} />
      <path
        d="M-12 -33 L-14 -2 M12 -33 L14 -8 M0 -33 V-22"
        stroke={p.linen}
        strokeWidth="1.6"
        fill="none"
      />
      <path d="M-17 -33 H17" stroke={p.wood} strokeWidth="5" strokeLinecap="round" />
      <path
        d="M-5 -6 L-14 -1 M5 -6 L14 -8"
        stroke={p.magentaDark}
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M0 -10 L-9 12 H9 Z" fill={p.magenta} />
      <circle cy="-15" r="7" fill={p.linen} />
      <rect x="-32" y="9" width="64" height="25" rx="4" fill={p.wood} />
      <path d="M-20 9 V34 M20 9 V34" stroke={p.woodDark} strokeWidth="5" fill="none" />
      <path
        d="M-6 17 V14 a3 3 0 0 1 3 -3 H3 a3 3 0 0 1 3 3 V17"
        stroke={p.amber}
        strokeWidth="3"
        fill="none"
      />
      {bulb(p, 29, -20, 5.5)}
      <path d="M29 -14 V9" stroke={p.metal} strokeWidth="2" fill="none" />
    </g>
  ),
  // 1. Python e SQL: a mesa de leitura, as fichas e o metrônomo
  (p) => (
    <g>
      <rect
        x="-29"
        y="-14"
        width="21"
        height="24"
        rx="2"
        fill={p.linenDark}
        transform="rotate(-14 -18 10)"
      />
      <rect
        x="-25"
        y="-16"
        width="21"
        height="26"
        rx="2"
        fill={p.linen}
        transform="rotate(5 -14 10)"
      />
      <path
        d="M-19 -9 H-9 M-20 -3 H-12 M-20 3 H-9"
        stroke={p.magentaDark}
        strokeWidth="2.6"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M3 11 L9 -28 H21 L27 11 Z" fill={p.accentDark} />
      <path d="M8 6 L12.5 -22 H17.5 L22 6 Z" fill={p.linen} />
      <path d="M15 5 L25 -33" stroke={p.ink} strokeWidth="3" strokeLinecap="round" fill="none" />
      <rect
        x="-5"
        y="-4.5"
        width="10"
        height="9"
        rx="2"
        fill={p.amber}
        transform="translate(21.4 -19) rotate(15)"
      />
      <rect x="-35" y="10" width="70" height="7" rx="2" fill={p.wood} />
      <path d="M-28 17 V34 M28 17 V34" stroke={p.woodDark} strokeWidth="6" fill="none" />
      <path d="M-28 25 H28" stroke={p.woodDark} strokeWidth="3" fill="none" />
    </g>
  ),
  // 2. dizer o que é bom: a trena esticada até a marca de fita
  (p) => (
    <g>
      <path d="M-33 34 V-2 a22 22 0 0 1 22 -22 H-6 a22 22 0 0 1 22 22 V34 Z" fill={p.accent} />
      <path d="M-33 34 V24 H16 V34 Z" fill={p.accentDark} />
      <circle cx="-8.5" cy="0" r="15" fill={p.linen} />
      <circle cx="-8.5" cy="0" r="8" fill={p.accentDark} />
      <circle cx="-8.5" cy="0" r="3" fill={p.amber} />
      <rect x="14" y="25" width="29" height="9" fill={p.amber} />
      <path
        d="M20 25 V30 M26 25 V32 M32 25 V30 M38 25 V32"
        stroke={p.ink}
        strokeWidth="2"
        fill="none"
      />
      <path d="M41 21 H45 V38 H41 Z" fill={p.metal} />
      <path
        d="M24 -4 L36 8 M36 -4 L24 8"
        stroke={p.linen}
        strokeWidth="4.5"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ),
  // 3. contrato: a porta de cenário com a medida na moldura
  (p) => (
    <g>
      <path d="M24 -16 L37 34" stroke={p.woodDark} strokeWidth="4" fill="none" />
      <rect x="-15" y="-34" width="42" height="68" rx="1.5" fill={p.woodDark} />
      <rect x="-9" y="-28" width="30" height="62" fill={p.linen} />
      <path d="M-3 -21 H15 V-3 H-3 Z M-3 4 H15 V27 H-3 Z" fill={p.linenDark} />
      <circle cx="16.5" cy="1" r="3.2" fill={p.magenta} />
      <path
        d="M-33 -32.5 H-21 M-33 32.5 H-21 M-27 -32 V32 M-31 -16 H-27 M-31 0 H-27 M-31 16 H-27"
        stroke={p.amber}
        strokeWidth="3.4"
        fill="none"
      />
    </g>
  ),
  // 4. o serviço: a esteira com os adereços em fila
  (p) => (
    <g>
      <rect x="-32" y="7" width="21" height="4" rx="1.5" fill={p.accentDark} />
      <rect x="-28.5" y="-13" width="14" height="21" rx="1.5" fill={p.accent} />
      <path d="M-28.5 1.5 H-14.5" stroke={p.linen} strokeWidth="4" fill="none" />
      <path d="M-5 11 C-10 4 -5 -1 -3.6 -6 H4.6 C6 -1 11 4 6 11 Z" fill={p.linen} />
      <path d="M0.5 -6 V-16" stroke={p.metal} strokeWidth="2.6" fill="none" />
      <circle cx="0.5" cy="-20" r="6.4" fill={p.pink} />
      <circle cx="0.5" cy="-20" r="2.4" fill={p.amber} />
      <path d="M14.5 11 L12 -9 L18.5 -1 L23.5 -13 L28.5 -1 L35 -9 L32.5 11 Z" fill={p.amber} />
      <rect x="-38" y="11" width="76" height="14" rx="7" fill={p.metalDark} />
      <path
        d="M-30 18 h0.1 M-15 18 h0.1 M0 18 h0.1 M15 18 h0.1 M30 18 h0.1"
        stroke={p.metal}
        strokeWidth="8"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M-24 25 V34 M24 25 V34" stroke={p.woodDark} strokeWidth="5" fill="none" />
    </g>
  ),
  // 5. falha, tempo e custo: contrapesos e cordas do urdimento
  (p) => (
    <g>
      <path
        d="M-28 -24 V4 M-8 -24 V-31 M8 -31 V-24 M28 -24 V-6 M-14 -30 H14"
        stroke={p.linen}
        strokeWidth="3"
        fill="none"
      />
      <rect x="-36" y="-37" width="72" height="7" rx="1.5" fill={p.woodDark} />
      <circle cx="-19" cy="-22" r="9.5" fill={p.metal} />
      <circle cx="-19" cy="-22" r="3.4" fill={p.ink} />
      <circle cx="19" cy="-22" r="9.5" fill={p.metal} />
      <circle cx="19" cy="-22" r="3.4" fill={p.ink} />
      {[4, 14, 24].map((y) => (
        <rect key={y} x="-39" y={y} width="22" height="8.4" rx="1.5" fill={p.accent} />
      ))}
      <rect x="17" y="-6" width="22" height="8.4" rx="1.5" fill={p.amber} />
      <rect x="17" y="4" width="22" height="8.4" rx="1.5" fill={p.amber} />
      <path
        d="M0 -30 V20 M-6 24 a6 6 0 1 0 12 0 a6 6 0 1 0 -12 0"
        stroke={p.linen}
        strokeWidth="3"
        fill="none"
      />
    </g>
  ),
  // 6. avaliação: três cadeiras de jurado, uma lâmpada para cada voto
  (p) => (
    <g>
      {[-25, 0, 25].map((x, i) => (
        <g key={x} transform={`translate(${x} 0)`}>
          <path d="M0 -36 V-27" stroke={p.metal} strokeWidth="2" fill="none" />
          {i === 1 ? (
            <circle cy="-21" r="5" fill="none" stroke={p.linenDark} strokeWidth="2.4" />
          ) : (
            bulb(p, 0, -21, 6.2)
          )}
          <path d="M-7.5 14 V34 M7.5 14 V34" stroke={p.woodDark} strokeWidth="3.6" fill="none" />
          <path d="M-9 14 V-4 a9 9 0 0 1 18 0 V14 Z" fill={i === 1 ? p.accentDark : p.accent} />
          <rect x="-10.5" y="12" width="21" height="6.4" rx="2" fill={p.wood} />
        </g>
      ))}
    </g>
  ),
  // 7. documentos e dados: a estante de adereços com etiquetas e cadeado
  (p) => (
    <g>
      <rect x="-34" y="-34" width="68" height="68" rx="2" fill={p.woodDark} />
      <path
        d="M-29 -29 H29 V-10 H-29 Z M-29 -5 H29 V14 H-29 Z M-29 19 H29 V32 H-29 Z"
        fill={p.ink}
      />
      <rect x="-26" y="-24" width="17" height="14" fill={p.accent} />
      <rect x="-6" y="-28" width="12" height="18" fill={p.linen} />
      <rect x="9" y="-22" width="17" height="12" fill={p.amber} />
      <rect x="-26" y="-1" width="12" height="15" fill={p.linen} />
      <rect x="15" y="0" width="12" height="14" fill={p.magenta} />
      <path
        d="M-21 -17 h7 M-3 -20 h6 M14 -16 h7 M-23 6 h6 M18 7 h6"
        stroke={p.woodDark}
        strokeWidth="3"
        fill="none"
      />
      <path d="M-7 8 V1 a7 7 0 0 1 14 0 V8" stroke={p.metal} strokeWidth="4.6" fill="none" />
      <rect x="-12.5" y="7" width="25" height="20" rx="3" fill={p.amber} />
      <path d="M0 14 V20" stroke={p.ink} strokeWidth="4.6" strokeLinecap="round" fill="none" />
    </g>
  ),
  // 8. agentes: o boneco articulado diante da alavanca
  (p) => (
    <g>
      <g stroke={p.wood} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" fill="none">
        <path d="M-17 10 L-23 21 L-20 32 M-11 10 L-5 21 L-9 32" />
        <path d="M-20 -10 L-29 0 L-24 10 M-8 -10 L4 -4 L13 -14" />
      </g>
      <path d="M-24 -13 H-4 L-9 11 H-19 Z" fill={p.linen} />
      <ellipse cx="-14" cy="-25" rx="7" ry="8.4" fill={p.linen} />
      <g fill={p.magentaDark}>
        <circle cx="-22" cy="-10" r="3" />
        <circle cx="-6" cy="-10" r="3" />
        <circle cx="4" cy="-4" r="3" />
        <circle cx="-23" cy="21" r="3" />
        <circle cx="-5" cy="21" r="3" />
      </g>
      <path d="M25 24 L15 -13" stroke={p.metal} strokeWidth="4.6" fill="none" />
      <circle cx="14.4" cy="-16" r="6.4" fill={p.magenta} />
      <path d="M10 34 L14 20 H36 L40 34 Z" fill={p.metalDark} />
      <path d="M17 27 H33" stroke={p.amber} strokeWidth="3" fill="none" />
    </g>
  ),
  // 9. observar: a mesa de som com o ponteiro grande e as colunas de nível
  (p) => (
    <g>
      <rect x="-34" y="-34" width="68" height="44" rx="4" fill={p.metalDark} />
      <path d="M-20 4 V-9 A20 20 0 0 1 20 -9 V4 Z" fill={p.linen} />
      <path d="M-13.6 -7 A13.6 13.6 0 0 1 4 -20" stroke={p.woodDark} strokeWidth="3" fill="none" />
      <path d="M8 -18 A13.6 13.6 0 0 1 13.6 -7" stroke={p.accent} strokeWidth="4" fill="none" />
      <path
        d="M0 0 L8 -17"
        stroke={p.magenta}
        strokeWidth="3.6"
        strokeLinecap="round"
        fill="none"
      />
      <circle cy="0" r="3.6" fill={p.ink} />
      <path
        d="M-27 3 h0.1 M-27 -5 h0.1 M-27 -13 h0.1 M27 3 h0.1 M27 -5 h0.1 M27 -13 h0.1 M27 -21 h0.1"
        stroke={p.amber}
        strokeWidth="5.6"
        strokeLinecap="round"
        fill="none"
      />
      <path d="M-38 34 L-33 10 H33 L38 34 Z" fill={p.wood} />
      <path
        d="M-26 14 L-28 30 M-13 14 L-14 30 M0 14 V30 M13 14 L14 30 M26 14 L28 30"
        stroke={p.ink}
        strokeWidth="2"
        fill="none"
      />
      {[
        [-27, 25],
        [-13.4, 18],
        [0, 22],
        [13.6, 26],
        [26.6, 19],
      ].map(([x = 0, y = 0], i) => (
        <rect
          key={x}
          x={x - 4.4}
          y={y - 2.6}
          width="8.8"
          height="5.6"
          rx="1.5"
          fill={i % 2 ? p.amber : p.linen}
        />
      ))}
    </g>
  ),
  // 10. proteção: a cortina corta-fogo e o balde de areia
  (p) => (
    <g>
      <rect x="-36" y="-37" width="72" height="46" fill={p.metal} />
      <path
        d="M-36 -28.5 H36 M-36 -20 H36 M-36 -11.5 H36 M-36 -3 H36"
        stroke={p.metalDark}
        strokeWidth="3"
        fill="none"
      />
      <path d="M-38 5 H38 V13 H-38 Z" fill={p.amber} />
      <path
        d="M-30 13 L-22 5 M-14 13 L-6 5 M2 13 L10 5 M18 13 L26 5"
        stroke={p.ink}
        strokeWidth="4"
        fill="none"
      />
      <path d="M-38 -37 V34 M38 -37 V34" stroke={p.metalDark} strokeWidth="5" fill="none" />
      <path d="M-13 17 A13 13 0 0 1 13 17" stroke={p.linen} strokeWidth="2.6" fill="none" />
      <path d="M-14 17 H14 L10 35 H-10 Z" fill={p.magenta} />
      <path d="M-14 17 Q0 6 14 17 Q0 21 -14 17 Z" fill={p.linen} />
    </g>
  ),
  // 11. modelo próprio: o gerador e o cabo que entra no palco
  (p) => (
    <g>
      <path d="M-22 -14 V-30 H-13 V-14" fill={p.metalDark} />
      <path d="M-26 -33 H-9" stroke={p.metalDark} strokeWidth="5" strokeLinecap="round" />
      <rect x="-37" y="-15" width="54" height="42" rx="4" fill={p.accentDark} />
      <rect x="-37" y="-15" width="54" height="8" rx="3" fill={p.accent} />
      <circle cx="-20" cy="9" r="12.6" fill={p.ink} />
      <path
        d="M-20 9 L-20 -1 A10 10 0 0 1 -11.4 4 Z M-20 9 L-11.4 14 A10 10 0 0 1 -20 19 Z M-20 9 L-28.6 14 A10 10 0 0 1 -28.6 4 Z"
        fill={p.metal}
      />
      <path d="M-1 0 H11 M-1 7 H11" stroke={p.linen} strokeWidth="3.4" fill="none" />
      <circle cx="5" cy="17" r="4.4" fill={p.amber} />
      <path d="M-31 27 V34 M11 27 V34" stroke={p.metalDark} strokeWidth="7" fill="none" />
      <path
        d="M17 12 C31 12 20 -6 31 -6 C42 -6 26 27 36 31 H44"
        stroke={p.amber}
        strokeWidth="4.6"
        strokeLinecap="round"
        fill="none"
      />
    </g>
  ),
  // 12. publicar: o cartaz trocado pela metade
  (p) => (
    <g>
      <path d="M-20 34 L-14 20 M20 34 L14 20" stroke={p.woodDark} strokeWidth="5" fill="none" />
      <rect x="-29" y="-37" width="58" height="62" rx="2" fill={p.woodDark} />
      <rect x="-24" y="-32" width="48" height="52" fill={p.linenDark} />
      <path d="M0 14 H18 M8 6 H18" stroke={p.woodDark} strokeWidth="4" fill="none" />
      <path d="M-24 -32 H24 V-13 L-7 20 H-24 Z" fill={p.magenta} />
      <circle cx="-5" cy="-14" r="11" fill={p.amber} />
      <path d="M-18 6 H-8 M-18 13 H-12" stroke={p.pink} strokeWidth="3.6" fill="none" />
      <path d="M24 -13 L-7 20 L-3 -1 Q-1 -9 7 -9 Z" fill={p.linen} />
    </g>
  ),
  // 13. pessoas e carreira: a cadeira de camarim e o espelho aceso
  (p) => (
    <g>
      <rect x="-31" y="-37" width="62" height="50" rx="7" fill={p.wood} />
      <rect x="-19" y="-26" width="38" height="33" rx="3" fill={p.pink} />
      <path d="M-13 1 L6 -20 M-2 3 L13 -13" stroke={p.linen} strokeWidth="3.4" fill="none" />
      {[-25, 25].flatMap((x) => [-24, -10, 4].map((y) => bulb(p, x, y, 3.6)))}
      {[-15, 0, 15].map((x) => bulb(p, x, -31.4, 3.6))}
      <path
        d="M-15 20 L15 34 M15 20 L-15 34 M-15 0 V21 M15 0 V21"
        stroke={p.woodDark}
        strokeWidth="4"
        strokeLinecap="round"
        fill="none"
      />
      <rect x="-18" y="-2" width="36" height="11" rx="2" fill={p.accent} />
      <rect x="-18" y="17" width="36" height="5.4" rx="2" fill={p.accentDark} />
    </g>
  ),
];
