// Linux: travessia do mar gelado à noite, com aurora. As placas vêm do horizonte até perto de quem
// olha. Por fazer: placa submersa, só a sombra do que haverá nela. Em curso: a placa sobe. Concluída:
// gelo firme, com a construção de pé e a luz acesa. Entre as placas, um caminho de gelo miúdo.
import type { ReactNode } from "react";
import {
  lengthOf,
  noise,
  type Path,
  type Pt,
  pointAt,
  samplePath,
} from "@/components/map/geometry";
import { curveLink } from "@/components/map/routes";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";

const WARM = "#ffd43b";
const NIGHT = "#12233f";
const WOOD = "#b7743c";

/** O que se constrói em cada placa. A base fica em y = 14. */
const BUILDS: readonly ReactNode[] = [
  // terminal: a placa de madeira com o cursor
  <g key="terminal">
    <rect x="-20" y="-6" width="6" height="22" fill={WOOD} />
    <rect x="14" y="-6" width="6" height="22" fill={WOOD} />
    <rect
      x="-32"
      y="-44"
      width="64"
      height="42"
      rx="4"
      fill={NIGHT}
      stroke="#e8f4ff"
      strokeWidth="4"
    />
    <path
      d="M-20 -32 L-10 -23 L-20 -14 M-3 -13 H12"
      fill="none"
      stroke={WARM}
      strokeWidth="5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>,
  // arquivos e permissões: o baú com fechadura
  <g key="bau">
    <path d="M-32 -20 a14 16 0 0 1 14 -18 H18 a14 16 0 0 1 14 18 Z" fill="#d08a4b" />
    <rect x="-32" y="-20" width="64" height="34" fill={WOOD} />
    <path d="M-32 -20 H32 M-18 -38 V14 M18 -38 V14" stroke="#7a4a22" strokeWidth="4" fill="none" />
    <rect x="-8" y="-26" width="16" height="18" rx="3" fill={WARM} />
    <circle cy="-19" r="3" fill="#5b3a00" />
  </g>,
  // texto e shell script: o pergaminho
  <g key="roteiro">
    <path
      d="M-26 -42 H22 V8 a7 7 0 0 0 10 4 a9 9 0 0 1 -9 3 H-22 a9 9 0 0 1 -9 -9 H-26 Z"
      fill="#f6f9ff"
    />
    <path d="M-31 6 H12 a9 9 0 0 0 9 9 H-22 a9 9 0 0 1 -9 -9 Z" fill="#b9d2ea" />
    <path
      d="M-17 -31 H0 M-17 -20 H12 M-11 -9 H8"
      fill="none"
      stroke="#2f5d8c"
      strokeWidth="4"
      strokeLinecap="round"
    />
    <circle cx="9" cy="-31" r="4" fill={WARM} />
  </g>,
  // processos e serviços: as engrenagens
  <g key="engrenagens">
    <path d={gear(-8, -14, 25, 9)} fill="#9fc4e4" />
    <circle cx="-8" cy="-14" r="9" fill={NIGHT} />
    <path d={gear(23, -34, 14, 7)} fill={WARM} />
    <circle cx="23" cy="-34" r="5" fill={NIGHT} />
  </g>,
  // discos: a pilha
  <g key="discos">
    {[0, -17, -34].map((y) => (
      <g key={y} transform={`translate(0 ${y})`}>
        <path d="M-28 -6 V6 A28 9 0 0 0 28 6 V-6 Z" fill="#5f9bcc" />
        <ellipse cy="-6" rx="28" ry="9" fill="#d9ecfb" />
        <circle cx="17" cy="6" r="2.8" fill={WARM} />
      </g>
    ))}
  </g>,
  // redes: a antena
  <g key="antena">
    <path
      d="M-16 14 L0 -34 L16 14 M-11 0 H11 M-6 -15 H6"
      fill="none"
      stroke="#d9ecfb"
      strokeWidth="5"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    <circle cy="-38" r="6" fill={WARM} />
    <path
      d="M-15 -28 a18 18 0 0 1 0 -20 M15 -28 a18 18 0 0 0 0 -20 M-25 -22 a30 30 0 0 1 0 -32 M25 -22 a30 30 0 0 0 0 -32"
      fill="none"
      stroke="#8fd3e8"
      strokeWidth="4"
      strokeLinecap="round"
    />
  </g>,
  // servidores no ar: o iglu aceso
  <g key="iglu">
    <path d="M-36 14 V8 A36 38 0 0 1 36 8 V14 Z" fill="#e6f3fd" />
    <path
      d="M-34 -4 H34 M-24 -20 H24 M-12 -30 V-20 M12 -30 V-20 M-22 -20 V-4 M22 -20 V-4"
      stroke="#9dc3e2"
      strokeWidth="2.6"
      fill="none"
    />
    <path d="M-14 14 V4 A14 15 0 0 1 14 4 V14 Z" fill={WARM} />
    <path d="M-6 14 V5 A6 7 0 0 1 6 5 V14 Z" fill="#7a5200" />
  </g>,
  // segurança: o escudo fincado
  <g key="escudo">
    <path d="M0 -46 L28 -36 V-14 Q28 6 0 16 Q-28 6 -28 -14 V-36 Z" fill="#3f7fb8" />
    <path d="M0 -46 V16 Q-28 6 -28 -14 V-36 Z" fill="#7db8e4" />
    <path
      d="M-11 -16 L-3 -7 L13 -26"
      fill="none"
      stroke={WARM}
      strokeWidth="6"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </g>,
  // diagnóstico: a luneta no tripé
  <g key="luneta">
    <path
      d="M0 -12 L-15 14 M0 -12 L15 14 M0 -12 V12"
      stroke={WOOD}
      strokeWidth="5"
      strokeLinecap="round"
      fill="none"
    />
    <path d="M-26 -10 L-20 1 L24 -20 L15 -37 Z" fill="#5f9bcc" />
    <path d="M12 -39 L24 -16 L34 -21 L22 -45 Z" fill="#d9ecfb" />
    <path
      d="M36 -40 L44 -45 M39 -31 L49 -32 M30 -48 L33 -56"
      stroke={WARM}
      strokeWidth="4"
      strokeLinecap="round"
      fill="none"
    />
  </g>,
  // contêineres e nuvem
  <g key="conteiner">
    <path d="M-20 -28 a10 10 0 0 1 2 -20 a14 13 0 0 1 26 -4 a11 11 0 0 1 14 24 Z" fill="#e6f3fd" />
    <rect x="-34" y="-18" width="68" height="32" rx="2" fill="#e2683c" />
    <path
      d="M-24 -12 V8 M-13 -12 V8 M-2 -12 V8 M9 -12 V8"
      stroke="#a8431f"
      strokeWidth="4"
      fill="none"
    />
    <rect x="18" y="-12" width="10" height="20" fill={WARM} />
  </g>,
  // operação e carreira: a bandeira no cume
  <g key="cume">
    <path d="M-36 14 L-8 -22 L4 -8 L12 -18 L36 14 Z" fill="#7db8e4" />
    <path d="M-8 -22 L-18 -9 L-9 -12 L-3 -5 L4 -8 Z" fill="#f6fbff" />
    <path d="M-8 -20 V-54" stroke="#f6fbff" strokeWidth="4" strokeLinecap="round" fill="none" />
    <path d="M-6 -53 H20 L12 -44 L20 -35 H-6 Z" fill={WARM} />
  </g>,
];

function gear(cx: number, cy: number, r: number, teeth: number): string {
  const n = teeth * 4;
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (i / n) * Math.PI * 2;
    const long = i % 4 < 2 ? r : r * 0.78;
    return `${(cx + Math.cos(a) * long).toFixed(1)} ${(cy + Math.sin(a) * long).toFixed(1)}`;
  });
  return `M${pts.join(" L")} Z`;
}

/** Contorno de gelo, irregular e achatado, sempre igual para a mesma placa. */
function floe(seed: number, rx: number, ry: number): Pt[] {
  return Array.from({ length: 11 }, (_, i) => {
    const a = (i / 11) * Math.PI * 2;
    const k = 0.86 + noise(seed * 13 + i * 3.1) * 0.24;
    return { x: Math.cos(a) * rx * k, y: Math.sin(a) * ry * k };
  });
}
const outline = (pts: Pt[], dy = 0) =>
  `M${pts.map((p) => `${p.x.toFixed(1)} ${(p.y + dy).toFixed(1)}`).join(" L")} Z`;

function Station({ index, state, here }: StationProps) {
  const done = state === "done";
  const rising = !done && (state === "doing" || here);
  const pts = floe(index + 1, 56, 21);
  const thick = done ? 13 : rising ? 7 : 0;
  const build = BUILDS[index % BUILDS.length];
  const y = 20;
  return (
    <g>
      <ellipse cy={y + 12} rx="64" ry="27" fill="#04101f" opacity="0.35" />
      {thick ? (
        <>
          <ellipse
            className="lx-ripple"
            cy={y + thick + 2}
            rx="66"
            ry="28"
            fill="none"
            stroke="#9fe8e4"
            strokeWidth="1.5"
            opacity="0.5"
          />
          <path d={outline(pts, y + thick)} fill={done ? "#5fa3cf" : "#3a7397"} />
          <path d={outline(pts, y + thick / 2)} fill={done ? "#86c3e6" : "#4d8bb0"} />
        </>
      ) : null}
      <path
        d={outline(pts, y)}
        fill={done ? "#eef8ff" : rising ? "#a9d3ea" : "#1d5570"}
        fillOpacity={thick ? 1 : 0.55}
        stroke={thick ? "none" : "#7fc4d8"}
        strokeOpacity="0.8"
        strokeWidth="1.5"
        strokeDasharray={thick ? undefined : "7 6"}
      />
      {done ? (
        <>
          <ellipse cy={y - 4} rx="38" ry="9" fill="#b7d9ee" />
          <circle cy="-14" r="46" fill="url(#lx-lamp)" className="lx-lamp" />
          {build}
        </>
      ) : (
        <g className="lx-ghost" opacity={rising ? 1 : 0.72} data-strong={rising ? "" : undefined}>
          {build}
        </g>
      )}
    </g>
  );
}

/** Pedaços de gelo entre duas placas, a distâncias iguais e fora do espaço das estações. */
function stones(link: Path, step: number, clear: number): Pt[] {
  const pts = samplePath(link, 24);
  const total = lengthOf(pts);
  const usable = total - clear * 2;
  const n = Math.max(1, Math.round(usable / step));
  const out: Pt[] = [];
  let walkedSoFar = 0;
  let k = 0;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as Pt;
    const b = pts[i] as Pt;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    while (k <= n && walkedSoFar + d >= clear + (usable * k) / n) {
      const t = d === 0 ? 0 : (clear + (usable * k) / n - walkedSoFar) / d;
      out.push(pointAt(a, { to: b }, t));
      k++;
    }
    walkedSoFar += d;
  }
  return out;
}

/**
 * Cortina da aurora: faixas finas lado a lado. Cada uma é clara embaixo e some para o alto, então o
 * brilho acompanha a dobra, e a opacidade desigual faz os raios.
 */
function curtain(w: number, base: number, height: number, seed: number) {
  const n = Math.max(24, Math.round(w / 13));
  const x0 = -w * 0.08;
  const each = (w * 1.16) / n;
  const hem = (i: number) =>
    base +
    Math.sin((i / n) * 7.2 + seed) * height * 0.2 +
    Math.sin((i / n) * 16 + seed * 2.3) * height * 0.07;
  return Array.from({ length: n }, (_, i) => {
    const long = height * (0.72 + noise(seed * 31 + i) * 0.5);
    const x = x0 + i * each;
    const [a, b] = [hem(i), hem(i + 1)];
    const p = (px: number, py: number) => `${px.toFixed(1)} ${py.toFixed(1)}`;
    return {
      d: `M${p(x, a)} L${p(x + each + 0.6, b)} L${p(x + each + 0.6, b - long)} L${p(x, a - long)} Z`,
      o: 0.45 + 0.4 * Math.sin((i / n) * 11 + seed) ** 2 + noise(seed * 7 + i * 2) * 0.15,
    };
  });
}

/** Serra ao longe, com neve no topo de cada pico. */
function ridge(w: number, y: number, tall: number, seed: number): { rock: string; snow: string } {
  const n = Math.max(4, Math.round(w / 150));
  let rock = `M0 ${y}`;
  let snow = "";
  for (let i = 0; i < n; i++) {
    const x0 = (i / n) * w;
    const x1 = ((i + 1) / n) * w;
    const top = {
      x: x0 + (x1 - x0) * (0.35 + noise(seed + i) * 0.3),
      y: y - tall * (0.45 + noise(seed + i * 3) * 0.55),
    };
    const saddle = y - tall * 0.14 * noise(seed + i * 5);
    rock += ` L${top.x.toFixed(1)} ${top.y.toFixed(1)} L${x1.toFixed(1)} ${saddle.toFixed(1)}`;
    const s = (y - top.y) * 0.34;
    snow += `M${top.x.toFixed(1)} ${top.y.toFixed(1)} l${(-s * 0.62).toFixed(1)} ${s.toFixed(1)} l${(s * 0.4).toFixed(1)} ${(-s * 0.3).toFixed(1)} l${(s * 0.34).toFixed(1)} ${(s * 0.36).toFixed(1)} l${(s * 0.42).toFixed(1)} ${(-s * 0.22).toFixed(1)} Z `;
  }
  return { rock: `${rock} L${w} ${y} Z`, snow };
}

const SKY = { largo: 212, coluna: 172, compacto: 78 } as const;

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h } = geo;
  const sky = SKY[geo.mode];
  const spot = p.finished ? undefined : geo.points[p.current];
  const far = ridge(w, sky, sky * 0.36, 3);
  const near = ridge(w, sky, sky * 0.2, 21);
  const step = geo.mode === "largo" ? 34 : 24;
  const waves = Math.round((w * (h - sky)) / 15000);
  return (
    <>
      <defs>
        <linearGradient id="lx-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#060a1c" />
          <stop offset="0.7" stopColor="#0d2748" />
          <stop offset="1" stopColor="#1b5a6e" />
        </linearGradient>
        <linearGradient id="lx-sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#1c6076" />
          <stop offset="0.14" stopColor="#10405c" />
          <stop offset="0.6" stopColor="#0b2543" />
          <stop offset="1" stopColor="#07152c" />
        </linearGradient>
        <linearGradient id="lx-green" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#7c6cf0" stopOpacity="0" />
          <stop offset="0.45" stopColor="#3fc9b8" stopOpacity="0.3" />
          <stop offset="0.86" stopColor="#7df5cf" stopOpacity="0.85" />
          <stop offset="1" stopColor="#7df5cf" stopOpacity="0" />
        </linearGradient>
        <linearGradient id="lx-violet" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#a78bfa" stopOpacity="0" />
          <stop offset="0.75" stopColor="#8b7bff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#5eead4" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="lx-lamp">
          <stop offset="0" stopColor="#ffe58a" stopOpacity="0.75" />
          <stop offset="1" stopColor="#ffd43b" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="lx-spot">
          <stop offset="0" stopColor="#c9ffe9" stopOpacity="0.4" />
          <stop offset="1" stopColor="#5eead4" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={sky + 2} fill="url(#lx-sky)" />
      <g fill="#e8f4ff">
        {Array.from({ length: Math.round(w / 34) }, (_, i) => i).map((i) => (
          <circle
            key={i}
            cx={noise(i * 2.7) * w}
            cy={noise(i * 5.3 + 1) * sky * 0.62}
            r={0.7 + noise(i) * 0.9}
            opacity={0.35 + noise(i * 9) * 0.5}
          />
        ))}
      </g>
      <g className="lx-aurora-b" fill="url(#lx-violet)">
        {curtain(w, sky * 0.44, sky * 0.5, 4.2).map((c) => (
          <path key={c.d} d={c.d} opacity={c.o * 0.8} />
        ))}
      </g>
      <g className="lx-aurora-a" fill="url(#lx-green)">
        {curtain(w, sky * 0.58, sky * 0.62, 1.1).map((c) => (
          <path key={c.d} d={c.d} opacity={c.o} />
        ))}
      </g>
      <path d={far.rock} fill="#173a5c" />
      <path d={far.snow} fill="#8fb8d6" opacity="0.75" />
      <path d={near.rock} fill="#0d2743" />
      <path d={near.snow} fill="#c3dff0" opacity="0.7" />
      <rect y={sky} width={w} height={h - sky} fill="url(#lx-sea)" />
      <path d={`M0 ${sky} H${w}`} stroke="#a7f3e4" strokeOpacity="0.55" strokeWidth="1.5" />
      <g fill="none" stroke="#a7f3e4" strokeLinecap="round">
        {Array.from({ length: waves }, (_, i) => i).map((i) => {
          const t = noise(i * 3.3) ** 1.3;
          const y = sky + 8 + t * (h - sky - 20);
          const long = 10 + t * 34;
          const x = noise(i * 8.1 + 4) * w;
          return (
            <path
              key={i}
              d={`M${x.toFixed(1)} ${y.toFixed(1)} q${(long / 2).toFixed(1)} ${(2 + t * 4).toFixed(1)} ${long.toFixed(1)} 0`}
              strokeWidth={1 + t}
              opacity={0.26 - t * 0.12}
            />
          );
        })}
      </g>
      {spot ? (
        <ellipse
          cx={spot.x}
          cy={spot.y + 18}
          rx={geo.size * 1.35}
          ry={geo.size * 0.8}
          fill="url(#lx-spot)"
        />
      ) : null}
      {geo.links.map((l, i) => {
        const on = walked(i, p);
        return (
          <g key={`${l.from.x}:${l.from.y}`}>
            {stones(l, step, geo.size * 0.56).map((q, k) => {
              const u = (geo.mode === "largo" ? 1 : 0.72) * (0.8 + noise(i * 17 + k) * 0.5);
              const x = q.x + (noise(i * 7 + k * 3) - 0.5) * 8;
              const y = q.y + (noise(i * 5 + k * 9) - 0.5) * 8;
              return on ? (
                <g key={`${q.x}:${q.y}`}>
                  <ellipse cx={x} cy={y + 4 * u} rx={12 * u} ry={5.5 * u} fill="#5fa3cf" />
                  <ellipse cx={x} cy={y} rx={12 * u} ry={5.5 * u} fill="#eef8ff" />
                </g>
              ) : (
                <ellipse
                  key={`${q.x}:${q.y}`}
                  cx={x}
                  cy={y}
                  rx={11 * u}
                  ry={4.8 * u}
                  fill="#2a6d86"
                  opacity="0.6"
                />
              );
            })}
          </g>
        );
      })}
    </>
  );
}

/** Rota na altura da água, e não no meio da construção. */
const waterline = (p: Pt, size: number): Pt => ({ x: p.x, y: p.y + size * 0.17 });

export const scene: Scene = {
  layout: {
    row: { largo: 192, coluna: 118, compacto: 104 },
    size: { largo: 128, coluna: 92, compacto: 76 },
    top: { largo: SKY.largo - 18, coluna: SKY.coluna - 6, compacto: SKY.compacto - 4 },
    bottom: { largo: 22, coluna: 18, compacto: 12 },
    shift: ({ index, mode }) =>
      mode === "coluna"
        ? { x: index % 2 ? 42 : 6, y: 0 }
        : {
            x: (noise(index * 4.1) - 0.5) * (mode === "largo" ? 40 : 6),
            y: index % 2 ? (mode === "largo" ? 18 : 10) : 0,
          },
    link: (a, b, ctx) => {
      const { size, mode } = ctx.geometry;
      return curveLink(
        waterline(a, size),
        waterline(b, size),
        ctx,
        0.5,
        mode === "largo" ? 60 : 24,
      );
    },
  },
  Backdrop,
  Station,
  companion: ({ geo, current, finished }) => {
    const p = geo.points[finished ? geo.points.length - 1 : current] ?? { x: 0, y: 0 };
    const size = geo.mode === "largo" ? 74 : 48;
    return {
      x: Math.max(size / 2 + 2, p.x - geo.size * 0.4),
      y: p.y + geo.size * 0.2 - size * 0.42,
      size,
    };
  },
  Runner: () => <span className="lx-glint" />,
  speed: 170,
};
