// Engenharia de dados: A Colônia das Saúvas.
// Corte vertical subterrâneo de galerias interligadas por túneis inclinados suaves.
// 13 câmaras exclusivas (ed-fase-0 a ed-fase-12): por abrir (contorno tracejado), escavando
// (escoras nascendo e solo revolvido) e escorada (câmara firme acesa em verde-esmeralda).
import type { ReactNode } from "react";
import { noise, type Pt, toD } from "@/components/map/geometry";
import { curveLink } from "@/components/map/routes";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";

const EMERALD = "#35b37e";
const MINT = "#66dfa9";
const AMBER = "#e7b963";
const TIMBER = "#b8834a";
const DEEP = "#153d2d";
const DARK = "#17120e";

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
      <circle cy="5" r="46" fill="#090705" opacity="0.45" />

      {done ? (
        <>
          {/* Câmara escorada e acesa em verde-esmeralda */}
          <circle r="52" fill="url(#ed-station-glow)" className="ed-glow-pulse" />
          <circle r="44" fill="#18130f" stroke={TIMBER} strokeWidth="5" />
          <circle r="37" fill="#132920" stroke={EMERALD} strokeWidth="3" />
          {/* Escoras radiais nos quatro quadrantes */}
          <path
            d="M0 -44 V-37 M0 37 V44 M-44 0 H-37 M37 0 H44"
            stroke={AMBER}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          {emblem}
        </>
      ) : digging ? (
        <>
          {/* Câmara em escavação: anel aberto e escoras nascendo */}
          <circle
            className="ed-dig-ring"
            r="48"
            fill="none"
            stroke={MINT}
            strokeOpacity="0.45"
            strokeWidth="2.4"
          />
          <circle r="43" fill="#1e1813" stroke={EMERALD} strokeWidth="3.2" strokeDasharray="18 8" />
          <circle r="36" fill="#171310" stroke={TIMBER} strokeWidth="2" />
          <g className="ed-unopened" data-digging="">
            {emblem}
          </g>
        </>
      ) : (
        <>
          {/* Câmara por abrir: contorno tracejado sobre solo compacto */}
          <circle
            r="42"
            fill="#1a1511"
            fillOpacity="0.72"
            stroke="#7a6a58"
            strokeWidth="2.4"
            strokeDasharray="6 6"
          />
          <g className="ed-unopened" opacity="0.78">
            {emblem}
          </g>
        </>
      )}
    </g>
  );
}

const SURFACE = { largo: 120, coluna: 92, compacto: 56 } as const;

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h } = geo;
  const topY = SURFACE[geo.mode];
  const spot = p.finished ? undefined : geo.points[p.current];
  const pebbles = Math.round((w * (h - topY)) / 18000);
  const strata = Math.max(3, Math.floor((h - topY) / 220));

  return (
    <>
      <defs>
        <linearGradient id="ed-map-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1612" />
          <stop offset="1" stopColor="#261e17" />
        </linearGradient>
        <linearGradient id="ed-map-soil" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#231c16" />
          <stop offset="0.35" stopColor="#1a1511" />
          <stop offset="0.75" stopColor="#14100d" />
          <stop offset="1" stopColor="#0f0c0a" />
        </linearGradient>
        <radialGradient id="ed-station-glow">
          <stop offset="0" stopColor="#66dfa9" stopOpacity="0.52" />
          <stop offset="1" stopColor="#35b37e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ed-spot">
          <stop offset="0" stopColor="#35b37e" stopOpacity="0.32" />
          <stop offset="1" stopColor="#35b37e" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Superfície com folha geométrica */}
      <rect width={w} height={topY + 4} fill="url(#ed-map-sky)" />
      <rect y={topY} width={w} height={h - topY} fill="url(#ed-map-soil)" />
      <path
        d={`M0 ${topY} Q${(w * 0.25).toFixed(1)} ${topY - 10} ${(w * 0.5).toFixed(1)} ${topY - 2} T${w} ${topY - 4}`}
        fill="none"
        stroke="#e7b963"
        strokeOpacity="0.38"
        strokeWidth="2"
      />

      {/* Estratos geológicos suaves */}
      <g fill="none" stroke="#d6c6ae" strokeOpacity="0.08" strokeWidth="1.5">
        {Array.from({ length: strata }, (_, i) => i + 1).map((i) => {
          const sy = topY + i * ((h - topY) / (strata + 1));
          return (
            <path
              key={i}
              d={`M0 ${sy.toFixed(1)} Q${(w * 0.35).toFixed(1)} ${(sy + (i % 2 ? 14 : -14)).toFixed(1)} ${w} ${sy.toFixed(1)}`}
            />
          );
        })}
      </g>

      {/* Textura sutil de grãos de terra e quartzo */}
      <g fill="#c9a882">
        {Array.from({ length: pebbles }, (_, i) => i).map((i) => (
          <circle
            key={i}
            cx={noise(i * 4.3 + 1) * w}
            cy={topY + 14 + noise(i * 7.1 + 3) * (h - topY - 28)}
            r={0.9 + noise(i * 2.1) * 1.4}
            opacity={0.08 + noise(i * 5.7) * 0.14}
          />
        ))}
      </g>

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

      {/* Túneis ligando as galerias */}
      {geo.links.map((link, i) => {
        const d = toD(link);
        const on = walked(i, p);
        return (
          <g key={`${link.from.x}:${link.from.y}`} fill="none" strokeLinecap="round">
            {/* Parede escavada do túnel */}
            <path
              d={d}
              stroke="#0a0806"
              strokeWidth={geo.mode === "largo" ? 20 : 14}
              strokeOpacity="0.88"
            />
            <path
              d={d}
              stroke={on ? "#1f4d3a" : "#2f261e"}
              strokeWidth={geo.mode === "largo" ? 13 : 9}
            />
            {/* Trilho interno esmeralda nos túneis já percorridos */}
            <path
              d={d}
              stroke={on ? MINT : "#6d5c4c"}
              strokeWidth={on ? 3.2 : 2}
              strokeDasharray={on ? undefined : "6 8"}
              strokeOpacity={on ? 0.92 : 0.6}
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
    row: { largo: 196, coluna: 122, compacto: 106 },
    size: { largo: 124, coluna: 92, compacto: 76 },
    top: { largo: SURFACE.largo + 14, coluna: SURFACE.coluna + 10, compacto: SURFACE.compacto + 8 },
    bottom: { largo: 26, coluna: 20, compacto: 14 },
    groupGap: { largo: 52, coluna: 42, compacto: 22 },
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
