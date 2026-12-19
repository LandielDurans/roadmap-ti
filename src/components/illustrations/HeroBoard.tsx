// Ilustração herói original (02 §6.3): placa de desenvolvimento isométrica com MCU QFN, trilhas,
// cristal, USB e header; osciloscópio com senoide e onda quadrada; cartões de vidro flutuantes.
// Sem texto essencial dentro do SVG; animações só sem reduced-motion (CSS).

/** Projeção isométrica de um ponto (u, v) do plano da placa, com altura h. */
function iso(u: number, v: number, h = 0): [number, number] {
  const cx = 270;
  const cy = 210;
  return [cx + (u - v) * 0.866, cy + (u + v) * 0.5 - h];
}
const pt = (p: [number, number]) => `${p[0].toFixed(1)},${p[1].toFixed(1)}`;
function quad(u0: number, v0: number, u1: number, v1: number, h = 0): string {
  return [iso(u0, v0, h), iso(u1, v0, h), iso(u1, v1, h), iso(u0, v1, h)].map(pt).join(" ");
}

function sinePath(x0: number, y0: number, w: number, amp: number, periods: number): string {
  const steps = 96;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const x = x0 + (w * i) / steps;
    const y = y0 - amp * Math.sin((i / steps) * periods * 2 * Math.PI);
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return d.trim();
}
function squarePath(x0: number, y0: number, w: number, amp: number, periods: number): string {
  const half = w / (periods * 2);
  let d = `M${x0} ${y0 + amp}`;
  let x = x0;
  for (let i = 0; i < periods * 2; i++) {
    const high = i % 2 === 0;
    const y = high ? y0 - amp : y0 + amp;
    d += ` L${x} ${y} L${(x + half).toFixed(1)} ${y}`;
    x += half;
  }
  return d;
}

const B = 150; // meia-largura da placa no plano
const T = 14; // espessura

export function HeroBoard({ className = "" }: { className?: string }) {
  const top = quad(-B, -B * 0.72, B, B * 0.72);
  const left = [iso(-B, B * 0.72), iso(B, B * 0.72), iso(B, B * 0.72, -T), iso(-B, B * 0.72, -T)]
    .map(pt)
    .join(" ");
  const right = [iso(B, -B * 0.72), iso(B, B * 0.72), iso(B, B * 0.72, -T), iso(B, -B * 0.72, -T)]
    .map(pt)
    .join(" ");

  // MCU QFN (corpo elevado)
  const m = 42;
  const mh = 10;
  const mcuTop = quad(-m, -m, m, m, mh);
  const mcuSideA = [iso(-m, m, mh), iso(m, m, mh), iso(m, m, 0), iso(-m, m, 0)].map(pt).join(" ");
  const mcuSideB = [iso(m, -m, mh), iso(m, m, mh), iso(m, m, 0), iso(m, -m, 0)].map(pt).join(" ");
  const pins: string[] = [];
  for (let i = -3; i <= 3; i++) {
    const s = i * 11;
    pins.push(quad(s - 3, m + 2, s + 3, m + 9, 1));
    pins.push(quad(m + 2, s - 3, m + 9, s + 3, 1));
    pins.push(quad(s - 3, -m - 9, s + 3, -m - 2, 1));
    pins.push(quad(-m - 9, s - 3, -m - 2, s + 3, 1));
  }

  // Trilhas (em direções isométricas)
  const traces: [number, number][][] = [
    [
      [-m - 9, -22],
      [-90, -22],
      [-90, -70],
      [-128, -70],
    ],
    [
      [-m - 9, 0],
      [-128, 0],
    ],
    [
      [-m - 9, 22],
      [-80, 22],
      [-80, 60],
      [-118, 60],
    ],
    [
      [0, m + 9],
      [0, 84],
      [40, 84],
    ],
    [
      [22, m + 9],
      [22, 70],
      [95, 70],
      [95, 96],
    ],
    [
      [m + 9, -11],
      [100, -11],
      [100, -60],
      [126, -60],
    ],
    [
      [m + 9, 11],
      [118, 11],
    ],
    [
      [-22, -m - 9],
      [-22, -88],
      [30, -88],
    ],
    [
      [11, -m - 9],
      [11, -70],
      [70, -70],
      [70, -96],
    ],
  ];
  const tracePaths = traces.map((t) => `M${t.map((p) => pt(iso(p[0], p[1], 0.5))).join(" L")}`);
  const vias = traces.map((t) => iso(...(t[t.length - 1] as [number, number]), 0.5));

  // Header de pinos (fundo direito)
  const header: string[] = [];
  for (let i = 0; i < 10; i++) {
    const u = -90 + i * 18;
    header.push(quad(u - 5, -B * 0.72 + 10, u + 5, -B * 0.72 + 20, 6));
  }

  // Cristal
  const xtal = quad(-70, 30, -52, 48, 5);
  // USB
  const usbTop = quad(-B - 6, -16, -B + 26, 16, 12);
  const usbFront = [
    iso(-B - 6, 16, 12),
    iso(-B - 6, -16, 12),
    iso(-B - 6, -16, 0),
    iso(-B - 6, 16, 0),
  ]
    .map(pt)
    .join(" ");

  const scope = { x: 352, y: 26, w: 186, h: 120 };
  const midY = scope.y + scope.h / 2;

  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="hero-title hero-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="hero-title">Placa de desenvolvimento com microcontrolador e osciloscópio</title>
      <desc id="hero-desc">
        Ilustração isométrica de uma placa roxa com um microcontrolador no centro, trilhas de cobre
        coloridas, cristal, conector USB e barra de pinos. Ao lado, a tela de um osciloscópio mostra
        uma senoide e uma onda quadrada, e cartões flutuantes indicam uma porta serial a 115200
        baud, um sensor I2C no endereço 0x76 respondendo e um conversor analógico-digital de 12
        bits.
      </desc>
      <defs>
        <linearGradient id="hb-brand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4c74f4" />
          <stop offset="0.5" stopColor="#a14cef" />
          <stop offset="1" stopColor="#ee5bea" />
        </linearGradient>
        <linearGradient id="hb-board" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2a1a4a" />
          <stop offset="1" stopColor="#170f2b" />
        </linearGradient>
        <linearGradient id="hb-side" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#120b22" />
          <stop offset="1" stopColor="#0a0614" />
        </linearGradient>
        <linearGradient id="hb-chip" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b2838" />
          <stop offset="1" stopColor="#14121c" />
        </linearGradient>
        <radialGradient id="hb-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#8b5cf6" stopOpacity="0.45" />
          <stop offset="1" stopColor="#8b5cf6" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hb-orb-green" cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#b6f5d4" />
          <stop offset="0.45" stopColor="#4ac58e" />
          <stop offset="1" stopColor="#0f3b2a" />
        </radialGradient>
        <radialGradient id="hb-orb-purple" cx="0.35" cy="0.3" r="0.7">
          <stop offset="0" stopColor="#e9dcff" />
          <stop offset="0.45" stopColor="#8b5cf6" />
          <stop offset="1" stopColor="#2a1452" />
        </radialGradient>
        <linearGradient id="hb-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.1" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.03" />
        </linearGradient>
      </defs>

      <ellipse cx="270" cy="250" rx="250" ry="150" fill="url(#hb-glow)" />

      {/* placa */}
      <polygon points={left} fill="url(#hb-side)" />
      <polygon points={right} fill="#0d0819" />
      <polygon points={top} fill="url(#hb-board)" stroke="#6d4bb8" strokeOpacity="0.5" />
      {/* furos de fixação */}
      {[
        [-B + 14, -B * 0.72 + 14],
        [B - 14, -B * 0.72 + 14],
        [-B + 14, B * 0.72 - 14],
        [B - 14, B * 0.72 - 14],
      ].map(([u, v]) => {
        const [x, y] = iso(u as number, v as number, 0.5);
        return (
          <ellipse
            key={`${u}-${v}`}
            cx={x}
            cy={y}
            rx="7"
            ry="4"
            fill="#07060b"
            stroke="#c9a94a"
            strokeOpacity="0.7"
          />
        );
      })}

      {/* trilhas */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {tracePaths.map((d) => (
          <path key={d} d={d} stroke="url(#hb-brand)" strokeWidth="3" opacity="0.9" />
        ))}
      </g>
      {vias.map(([x, y]) => (
        <circle key={`${x}-${y}`} cx={x} cy={y} r="3.5" fill="#07060b" stroke="#f0abfc" />
      ))}

      {/* header de pinos */}
      {header.map((p) => (
        <polygon key={p} points={p} fill="#1d1a26" stroke="#c9a94a" strokeOpacity="0.8" />
      ))}

      {/* cristal */}
      <polygon points={xtal} fill="#cfd3dc" stroke="#ffffff" strokeOpacity="0.4" />

      {/* USB */}
      <polygon points={usbFront} fill="#6b7080" />
      <polygon points={usbTop} fill="#a3a8b5" stroke="#ffffff" strokeOpacity="0.35" />

      {/* MCU */}
      {pins.map((p) => (
        <polygon key={p} points={p} fill="#c9cbd3" />
      ))}
      <polygon points={mcuSideA} fill="#0e0c14" />
      <polygon points={mcuSideB} fill="#17141f" />
      <polygon points={mcuTop} fill="url(#hb-chip)" stroke="#ffffff" strokeOpacity="0.12" />
      {(() => {
        const [x, y] = iso(-m + 10, -m + 10, mh);
        return <circle cx={x} cy={y} r="3" fill="#8f88a3" />;
      })()}
      {(() => {
        const [x, y] = iso(0, 0, mh);
        return (
          <g opacity="0.55">
            <line x1={x - 22} y1={y - 2} x2={x + 10} y2={y + 14} stroke="#b4adc4" strokeWidth="2" />
            <line x1={x - 12} y1={y - 8} x2={x + 20} y2={y + 8} stroke="#b4adc4" strokeWidth="2" />
          </g>
        );
      })()}
      {/* LED de status */}
      {(() => {
        const [x, y] = iso(110, 40, 3);
        return (
          <g>
            <circle cx={x} cy={y} r="10" fill="#4ac58e" opacity="0.25" />
            <circle cx={x} cy={y} r="4" fill="#4ac58e" />
          </g>
        );
      })()}

      {/* osciloscópio */}
      <g className="float-b">
        <rect
          x={scope.x}
          y={scope.y}
          width={scope.w}
          height={scope.h}
          rx="14"
          fill="#0b0a12"
          stroke="url(#hb-brand)"
          strokeOpacity="0.8"
        />
        <g stroke="#ffffff" strokeOpacity="0.07">
          {[1, 2, 3, 4, 5].map((i) => (
            <line
              key={`v${i}`}
              x1={scope.x + (scope.w * i) / 6}
              y1={scope.y + 8}
              x2={scope.x + (scope.w * i) / 6}
              y2={scope.y + scope.h - 8}
            />
          ))}
          {[1, 2, 3].map((i) => (
            <line
              key={`h${i}`}
              x1={scope.x + 8}
              y1={scope.y + (scope.h * i) / 4}
              x2={scope.x + scope.w - 8}
              y2={scope.y + (scope.h * i) / 4}
            />
          ))}
        </g>
        <path
          d={sinePath(scope.x + 12, midY - 14, scope.w - 24, 20, 2)}
          fill="none"
          stroke="#9db4fb"
          strokeWidth="2.5"
          strokeDasharray="8 4"
          className="trace-anim"
        />
        <path
          d={squarePath(scope.x + 12, midY + 30, scope.w - 24, 10, 4)}
          fill="none"
          stroke="#ee5bea"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      </g>

      {/* cartões de vidro flutuantes (decorativos) */}
      <g className="float-a" fontFamily="ui-monospace, monospace" fontSize="13" fill="#f3f1f7">
        <rect
          x="18"
          y="40"
          width="170"
          height="40"
          rx="12"
          fill="url(#hb-glass)"
          stroke="#ffffff"
          strokeOpacity="0.16"
        />
        <circle cx="38" cy="60" r="5" fill="#4ac58e" />
        <text x="52" y="65">
          UART 115200 8N1
        </text>
      </g>
      <g className="float-b" fontFamily="ui-monospace, monospace" fontSize="13" fill="#f3f1f7">
        <rect
          x="380"
          y="330"
          width="160"
          height="40"
          rx="12"
          fill="url(#hb-glass)"
          stroke="#ffffff"
          strokeOpacity="0.16"
        />
        <circle cx="400" cy="350" r="5" fill="#9db4fb" />
        <text x="414" y="355">
          I2C 0x76 ACK
        </text>
      </g>
      <g className="float-a" fontFamily="ui-monospace, monospace" fontSize="13" fill="#f3f1f7">
        <rect
          x="30"
          y="352"
          width="130"
          height="40"
          rx="12"
          fill="url(#hb-glass)"
          stroke="#ffffff"
          strokeOpacity="0.16"
        />
        <circle cx="50" cy="372" r="5" fill="#ee5bea" />
        <text x="64" y="377">
          ADC 12 bits
        </text>
      </g>

      {/* esferas decorativas */}
      <circle cx="500" cy="230" r="16" fill="url(#hb-orb-green)" className="float-a" />
      <circle cx="210" cy="40" r="11" fill="url(#hb-orb-purple)" className="float-b" />
    </svg>
  );
}
