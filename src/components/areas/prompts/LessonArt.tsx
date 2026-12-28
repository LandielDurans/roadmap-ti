import type { ReactNode } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { between, pick } from "@/components/lesson/seed";
import { arc, box, type P, perforated } from "./perforation";

/** Forma pintada na cor da peça. O tom (`data-tone`) está no `theme.css`. */
const T = ({ t, d }: { t: string; d: string }) => <path data-tone={t} d={d} />;

const disc = (x: number, y: number, r: number) =>
  `M${round1(x - r)} ${round1(y)} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
/** Anel cheio, em vez de traço: o traço não acompanha a câmera quando ela chega perto. */
const ring = (x: number, y: number, r: number, w: number) =>
  `${disc(x, y, r)} ${disc(x, y, r - w)}`;

interface Format {
  w: number;
  h: number;
  /** Aba aberta, de um canto ao outro da boca do envelope: altura e recuo da ponta. */
  flap: (x: number, y: number, w: number) => string;
  round: number;
}
const FORMATS: readonly Format[] = [
  // comum, de aba em bico
  {
    w: 440,
    h: 212,
    round: 8,
    flap: (x, y, w) =>
      `M${x} ${y} L${x + w * 0.44} ${y - 138} Q${x + w / 2} ${y - 156} ${x + w * 0.56} ${y - 138} L${x + w} ${y} Z`,
  },
  // comprido, de aba baixa e reta
  {
    w: 512,
    h: 192,
    round: 5,
    flap: (x, y, w) => `M${x} ${y} L${x + 36} ${y - 78} H${x + w - 36} L${x + w} ${y} Z`,
  },
  // convite, quase quadrado, de aba funda
  {
    w: 372,
    h: 230,
    round: 6,
    flap: (x, y, w) => `M${x} ${y} L${x + w / 2} ${y - 150} L${x + w} ${y} Z`,
  },
  // cantos redondos, de aba em meia-lua
  {
    w: 424,
    h: 216,
    round: 24,
    flap: (x, y, w) =>
      `M${x + 8} ${y} C${x + 30} ${y - 120} ${x + w - 30} ${y - 120} ${x + w - 8} ${y} Z`,
  },
];

/** O que vem impresso no selo, dentro de -34..34 por -40..40. */
const MOTIFS: readonly ReactNode[] = [
  // barco de papel
  <g key="0">
    <T t="cor" d="M-34 -40 H34 V40 H-34 Z" />
    <T t="cor2" d="M-34 16 Q-22 8 -11 16 T11 16 T34 16 V40 H-34 Z" />
    <T t="claro" d="M0 -26 L20 6 H-20 Z M-28 2 L-14 20 H14 L28 2 L14 6 H-14 Z" />
  </g>,
  // folha de planta
  <g key="1">
    <T t="cor3" d="M-34 -40 H34 V40 H-34 Z" />
    <T t="claro" d="M20 -30 C-16 -30 -26 -4 -14 20 L-24 32 L-19 35 L-9 25 C16 28 26 4 20 -30 Z" />
    <T
      t="cor3"
      d="M12 -20 L-10 18 L-13 15 Z M-2 0 L-14 -4 L-12 -8 L0 -4 Z M6 -10 L16 0 L13 3 L3 -6 Z"
    />
  </g>,
  // farol
  <g key="2">
    <T t="cor2" d="M-34 -40 H34 V40 H-34 Z" />
    <T t="cor4" d="M-7 -24 L-34 -34 V-10 L-7 -18 Z M7 -24 L34 -34 V-10 L7 -18 Z" />
    <T t="claro" d="M-9 -10 H9 L14 32 H-14 Z M-8 -28 H8 V-12 H-8 Z" />
    <T
      t="cor"
      d="M-10.5 2 H10.5 L11.7 12 H-11.7 Z M-10 -28 L0 -36 L10 -28 Z M-24 32 H24 V40 H-24 Z"
    />
  </g>,
  // sol e montanhas
  <g key="3">
    <T t="cor4" d="M-34 -40 H34 V40 H-34 Z" />
    <T t="cor" d={disc(4, -10, 15)} />
    <T t="cor2" d="M-34 40 V18 L-14 -8 L4 14 L14 4 L34 24 V40 Z" />
    <T t="claro" d="M-14 -8 L-22 3 L-15 1 L-9 6 L-5 3 Z" />
  </g>,
  // chave
  <g key="4">
    <T t="cor" d="M-34 -40 H34 V40 H-34 Z" />
    <T t="claro" d={`${disc(0, -16, 16)} ${disc(0, -16, 7)}`} />
    <T t="claro" d="M-4 -2 H4 V34 H-4 Z M4 14 H16 V21 H4 Z M4 26 H13 V33 H4 Z" />
  </g>,
  // cata-vento
  <g key="5">
    <T t="cor3" d="M-34 -40 H34 V40 H-34 Z" />
    <T t="cor2" d="M-2 -6 H2 V36 H-2 Z" />
    <T
      t="claro"
      d="M0 -8 L-22 -8 L0 -32 Z M0 -8 L0 -32 L22 -30 Z M0 -8 H24 L2 16 Z M0 -8 V14 L-22 14 Z"
    />
    <T t="cor4" d={disc(0, -8, 5)} />
  </g>,
];

/** Recorte do selo: em pé, deitado, redondo ou oitavado. O desenho fica sempre no meio. */
const CUTS: readonly { edge: string; scale: number }[] = [
  { edge: perforated(box(-46, -52, 46, 52), 10), scale: 1.08 },
  { edge: perforated(arc(0, 0, 57, 57, -90, 270, 10).slice(0, -1), 10), scale: 0.92 },
  { edge: perforated(box(-52, -52, 52, 52), 10), scale: 1.02 },
  {
    edge: perforated(
      [
        [-26, -54],
        [26, -54],
        [48, -34],
        [48, 34],
        [26, 54],
        [-26, 54],
        [-48, 34],
        [-48, -34],
      ],
      10,
    ),
    scale: 0.98,
  },
];

const bar = (x: number, y: number, w: number, h: number) =>
  `M${round1(x)} ${round1(y)} h${round1(w)} a${h / 2} ${h / 2} 0 0 1 0 ${h} h${round1(-w)} a${h / 2} ${h / 2} 0 0 1 0 ${-h} Z`;

/** Uma onda do carimbo, com espessura. */
const wave = (x: number, y: number, periods: number, w = 4.4) => {
  const go = (dir: 1 | -1, flip: number) =>
    range(periods)
      .map((i) => `q${9 * dir} ${(i % 2 ? 9 : -9) * flip} ${18 * dir} 0`)
      .join(" ");
  return `M${round1(x)} ${round1(y)} ${go(1, 1)} v${w} ${go(-1, periods % 2 ? 1 : -1)} Z`;
};

/** Lacre: pingo de cera de borda irregular, sempre igual para o mesmo tópico. */
function wax(x: number, y: number, r: () => number): string {
  const n = 9;
  const at = range(n).map((i): P => {
    const a = (i / n) * Math.PI * 2;
    const k = between(r, 41, 49);
    return [x + Math.cos(a) * k, y + Math.sin(a) * k];
  });
  const mid = (i: number): P => {
    const [a, b] = [at[i % n] as P, at[(i + 1) % n] as P];
    return [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  };
  const xy = ([px, py]: P) => `${round1(px)} ${round1(py)}`;
  return `M${xy(mid(n - 1))} ${range(n)
    .map((i) => `Q${xy(at[i] as P)} ${xy(mid(i))}`)
    .join(" ")} Z`;
}

/**
 * Peças da carta na ordem em que ela fica pronta: folha, linhas, dobra, envelope, endereço, selo,
 * carimbo e lacre. Com menos capítulos, peças vizinhas entram juntas; a carta pronta é a mesma.
 */
const STEPS: Readonly<Record<number, readonly (readonly number[])[]>> = {
  1: [[0, 1, 2, 3, 4, 5, 6, 7]],
  2: [
    [0, 1, 2],
    [3, 4, 5, 6, 7],
  ],
  3: [
    [0, 1, 2],
    [3, 4],
    [5, 6, 7],
  ],
  4: [[0, 1, 2], [3, 4], [5, 6], [7]],
  5: [[0, 1], [2], [3, 4], [5, 6], [7]],
  6: [[0, 1], [2], [3], [4], [5, 6], [7]],
  7: [[0, 1], [2], [3], [4], [5], [6], [7]],
  8: [[0], [1], [2], [3], [4], [5], [6], [7]],
};

/** Uma carta que fica pronta para sair: cada etapa põe uma peça, e a última fecha com lacre. */
export const lessonArt: LessonDraw = (n, r) => {
  const { w, h, flap, round } = pick(r, FORMATS);
  const motif = pick(r, MOTIFS);
  const cut = pick(r, CUTS);
  const x = (640 - w) / 2;
  const y = 440 - h;
  const right = x + w;
  // A folha sai do envelope; o terço de cima está dobrado para a frente.
  const page = Math.min(330, w * 0.74);
  const px = 320 - page / 2;
  const crease = 98;
  const lines = Math.min(4, Math.floor((y - crease - 18) / 26));
  const written = range(lines).map((i) => {
    const len = page * (i === lines - 1 ? between(r, 0.3, 0.46) : between(r, 0.66, 0.84));
    return bar(px + 32, crease + 24 + i * 26, len, 9);
  });
  const street = [between(r, 120, 150), between(r, 150, 184), between(r, 84, 112)];
  const [sx, sy] = [right - 78, y + 72];
  const [mx, my] = [sx - 74, sy + 6];
  const [lx, ly] = [right - 76, 418];
  const waxed = wax(lx, ly, r);

  const front = `M${x} ${y} H${right} V${440 - round} q0 ${round} ${-round} ${round} H${x + round} q${-round} 0 ${-round} ${-round} Z`;

  const parts: ReactNode[] = [
    // folha
    <g key="folha">
      <T t="papel" d={`M${px} ${crease} H${px + page} V${y + 30} H${px} Z`} />
      <T t="sombra" d={`M${px} ${y - 14} H${px + page} V${y + 30} H${px} Z`} />
    </g>,
    // linhas escritas
    <g key="linhas">
      {written.map((d) => (
        <T key={d} t="tinta" d={d} />
      ))}
    </g>,
    // dobra
    <g key="dobra">
      <T
        t="dobra"
        d={`M${px} ${crease} L${px - 12} 34 H${px + page + 12} L${px + page} ${crease} Z`}
      />
      <T t="vinco" d={`M${px} ${crease} H${px + page} V${crease + 9} H${px} Z`} />
      <T t="tinta2" d={bar(px + 26, 56, page * 0.3, 11)} />
      <T t="cera" d={disc(px + page - 28, 64, 11)} />
    </g>,
    // envelope
    <g key="envelope">
      <path className="pc-front" data-tone="env" d={front} />
      <T
        t="env2"
        d={`M${x} ${440 - 40} V${440 - round} q0 ${round} ${round} ${round} H${right - round} q${round} 0 ${round} ${-round} V${440 - 40} Q320 ${440 - 8} ${x} ${440 - 40} Z`}
      />
      <T t="env3" d={`M${x} ${y} H${right} V${y + 7} H${x} Z`} />
    </g>,
    // endereço
    <g key="endereco">
      {street.map((len, i) => (
        <T key={len} t={i ? "tinta" : "tinta2"} d={bar(x + 40, 440 - 94 + i * 26, len, 12)} />
      ))}
    </g>,
    // selo
    <g key="selo" transform={`translate(${sx} ${sy}) rotate(4)`}>
      <g transform="translate(3 5)">
        <T t="env3" d={cut.edge} />
      </g>
      <T t="papel" d={cut.edge} />
      <g transform={`scale(${cut.scale})`}>{motif}</g>
    </g>,
    // carimbo
    <g key="carimbo" transform={`rotate(-8 ${mx} ${my})`}>
      <path
        data-tone="tinta"
        fillRule="evenodd"
        d={`${ring(mx, my, 47, 6)} ${ring(mx, my, 33, 3.4)}`}
      />
      <T
        t="tinta"
        d={`${bar(mx - 18, my - 13, 36, 5)} ${bar(mx - 24, my - 2.5, 48, 5)} ${bar(mx - 18, my + 8, 36, 5)}`}
      />
      {/* as ondas sobem um pouco para a esquerda, longe do endereço */}
      <g transform={`rotate(12 ${mx} ${my})`}>
        {[-17, 0, 17].map((dy) => (
          <T key={dy} t="tinta" d={wave(mx - 52 - 7 * 18, my + dy - 2, 7)} />
        ))}
      </g>
    </g>,
    // lacre
    <g key="lacre">
      <T
        t="fita"
        d={`M${lx - 30} ${ly + 8} L${lx - 52} ${ly + 56} L${lx - 32} ${ly + 48} L${lx - 20} ${ly + 61} L${lx + 2} ${ly + 16} Z M${lx + 30} ${ly + 8} L${lx + 52} ${ly + 56} L${lx + 32} ${ly + 48} L${lx + 20} ${ly + 61} L${lx - 2} ${ly + 16} Z`}
      />
      <T t="cera" d={waxed} />
      <T t="cera2" d={disc(lx, ly, 31)} />
      <T t="cera3" d={`M${lx - 19} ${ly - 12} H${lx + 19} V${ly + 13} H${lx - 19} Z`} />
      <T
        t="cera2"
        d={`M${lx - 19} ${ly - 12} L${lx} ${ly + 4} L${lx + 19} ${ly - 12} V${ly - 7} L${lx} ${ly + 9} L${lx - 19} ${ly - 7} Z`}
      />
    </g>,
  ];

  // Aula com mais de oito etapas: as que sobram são selos avulsos, dos dois lados da folha.
  const extra = Math.max(0, n - 8);
  const loose = range(extra).map((i) => {
    const deep = Math.floor(i / 2);
    const tall = Math.ceil(extra / 2);
    const k = Math.min(0.62, 1.5 / Math.max(2, tall));
    return [
      <g
        key={`avulso-${i}`}
        transform={`translate(${i % 2 ? 588 : 52} ${round1(50 + (deep * 130) / Math.max(1, tall - 1 || 1))}) rotate(${i % 2 ? 9 : -9}) scale(${round1(k * 10) / 10})`}
      >
        <T t="papel" d={cut.edge} />
        <g transform={`scale(${cut.scale})`}>{MOTIFS[(i + 1) % MOTIFS.length]}</g>
      </g>,
    ];
  });
  const steps: readonly ReactNode[][] = (STEPS[Math.min(n, 8)] ?? []).map((ids) =>
    ids.map((id) => parts[id]),
  );
  return {
    // A aba aberta fica atrás de tudo: é o forro do envelope, à espera da carta.
    back: (
      <g>
        <path className="pc-flap" d={flap(x, y, w)} />
        <path className="ghost" d={front} />
      </g>
    ),
    pieces: [...steps.slice(0, -1), ...loose, ...steps.slice(-1)],
  };
};
