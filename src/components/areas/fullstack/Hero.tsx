// Ilustração original da área Full Stack: o morro cortado de lado, ao anoitecer. Em cima, a varanda com a
// janela acesa (a tela); embaixo, a casa de máquinas com as gavetas (o banco). Dois carros presos ao mesmo
// cabo cruzam no desvio do meio. Decorativo: a descrição está no <desc>.
import { range, round1 } from "@/components/lesson/draw";

const INK = "#0c2428";
const FOAM = "#e4f6f0";
const LAMP = "#ffd98a";
const CORAL = "#ff9e7a";
const CLAY = "#d8694a";

// A linha: de (126, 366) embaixo a (430, 150) em cima.
const [AX, AY, BX, BY] = [126, 366, 430, 150];
const SLOPE = (AY - BY) / (BX - AX);
const lx = (t: number) => AX + (BX - AX) * t;
const ly = (t: number) => AY + (BY - AY) * t;
/** Ramo de cima do desvio, no meio da linha. */
const bow = (t: number) => {
  const s = Math.min(1, Math.max(0, (0.37 - Math.abs(t - 0.5)) / 0.12));
  return 27 * s * s * (3 - 2 * s);
};
const rail = (from: number, to: number, off: (t: number) => number, dx = 0) =>
  `M${range(25)
    .map((i) => from + ((to - from) * i) / 24)
    .map((t) => `${round1(lx(t) + dx)} ${round1(ly(t) - off(t) + dx * 0.4)}`)
    .join(" L")}`;
const flat = () => 0;

/** Carro em degraus: dois compartimentos nivelados sobre calços, com a folha à vista no da frente. */
function Tram({
  t,
  off,
  body,
  shade,
  stamped,
}: {
  t: number;
  off: number;
  body: string;
  shade: string;
  stamped: boolean;
}) {
  const [w, h] = [44, 60];
  return (
    <g transform={`translate(${round1(lx(t))} ${round1(ly(t) - off - 7)})`}>
      {[-1, 0].map((k) => {
        const left = k * w;
        const floor = -SLOPE * (left + w) - 6;
        return (
          <g key={k}>
            <path
              d={`M${left} ${round1(floor - 1)} H${left + w} V${round1(floor + 5)} L${left} ${round1(-SLOPE * left + 1)} Z`}
              fill="#2b5054"
            />
            <circle
              cx={left + 10}
              cy={round1(-SLOPE * (left + 10))}
              r="6.4"
              fill={INK}
              stroke="#8fb9b6"
              strokeWidth="3"
            />
            <g transform={`translate(${left} ${round1(floor)})`}>
              <rect y={-h} width={w} height={h} fill={body} />
              <rect y="-14" width={w} height="14" fill={shade} />
              <rect x="5" y={-h + 8} width={w - 10} height="34" rx="2" fill="#123136" />
              <rect x="5" y={-h + 8} width={w - 10} height="34" rx="2" fill={LAMP} opacity="0.34" />
              {k ? (
                <g transform="translate(22 0) rotate(-4 0 -34)">
                  <path d="M-12 -52 H6 L12 -46 V-18 H-12 Z" fill={FOAM} />
                  <path d="M6 -52 L12 -46 H6 Z" fill="#a9ccc6" />
                  {stamped ? (
                    <>
                      <path d="M-8 -45 H2 M-8 -40 H6" stroke="#8fb9b6" strokeWidth="2.6" />
                      <g transform="rotate(-14 1 -29)" fill="none" stroke={CLAY}>
                        <circle cx="1" cy="-29" r="6.6" strokeWidth="3" />
                        <path d="M-2 -29 L0.4 -26.8 L4.6 -31.4" strokeWidth="2.4" />
                      </g>
                    </>
                  ) : null}
                </g>
              ) : (
                <path d={`M${w / 2} ${-h + 8} v34`} stroke={body} strokeWidth="4" />
              )}
              <rect x={k ? -4 : 0} y={-h - 4} width={w + 4} height="7" rx="2" fill={FOAM} />
              {k ? <circle cx="6" cy="-7" r="3.2" fill={LAMP} /> : null}
            </g>
          </g>
        );
      })}
    </g>
  );
}

const TREES: readonly [number, number, number, string][] = [
  [0.3, 0, 0.94, "#2c7d70"],
  [0.88, 0, 0.8, "#23685f"],
  [0.8, 0, 1, "#3b9482"],
  [0.12, 0, 0.8, "#3b9482"],
];

export function Hero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="fs-hero-title fs-hero-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="fs-hero-title">Bondinho de ladeira num morro cortado de lado, ao anoitecer</title>
      <desc id="fs-hero-desc">
        No alto do morro há uma varanda com a janela acesa. Embaixo, cravada na encosta, uma casa de
        máquinas cheia de gavetas. Dois carros presos ao mesmo cabo cruzam no desvio do meio: o que
        desce leva uma folha em branco e o que sobe traz a mesma folha carimbada.
      </desc>
      <defs>
        <linearGradient id="fs-hero-sky" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#1b4450" />
          <stop offset="0.55" stopColor="#4d7a80" />
          <stop offset="1" stopColor="#f0a283" />
        </linearGradient>
        <linearGradient id="fs-hero-hill" x1="0.6" y1="0" x2="0.3" y2="1">
          <stop offset="0" stopColor="#2f6a6b" />
          <stop offset="1" stopColor="#153a3f" />
        </linearGradient>
        <radialGradient id="fs-hero-sun">
          <stop offset="0" stopColor="#ffd9b8" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#ffb08d" stopOpacity="0.5" />
          <stop offset="1" stopColor="#ff9e7a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fs-hero-lamp">
          <stop offset="0" stopColor="#ffe3a6" stopOpacity="0.8" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <clipPath id="fs-hero-frame">
          <path d="M34 26 H526 a14 14 0 0 1 14 14 V400 a14 14 0 0 1 -14 14 H34 a14 14 0 0 1 -14 -14 V40 a14 14 0 0 1 14 -14 Z" />
        </clipPath>
      </defs>

      <g clipPath="url(#fs-hero-frame)">
        <rect x="20" y="26" width="520" height="388" fill="url(#fs-hero-sky)" />
        <circle cx="86" cy="268" r="170" fill="url(#fs-hero-sun)" />
        <circle cx="86" cy="268" r="30" fill="#ffe6cf" />
        <g fill={FOAM}>
          {range(16).map((i) => (
            <circle
              key={i}
              cx={40 + ((i * 97) % 470)}
              cy={40 + ((i * 53) % 92)}
              r={1 + (i % 3) * 0.4}
            />
          ))}
        </g>
        {/* serras */}
        <path
          d="M20 284 C70 236 116 250 160 276 S250 214 310 236 S430 170 540 210 V414 H20 Z"
          fill="#6b8f8d"
        />
        <path
          d="M20 318 C60 292 104 296 142 312 S240 250 320 272 S470 220 540 250 V414 H20 Z"
          fill="#41736f"
        />

        {/* mata atrás da linha */}
        {TREES.map(([t, off, s, tint]) => (
          <g
            key={t}
            transform={`translate(${round1(lx(t))} ${round1(ly(t) - off + 10)}) scale(${s})`}
          >
            <path d="M-3 0 V-30 H3 V0 Z" fill={INK} />
            <path
              d="M0 -82 C18 -82 30 -66 25 -52 C34 -38 22 -20 6 -24 C-10 -16 -32 -22 -28 -42 C-35 -62 -18 -82 0 -82 Z"
              fill={tint}
            />
            <path
              d="M25 -52 C34 -38 22 -20 6 -24 C-10 -16 -26 -20 -28 -34 C-8 -28 18 -32 25 -52 Z"
              fill={INK}
              opacity="0.26"
            />
          </g>
        ))}

        {/* o morro em corte */}
        <path
          d={`M20 414 V382 H${AX - 4} L${BX} ${BY + 16} H540 V414 Z`}
          fill="url(#fs-hero-hill)"
        />
        <path
          d={`M20 384 H${AX - 3} L${BX + 1} ${BY + 18} H540`}
          fill="none"
          stroke="#5fb39f"
          strokeWidth="8"
          strokeLinejoin="round"
        />
        <g fill="none" strokeLinejoin="round">
          <path d="M206 414 L446 252 H540" stroke="#102f34" strokeWidth="13" />
          <path
            d="M294 414 L462 302 H540"
            stroke="#3f7d7a"
            strokeWidth="4"
            strokeDasharray="58 16 20 16"
          />
          <path d="M372 414 L478 344 H540" stroke="#102f34" strokeWidth="9" />
        </g>
        <path
          d="M392 262 l12 -13 h22 l11 11 l-9 13 h-27 Z M478 270 l9 -10 h20 l9 10 l-8 11 h-22 Z M330 352 l10 -12 h24 l9 11 l-9 12 h-26 Z M448 372 l12 -13 h28 l11 13 l-10 13 h-30 Z M236 388 l8 -9 h16 l8 9 l-7 9 h-18 Z"
          fill="#5d8f8b"
        />
        {/* raízes e uma nascente no meio da pedra */}
        <path
          d="M470 158 C472 178 462 190 466 208 M470 158 C480 176 490 180 492 198 M514 158 C512 174 520 186 516 202"
          fill="none"
          stroke="#8f5a3f"
          strokeWidth="4"
          strokeLinecap="round"
        />

        <g transform="translate(-13 16)">
          {/* estação de cima: a varanda com a janela acesa */}
          <circle cx="490" cy="98" r="86" fill="url(#fs-hero-lamp)" />
          <path d="M452 62 H532 V150 H452 Z" fill="#d8ebe4" />
          <path d="M512 62 H532 V150 H512 Z" fill="#9cc4be" />
          <path d="M440 66 L458 38 H526 L542 66 Z" fill={CORAL} />
          <path d="M440 66 H542 V72 H440 Z" fill={CLAY} />
          <path d="M462 80 H506 V122 H462 Z" fill="#f7fffb" />
          <path d="M466 84 H502 V118 H466 Z" fill={LAMP} />
          <path d="M484 84 V118 M466 100 H502" stroke="#f7fffb" strokeWidth="3" />
          {/* na janela, um vaso; na varanda, a grade */}
          <path d="M471 118 v-7 h8 v7 Z" fill={CLAY} />
          <path
            d="M475 111 C469 107 470 101 472 99 C476 102 476 106 475 111 C477 105 480 104 482 104 C482 108 479 111 475 111 Z"
            fill="#0f766a"
          />
          <path
            d="M424 126 H514 M428 126 V150 M442 126 V150 M456 126 V150 M470 126 V150 M484 126 V150 M498 126 V150 M512 126 V150"
            stroke={FOAM}
            strokeWidth="4"
          />
          <path d="M418 148 H532 V156 H418 Z" fill="#8fb9b6" />
        </g>
        <g transform="translate(9 0)">
          {/* estação de baixo: a casa de máquinas com as gavetas */}
          <ellipse cx="66" cy="352" rx="74" ry="60" fill="url(#fs-hero-lamp)" />
          <path d="M24 296 H112 V382 H24 Z" fill="#f0c5ae" />
          <path d="M94 296 H112 V382 H94 Z" fill="#c48d74" />
          <path d="M14 300 L30 274 H106 L122 300 Z" fill="#0f766a" />
          <path d="M14 300 H122 V306 H14 Z" fill="#0b574e" />
          <path d="M31 312 H90 V382 H31 Z" fill="#123136" />
          {range(3).map((l) =>
            range(3).map((c) => (
              <g key={`${l}-${c}`} transform={`translate(${35 + c * 18} ${316 + l * 21})`}>
                {l === 1 && c === 1 ? (
                  <>
                    <path d="M1 -4 H14 V6 H1 Z" fill={FOAM} />
                    <path d="M-2 4 H17 V20 H-2 Z" fill={CORAL} />
                    <circle cx="7.5" cy="12" r="2.4" fill={INK} />
                  </>
                ) : (
                  <>
                    <rect width="15" height="17" rx="1.6" fill="#2fb7a3" />
                    <circle cx="7.5" cy="8.5" r="2.2" fill={LAMP} />
                  </>
                )}
              </g>
            )),
          )}
        </g>

        {/* dormentes, trilhos e o cabo, que passa pela roldana de cima */}
        <g fill="none">
          <path d={rail(0.02, 0.99, flat)} stroke="#0b2226" strokeOpacity="0.5" strokeWidth="17" />
          <path d={rail(0.13, 0.87, bow)} stroke="#0b2226" strokeOpacity="0.4" strokeWidth="17" />
          <path
            d={rail(0.13, 0.87, bow)}
            stroke="#b07f62"
            strokeWidth="15"
            strokeDasharray="4 7.4"
          />
          <path
            d={rail(0.02, 0.99, flat)}
            stroke="#b07f62"
            strokeWidth="15"
            strokeDasharray="4 7.4"
          />
          {[-4, 4].map((d) => (
            <g key={d} stroke={FOAM} strokeWidth="2.6">
              <path d={rail(0.13, 0.87, bow, d)} />
              <path d={rail(0.02, 0.99, flat, d)} />
            </g>
          ))}
          <path
            className="fs-cable"
            d={rail(0.02, 0.99, flat)}
            stroke={CORAL}
            strokeWidth="2.4"
            strokeDasharray="13 5"
          />
          <path
            className="fs-cable"
            d={rail(0.45, 0.87, bow)}
            stroke={CORAL}
            strokeWidth="2.4"
            strokeDasharray="13 5"
          />
        </g>
        <circle cx={BX - 4} cy={BY + 3} r="13" fill={INK} stroke={CORAL} strokeWidth="4" />
        <circle cx={BX - 4} cy={BY + 3} r="4" fill={FOAM} />

        <Tram t={0.37} off={27} body="#6ef7dc" shade="#2fb7a3" stamped />
        <Tram t={0.77} off={0} body={CORAL} shade={CLAY} stamped={false} />
      </g>
      <path
        d="M34 26 H526 a14 14 0 0 1 14 14 V400 a14 14 0 0 1 -14 14 H34 a14 14 0 0 1 -14 -14 V40 a14 14 0 0 1 14 -14 Z"
        fill="none"
        stroke="#9cc4be"
        strokeOpacity="0.4"
        strokeWidth="1.6"
      />
    </svg>
  );
}
