import type { ReactNode } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { pick } from "@/components/lesson/seed";

/** Os tons estão no `theme.css`. */
const T = ({ t, d }: { t: string; d: string }) => <path data-tone={t} d={d} />;
const box = (x: number, y: number, w: number, h: number) =>
  `M${round1(x)} ${round1(y)} h${round1(w)} v${round1(h)} h${round1(-w)} Z`;
const dot = (x: number, y: number, r: number) =>
  `M${round1(x - r)} ${round1(y)} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;

/** Pano no tear: esquerda, topo, largura e barra. */
const [X, Y, W, B] = [186, 132, 268, 372];
const MID = 240;

/** Fundo, listra e motivo. */
const DYES = [
  ["vinho", "ferrugem", "ouro"],
  ["anil", "ceu", "linho"],
  ["pinho", "agua", "rosa"],
  ["roxo", "lilas", "ouro"],
  ["barro", "linho", "agua"],
] as const;
const BANDS = [9, 14, 20] as const;
const steps = (cx: number, n: number, u: number, from = 0, to = n * 2 - 1) =>
  range(n * 2 - 1)
    .slice(from, to)
    .map((r) => {
      const half = (n - Math.abs(n - 1 - r) - 0.5) * u;
      return box(cx - half, MID + (r - n + 0.5) * u, half * 2, u);
    })
    .join(" ");
/** Motivos em degraus, como saem do tear: contorno e miolo. */
const MOTIFS: readonly (() => [string, string])[] = [
  () => [
    range(3)
      .map((i) => steps(X + 45 + i * 89, 5, 9))
      .join(" "),
    range(3)
      .map((i) => steps(X + 45 + i * 89, 2, 9))
      .join(" "),
  ],
  () => [
    range(4)
      .map((i) => steps(X + 34 + i * 67, 4, 9, 0, 4))
      .join(" "),
    range(4)
      .map((i) => box(X + 24 + i * 67, MID + 14, 20, 20))
      .join(" "),
  ],
  () => [
    range(6)
      .map((i) => box(X + 25 + i * 38, MID - 38 + (i % 2) * 38, 28, 38))
      .join(" "),
    range(6)
      .map((i) => box(X + 34 + i * 38, MID - 24 + (i % 2) * 38, 10, 10))
      .join(" "),
  ],
  () => [
    range(3)
      .map(
        (i) => `${box(X + 34 + i * 89, MID - 40, 22, 80)} ${box(X + 5 + i * 89, MID - 11, 80, 22)}`,
      )
      .join(" "),
    range(3)
      .map((i) => box(X + 34 + i * 89, MID - 11, 22, 22))
      .join(" "),
  ],
  () => [
    range(5)
      .map((i) => (i % 2 ? steps(X + 38 + i * 48, 5, 9, 4) : steps(X + 38 + i * 48, 5, 9, 0, 5)))
      .join(" "),
    range(5)
      .map((i) => box(X + 33.5 + i * 48, MID + (i % 2 ? 9 : -18), 9, 9))
      .join(" "),
  ],
];

/** Tear pequeno, de frente: da moldura vazia à ponta do pano virada para mostrar o avesso. */
export const lessonArt: LessonDraw = (n, r) => {
  const [ground, stripe, tint] = pick(r, DYES);
  const band = pick(r, BANDS);
  const [shape, core] = pick(r, MOTIFS)();
  const flip = r() > 0.5;
  const lines = band === 9 ? 3 : 2;
  const F = 80;

  const parts: ReactNode[] = [
    <g key="moldura">
      <T
        t="madeira2"
        d={`${box(140, 44, 26, 392)} ${box(474, 44, 26, 392)} ${box(112, 428, 82, 18)} ${box(446, 428, 82, 18)}`}
      />
      <T
        t="madeira"
        d={`${box(140, 44, 11, 392)} ${box(474, 44, 11, 392)} ${box(112, 428, 82, 7)} ${box(446, 428, 82, 7)}`}
      />
      <T t="madeira2" d={`${box(108, 58, 424, 24)} ${box(154, 410, 332, 16)}`} />
      <T t="claro" d={`${box(108, 58, 424, 8)} ${box(154, 410, 332, 5)}`} />
      <T t="madeira" d={`${dot(153, 70, 6)} ${dot(487, 70, 6)}`} />
    </g>,
    <g key="fios">
      <T
        t="linho"
        d={range(30)
          .map((i) => box(X + 2 + i * 9, 82, 2.4, B - 82))
          .join(" ")}
      />
    </g>,
    <g key="fundo">
      <T
        t={ground}
        d={`M${X} ${Y} H${X + W} Q${X + W - 6} ${MID} ${X + W} ${B} H${X} Q${X + 6} ${MID} ${X} ${Y} Z`}
      />
    </g>,
    <g key="listras">
      <T
        t={stripe}
        d={range(lines)
          .map((i) => {
            const y = 14 + i * band * 1.7;
            return `${box(X + 3, Y + y, W - 6, band)} ${box(X + 3, B - y - band, W - 6, band)}`;
          })
          .join(" ")}
      />
    </g>,
    <g key="motivo">
      <T t={tint} d={shape} />
      <T t={ground === "vinho" ? "creme" : "vinho"} d={core} />
    </g>,
    <g key="borda">
      <T
        t="creme"
        d={[0, 1]
          .flatMap((s) => range(16).map((i) => box(s ? X + W - 13 : X + 5, Y + 4 + i * 15, 8, 8)))
          .join(" ")}
      />
      <T t="creme" d={`${box(X, Y - 5, W, 7)} ${box(X, B - 4, W, 7)}`} />
    </g>,
    <g key="franja">
      <T
        t={stripe}
        d={range(22)
          .map((i) => {
            const x = X + 2 + i * 12.2;
            const l = i % 2 ? 36 : 31;
            return `M${round1(x)} ${B + 3} h7 l-2 ${l} h-3 Z ${dot(x + 3.5, B + 12, 4.6)}`;
          })
          .join(" ")}
      />
    </g>,
    // O avesso: fundo cru, fio passando de um lado a outro e os nós.
    <g key="avesso" transform={flip ? "matrix(-1 0 0 1 640 0)" : undefined}>
      <T
        t="sombra"
        d={`M${X + W + 2} ${B - F - 8} L${X + W - F - 14} ${B + 42} L${X + W - F - 24} ${B - F - 10} Z`}
      />
      <T
        t="cru"
        d={`M${X + W + 2} ${B - F - 8} L${X + W - F - 10} ${B + 6} Q${X + W - F - 18} ${B - 30} ${X + W - F - 12} ${B - F - 6} Q${X + W - 30} ${B - F - 16} ${X + W + 2} ${B - F - 8} Z`}
      />
      <T
        t={stripe}
        d={`M${X + W - F - 11} ${B - F - 7} h13 V${B - 6} l-12 11 Z M${X + W - F + 14} ${B - F - 11} h11 V${B - 31} l-11 11 Z M${X + W - F + 38} ${B - F - 12} h9 V${B - 57} l-9 9 Z`}
      />
      <T
        t="nos"
        d={range(5)
          .map((i) => {
            const [x, y] = [X + W - F + 6, B - F + 3 + i * 13];
            const l = 18 + (i % 2) * 8;
            return `${dot(x, y, 4)} M${x} ${y - 1.6} l${-l} 9 l1 3 Z M${x} ${y + 1.6} l${i % 2 ? -14 : l - 2} ${i % 2 ? -9 : 7} l1 -3 Z`;
          })
          .join(" ")}
      />
    </g>,
  ];
  // Mais de oito etapas: novelos ao pé do tear, antes da ponta virada.
  const small = range(Math.max(0, n - 8)).map((i) => {
    const x = (i % 2 ? 556 : 84) + (i % 2 ? 1 : -1) * Math.floor(i / 2) * 4;
    const y = 412 - Math.floor(i / 2) * 46;
    return (
      <g key={`novelo${x}-${y}`}>
        <T t={[stripe, tint, "creme"][i % 3] as string} d={dot(x, y, 24)} />
        <T
          t="sombra"
          d={`M${x - 21} ${y - 8} q20 -13 41 -2 l-1 4 q-20 -10 -39 2 Z M${x - 23} ${y + 5} q22 -12 46 -1 l-1 4 q-22 -10 -44 1 Z`}
        />
      </g>
    );
  });
  // Menos de oito: peças vizinhas entram juntas.
  const count = Math.min(n, 8);
  const groups = range(count).map((i) => parts.filter((_, k) => Math.floor((k * count) / 8) === i));
  return {
    back: (
      <g className="an-manha" transform={flip ? "translate(300 14)" : "translate(16 14)"}>
        <T
          t="luz"
          d={range(48)
            .map((i) => {
              const [x, y] = [(i % 8) * 41, Math.floor(i / 8) * 41];
              return `M${x + 10} ${y} h14 q10 0 10 10 v14 q0 10 -10 10 h-14 q-10 0 -10 -10 v-14 q0 -10 10 -10 Z`;
            })
            .join(" ")}
        />
      </g>
    ),
    pieces: [...groups.slice(0, -1), ...small, ...groups.slice(-1)],
  };
};
