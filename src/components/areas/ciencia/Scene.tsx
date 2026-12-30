// IA e ciência de dados: Observatório Celeste de Instrumentos — cartas do céu noturno.
// Horizonte de serra com a cúpula do observatório no topo, 4 faixas de ascensão celeste com
// anéis sutis de esfera armilar e 13 marcos instrumentais distintos (dt-fase-0 a dt-fase-12),
// com diferenciação clara por forma (carta fechada, retículo de mira em observação e astrolábio
// graduado de latão catalogado).
import type { ReactNode } from "react";
import { noise, type Pt, toD } from "@/components/map/geometry";
import { curveLink } from "@/components/map/routes";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";

const CELESTE = "#9eb7fa";
const STAR = "#edf2ff";
const BRASS = "#e8c574";
const BRASS_DARK = "#9d7a36";
const SLATE = "#314274";
const INDIGO = "#131a32";
const NIGHT = "#080b16";

/** 13 marcos celestes distintos (dt-fase-0 a dt-fase-12), centralizados em (0, 0). */
const LANDMARKS: readonly ReactNode[] = [
  // 0: Primeiros passos — cúpula do observatório aberta
  <g key="dt-0">
    <path d="M-22 14 A22 22 0 0 1 22 14 Z" fill={SLATE} stroke={CELESTE} strokeWidth="2.2" />
    <path d="M-2 -8 L12 -3 L10 14 H-2 Z" fill={NIGHT} stroke={BRASS} strokeWidth="1.6" />
    <rect x="-24" y="13" width="48" height="6" rx="2" fill={BRASS} />
    <rect
      x="-20"
      y="19"
      width="40"
      height="7"
      rx="2"
      fill={INDIGO}
      stroke={CELESTE}
      strokeWidth="1.4"
    />
  </g>,

  // 1: Probabilidade e vetores — luneta de latão sobre tripé
  <g key="dt-1">
    <path
      d="M-12 22 L0 6 L12 22 M0 6 V22"
      fill="none"
      stroke={CELESTE}
      strokeWidth="2.6"
      strokeLinecap="round"
    />
    <g transform="translate(0 -4) rotate(-28)">
      <rect
        x="-22"
        y="-5"
        width="38"
        height="10"
        rx="3"
        fill={BRASS}
        stroke={BRASS_DARK}
        strokeWidth="1.4"
      />
      <rect x="14" y="-7" width="8" height="14" rx="2" fill={CELESTE} />
    </g>
    <circle cx="0" cy="6" r="3.5" fill={STAR} />
  </g>,

  // 2: Cálculo e pilha Python — prisma / espectrógrafo refratando três raios
  <g key="dt-2">
    <path d="M-24 2 L-8 -2" stroke={STAR} strokeWidth="2.6" strokeLinecap="round" />
    <path d="M8 -5 L24 -13" stroke={CELESTE} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M9 1 L24 1" stroke={STAR} strokeWidth="2.4" strokeLinecap="round" />
    <path d="M8 7 L24 15" stroke={BRASS} strokeWidth="2.4" strokeLinecap="round" />
    <path
      d="M0 -20 L18 16 H-18 Z"
      fill={INDIGO}
      stroke={CELESTE}
      strokeWidth="2.6"
      strokeLinejoin="round"
    />
  </g>,

  // 3: Estatística inferencial — astrolábio graduado clássico
  <g key="dt-3">
    <circle cx="0" cy="2" r="20" fill={INDIGO} stroke={BRASS} strokeWidth="3.2" />
    <circle cx="0" cy="2" r="11" fill="none" stroke={CELESTE} strokeWidth="1.8" />
    <path d="M-17 12 L17 -8" stroke={BRASS} strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="0" cy="-21" r="4" fill="none" stroke={BRASS} strokeWidth="2.2" />
    <circle cx="0" cy="2" r="3.4" fill={STAR} />
  </g>,

  // 4: Features e validação — pêndulo de Gauss com arco graduado
  <g key="dt-4">
    <path
      d="M-20 14 A22 22 0 0 0 20 14"
      fill="none"
      stroke={CELESTE}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path d="M-16 -20 H16" stroke={BRASS} strokeWidth="3.2" strokeLinecap="round" />
    <path d="M0 -20 L9 12" stroke={STAR} strokeWidth="2.2" strokeLinecap="round" />
    <circle cx="9" cy="12" r="6.5" fill={BRASS} stroke={BRASS_DARK} strokeWidth="1.4" />
    <circle cx="0" cy="-20" r="3" fill={CELESTE} />
  </g>,

  // 5: Supervisionado — mapa de dispersão estelar com curva de regressão
  <g key="dt-5">
    <path
      d="M-20 -18 V18 H22"
      fill="none"
      stroke={CELESTE}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    <path
      d="M-16 14 Q0 4 19 -14"
      fill="none"
      stroke={BRASS}
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <circle cx="-11" cy="8" r="2.8" fill={STAR} />
    <circle cx="-3" cy="11" r="2.6" fill={CELESTE} />
    <circle cx="2" cy="-2" r="3" fill={STAR} />
    <circle cx="11" cy="-4" r="2.6" fill={CELESTE} />
    <circle cx="16" cy="-14" r="3.2" fill={BRASS} />
  </g>,

  // 6: Calibração e SHAP — telescópio de espelhos (refletor parabólico)
  <g key="dt-6">
    <path
      d="M-20 -14 H16 V14 H-20"
      fill="none"
      stroke={SLATE}
      strokeWidth="4"
      strokeLinejoin="round"
    />
    <path
      d="M14 -14 Q24 0 14 14"
      fill="none"
      stroke={CELESTE}
      strokeWidth="3.6"
      strokeLinecap="round"
    />
    <path
      d="M-18 -8 L16 -4 L-6 0 L16 4 L-18 8"
      fill="none"
      stroke={BRASS}
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <circle cx="-6" cy="0" r="4" fill={STAR} />
  </g>,

  // 7: Clustering e recsys — relógio sideral com órbitas
  <g key="dt-7">
    <circle cx="0" cy="0" r="20" fill={INDIGO} stroke={CELESTE} strokeWidth="2.6" />
    <circle
      cx="0"
      cy="0"
      r="12"
      fill="none"
      stroke={BRASS}
      strokeWidth="1.6"
      strokeDasharray="3 4"
    />
    <path d="M0 0 V-13 M0 0 L10 6" stroke={BRASS} strokeWidth="2.8" strokeLinecap="round" />
    <circle cx="-10" cy="-9" r="2.6" fill={STAR} />
    <circle cx="11" cy="-8" r="2.6" fill={CELESTE} />
    <circle cx="0" cy="0" r="3" fill={STAR} />
  </g>,

  // 8: Séries temporais — câmara de placas com onda periódica
  <g key="dt-8">
    <rect
      x="-22"
      y="-16"
      width="44"
      height="32"
      rx="4"
      fill={INDIGO}
      stroke={BRASS}
      strokeWidth="2.4"
    />
    <path
      d="M-16 2 Q-10 -12 -4 2 T8 2 T18 2"
      fill="none"
      stroke={CELESTE}
      strokeWidth="2.8"
      strokeLinecap="round"
    />
    <path d="M-16 10 H16" stroke={SLATE} strokeWidth="2" strokeLinecap="round" />
    <circle cx="14" cy="-9" r="2.5" fill={BRASS} />
  </g>,

  // 9: Deep Learning — telescópio de rádio (parábola + receptor)
  <g key="dt-9">
    <path
      d="M-18 -8 Q0 16 20 -12"
      fill="none"
      stroke={CELESTE}
      strokeWidth="4"
      strokeLinecap="round"
    />
    <path
      d="M-12 0 L2 -16 L14 -4"
      fill="none"
      stroke={BRASS}
      strokeWidth="2"
      strokeLinecap="round"
    />
    <circle cx="2" cy="-16" r="4" fill={BRASS} />
    <path
      d="M-8 18 L0 4 L8 18 H-8 Z"
      fill={SLATE}
      stroke={CELESTE}
      strokeWidth="1.6"
      strokeLinejoin="round"
    />
  </g>,

  // 10: Causalidade e A/B — cúpula gêmea (controle e tratamento)
  <g key="dt-10">
    <path d="M-24 12 A11 11 0 0 1 -2 12 Z" fill={SLATE} stroke={CELESTE} strokeWidth="2" />
    <path d="M2 12 A11 11 0 0 1 24 12 Z" fill={SLATE} stroke={BRASS} strokeWidth="2" />
    <rect
      x="-24"
      y="12"
      width="22"
      height="8"
      rx="1.5"
      fill={INDIGO}
      stroke={CELESTE}
      strokeWidth="1.5"
    />
    <rect
      x="2"
      y="12"
      width="22"
      height="8"
      rx="1.5"
      fill={INDIGO}
      stroke={BRASS}
      strokeWidth="1.5"
    />
    <path d="M-13 -4 L-13 -16 M13 -4 L13 -16" stroke={STAR} strokeWidth="2" strokeLinecap="round" />
    <circle cx="-13" cy="-16" r="2.5" fill={CELESTE} />
    <circle cx="13" cy="-16" r="2.5" fill={BRASS} />
  </g>,

  // 11: MLOps preditivo — observatório automatizado com engrenagem de latão
  <g key="dt-11">
    <circle cx="0" cy="0" r="16" fill={INDIGO} stroke={BRASS} strokeWidth="3.2" />
    <path
      d="M0 -22 V-16 M0 16 V22 M-22 0 H-16 M16 0 H22 M-15 -15 L-11 -11 M11 11 L15 15 M15 -15 L11 -11 M-11 11 L-15 15"
      stroke={BRASS}
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path d="M-9 4 A9 9 0 0 1 9 4 Z" fill={CELESTE} />
    <circle cx="0" cy="4" r="3" fill={STAR} />
  </g>,

  // 12: Sistemas e carreira — atlas celeste completo aberto com estrela-guia
  <g key="dt-12">
    <path
      d="M-24 -12 Q-12 -18 0 -10 Q12 -18 24 -12 V16 Q12 10 0 18 Q-12 10 -24 16 Z"
      fill={INDIGO}
      stroke={CELESTE}
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path d="M0 -10 V18" stroke={BRASS} strokeWidth="2.2" />
    <path
      d="M0 -24 L2.4 -17.6 L8.8 -15.2 L2.4 -12.8 L0 -6.4 L-2.4 -12.8 L-8.8 -15.2 L-2.4 -17.6 Z"
      fill={BRASS}
    />
    <circle cx="-13" cy="2" r="2.2" fill={STAR} />
    <circle cx="13" cy="2" r="2.2" fill={STAR} />
  </g>,
];

const DIAL_TICKS = [0, 45, 90, 135, 180, 225, 270, 315] as const;

function Station({ index, state, here }: StationProps) {
  const done = state === "done";
  const observing = !done && (state === "doing" || here);
  const landmark = LANDMARKS[index % LANDMARKS.length];

  return (
    <g>
      {/* Sombra celeste suave */}
      <circle cy="4" r="45" fill="#04060e" opacity="0.6" />

      {done ? (
        <>
          {/* Catalogada: astrolábio completo com aro graduado de latão e halo celeste */}
          <circle r="56" fill="url(#dt-station-glow)" className="dt-glow-pulse" />
          <circle r="44" fill={INDIGO} stroke={BRASS} strokeWidth="3.6" />
          <circle r="37" fill="#101833" stroke={CELESTE} strokeWidth="2" />
          {DIAL_TICKS.map((deg) => (
            <line
              key={deg}
              x1="0"
              y1="-44"
              x2="0"
              y2={deg % 90 === 0 ? "-37" : "-40"}
              stroke={BRASS}
              strokeWidth={deg % 90 === 0 ? 2.4 : 1.5}
              transform={`rotate(${deg})`}
            />
          ))}
          {landmark}
        </>
      ) : observing ? (
        <>
          {/* Em observação: retículo circular aberto de mira com 4 cruzetas cardeais */}
          <circle
            r="49"
            className="dt-reticle-ring"
            fill="none"
            stroke={CELESTE}
            strokeOpacity="0.62"
            strokeWidth="2.2"
            strokeDasharray="18 12"
          />
          <circle r="42" fill="#0d142a" stroke={CELESTE} strokeWidth="2.8" />
          <path
            d="M0 -48 V-38 M0 38 V48 M-48 0 H-38 M38 0 H48"
            stroke={BRASS}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <g className="dt-unmapped" data-observing="">
            {landmark}
          </g>
        </>
      ) : (
        <>
          {/* No horizonte: silhueta octogonal fechada de carta celeste em repouso */}
          <path
            d="M-18 -40 L18 -40 L40 -18 L40 18 L18 40 L-18 40 L-40 18 L-40 -18 Z"
            fill="#0e1428"
            stroke="#364675"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle r="33" fill="none" stroke="#263357" strokeWidth="1.4" />
          <g className="dt-unmapped" opacity="0.78">
            {landmark}
          </g>
        </>
      )}
    </g>
  );
}

const HORIZON = { largo: 152, coluna: 112, compacto: 66 } as const;

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h } = geo;
  const topY = HORIZON[geo.mode];
  const compact = geo.mode === "compacto";
  const wide = geo.mode === "largo";
  const spot = p.finished ? undefined : geo.points[p.current];

  // Fronteiras das 4 faixas celestes alinhadas aos grupos do mapa.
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

  // Cúpula do observatório no horizonte alinhada ao nó 0.
  const p0 = geo.points[0] ?? { x: w * 0.28, y: topY + 70 };
  const domeX = Math.max(72, Math.min(w - 72, p0.x));
  const starCount = compact ? 22 : wide ? 68 : 42;

  return (
    <>
      <defs>
        <linearGradient id="dt-map-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#080b16" />
          <stop offset="0.35" stopColor="#0c1226" />
          <stop offset="0.72" stopColor="#101833" />
          <stop offset="1" stopColor="#090d1b" />
        </linearGradient>
        <radialGradient id="dt-station-glow">
          <stop offset="0" stopColor="#9eb7fa" stopOpacity="0.48" />
          <stop offset="0.6" stopColor="#e8c574" stopOpacity="0.16" />
          <stop offset="1" stopColor="#9eb7fa" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dt-spot">
          <stop offset="0" stopColor="#9eb7fa" stopOpacity="0.26" />
          <stop offset="1" stopColor="#9eb7fa" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Céu índigo contínuo */}
      <rect width={w} height={h} fill="url(#dt-map-sky)" />

      {/* Campo de estrelas determinístico */}
      <g fill={STAR}>
        {Array.from({ length: starCount }, (_, i) => i).map((i) => (
          <circle
            key={`st-${i}`}
            cx={noise(i * 6.1 + 1.3) * w}
            cy={12 + noise(i * 4.7 + 2.1) * (h - 24)}
            r={0.7 + noise(i * 3.1) * 1.2}
            opacity={0.18 + noise(i * 5.3) * 0.5}
          />
        ))}
      </g>

      {/* Arcos sutis de esfera armilar atravessando o céu */}
      <g fill="none" stroke={CELESTE} strokeOpacity="0.12" strokeWidth="1.2">
        <ellipse cx={w * 0.5} cy={y2} rx={w * 0.44} ry={wide ? 110 : 72} />
        <ellipse cx={w * 0.5} cy={y3} rx={w * 0.46} ry={wide ? 120 : 78} strokeDasharray="6 9" />
        <ellipse cx={w * 0.5} cy={y4} rx={w * 0.42} ry={wide ? 105 : 68} />
      </g>

      {/* Linhas de declinação celeste separando as 4 faixas */}
      {[y2, y3, y4].map((yy) => (
        <path
          key={yy}
          d={`M20 ${yy.toFixed(1)} Q${(w * 0.5).toFixed(1)} ${(yy - (compact ? 6 : 16)).toFixed(1)} ${(w - 20).toFixed(1)} ${yy.toFixed(1)}`}
          fill="none"
          stroke={BRASS}
          strokeOpacity="0.22"
          strokeWidth="1.4"
          strokeDasharray="4 8"
        />
      ))}

      {/* Horizonte da Serra Clara no topo */}
      <path
        d={`M0 ${y1} Q${(w * 0.25).toFixed(1)} ${(y1 - (compact ? 14 : 28)).toFixed(1)} ${(w * 0.52).toFixed(1)} ${(y1 - (compact ? 6 : 14)).toFixed(1)} T${w} ${(y1 - 4).toFixed(1)} L${w} ${(y1 + 18).toFixed(1)} L0 ${(y1 + 18).toFixed(1)} Z`}
        fill="#0d142a"
      />
      <path
        d={`M0 ${y1} Q${(w * 0.25).toFixed(1)} ${(y1 - (compact ? 14 : 28)).toFixed(1)} ${(w * 0.52).toFixed(1)} ${(y1 - (compact ? 6 : 14)).toFixed(1)} T${w} ${(y1 - 4).toFixed(1)}`}
        fill="none"
        stroke={CELESTE}
        strokeOpacity="0.34"
        strokeWidth="1.6"
      />

      {/* Silhueta da cúpula do observatório no horizonte sobre o nó 0 */}
      <g transform={`translate(${domeX.toFixed(1)} ${(y1 - 4).toFixed(1)})`}>
        <path
          d={compact ? "M-16 0 A16 16 0 0 1 16 0 Z" : "M-26 0 A26 26 0 0 1 26 0 Z"}
          fill="#1b264d"
          stroke={CELESTE}
          strokeOpacity="0.6"
          strokeWidth="1.6"
        />
        <rect
          x={compact ? -18 : -28}
          y="0"
          width={compact ? 36 : 56}
          height={compact ? 4 : 6}
          rx="2"
          fill={BRASS}
        />
        {/* Feixe discreto subindo da cúpula */}
        <path
          d={compact ? "M-3 -14 L-12 -46 L8 -46 L4 -14 Z" : "M-4 -24 L-22 -84 L16 -84 L6 -24 Z"}
          fill={CELESTE}
          fillOpacity="0.14"
        />
      </g>

      {/* Foco luminoso na carta atual */}
      {spot ? (
        <ellipse
          cx={spot.x}
          cy={spot.y}
          rx={geo.size * 1.2}
          ry={geo.size * 0.92}
          fill="url(#dt-spot)"
        />
      ) : null}

      {/* Arco de entrada ligando a cúpula no horizonte ao nó 0 */}
      <path
        d={`M${domeX.toFixed(1)} ${(y1 + 2).toFixed(1)} Q${domeX.toFixed(1)} ${((y1 + p0.y) * 0.52).toFixed(1)} ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`}
        fill="none"
        stroke={CELESTE}
        strokeWidth={wide ? 2.6 : 2}
        strokeOpacity="0.72"
        strokeDasharray="4 6"
        strokeLinecap="round"
      />

      {/* Arcos orbitais elípticos ligando as 13 cartas celestes */}
      {geo.links.map((link, i) => {
        const d = toD(link);
        const on = walked(i, p);
        return (
          <g key={`${link.from.x}:${link.from.y}`} fill="none" strokeLinecap="round">
            <path d={d} stroke="#050812" strokeWidth={wide ? 12 : 9} strokeOpacity="0.72" />
            <path
              d={d}
              stroke={on ? CELESTE : "#44578a"}
              strokeWidth={on ? 3.2 : 2}
              strokeDasharray={on ? undefined : "3 8"}
              strokeOpacity={on ? 0.92 : 0.64}
            />
            {on ? (
              <path
                d={d}
                stroke={BRASS}
                strokeWidth="1.2"
                strokeOpacity="0.75"
                strokeDasharray="2 10"
              />
            ) : null}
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
    size: { largo: 122, coluna: 92, compacto: 76 },
    top: {
      largo: HORIZON.largo + 46,
      coluna: HORIZON.coluna + 30,
      compacto: HORIZON.compacto + 14,
    },
    bottom: { largo: 34, coluna: 24, compacto: 16 },
    groupGap: { largo: 80, coluna: 60, compacto: 30 },
    shift: ({ index, mode }) =>
      mode === "coluna"
        ? { x: index % 2 ? 36 : 8, y: 0 }
        : {
            x: (noise(index * 4.1) - 0.5) * (mode === "largo" ? 36 : 6),
            y: index % 2 ? (mode === "largo" ? 18 : 8) : 0,
          },
    link: (a, b, ctx) =>
      curveLink(center(a), center(b), ctx, 0.52, ctx.geometry.mode === "largo" ? 62 : 26),
  },
  Backdrop,
  Station,
  companion: ({ geo, current, finished }) => {
    const p = geo.points[finished ? geo.points.length - 1 : current] ?? { x: 0, y: 0 };
    const size = geo.mode === "largo" ? 72 : 48;
    return {
      x: Math.max(size / 2 + 2, p.x - geo.size * 0.44),
      y: p.y + geo.size * 0.1 - size * 0.38,
      size,
    };
  },
  Runner: () => <span className="dt-star-runner" />,
  speed: 170,
};
