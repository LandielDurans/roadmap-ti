// Ilustração principal de IA e ciência de dados: Observatório Celeste de Instrumentos.
// Cúpula aberta sobre o horizonte noturno da serra, luneta de latão apontando para o céu índigo,
// feixe suave em azul-celeste, anel graduado de astrolábio e nuvem de estrelas atravessada por
// uma curva de ajuste suave (homenagem a Gauss e aos mínimos quadrados).

const STARS: readonly { x: number; y: number; r: number; o: number }[] = [
  { x: 46, y: 52, r: 1.4, o: 0.7 },
  { x: 92, y: 34, r: 1.1, o: 0.5 },
  { x: 138, y: 78, r: 1.6, o: 0.8 },
  { x: 186, y: 42, r: 1.2, o: 0.55 },
  { x: 244, y: 60, r: 1.5, o: 0.75 },
  { x: 310, y: 38, r: 1.3, o: 0.6 },
  { x: 488, y: 48, r: 1.6, o: 0.82 },
  { x: 520, y: 92, r: 1.2, o: 0.5 },
  { x: 74, y: 142, r: 1.1, o: 0.45 },
  { x: 504, y: 186, r: 1.4, o: 0.65 },
  { x: 454, y: 244, r: 1.2, o: 0.5 },
  { x: 60, y: 214, r: 1.3, o: 0.55 },
];

/** Pontos observados ao longo da curva de ajuste celeste (dispersão + regressão). */
const SCATTER: readonly { x: number; y: number; gold?: boolean }[] = [
  { x: 256, y: 176 },
  { x: 282, y: 158, gold: true },
  { x: 308, y: 162 },
  { x: 334, y: 132 },
  { x: 360, y: 126, gold: true },
  { x: 386, y: 138 },
  { x: 412, y: 102 },
  { x: 438, y: 108, gold: true },
  { x: 468, y: 82 },
];

const TICKS = Array.from({ length: 24 }, (_, i) => i * 15);

export function Hero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="dt-hero-title dt-hero-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="dt-hero-title">Observatório Celeste de Instrumentos sob o céu noturno</title>
      <desc id="dt-hero-desc">
        Sobre uma serra noturna em índigo profundo, uma cúpula de observatório abre sua fenda para o
        céu estrelado. Uma luneta de latão projeta um feixe suave azul-celeste em direção a um anel
        de astrolábio e a uma nuvem de estrelas atravessada por uma curva de ajuste.
      </desc>
      <defs>
        <linearGradient id="dt-hero-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#080b16" />
          <stop offset="0.65" stopColor="#0f1730" />
          <stop offset="1" stopColor="#162144" />
        </linearGradient>
        <linearGradient id="dt-hero-beam" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="#9eb7fa" stopOpacity="0.34" />
          <stop offset="0.55" stopColor="#9eb7fa" stopOpacity="0.12" />
          <stop offset="1" stopColor="#9eb7fa" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="dt-hero-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0" stopColor="#9eb7fa" stopOpacity="0.38" />
          <stop offset="1" stopColor="#9eb7fa" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="dt-hero-dome" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#263566" />
          <stop offset="1" stopColor="#131b38" />
        </linearGradient>
        <linearGradient id="dt-hero-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f2d68b" />
          <stop offset="1" stopColor="#b0873b" />
        </linearGradient>
      </defs>

      {/* Céu noturno índigo */}
      <rect width="560" height="440" rx="16" fill="url(#dt-hero-sky)" />

      {/* Estrelas de fundo */}
      <g fill="#edf2ff">
        {STARS.map((s) => (
          <circle key={`${s.x}-${s.y}`} cx={s.x} cy={s.y} r={s.r} opacity={s.o} />
        ))}
      </g>

      {/* Anel graduado de astrolábio ao fundo */}
      <g transform="translate(362 152)" fill="none">
        <circle r="118" stroke="#9eb7fa" strokeOpacity="0.18" strokeWidth="1.4" />
        <circle
          r="96"
          stroke="#e8c574"
          strokeOpacity="0.22"
          strokeWidth="1.2"
          strokeDasharray="5 7"
        />
        <circle r="66" stroke="#9eb7fa" strokeOpacity="0.14" strokeWidth="1" />
        <path d="M-128 0 H128 M0 -128 V128" stroke="#9eb7fa" strokeOpacity="0.12" strokeWidth="1" />
        {TICKS.map((deg) => (
          <line
            key={deg}
            x1="0"
            y1="-118"
            x2="0"
            y2={deg % 45 === 0 ? "-108" : "-113"}
            stroke={deg % 45 === 0 ? "#e8c574" : "#9eb7fa"}
            strokeOpacity={deg % 45 === 0 ? 0.55 : 0.28}
            strokeWidth={deg % 45 === 0 ? 1.6 : 1}
            transform={`rotate(${deg})`}
          />
        ))}
      </g>

      {/* Feixe suave saindo da fenda da cúpula */}
      <path
        className="dt-beam-sway"
        d="M214 252 L442 36 L526 146 L232 278 Z"
        fill="url(#dt-hero-beam)"
      />

      {/* Banda de incerteza + curva de ajuste sobre a nuvem de estrelas */}
      <path
        d="M248 188 Q348 148 476 70 L476 102 Q352 172 248 206 Z"
        fill="#9eb7fa"
        fillOpacity="0.09"
      />
      <path
        d="M248 196 Q350 158 476 84"
        fill="none"
        stroke="#9eb7fa"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
      {SCATTER.map((pt) => (
        <g key={`${pt.x}-${pt.y}`}>
          <circle
            cx={pt.x}
            cy={pt.y}
            r={pt.gold ? 4.4 : 3.2}
            fill={pt.gold ? "#e8c574" : "#edf2ff"}
          />
          {pt.gold ? <circle cx={pt.x} cy={pt.y} r="9" fill="#e8c574" fillOpacity="0.22" /> : null}
        </g>
      ))}

      {/* Serra ao fundo (horizonte da Rede Serra Clara) */}
      <path d="M0 344 Q88 308 176 328 T362 322 T560 338 L560 440 L0 440 Z" fill="#0d1326" />
      <path d="M0 366 Q126 336 254 358 T560 352 L560 440 L0 440 Z" fill="#080b16" />
      <path
        d="M0 366 Q126 336 254 358 T560 352"
        fill="none"
        stroke="#9eb7fa"
        strokeOpacity="0.22"
        strokeWidth="1.4"
      />

      {/* Brilho atrás da cúpula */}
      <circle cx="176" cy="296" r="88" fill="url(#dt-hero-glow)" className="dt-glow-pulse" />

      {/* Base cilíndrica do observatório */}
      <rect
        x="104"
        y="302"
        width="144"
        height="72"
        rx="8"
        fill="#131a32"
        stroke="#36487d"
        strokeWidth="2"
      />
      {/* Aros de latão na base */}
      <path d="M104 316 H248 M104 354 H248" stroke="#e8c574" strokeOpacity="0.55" strokeWidth="2" />
      {/* Janelas iluminadas do observatório */}
      <rect x="132" y="328" width="16" height="18" rx="8" fill="#e8c574" fillOpacity="0.85" />
      <rect x="168" y="326" width="16" height="22" rx="8" fill="#9eb7fa" fillOpacity="0.82" />
      <rect x="204" y="328" width="16" height="18" rx="8" fill="#e8c574" fillOpacity="0.7" />

      {/* Cúpula hemisférica com fenda aberta */}
      <path
        d="M100 302 A76 76 0 0 1 252 302 Z"
        fill="url(#dt-hero-dome)"
        stroke="#9eb7fa"
        strokeOpacity="0.5"
        strokeWidth="2"
      />
      {/* Fenda escura da cúpula */}
      <path
        d="M174 226 C198 228 218 248 224 278 L196 294 C192 268 182 246 168 232 Z"
        fill="#080b16"
        stroke="#e8c574"
        strokeWidth="1.6"
      />
      {/* Anel giratório da cúpula */}
      <rect x="96" y="297" width="160" height="9" rx="4.5" fill="url(#dt-hero-brass)" />

      {/* Luneta de latão saindo pela fenda */}
      <g transform="translate(206 264) rotate(-38)">
        <rect
          x="-12"
          y="-7"
          width="68"
          height="14"
          rx="4"
          fill="url(#dt-hero-brass)"
          stroke="#7c5e24"
          strokeWidth="1.4"
        />
        <rect
          x="48"
          y="-9.5"
          width="14"
          height="19"
          rx="3"
          fill="#e8c574"
          stroke="#7c5e24"
          strokeWidth="1.4"
        />
        <ellipse cx="62" cy="0" rx="2.5" ry="7.5" fill="#c4d5ff" />
        <path d="M12 -7 V7 M32 -7 V7" stroke="#7c5e24" strokeWidth="1.4" />
      </g>

      {/* Placa de coordenadas celestes no canto inferior direito */}
      <g transform="translate(314 374)">
        <rect
          width="214"
          height="40"
          rx="10"
          fill="#101730"
          stroke="#9eb7fa"
          strokeOpacity="0.34"
          strokeWidth="1.4"
        />
        <circle cx="20" cy="20" r="5" fill="#e8c574" />
        <text
          x="36"
          y="25"
          fill="#edf2ff"
          fontSize="13"
          fontFamily="ui-monospace, monospace"
          fontWeight="600"
        >
          RA 18h · R² 0.94
        </text>
      </g>
    </svg>
  );
}
