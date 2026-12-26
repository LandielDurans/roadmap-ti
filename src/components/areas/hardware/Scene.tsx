// Hardware: placa roxa vista de cima. A rota é uma trilha de cobre; cada fase é um componente.
// Por fazer: só o contorno impresso e as ilhas vazias. Em curso: o componente pairando sobre o
// lugar dele. Concluída: soldado, com o LED aceso.
import type { ReactNode } from "react";
import { type Geometry, noise, type Pt, toD } from "@/components/map/geometry";
import { traceLink } from "@/components/map/routes";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";

const GOLD = "#e9b44c";
const SILK = "#b9a8e6";
const PIN = "#cfd3e4";

/** Fileira de ilhas ou pinos iguais. */
function Pins({
  n,
  x,
  y,
  dx = 0,
  dy = 0,
  w,
  h,
  className = "hw-pin",
}: {
  n: number;
  x: number;
  y: number;
  dx?: number;
  dy?: number;
  w: number;
  h: number;
  className?: string;
}) {
  return Array.from({ length: n }, (_, i) => i).map((i) => (
    <rect
      key={i}
      className={className}
      x={x + i * dx}
      y={y + i * dy}
      width={w}
      height={h}
      rx="1.5"
    />
  ));
}

interface Part {
  /** Contorno impresso na placa. */
  outline: string;
  /** Ilhas e pinos: iguais no vazio (dourado) e no montado (metal). */
  pins: ReactNode;
  body: ReactNode;
}

const PARTS: readonly Part[] = [
  // Base científica: a pilha que alimenta tudo.
  {
    outline: "M-34 0 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0",
    pins: (
      <>
        <rect className="hw-pin" x="-48" y="-9" width="16" height="18" rx="2" />
        <rect className="hw-pin" x="32" y="-9" width="16" height="18" rx="2" />
      </>
    ),
    body: (
      <>
        <circle r="33" fill="url(#hw-metal)" />
        <circle r="26" fill="none" stroke="#8b90a8" strokeWidth="1.5" />
        <path d="M-8 0 H8 M0 -8 V8" stroke="#6b7089" strokeWidth="3.5" strokeLinecap="round" />
        <path d="M-40 -7 H-14 V7 H-40 Z" fill={GOLD} stroke="#8a5f17" />
      </>
    ),
  },
  // Computação: um DIP, o chip de gabinete clássico.
  {
    outline: "M-42 -20 H42 V20 H-42 V6 a6 6 0 0 0 0 -12 Z",
    pins: (
      <>
        <Pins n={7} x={-39} y={-31} dx={12} w={6} h={13} />
        <Pins n={7} x={-39} y={18} dx={12} w={6} h={13} />
      </>
    ),
    body: (
      <>
        <rect x="-44" y="-21" width="88" height="42" rx="3" fill="url(#hw-plastic)" />
        <path d="M-44 -7 a7 7 0 0 1 0 14" fill="#0b0b12" />
        <path d="M-40 -18 H40" stroke="#5a5d78" strokeWidth="1.5" />
        <circle cx="-32" cy="12" r="2.5" fill="#6d7192" />
      </>
    ),
  },
  // Eletrônica: capacitor em pé e dois resistores.
  {
    outline:
      "M-36 -8 a22 22 0 1 0 44 0 a22 22 0 1 0 -44 0 M16 -28 H40 V-4 H16 Z M-34 22 H34 V36 H-34 Z",
    pins: (
      <>
        <rect className="hw-pin" x="-47" y="23" width="13" height="12" rx="2" />
        <rect className="hw-pin" x="34" y="23" width="13" height="12" rx="2" />
        <Pins n={2} x={20} y={-36} dx={10} w={6} h={9} />
        <Pins n={2} x={20} y={-4} dx={10} w={6} h={9} />
      </>
    ),
    body: (
      <>
        <circle cx="-14" cy="-8" r="22" fill="#4b2a94" />
        <path d="M-30.5 -22.5 A22 22 0 0 0 -30.5 6.5 Z" fill="#e4dcff" />
        <circle cx="-14" cy="-8" r="15" fill="url(#hw-metal)" />
        <path d="M-22 -8 H-6 M-14 -16 V0" stroke="#7d82a0" strokeWidth="1.5" />
        <rect x="16" y="-28" width="24" height="24" rx="2" fill="url(#hw-plastic)" />
        <rect x="-34" y="22" width="68" height="14" rx="7" fill="#e6d3ae" />
        <path d="M-20 22 V36" stroke="#a3472f" strokeWidth="6" />
        <path d="M-6 22 V36" stroke="#2f2a26" strokeWidth="6" />
        <path d="M8 22 V36" stroke="#e0912f" strokeWidth="6" />
        <path d="M22 22 V36" stroke={GOLD} strokeWidth="4" />
      </>
    ),
  },
  // Arquitetura de MCU: o QFP com pinos nos quatro lados.
  {
    outline: "M-29 -23 L-23 -29 H29 V29 H-29 Z",
    pins: (
      <>
        <Pins n={7} x={-25.5} y={-41} dx={8} w={3.6} h={12} />
        <Pins n={7} x={-25.5} y={29} dx={8} w={3.6} h={12} />
        <Pins n={7} x={-41} y={-25.5} dy={8} w={12} h={3.6} />
        <Pins n={7} x={29} y={-25.5} dy={8} w={12} h={3.6} />
      </>
    ),
    body: (
      <>
        <path d="M-30 -23 L-23 -30 H30 V30 H-30 Z" fill="url(#hw-plastic)" />
        <path d="M-21 -26.5 H26" stroke="#5a5d78" strokeWidth="1.5" />
        <circle cx="-19" cy="-19" r="3" fill="#6d7192" />
        <rect x="-13" y="-13" width="26" height="26" rx="2" fill="#0f0f18" stroke="#3a3d55" />
        <path
          d="M-7 -5 H7 M-7 0 H7 M-7 5 H3"
          stroke="#8d92b5"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
      </>
    ),
  },
  // Firmware: barra de pinos de depuração e cristal.
  {
    outline: "M-44 -30 H44 V-2 H-44 Z M-26 12 H26 V34 H-26 Z",
    pins: (
      <>
        <rect className="hw-pin" x="-38" y="15" width="12" height="16" rx="2" />
        <rect className="hw-pin" x="26" y="15" width="12" height="16" rx="2" />
        <Pins n={6} x={-39} y={-27} dx={14} w={8} h={8} />
        <Pins n={6} x={-39} y={-13} dx={14} w={8} h={8} />
      </>
    ),
    body: (
      <>
        <rect x="-45" y="-31" width="90" height="30" rx="2" fill="url(#hw-plastic)" />
        <Pins n={6} x={-37.5} y={-25} dx={14} w={5} h={5} className="hw-tip" />
        <Pins n={6} x={-37.5} y={-12} dx={14} w={5} h={5} className="hw-tip" />
        <rect x="-28" y="11" width="56" height="24" rx="12" fill="url(#hw-metal)" />
        <rect
          x="-22"
          y="16"
          width="44"
          height="14"
          rx="7"
          fill="none"
          stroke="#8b90a8"
          strokeWidth="1.5"
        />
      </>
    ),
  },
  // Sinais, controle e placas: o toroide com fio enrolado.
  {
    outline:
      "M-34 0 a34 34 0 1 0 68 0 a34 34 0 1 0 -68 0 M-13 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0",
    pins: (
      <>
        <rect className="hw-pin" x="-49" y="-8" width="14" height="16" rx="2" />
        <rect className="hw-pin" x="35" y="-8" width="14" height="16" rx="2" />
      </>
    ),
    body: (
      <>
        <circle r="24" fill="none" stroke="#2b2438" strokeWidth="19" />
        {Array.from({ length: 13 }, (_, i) => i * 24 - 144).map((a) => (
          <rect
            key={a}
            x="12"
            y="-3.6"
            width="24"
            height="7.2"
            rx="3.6"
            fill={GOLD}
            stroke="#8a5f17"
            transform={`rotate(${a})`}
          />
        ))}
      </>
    ),
  },
  // RTOS e IoT: módulo de rádio com antena em meandro.
  {
    outline: "M-32 -40 H32 V38 H-32 Z M-32 -18 H32",
    pins: (
      <>
        <Pins n={5} x={-39} y={-12} dy={10} w={10} h={6} />
        <Pins n={5} x={29} y={-12} dy={10} w={10} h={6} />
      </>
    ),
    body: (
      <>
        <rect x="-32" y="-41" width="64" height="80" rx="2" fill="#241d3b" stroke="#4c4170" />
        <path
          d="M-25 -20 V-35 H-17 V-24 H-9 V-35 H-1 V-24 H7 V-35 H15 V-24 H24"
          fill="none"
          stroke={GOLD}
          strokeWidth="3"
          strokeLinejoin="round"
        />
        <rect x="-26" y="-15" width="52" height="48" rx="2" fill="url(#hw-metal)" />
        <path
          d="M-8 9 a8 8 0 0 1 16 0 M-14 9 a14 14 0 0 1 28 0"
          fill="none"
          stroke="#6b7089"
          strokeWidth="2.5"
          strokeLinecap="round"
        />
        <circle cy="10" r="2.5" fill="#6b7089" />
      </>
    ),
  },
  // Embedded Linux: SoC com tampa de metal e memória ao lado.
  {
    outline: "M-44 -28 H12 V28 H-44 Z M20 -30 H42 V-2 H20 Z M20 3 H42 V31 H20 Z",
    pins: (
      <>
        <Pins n={6} x={-39} y={-36} dx={9} w={4} h={8} />
        <Pins n={6} x={-39} y={28} dx={9} w={4} h={8} />
        <Pins n={3} x={42} y={-26} dy={8} w={7} h={4} />
        <Pins n={3} x={42} y={7} dy={8} w={7} h={4} />
      </>
    ),
    body: (
      <>
        <rect x="-45" y="-29" width="58" height="58" rx="3" fill="#1c1930" stroke="#46406b" />
        <rect x="-37" y="-21" width="42" height="42" rx="3" fill="url(#hw-metal)" />
        <path
          d="M-24 -6 L-17 0 L-24 6 M-13 7 H-5"
          fill="none"
          stroke="#5d627d"
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="19" y="-31" width="24" height="30" rx="2" fill="url(#hw-plastic)" />
        <rect x="19" y="2" width="24" height="30" rx="2" fill="url(#hw-plastic)" />
      </>
    ),
  },
  // Qualidade e normas: a blindagem.
  {
    outline: "M-40 -30 H40 V30 H-40 Z M-32 -22 H32 V22 H-32 Z",
    pins: (
      <>
        <Pins n={5} x={-35} y={-37} dx={16} w={8} h={8} />
        <Pins n={5} x={-35} y={29} dx={16} w={8} h={8} />
      </>
    ),
    body: (
      <>
        <rect x="-41" y="-31" width="82" height="62" rx="4" fill="url(#hw-metal)" />
        <rect
          x="-35"
          y="-25"
          width="70"
          height="50"
          rx="3"
          fill="none"
          stroke="#9398b1"
          strokeWidth="1.5"
        />
        <path d="M0 -18 L16 -12 V2 Q16 14 0 20 Q-16 14 -16 2 V-12 Z" fill="#8f94ad" />
        <path
          d="M-7 1 L-1.5 7 L8 -5"
          fill="none"
          stroke="#f4f5fb"
          strokeWidth="4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </>
    ),
  },
  // Edge AI: o acelerador com a grade de núcleos.
  {
    outline: "M-34 -34 H34 V34 H-34 Z",
    pins: (
      <>
        <Pins n={8} x={-32} y={-44} dx={8.6} w={4} h={10} />
        <Pins n={8} x={-32} y={34} dx={8.6} w={4} h={10} />
        <Pins n={8} x={-44} y={-32} dy={8.6} w={10} h={4} />
        <Pins n={8} x={34} y={-32} dy={8.6} w={10} h={4} />
      </>
    ),
    body: (
      <>
        <rect x="-35" y="-35" width="70" height="70" rx="4" fill="url(#hw-plastic)" />
        {[-24, -8, 8].map((y, r) =>
          [-24, -8, 8].map((x, c) => (
            <rect
              key={`${x}:${y}`}
              x={x}
              y={y}
              width="16"
              height="16"
              rx="3"
              fill={(r + c) % 2 === 0 ? "#a78bfa" : "#3b2f63"}
              stroke="#15121f"
              strokeWidth="2"
            />
          )),
        )}
      </>
    ),
  },
  // Carreira: o conector por onde a placa encontra o mundo.
  {
    outline: "M-34 -28 H34 V26 H-34 Z",
    pins: (
      <>
        <Pins n={8} x={-27} y={-40} dx={7.2} w={4} h={13} />
        <rect className="hw-pin" x="-43" y="-14" width="10" height="16" rx="2" />
        <rect className="hw-pin" x="33" y="-14" width="10" height="16" rx="2" />
      </>
    ),
    body: (
      <>
        <rect x="-35" y="-29" width="70" height="66" rx="5" fill="url(#hw-metal)" />
        <path d="M-35 20 H35" stroke="#8b90a8" strokeWidth="1.5" />
        <rect x="-22" y="-14" width="44" height="18" rx="9" fill="#181622" />
        <rect x="-14" y="-7" width="28" height="4" rx="2" fill={GOLD} />
      </>
    ),
  },
];

/** LED ao lado do componente: apagado até a fase ser concluída. */
function Led({ on }: { on: boolean }) {
  return (
    <g transform="translate(47 -47)">
      {on ? <circle r="17" fill="url(#hw-glow)" className="hw-glow" /> : null}
      <rect x="-6" y="-4.5" width="12" height="9" rx="2" fill={on ? "#f5f0ff" : "#2c2145"} />
      <path d="M-9 -4.5 V4.5 M9 -4.5 V4.5" stroke={on ? PIN : "#6f5a33"} strokeWidth="3" />
    </g>
  );
}

function Station({ index, state, here }: StationProps) {
  const part = PARTS[index % PARTS.length] as Part;
  const placed = state === "done";
  const lifting = !placed && (state === "doing" || here);
  const mounted = (
    <>
      {part.pins}
      {part.body}
    </>
  );
  return (
    <g>
      <rect x="-56" y="-52" width="112" height="104" rx="10" fill="#1a1030" />
      {placed ? (
        <g filter="url(#hw-drop)">{mounted}</g>
      ) : (
        <>
          <g className="hw-pads">{part.pins}</g>
          <path
            d={part.outline}
            fill="none"
            stroke={SILK}
            strokeWidth="2"
            strokeDasharray={lifting ? "5 5" : undefined}
          />
        </>
      )}
      {lifting ? (
        <>
          <ellipse cx="4" cy="14" rx="42" ry="30" fill="#07030e" opacity="0.6" />
          <g className="hw-lift">
            <g transform="translate(-5 -17)">{mounted}</g>
          </g>
        </>
      ) : null}
      <Led on={placed} />
    </g>
  );
}

interface Bus {
  d: string;
  ends: [Pt, Pt];
}

/** Feixes de trilhas finas sob a máscara: profundidade sem competir com a rota nem com os rótulos. */
function buses(geo: Geometry): Bus[] {
  if (geo.mode === "coluna") return [];
  return geo.rows.flatMap((row, r) => {
    const y = row.top - (geo.mode === "largo" ? 26 : 16);
    const drop = geo.mode === "largo" ? 34 : 18;
    const gap = geo.mode === "largo" ? 9 : 7;
    return Array.from({ length: geo.mode === "largo" ? 5 : 3 }, (_, k) => {
      const from = { x: geo.width * (0.1 + noise(r * 7 + k) * 0.16), y: y + k * gap };
      const jog = geo.width * (0.4 + noise(r + 3) * 0.24) - k * gap * 0.6;
      const to = { x: geo.width * (0.74 + noise(r * 5 + k) * 0.16), y: from.y + drop };
      return { d: `M${from.x} ${from.y} H${jog} l${drop} ${drop} H${to.x}`, ends: [from, to] };
    });
  });
}

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h } = geo;
  const small = geo.mode !== "largo";
  const thick = small ? 8 : 10;
  const holes = small ? 16 : 26;
  const fingers = Math.floor((w * 0.42) / 18);
  const lit = geo.links.filter((_, i) => walked(i, p));
  const lines = buses(geo);
  const spot = p.finished ? undefined : geo.points[p.current];
  return (
    <>
      <defs>
        <linearGradient id="hw-board" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#2b1a52" />
          <stop offset="0.5" stopColor="#1e1240" />
          <stop offset="1" stopColor="#170d31" />
        </linearGradient>
        <linearGradient id="hw-metal" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#f1f2f8" />
          <stop offset="0.45" stopColor="#b9bdd0" />
          <stop offset="1" stopColor="#7f849d" />
        </linearGradient>
        <linearGradient id="hw-plastic" x1="0" y1="0" x2="0.6" y2="1">
          <stop offset="0" stopColor="#3d4058" />
          <stop offset="0.35" stopColor="#1f2030" />
          <stop offset="1" stopColor="#12121c" />
        </linearGradient>
        <radialGradient id="hw-glow">
          <stop offset="0" stopColor="#e9ddff" stopOpacity="0.95" />
          <stop offset="0.4" stopColor="#a78bfa" stopOpacity="0.55" />
          <stop offset="1" stopColor="#a78bfa" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="hw-spot">
          <stop offset="0" stopColor="#ffdf9a" stopOpacity="0.34" />
          <stop offset="0.45" stopColor="#c084fc" stopOpacity="0.16" />
          <stop offset="1" stopColor="#c084fc" stopOpacity="0" />
        </radialGradient>
        <filter id="hw-drop" x="-20%" y="-20%" width="150%" height="150%">
          <feDropShadow dx="3" dy="5" stdDeviation="3" floodColor="#05020c" floodOpacity="0.7" />
        </filter>
      </defs>
      <rect width={w} height={h} fill="url(#hw-board)" />
      {spot ? <circle cx={spot.x} cy={spot.y} r={geo.size * 1.7} fill="url(#hw-spot)" /> : null}
      <g fill="none" stroke="#4a3180" strokeWidth="2.4" strokeLinejoin="round" opacity="0.75">
        {lines.map((l) => (
          <path key={l.d} d={l.d} />
        ))}
      </g>
      <g fill="#170d31" stroke="#6a4fa8" strokeWidth="2.4">
        {lines.flatMap((l) =>
          l.ends.map((e) => <circle key={`${e.x}:${e.y}`} cx={e.x} cy={e.y} r="3.6" />),
        )}
      </g>
      {[
        [holes, holes],
        [w - holes, holes],
        [holes, h - holes],
        [w - holes, h - holes],
      ].map(([x, y]) => (
        <g key={`${x}:${y}`}>
          <circle cx={x} cy={y} r={small ? 8 : 13} fill={GOLD} opacity="0.9" />
          <circle cx={x} cy={y} r={small ? 4.5 : 7.5} fill="#07060b" />
        </g>
      ))}
      <g fill={GOLD} opacity="0.85">
        {Array.from({ length: fingers }, (_, i) => (w - fingers * 18) / 2 + i * 18).map((x) => (
          <rect key={x} x={x + 3} y={h - (small ? 16 : 24)} width="12" height="40" rx="2" />
        ))}
      </g>
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        {geo.links.map((l) => (
          <path key={toD(l)} d={toD(l)} stroke="#0e0720" strokeWidth={thick + 8} opacity="0.55" />
        ))}
        {geo.links.map((l) => (
          <path key={toD(l)} d={toD(l)} stroke="#6d4a86" strokeWidth={thick} />
        ))}
        {geo.links.map((l) => (
          <path key={toD(l)} d={toD(l)} stroke="#8a64a8" strokeWidth="2" opacity="0.7" />
        ))}
        {lit.map((l) => (
          <path key={toD(l)} d={toD(l)} stroke="#f0b94e" strokeWidth={thick} />
        ))}
        {lit.map((l) => (
          <path key={toD(l)} d={toD(l)} stroke="#fff0c2" strokeWidth="2" opacity="0.9" />
        ))}
      </g>
    </>
  );
}

export const scene: Scene = {
  layout: {
    row: { largo: 206, coluna: 108, compacto: 108 },
    size: { largo: 122, coluna: 84, compacto: 70 },
    top: { largo: 52, coluna: 44, compacto: 34 },
    bottom: { largo: 34, coluna: 34, compacto: 32 },
    shift: ({ index, mode }) =>
      mode === "coluna"
        ? { x: index % 2 ? 34 : 10, y: 0 }
        : { x: 0, y: index % 2 ? (mode === "largo" ? 14 : 12) : 0 },
    link: (a, b, ctx) => traceLink(a, b, ctx, ctx.geometry.mode === "largo" ? 26 : 14),
  },
  Backdrop,
  Station,
  companion: ({ geo, current, finished }) => {
    const p = geo.points[finished ? geo.points.length - 1 : current] ?? { x: 0, y: 0 };
    const size = geo.mode === "largo" ? 64 : 46;
    return { x: Math.max(size / 2, p.x - geo.size * 0.5), y: p.y - geo.size * 0.4, size };
  },
  Runner: () => <span className="hw-pulse" />,
  speed: 230,
};
