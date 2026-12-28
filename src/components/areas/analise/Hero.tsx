import { range, round1 } from "@/components/lesson/draw";
import { limb, pendurado, Yarn } from "./Companion";
import {
  CREAM,
  GOLD,
  HOLE,
  INK,
  LIME,
  LINEN,
  NAVY,
  P,
  PINK,
  RUST,
  S,
  TEAL,
  WOOD,
  WOOD2,
} from "./panos";

const ROOM =
  "M44 62 C120 40 420 34 520 58 C538 120 534 240 540 340 C470 352 90 354 22 342 C30 250 26 130 44 62 Z";
const FLOOR =
  "M22 336 H540 L552 372 C540 408 470 422 380 420 C270 428 120 424 52 410 C14 398 8 370 22 336 Z";
/** Pano no tear: largura e altura do que já está pronto. */
const [CW, CH] = [168, 134];

/** Losango em degraus, como sai do tear: fileiras de casas. */
const step = (cx: number, cy: number, n: number, u: number) =>
  range(n * 2 - 1)
    .map((r) => {
      const half = (n - Math.abs(n - 1 - r) - 0.5) * u;
      return `M${round1(cx - half)} ${round1(cy + (r - n + 0.5) * u)} h${round1(half * 2)} v${u} h${round1(-half * 2)} Z`;
    })
    .join(" ");

export function Hero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="an-hero-title an-hero-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="an-hero-title">Sala do tear no meio da manhã, com um pano pela metade</title>
      <desc id="an-hero-desc">
        A luz entra por uma parede de blocos vazados e cai sobre um tear de madeira. A parte de
        baixo do pano já mostra losangos nítidos; acima dela, os fios ainda estão soltos. Uma ponta
        do pano está virada e deixa ver os nós do avesso. Pendurado na trave, um bicho-preguiça puxa
        um único fio verde.
      </desc>
      <defs>
        <linearGradient id="an-hero-sala" x1="0" y1="0" x2="1" y2="0.5">
          <stop offset="0" stopColor="#d08f82" />
          <stop offset="0.45" stopColor="#94596f" />
          <stop offset="1" stopColor="#5b3355" />
        </linearGradient>
        <linearGradient id="an-hero-luz" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#ffe9b8" stopOpacity="0.62" />
          <stop offset="1" stopColor="#ffd493" stopOpacity="0" />
        </linearGradient>
        <clipPath id="an-hero-pano">
          <path d={`M0 0 H${CW} V${CH} H50 L0 ${CH - 50} Z`} />
        </clipPath>
        <clipPath id="an-hero-corte">
          <path d={`${ROOM} ${FLOOR}`} />
        </clipPath>
      </defs>
      <path d={FLOOR} fill="#7d4a5c" />
      <path d={ROOM} fill="url(#an-hero-sala)" />
      <g clipPath="url(#an-hero-corte)">
        <P d="M0 330 H560 V344 H0 Z" c="#4d2a48" />
        <S
          d="M0 372 H560 M0 402 H560 M120 344 L104 372 M300 344 V372 M470 344 L486 372 M210 372 L200 402 M400 372 L410 402"
          c="#5b3350"
          w={2.4}
        />
        {/* cobogó: a manhã do outro lado */}
        <g transform="translate(52 78) scale(1.7)">
          <P d="M-5 -5 H92 V92 H-5 Z" c="#b8716f" />
          {range(25).map((i) => (
            <path
              key={i}
              d={HOLE}
              transform={`translate(${(i % 5) * 18} ${Math.floor(i / 5) * 18})`}
              fill={["#fff3cd", "#ffe7a8", "#fff3cd", "#d5e8a0"][(i * 7) % 4]}
            />
          ))}
        </g>
      </g>
      {/* o tear: duas colunas, rolos e a trave que vai até o pilar */}
      <ellipse cx="292" cy="392" rx="150" ry="13" fill={INK} opacity="0.4" />
      <P d="M492 74 h30 v292 h-30 Z" c="#a56a74" />
      <P d="M492 74 h11 v292 h-11 Z M484 356 h46 v14 h-46 Z" c="#d39a8c" />
      <P
        d="M182 70 h22 V384 h-22 Z M380 70 h22 V384 h-22 Z M166 380 h58 v12 h-58 Z M362 380 h58 v12 h-58 Z"
        c={WOOD2}
      />
      <P
        d="M182 70 h9 V384 h-9 Z M380 70 h9 V384 h-9 Z M166 380 h58 v5 h-58 Z M362 380 h58 v5 h-58 Z"
        c={WOOD}
      />
      <P d="M196 104 H388 V120 H196 Z" c={WOOD2} />
      <P d="M196 104 H388 V109 H196 Z" c="#e0a56c" />
      <S
        d={range(24)
          .map((i) => `M${211 + i * 7} 112 V226`)
          .join(" ")}
        c={LINEN}
        w={1.8}
      />
      {/* fios de cor à espera, com as bobinas */}
      {[
        [226, 262, RUST],
        [262, 250, TEAL],
        [296, 266, PINK],
      ].map(([x, y, c]) => (
        <S
          key={x}
          d={`M${x} 224 q${Number(x) % 4 ? 7 : -7} -26 0 ${-(Number(y) - 200)}`}
          c={String(c)}
          w={3}
        />
      ))}
      <g transform="translate(208 220)">
        <g clipPath="url(#an-hero-pano)">
          <P d={`M0 0 H${CW} V${CH} H0 Z`} c="#3b1a38" />
          <P d={`M0 0 H${CW} V7 H0 Z M0 104 H${CW} V112 H0 Z`} c={RUST} />
          <P d={`M0 11 H${CW} V15 H0 Z M0 96 H${CW} V100 H0 Z M0 116 H${CW} V134 H0 Z`} c={LINEN} />
          <P
            d={range(4)
              .map((i) => step(21 + i * 42, 55, 5, 7.6))
              .join(" ")}
            c={GOLD}
          />
          <P
            d={range(4)
              .map((i) => step(21 + i * 42, 55, 3, 7.6))
              .join(" ")}
            c="#c9415f"
          />
          <P
            d={range(4)
              .map((i) => step(21 + i * 42, 55, 1, 7.6))
              .join(" ")}
            c={CREAM}
          />
          <P
            d={range(5)
              .map((i) => `${step(i * 42, 24, 2, 7.6)} ${step(i * 42, 87, 2, 7.6)}`)
              .join(" ")}
            c={TEAL}
          />
          <P
            d={range(14)
              .map((i) => `M${i * 13} 130 l6.5 -10 l6.5 10 Z`)
              .join(" ")}
            c={NAVY}
          />
        </g>
        {/* a ponta virada: o avesso */}
        <P d={`M0 ${CH - 50} L50 ${CH} L58 ${CH - 62} Z`} c={INK} o={0.4} />
        <P
          d={`M0 ${CH - 50} L50 ${CH} Q54 ${CH - 30} 51 ${CH - 52} Q26 ${CH - 55} 0 ${CH - 50} Z`}
          c="#d9bfa8"
        />
        <P
          d={`M6 ${CH - 51} h9 V${CH - 35} l-9 -9 Z M22 ${CH - 52} h6 V${CH - 22} l-6 -6 Z M36 ${CH - 53} h12 V${CH - 2} l-12 -12 Z`}
          c="#c9415f"
        />
        <S
          d={range(4)
            .map(
              (i) =>
                `M32 ${CH - 44 + i * 8} l-17 ${7 + (i % 2) * 5} M32 ${CH - 44 + i * 8} l${i % 2 ? -13 : 17} ${i % 2 ? -4 : 6}`,
            )
            .join(" ")}
          c={NAVY}
          w={2.4}
        />
        {range(4).map((i) => (
          <circle key={i} cx="32" cy={CH - 44 + i * 8} r="2.8" fill={INK} />
        ))}
      </g>
      <P d="M196 354 H388 V370 H196 Z" c={WOOD2} />
      <P d="M196 354 H388 V359 H196 Z" c="#e0a56c" />
      <P d="M150 62 H532 V84 H150 Z" c={WOOD2} />
      <P d="M150 62 H532 V70 H150 Z" c="#e0a56c" />
      {/* fio puxado */}
      <path
        className="an-fio"
        d="M356 222 C362 176 366 214 393 196"
        fill="none"
        stroke={LIME}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <g transform="matrix(-1.95 0 0 1.95 511 58)">
        {pendurado(
          <>
            {limb("M43 41 C49 50 56 56 59 68")}
            <path
              d="M57 69 l-1 4 M60 70 v4 M63 69 l1.6 3.4"
              stroke={CREAM}
              strokeWidth="2.6"
              strokeLinecap="round"
            />
          </>,
        )}
      </g>
      {/* sol no chão e no tear */}
      <g clipPath="url(#an-hero-corte)" className="an-sol">
        {[0, 1, 2].map((i) => (
          <path
            key={i}
            d={`M${70 + i * 54} ${88 + i * 4} h34 L${330 + i * 92} 420 h-66 Z`}
            fill="url(#an-hero-luz)"
          />
        ))}
      </g>
      <g transform="translate(96 372)">
        <ellipse cx="6" cy="34" rx="52" ry="9" fill={INK} opacity="0.4" />
        <Yarn x={-20} y={-8} r={19} c={RUST} />
        <Yarn x={22} y={-9} r={18} c={TEAL} />
        <Yarn x={2} y={-22} r={17} c={GOLD} />
        <P d="M-44 0 H44 L34 34 Q0 42 -34 34 Z" c="#c78f4e" />
        <S d="M-40 11 H40 M-37 22 H37 M-24 2 L-19 36 M0 2 V38 M24 2 L19 36" c={WOOD2} w={3} />
      </g>
    </svg>
  );
}
