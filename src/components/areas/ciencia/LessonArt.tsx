// Desenho de aula de IA e ciência de dados (quadro 640 × 480):
// Prancheta/caderno de efemérides aberto com astrolábio e retículo à esquerda,
// régua de cálculo estelar em latão abaixo, e gráfico de luz/dispersão com curva de ajuste à direita.
import type { ReactNode } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { between } from "@/components/lesson/seed";

const T = ({ t, d }: { t: string; d: string }) => <path data-tone={t} d={d} />;
const S = ({ s, d, w = 5, dash }: { s: string; d: string; w?: number; dash?: string }) => (
  <path
    data-stroke={s}
    d={d}
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeDasharray={dash}
  />
);

const rect = (x: number, y: number, w: number, h: number, r = 10) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

const disc = (x: number, y: number, r: number) =>
  `M${round1(x - r)} ${round1(y)} a${r} ${r} 0 1 0 ${round1(r * 2)} 0 a${r} ${r} 0 1 0 ${round1(-r * 2)} 0 Z`;

const star4 = (x: number, y: number, r: number) => {
  const ir = round1(r * 0.34);
  return `M${x} ${round1(y - r)} L${round1(x + ir)} ${round1(y - ir)} L${round1(x + r)} ${y} L${round1(x + ir)} ${round1(y + ir)} L${x} ${round1(y + r)} L${round1(x - ir)} ${round1(y + ir)} L${round1(x - r)} ${y} L${round1(x - ir)} ${round1(y - ir)} Z`;
};

export const lessonArt: LessonDraw = (n, r) => {
  const slope = round1(between(r, -28, -56));
  const dialAngle = round1(between(r, -35, 35));
  const pts = range(6).map((i) => ({
    x: round1(362 + i * 32),
    y: round1(250 + (i * slope) / 5 + between(r, -16, 16)),
  }));
  const bars = range(5).map((i) => ({
    x: 360 + i * 32,
    h: round1(between(r, 24, 58) + i * 4),
    tone: i === 2 ? "brass" : i % 2 === 0 ? "celeste" : "slate",
  }));

  /** 8 peças estruturais: caderno, grade, astrolábio, régua de cálculo, estrelas, curva, barras de luz e selo. */
  const parts: ReactNode[] = [
    // 1. Caderno de efemérides aberto com lombada de latão
    <g key="caderno">
      <T t="slate" d={rect(76, 68, 488, 304, 18)} />
      <T t="deep" d={rect(90, 82, 224, 276, 12)} />
      <T t="deep" d={rect(326, 82, 224, 276, 12)} />
      <T t="brassDark" d={rect(314, 76, 12, 288, 5)} />
    </g>,

    // 2. Grade de coordenadas celestes nas duas páginas
    <g key="grade">
      <S s="slate" w={2} dash="5 7" d="M114 220 H290 M202 124 V316" />
      <S s="slate" w={2} d="M350 278 H526 M350 116 V278" />
      <S s="slate" w={2} dash="4 8" d="M350 168 H526 M350 224 H526" />
    </g>,

    // 3. Astrolábio e retículo de mira na página esquerda
    <g key="astrolabio">
      <T t="glow" d={disc(202, 220, 72)} />
      <S s="brass" w={5} d={disc(202, 220, 62)} />
      <S s="celeste" w={3} dash="8 6" d={disc(202, 220, 42)} />
      <g transform={`rotate(${dialAngle} 202 220)`}>
        <S s="brass" w={4} d="M148 220 H256" />
        <T t="star" d={disc(202, 220, 7)} />
      </g>
    </g>,

    // 4. Régua de cálculo estelar em latão sob o caderno
    <g key="regua">
      <T t="brass" d={rect(92, 386, 456, 30, 8)} />
      <T t="night" d={rect(104, 394, 432, 14, 4)} />
      <S
        s="brass"
        w={2.5}
        d="M132 394 V408 M184 394 V408 M236 394 V408 M288 394 V408 M340 394 V408 M392 394 V408 M444 394 V408 M496 394 V408"
      />
    </g>,

    // 5. Pontos estelares observados na página direita
    <g key="pontos">
      {pts.map((pt, i) => (
        <T
          key={`pt-${pt.x}`}
          t={i % 2 === 0 ? "star" : "brass"}
          d={disc(pt.x, pt.y, i % 2 === 0 ? 6 : 5)}
        />
      ))}
    </g>,

    // 6. Curva de ajuste cruzando a dispersão estelar
    <g key="curva">
      <S
        s="celeste"
        w={5}
        d={`M354 ${round1(256)} Q438 ${round1(224 + slope * 0.45)} 522 ${round1(246 + slope)}`}
      />
      <T t="glow" d={disc(438, round1(224 + slope * 0.45), 26)} />
    </g>,

    // 7. Espectro / gráfico de luz na base da página direita
    <g key="luz">
      {bars.map((bar) => (
        <T
          key={bar.x}
          t={bar.tone}
          d={rect(bar.x, round1(342 - bar.h * 0.72), 20, round1(bar.h * 0.72), 4)}
        />
      ))}
    </g>,

    // 8. Selo de efeméride catalogada
    <g key="selo">
      <T t="glow" d={disc(510, 118, 28)} />
      <T t="brass" d={star4(510, 118, 17)} />
      <T t="star" d={disc(510, 118, 4)} />
    </g>,
  ];

  // Etapas extras (> 8): estrelas catalogadas ao longo da régua de cálculo
  const extra = Math.max(0, n - 8);
  const extras = range(extra).map((i) => {
    const cx = 148 + (i % 7) * 56;
    const cy = 401;
    return (
      <g key={`ext-${i}`}>
        <T t={i % 2 === 0 ? "celeste" : "brass"} d={disc(cx, cy, 5.5)} />
      </g>
    );
  });

  const count = Math.min(n, 8);
  const groups = range(count).map((i) => parts.filter((_, k) => Math.floor((k * count) / 8) === i));

  return {
    back: (
      <g className="dt-back">
        <T t="night" d={rect(42, 36, 556, 408, 28)} />
        <T t="indigo" d={rect(58, 52, 524, 376, 22)} />
      </g>
    ),
    pieces: [...groups.slice(0, -1), ...extras, ...groups.slice(-1)],
  };
};
