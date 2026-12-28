import type { CSSProperties, ReactNode } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { pick } from "@/components/lesson/seed";

/** Forma pintada na cor da peça. O tom (`data-tone`) está no `theme.css`. */
const T = ({ t, d }: { t: string; d: string }) => <path data-tone={t} d={d} />;
const rect = (x: number, y: number, w: number, h: number) =>
  `M${round1(x)} ${round1(y)} h${round1(w)} v${round1(h)} h${round1(-w)} Z`;
const disc = (x: number, y: number, r: number) =>
  `M${round1(x - r)} ${round1(y)} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;

// Câmara vista de frente: a boca vai de 96 a 544, e o fundo de 214 a 426.
const [L, R, BL, BR] = [96, 544, 214, 426];
/** Beira, piso da frente, e o alto e o pé do fundo. */
const [TOP, FLOOR, BT, BF] = [176, 452, 142, 330];
/** Altura da água cheia, na boca da câmara. */
const RISE = 176;
/** Casco assentado no piso, no meio da câmara. */
const KEEL = 408;
/** Até onde a água subiu, de 0 a 1: etapas acesas (`--lit`, contadas no `theme.css`) sobre o total. */
const level = (n: number) => ({ "--f": `calc(var(--lit) / ${Math.min(n, 8)})` }) as CSSProperties;

/** Juntas da parede da esquerda, em perspectiva; a da direita é o espelho. Três jeitos de assentar pedra. */
const wall = (rows: number, cols: number, brick: boolean) => {
  const x = (t: number) => L + (BL - L) * t;
  const y = (t: number, v: number) => {
    const [a, b] = [TOP + (BT - TOP) * t, FLOOR + (BF - FLOOR) * t];
    return a + (b - a) * v;
  };
  const flat = range(rows - 1).map((i) => {
    const v = (i + 1) / rows;
    return `M${L} ${round1(y(0, v) - 1.6)} L${BL} ${round1(y(1, v) - 1)} V${round1(y(1, v) + 1)} L${L} ${round1(y(0, v) + 1.6)} Z`;
  });
  const tall = range(rows).flatMap((i) =>
    range(cols).map((c) => {
      const t = Math.min(0.96, (c + (brick && i % 2 ? 0.5 : 0.98)) / cols);
      return `M${round1(x(t) - 1.4)} ${round1(y(t, i / rows))} h2.8 V${round1(y(t, (i + 1) / rows))} h-2.8 Z`;
    }),
  );
  return [...flat, ...tall].join(" ");
};
const WALLS = [wall(6, 3, true), wall(4, 2, true), wall(8, 2, false)];

/** Carga da barcaça, sobre o convés em y = 0, de -58 a 58. */
const LOADS: readonly ReactNode[] = [
  <g key="lona">
    <T t="carga" d="M-56 0 C-54 -48 -30 -62 0 -62 C30 -62 54 -48 56 0 Z" />
    <T t="carga2" d="M14 -61 C36 -58 54 -44 56 0 H26 C28 -30 24 -50 14 -61 Z" />
    <T
      t="claro"
      d="M-32 -53 h5 C-32 -34 -33 -16 -32 0 h-5 C-38 -18 -37 -36 -32 -53 Z M27 -53 h5 C37 -36 38 -18 37 0 h-5 C33 -16 32 -34 27 -53 Z"
    />
  </g>,
  <g key="toras">
    <T t="madeira" d={[-38, -13, 12, 37].map((x) => disc(x, -13, 12.4)).join(" ")} />
    <T t="carga" d={[-26, -1, 24].map((x) => disc(x, -35, 12.4)).join(" ")} />
    <T
      t="claro"
      d={[
        [-38, -13],
        [-13, -13],
        [12, -13],
        [37, -13],
        [-26, -35],
        [-1, -35],
        [24, -35],
      ]
        .map(([x = 0, y = 0]) => disc(x, y, 5))
        .join(" ")}
    />
  </g>,
  <g key="mudas">
    <T
      t="carga"
      d="M-50 0 L-54 -20 H-20 L-24 0 Z M-13 0 L-17 -20 H17 L13 0 Z M24 0 L20 -20 H54 L50 0 Z"
    />
    <T
      t="mata"
      d={[-37, 0, 37]
        .map(
          (x, i) =>
            `M${x} ${-66 - (i % 2) * 8} C${x + 18} -54 ${x + 20} -34 ${x + 6} -20 H${x - 6} C${x - 20} -34 ${x - 18} -54 ${x} ${-66 - (i % 2) * 8} Z`,
        )
        .join(" ")}
    />
    <T
      t="mata2"
      d={[-37, 0, 37]
        .map(
          (x) =>
            `M${x + 4} -58 C${x + 18} -48 ${x + 18} -34 ${x + 6} -20 H${x} C${x + 8} -34 ${x + 8} -46 ${x + 4} -58 Z`,
        )
        .join(" ")}
    />
  </g>,
];

/** O que se vê do outro lado da comporta, na linha d'água do lago (y = 0), de -110 a 110. */
const VIEWS: readonly ReactNode[] = [
  <g key="serra">
    <T t="longe" d="M-116 0 L-84 -40 L-60 -20 L-22 -62 L14 -24 L44 -48 L84 -14 L116 -30 V0 Z" />
    <T
      t="mata"
      d={[-88, -66, 52, 76, 96]
        .map((x, i) => `M${x} ${-34 - (i % 2) * 8} L${x + 11} 0 H${x - 11} Z`)
        .join(" ")}
    />
  </g>,
  <g key="vila">
    <T t="longe" d="M-116 0 V-14 C-70 -34 -20 -10 20 -24 S90 -32 116 -16 V0 Z" />
    <T
      t="parede"
      d={`${rect(-84, -22, 34, 22)} ${rect(-42, -34, 22, 34)} ${rect(44, -24, 38, 24)}`}
    />
    <T
      t="carga"
      d="M-90 -22 L-67 -38 L-44 -22 Z M-46 -34 L-31 -58 L-16 -34 Z M38 -24 L63 -42 L88 -24 Z"
    />
  </g>,
  <g key="ilha">
    <T t="longe" d="M-96 0 C-80 -24 -30 -26 -8 0 Z M40 0 C54 -14 84 -14 98 0 Z" />
    <T t="madeira" d="M-54 -16 C-54 -36 -50 -46 -42 -56 L-37 -54 C-44 -42 -47 -32 -47 -16 Z" />
    <T
      t="mata"
      d="M-40 -56 C-58 -70 -72 -62 -76 -48 C-64 -56 -52 -56 -40 -54 Z M-40 -56 C-34 -76 -18 -78 -8 -68 C-20 -68 -32 -62 -38 -53 Z M-40 -55 C-24 -60 -14 -50 -12 -38 C-20 -48 -30 -50 -40 -52 Z M-40 -56 C-52 -40 -52 -36 -54 -28 C-60 -40 -54 -52 -40 -56 Z"
    />
  </g>,
];

/** Desenha dos dois lados: a metade da direita é o espelho da esquerda. */
const Both = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="matrix(-1 0 0 1 640 0)">{children}</g>
  </>
);

/** Uma câmara que enche: a água sobe um degrau a cada etapa e, no fim, a comporta de cima abre. */
export const lessonArt: LessonDraw = (n, r) => {
  const joints = pick(r, WALLS);
  const load = pick(r, LOADS);
  const view = pick(r, VIEWS);

  /** Folha da comporta do fundo, do batente ao meio. */
  const leaf = (
    <>
      <T t="madeira" d={rect(BL, BT, 106, BF - BT)} />
      <T t="fresta" d={[20, 41, 62, 83].map((x) => rect(BL + x, BT, 2.6, BF - BT)).join(" ")} />
      <T t="ferro" d={`${rect(BL, BT + 26, 106, 9)} ${rect(BL, BT + 108, 106, 9)}`} />
      <T t="claro" d={`M${BL} ${BT} h106 v-9 h-106 Z`} />
    </>
  );

  /** Na ordem da obra. */
  const parts: ReactNode[] = [
    <g key="paredes">
      <T t="piso" d={`M${L} ${FLOOR} L${BL} ${BF} H${BR} L${R} ${FLOOR} V${FLOOR + 14} H${L} Z`} />
      <T
        t="parede"
        d={`M${BL - 16} ${BT} V116 a122 104 0 0 1 244 0 V${BT} H${BR} V116 a106 88 0 0 0 -212 0 V${BT} Z`}
      />
      <Both>
        <T t="pedra" d={`M${L} ${TOP} L${BL} ${BT} V${BF} L${L} ${FLOOR} Z`} />
        <T t="junta" d={joints} />
        <T
          t="grama"
          d={`M0 ${TOP - 4} L${BL - 26} ${BT - 8} H${BL} L${L} ${TOP - 12} V${TOP} H0 Z`}
        />
        <T
          t="parede"
          d={`M${L - 40} ${TOP - 10} L${BL - 16} ${BT - 11} H${BL} V${BT} L${L} ${TOP} V${FLOOR + 14} H${L - 40} Z`}
        />
        <T t="terra" d={`M0 ${TOP - 4} H${L - 40} V${FLOOR + 14} H0 Z`} />
        <T t="grama" d={rect(0, TOP - 10, L - 40, 14)} />
      </Both>
    </g>,
    <g key="cima">
      <g className="dv-leaf">{leaf}</g>
      <g className="dv-leaf dv-leaf-b">
        <g transform="matrix(-1 0 0 1 640 0)">{leaf}</g>
      </g>
      <Both>
        <T t="ferro" d={rect(BL - 9, BT - 30, 11, BF - BT + 30)} />
      </Both>
    </g>,
    <g key="regua">
      <T t="claro" d="M122 150 L148 143 V396 L122 421 Z" />
      <T
        t="fresta"
        d={range(12)
          .map((i) => {
            const w = i % 2 ? 11 : 19;
            return `M122 ${166 + i * 20} l${w} ${round1(-w * 0.2)} v4.4 l${-w} ${round1(w * 0.2)} Z`;
          })
          .join(" ")}
      />
    </g>,
    <g key="valvula">
      <T t="ferro" d={`${rect(502, 112, 10, 52)} M452 288 L488 296 V336 L452 322 Z`} />
      <T
        t="limao"
        d={`M507 58 a30 30 0 1 0 0.1 0 Z M507 67 a21 21 0 1 1 -0.1 0 Z ${rect(503.5, 62, 7, 52)} ${rect(481, 84.5, 52, 7)}`}
      />
      <T t="ferro" d={disc(507, 88, 7)} />
      <T t="fresta" d="M459 296 L480 301 V326 L459 318 Z" />
    </g>,
    <g key="barcaca" style={level(n)}>
      <path className="dv-pool" d={`M${L} ${FLOOR} L${BL} ${BF} H${BR} L${R} ${FLOOR} Z`} />
      <path className="dv-cut" d={rect(L, FLOOR - RISE, R - L, RISE)} />
      <g className="dv-float">
        <path
          className="dv-wave"
          d={`M150 ${KEEL + 18} h64 M428 ${KEEL + 10} h52 M222 ${KEEL + 5} h196 M372 ${KEEL + 26} h78`}
        />
        <g transform={`translate(320 ${KEEL - 62})`}>{load}</g>
        <T t="casco" d={`M242 ${KEEL - 58} H398 L384 ${KEEL} H256 Z`} />
        <T t="casco2" d={`M330 ${KEEL - 58} H398 L384 ${KEEL} H322 Z`} />
        <T t="limao" d={`M247 ${KEEL - 40} H393 L391 ${KEEL - 31} H249 Z`} />
        <T t="claro" d={`M236 ${KEEL - 68} H404 V${KEEL - 56} H236 Z`} />
      </g>
    </g>,
    <g key="corda" className="dv-float" style={level(n)}>
      <Both>
        <T
          t="corda"
          d={`M248 ${KEEL - 68} C226 ${KEEL - 36} 204 ${KEEL - 38} 186 ${KEEL - 72} L191 ${KEEL - 75} C206 ${KEEL - 45} 226 ${KEEL - 43} 244 ${KEEL - 71} Z`}
        />
        <T t="ferro" d={`${disc(187, KEEL - 74, 9)} ${disc(248, KEEL - 71, 6)}`} />
      </Both>
    </g>,
    <g key="baixo">
      <Both>
        <T t="madeira" d={`M${L} ${TOP - 22} L26 ${TOP + 4} V478 L${L} ${FLOOR + 8} Z`} />
        <T
          t="fresta"
          d={[0.25, 0.5, 0.75]
            .map(
              (t) =>
                `M${round1(L - 70 * t)} ${round1(TOP - 22 + 26 * t)} h3 V${round1(FLOOR + 8 + 18 * t)} h-3 Z`,
            )
            .join(" ")}
        />
        <T
          t="ferro"
          d={`M${L} ${TOP + 20} L26 ${TOP + 48} v12 L${L} ${TOP + 31} Z M${L} ${TOP + 190} L26 ${TOP + 218} v12 L${L} ${TOP + 201} Z`}
        />
        <T
          t="claro"
          d={`M${L + 6} ${TOP - 34} L14 ${TOP - 4} V${TOP + 8} L${L + 6} ${TOP - 20} Z`}
        />
      </Both>
    </g>,
    <g key="lanternas">
      <Both>
        <T t="facho" d={disc(64, 92, 46)} />
        <T t="ferro" d={`${rect(60, 112, 8, 52)} M46 72 L64 56 L82 72 Z ${rect(48, 108, 32, 7)}`} />
        <T t="luz" d="M50 74 H78 L76 108 H52 Z" />
      </Both>
    </g>,
  ];

  // Aula com mais de oito etapas: as que sobram são balizas que descem pela beira, dos dois lados.
  const extra = Math.max(0, n - 8);
  const buoys = range(extra).map((i) => {
    const t = (Math.floor(i / 2) + 0.5) / Math.max(1, Math.ceil(extra / 2));
    const [x, y, k] = [118 + 78 * t, 160 - 26 * t, 1 - t * 0.45];
    return [
      <g
        key={`baliza-${i}`}
        transform={`translate(${round1(i % 2 ? 640 - x : x)} ${round1(y)}) scale(${round1(k * 100) / 100})`}
      >
        <T t="claro" d={rect(-5, -30, 10, 32)} />
        <T t="carga" d={`${rect(-5, -30, 10, 9)} ${rect(-5, -12, 10, 6)}`} />
      </g>,
    ];
  });
  // Com menos capítulos, peças vizinhas entram juntas; a câmara pronta é a mesma.
  const count = Math.min(n, 8);
  const groups = range(count).map((i) => parts.filter((_, k) => Math.floor((k * count) / 8) === i));
  return {
    back: (
      <g className="dv-far">
        <T t="ceu" d={`M${BL} ${BF} V116 a106 88 0 0 1 212 0 V${BF} Z`} />
        <g transform="translate(320 150) scale(.96)">{view}</g>
        <T t="lago" d={rect(BL, 150, BR - BL, BF - 150)} />
        <T
          t="claro"
          d={`${rect(250, 164, 40, 3)} ${rect(330, 176, 56, 3)} ${rect(286, 190, 30, 3)}`}
        />
      </g>
    ),
    pieces: [...groups.slice(0, -1), ...buoys, ...groups.slice(-1)],
  };
};
