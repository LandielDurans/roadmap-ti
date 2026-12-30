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
    x: round1(356 + i * 38),
    y: round1(252 + (i * slope) / 5 + between(r, -16, 16)),
  }));
  const bars = range(5).map((i) => ({
    x: 356 + i * 38,
    h: round1(between(r, 28, 66) + i * 4),
    tone: i === 2 ? "brass" : i % 2 === 0 ? "celeste" : "slate",
  }));

  /** 8 peças estruturais: caderno, grade, astrolábio, régua de cálculo, estrelas, curva, barras de luz e selo. */
  const parts: ReactNode[] = [
    // 1. Caderno de efemérides aberto com bordas luminosas e lombada de latão
    <g key="caderno">
      <T t="slate" d={rect(42, 42, 556, 336, 18)} />
      <S s="celeste" w={2.5} d={rect(42, 42, 556, 336, 18)} />
      <T t="deep" d={rect(58, 58, 254, 304, 12)} />
      <T t="deep" d={rect(328, 58, 254, 304, 12)} />
      <S s="slate" w={1.8} d={rect(58, 58, 254, 304, 12)} />
      <S s="slate" w={1.8} d={rect(328, 58, 254, 304, 12)} />
      <T t="brass" d={rect(314, 50, 12, 320, 5)} />
    </g>,

    // 2. Grade de coordenadas celestes nas duas páginas
    <g key="grade">
      <S s="slate" w={2} dash="5 7" d="M84 210 H286 M185 102 V318" />
      <S s="celeste" w={2} d="M348 282 H562 M348 96 V282" />
      <S s="slate" w={2} dash="4 8" d="M348 154 H562 M348 218 H562" />
    </g>,

    // 3. Astrolábio e retículo de mira na página esquerda (ponteiro em destaque)
    <g key="astrolabio">
      <T t="glow" d={disc(185, 210, 82)} />
      <S s="brass" w={5.5} d={disc(185, 210, 70)} />
      <S s="celeste" w={3.2} dash="8 6" d={disc(185, 210, 48)} />
      <g className="dt-art-lit" transform={`rotate(${dialAngle} 185 210)`}>
        <S s="brass" w={5} d="M122 210 H248" />
        <T t="brass" d={disc(248, 210, 5.5)} />
        <T t="star" d={disc(185, 210, 8.5)} />
      </g>
    </g>,

    // 4. Régua de cálculo estelar em latão sob o caderno
    <g key="regua">
      <T t="brass" d={rect(62, 396, 516, 36, 9)} />
      <T t="night" d={rect(76, 405, 488, 18, 5)} />
      <S
        s="brass"
        w={2.8}
        d="M112 405 V423 M170 405 V423 M228 405 V423 M286 405 V423 M344 405 V423 M402 405 V423 M460 405 V423 M518 405 V423"
      />
    </g>,

    // 5. Pontos estelares observados na página direita
    <g key="pontos">
      {pts.map((pt, i) => (
        <T
          key={`pt-${pt.x}`}
          t={i % 2 === 0 ? "star" : "brass"}
          d={disc(pt.x, pt.y, i % 2 === 0 ? 6.5 : 5.5)}
        />
      ))}
    </g>,

    // 6. Curva de ajuste luminosa cruzando a dispersão estelar
    <g key="curva" className="dt-art-lit">
      <S
        s="celeste"
        w={6}
        d={`M352 ${round1(258)} Q452 ${round1(222 + slope * 0.45)} 556 ${round1(248 + slope)}`}
      />
      <T t="glow" d={disc(452, round1(222 + slope * 0.45), 30)} />
      <T t="star" d={disc(556, round1(248 + slope), 6)} />
    </g>,

    // 7. Espectro / gráfico de luz na base da página direita (barra dourada em destaque)
    <g key="luz">
      {bars.map((bar) => (
        <g key={bar.x} className={bar.tone === "brass" ? "dt-art-lit" : undefined}>
          <T
            t={bar.tone}
            d={rect(bar.x, round1(350 - bar.h * 0.78), 24, round1(bar.h * 0.78), 5)}
          />
        </g>
      ))}
    </g>,

    // 8. Selo de efeméride catalogada (estrela em destaque no canto superior direito)
    <g key="selo" className="dt-art-lit">
      <T t="glow" d={disc(544, 102, 34)} />
      <S s="celeste" w={2} d={disc(544, 102, 26)} />
      <T t="brass" d={star4(544, 102, 20)} />
      <T t="star" d={disc(544, 102, 5)} />
    </g>,
  ];

  // Etapas extras (> 8): estrelas catalogadas ao longo da régua de cálculo
  const extra = Math.max(0, n - 8);
  const extras = range(extra).map((i) => {
    const cx = 136 + (i % 7) * 60;
    const cy = 414;
    return (
      <g key={`ext-${i}`}>
        <T t={i % 2 === 0 ? "celeste" : "brass"} d={disc(cx, cy, 6)} />
      </g>
    );
  });

  const count = Math.min(n, 8);
  const groups = range(count).map((i) => parts.filter((_, k) => Math.floor((k * count) / 8) === i));

  return {
    back: (
      <g className="dt-back">
        <T t="night" d={rect(18, 18, 604, 444, 28)} />
        <T t="indigo" d={rect(30, 30, 580, 420, 22)} />
      </g>
    ),
    pieces: [...groups.slice(0, -1), ...extras, ...groups.slice(-1)],
  };
};
