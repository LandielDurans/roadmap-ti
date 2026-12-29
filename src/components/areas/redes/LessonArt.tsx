// Módulo individual da mesa de comutação para as aulas de Engenharia de redes (quadro 640 × 480).
// Os tons `[data-tone]` e `[data-stroke]` são resolvidos por `theme.css`.
import type { ReactNode } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { pick } from "@/components/lesson/seed";

const T = ({ t, d }: { t: string; d: string }) => <path data-tone={t} d={d} />;
const S = ({ s, d, w = 8, dash }: { s: string; d: string; w?: number; dash?: string }) => (
  <path
    data-stroke={s}
    d={d}
    strokeWidth={w}
    strokeLinecap="round"
    strokeLinejoin="round"
    strokeDasharray={dash}
  />
);

const disc = (x: number, y: number, r: number) =>
  `M${round1(x - r)} ${round1(y)} a${r} ${r} 0 1 0 ${round1(r * 2)} 0 a${r} ${r} 0 1 0 ${round1(-r * 2)} 0 Z`;

const rect = (x: number, y: number, w: number, h: number, r = 8) =>
  `M${x + r} ${y} H${x + w - r} Q${x + w} ${y} ${x + w} ${y + r} V${y + h - r} Q${x + w} ${y + h} ${x + w - r} ${y + h} H${x + r} Q${x} ${y + h} ${x} ${y + h - r} V${y + r} Q${x} ${y} ${x + r} ${y} Z`;

const CORD_PAIRS = [
  [
    [0, 3],
    [1, 5],
  ],
  [
    [0, 4],
    [2, 5],
  ],
  [
    [1, 4],
    [0, 3],
  ],
  [
    [2, 5],
    [1, 3],
  ],
] as const;

const NEEDLE_ANGLES = [-34, -14, 12, 32] as const;

export const lessonArt: LessonDraw = (n, r) => {
  const flip = r() > 0.5;
  const pairs = pick(r, CORD_PAIRS);
  const cordMain = pick(r, ["cord-a", "cord-b"] as const);
  const cordAlt = cordMain === "cord-a" ? "cord-b" : "cord-a";
  const angle = pick(r, NEEDLE_ANGLES);
  const rotary = r() > 0.5;

  // Posição horizontal espelhável para variar visualmente cada tópico
  const mx = (v: number) => (flip ? 640 - v : v);

  // Coordenadas dos 6 jaques principais (2 fileiras de 3)
  const jacks: [number, number][] = [
    [mx(174), 228],
    [mx(248), 228],
    [mx(322), 228],
    [mx(174), 296],
    [mx(248), 296],
    [mx(322), 296],
  ];

  const meterX = mx(452);
  const lampX = mx(184);
  const switchX = mx(452);

  const cordPath = (a: [number, number], b: [number, number], sag: number) => {
    const midX = round1((a[0] + b[0]) / 2);
    const lowY = round1(Math.max(a[1], b[1]) + sag);
    return `M${a[0]} ${a[1]} C${a[0]} ${lowY} ${midX} ${lowY + 18} ${b[0]} ${b[1]}`;
  };

  /** 8 etapas de montagem do módulo de comutação. */
  const parts: ReactNode[] = [
    // 1. Gabinete de madeira e chapa frontal aço-petróleo
    <g key="chapa">
      <T t="wood2" d={rect(74, 62, 492, 366, 20)} />
      <T t="wood" d={rect(84, 70, 472, 344, 16)} />
      <T t="steel" d={rect(104, 88, 432, 308, 12)} />
      <T t="steel2" d={rect(116, 100, 408, 12, 5)} />
    </g>,

    // 2. Travas, moldura interna e parafusos de latão
    <g key="travas">
      <S s="brass" w={3.5} d={rect(108, 92, 424, 300, 10)} />
      <S s="brass" w={2} d="M116 174 H524 M116 346 H524" />
      {(
        [
          [124, 108],
          [516, 108],
          [124, 376],
          [516, 376],
        ] as const
      ).map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <T t="brass" d={disc(cx, cy, 8)} />
          <T t="wood2" d={rect(cx - 5, cy - 1.4, 10, 2.8, 1)} />
        </g>
      ))}
    </g>,

    // 3. Fileira de jaques de latão
    <g key="jaques">
      <T t="steel2" d={rect(Math.min(mx(134), mx(362)), 192, 228, 140, 10)} />
      {jacks.map(([jx, jy]) => (
        <g key={`${jx}-${jy}`}>
          <T t="brass2" d={disc(jx, jy, 19)} />
          <T t="brass" d={disc(jx, jy, 15)} />
          <T t="hole" d={disc(jx, jy, 9)} />
        </g>
      ))}
    </g>,

    // 4. Etiqueta do circuito gravada na chapa
    <g key="etiqueta">
      <T t="brass2" d={rect(mx(280) - 66, 114, 132, 44, 6)} />
      <T t="cream" d={rect(mx(280) - 61, 119, 122, 34, 4)} />
      <T t="steel" d={rect(mx(280) - 46, 128, 92, 6, 3)} />
      <T t="steel2" d={rect(mx(280) - 34, 140, 68, 5, 2)} />
    </g>,

    // 5. Galvanômetro analógico
    <g key="galvanometro">
      <T t="brass2" d={rect(meterX - 58, 114, 116, 104, 12)} />
      <T t="hole" d={rect(meterX - 50, 122, 100, 88, 8)} />
      <T t="cream" d={`M${meterX - 38} 194 A40 40 0 0 1 ${meterX + 38} 194 Z`} />
      <S s="brass" w={3.5} d={`M${meterX - 30} 174 A34 34 0 0 1 ${meterX + 30} 174`} />
      <g transform={`rotate(${angle} ${meterX} 192)`}>
        <T t="coral" d={rect(meterX - 2.2, 144, 4.4, 48, 2)} />
      </g>
      <T t="brass" d={disc(meterX, 192, 7.5)} />
    </g>,

    // 6. Cordões trançados ligando os pares de jaques
    <g key="cordoes">
      {pairs.map(([ia, ib], idx) => {
        const a = jacks[ia] as [number, number];
        const b = jacks[ib] as [number, number];
        const d = cordPath(a, b, idx === 0 ? 74 : 102);
        return (
          <g key={`${ia}-${ib}`}>
            <S s={idx === 0 ? cordMain : cordAlt} w={10} d={d} />
            <S s="cream" w={2.6} d={d} dash="8 10" />
            <T t="teal2" d={disc(a[0], a[1], 11)} />
            <T t="brass" d={disc(a[0], a[1], 5)} />
            <T t="teal2" d={disc(b[0], b[1], 11)} />
            <T t="brass" d={disc(b[0], b[1], 5)} />
          </g>
        );
      })}
    </g>,

    // 7. Chave geral de comutação
    <g key="chave">
      <T t="steel2" d={rect(switchX - 46, 242, 92, 86, 12)} />
      {rotary ? (
        <g>
          <T t="brass2" d={disc(switchX, 285, 28)} />
          <T t="brass" d={disc(switchX, 285, 22)} />
          <T t="coral" d={rect(switchX - 5, 256, 10, 32, 4)} />
        </g>
      ) : (
        <g>
          <T t="hole" d={rect(switchX - 16, 254, 32, 62, 10)} />
          <T t="brass" d={rect(switchX - 7, 260, 14, 28, 6)} />
          <T t="coral" d={disc(switchX, 266, 11)} />
        </g>
      )}
    </g>,

    // 8. Lâmpada piloto acesa coroando o módulo
    <g key="lampada">
      <T t="glow" d={disc(lampX, 136, 48)} />
      <T t="brass2" d={disc(lampX, 136, 24)} />
      <T t="brass" d={disc(lampX, 136, 18)} />
      <T t="cream" d={disc(lampX - 5, 131, 6)} />
      <T t="teal" d={rect(164, 360, 312, 14, 7)} />
    </g>,
  ];

  // Mais de 8 etapas: indicadores auxiliares na barra inferior
  const extra = Math.max(0, n - 8);
  const extras = range(extra).map((i) => {
    const cx = 196 + (i % 6) * 48;
    const cy = 367 - Math.floor(i / 6) * 16;
    return (
      <g key={`ind-${i}`}>
        <T t="brass2" d={disc(cx, cy, 8)} />
        <T t={i % 2 === 0 ? "teal" : "coral"} d={disc(cx, cy, 5)} />
      </g>
    );
  });

  // Menos de 8 etapas: agrupa peças vizinhas de forma uniforme
  const count = Math.min(n, 8);
  const groups = range(count).map((i) => parts.filter((_, k) => Math.floor((k * count) / 8) === i));

  return {
    back: (
      <g className="rd-back">
        <T t="wood2" d={rect(42, 34, 556, 412, 26)} />
        <T t="steel" d={rect(58, 50, 524, 380, 18)} />
      </g>
    ),
    pieces: [...groups.slice(0, -1), ...extras, ...groups.slice(-1)],
  };
};
