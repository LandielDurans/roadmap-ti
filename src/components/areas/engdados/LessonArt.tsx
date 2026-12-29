// Desenho de aula de Engenharia de dados (quadro 640 × 480):
// Folha recortada na entrada passando por um filtro central até três blocos geométricos alinhados
// (entrada, regra, saída conferida). Os tons `[data-tone]` e `[data-stroke]` vêm de `theme.css`.
import type { ReactNode } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { between } from "@/components/lesson/seed";

const T = ({ t, d }: { t: string; d: string }) => <path data-tone={t} d={d} />;
const S = ({ s, d, w = 6, dash }: { s: string; d: string; w?: number; dash?: string }) => (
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

export const lessonArt: LessonDraw = (n, r) => {
  const leafTilt = round1(between(r, -10, 10));
  const notch = round1(between(r, 12, 22));
  const flipY = r() > 0.5;
  const wy = (y: number) => (flipY ? 480 - y : y);

  /** 8 etapas estruturais: moldura, duto, folha, filtro, três blocos alinhados e selo final. */
  const parts: ReactNode[] = [
    // 1. Escoramento interno da câmara
    <g key="escora">
      <T t="clay" d={rect(78, 72, 484, 336, 22)} />
      <T t="soil2" d={rect(94, 88, 452, 304, 16)} />
      <S s="clay" w={3} d="M112 132 H528 M112 348 H528" />
    </g>,

    // 2. Duto de captação e guias horizontais
    <g key="duto">
      <S s="emerald" w={5} d="M126 240 H514" />
      <S s="clay" w={3} dash="8 8" d={`M156 ${wy(184)} L286 240 L156 ${wy(296)}`} />
    </g>,

    // 3. Folha geométrica recortada na entrada
    <g key="folha" transform={`rotate(${leafTilt} 172 240)`}>
      <T t="glow" d={disc(172, 240, 62)} />
      <T
        t="emerald"
        d={`M122 240 L154 186 L216 ${198 + notch * 0.4} L224 240 L204 288 L146 282 Z`}
      />
      <T t="mint" d={`M154 186 L186 226 L216 ${198 + notch * 0.4} Z`} />
      <S s="clay" w={3} d="M132 240 H214" />
    </g>,

    // 4. Filtro central de seleção (duas lâminas e grade)
    <g key="filtro">
      <T t="timber" d={rect(268, 134, 48, 212, 12)} />
      <T t="deep" d={rect(278, 146, 28, 188, 8)} />
      <S s="amber" w={4} d="M292 158 V322" />
      <T t="mint" d={disc(292, 194, 7)} />
      <T t="mint" d={disc(292, 240, 7)} />
      <T t="amber" d={disc(292, 286, 7)} />
    </g>,

    // 5. Bloco 1: entrada normalizada
    <g key="bloco-1">
      <T t="deep" d={rect(344, 152, 166, 48, 10)} />
      <T t="emerald" d={rect(352, 160, 44, 32, 6)} />
      <T t="mint" d={rect(406, 168, 88, 6, 3)} />
      <T t="clay" d={rect(406, 180, 62, 5, 2)} />
    </g>,

    // 6. Bloco 2: regra aplicada
    <g key="bloco-2">
      <T t="deep" d={rect(344, 216, 166, 48, 10)} />
      <T t="mint" d={rect(352, 224, 44, 32, 6)} />
      <T t="emerald" d={rect(406, 232, 92, 6, 3)} />
      <T t="amber" d={rect(406, 244, 54, 5, 2)} />
    </g>,

    // 7. Bloco 3: saída conferida
    <g key="bloco-3">
      <T t="deep" d={rect(344, 280, 166, 48, 10)} />
      <T t="amber" d={rect(352, 288, 44, 32, 6)} />
      <T t="mint" d={rect(406, 296, 84, 6, 3)} />
      <T t="emerald" d={rect(406, 308, 70, 5, 2)} />
    </g>,

    // 8. Selo esmeralda de saída validada
    <g key="selo">
      <T t="glow" d={disc(486, 120, 32)} />
      <T t="emerald" d={disc(486, 120, 18)} />
      <S s="mint" w={4} d="M478 120 L484 126 L496 114" />
      <T t="amber" d={rect(144, 360, 352, 10, 5)} />
    </g>,
  ];

  // Mais de 8 etapas: marcadores de conferência na barra inferior
  const extra = Math.max(0, n - 8);
  const extras = range(extra).map((i) => {
    const cx = 176 + (i % 6) * 56;
    const cy = 365 - Math.floor(i / 6) * 16;
    return (
      <g key={`chk-${i}`}>
        <T t="soil2" d={disc(cx, cy, 8)} />
        <T t={i % 2 === 0 ? "mint" : "amber"} d={disc(cx, cy, 5)} />
      </g>
    );
  });

  const count = Math.min(n, 8);
  const groups = range(count).map((i) => parts.filter((_, k) => Math.floor((k * count) / 8) === i));

  return {
    back: (
      <g className="ed-back">
        <T t="soil2" d={rect(44, 38, 552, 404, 28)} />
        <T t="soil" d={rect(60, 54, 520, 372, 22)} />
      </g>
    ),
    pieces: [...groups.slice(0, -1), ...extras, ...groups.slice(-1)],
  };
};
