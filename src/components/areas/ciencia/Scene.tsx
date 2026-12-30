// IA e ciência de dados: Observatório Celeste de Instrumentos — carta celeste / planisfério.
// Moldura graduada em latão nas bordas, céu em gradiente do Horizonte crepuscular ao Zênite
// índigo atravessado pela Via Láctea e constelações sutis, início ancorado em rosa dos ventos /
// astrolábio no alto, cúpula do observatório no canto inferior direito olhando para a carta,
// props celestes discretos (lua crescente, planeta com anel e cometa) e 13 marcos instrumentais.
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

const HORIZON = { largo: 148, coluna: 108, compacto: 64 } as const;

/** Constelações sutis em coordenadas normalizadas [x, y] (0..1) para o céu vivo. */
const CONSTELLATIONS: readonly (readonly [number, number][])[] = [
  // Cassiopeia (W) no quadrante superior esquerdo
  [
    [0.08, 0.09],
    [0.12, 0.13],
    [0.16, 0.1],
    [0.2, 0.14],
    [0.24, 0.1],
  ],
  // Lira / cisne no quadrante superior direito
  [
    [0.74, 0.16],
    [0.79, 0.19],
    [0.84, 0.17],
    [0.81, 0.23],
    [0.75, 0.22],
    [0.74, 0.16],
  ],
  // Triângulo / cinturão na faixa média esquerda
  [
    [0.09, 0.42],
    [0.15, 0.46],
    [0.11, 0.51],
    [0.18, 0.54],
  ],
  // Cruzeiro do Sul na faixa média direita
  [
    [0.83, 0.62],
    [0.83, 0.69],
    [0.79, 0.65],
    [0.87, 0.65],
  ],
  // Arco austral na faixa inferior esquerda
  [
    [0.1, 0.82],
    [0.15, 0.86],
    [0.22, 0.88],
    [0.27, 0.85],
  ],
];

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
    if (prev !== null && curr !== null) return (prev + curr) / 2 - (wide ? 16 : 8);
    return topY + fallbackSpan * g;
  };
  const y2 = cut(1);
  const y3 = cut(2);
  const y4 = cut(3);

  // Âncora do início: anel de astrolábio / rosa dos ventos alinhado ao nó 0.
  const p0 = geo.points[0] ?? { x: w * 0.28, y: topY + 70 };
  const roseX = Math.max(66, Math.min(w - 66, p0.x));
  const roseY = compact ? 38 : wide ? 82 : 62;
  const starCount = compact ? 26 : wide ? 82 : 48;
  const milkyStars = compact ? 14 : wide ? 52 : 28;

  // Marcas de grau nas bordas da carta celeste (régua de latão).
  const inset = compact ? 5 : 8;
  const inner = compact ? 10 : 16;
  const tickStep = compact ? 44 : 40;
  const hTicks = Math.max(4, Math.floor((w - inner * 2) / tickStep));
  const vTicks = Math.max(6, Math.floor((h - inner * 2) / tickStep));

  // Posição da cúpula do observatório no canto inferior direito, olhando para a carta.
  const domeX = w - (compact ? 42 : wide ? 78 : 56);
  const domeY = h - (compact ? 14 : 20);

  return (
    <>
      <defs>
        {/* Gradiente do céu: crepuscular violeta-azulado no Horizonte até índigo profundo no Zênite */}
        <linearGradient id="dt-map-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c2146" />
          <stop offset="0.22" stopColor="#131b3d" />
          <stop offset="0.52" stopColor="#0c1430" />
          <stop offset="0.78" stopColor="#080e24" />
          <stop offset="1" stopColor="#060a18" />
        </linearGradient>
        {/* Faixa diagonal suave da Via Láctea / nebulosa */}
        <linearGradient id="dt-milky-band" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#7c96eb" stopOpacity="0" />
          <stop offset="0.22" stopColor="#7a68c4" stopOpacity="0.16" />
          <stop offset="0.5" stopColor="#9eb7fa" stopOpacity="0.2" />
          <stop offset="0.78" stopColor="#e8c574" stopOpacity="0.11" />
          <stop offset="1" stopColor="#7c96eb" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="dt-nebula-a" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#8ba8f8" stopOpacity="0.18" />
          <stop offset="0.55" stopColor="#5e4fa8" stopOpacity="0.08" />
          <stop offset="1" stopColor="#0c1430" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dt-nebula-b" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#e8c574" stopOpacity="0.12" />
          <stop offset="0.5" stopColor="#7c96eb" stopOpacity="0.07" />
          <stop offset="1" stopColor="#080e24" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dt-station-glow">
          <stop offset="0" stopColor="#9eb7fa" stopOpacity="0.48" />
          <stop offset="0.6" stopColor="#e8c574" stopOpacity="0.16" />
          <stop offset="1" stopColor="#9eb7fa" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dt-spot">
          <stop offset="0" stopColor="#9eb7fa" stopOpacity="0.28" />
          <stop offset="1" stopColor="#9eb7fa" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="dt-comet-tail" x1="0" y1="0" x2="1" y2="0.45">
          <stop offset="0" stopColor="#edf2ff" stopOpacity="0.72" />
          <stop offset="0.4" stopColor="#9eb7fa" stopOpacity="0.34" />
          <stop offset="1" stopColor="#9eb7fa" stopOpacity="0" />
        </linearGradient>
      </defs>

      {/* Céu contínuo do crepúsculo no Horizonte ao índigo profundo no Zênite */}
      <rect width={w} height={h} fill="url(#dt-map-sky)" />

      {/* Faixas tonais sutis separando as 4 zonas celestes */}
      <rect
        x={inner}
        y={inner}
        width={w - inner * 2}
        height={Math.max(0, y2 - inner)}
        fill="#2e2b5c"
        fillOpacity="0.14"
      />
      <rect
        x={inner}
        y={y2}
        width={w - inner * 2}
        height={Math.max(0, y3 - y2)}
        fill="#1a2a5e"
        fillOpacity="0.1"
      />
      <rect
        x={inner}
        y={y3}
        width={w - inner * 2}
        height={Math.max(0, y4 - y3)}
        fill="#09102b"
        fillOpacity="0.16"
      />

      {/* Faixa suave da Via Láctea e nebulosas discretas cruzando a carta */}
      <g opacity={compact ? 0.65 : 0.95}>
        <path
          d={`M${(-w * 0.08).toFixed(1)} ${(h * 0.14).toFixed(1)} Q${(w * 0.48).toFixed(1)} ${(h * 0.42).toFixed(1)} ${(w * 1.08).toFixed(1)} ${(h * 0.78).toFixed(1)}`}
          fill="none"
          stroke="url(#dt-milky-band)"
          strokeWidth={compact ? 72 : wide ? 190 : 120}
          strokeLinecap="round"
        />
        <ellipse
          cx={w * 0.28}
          cy={h * 0.28}
          rx={w * 0.3}
          ry={wide ? 140 : 90}
          fill="url(#dt-nebula-a)"
        />
        <ellipse
          cx={w * 0.74}
          cy={h * 0.62}
          rx={w * 0.28}
          ry={wide ? 150 : 95}
          fill="url(#dt-nebula-b)"
        />
      </g>

      {/* Poeira estelar ao longo da faixa da Via Láctea */}
      <g fill={STAR}>
        {Array.from({ length: milkyStars }, (_, i) => i).map((i) => {
          const t = (i + 0.5) / milkyStars;
          const spread = (noise(i * 9.3 + 4.1) - 0.5) * (compact ? 70 : wide ? 170 : 110);
          const mx = t * w + spread * 0.4;
          const my = h * (0.12 + t * 0.7) + spread;
          return (
            <circle
              key={`mw-${i}`}
              cx={Math.max(inner + 4, Math.min(w - inner - 4, mx))}
              cy={Math.max(inner + 4, Math.min(h - inner - 4, my))}
              r={0.55 + noise(i * 2.7) * 0.95}
              opacity={0.18 + noise(i * 6.4) * 0.42}
            />
          );
        })}
      </g>

      {/* Campo de estrelas determinístico */}
      <g fill={STAR}>
        {Array.from({ length: starCount }, (_, i) => i).map((i) => (
          <circle
            key={`st-${i}`}
            cx={inner + 4 + noise(i * 6.1 + 1.3) * (w - inner * 2 - 8)}
            cy={inner + 4 + noise(i * 4.7 + 2.1) * (h - inner * 2 - 8)}
            r={0.7 + noise(i * 3.1) * 1.35}
            opacity={0.22 + noise(i * 5.3) * 0.56}
          />
        ))}
      </g>

      {/* Constelações desenhadas com traços bem finos entre estrelas mais visíveis */}
      {!compact ? (
        <g>
          {CONSTELLATIONS.map((pts) => (
            <g key={`const-${pts[0]?.[0] ?? 0}-${pts[0]?.[1] ?? 0}`}>
              <polyline
                points={pts
                  .map(([nx, ny]) => `${(nx * w).toFixed(1)},${(ny * h).toFixed(1)}`)
                  .join(" ")}
                fill="none"
                stroke={CELESTE}
                strokeOpacity="0.3"
                strokeWidth="0.95"
              />
              {pts.map(([nx, ny], pi) => (
                <g key={`cs-${nx}-${ny}`}>
                  <circle cx={nx * w} cy={ny * h} r="4.2" fill={CELESTE} fillOpacity="0.14" />
                  <circle
                    cx={nx * w}
                    cy={ny * h}
                    r={pi === 0 ? 2.1 : 1.65}
                    fill={pi === 0 ? BRASS : STAR}
                    opacity="0.88"
                  />
                </g>
              ))}
            </g>
          ))}
        </g>
      ) : null}

      {/* Arcos sutis de esfera armilar atravessando o planisfério */}
      <g fill="none" stroke={CELESTE} strokeOpacity="0.12" strokeWidth="1.1">
        <ellipse cx={w * 0.5} cy={y2} rx={w * 0.43} ry={wide ? 108 : 70} />
        <ellipse cx={w * 0.5} cy={y3} rx={w * 0.45} ry={wide ? 116 : 76} strokeDasharray="6 9" />
        <ellipse cx={w * 0.5} cy={y4} rx={w * 0.41} ry={wide ? 102 : 66} />
      </g>

      {/* Linhas de declinação celeste separando as 4 faixas */}
      {[y2, y3, y4].map((yy) => (
        <path
          key={yy}
          d={`M${inner + 6} ${yy.toFixed(1)} Q${(w * 0.5).toFixed(1)} ${(yy - (compact ? 6 : 16)).toFixed(1)} ${(w - inner - 6).toFixed(1)} ${yy.toFixed(1)}`}
          fill="none"
          stroke={BRASS}
          strokeOpacity="0.26"
          strokeWidth="1.2"
          strokeDasharray="4 8"
        />
      ))}

      {/* Props celestes passivos nos espaços livres (lua crescente, planeta com anel e cometa) */}
      {!compact ? (
        <g opacity="0.72">
          {/* Lua crescente no quadrante superior direito */}
          <g transform={`translate(${(w * 0.87).toFixed(1)} ${(wide ? 86 : 64).toFixed(1)})`}>
            <circle r="22" fill={BRASS} fillOpacity="0.09" />
            <path
              d="M4 -13 A13 13 0 1 0 4 13 A10 10 0 1 1 4 -13 Z"
              fill="#f1dfae"
              fillOpacity="0.82"
            />
          </g>

          {/* Pequeno planeta com anel na borda direita da faixa média */}
          <g transform={`translate(${(w * 0.9).toFixed(1)} ${((y2 + y3) * 0.52).toFixed(1)})`}>
            <ellipse
              rx="18"
              ry="5.5"
              transform="rotate(-22)"
              fill="none"
              stroke={BRASS}
              strokeWidth="1.6"
              strokeOpacity="0.72"
            />
            <circle r="7.5" fill="#2d3f73" stroke={CELESTE} strokeWidth="1.2" />
            <path
              d="M-16 6 A18 5.5 -22 0 0 16 -6"
              fill="none"
              stroke={BRASS}
              strokeWidth="1.6"
              strokeOpacity="0.86"
            />
          </g>

          {/* Cometa discreto na borda esquerda da faixa inferior */}
          <g transform={`translate(${(w * 0.1).toFixed(1)} ${((y3 + y4) * 0.55).toFixed(1)})`}>
            <path d="M0 0 L42 18 L37 25 Z" fill="url(#dt-comet-tail)" />
            <circle r="5" fill={CELESTE} fillOpacity="0.22" />
            <circle r="2.2" fill={STAR} />
          </g>
        </g>
      ) : null}

      {/* Moldura graduada da carta celeste / planisfério em latão apagado */}
      <g>
        <rect
          x={inset}
          y={inset}
          width={w - inset * 2}
          height={h - inset * 2}
          rx={compact ? 6 : 8}
          fill="none"
          stroke={BRASS}
          strokeOpacity="0.48"
          strokeWidth="1.5"
        />
        <rect
          x={inner}
          y={inner}
          width={w - inner * 2}
          height={h - inner * 2}
          rx={3}
          fill="none"
          stroke={BRASS}
          strokeOpacity="0.24"
          strokeWidth="0.9"
        />

        {/* Régua superior e inferior de graus */}
        {Array.from({ length: hTicks + 1 }, (_, i) => i).map((i) => {
          const x = inner + (i * (w - inner * 2)) / hTicks;
          const major = i % 3 === 0;
          const len = major ? (compact ? 5 : 8) : compact ? 3 : 4.5;
          return (
            <g
              key={`ht-${i}`}
              stroke={BRASS}
              strokeOpacity={major ? 0.55 : 0.3}
              strokeWidth={major ? 1.2 : 0.8}
            >
              <line x1={x} y1={inset} x2={x} y2={inset + len} />
              <line x1={x} y1={h - inset} x2={x} y2={h - inset - len} />
            </g>
          );
        })}

        {/* Régua lateral esquerda e direita de declinação */}
        {Array.from({ length: vTicks + 1 }, (_, i) => i).map((i) => {
          const y = inner + (i * (h - inner * 2)) / vTicks;
          const major = i % 3 === 0;
          const len = major ? (compact ? 5 : 8) : compact ? 3 : 4.5;
          return (
            <g
              key={`vt-${i}`}
              stroke={BRASS}
              strokeOpacity={major ? 0.55 : 0.3}
              strokeWidth={major ? 1.2 : 0.8}
            >
              <line x1={inset} y1={y} x2={inset + len} y2={y} />
              <line x1={w - inset} y1={y} x2={w - inset - len} y2={y} />
            </g>
          );
        })}

        {/* Rótulos discretos de coordenadas na moldura (modo largo) */}
        {wide ? (
          <g fill={BRASS} fillOpacity="0.52" fontSize="13" fontFamily="ui-monospace, monospace">
            <text x={w * 0.25} y={inner + 15} textAnchor="middle">
              30°
            </text>
            <text x={w * 0.5} y={inner + 15} textAnchor="middle">
              0° · MERIDIANO
            </text>
            <text x={w * 0.75} y={inner + 15} textAnchor="middle">
              330°
            </text>
            <text x={w * 0.5} y={h - inner - 5} textAnchor="middle">
              180° · PLANISFÉRIO SERRA CLARA
            </text>
          </g>
        ) : null}

        {/* Cruzetas de latão nos 4 cantos da carta */}
        {[
          [inner, inner],
          [w - inner, inner],
          [inner, h - inner],
          [w - inner, h - inner],
        ].map(([cx, cy]) => (
          <g key={`cr-${cx}-${cy}`} stroke={BRASS} strokeOpacity="0.62" strokeWidth="1.2">
            <circle cx={cx} cy={cy} r={compact ? 2.5 : 3.5} fill={NIGHT} />
            <circle cx={cx} cy={cy} r="1.2" fill={BRASS} stroke="none" />
          </g>
        ))}
      </g>

      {/* Âncora inicial: anel de astrolábio e rosa dos ventos no topo, substituindo linha de chão */}
      <g transform={`translate(${roseX.toFixed(1)} ${roseY.toFixed(1)})`}>
        <circle
          r={compact ? 16 : 26}
          fill="#0c132b"
          fillOpacity="0.72"
          stroke={BRASS}
          strokeOpacity="0.62"
          strokeWidth="1.6"
        />
        <circle
          r={compact ? 11 : 19}
          fill="none"
          stroke={CELESTE}
          strokeOpacity="0.44"
          strokeWidth="1.1"
          strokeDasharray="3 4"
        />
        {/* Pontas da rosa dos ventos */}
        <path
          d={
            compact
              ? "M0 -14 L2.6 -2.6 L14 0 L2.6 2.6 L0 14 L-2.6 2.6 L-14 0 L-2.6 -2.6 Z"
              : "M0 -22 L3.8 -3.8 L22 0 L3.8 3.8 L0 22 L-3.8 3.8 L-22 0 L-3.8 -3.8 Z"
          }
          fill={BRASS}
          fillOpacity="0.76"
        />
        <path
          d={
            compact
              ? "M-8 -8 L0 -2 L8 -8 L2 0 L8 8 L0 2 L-8 8 L-2 0 Z"
              : "M-13 -13 L0 -3 L13 -13 L3 0 L13 13 L0 3 L-13 13 L-3 0 Z"
          }
          fill={CELESTE}
          fillOpacity="0.5"
        />
        <circle r={compact ? 2.2 : 3.2} fill={STAR} />
      </g>

      {/* Silhueta discreta da cúpula do observatório no canto inferior direito olhando para a carta */}
      <g
        transform={`translate(${domeX.toFixed(1)} ${domeY.toFixed(1)})`}
        opacity={compact ? 0.55 : 0.72}
      >
        {/* Feixe suave de observação subindo para o centro da carta */}
        <path
          d={
            compact
              ? "M-6 -14 L-38 -56 L-18 -64 L-1 -16 Z"
              : "M-10 -22 L-84 -116 L-44 -132 L-2 -24 Z"
          }
          fill={CELESTE}
          fillOpacity="0.09"
        />
        <path
          d={compact ? "M-16 0 A16 16 0 0 1 16 0 Z" : "M-26 0 A26 26 0 0 1 26 0 Z"}
          fill="#152042"
          stroke={BRASS}
          strokeOpacity="0.52"
          strokeWidth="1.4"
        />
        <path
          d={compact ? "M-9 -12 L-16 -20" : "M-14 -18 L-26 -30"}
          stroke={BRASS}
          strokeWidth={compact ? 2.2 : 3.2}
          strokeLinecap="round"
        />
        <rect
          x={compact ? -18 : -28}
          y="-1"
          width={compact ? 36 : 56}
          height={compact ? 4 : 5}
          rx="1.5"
          fill={BRASS}
          fillOpacity="0.65"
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

      {/* Arco orbital de entrada ligando o anel do astrolábio ao nó 0 */}
      <path
        d={`M${roseX.toFixed(1)} ${(roseY + (compact ? 16 : 26)).toFixed(1)} Q${(roseX + (wide ? 12 : 6)).toFixed(1)} ${((roseY + p0.y) * 0.54).toFixed(1)} ${p0.x.toFixed(1)} ${p0.y.toFixed(1)}`}
        fill="none"
        stroke={BRASS}
        strokeWidth={wide ? 2.2 : 1.8}
        strokeOpacity="0.68"
        strokeDasharray="6 5"
        strokeLinecap="round"
      />

      {/* Arcos orbitais elípticos ligando as 13 cartas celestes (reforçados em azul-prata e latão) */}
      {geo.links.map((link, i) => {
        const d = toD(link);
        const on = walked(i, p);
        return (
          <g key={`${link.from.x}:${link.from.y}`} fill="none" strokeLinecap="round">
            <path d={d} stroke="#050812" strokeWidth={wide ? 11 : 8} strokeOpacity="0.62" />
            <path
              d={d}
              stroke={on ? "#b8ceff" : "#89a4e6"}
              strokeWidth={on ? 3.5 : 2.4}
              strokeDasharray={on ? undefined : "7 6"}
              strokeOpacity={on ? 0.96 : 0.82}
            />
            <path
              d={d}
              stroke={BRASS}
              strokeWidth={on ? 1.4 : 0.9}
              strokeOpacity={on ? 0.82 : 0.42}
              strokeDasharray={on ? "2 9" : "7 6"}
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
    size: { largo: 122, coluna: 92, compacto: 76 },
    top: {
      largo: HORIZON.largo + 52,
      coluna: HORIZON.coluna + 34,
      compacto: HORIZON.compacto + 16,
    },
    bottom: { largo: 64, coluna: 48, compacto: 28 },
    groupGap: { largo: 92, coluna: 68, compacto: 34 },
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
