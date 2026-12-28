// Ilustração original da área Engenharia de IA: o palco visto da coxia. A cena está vazia, à espera;
// quem trabalha está deste lado, na mesa de deixas. O texto é decorativo; a descrição está no <desc>.

const MAGENTA = "#e30df2";
const AMBER = "#ffc86b";
const GLOW = "#ffe7b8";
const LINEN = "#fbeeda";
const INK = "#2a1038";

/** Fileiras da plateia, da mais longe para a mais perto: cada poltrona é um arco. */
const ROWS = [
  { y: 176, w: 15, h: 9, fill: "#32163f" },
  { y: 192, w: 18, h: 11, fill: "#3d1a49" },
  { y: 211, w: 22, h: 14, fill: "#4a1f55" },
] as const;

/** Cordas do urdimento e onde o contrapeso de cada uma parou. */
const ROPES: { x: number; y: number; bricks: number }[] = [
  { x: 40, y: 96, bricks: 4 },
  { x: 62, y: 178, bricks: 3 },
  { x: 84, y: 58, bricks: 5 },
  { x: 106, y: 140, bricks: 4 },
];

const CUES = [
  { n: "12", text: "luz", done: true },
  { n: "13", text: "prazo", done: true },
  { n: "14", text: "plano B", done: false },
] as const;

/** Botões da mesa: aceso em âmbar já passou, magenta é a deixa da vez, apagado espera. */
const BUTTONS = Array.from({ length: 10 }, (_, i) => ({
  x: 336 + (i % 5) * 34,
  y: 372 + Math.floor(i / 5) * 30,
  tone: i < 6 ? "passou" : i === 6 ? "agora" : "espera",
}));

export function Hero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="ae-hero-title ae-hero-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="ae-hero-title">Palco vazio visto da coxia, com a mesa de deixas à frente</title>
      <desc id="ae-hero-desc">
        Sob um facho magenta, uma cadeira vazia e um microfone esperam no palco, diante da plateia
        escura. Deste lado, cordas com contrapesos sobem pela lateral e uma lâmpada âmbar ilumina a
        prancheta com três deixas, luz, prazo e plano B, ao lado de uma mesa com botões: seis já
        passaram, um está na vez e os outros esperam.
      </desc>
      <defs>
        <clipPath id="ae-hero-view">
          <path d="M22 26 Q22 8 40 8 H520 Q538 8 538 26 V352 H22 Z" />
        </clipPath>
        <linearGradient id="ae-hero-dark" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12081d" />
          <stop offset="1" stopColor="#2a1138" />
        </linearGradient>
        <linearGradient id="ae-hero-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5b2a3c" />
          <stop offset="1" stopColor="#2c1526" />
        </linearGradient>
        <linearGradient id="ae-hero-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fbd0ff" stopOpacity="0.85" />
          <stop offset="0.35" stopColor="#f04dff" stopOpacity="0.42" />
          <stop offset="1" stopColor={MAGENTA} stopOpacity="0.24" />
        </linearGradient>
        <radialGradient id="ae-hero-pool">
          <stop offset="0" stopColor="#ffd3ff" stopOpacity="0.95" />
          <stop offset="0.55" stopColor="#f04dff" stopOpacity="0.62" />
          <stop offset="1" stopColor={MAGENTA} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ae-hero-lamp">
          <stop offset="0" stopColor={GLOW} stopOpacity="0.62" />
          <stop offset="1" stopColor={AMBER} stopOpacity="0" />
        </radialGradient>
        <linearGradient
          id="ae-hero-warm"
          gradientUnits="userSpaceOnUse"
          x1="112"
          y1="252"
          x2="196"
          y2="410"
        >
          <stop offset="0" stopColor={GLOW} stopOpacity="0.62" />
          <stop offset="1" stopColor={AMBER} stopOpacity="0" />
        </linearGradient>
        <linearGradient id="ae-hero-leg" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#0d0616" />
          <stop offset="0.8" stopColor="#210c2e" />
          <stop offset="1" stopColor="#7c1a8a" />
        </linearGradient>
      </defs>

      <g clipPath="url(#ae-hero-view)">
        <rect x="22" y="8" width="516" height="360" fill="url(#ae-hero-dark)" />
        {/* plateia e balcão, do outro lado da ribalta */}
        <path d="M120 112 Q330 158 540 100 V122 Q330 180 120 134 Z" fill="#3a1747" />
        <path d="M120 112 Q330 158 540 100" fill="none" stroke="#8a4a5e" strokeWidth="3" />
        {[164, 220, 276, 332, 388, 444, 500].map((x) => (
          <circle
            key={x}
            cx={x}
            cy={125 + 14 * Math.sin(((x - 120) / 420) * Math.PI) - (x - 120) * 0.012}
            r="3"
            fill={AMBER}
            opacity="0.85"
          />
        ))}
        {ROWS.map((row) => (
          <path
            key={row.y}
            d={Array.from({ length: Math.ceil(430 / row.w) }, (_, i) => {
              const x = 118 + i * row.w;
              return `M${x} ${row.y + 18} v${-18} a${row.w / 2 - 1.5} ${row.h} 0 0 1 ${row.w - 3} 0 v18 Z`;
            }).join(" ")}
            fill={row.fill}
          />
        ))}
        {/* tablado em perspectiva */}
        <path d="M22 236 L120 224 H540 V368 H22 Z" fill="url(#ae-hero-floor)" />
        <path d="M120 224 H540" stroke="#c06a8e" strokeWidth="2.5" />
        <path
          d="M190 224 L88 368 M250 224 L186 368 M310 224 L284 368 M370 224 L382 368 M430 224 L480 368 M490 224 L578 368"
          stroke="#1f0c1c"
          strokeOpacity="0.6"
          strokeWidth="2"
        />
        {/* vara com três refletores, só um aceso */}
        <path d="M22 26 H540" stroke="#7b6594" strokeWidth="5" />
        {[230, 452].map((x) => (
          <path
            key={x}
            d={`M${x - 9} 30 h18 l5 22 h-28 Z`}
            fill="#1b0e28"
            stroke="#7b6594"
            strokeWidth="2"
          />
        ))}
        <path className="ae-hero-beam" d="M330 56 H362 L452 312 H248 Z" fill="url(#ae-hero-beam)" />
        <ellipse cx="350" cy="312" rx="112" ry="25" fill="url(#ae-hero-pool)" />
        <path d="M334 28 h24 l8 26 h-40 Z" fill="#33184a" stroke="#c9a8e0" strokeWidth="2" />
        <rect x="324" y="52" width="44" height="7" rx="3" fill="#fff" />

        {/* cadeira vazia */}
        <g>
          <path d="M286 314 L364 322 L392 316 L330 306 Z" fill="#3a0f3f" opacity="0.55" />
          <path
            d="M297 316 V262 M343 320 V264 M305 304 V262 M334 306 V262"
            stroke="#4a1a2c"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <path d="M292 256 H348 L342 270 H298 Z" fill="#e9a66b" />
          <path d="M298 270 H342 L341 276 H299 Z" fill="#8d4a37" />
          <path
            d="M297 256 V190 M343 256 V190"
            stroke="#a85f42"
            strokeWidth="6.5"
            strokeLinecap="round"
          />
          <path d="M295 186 Q320 176 345 186 V206 Q320 197 295 206 Z" fill="#f2b780" />
          <path d="M297 222 Q320 214 343 222 V233 Q320 225 297 233 Z" fill="#d98f5c" />
        </g>
        {/* microfone */}
        <g>
          <path d="M394 316 Q416 304 438 316 Z" fill="#1c0a26" />
          <path d="M416 312 V196" stroke="#1c0a26" strokeWidth="6" strokeLinecap="round" />
          <path d="M413 306 V200" stroke="#f9b4ff" strokeWidth="1.6" strokeLinecap="round" />
          <path d="M416 202 L396 188" stroke="#1c0a26" strokeWidth="6" strokeLinecap="round" />
          <g transform="rotate(-54 390 182)">
            <rect x="380" y="164" width="20" height="30" rx="10" fill="#f6e6ff" />
            <path d="M381 176 H399 M381 183 H399" stroke="#a45db3" strokeWidth="2" />
            <path d="M383 194 H397 L394 208 H386 Z" fill="#1c0a26" />
          </g>
        </g>

        {/* perna de pano do lado de lá */}
        <path d="M540 8 V352 L524 340 L506 336 C516 220 502 110 496 8 Z" fill="#150a20" />
        <path d="M496 8 C502 110 516 220 506 336" fill="none" stroke="#a52ab5" strokeWidth="3" />
        {/* perna de pano deste lado, com a borda acesa pela cena */}
        <path
          d="M22 8 H160 C152 90 164 190 150 284 C146 314 140 340 128 368 H22 Z"
          fill="url(#ae-hero-leg)"
        />
        <path
          d="M52 8 C60 120 44 250 50 368 M94 8 C86 120 100 250 88 368 M132 8 C126 120 134 240 116 360"
          fill="none"
          stroke="#0a0412"
          strokeWidth="7"
          strokeOpacity="0.75"
        />

        {/* cordas e contrapesos */}
        {ROPES.map(({ x, y, bricks }) => (
          <g key={x}>
            <path d={`M${x} 8 V340`} stroke="#c9a987" strokeWidth="2.6" />
            <path d={`M${x + 7} 8 V340`} stroke="#8c705c" strokeWidth="2" />
            {Array.from({ length: bricks }, (_, i) => i).map((i) => (
              <rect
                key={y + i * 15}
                x={x - 7}
                y={y + i * 15}
                width="20"
                height="13"
                rx="2"
                fill={i === 0 ? AMBER : "#6c5c88"}
              />
            ))}
            <path
              d={`M${x - 7} ${y + 4} h20`}
              stroke="#fff"
              strokeOpacity="0.5"
              strokeWidth="1.5"
            />
          </g>
        ))}
        <rect x="26" y="306" width="100" height="10" rx="2" fill="#4a3463" />
        {ROPES.map(({ x }, i) => (
          <path
            key={x}
            d={i === 1 ? `M${x + 3} 310 l11 -17` : `M${x + 3} 310 v-20`}
            stroke={i === 1 ? "#f04dff" : "#d9bfa4"}
            strokeWidth="6"
            strokeLinecap="round"
          />
        ))}
      </g>

      {/* mesa de deixas: sai do quadro, porque é o lado de quem olha */}
      <path d="M30 348 H530 L556 416 H4 Z" fill="#3a2450" />
      <path d="M30 348 H530 L532 353 H28 Z" fill="#7a5a96" />
      <path d="M4 416 H556 L550 440 H10 Z" fill="#1d1129" />
      <ellipse cx="182" cy="384" rx="150" ry="34" fill="url(#ae-hero-lamp)" />

      {/* painel de botões */}
      <path d="M314 354 H504 L518 424 H300 Z" fill="#160b21" stroke="#7b6594" strokeWidth="2" />
      {BUTTONS.map(({ x, y, tone }) => (
        <g key={`${x}-${y}`}>
          {tone === "agora" ? (
            <circle className="ae-now" cx={x} cy={y} r="17" fill={MAGENTA} opacity="0.4" />
          ) : null}
          <circle
            cx={x}
            cy={y}
            r="10.5"
            fill={tone === "passou" ? AMBER : tone === "agora" ? "#fbd0ff" : "#2c1a3e"}
            stroke={tone === "espera" ? "#8d7ba8" : tone === "agora" ? MAGENTA : "#b8772f"}
            strokeWidth="2.5"
          />
        </g>
      ))}

      {/* prancheta */}
      <g transform="rotate(-5 206 338)">
        <rect x="136" y="258" width="142" height="150" rx="7" fill="#9a5b35" />
        <rect x="145" y="272" width="124" height="128" rx="2" fill={LINEN} />
        <rect x="180" y="250" width="54" height="18" rx="5" fill="#b3a6cd" />
        <circle cx="207" cy="255" r="4" fill={INK} />
        <g fontSize="17" fontWeight="700">
          {CUES.map((c, i) => {
            const y = 302 + i * 37;
            return (
              <g key={c.n}>
                {c.done ? null : (
                  <rect x="149" y={y - 21} width="116" height="30" rx="4" fill="#f7b9fb" />
                )}
                <text x="155" y={y} fill="#7a0885">
                  {c.n}
                </text>
                <text x="181" y={y} fill={INK}>
                  {c.text}
                </text>
                {c.done ? (
                  <path
                    d={`M244 ${y - 6} l5 6 l10 -13`}
                    fill="none"
                    stroke="#8a4a12"
                    strokeWidth="3.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                ) : null}
              </g>
            );
          })}
        </g>
      </g>

      {/* lâmpada de pescoço */}
      <path
        d="M60 392 C36 330 40 262 96 246"
        fill="none"
        stroke="#150a20"
        strokeWidth="8"
        strokeLinecap="round"
      />
      <path
        d="M58 390 C34 330 40 260 96 244"
        fill="none"
        stroke="#b3a6cd"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <ellipse cx="60" cy="394" rx="26" ry="8" fill="#150a20" />
      <path d="M90 264 L134 241 L300 330 L262 420 H150 Z" fill="url(#ae-hero-warm)" />
      <g transform="rotate(-28 108 246)">
        <path
          d="M90 236 Q108 220 126 236 L132 254 H84 Z"
          fill="#33184a"
          stroke="#c9a8e0"
          strokeWidth="2"
        />
        <rect x="84" y="252" width="48" height="6" rx="3" fill={GLOW} />
      </g>
    </svg>
  );
}
