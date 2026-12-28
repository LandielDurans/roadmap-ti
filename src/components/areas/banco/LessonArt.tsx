import type { ReactNode } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { pick } from "@/components/lesson/seed";
import { samplePath } from "@/components/map/geometry";
import { LEAVES, points, rows, SEEDS, smooth, taper } from "./plantas";

/** Os tons estão no `theme.css`. */
const T = ({ t, d }: { t: string; d: string }) => <path data-tone={t} d={d} />;
const disc = (x: number, y: number, r: number) =>
  `M${round1(x - r)} ${round1(y)} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
const put = (x: number, y: number, turn: number, s: number) =>
  `translate(${round1(x)} ${round1(y)}) rotate(${turn}) scale(${s})`;

const SOILS = ["roxa", "ocre", "preta"] as const;
const KINDS = ["oval", "coracao", "trevo", "larga"] as const;
/** Pétalas: quantas, largura e comprimento, e o tom. */
const BLOOMS = [
  [5, 21, 32, "rosa"],
  [8, 12, 38, "palha"],
  [6, 17, 34, "urucum"],
  [12, 8, 40, "lilas"],
] as const;

const Leaf = ({ at, kind }: { at: string; kind: keyof typeof LEAVES }) => (
  <g transform={at}>
    <T t="folha2" d={LEAVES[kind][0]} />
    <T t="folha" d={LEAVES[kind][1]} />
  </g>
);

/** Corte de terra em que uma semente vira planta e volta para o frasco. */
export const lessonArt: LessonDraw = (n, r) => {
  const soil = pick(r, SOILS);
  const seed = pick(r, SEEDS);
  const kind = pick(r, KINDS);
  const [petals, pw, pl, tint] = pick(r, BLOOMS);
  const s = r() > 0.5 ? 1 : -1;
  const x = (v: number) => 300 + s * v;
  /** Raiz ou haste por pontos medidos a partir do meio, para o lado do tópico. */
  const way = (at: string, from: number, to: number) =>
    taper(samplePath(smooth(points(at).map((p) => ({ x: x(p.x), y: p.y }))), 7), from, to);
  const long = kind === "larga" ? 0.62 : 0.8;

  /** Na ordem em que a planta cresce. */
  const parts: ReactNode[] = [
    <g key="terra">
      <T
        t={`${soil}2`}
        d="M46 270 C130 252 214 266 318 258 C420 250 512 268 596 256 C606 310 586 372 560 430 C500 470 420 452 330 462 C240 474 150 462 88 436 C62 390 38 330 46 270 Z"
      />
      <T
        t={soil}
        d="M46 270 C130 252 214 266 318 258 C420 250 512 268 596 256 C599 272 599 288 597 304 C510 322 420 300 330 312 C230 324 140 300 47 318 C43 302 43 286 46 270 Z"
      />
      <T
        t="grama"
        d="M46 270 C130 252 214 266 318 258 C420 250 512 268 596 256 C597 262 597 266 597 270 C512 282 420 264 318 272 C214 280 130 266 46 284 Z"
      />
      {rows("106 350 1.3, 176 414 0.9, 520 352 1, 456 420 1.4, 132 296 0.7, 548 296 0.6").map(
        ([px = 0, py = 0, k = 1]) => (
          <g key={px} transform={put(px, py, 0, k)}>
            <T t="pedra" d="M-14 5 C-14 -8 -2 -12 8 -8 C18 -4 16 8 6 9 C-4 11 -13 11 -14 5 Z" />
          </g>
        ),
      )}
    </g>,
    <g key="semente">
      <T
        t="cova"
        d={`M${x(-52)} 352 C${x(-52)} 314 ${x(50)} 312 ${x(54)} 350 C${x(56)} 388 ${x(-50)} 390 ${x(-52)} 352 Z`}
      />
      <g transform={put(300, 352, s * -12, 4.6)}>
        <T t="semente" d={seed} />
        <T t="claro" d="M-3.6 -1.4 Q-1.8 -4 1.2 -3.8 Q-0.8 -2.6 -2.6 -0.6 Z" />
      </g>
    </g>,
    <g key="raiz">
      <T
        t="raiz"
        d={[
          way("0 372, -6 404, 4 452", 6, 1.4),
          way("-6 372, -46 386, -84 428", 5, 1.2),
          way("8 372, 50 384, 86 416", 5, 1.2),
          way("-12 366, -66 362, -124 380", 4, 1),
          way("12 366, 62 356, 118 366", 4, 1),
          way("-40 383, -44 410, -36 436", 3, 0.8),
          way("46 382, 48 408, 38 434", 3, 0.8),
        ].join(" ")}
      />
    </g>,
    <g key="broto">
      <T t="caule" d={way("0 334, -8 262, 6 176, -4 104", 7, 4)} />
      <Leaf kind="oval" at={put(x(-6), 236, -74, 2.3)} />
      <Leaf kind="oval" at={put(x(-6), 236, 70, 2.5)} />
    </g>,
    <g key="folha">
      <Leaf kind={kind} at={put(x(2), 196, s * -62, 3.4 * long)} />
      <Leaf kind={kind} at={put(x(5), 178, s * 58, 3.7 * long)} />
      <Leaf kind={kind} at={put(x(3), 142, s * -44, 2.8 * long)} />
      <Leaf kind={kind} at={put(x(0), 128, s * 46, 2.6 * long)} />
    </g>,
    <g key="flor">
      {range(petals).map((i) => (
        <g key={i} transform={put(x(-4), 78, (i * 360) / petals, 1)}>
          <T
            t={tint}
            d={`M0 0 C${-pw} ${-pl * 0.4} ${-pw * 0.8} ${-pl * 1.6} 0 ${-pl * 1.6} C${pw * 0.8} ${-pl * 1.6} ${pw} ${-pl * 0.4} 0 0 Z`}
          />
          <T
            t={`${tint}2`}
            d={`M0 0 C-3 ${-pl * 0.5} -2 ${-pl} 0 ${-pl * 1.2} C2 ${-pl} 3 ${-pl * 0.5} 0 0 Z`}
          />
        </g>
      ))}
      <T t="miolo" d={disc(x(-4), 78, 14)} />
      <T t="claro" d={disc(x(-4) - 4, 74, 5)} />
    </g>,
    <g key="vagem">
      {[
        [-1, 88, 186, 1],
        [1, 104, 166, 1.1],
      ].map(([side = 1, dx = 0, y = 0, k = 1]) => (
        <g key={side}>
          <T
            t="caule"
            d={way(`0 ${y - 34}, ${side * dx * 0.6} ${y - 34}, ${side * dx} ${y + 4}`, 3, 2.6)}
          />
          <g
            transform={`translate(${round1(x(side * dx))} ${y}) scale(${round1(s * side * k * 100) / 100} ${k})`}
          >
            <T t="vagem2" d="M0 0 C22 14 24 56 -2 86 C-14 62 -18 22 0 0 Z" />
            <T t="vagem" d="M0 0 C-18 22 -14 62 -2 86 C2 60 -2 26 0 0 Z" />
            <T t="claro" d={`${disc(3, 24, 5)} ${disc(5, 42, 5.4)} ${disc(2, 60, 4.4)}`} />
          </g>
        </g>
      ))}
    </g>,
    <g key="frasco" transform={`translate(${x(196)} 264)`}>
      <T
        t="vidro"
        d="M-36 -96 C-52 -88 -52 -76 -52 -62 V-14 Q-52 0 -38 0 H38 Q52 0 52 -14 V-62 C52 -76 52 -88 36 -96 Z"
      />
      <T
        t="semente"
        d={range(11)
          .map((i) => disc(-40 + (i % 6) * 16 - (i > 5 ? -8 : 0), i > 5 ? -20 : -9, 8))
          .join(" ")}
      />
      <T t="cortica" d="M-32 -120 H32 L30 -92 H-30 Z" />
      <T t="claro" d="M-30 -76 H40 V-34 H-30 Z" />
      <T t="tinta" d="M-20 -66 H26 v5 H-20 Z M-20 -54 H12 v5 H-20 Z" />
      <T
        t="brilho"
        d="M-46 -64 C-46 -76 -44 -84 -36 -88 V-82 C-40 -78 -40 -70 -40 -62 V-22 H-46 Z"
      />
    </g>,
  ];

  // Mais de oito etapas: as que sobram são brotos pequenos na beira.
  const extra = Math.max(0, n - 8);
  const small = range(extra).map((i) => {
    const at = 70 + ((i % 6) * 26 + (i > 5 ? 13 : 0));
    return (
      <g key={`broto-${i}`} transform={put(s > 0 ? at : 600 - at, 268 - (i % 2) * 3, 0, 0.9)}>
        <T t="caule" d="M-2.4 0 L-1.6 -26 H1.6 L2.4 0 Z" />
        <Leaf kind="oval" at={put(0, -24, -56, 1)} />
        <Leaf kind="oval" at={put(0, -24, 52, 1.1)} />
      </g>
    );
  });
  // Menos de oito: peças vizinhas entram juntas.
  const count = Math.min(n, 8);
  const groups = range(count).map((i) => parts.filter((_, k) => Math.floor((k * count) / 8) === i));
  return {
    back: (
      <g className="bd-sol">
        <T t="sol2" d={`${disc(x(-60), 190, 150)}`} />
        <T t="sol" d={`${disc(x(-60), 190, 104)}`} />
      </g>
    ),
    pieces: [...groups.slice(0, -1), ...small, ...groups.slice(-1)],
  };
};
