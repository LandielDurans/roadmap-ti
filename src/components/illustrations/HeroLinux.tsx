// Ilustração original da área Linux: um iceberg à noite. Em cima, a parte que todo mundo vê (o
// terminal); embaixo d'água, as camadas que o administrador aprende a sustentar.
// O texto é decorativo; a descrição está no <desc>.

const WATER = 176;

/** Facetas do gelo fora d'água, da mais escura para a mais clara. */
const TIP: { d: string; fill: string }[] = [
  { d: "M178 176 L214 118 L246 176 Z", fill: "#5b7fb0" },
  { d: "M214 118 L262 70 L246 176 Z", fill: "#86a9d3" },
  { d: "M262 70 L292 46 L300 176 L246 176 Z", fill: "#dcecff" },
  { d: "M292 46 L334 92 L300 176 Z", fill: "#a9c8ea" },
  { d: "M334 92 L372 126 L300 176 Z", fill: "#7698c4" },
  { d: "M372 126 L402 176 L300 176 Z", fill: "#4c6d9b" },
];

/** Camadas submersas: cada uma sustenta a de cima. */
const LAYERS: { label: string; d: string; fill: string; y: number }[] = [
  {
    label: "serviços",
    d: `M150 ${WATER} L428 ${WATER} L444 218 L434 236 L136 236 L132 208 Z`,
    fill: "#2f5487",
    y: 212,
  },
  { label: "rede e discos", d: "M136 236 L434 236 L420 296 L166 296 Z", fill: "#24426e", y: 272 },
  { label: "permissões", d: "M166 296 L420 296 L392 354 L212 354 Z", fill: "#1b3358", y: 331 },
  { label: "kernel", d: "M212 354 L392 354 L334 416 L272 422 Z", fill: "#142643", y: 380 },
];

const STARS: [number, number, number][] = [
  [28, 128, 1.4],
  [58, 34, 1.8],
  [112, 74, 1.2],
  [152, 26, 1.5],
  [206, 52, 1.1],
  [364, 30, 1.4],
  [418, 66, 1.8],
  [452, 22, 1.2],
  [498, 104, 1.5],
  [532, 46, 1.3],
];

export function HeroLinux({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="hl-title hl-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="hl-title">Iceberg numa noite glacial, com um abrigo aceso no topo</title>
      <desc id="hl-desc">
        Sob uma aurora, um iceberg tem uma barraca amarela acesa e um terminal ao lado. Embaixo
        d'água, a parte maior aparece em camadas: serviços, rede e discos, permissões e kernel. Uma
        linha amarela liga todas elas ao topo.
      </desc>
      <defs>
        <linearGradient id="hl-aurora" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#5eead4" stopOpacity="0" />
          <stop offset="0.35" stopColor="#5eead4" stopOpacity="0.5" />
          <stop offset="0.7" stopColor="#7dd3fc" stopOpacity="0.38" />
          <stop offset="1" stopColor="#7dd3fc" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="hl-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#16345f" stopOpacity="0.85" />
          <stop offset="1" stopColor="#0a1428" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="hl-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fde047" stopOpacity="0.55" />
          <stop offset="1" stopColor="#facc15" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="hl-fade" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fff" stopOpacity="0" />
          <stop offset="0.16" stopColor="#fff" />
          <stop offset="0.84" stopColor="#fff" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </linearGradient>
        <mask id="hl-shore">
          <rect width="560" height="440" fill="url(#hl-fade)" />
        </mask>
      </defs>

      <g fill="none" stroke="url(#hl-aurora)" strokeLinecap="round">
        <path
          className="float-b"
          d="M-10 92 C90 20 190 120 300 60 S480 10 570 74"
          strokeWidth="34"
        />
        <path
          className="float-a"
          d="M-10 60 C110 108 200 10 330 34 S500 96 570 30"
          strokeWidth="16"
          strokeOpacity="0.8"
        />
      </g>
      {STARS.map(([x, y, r]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r={r} fill="#e6f1ff" />
      ))}

      {/* mar */}
      <rect x="0" y={WATER} width="560" height="264" fill="url(#hl-sea)" mask="url(#hl-shore)" />

      {/* camadas submersas */}
      {LAYERS.map((l) => (
        <path key={l.label} d={l.d} fill={l.fill} stroke="#8fb8e8" strokeOpacity="0.45" />
      ))}
      <path
        d="M150 176 L132 208 L136 236 L166 296 L212 354 L246 236 Z"
        fill="#fff"
        opacity="0.05"
      />

      {/* ponta */}
      {TIP.map((f) => (
        <path key={f.d} d={f.d} fill={f.fill} />
      ))}

      {/* placas de gelo e linha d'água */}
      <path d="M22 176 L46 166 L104 168 L122 176 L98 186 L40 187 Z" fill="#7fa3cf" />
      <path d="M22 176 L46 166 L104 168 L122 176 Z" fill="#c9dff7" />
      <path d="M446 178 L464 169 L520 168 L540 177 L516 187 L462 188 Z" fill="#7fa3cf" />
      <path d="M446 178 L464 169 L520 168 L540 177 Z" fill="#c9dff7" />
      <path
        d="M0 176 H22 M122 176 H150 M402 176 H446 M540 177 H560"
        stroke="#a9c8ea"
        strokeOpacity="0.7"
        strokeWidth="2"
      />
      <path
        d="M448 200 h54 M462 210 h30 M58 200 h44 M66 210 h22"
        stroke="#fde047"
        strokeOpacity="0.4"
        strokeWidth="2"
        strokeLinecap="round"
      />

      {/* abrigo aceso */}
      <circle cx="290" cy="124" r="66" fill="url(#hl-lamp)" />
      <path d="M258 146 L288 100 L322 146 Z" fill="#facc15" />
      <path d="M288 100 L322 146 L300 146 Z" fill="#eab308" />
      <path d="M288 112 L276 146 L298 146 Z" fill="#33260a" />
      <path d="M288 100 L288 90" stroke="#fef9c3" strokeWidth="2.5" strokeLinecap="round" />

      {/* a linha que liga o topo ao fundo */}
      <path d="M288 146 V394" stroke="#33260a" strokeOpacity="0.6" strokeWidth="6" />
      <path
        className="wire-flow"
        d="M288 146 V394"
        stroke="#facc15"
        strokeWidth="3"
        strokeDasharray="8 4"
      />
      {LAYERS.map((l) => (
        <g key={l.label}>
          <circle cx="288" cy={l.y - 5} r="8" fill="#0b1326" stroke="#facc15" strokeWidth="3" />
          <text x="306" y={l.y} fill="#f1f6ff" fontSize="14" fontFamily="ui-monospace, monospace">
            {l.label}
          </text>
        </g>
      ))}

      {/* terminal */}
      <g className="float-a">
        <rect x="14" y="58" width="176" height="78" rx="8" fill="#0b1326" stroke="#facc15" />
        <path d="M14 78 H190" stroke="#facc15" strokeOpacity="0.45" />
        <circle cx="28" cy="68" r="3.5" fill="#facc15" />
        <circle cx="40" cy="68" r="3.5" fill="#7dd3fc" />
        <g fontSize="14" fontFamily="ui-monospace, monospace">
          <text x="26" y="100" fill="#fde047">
            $ <tspan fill="#f1f6ff">whoami</tspan>
          </text>
          <text x="26" y="122" fill="#a9c8ea">
            admin
          </text>
        </g>
        <rect x="74" y="111" width="8" height="14" fill="#facc15" />
      </g>
    </svg>
  );
}
