// Engenharia de dados: A Colônia das Saúvas — corte geológico completo.
// Superfície crepuscular com morrinho de entrada, capim e folhas recortadas descendo ao nó 0;
// 4 estratos reais de solo (terra vegetal, argila terracota, cascalho e ardósia escura),
// elementos passivos no subsolo (raízes, seixos, duto de ventilação e mini câmaras) e
// 13 cavidades escavadas com estados imediatos (selo de terra, escoras ativas e câmara revestida).
import type { ReactNode } from "react";
import { noise, type Pt, toD } from "@/components/map/geometry";
import { curveLink } from "@/components/map/routes";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";

const EMERALD = "#35b37e";
const MINT = "#66dfa9";
const AMBER = "#e7b963";
const TIMBER = "#b8834a";
const TIMBER_DARK = "#7d552c";
const DEEP = "#153d2d";
const DARK = "#14100c";

/** Silhueta orgânica de cavidade subterrânea abobadada (teto em arco, piso firme). */
const CAVERN_OUTER =
  "M-44 9 C-46 -21 -29 -44 0 -45 C29 -44 46 -21 44 9 C42 32 25 43 0 43 C-25 43 -42 32 -44 9 Z";
const CAVERN_INNER =
  "M-36 7 C-38 -16 -24 -36 0 -37 C24 -36 38 -16 36 7 C34 26 20 35 0 35 C-20 35 -34 26 -36 7 Z";

/** 13 desenhos originais, um por galeria (ed-fase-0 a ed-fase-12), centralizados em (0, 0). */
const CHAMBERS: readonly ReactNode[] = [
  // 0: Primeiros passos — duto de entrada com folha recortada e relógio UTC
  <g key="ed-0">
    <path d="M-20 -18 L-6 -26 L12 -18 L4 -4 L-16 -6 Z" fill={EMERALD} />
    <path d="M-15 -15 H6" stroke={DEEP} strokeWidth="2.4" strokeLinecap="round" />
    <circle cx="12" cy="10" r="13" fill={DARK} stroke={AMBER} strokeWidth="3" />
    <path
      d="M12 3 V10 L17 13"
      fill="none"
      stroke={MINT}
      strokeWidth="2.6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>,

  // 1: Python e SQL — peneira de fluxo com saída válida e calha de quarentena
  <g key="ed-1">
    <path d="M-24 -22 H24 L10 -2 V18 L-10 12 V-2 Z" fill={TIMBER} />
    <path d="M-16 -16 H16 L8 -4 H-8 Z" fill={EMERALD} />
    <rect x="-8" y="14" width="16" height="8" rx="2" fill={MINT} />
    <circle cx="20" cy="10" r="6" fill={AMBER} />
  </g>,

  // 2: Formatos colunares e storage — três colunas Parquet compactadas
  <g key="ed-2">
    <rect x="-24" y="-22" width="13" height="44" rx="3" fill={EMERALD} />
    <rect x="-6.5" y="-22" width="13" height="44" rx="3" fill={MINT} />
    <rect x="11" y="-22" width="13" height="44" rx="3" fill={AMBER} />
    <path d="M-24 -8 H24 M-24 8 H24" stroke={DARK} strokeWidth="2.4" />
  </g>,

  // 3: Ingestão e CDC — comporta dupla com registro contínuo de mudanças
  <g key="ed-3">
    <rect x="-24" y="-20" width="18" height="40" rx="4" fill={TIMBER} />
    <rect x="6" y="-20" width="18" height="40" rx="4" fill={EMERALD} />
    <path d="M-6 -10 H6 M-6 0 H6 M-6 10 H6" stroke={MINT} strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="15" cy="-10" r="3" fill={DARK} />
    <circle cx="15" cy="0" r="3" fill={AMBER} />
    <circle cx="15" cy="10" r="3" fill={DARK} />
  </g>,

  // 4: Modelagem dimensional — esquema estrela facetado (fato central + 4 dimensões)
  <g key="ed-4">
    <path d="M0 -24 V24 M-24 0 H24" stroke={TIMBER} strokeWidth="3.2" strokeLinecap="round" />
    <circle cx="0" cy="-22" r="6" fill={AMBER} />
    <circle cx="0" cy="22" r="6" fill={AMBER} />
    <circle cx="-22" cy="0" r="6" fill={AMBER} />
    <circle cx="22" cy="0" r="6" fill={AMBER} />
    <rect
      x="-11"
      y="-11"
      width="22"
      height="22"
      rx="4"
      fill={EMERALD}
      stroke={MINT}
      strokeWidth="2.4"
    />
  </g>,

  // 5: Transformação (dbt) — três degraus polidos (staging, intermediate, marts)
  <g key="ed-5">
    <rect x="-25" y="8" width="16" height="14" rx="3" fill={TIMBER} />
    <rect x="-8" y="-5" width="16" height="27" rx="3" fill={EMERALD} />
    <rect x="9" y="-20" width="16" height="42" rx="3" fill={MINT} />
    <circle cx="17" cy="-12" r="3.2" fill={DARK} />
  </g>,

  // 6: Orquestração — roda de turnos sincronizando três galerias
  <g key="ed-6">
    <circle cx="0" cy="0" r="21" fill="none" stroke={TIMBER} strokeWidth="5" />
    <circle cx="0" cy="0" r="9" fill={EMERALD} />
    <circle cx="0" cy="-21" r="5" fill={MINT} />
    <circle cx="18" cy="11" r="5" fill={AMBER} />
    <circle cx="-18" cy="11" r="5" fill={MINT} />
  </g>,

  // 7: Lakehouse e DW — câmara-cofre em camadas ACID com prisma
  <g key="ed-7">
    <path d="M-24 18 L-24 -6 L0 -22 L24 -6 L24 18 Z" fill={DEEP} stroke={EMERALD} strokeWidth="3" />
    <rect x="-15" y="-2" width="30" height="6" rx="2" fill={MINT} />
    <rect x="-15" y="8" width="30" height="6" rx="2" fill={AMBER} />
    <circle cx="0" cy="-11" r="4" fill={AMBER} />
  </g>,

  // 8: Apache Spark distribuído — quatro raios paralelos em câmara de fusão
  <g key="ed-8">
    <path
      d="M-22 -16 L0 0 L22 -16 M-22 16 L0 0 L22 16"
      fill="none"
      stroke={EMERALD}
      strokeWidth="4"
      strokeLinecap="round"
    />
    <circle cx="-21" cy="-16" r="5" fill={MINT} />
    <circle cx="21" cy="-16" r="5" fill={MINT} />
    <circle cx="-21" cy="16" r="5" fill={AMBER} />
    <circle cx="21" cy="16" r="5" fill={AMBER} />
    <path d="M0 -11 L10 0 L0 11 L-10 0 Z" fill={AMBER} />
  </g>,

  // 9: Streaming — ondas contínuas de eventos com marca d'água
  <g key="ed-9">
    <path
      d="M-24 -10 Q-12 -20 0 -10 T24 -10"
      fill="none"
      stroke={MINT}
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M-24 4 Q-12 -6 0 4 T24 4"
      fill="none"
      stroke={EMERALD}
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M-24 18 Q-12 8 0 18 T24 18"
      fill="none"
      stroke={TIMBER}
      strokeWidth="3.5"
      strokeLinecap="round"
    />
    <path d="M6 -20 V22" stroke={AMBER} strokeWidth="2.6" strokeDasharray="4 3" />
  </g>,

  // 10: Qualidade e linhagem — selo de contrato conferido sob lente
  <g key="ed-10">
    <circle cx="-4" cy="-4" r="16" fill={DEEP} stroke={MINT} strokeWidth="3.5" />
    <path d="M8 8 L22 22" stroke={TIMBER} strokeWidth="6" strokeLinecap="round" />
    <path
      d="M-11 -4 L-6 2 L5 -10"
      fill="none"
      stroke={AMBER}
      strokeWidth="4"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>,

  // 11: Segurança e FinOps — escudo de governança com trava âmbar
  <g key="ed-11">
    <path
      d="M0 -24 L21 -15 V2 Q21 16 0 24 Q-21 16 -21 2 V-15 Z"
      fill={EMERALD}
      stroke={MINT}
      strokeWidth="2.2"
    />
    <rect x="-8" y="-3" width="16" height="13" rx="3" fill={DARK} />
    <path d="M-5 -3 V-8 A5 5 0 0 1 5 -8 V-3" fill="none" stroke={AMBER} strokeWidth="3" />
    <circle cx="0" cy="3.5" r="2.6" fill={AMBER} />
  </g>,

  // 12: IA, desenho e carreira — prisma cristalino de features no salão-mestre
  <g key="ed-12">
    <path d="M0 -26 L22 -6 L14 22 H-14 L-22 -6 Z" fill={EMERALD} />
    <path d="M0 -26 L22 -6 L0 4 Z" fill={MINT} />
    <path d="M0 -26 L-22 -6 L0 4 Z" fill={DEEP} opacity="0.65" />
    <circle cx="0" cy="-2" r="5" fill={AMBER} />
  </g>,
];

function Station({ index, state, here }: StationProps) {
  const done = state === "done";
  const digging = !done && (state === "doing" || here);
  const emblem = CHAMBERS[index % CHAMBERS.length];

  return (
    <g>
      {/* Sombra da cavidade na terra */}
      <path d={CAVERN_OUTER} transform="translate(0 5) scale(1.04)" fill="#070504" opacity="0.58" />

      {done ? (
        <>
          {/* Câmara escorada: revestida de madeira, arco interno aceso em verde-esmeralda */}
          <circle r="54" fill="url(#ed-station-glow)" className="ed-glow-pulse" />
          <path d={CAVERN_OUTER} fill="#1f1711" stroke={TIMBER} strokeWidth="4.6" />
          <path d={CAVERN_INNER} fill="#102a1f" stroke={EMERALD} strokeWidth="2.8" />
          {/* Escoras verticais de madeira nas laterais + viga de topo com cravos âmbar */}
          <rect
            x="-39"
            y="-12"
            width="6.5"
            height="34"
            rx="2"
            fill={TIMBER}
            stroke={TIMBER_DARK}
            strokeWidth="1"
          />
          <rect
            x="32.5"
            y="-12"
            width="6.5"
            height="34"
            rx="2"
            fill={TIMBER}
            stroke={TIMBER_DARK}
            strokeWidth="1"
          />
          <rect x="-26" y="-42" width="52" height="5.5" rx="2.5" fill={TIMBER} />
          <circle cx="-35.8" cy="-7" r="1.8" fill={AMBER} />
          <circle cx="35.8" cy="-7" r="1.8" fill={AMBER} />
          <circle cx="-35.8" cy="17" r="1.8" fill={AMBER} />
          <circle cx="35.8" cy="17" r="1.8" fill={AMBER} />
          {emblem}
        </>
      ) : digging ? (
        <>
          {/* Câmara em escavação: cavidade aberta, escoras laterais e brilho ativo */}
          <path
            d={CAVERN_OUTER}
            transform="scale(1.08)"
            className="ed-dig-ring"
            fill="none"
            stroke={MINT}
            strokeOpacity="0.55"
            strokeWidth="2.4"
          />
          <path d={CAVERN_OUTER} fill="#1a130e" stroke={EMERALD} strokeWidth="3.2" />
          <path
            d={CAVERN_INNER}
            fill="#120e0b"
            stroke={TIMBER}
            strokeWidth="1.8"
            strokeOpacity="0.85"
          />
          {/* Escoras sendo montadas nas laterais + terra solta no piso */}
          <rect x="-38" y="-8" width="5.5" height="28" rx="1.8" fill={TIMBER} />
          <rect x="32.5" y="-8" width="5.5" height="28" rx="1.8" fill={TIMBER} />
          <path d="M-26 35 Q-10 27 4 33 Q16 28 28 35 Z" fill="#4d3827" opacity="0.72" />
          <g className="ed-unopened" data-digging="">
            {emblem}
          </g>
        </>
      ) : (
        <>
          {/* Câmara por abrir: cavidade selada por tampão de terra compactada (sem tracejado) */}
          <path d={CAVERN_OUTER} fill="#211812" stroke="#5b4838" strokeWidth="3" />
          <path d={CAVERN_INNER} fill="#19120d" stroke="#3e3025" strokeWidth="1.5" />
          {/* Linhas sutis de terra compactada no selo */}
          <path
            d="M-28 -18 Q-8 -22 12 -17 M-30 16 Q0 22 26 15 M-20 29 Q2 32 22 27"
            fill="none"
            stroke="#5a4737"
            strokeWidth="1.6"
            strokeLinecap="round"
            opacity="0.55"
          />
          <g className="ed-unopened" opacity="0.74">
            {emblem}
          </g>
        </>
      )}
    </g>
  );
}

const SURFACE = { largo: 158, coluna: 118, compacto: 68 } as const;

/** Gera onda orgânica de x=0 até x=w em torno de y. */
function wavePoints(y: number, w: number, seed: number, amp: number, steps = 6): string {
  const seg = w / steps;
  let d = `M0 ${y.toFixed(1)}`;
  for (let i = 0; i < steps; i++) {
    const x1 = seg * (i + 0.5);
    const x2 = seg * (i + 1);
    const cy = y + (noise(seed + i * 2.3) - 0.5) * 2 * amp;
    const ey = i === steps - 1 ? y : y + (noise(seed + i * 2.3 + 1.1) - 0.5) * amp;
    d += ` Q${x1.toFixed(1)} ${cy.toFixed(1)} ${x2.toFixed(1)} ${ey.toFixed(1)}`;
  }
  return d;
}

/** Polígono fechado de um estrato entre yTop (ondulado) e yBot (reto, coberto pelo próximo). */
function stratumFill(yTop: number, yBot: number, w: number, seed: number, amp: number): string {
  return `${wavePoints(yTop, w, seed, amp)} L${w} ${yBot.toFixed(1)} L0 ${yBot.toFixed(1)} Z`;
}

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h } = geo;
  const topY = SURFACE[geo.mode];
  const compact = geo.mode === "compacto";
  const wide = geo.mode === "largo";
  const spot = p.finished ? undefined : geo.points[p.current];

  // Fronteiras reais dos 4 estratos calculadas a partir dos grupos das linhas do mapa.
  const firstRowY = (g: number): number | null => {
    const r = geo.rows.find((row) => row.group === g);
    return r ? r.top : null;
  };
  const lastRowBot = (g: number): number | null => {
    let bot: number | null = null;
    for (const r of geo.rows) if (r.group === g) bot = r.bottom;
    return bot;
  };
  const fallbackSpan = (h - topY) / 4;
  const cut = (g: number): number => {
    const prev = lastRowBot(g - 1);
    const curr = firstRowY(g);
    if (prev !== null && curr !== null) return (prev + curr) / 2 - (wide ? 12 : 6);
    return topY + fallbackSpan * g;
  };
  const y1 = topY;
  const y2 = cut(1);
  const y3 = cut(2);
  const y4 = cut(3);

  // Posição da boca do formigueiro sobre a superfície, alinhada ao nó 0.
  const p0 = geo.points[0] ?? { x: w * 0.28, y: topY + 70 };
  const moundX = Math.max(70, Math.min(w - 70, p0.x));
  const moundH = compact ? 14 : wide ? 26 : 20;
  const moundW = compact ? 38 : wide ? 68 : 50;

  // Duto de ventilação passivo no lado oposto ao nó 0.
  const ventX = moundX < w * 0.5 ? w - (wide ? 42 : 20) : wide ? 42 : 20;

  // Contagens determinísticas de grãos e seixos por estrato.
  const starCount = compact ? 8 : 18;
  const gravelCount = Math.max(18, Math.round((w * Math.max(80, y4 - y3)) / 10000));
  const topsoilCount = Math.max(14, Math.round((w * Math.max(80, y2 - y1)) / 14000));

  // Tufos de capim e folhas recortadas na superfície (evitando o centro do morrinho).
  const grassXs = compact
    ? [w * 0.14, w * 0.84]
    : [w * 0.08, w * 0.22, w * 0.42, w * 0.62, w * 0.78, w * 0.91].filter(
        (gx) => Math.abs(gx - moundX) > moundW * 0.75,
      );

  // Raízes descendo da superfície pelos estratos 1 e 2.
  const rootXs = compact
    ? [w * 0.15, w * 0.85]
    : [w * 0.1, w * 0.36, w * 0.67, w * 0.88].filter((rx) => Math.abs(rx - moundX) > 48);

  return (
    <>
      <defs>
        {/* Céu noturno/crepuscular sutil no topo */}
        <linearGradient id="ed-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0b1520" />
          <stop offset="0.58" stopColor="#142530" />
          <stop offset="1" stopColor="#21312c" />
        </linearGradient>
        <radialGradient id="ed-moon-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#a7f0cf" stopOpacity="0.24" />
          <stop offset="1" stopColor="#35b37e" stopOpacity="0" />
        </radialGradient>

        {/* 4 estratos geológicos com degrau real de cor */}
        <linearGradient id="ed-stratum-1" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3c281c" />
          <stop offset="1" stopColor="#2f1f16" />
        </linearGradient>
        <linearGradient id="ed-stratum-2" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#492e1d" />
          <stop offset="1" stopColor="#382215" />
        </linearGradient>
        <linearGradient id="ed-stratum-3" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2d2724" />
          <stop offset="1" stopColor="#221d1b" />
        </linearGradient>
        <linearGradient id="ed-stratum-4" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a1c22" />
          <stop offset="1" stopColor="#101217" />
        </linearGradient>

        <radialGradient id="ed-station-glow">
          <stop offset="0" stopColor="#66dfa9" stopOpacity="0.54" />
          <stop offset="1" stopColor="#35b37e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ed-spot">
          <stop offset="0" stopColor="#35b37e" stopOpacity="0.28" />
          <stop offset="1" stopColor="#35b37e" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* === SUPERFÍCIE CREPUSCULAR === */}
      <rect width={w} height={topY + 18} fill="url(#ed-sky)" />

      {/* Estrelas miúdas e lua crepuscular discreta */}
      <g fill="#d8f3e5">
        {Array.from({ length: starCount }, (_, i) => i).map((i) => (
          <circle
            key={`st-${i}`}
            cx={noise(i * 5.1 + 2) * w}
            cy={10 + noise(i * 3.7 + 1) * Math.max(18, topY - 42)}
            r={0.7 + noise(i * 2.9) * 1.1}
            opacity={0.22 + noise(i * 6.3) * 0.42}
          />
        ))}
      </g>
      {!compact ? (
        <g transform={`translate(${(w * 0.86).toFixed(1)} ${(topY * 0.34).toFixed(1)})`}>
          <circle r="34" fill="url(#ed-moon-glow)" />
          <path d="M-4 -12 A13 13 0 1 0 11 8 A10 10 0 1 1 -4 -12 Z" fill="#d9f2e4" opacity="0.65" />
        </g>
      ) : null}

      {/* === OS 4 ESTRATOS GEOLÓGICOS === */}
      {/* Nível 1: Terra vegetal marrom quente */}
      <path d={stratumFill(y1, h, w, 1.3, compact ? 4 : 9)} fill="url(#ed-stratum-1)" />
      {/* Nível 2: Argila ocre/terracota */}
      <path d={stratumFill(y2, h, w, 4.7, compact ? 6 : 14)} fill="url(#ed-stratum-2)" />
      {/* Nível 3: Camada com cascalho */}
      <path d={stratumFill(y3, h, w, 8.9, compact ? 6 : 15)} fill="url(#ed-stratum-3)" />
      {/* Nível 4: Rocha e ardósia escura */}
      <path d={stratumFill(y4, h, w, 13.1, compact ? 6 : 14)} fill="url(#ed-stratum-4)" />

      {/* Linhas orgânicas de transição entre os estratos */}
      <path
        d={wavePoints(y2, w, 4.7, compact ? 6 : 14)}
        fill="none"
        stroke="#c88a55"
        strokeOpacity="0.28"
        strokeWidth="2.2"
      />
      <path
        d={wavePoints(y3, w, 8.9, compact ? 6 : 15)}
        fill="none"
        stroke="#9e8f82"
        strokeOpacity="0.26"
        strokeWidth="2.2"
      />
      <path
        d={wavePoints(y4, w, 13.1, compact ? 6 : 14)}
        fill="none"
        stroke="#6d788c"
        strokeOpacity="0.28"
        strokeWidth="2.2"
      />

      {/* === DETALHES DA SUPERFÍCIE: RELVA, MORRINHO, CAPIM E FOLHAS === */}
      {/* Faixa de grama/humus na borda superior da terra */}
      <path
        d={wavePoints(y1, w, 1.3, compact ? 4 : 9)}
        fill="none"
        stroke="#245d44"
        strokeWidth={compact ? 4 : 6}
        strokeOpacity="0.85"
      />
      <path
        d={wavePoints(y1 - 1, w, 1.3, compact ? 4 : 9)}
        fill="none"
        stroke="#e7b963"
        strokeWidth="1.4"
        strokeOpacity="0.45"
      />

      {/* Tufos de capim e folhas recortadas em #35b37e */}
      {grassXs.map((gx, i) => {
        const gy = y1 + 1;
        return (
          <g key={`gr-${gx.toFixed(1)}`} transform={`translate(${gx.toFixed(1)} ${gy.toFixed(1)})`}>
            <path
              d="M-7 0 Q-9 -12 -14 -16 M-2 0 Q-2 -15 2 -20 M4 0 Q8 -11 13 -14"
              fill="none"
              stroke={i % 2 === 0 ? EMERALD : "#28845c"}
              strokeWidth={compact ? 1.8 : 2.4}
              strokeLinecap="round"
            />
            {!compact ? (
              <path
                d={
                  i % 2 === 0 ? "M12 -4 L21 -10 L26 -3 L16 0 Z" : "M-22 -3 L-13 -9 L-10 -2 L-19 0 Z"
                }
                fill={i % 2 === 0 ? EMERALD : MINT}
                opacity="0.88"
              />
            ) : null}
          </g>
        );
      })}

      {/* Morrinho de entrada da colônia + boca do túnel sobre o nó 0 */}
      <g transform={`translate(${moundX.toFixed(1)} ${y1.toFixed(1)})`}>
        <path
          d={`M${-moundW} 4 Q${(-moundW * 0.48).toFixed(1)} ${(-moundH * 1.15).toFixed(1)} 0 ${(-moundH).toFixed(1)} Q${(moundW * 0.48).toFixed(1)} ${(-moundH * 1.15).toFixed(1)} ${moundW} 4 Z`}
          fill="#543825"
          stroke="#7c563a"
          strokeWidth="1.6"
        />
        {/* Boca escura da toca */}
        <ellipse
          cx="0"
          cy={(-moundH * 0.32).toFixed(1)}
          rx={compact ? 7 : 12}
          ry={compact ? 3.5 : 5.5}
          fill="#0c0907"
          stroke="#2c1d13"
          strokeWidth="1.4"
        />
        {/* Duas folhas recortadas levadas para dentro da entrada */}
        <path
          d={`M${(-moundW * 0.55).toFixed(1)} -2 L${(-moundW * 0.32).toFixed(1)} -9 L${(-moundW * 0.22).toFixed(1)} -1 Z`}
          fill={EMERALD}
        />
        <path
          d={`M${(moundW * 0.28).toFixed(1)} -2 L${(moundW * 0.48).toFixed(1)} -8 L${(moundW * 0.58).toFixed(1)} -1 Z`}
          fill={MINT}
          opacity="0.9"
        />
      </g>

      {/* === ELEMENTOS PASSIVOS NO SUBSOLO (BAIXO BRILHO, SEM ROUBAR FOCO) === */}
      {/* Raízes descendo da superfície pelos estratos 1 e 2 */}
      <g fill="none" stroke="#6c4e37" strokeOpacity="0.42" strokeLinecap="round">
        {rootXs.map((rx, i) => {
          const depth = (y2 - y1) * (0.75 + noise(i * 4.1) * 0.55);
          const dir = i % 2 === 0 ? 1 : -1;
          return (
            <g key={`rt-${rx.toFixed(1)}`}>
              <path
                d={`M${rx.toFixed(1)} ${y1 + 2} Q${(rx + dir * 16).toFixed(1)} ${(y1 + depth * 0.45).toFixed(1)} ${(rx - dir * 10).toFixed(1)} ${(y1 + depth).toFixed(1)}`}
                strokeWidth="2.4"
              />
              <path
                d={`M${(rx + dir * 6).toFixed(1)} ${(y1 + depth * 0.38).toFixed(1)} Q${(rx + dir * 24).toFixed(1)} ${(y1 + depth * 0.52).toFixed(1)} ${(rx + dir * 32).toFixed(1)} ${(y1 + depth * 0.7).toFixed(1)}`}
                strokeWidth="1.4"
              />
            </g>
          );
        })}
      </g>

      {/* Textura de terra vegetal no Nível 1 */}
      <g fill="#c9a882">
        {Array.from({ length: topsoilCount }, (_, i) => i).map((i) => (
          <circle
            key={`ts-${i}`}
            cx={noise(i * 4.3 + 1) * w}
            cy={y1 + 16 + noise(i * 7.1 + 3) * Math.max(24, y2 - y1 - 24)}
            r={0.9 + noise(i * 2.1) * 1.3}
            opacity={0.1 + noise(i * 5.7) * 0.14}
          />
        ))}
      </g>

      {/* Veios de argila quente no Nível 2 */}
      <g fill="none" stroke="#c57f48" strokeOpacity="0.16" strokeWidth="2.4" strokeLinecap="round">
        {[0.22, 0.55, 0.8].map((f, i) => {
          const cy = y2 + (y3 - y2) * f;
          const sx = (i % 2 === 0 ? 0.08 : 0.45) * w;
          return (
            <path
              key={`cl-${f}`}
              d={`M${sx.toFixed(1)} ${cy.toFixed(1)} Q${(sx + w * 0.18).toFixed(1)} ${(cy + (i % 2 ? -8 : 8)).toFixed(1)} ${(sx + w * 0.38).toFixed(1)} ${(cy + 2).toFixed(1)}`}
            />
          );
        })}
      </g>

      {/* Seixos e pequenas pedras no Nível 3 (cascalho) */}
      <g>
        {Array.from({ length: gravelCount }, (_, i) => i).map((i) => {
          const gx = 16 + noise(i * 6.7 + 2) * (w - 32);
          const gy = y3 + 18 + noise(i * 8.3 + 5) * Math.max(24, y4 - y3 - 34);
          const rx = 2.6 + noise(i * 3.1) * 4.4;
          const ry = 1.6 + noise(i * 2.7) * 2.4;
          const rot = (noise(i * 9.1) - 0.5) * 40;
          return (
            <ellipse
              key={`gv-${i}`}
              cx={gx.toFixed(1)}
              cy={gy.toFixed(1)}
              rx={rx.toFixed(1)}
              ry={ry.toFixed(1)}
              transform={`rotate(${rot.toFixed(1)} ${gx.toFixed(1)} ${gy.toFixed(1)})`}
              fill={i % 3 === 0 ? "#5a514b" : "#3f3834"}
              stroke="#786d65"
              strokeWidth="0.7"
              opacity={0.34 + noise(i * 4.9) * 0.22}
            />
          );
        })}
      </g>

      {/* Fendas de rocha/ardósia no Nível 4 */}
      <g fill="none" stroke="#4d586b" strokeOpacity="0.24" strokeWidth="1.6" strokeLinecap="round">
        {[0.25, 0.58, 0.84].map((f, i) => {
          const ry = y4 + (h - y4) * f;
          const sx = (i % 2 === 0 ? 0.06 : 0.52) * w;
          return (
            <path
              key={`rk-${f}`}
              d={`M${sx.toFixed(1)} ${ry.toFixed(1)} L${(sx + w * 0.14).toFixed(1)} ${(ry - 6).toFixed(1)} L${(sx + w * 0.28).toFixed(1)} ${(ry + 4).toFixed(1)}`}
            />
          );
        })}
      </g>

      {/* Duto fino de ventilação lateral + mini chaminé na superfície */}
      {!compact ? (
        <g opacity="0.45">
          <path
            d={`M${ventX.toFixed(1)} ${(y1 - 8).toFixed(1)} Q${(ventX - 6).toFixed(1)} ${((y1 + y3) / 2).toFixed(1)} ${ventX.toFixed(1)} ${(y3 + 40).toFixed(1)}`}
            fill="none"
            stroke="#0b0907"
            strokeWidth="7"
            strokeLinecap="round"
          />
          <path
            d={`M${ventX.toFixed(1)} ${(y1 - 8).toFixed(1)} Q${(ventX - 6).toFixed(1)} ${((y1 + y3) / 2).toFixed(1)} ${ventX.toFixed(1)} ${(y3 + 40).toFixed(1)}`}
            fill="none"
            stroke="#3a3027"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d={`M${(ventX - 10).toFixed(1)} ${(y1 + 2).toFixed(1)} L${(ventX - 5).toFixed(1)} ${(y1 - 10).toFixed(1)} H${(ventX + 5).toFixed(1)} L${(ventX + 10).toFixed(1)} ${(y1 + 2).toFixed(1)} Z`}
            fill="#543825"
          />
        </g>
      ) : null}

      {/* Mini câmaras decorativas passivas (reserva de folhas no Nível 2 e descarte no Nível 4) */}
      {wide ? (
        <g opacity="0.44">
          {/* Reserva de folhas */}
          <g transform={`translate(${(w * 0.91).toFixed(1)} ${((y2 + y3) * 0.5).toFixed(1)})`}>
            <ellipse
              cx="0"
              cy="0"
              rx="22"
              ry="14"
              fill="#130f0c"
              stroke="#5d4430"
              strokeWidth="1.4"
            />
            <path d="M-10 3 L-2 -5 L6 2 Z M0 5 L8 -3 L13 4 Z" fill={EMERALD} opacity="0.6" />
          </g>
          {/* Câmara de descarte ao fundo */}
          <g transform={`translate(${(w * 0.09).toFixed(1)} ${(h - 56).toFixed(1)})`}>
            <ellipse
              cx="0"
              cy="0"
              rx="24"
              ry="14"
              fill="#0d0e12"
              stroke="#3c4352"
              strokeWidth="1.4"
            />
            <circle cx="-7" cy="2" r="3" fill="#5e5144" />
            <circle cx="2" cy="4" r="3.5" fill="#4f4338" />
            <circle cx="9" cy="1" r="2.6" fill="#5e5144" />
          </g>
        </g>
      ) : null}

      {/* Foco luminoso na galeria atual */}
      {spot ? (
        <ellipse
          cx={spot.x}
          cy={spot.y}
          rx={geo.size * 1.25}
          ry={geo.size * 0.9}
          fill="url(#ed-spot)"
        />
      ) : null}

      {/* === TÚNEL DE ENTRADA DESCENDO DA SUPERFÍCIE DIRETO AO NÓ 0 === */}
      <g fill="none" strokeLinecap="round">
        <path
          d={`M${moundX.toFixed(1)} ${(y1 - moundH * 0.25).toFixed(1)} Q${moundX.toFixed(1)} ${((y1 + p0.y) * 0.52).toFixed(1)} ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`}
          stroke="#090705"
          strokeWidth={wide ? 18 : 13}
          strokeOpacity="0.92"
        />
        <path
          d={`M${moundX.toFixed(1)} ${(y1 - moundH * 0.25).toFixed(1)} Q${moundX.toFixed(1)} ${((y1 + p0.y) * 0.52).toFixed(1)} ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`}
          stroke="#1f4d3a"
          strokeWidth={wide ? 11 : 8}
        />
        <path
          d={`M${moundX.toFixed(1)} ${(y1 - moundH * 0.25).toFixed(1)} Q${moundX.toFixed(1)} ${((y1 + p0.y) * 0.52).toFixed(1)} ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`}
          stroke={MINT}
          strokeWidth={wide ? 2.6 : 2}
          strokeOpacity="0.85"
        />
      </g>

      {/* === TÚNEIS LIGANDO AS GALERIAS === */}
      {geo.links.map((link, i) => {
        const d = toD(link);
        const on = walked(i, p);
        return (
          <g key={`${link.from.x}:${link.from.y}`} fill="none" strokeLinecap="round">
            <path d={d} stroke="#090705" strokeWidth={wide ? 20 : 14} strokeOpacity="0.9" />
            <path d={d} stroke={on ? "#1f4d3a" : "#2f251d"} strokeWidth={wide ? 13 : 9} />
            <path
              d={d}
              stroke={on ? MINT : "#756352"}
              strokeWidth={on ? 3.2 : 2}
              strokeDasharray={on ? undefined : "6 8"}
              strokeOpacity={on ? 0.92 : 0.62}
            />
          </g>
        );
      })}
    </>
  );
}

const center = (p: Pt): Pt => ({ x: p.x, y: p.y });

export const scene: Scene = {
  layout: {
    row: { largo: 204, coluna: 128, compacto: 108 },
    size: { largo: 124, coluna: 92, compacto: 76 },
    top: {
      largo: SURFACE.largo + 46,
      coluna: SURFACE.coluna + 30,
      compacto: SURFACE.compacto + 14,
    },
    bottom: { largo: 34, coluna: 24, compacto: 16 },
    groupGap: { largo: 82, coluna: 62, compacto: 30 },
    shift: ({ index, mode }) =>
      mode === "coluna"
        ? { x: index % 2 ? 38 : 8, y: 0 }
        : {
            x: (noise(index * 3.7) - 0.5) * (mode === "largo" ? 34 : 6),
            y: index % 2 ? (mode === "largo" ? 16 : 8) : 0,
          },
    link: (a, b, ctx) =>
      curveLink(center(a), center(b), ctx, 0.48, ctx.geometry.mode === "largo" ? 56 : 24),
  },
  Backdrop,
  Station,
  companion: ({ geo, current, finished }) => {
    const p = geo.points[finished ? geo.points.length - 1 : current] ?? { x: 0, y: 0 };
    const size = geo.mode === "largo" ? 72 : 48;
    return {
      x: Math.max(size / 2 + 2, p.x - geo.size * 0.42),
      y: p.y + geo.size * 0.12 - size * 0.38,
      size,
    };
  },
  Runner: () => <span className="ed-leaf-runner" />,
  speed: 165,
};
