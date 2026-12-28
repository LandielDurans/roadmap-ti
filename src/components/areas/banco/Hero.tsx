import { range } from "@/components/lesson/draw";
import { samplePath } from "@/components/map/geometry";
import { Casa } from "./Casa";
import { sentada } from "./Companion";
import {
  CREAM,
  GOLD,
  GREEN,
  INK,
  Leaves,
  LIGHT,
  Palm,
  points,
  rows,
  Seed,
  SOIL,
  STRAW,
  smooth,
  taper,
} from "./plantas";

const SKY = "M34 268 C26 120 132 22 286 22 C436 22 540 118 528 268 Z";
const TOP = "M24 262 C80 252 130 264 196 262 C270 260 320 254 384 262 C440 268 486 256 538 262";
const LAND = `${TOP} C546 300 530 330 516 362 C506 386 470 384 446 404 C420 426 372 412 336 420 C296 430 262 414 220 420 C176 428 148 408 112 400 C72 392 62 366 44 340 C28 316 18 292 24 262 Z`;

const root = (at: string, w: number, c = "#e3c9a2") => (
  <path key={at} d={taper(samplePath(smooth(points(at)), 6), w, 0.6)} fill={c} />
);

export function Hero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="bd-hero-title bd-hero-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="bd-hero-title">
        Casa de sementes no fim da tarde, com o chão cortado na frente
      </title>
      <desc id="bd-hero-desc">
        Uma casinha de barro com telhado de palha está de porta aberta e luz acesa; na janela há
        três frascos de sementes. Ao lado, uma cutia de bolsa escreve uma etiqueta. O chão aparece
        em corte, com três sementes: uma funda e fechada, uma com raiz e uma com o broto já do lado
        de fora.
      </desc>
      <defs>
        <clipPath id="bd-hero-ceu">
          <path d={SKY} />
        </clipPath>
        <clipPath id="bd-hero-terra">
          <path d={LAND} />
        </clipPath>
        <linearGradient id="bd-hero-tarde" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#465240" />
          <stop offset="0.42" stopColor="#b97a45" />
          <stop offset="0.82" stopColor="#ffcf82" />
        </linearGradient>
        <radialGradient id="bd-hero-luz">
          <stop offset="0" stopColor="#fff0c2" />
          <stop offset="0.24" stopColor="#ffe3a0" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffd58a" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g clipPath="url(#bd-hero-ceu)">
        <path d={SKY} fill="url(#bd-hero-tarde)" />
        <circle cx="332" cy="206" r="120" fill="url(#bd-hero-luz)" />
        <circle cx="332" cy="206" r="27" fill="#fff6d6" />
        <path
          d="M0 222 C90 176 150 204 236 198 C330 190 420 226 560 186 V280 H0 Z"
          fill="#8d7f45"
        />
        <path
          d="M0 246 C100 214 190 240 290 232 C400 224 470 246 560 220 V280 H0 Z"
          fill="#5c7033"
        />
        {rows("64 258 2, 100 258 1.4, 470 258 1.8, 508 258 2.2").map(([x = 0, y = 0, s = 1]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`}>
            <Palm />
          </g>
        ))}
      </g>
      <path d={LAND} fill={SOIL[0]} />
      <g clipPath="url(#bd-hero-terra)">
        <path
          d="M0 316 C90 300 180 332 280 318 C390 302 460 330 560 312 V440 H0 Z"
          fill={SOIL[1]}
        />
        <path
          d="M0 372 C110 350 190 384 300 368 C410 354 470 380 560 360 V440 H0 Z"
          fill={SOIL[2]}
        />
        {rows("84 304 1, 150 326 0.7, 318 392 1, 492 344 0.9, 248 296 0.6, 444 300 0.7").map(
          ([x = 0, y = 0, s = 1]) => (
            <path
              key={x}
              transform={`translate(${x} ${y}) scale(${s})`}
              d="M-14 5 C-14 -8 -2 -12 8 -8 C18 -4 16 8 6 9 C-4 11 -13 11 -14 5 Z"
              fill="#a97d5e"
            />
          ),
        )}
        {root("24 296, 66 316, 96 356, 80 420", 6, "#8d6a3c")}
        <path
          d="M116 374 C126 366 134 382 144 374 C154 366 162 382 172 374"
          fill="none"
          stroke="#e59a86"
          strokeWidth="7"
          strokeLinecap="round"
        />
        <path d={TOP} fill="none" stroke={GREEN} strokeWidth="18" />
        <path
          d={TOP}
          fill="none"
          stroke={GREEN}
          strokeWidth="30"
          strokeLinecap="round"
          strokeDasharray="0.1 29"
        />
        <path d={TOP} fill="none" stroke={LIGHT} strokeWidth="8" />
      </g>
      <g transform="translate(178 262) scale(1.5)">
        <circle
          className="bd-lampada"
          cx="-22"
          cy="-18"
          r="40"
          fill="url(#bd-hero-luz)"
          opacity="0.7"
        />
        <Casa />
      </g>

      <g>
        {root("238 356, 232 378, 240 404", 3.4)}
        {root("234 362, 210 372, 196 390", 2.6)}
        {root("242 362, 264 372, 276 392", 2.6)}
        <g transform="translate(238 348) scale(2)">
          <Seed x={0} y={0} form={0} c="#f0b08a" turn={-14} />
        </g>
        <g transform="translate(424 368) scale(2.1)">
          <Seed x={0} y={0} form={3} c={STRAW} turn={16} />
        </g>
        {root("342 316, 338 336, 346 358", 3)}
        {root("344 320, 362 330, 370 346", 2.2)}
        {root("340 320, 322 330, 312 344", 2.2)}
        <g transform="translate(342 310) scale(1.7)">
          <Seed x={0} y={0} form={1} c="#d86a4a" />
        </g>
        <path
          d={taper(samplePath(smooth(points("342 302, 338 272, 343 238")), 8), 4, 3)}
          fill={LIGHT}
        />
        <g transform="translate(343 240) scale(1.5)">
          <Leaves at="0 0 -60 1, 0 0 56 1.1" dark={GREEN} light={LIGHT} />
        </g>
      </g>

      <g className="bd-escreve" transform="translate(374 143) scale(1.9)">
        {sentada(
          <g transform="translate(57 41) rotate(12)">
            <path d="M-9 -7 L0 -14 L9 -7 V13 H-9 Z" fill={CREAM} />
            <circle cy="-8" r="1.8" fill={INK} />
            <path
              d="M-5 -1 H5 M-5 3.4 H3"
              stroke="#9b4629"
              strokeWidth="1.8"
              strokeLinecap="round"
            />
            <path d="M-12 6 L-3.4 5.8" stroke={GOLD} strokeWidth="3" />
            <path d="M-4 4.2 L0 5.6 L-4 7.2 Z" fill={INK} />
          </g>,
        )}
      </g>
      <g fill="#fff0b8">
        {range(6).map((i) => (
          <circle
            key={i}
            className="bd-vagalume"
            cx={[64, 300, 336, 398, 480, 326][i]}
            cy={[196, 214, 168, 178, 120, 120][i]}
            r={i % 2 ? 2.2 : 3}
            style={{ animationDelay: `${i * -0.9}s` }}
          />
        ))}
      </g>
    </svg>
  );
}
