// Ilustração principal de Engenharia de dados: A Colônia das Saúvas.
// Corte transversal arquitetônico minimalista de galerias subterrâneas: folhas geométricas entram
// por dutos de captação na superfície e descem por três camadas horizontais (bruto, filtrado e
// catalogado) até câmaras numeradas acesas em verde-esmeralda.

const LAYERS = [
  { num: "01", name: "bruto", y: 158, fill: "#1f1a15", glow: 0.24, cx: 154 },
  { num: "02", name: "filtrado", y: 256, fill: "#1a1511", glow: 0.42, cx: 294 },
  { num: "03", name: "catalogado", y: 354, fill: "#14100d", glow: 0.65, cx: 432 },
] as const;

const LEAVES: { x: number; y: number; rot: number; tone: string }[] = [
  { x: 112, y: 42, rot: -18, tone: "#66dfa9" },
  { x: 174, y: 32, rot: 14, tone: "#35b37e" },
  { x: 268, y: 48, rot: -10, tone: "#35b37e" },
  { x: 344, y: 34, rot: 22, tone: "#66dfa9" },
  { x: 426, y: 44, rot: -14, tone: "#35b37e" },
];

export function Hero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="ed-hero-title ed-hero-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="ed-hero-title">
        Corte transversal das galerias subterrâneas da Colônia das Saúvas
      </title>
      <desc id="ed-hero-desc">
        Na superfície, folhas estilizadas entram por dutos inclinados de captação. Abaixo do solo,
        três camadas horizontais de terra compactada — bruto, filtrado e catalogado — brilham em
        gradientes de verde-esmeralda até câmaras circulares numeradas de 01 a 03.
      </desc>
      <defs>
        <linearGradient id="ed-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1b1612" />
          <stop offset="1" stopColor="#261e17" />
        </linearGradient>
        <linearGradient id="ed-band-1" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#35b37e" stopOpacity="0.32" />
          <stop offset="0.55" stopColor="#35b37e" stopOpacity="0.14" />
          <stop offset="1" stopColor="#35b37e" stopOpacity="0.02" />
        </linearGradient>
        <linearGradient id="ed-band-2" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#35b37e" stopOpacity="0.08" />
          <stop offset="0.52" stopColor="#35b37e" stopOpacity="0.38" />
          <stop offset="1" stopColor="#66dfa9" stopOpacity="0.12" />
        </linearGradient>
        <linearGradient id="ed-band-3" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#35b37e" stopOpacity="0.06" />
          <stop offset="0.6" stopColor="#35b37e" stopOpacity="0.28" />
          <stop offset="1" stopColor="#66dfa9" stopOpacity="0.52" />
        </linearGradient>
        <radialGradient id="ed-chamber-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#66dfa9" stopOpacity="0.45" />
          <stop offset="1" stopColor="#35b37e" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Superfície */}
      <rect x="0" y="0" width="560" height="96" rx="14" fill="url(#ed-sky)" />
      <path d="M0 92 Q140 82 280 90 T560 88 L560 112 L0 112 Z" fill="#2b231c" />
      <path
        d="M0 92 Q140 82 280 90 T560 88"
        fill="none"
        stroke="#e7b963"
        strokeOpacity="0.42"
        strokeWidth="2"
      />

      {/* Estratos horizontais de terra e ardósia */}
      <rect x="0" y="108" width="560" height="98" fill={LAYERS[0].fill} />
      <rect x="0" y="206" width="560" height="98" fill={LAYERS[1].fill} />
      <rect x="0" y="304" width="560" height="136" rx="14" fill={LAYERS[2].fill} />

      {/* Faixas horizontais iluminadas em gradiente de esmeralda */}
      <rect x="24" y="142" width="512" height="32" rx="16" fill="url(#ed-band-1)" />
      <rect x="24" y="240" width="512" height="32" rx="16" fill="url(#ed-band-2)" />
      <rect x="24" y="338" width="512" height="32" rx="16" fill="url(#ed-band-3)" />

      {/* Linhas arquitetônicas de estrato */}
      <path d="M16 206 H544 M16 304 H544" stroke="#d6c6ae" strokeOpacity="0.16" strokeWidth="1.5" />

      {/* Dutos inclinados de captação da superfície e túneis entre níveis */}
      <g fill="none" stroke="#0d0a08" strokeWidth="18" strokeLinecap="round" strokeLinejoin="round">
        <path d="M126 84 L154 158" />
        <path d="M270 86 L230 158 L154 158" />
        <path d="M402 86 L360 158" />
        <path d="M154 158 L224 256 L294 256" />
        <path d="M294 256 L364 354 L432 354" />
      </g>
      <g fill="none" stroke="#35b37e" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
        <path d="M126 84 L154 158" strokeOpacity="0.78" />
        <path d="M270 86 L230 158 L154 158" strokeOpacity="0.62" />
        <path d="M402 86 L360 158" strokeOpacity="0.45" />
        <path d="M154 158 L224 256 L294 256" strokeOpacity="0.88" />
        <path d="M294 256 L364 354 L432 354" />
      </g>

      {/* Bocais de captação na superfície */}
      {[126, 270, 402].map((bx) => (
        <g key={bx} transform={`translate(${bx} 86)`}>
          <path
            d="M-16 2 L-10 -8 H10 L16 2 Z"
            fill="#4a3c2f"
            stroke="#e7b963"
            strokeOpacity="0.55"
          />
          <ellipse cy="2" rx="11" ry="3.5" fill="#0d0a08" />
        </g>
      ))}

      {/* Folhas geométricas entrando na superfície */}
      <g className="ed-leaf-drift">
        {LEAVES.map((l) => (
          <g key={`${l.x}-${l.y}`} transform={`translate(${l.x} ${l.y}) rotate(${l.rot})`}>
            <path d="M-14 0 L-4 -8 L14 -4 L6 8 L-8 7 Z" fill={l.tone} />
            <path d="M-11 0 H10" stroke="#113b29" strokeWidth="1.4" strokeLinecap="round" />
          </g>
        ))}
      </g>

      {/* Câmaras numeradas em cada camada */}
      {LAYERS.map((layer) => (
        <g key={layer.num}>
          <circle
            className="ed-glow-pulse"
            cx={layer.cx}
            cy={layer.y}
            r="46"
            fill="url(#ed-chamber-glow)"
            opacity={layer.glow + 0.3}
          />
          {/* Escoramento circular */}
          <circle
            cx={layer.cx}
            cy={layer.y}
            r="30"
            fill="#14100d"
            stroke="#b8834a"
            strokeWidth="3.2"
          />
          <circle
            cx={layer.cx}
            cy={layer.y}
            r="24"
            fill="#162e24"
            stroke="#35b37e"
            strokeWidth="2.4"
          />
          {/* Blocos estruturados internos (evolução da folha até dado catalogado) */}
          {layer.num === "01" ? (
            <path
              d={`M${layer.cx - 10} ${layer.y - 4} L${layer.cx} ${layer.y - 11} L${layer.cx + 12} ${layer.y - 2} L${layer.cx + 4} ${layer.y + 9} L${layer.cx - 9} ${layer.y + 7} Z`}
              fill="#35b37e"
            />
          ) : null}
          {layer.num === "02" ? (
            <g fill="#66dfa9">
              <rect x={layer.cx - 13} y={layer.y - 9} width="11" height="8" rx="2" />
              <rect x={layer.cx + 2} y={layer.y - 9} width="11" height="8" rx="2" fill="#35b37e" />
              <rect x={layer.cx - 13} y={layer.y + 2} width="26" height="7" rx="2" />
            </g>
          ) : null}
          {layer.num === "03" ? (
            <g>
              <rect
                x={layer.cx - 13}
                y={layer.y - 11}
                width="26"
                height="6"
                rx="2"
                fill="#66dfa9"
              />
              <rect x={layer.cx - 13} y={layer.y - 2} width="26" height="6" rx="2" fill="#35b37e" />
              <rect x={layer.cx - 13} y={layer.y + 7} width="26" height="5" rx="2" fill="#e7b963" />
            </g>
          ) : null}

          {/* Etiqueta arquitetônica da camada */}
          <text
            x="40"
            y={layer.y + 5}
            fill="#e7b963"
            fontSize="13"
            fontFamily="ui-monospace, monospace"
            fontWeight="600"
          >
            {layer.num}
          </text>
          <text
            x="66"
            y={layer.y + 5}
            fill="#f5f1ea"
            fontSize="14"
            fontFamily="ui-monospace, monospace"
          >
            {layer.name}
          </text>
        </g>
      ))}
    </svg>
  );
}
