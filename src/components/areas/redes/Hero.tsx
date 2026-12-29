// Ilustração da área Engenharia de redes: Central de Comutação com mesa telefônica clássica
// de madeira e chapa aço-petróleo, cordões trançados, galvanômetro e polvo comutador.
import { COMPANION } from "./Companion";

const JACK_COLS = [92, 134, 176, 218, 260, 302, 344, 386] as const;
const JACK_ROWS = [184, 224, 264] as const;

const LAMPS: readonly [number, string, boolean][] = [
  [104, "#f2b84b", true],
  [148, "#74ccd2", true],
  [192, "#f2b84b", true],
  [236, "#1a3940", false],
  [280, "#74ccd2", true],
  [324, "#f2b84b", true],
];

const CORDS: readonly { d: string; color: string; from: [number, number]; to: [number, number] }[] =
  [
    {
      d: "M92 184 C106 312 198 336 218 224",
      color: "#e8846b",
      from: [92, 184],
      to: [218, 224],
    },
    {
      d: "M134 264 C162 356 276 352 302 184",
      color: "#74ccd2",
      from: [134, 264],
      to: [302, 184],
    },
    {
      d: "M176 184 C194 328 326 360 344 264",
      color: "#f2b84b",
      from: [176, 184],
      to: [344, 264],
    },
    {
      d: "M260 264 C286 350 364 338 386 224",
      color: "#74ccd2",
      from: [260, 264],
      to: [386, 224],
    },
  ];

const SCREWS: readonly [number, number][] = [
  [66, 62],
  [494, 62],
  [54, 304],
  [506, 304],
];

const TICKS = [-52, -35, -18, 0, 18, 35, 52] as const;

export function Hero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="rd-hero-title rd-hero-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="rd-hero-title">
        Central de comutação com painel de jaques, galvanômetro e polvo comutador
      </title>
      <desc id="rd-hero-desc">
        Um painel clássico de madeira escura e chapa aço-petróleo exibe fileiras de jaques de latão,
        lâmpadas piloto âmbar e verde-petróleo acesas, cordões trançados pendendo em curvas e um
        galvanômetro com agulha. Na bancada à direita, o polvo comutador de fone e óculos de latão
        segura pinos telefônicos prontos para fechar a próxima linha.
      </desc>
      <defs>
        <linearGradient id="rd-hero-wood" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6a4532" />
          <stop offset="0.55" stopColor="#4c2f22" />
          <stop offset="1" stopColor="#2e1b13" />
        </linearGradient>
        <linearGradient id="rd-hero-desk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#5a3a2a" />
          <stop offset="1" stopColor="#291710" />
        </linearGradient>
        <linearGradient id="rd-hero-steel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1e444c" />
          <stop offset="0.5" stopColor="#143239" />
          <stop offset="1" stopColor="#0d2227" />
        </linearGradient>
        <linearGradient id="rd-hero-brass" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fae08c" />
          <stop offset="0.5" stopColor="#f2b84b" />
          <stop offset="1" stopColor="#b98020" />
        </linearGradient>
        <radialGradient id="rd-hero-amber">
          <stop offset="0" stopColor="#fff4cf" stopOpacity="0.95" />
          <stop offset="0.38" stopColor="#f2b84b" stopOpacity="0.5" />
          <stop offset="1" stopColor="#f2b84b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rd-hero-teal">
          <stop offset="0" stopColor="#d6f8fa" stopOpacity="0.9" />
          <stop offset="0.38" stopColor="#74ccd2" stopOpacity="0.45" />
          <stop offset="1" stopColor="#74ccd2" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="rd-hero-bg" cx="0.5" cy="0.42" r="0.58">
          <stop offset="0" stopColor="#1a4149" stopOpacity="0.5" />
          <stop offset="1" stopColor="#061316" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* halo suave atrás da mesa */}
      <ellipse cx="280" cy="216" rx="268" ry="188" fill="url(#rd-hero-bg)" />

      {/* sombra da mesa */}
      <ellipse cx="280" cy="408" rx="242" ry="18" fill="#030a0c" opacity="0.72" />

      {/* gabinete de madeira ligeiramente inclinado */}
      <path
        d="M54 44 Q56 32 68 32 H492 Q504 32 506 44 L526 318 H34 Z"
        fill="url(#rd-hero-wood)"
        stroke="#7b523c"
        strokeWidth="2"
      />
      {/* friso superior de latão */}
      <path d="M68 42 H492" stroke="url(#rd-hero-brass)" strokeWidth="2.5" opacity="0.75" />

      {/* chapa frontal aço-petróleo */}
      <path
        d="M66 52 H494 L512 308 H48 Z"
        fill="url(#rd-hero-steel)"
        stroke="#b98020"
        strokeWidth="2.4"
      />

      {/* parafusos de latão nos 4 cantos */}
      {SCREWS.map(([cx, cy]) => (
        <g key={`${cx}-${cy}`}>
          <circle cx={cx} cy={cy} r="4.8" fill="url(#rd-hero-brass)" />
          <path d={`M${cx - 3} ${cy} H${cx + 3}`} stroke="#5a3a2a" strokeWidth="1.2" />
        </g>
      ))}

      {/* divisórias horizontais de latão */}
      <path d="M62 152 H498 M54 294 H506" stroke="#b98020" strokeWidth="1.8" strokeOpacity="0.65" />

      {/* plaqueta de identificação da central */}
      <rect
        x="86"
        y="66"
        width="174"
        height="24"
        rx="4"
        fill="#08191d"
        stroke="#b98020"
        strokeWidth="1.4"
      />
      <circle cx="94" cy="78" r="2" fill="#f2b84b" />
      <circle cx="252" cy="78" r="2" fill="#f2b84b" />
      <text
        x="173"
        y="83"
        textAnchor="middle"
        fill="#e9f4f5"
        fontSize="13"
        fontFamily="ui-monospace, monospace"
        letterSpacing="1.2"
      >
        CENTRAL 01
      </text>

      {/* barra de lâmpadas piloto */}
      <rect
        x="86"
        y="102"
        width="260"
        height="38"
        rx="7"
        fill="#0a1f24"
        stroke="#25525b"
        strokeWidth="1.4"
      />
      {LAMPS.map(([cx, color, on]) => (
        <g key={cx}>
          {on ? (
            <circle
              className="rd-lamp-glow"
              cx={cx}
              cy="121"
              r="20"
              fill={color === "#f2b84b" ? "url(#rd-hero-amber)" : "url(#rd-hero-teal)"}
            />
          ) : null}
          <circle cx={cx} cy="121" r="9.5" fill="#18383f" stroke="#b98020" strokeWidth="1.8" />
          <circle cx={cx} cy="121" r="6.2" fill={color} />
          {on ? <circle cx={cx - 2} cy="119" r="2" fill="#ffffff" opacity="0.82" /> : null}
        </g>
      ))}

      {/* galvanômetro analógico com pivô exato em (454, 124) */}
      <g>
        <rect
          x="394"
          y="64"
          width="96"
          height="78"
          rx="10"
          fill="#091b1f"
          stroke="url(#rd-hero-brass)"
          strokeWidth="2.4"
        />
        {/* mostrador interno */}
        <path
          d="M406 124 A44 44 0 0 1 482 124 Z"
          fill="#122d33"
          stroke="#2b676c"
          strokeWidth="1.2"
        />
        {/* arco de escala */}
        <path
          d="M416 106 A40 40 0 0 1 478 96"
          fill="none"
          stroke="#74ccd2"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <path
          d="M466 88 A40 40 0 0 1 482 104"
          fill="none"
          stroke="#f2b84b"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        {/* marcações */}
        {TICKS.map((deg) => (
          <path
            key={deg}
            d="M454 83 V89"
            stroke="#e9f4f5"
            strokeWidth="1.4"
            strokeLinecap="round"
            transform={`rotate(${deg} 454 124)`}
          />
        ))}
        {/* agulha animada por theme.css (.rd-needle) */}
        <g className="rd-needle">
          <path d="M454 124 L442 84" stroke="#e8846b" strokeWidth="2.4" strokeLinecap="round" />
        </g>
        <circle
          cx="454"
          cy="124"
          r="5"
          fill="url(#rd-hero-brass)"
          stroke="#392319"
          strokeWidth="1"
        />
        <text
          x="442"
          y="138"
          textAnchor="middle"
          fill="#82a6aa"
          fontSize="13"
          fontFamily="ui-monospace, monospace"
        >
          RTT
        </text>
      </g>

      {/* etiquetas numeradas das colunas de jaques */}
      {JACK_COLS.map((x, idx) => (
        <g key={x}>
          <rect x={x - 14} y="156" width="28" height="16" rx="3" fill="#0b2025" />
          <text
            x={x}
            y="168"
            textAnchor="middle"
            fill="#a8c7ca"
            fontSize="13"
            fontFamily="ui-monospace, monospace"
          >
            {String(idx + 1).padStart(2, "0")}
          </text>
        </g>
      ))}

      {/* grade de jaques de latão */}
      {JACK_ROWS.map((y, rIdx) =>
        JACK_COLS.map((x, cIdx) => {
          const active = (rIdx + cIdx) % 3 === 0;
          return (
            <g key={`${x}-${y}`}>
              <circle cx={x} cy={y} r="10.5" fill="#18383f" stroke="#2b676c" strokeWidth="1.2" />
              <circle
                cx={x}
                cy={y}
                r="7.4"
                fill="#051114"
                stroke={active ? "#f2b84b" : "#b98020"}
                strokeWidth="2.2"
              />
              <circle cx={x} cy={y} r="3.4" fill="#02080a" />
            </g>
          );
        }),
      )}

      {/* coluna auxiliar de chaves de monitoramento à direita dos jaques */}
      <rect x="424" y="164" width="60" height="116" rx="8" fill="#0b2025" stroke="#25525b" />
      {[184, 218, 252].map((y, i) => (
        <g key={y}>
          <rect x="434" y={y - 7} width="40" height="14" rx="7" fill="#15363d" stroke="#b98020" />
          <circle cx={i === 1 ? 464 : 444} cy={y} r="5" fill={i === 1 ? "#f2b84b" : "#74ccd2"} />
        </g>
      ))}

      {/* bancada inferior inclinada de madeira */}
      <path
        d="M34 318 H526 L544 388 Q546 400 532 400 H28 Q14 400 16 388 Z"
        fill="url(#rd-hero-desk)"
        stroke="#7b523c"
        strokeWidth="2"
      />
      <path d="M36 322 H524" stroke="#f2b84b" strokeWidth="2" opacity="0.55" />

      {/* soquetes de descanso de pinos na bancada */}
      {[78, 118, 158, 198, 238, 278].map((x, i) => (
        <g key={x}>
          <ellipse
            cx={x}
            cy="356"
            rx="9"
            ry="4.5"
            fill="#091a1e"
            stroke="#b98020"
            strokeWidth="1.4"
          />
          {i % 2 === 0 ? (
            <g>
              <rect x={x - 3.2} y="340" width="6.4" height="14" rx="2" fill="#2b676c" />
              <path d={`M${x - 1.6} 340 V332 Q${x} 329 ${x + 1.6} 332 V340 Z`} fill="#f2b84b" />
            </g>
          ) : null}
        </g>
      ))}

      {/* cordões trançados em curvas catenárias entre jaques */}
      {CORDS.map(({ d, color, from, to }) => (
        <g key={d}>
          <path
            d={d}
            fill="none"
            stroke="#040c0e"
            strokeWidth="8.5"
            strokeLinecap="round"
            opacity="0.45"
            transform="translate(0 4)"
          />
          <path d={d} fill="none" stroke={color} strokeWidth="5.4" strokeLinecap="round" />
          <path
            d={d}
            fill="none"
            stroke="#fff4cf"
            strokeWidth="1.8"
            strokeDasharray="5 6"
            strokeLinecap="round"
            opacity="0.65"
          />
          {[from, to].map(([px, py]) => (
            <g key={`${px}-${py}`}>
              <circle cx={px} cy={py} r="6.4" fill="#2b676c" stroke="#f2b84b" strokeWidth="2" />
              <circle cx={px} cy={py} r="2.4" fill="#fae08c" />
            </g>
          ))}
        </g>
      ))}

      {/* cordão extra levado pelo polvo comutador até o jaque ativo (386, 264) */}
      <path
        d="M386 264 C394 316 402 316 410 296"
        fill="none"
        stroke="#f2b84b"
        strokeWidth="4.6"
        strokeLinecap="round"
      />
      <circle cx="386" cy="264" r="6.4" fill="#2b676c" stroke="#f2b84b" strokeWidth="2" />
      <circle cx="386" cy="264" r="14" className="rd-lamp-glow" fill="url(#rd-hero-amber)" />

      {/* polvo comutador pousado na bancada à direita */}
      <g className="rd-hero-octo" transform="translate(388 238) scale(2.35)">
        <COMPANION mood="parado" />
      </g>
    </svg>
  );
}
