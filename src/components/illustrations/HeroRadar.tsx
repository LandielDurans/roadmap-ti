// Ilustração original da área Cibersegurança: radar de um centro de operações, com a rede
// monitorada e um único alerta em vermelho. O texto é decorativo; a descrição está no <desc>.

const CX = 300;
const CY = 215;
const R = 176;
const polar = (deg: number, r: number): [number, number] => [
  CX + r * Math.cos((deg * Math.PI) / 180),
  CY + r * Math.sin((deg * Math.PI) / 180),
];
const pt = ([x, y]: [number, number]) => `${x.toFixed(1)} ${y.toFixed(1)}`;

/** Fatias do feixe, da mais forte para a mais fraca (rastro). */
const SWEEP = Array.from({ length: 9 }, (_, i) => {
  const a = -20 - i * 8;
  return {
    d: `M${CX} ${CY} L${pt(polar(a, R))} A${R} ${R} 0 0 0 ${pt(polar(a - 8.4, R))} Z`,
    opacity: 0.4 - i * 0.042,
  };
});
const TICKS = Array.from({ length: 72 }, (_, i) => {
  const long = i % 6 === 0;
  return {
    key: i,
    d: `M${pt(polar(i * 5, R + 4))} L${pt(polar(i * 5, R + (long ? 14 : 9)))}`,
    long,
  };
});

const HOSTS: { id: string; x: number; y: number }[] = [
  { id: "fw", x: 300, y: 215 },
  { id: "web", x: 214, y: 168 },
  { id: "db", x: 196, y: 262 },
  { id: "ad", x: 318, y: 316 },
  { id: "vpn", x: 402, y: 262 },
  { id: "pc", x: 372, y: 134 },
];

function Panel({
  x,
  y,
  w,
  color,
  text,
}: {
  x: number;
  y: number;
  w: number;
  color: string;
  text: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="38" fill="#0b150f" stroke={color} strokeOpacity="0.75" />
      <rect x={x} y={y} width="5" height="38" fill={color} />
      <text x={x + 18} y={y + 24} fill="#eaf6ee" fontSize="14" fontFamily="ui-monospace, monospace">
        {text}
      </text>
    </g>
  );
}

export function HeroRadar({ className = "" }: { className?: string }) {
  const alert = HOSTS[5] as { x: number; y: number };
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="hr-title hr-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="hr-title">Radar de um centro de operações de segurança</title>
      <desc id="hr-desc">
        Um radar verde varre uma rede com firewall, servidor web, banco de dados, diretório e VPN.
        Um único equipamento está marcado em vermelho, com o alerta da técnica T1059. Os painéis em
        volta mostram escopo autorizado, logs coletados e equipamento isolado.
      </desc>
      <defs>
        <radialGradient id="hr-disc" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#14532d" stopOpacity="0.75" />
          <stop offset="1" stopColor="#071009" stopOpacity="0.95" />
        </radialGradient>
        <radialGradient id="hr-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0.8" stopColor="#22c55e" stopOpacity="0.24" />
          <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
        </radialGradient>
      </defs>

      <circle cx={CX} cy={CY} r="214" fill="url(#hr-glow)" />
      <circle cx={CX} cy={CY} r={R} fill="url(#hr-disc)" stroke="#22c55e" strokeWidth="2" />
      <g fill="none" stroke="#4ade80" strokeOpacity="0.4">
        <circle cx={CX} cy={CY} r={R * 0.33} />
        <circle cx={CX} cy={CY} r={R * 0.66} />
        <path d={`M${CX - R} ${CY} H${CX + R} M${CX} ${CY - R} V${CY + R}`} />
      </g>
      {TICKS.map((t) => (
        <path
          key={t.key}
          d={t.d}
          stroke="#4ade80"
          strokeOpacity={t.long ? 0.9 : 0.45}
          strokeWidth={t.long ? 2 : 1}
        />
      ))}

      <g className="sweep">
        {SWEEP.map((s) => (
          <path key={s.d} d={s.d} fill="#4ade80" fillOpacity={s.opacity} />
        ))}
        <path d={`M${CX} ${CY} L${pt(polar(-20, R))}`} stroke="#bbf7d0" strokeWidth="2.5" />
      </g>

      {/* rede monitorada */}
      <g stroke="#86efac" strokeOpacity="0.75" strokeWidth="1.5">
        {HOSTS.slice(1).map((h) => (
          <line key={h.id} x1={CX} y1={CY} x2={h.x} y2={h.y} />
        ))}
      </g>
      {HOSTS.slice(0, 5).map((h, i) => (
        <rect
          key={h.id}
          x={h.x - (i === 0 ? 13 : 9)}
          y={h.y - (i === 0 ? 13 : 9)}
          width={i === 0 ? 26 : 18}
          height={i === 0 ? 26 : 18}
          fill={i === 0 ? "#22c55e" : "#0b150f"}
          stroke="#bbf7d0"
          strokeWidth="2"
        />
      ))}

      {/* alerta */}
      <g>
        <circle cx={alert.x} cy={alert.y} r="21" fill="#ef4444" fillOpacity="0.25" />
        <rect x={alert.x - 9} y={alert.y - 9} width="18" height="18" fill="#ef4444" />
        <path
          d={`M${alert.x - 25} ${alert.y - 13} v-12 h12 M${alert.x + 13} ${alert.y - 25} h12 v12 M${alert.x + 25} ${alert.y + 13} v12 h-12 M${alert.x - 13} ${alert.y + 25} h-12 v-12`}
          fill="none"
          stroke="#f87171"
          strokeWidth="3"
        />
        <path d={`M${alert.x + 25} ${alert.y - 25} L424 64`} stroke="#f87171" strokeWidth="2" />
      </g>

      <g className="float-a">
        <Panel x={396} y={28} w={150} color="#f87171" text="ALERTA T1059" />
      </g>
      <g className="float-b">
        <Panel x={14} y={48} w={184} color="#22c55e" text="escopo: autorizado" />
      </g>
      <g className="float-a">
        <Panel x={14} y={364} w={158} color="#22c55e" text="logs: coletados" />
      </g>
      <g className="float-b">
        <Panel x={386} y={378} w={160} color="#fbbf24" text="host: isolado" />
      </g>
    </svg>
  );
}
