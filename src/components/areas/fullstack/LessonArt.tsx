import type { ReactNode } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { between, pick } from "@/components/lesson/seed";

/** Forma pintada na cor da peça. O tom (`data-tone`) está no `theme.css`. */
const T = ({ t, d }: { t: string; d: string }) => <path data-tone={t} d={d} />;

const disc = (x: number, y: number, r: number) =>
  `M${round1(x - r)} ${round1(y)} a${r} ${r} 0 1 0 ${r * 2} 0 a${r} ${r} 0 1 0 ${-r * 2} 0 Z`;
const rect = (x: number, y: number, w: number, h: number) =>
  `M${round1(x)} ${round1(y)} h${round1(w)} v${round1(h)} h${round1(-w)} Z`;

/** Telhados, sobre uma parede de -48 a 48 com o topo em y = 0. */
const ROOFS: readonly ReactNode[] = [
  // duas águas
  <g key="0">
    <T t="telha" d="M-58 2 L0 -36 L58 2 Z" />
    <T t="telha2" d="M0 -36 L58 2 H34 L0 -20 Z" />
  </g>,
  // uma água só, no caimento da ladeira
  <g key="1">
    <T t="telha" d="M-58 2 V-8 L54 -34 V2 Z" />
    <T t="telha2" d="M-58 2 V-3 L54 -20 V2 Z" />
  </g>,
  // abóbada
  <g key="2">
    <T t="telha" d="M-54 2 C-54 -42 54 -42 54 2 Z" />
    <T t="telha2" d="M8 -31 C36 -28 54 -16 54 2 H34 C34 -14 24 -26 8 -31 Z" />
  </g>,
  // dente de serra
  <g key="3">
    <T t="telha" d="M-54 2 V-28 L-18 -4 V-28 L18 -4 V-28 L54 2 Z" />
    <T t="telha2" d="M-54 -28 L-18 -4 V2 H-28 L-54 -16 Z M-18 -28 L18 -4 V2 H8 L-18 -16 Z" />
  </g>,
];

/** Vegetação, com a base em 0 0 e até 74 de altura. */
const PLANTS: readonly ReactNode[] = [
  // araucária
  <g key="0">
    <T t="terra2" d="M-4 0 L-3 -50 H3 L4 0 Z" />
    <T
      t="mata"
      d="M-34 -66 Q0 -46 34 -66 Q26 -40 0 -44 Q-26 -40 -34 -66 Z M-24 -44 Q0 -28 24 -44 Q18 -24 0 -27 Q-18 -24 -24 -44 Z"
    />
  </g>,
  // copa redonda
  <g key="1">
    <T t="terra2" d="M-4 0 V-26 H4 V0 Z" />
    <T
      t="mata"
      d="M0 -74 C18 -74 28 -60 24 -48 C32 -36 20 -20 6 -24 C-8 -16 -30 -22 -26 -40 C-32 -58 -18 -74 0 -74 Z"
    />
    <T t="mata2" d="M24 -48 C32 -36 20 -20 6 -24 C-8 -16 -24 -20 -26 -32 C-8 -28 16 -30 24 -48 Z" />
  </g>,
  // bananeira
  <g key="2">
    <T t="terra2" d="M-4 0 L-2 -34 H3 L5 0 Z" />
    <T
      t="mata"
      d="M0 -30 C-30 -38 -38 -22 -40 -8 C-28 -20 -16 -24 0 -30 Z M0 -30 C-20 -56 -34 -54 -42 -46 C-26 -46 -14 -40 0 -30 Z M0 -30 C28 -40 38 -24 40 -10 C28 -22 16 -24 0 -30 Z"
    />
    <T
      t="mata2"
      d="M0 -30 C2 -60 14 -72 26 -72 C20 -58 14 -44 0 -30 Z M0 -30 C20 -52 34 -50 42 -42 C28 -42 14 -36 0 -30 Z"
    />
  </g>,
  // cipreste
  <g key="3">
    <T t="mata" d="M0 -74 C12 -54 14 -22 8 0 H-8 C-14 -22 -12 -54 0 -74 Z" />
    <T t="mata2" d="M0 -74 C12 -54 14 -22 8 0 H2 C6 -24 5 -52 0 -74 Z" />
  </g>,
];

/**
 * Peças da linha na ordem da obra: encosta, trilho, estação de baixo, estação de cima, cabo, carro que
 * desce, carro que sobe e luzes. Com menos capítulos, peças vizinhas entram juntas; a linha pronta é a
 * mesma.
 */
const STEPS: Readonly<Record<number, readonly (readonly number[])[]>> = {
  1: [[0, 1, 2, 3, 4, 5, 6, 7]],
  2: [
    [0, 1, 2, 3, 4],
    [5, 6, 7],
  ],
  3: [
    [0, 1],
    [2, 3, 4],
    [5, 6, 7],
  ],
  4: [[0, 1], [2, 3], [4, 5, 6], [7]],
  5: [[0, 1], [2, 3], [4], [5, 6], [7]],
  6: [[0, 1], [2], [3], [4], [5, 6], [7]],
  7: [[0], [1], [2], [3], [4], [5, 6], [7]],
  8: [[0], [1], [2], [3], [4], [5], [6], [7]],
};

const [LOW, HIGH] = [104, 536];

/** Um trecho de ladeira que fica pronto para funcionar, uma peça por etapa. */
export const lessonArt: LessonDraw = (n, r) => {
  const rise = between(r, 176, 236);
  const roof = pick(r, ROOFS);
  const plant = pick(r, PLANTS);
  const base = 398;
  const top = base - rise;
  /** Altura do trilho em `t` (0 embaixo, 1 em cima). */
  const y = (t: number) => base - rise * t;
  const x = (t: number) => LOW + (HIGH - LOW) * t;
  /** Desvio do meio: o outro ramo sobe até `22` acima do principal. */
  const lift = (t: number) => {
    const s = Math.min(1, Math.max(0, (0.37 - Math.abs(t - 0.5)) / 0.12));
    return 26 * s * s * (3 - 2 * s);
  };
  const strip = (from: number, to: number, off: (t: number) => number, w: number) => {
    const ts = range(19).map((i) => from + ((to - from) * i) / 18);
    const go = ts.map((t) => `${round1(x(t))} ${round1(y(t) - off(t))}`);
    const back = ts.toReversed().map((t) => `${round1(x(t))} ${round1(y(t) - off(t) + w)}`);
    return `M${go.join(" L")} L${back.join(" L")} Z`;
  };
  const flat = () => 0;
  const ties = (count: number, from: number, to: number, off: (t: number) => number) =>
    range(count)
      .map((i) => {
        const t = from + ((to - from) * (i + 0.5)) / count;
        return rect(x(t) - 5, y(t) - off(t) + 3, 10, 9);
      })
      .join(" ");

  const hill = `M0 480 V${base + 14} H${LOW - 6} L${HIGH + 4} ${round1(top + 13)} H640 V480 Z`;
  const layer = (dy: number, h: number) =>
    `M0 ${base + dy} H${LOW + 8} L${HIGH + 14} ${round1(top + dy)} H640 V${round1(top + dy + h)} H${HIGH + 14} L${LOW + 8} ${base + dy + h} H0 Z`;

  /** Carro em degraus: dois compartimentos nivelados, cada um num calço que acompanha a ladeira. */
  const car = (t: number, off: number, sheet: ReactNode, tones: readonly [string, string]) => {
    const slope = rise / (HIGH - LOW);
    const [w, h] = [50, 56];
    return (
      <g transform={`translate(${round1(x(t))} ${round1(y(t) - off - 6)})`}>
        {[-1, 0].map((k) => {
          const left = k * w;
          const floor = -slope * (left + w) - 6;
          return (
            <g key={k}>
              <T
                t="ferro"
                d={`M${left} ${round1(floor - 1)} H${left + w} V${round1(floor + 4)} L${left} ${round1(-slope * left)} Z`}
              />
              <T t="ferro" d={disc(left + 12, -slope * (left + 12) - 1, 7)} />
              <g transform={`translate(${left} ${round1(floor)})`}>
                <T t={tones[0]} d={rect(0, -h, w, h)} />
                <T t={tones[1]} d={rect(0, -13, w, 13)} />
                <T t="vao" d={rect(7, -h + 8, w - 14, 29)} />
                <T t="claro" d={rect(k ? -5 : 0, -h - 4, w + 5, 7)} />
                {k ? <g transform="translate(25 0)">{sheet}</g> : null}
              </g>
            </g>
          );
        })}
      </g>
    );
  };

  const parts: ReactNode[] = [
    // encosta
    <g key="encosta">
      {[
        [0.16, 0.8],
        [0.44, 0.94],
        [0.84, 0.78],
      ].map(([t = 0, s = 1]) => (
        <g key={t} transform={`translate(${round1(x(t))} ${round1(y(t) + 6)}) scale(${s})`}>
          {plant}
        </g>
      ))}
      <T t="terra" d={hill} />
      <T t="grama" d={layer(13, 9)} />
      <T t="terra2" d={layer(58, 14)} />
      <T
        t="pedra"
        d={`M150 462 l14 -18 h28 l16 14 l-10 14 h-36 Z M330 438 l18 -20 h34 l12 20 l-16 16 h-36 Z M494 ${round1(top + 150)} l14 -16 h30 l14 16 l-12 15 h-34 Z M572 446 l10 -12 h22 l10 12 l-8 12 h-24 Z`}
      />
    </g>,
    // trilho
    <g key="trilho">
      <T t="dormente" d={ties(24, 0.02, 0.98, flat)} />
      <T t="dormente" d={ties(13, 0.21, 0.79, lift)} />
      <T t="trilho" d={strip(0.13, 0.87, lift, 4.4)} />
      <T t="trilho" d={strip(0, 1, flat, 4.4)} />
    </g>,
    // estação de baixo: a casa de máquinas, com as gavetas
    <g key="baixo" transform={`translate(58 ${base + 14})`}>
      <T t="parede" d={rect(-48, -88, 96, 88)} />
      <T t="parede2" d={rect(24, -88, 24, 88)} />
      <g transform="translate(0 -88)">{roof}</g>
      <T t="funda" d={rect(-38, -72, 52, 72)} />
      <T
        t="gaveta"
        d={range(3)
          .flatMap((i) => [rect(-34, -67 + i * 22, 21, 17), rect(-10, -67 + i * 22, 21, 17)])
          .join(" ")}
      />
      <T
        t="claro"
        d={range(3)
          .flatMap((i) => [disc(-23.5, -58.5 + i * 22, 2.6), disc(0.5, -58.5 + i * 22, 2.6)])
          .join(" ")}
      />
    </g>,
    // estação de cima: a varanda com a janela
    <g key="cima" transform={`translate(582 ${round1(top + 13)})`}>
      <T t="parede" d={rect(-48, -88, 96, 88)} />
      <T t="parede2" d={rect(24, -88, 24, 88)} />
      <g transform="translate(0 -88)">{roof}</g>
      <T t="funda" d={rect(-32, -72, 50, 44)} />
      <T
        t="claro"
        d={`${rect(-60, -24, 74, 5)} ${range(6)
          .map((i) => rect(-59 + i * 13.4, -20, 4, 20))
          .join(" ")}`}
      />
    </g>,
    // cabo, com as roldanas das duas pontas
    <g key="cabo">
      <T t="cabo" d={strip(0.02, 0.99, () => 11, 4)} />
      <T t="cabo" d={`${disc(x(0.02), y(0.02) - 11, 14)} ${disc(x(0.99), y(0.99) - 11, 14)}`} />
      <T t="claro" d={`${disc(x(0.02), y(0.02) - 11, 5)} ${disc(x(0.99), y(0.99) - 11, 5)}`} />
    </g>,
    // carro que desce, com a folha em branco
    <g key="desce">
      {car(0.71, 0, <T t="claro" d={rect(-11, -47, 22, 30)} />, ["carro", "carro2"])}
    </g>,
    // carro que sobe, com a folha carimbada
    <g key="sobe">
      {car(
        0.34,
        lift(0.34),
        <>
          <T t="claro" d={rect(-11, -47, 22, 30)} />
          <T t="carro2" d={disc(1, -29, 6.6)} />
        </>,
        ["verde", "verde2"],
      )}
    </g>,
    // luzes: postes, janelas e o facho dos carros
    <g key="luzes">
      {[0.12, 0.52, 0.9].map((t) => (
        <g key={t} transform={`translate(${round1(x(t))} ${round1(y(t) + 14)})`}>
          <T t="ferro" d="M-3 0 V-92 H3 V0 Z M-3 -92 H20 V-87 H-3 Z" />
          <T t="luz" d={disc(18, -78, 10)} />
          <T t="facho" d="M18 -84 L58 14 H-22 Z" />
        </g>
      ))}
      <T t="luz" d={`${rect(554, top - 55, 21, 36)} ${rect(579, top - 55, 17, 36)}`} />
      <T t="luz" d={rect(84, base - 52, 14, 20)} />
    </g>,
  ];

  // Aula com mais de oito etapas: as que sobram são casas acesas na encosta, embaixo da linha.
  const extra = Math.max(0, n - 8);
  const homes = range(extra).map((i) => {
    const cols = Math.max(2, Math.ceil(extra / 2));
    const k = Math.min(1, 3.4 / cols);
    const [col, line] = [i % cols, Math.floor(i / cols)];
    return [
      <g
        key={`casa-${i}`}
        transform={`translate(${round1(350 + col * 100 * k)} ${round1(466 - line * 66 * k)}) scale(${round1(k * 10) / 10})`}
      >
        <T t={i % 2 ? "parede" : "telha"} d={rect(-26, -38, 52, 38)} />
        <T t="telha2" d="M-32 -36 L0 -58 L32 -36 Z" />
        <T t="luz" d={`${rect(-17, -28, 13, 14)} ${rect(5, -28, 13, 14)}`} />
      </g>,
    ];
  });
  const steps: readonly ReactNode[][] = (STEPS[Math.min(n, 8)] ?? []).map((ids) =>
    ids.map((id) => parts[id]),
  );
  return {
    back: (
      <>
        <path
          className="ghost"
          d={`M0 ${base + 14} H${LOW - 6} L${HIGH + 4} ${round1(top + 13)} H640`}
        />
        <path className="ghost" d={`M${LOW} ${base} L${HIGH} ${round1(top)}`} />
      </>
    ),
    pieces: [...steps.slice(0, -1), ...homes, ...steps.slice(-1)],
  };
};
