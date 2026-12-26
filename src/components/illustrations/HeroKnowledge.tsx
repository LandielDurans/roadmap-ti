// Ilustração original da área IA: trechos de um documento viram nós de um grafo de conhecimento,
// e a resposta cita a fonte. O texto é decorativo; a descrição está no <desc>.

interface GraphNode {
  id: string;
  x: number;
  y: number;
  r: number;
  label: string;
  hot?: boolean;
}

const NODES: GraphNode[] = [
  { id: "cliente", x: 306, y: 92, r: 22, label: "Cliente" },
  { id: "contrato", x: 424, y: 60, r: 28, label: "Contrato", hot: true },
  { id: "prazo", x: 512, y: 158, r: 20, label: "Prazo" },
  { id: "clausula", x: 398, y: 196, r: 30, label: "Cláusula 7", hot: true },
  { id: "multa", x: 300, y: 262, r: 24, label: "Multa", hot: true },
  { id: "aditivo", x: 490, y: 288, r: 22, label: "Aditivo" },
];
const EDGES: [string, string][] = [
  ["cliente", "contrato"],
  ["contrato", "prazo"],
  ["contrato", "clausula"],
  ["clausula", "prazo"],
  ["clausula", "multa"],
  ["clausula", "aditivo"],
  ["cliente", "clausula"],
  ["aditivo", "prazo"],
];
/** Trechos destacados do documento e o nó que cada um alimenta. */
const CHUNKS: { y: number; color: string; to: string }[] = [
  { y: 112, color: "#22d3ee", to: "cliente" },
  { y: 172, color: "#818cf8", to: "clausula" },
  { y: 232, color: "#c4b5fd", to: "multa" },
];

const byId = new Map(NODES.map((n) => [n.id, n]));

export function HeroKnowledge({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="hk-title hk-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="hk-title">Documento transformado em grafo de conhecimento</title>
      <desc id="hk-desc">
        Três trechos destacados de um documento alimentam nós de um grafo com cliente, contrato,
        cláusula, prazo, multa e aditivo. O caminho contrato, cláusula e multa está aceso e leva a
        uma resposta que cita o arquivo e a página de origem.
      </desc>
      <defs>
        <linearGradient id="hk-brand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#22d3ee" />
          <stop offset="0.55" stopColor="#818cf8" />
          <stop offset="1" stopColor="#c4b5fd" />
        </linearGradient>
        <linearGradient id="hk-page" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1a2a40" />
          <stop offset="1" stopColor="#0f1b2c" />
        </linearGradient>
        <radialGradient id="hk-node" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#a5f3fc" />
          <stop offset="0.45" stopColor="#22d3ee" />
          <stop offset="1" stopColor="#164e63" />
        </radialGradient>
        <radialGradient id="hk-dim" cx="0.35" cy="0.3" r="0.8">
          <stop offset="0" stopColor="#c7d2fe" />
          <stop offset="0.45" stopColor="#6366f1" />
          <stop offset="1" stopColor="#252a63" />
        </radialGradient>
        <radialGradient id="hk-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#6366f1" stopOpacity="0.38" />
          <stop offset="1" stopColor="#6366f1" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="378" cy="186" rx="180" ry="184" fill="url(#hk-glow)" />

      {/* documento */}
      <g className="float-b">
        <path
          d="M42 40 h118 l40 40 v220 a10 10 0 0 1 -10 10 h-148 a10 10 0 0 1 -10 -10 v-250 a10 10 0 0 1 10 -10 z"
          fill="url(#hk-page)"
          stroke="#7dd3fc"
          strokeOpacity="0.55"
        />
        <path
          d="M160 40 v30 a10 10 0 0 0 10 10 h30 z"
          fill="#2a4060"
          stroke="#7dd3fc"
          strokeOpacity="0.55"
        />
        <g stroke="#6d86a3" strokeWidth="5" strokeLinecap="round">
          <path d="M52 66 H128" />
          <path d="M52 86 H142" />
          <path d="M52 142 H180" />
          <path d="M52 202 H172" />
          <path d="M52 262 H180" />
          <path d="M52 282 H132" />
        </g>
        {CHUNKS.map((c) => (
          <g key={c.to}>
            <rect
              x="44"
              y={c.y - 14}
              width="144"
              height="30"
              rx="6"
              fill={c.color}
              fillOpacity="0.2"
              stroke={c.color}
            />
            <path
              d={`M54 ${c.y - 4} H176 M54 ${c.y + 7} H140`}
              stroke={c.color}
              strokeWidth="4"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>

      {/* trechos → nós */}
      {CHUNKS.map((c) => {
        const n = byId.get(c.to);
        if (!n) return null;
        const end = n.x - n.r - 4;
        return (
          <path
            key={c.to}
            d={`M190 ${c.y} C 235 ${c.y}, ${end - 50} ${n.y}, ${end} ${n.y}`}
            fill="none"
            stroke={c.color}
            strokeWidth="2.5"
            strokeDasharray="3 9"
            strokeLinecap="round"
            className="wire-flow"
          />
        );
      })}

      {/* arestas */}
      {EDGES.map(([a, b]) => {
        const p = byId.get(a);
        const q = byId.get(b);
        if (!p || !q) return null;
        const hot = p.hot && q.hot;
        return (
          <line
            key={`${a}-${b}`}
            x1={p.x}
            y1={p.y}
            x2={q.x}
            y2={q.y}
            stroke={hot ? "url(#hk-brand)" : "#5b7aa0"}
            strokeWidth={hot ? 5 : 2}
            strokeOpacity={hot ? 1 : 0.7}
          />
        );
      })}

      {/* nós */}
      {NODES.map((n) => (
        <g key={n.id}>
          {n.hot ? (
            <circle cx={n.x} cy={n.y} r={n.r + 8} fill="#22d3ee" fillOpacity="0.16" />
          ) : null}
          <circle
            cx={n.x}
            cy={n.y}
            r={n.r}
            fill={n.hot ? "url(#hk-node)" : "url(#hk-dim)"}
            stroke={n.hot ? "#cffafe" : "#a5b4fc"}
            strokeWidth="1.5"
          />
          <text
            x={n.x}
            y={n.y + n.r + 22}
            textAnchor="middle"
            fill="#eef5fb"
            fontSize="14.5"
            fontWeight="600"
            stroke="#0b1420"
            strokeWidth="4"
            paintOrder="stroke"
          >
            {n.label}
          </text>
        </g>
      ))}

      {/* resposta com fonte */}
      <path
        d="M300 312 V346"
        stroke="#c4b5fd"
        strokeWidth="2.5"
        strokeDasharray="3 9"
        strokeLinecap="round"
        className="wire-flow"
      />
      <g className="float-a">
        <rect
          x="60"
          y="350"
          width="440"
          height="74"
          rx="18"
          fill="#111d2e"
          stroke="url(#hk-brand)"
          strokeWidth="1.5"
        />
        <circle cx="92" cy="387" r="13" fill="url(#hk-node)" />
        <text x="118" y="381" fill="#eef5fb" fontSize="16" fontWeight="600">
          A multa vem da cláusula 7.
        </text>
        <text x="118" y="406" fill="#67e8f9" fontSize="14" fontFamily="ui-monospace, monospace">
          [1] contrato.pdf, página 12
        </text>
      </g>
    </svg>
  );
}
