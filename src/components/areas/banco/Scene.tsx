// O quintal da casa de sementes. Dormente: a semente fechada no corte. Brotando: raiz e duas
// folhas. Guardada: planta adulta e frasco. Onde a cutia já passou, a mata cresce.
import type { ReactNode } from "react";
import { range, round1 } from "@/components/lesson/draw";
import {
  type Geometry,
  type LinkContext,
  noise,
  type Path,
  type Pt,
  samplePath,
  toD,
} from "@/components/map/geometry";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";
import { Casa } from "./Casa";
import {
  CREAM,
  DARK,
  DEEP,
  GOLD,
  GREEN,
  INK,
  Jar,
  Leaves,
  LIGHT,
  Line,
  Palm,
  PLANTS,
  Seed,
  SOIL,
  STRAW,
  smooth,
  taper,
  points as toPoints,
} from "./plantas";

/** Terra de cima e corte da frente, de tamanhos diferentes. */
const BEDS = [
  [
    "M-42 16 C-44 4 -22 0 0 0 C24 0 44 5 42 16 C40 24 20 27 0 27 C-20 27 -40 24 -42 16 Z",
    "M-42 16 C-40 24 -20 27 0 27 C20 27 40 24 42 16 C42 34 26 51 2 52 C-24 53 -41 36 -42 16 Z",
  ],
  [
    "M-57 14 C-54 2 -20 1 4 0 C30 -1 56 3 57 13 C56 23 30 26 4 27 C-20 28 -54 25 -57 14 Z",
    "M-57 14 C-54 25 -20 28 4 27 C30 26 56 23 57 13 C57 28 42 43 16 46 C-12 50 -55 42 -57 14 Z",
  ],
  [
    "M-55 12 C-50 1 -20 3 2 0 C24 -2 52 -1 57 9 C58 20 32 22 10 26 C-14 30 -58 25 -55 12 Z",
    "M-55 12 C-58 25 -14 30 10 26 C32 22 58 20 57 9 L52 34 L24 47 L-8 44 L-36 49 L-53 32 Z",
  ],
  [
    "M-52 12 C-48 2 -22 1 0 1 C24 1 50 2 53 13 C52 21 24 24 0 24 C-26 24 -52 21 -52 12 Z",
    "M-52 12 C-52 21 -26 24 0 24 C24 24 52 21 53 13 L46 57 C20 62 -20 62 -45 57 Z",
  ],
  [
    "M-56 13 C-56 2 -40 1 -28 1 C-14 1 -8 5 0 5 C8 5 14 0 28 0 C44 0 57 3 56 14 C54 24 42 26 28 26 C14 26 8 21 0 21 C-8 21 -14 26 -28 26 C-44 26 -56 23 -56 13 Z",
    "M-56 13 C-56 23 -44 26 -28 26 C-14 26 -8 21 0 21 C8 21 14 26 28 26 C42 26 54 24 56 14 C56 34 44 47 28 47 C12 47 6 33 0 32 C-6 33 -12 50 -28 50 C-46 50 -56 34 -56 13 Z",
  ],
] as const;

/** Camadas do corte fundo, com o túnel das formigas. */
const STRATA = (
  <>
    <path d="M-50 32 C-24 27 20 37 50 30 L48 43 C20 49 -22 38 -48 45 Z" fill="#9a5b34" />
    <path d="M-48 45 C-22 38 20 49 48 43 L46 57 C20 62 -20 62 -45 57 Z" fill="#c79358" />
    <path
      d="M-36 24 C-34 34 -24 34 -26 42 C-28 50 -16 52 -10 47"
      fill="none"
      stroke={INK}
      strokeWidth="5"
      strokeLinecap="round"
    />
    <path
      d="M-35 30 h0.1 M-27 37 h0.1 M-25 46 h0.1 M-15 49 h0.1"
      stroke={CREAM}
      strokeWidth="2.4"
      strokeLinecap="round"
    />
  </>
);

function Station({ index, state, here }: StationProps) {
  const p = PLANTS[index % PLANTS.length];
  if (!p) return null;
  const [top, face] = BEDS[p.bed] as (typeof BEDS)[number];
  const done = state === "done";
  const seeds = toPoints(p.seeds);
  const sprouts = p.sprouts ? toPoints(p.sprouts) : seeds.map(({ x }) => ({ x, y: 14 }));
  return (
    <g>
      {here ? (
        <path
          d={`${top} ${face}`}
          fill={STRAW}
          stroke={STRAW}
          strokeWidth="11"
          strokeLinejoin="round"
        />
      ) : null}
      <path d={face} fill="none" stroke="#b07a54" strokeWidth="9" strokeLinejoin="round" />
      <path d={face} fill={SOIL[3]} stroke={INK} strokeWidth="6" strokeLinejoin="round" />
      <path d={face} fill="url(#bd-face)" />
      {p.bed === 3 ? STRATA : null}
      <path d={top} fill={SOIL[0]} />
      <path
        d="M-34 9 Q-20 5 -6 8 M4 7 Q20 3 36 8 M-26 19 Q-8 15 8 18 M18 18 Q28 15 38 16"
        fill="none"
        stroke={SOIL[2]}
        strokeWidth="2.6"
        strokeLinecap="round"
      />
      {done ? (
        <Line
          d="M-46 12 q-3 -6 -7 -8 M-44 11 q0 -6 -2 -11 M-40 9 q2 -6 5 -8 M44 11 q-1 -7 1 -11 M47 12 q3 -6 7 -8"
          c={LIGHT}
          w={2.4}
        />
      ) : null}
      {p.back}
      {done ? p.under : null}
      {state === "doing" && !p.pot ? (
        <Line
          d={seeds
            .map(({ x, y }) => `M${x} ${y} q-3 7 1 12 M${x} ${y + 3} l-6 6 M${x + 1} ${y + 4} l6 5`)
            .join(" ")}
          c={CREAM}
          w={2}
        />
      ) : null}
      {done ? p.grown : null}
      {p.front}
      {done || (p.pot && state === "doing")
        ? null
        : seeds.map(({ x, y }, i) => (
            <Seed key={x} x={x} y={y} form={p.form} c={p.c} turn={i * 24 - 12} />
          ))}
      {state === "doing"
        ? sprouts.map(({ x, y }, i) => (
            <g key={x}>
              <Line
                d={`M${p.pot ? x : seeds[i]?.x} ${p.pot ? y + 2 : (seeds[i]?.y ?? y) - 4} L${x} ${y} Q${x - 2} ${y - 8} ${x} ${y - 14}`}
                c={LIGHT}
                w={3}
              />
              <Leaves
                at={[
                  [x, y - 13, -58, 0.76],
                  [x, y - 13, 54, 0.84],
                ]}
                dark={GREEN}
                light={LIGHT}
              />
            </g>
          ))
        : null}
      {done && p.jar ? <Jar x={p.jar[0]} y={p.jar[1]} s={0.94} c={p.c} /> : null}
    </g>
  );
}

const ROW = { largo: 268, coluna: 146, compacto: 104 } as const;
const SIZE = { largo: 148, coluna: 92, compacto: 66 } as const;

/** A cutia fareja: o caminho nunca é reto. */
function link(a: Pt, b: Pt, ctx: LinkContext): Path {
  const { width, size, mode } = ctx.geometry;
  const y = (t: number) => a.y + (b.y - a.y) * t;
  const foot = size * 0.16;
  if (mode === "coluna") {
    const far = Math.max(a.x, b.x) + size * 0.62;
    return smooth([
      { x: a.x, y: a.y + foot },
      { x: a.x + size * 0.3, y: a.y + size * 0.62 },
      { x: far, y: y(0.52) },
      { x: b.x + size * 0.16, y: b.y - size * 0.44 },
      { x: b.x, y: b.y + foot },
    ]);
  }
  const s = ctx.turn || Math.sign(b.x - a.x);
  const from = { x: a.x, y: a.y + foot };
  const to = { x: b.x, y: b.y + foot };
  if (ctx.turn === 0) {
    const gap = b.x - a.x;
    const swing = Math.min(size * 0.24, Math.abs(gap) * 0.12) * (ctx.index % 2 ? 1 : -1);
    return smooth([
      from,
      { x: a.x + gap * 0.36, y: y(0.3) + foot + swing },
      { x: a.x + gap * 0.64, y: y(0.7) + foot - swing * 0.7 },
      to,
    ]);
  }
  const edge = mode === "largo" ? 26 : 13;
  const far = s > 0 ? Math.max(a.x, b.x) : Math.min(a.x, b.x);
  const out = far + s * (size * 0.5 + (mode === "largo" ? 74 : 26));
  const x = Math.max(edge, Math.min(width - edge, out));
  return smooth(
    [
      from,
      { x: a.x + (x - a.x) * 0.72, y: a.y + foot * 1.3 },
      { x, y: y(0.4) },
      { x: x - s * size * 0.06, y: y(0.72) },
      to,
    ],
    edge,
    width - edge,
  );
}

/** Pegadas a distâncias iguais, um pé de cada lado. */
function prints(path: Path, k: number): ReactNode {
  const pts = samplePath(path, 40);
  const gap = 23 * Math.max(k, 0.62);
  let [since, side] = [gap / 2, 5 * k];
  return pts.map((b, i) => {
    const a = pts[i - 1] ?? b;
    const d = Math.hypot(b.x - a.x, b.y - a.y);
    since += d;
    if (since < gap) return null;
    since -= gap;
    side = -side;
    const [ux, uy] = [(b.x - a.x) / d, (b.y - a.y) / d];
    return (
      <use
        key={`${b.x}`}
        href="#bd-pata"
        transform={place(
          b.x - uy * side,
          b.y + ux * side,
          Math.max(k, 0.56),
          (Math.atan2(uy, ux) * 180) / Math.PI + 90,
        )}
      />
    );
  });
}

/** Terra de cada camada. */
const LANDS = ["#84503a", "#65402f", "#8f6039", "#85432f", "#7b6148"] as const;

const STEP = { largo: [22, 54], coluna: [21, 30], compacto: [4, 14] } as const;

interface Cut {
  group: number;
  line: Pt[];
  tall: number;
}
/** Degraus do terreno: um corte de terra entre uma camada e a seguinte. */
function cutsOf(geo: Geometry): Cut[] {
  const [up, tall] = STEP[geo.mode];
  return geo.rows
    .filter((r, i) => i > 0 && geo.rows[i - 1]?.group !== r.group)
    .map((r) => ({
      group: r.group,
      tall,
      line: range(9).map((i) => ({
        x: -20 + ((geo.width + 40) * i) / 8,
        y: r.top - up - tall / 2 + (noise(r.group * 7 + i * 3.1) - 0.5) * tall * 0.5,
      })),
    }));
}

const place = (x: number, y: number, k = 1, turn = 0) =>
  `translate(${round1(x)} ${round1(y)})${turn ? ` rotate(${Math.round(turn)})` : ""} scale(${Math.round(k * 100) / 100})`;

type Kind = "pedra" | "palha" | "tufo" | "flor";

function Bit({ kind, seed }: { kind: Kind; seed: number }): ReactNode {
  if (kind === "pedra")
    return (
      <>
        <path d="M-10 4 C-11 -5 -2 -9 5 -6 C12 -3 12 6 4 7 C-3 8 -9 8 -10 4 Z" fill={SOIL[2]} />
        <path d="M-9 1 C-9 -6 -2 -9 4 -6 C9 -4 9 1 3 2 C-3 3 -8 4 -9 1 Z" fill="#b08a70" />
      </>
    );
  if (kind === "flor")
    return (
      <>
        <Line d="M0 6 Q-1 0 0 -6 M5 7 Q5 3 7 -1" c={DEEP} w={2} />
        <path
          d="M-4 -8 h0.1 M4 -8 h0.1 M0 -12 h0.1 M0 -5 h0.1"
          stroke={noise(seed) > 0.5 ? CREAM : "#ff9e7a"}
          strokeWidth="5"
          strokeLinecap="round"
        />
        <path d="M0 -8.4 h0.1" stroke={GOLD} strokeWidth="4" strokeLinecap="round" />
      </>
    );
  return (
    <Line
      d="M-6 6 Q-7 -2 -11 -6 M-2 7 Q-3 -4 -4 -10 M2 7 Q3 -4 6 -9 M6 6 Q8 0 12 -3"
      c={kind === "palha" ? "#c39a62" : noise(seed) > 0.5 ? LIGHT : GREEN}
      w={2.4}
    />
  );
}

/** Onde cabe enfeite: longe do caminho, dos canteiros, dos nomes e dos degraus. */
function spots(geo: Geometry, trail: readonly Pt[], green: readonly Pt[], cuts: readonly Cut[]) {
  const { mode, size, width, height, points, rows, cell } = geo;
  const big = mode === "largo";
  const step = big ? 58 : 34;
  const cols = Math.ceil(width / step);
  return range(cols * Math.ceil(height / step)).flatMap((n) => {
    const seed = n * 1.37 + width * 0.01;
    const x = ((n % cols) + 0.5 + (noise(seed) - 0.5) * 0.8) * step;
    const y = (Math.floor(n / cols) + 0.5 + (noise(seed + 9) - 0.5) * 0.8) * step;
    const near = (pts: readonly Pt[], d: number) =>
      pts.some((p) => Math.hypot(p.x - x, p.y - y) < d);
    const named = points.some(({ x: px, y: py }) =>
      mode === "coluna"
        ? x > px && Math.abs(y - py) < 40
        : Math.abs(x - px) < cell / 2 + 22 && y > py - 14 && y < py + size / 2 + (big ? 86 : 42),
    );
    const edge = cuts.some(
      (c) => y > (c.line[0]?.y ?? 0) - 26 && y < (c.line[0]?.y ?? 0) + c.tall * 1.5,
    );
    const lush = near(green, big ? 74 : 40);
    const roll = noise(seed + 4);
    if (named || edge || y < (rows[0]?.top ?? 0) + 20 || (!lush && roll > 0.22)) return [];
    if (near(points, size * 0.62) || near(trail, step * 0.44)) return [];
    const kind: Kind = lush ? (roll < 0.36 ? "flor" : "tufo") : roll < 0.1 ? "pedra" : "palha";
    return [{ x, y, kind, seed, k: (big ? 1.1 : 0.7) * (0.8 + noise(seed + 3) * 0.4) }];
  });
}

/** Raízes na cor das trilhas, vistas onde o degrau corta o chão: descem de um canteiro a outro. */
const ROOTS = [
  [0, 5, "#a9b45c"],
  [2, 4, "#d9a066"],
  [4, 8, "#7cb3ae"],
  [6, 9, "#d98a72"],
  [7, 10, "#bf93b8"],
  [8, 11, "#7cb3ae"],
  [10, 12, "#a59bc4"],
  [11, 13, "#d78f98"],
] as const;

function Root({ a, b, c, y, tall }: { a: Pt; b: Pt; c: string; y: number; tall: number }) {
  const at = (t: number) => a.x + (b.x - a.x) * t;
  const pts = samplePath(
    smooth(
      [-1.3, -0.16, 0.2, -0.1, 0.16, 1.4].map((dy, i) => ({
        x: at([0, 0.1, 0.36, 0.62, 0.88, 1][i] ?? 0),
        y: y + dy * tall,
      })),
    ),
    7,
  );
  const s = Math.sign(b.x - a.x);
  return (
    <>
      <path d={taper(pts, tall * 0.17, tall * 0.08)} fill={INK} opacity="0.4" />
      <path d={taper(pts, tall * 0.12, tall * 0.035)} fill={c} />
      {[9, 14, 19, 24].map((i) => {
        const q = pts[i] as Pt;
        const down = i % 2 ? 1 : -0.7;
        return (
          <path
            key={i}
            d={taper(
              samplePath(
                smooth([
                  q,
                  { x: q.x + s * tall * 0.5, y: q.y + down * tall * 0.2 },
                  { x: q.x + s * tall * 1.1, y: q.y + down * tall * 0.34 },
                ]),
                4,
              ),
              tall * 0.06,
              tall * 0.01,
            )}
            fill={c}
          />
        );
      })}
    </>
  );
}

function Backdrop(p: SceneProps) {
  const { geo, states } = p;
  const { width: w, height: h, size, mode, points, links, rows } = geo;
  const k = size / 148;
  const big = mode === "largo";
  const cuts = cutsOf(geo);
  const groundTop = (rows[0]?.top ?? 0) - (big ? 40 : mode === "coluna" ? 38 : 16);
  const first = points[0] as Pt;
  const last = points.at(-1) as Pt;
  const door: Pt = {
    x: big ? w * 0.27 : mode === "coluna" ? w * 0.27 : w * 0.24,
    y: groundTop + 12 * k,
  };
  const house = big ? 0.98 : mode === "coluna" ? 0.66 : 0.46;
  const start = smooth([
    { x: door.x - 22 * house, y: door.y },
    { x: (door.x + first.x) / 2 + 16 * k, y: door.y + 26 * k },
    { x: first.x + size * 0.3, y: first.y - size * 0.26 },
    { x: first.x, y: first.y + size * 0.16 },
  ]);
  const done = points.filter((_, i) => states[i] === "done");
  const past = links.filter((_, i) => walked(i, p));
  const beds = done
    .map((q) => `M${q.x - size * 0.34} ${round1(q.y + size * 0.22)} h${round1(size * 0.68)}`)
    .join(" ");
  const lush = past.map(toD).join(" ");
  const steps = (ways: readonly Path[]) => ways.flatMap((l) => samplePath(l, 12));
  const landOf = (g: number) => LANDS[g % LANDS.length];
  const bottom = h - (big ? 46 : mode === "coluna" ? 30 : 14);
  /** Linha de terreno de uma ponta à outra do mapa. */
  const ground = (n: number, y: number, amp: number) =>
    toD(
      smooth(
        range(n).map((i) => ({
          x: -10 + ((w + 20) * i) / (n - 1),
          y: y + (noise(i * 4.1 + n) - 0.5) * amp,
        })),
      ),
    );
  return (
    <>
      <defs>
        <linearGradient id="bd-face" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#6d402c" />
          <stop offset="1" stopColor="#3a2016" />
        </linearGradient>
        <linearGradient id="bd-ceu" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#4d5a45" />
          <stop offset="0.5" stopColor="#c98a4e" />
          <stop offset="1" stopColor="#ffd58a" />
        </linearGradient>
        <radialGradient id="bd-sol" cx="0.2" cy="0" r="1">
          <stop offset="0" stopColor="#ffdf9a" stopOpacity="0.34" />
          <stop offset="0.45" stopColor="#ffdf9a" stopOpacity="0.06" />
          <stop offset="1" stopColor="#1b0f0a" stopOpacity="0.18" />
        </radialGradient>
        <g id="bd-pata">
          <path d="M0 5 C-3.4 5 -3.8 0.6 -2.4 -1 C-1.2 -2.6 1.2 -2.6 2.4 -1 C3.8 0.6 3.4 5 0 5 Z" />
          <path
            d="M0 -4.6 V-9 M-3.8 -3.4 L-5.6 -7 M3.8 -3.4 L5.6 -7"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </g>
      </defs>
      <rect width={w} height={h} fill={landOf(0)} />
      {cuts.map((c) => (
        <path key={c.group} d={`${toD(smooth(c.line))} V${h + 9} H-20 Z`} fill={landOf(c.group)} />
      ))}
      {cuts.map((c, n) => {
        const low = c.line.map((q, i) => ({
          x: q.x,
          y: q.y + c.tall * (0.86 + noise(c.group + i * 1.7) * 0.28),
        }));
        const lip = toD(smooth(c.line));
        const face = `${lip} L${toD(smooth([...low].reverse())).slice(1)} Z`;
        return (
          <g key={c.group}>
            <path
              d={toD(smooth(low))}
              fill="none"
              stroke={INK}
              strokeOpacity="0.3"
              strokeWidth={round1(c.tall * 0.34)}
            />
            <clipPath id={`bd-c${n}`}>
              <path d={face} />
            </clipPath>
            <path d={face} fill="url(#bd-face)" />
            <g clipPath={`url(#bd-c${n})`}>
              {ROOTS.slice(n * 2, mode === "coluna" ? n * 2 + 1 : n * 2 + 2).map(([a, b, tint]) => (
                <Root
                  key={tint}
                  a={mode === "coluna" ? { x: -w * 0.12, y: 0 } : (points[a] ?? first)}
                  b={mode === "coluna" ? { x: w * 0.4, y: 0 } : (points[b] ?? last)}
                  c={tint}
                  y={(c.line[4]?.y ?? 0) + c.tall * 0.5}
                  tall={c.tall}
                />
              ))}
            </g>
            <path d={lip} fill="none" stroke="#b07a54" strokeWidth={round1(c.tall * 0.1)} />
          </g>
        );
      })}
      {/* rampa por onde o caminho desce o degrau */}
      {cuts.map((c) => {
        const i = geo.rowOf.findIndex((r) => rows[r]?.group === c.group) - 1;
        const ys = c.line.map((q) => q.y);
        const [t, b] = [Math.min(...ys) - 12 * k, Math.max(...ys) + c.tall * 1.3];
        const way = samplePath(links[i] as Path, 24).filter((q) => q.y > t && q.y < b);
        return way.length > 1 ? (
          <path
            key={c.group}
            d={`M${way.map((q) => `${round1(q.x)} ${round1(q.y)}`).join(" L")}`}
            fill="none"
            stroke={landOf(c.group)}
            strokeWidth={round1((big ? 52 : 40) * k)}
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        ) : null;
      })}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        {(
          [
            [DEEP, 122, 172, 38],
            [DARK, 104, 154, 30],
            ["#5d7a31", 80, 126, 34],
          ] as const
        ).map(([c, thin, wide, gap]) => (
          <g key={c} stroke={c} strokeDasharray={`0.1 ${round1(gap * k)}`}>
            {beds ? <path d={beds} strokeWidth={round1(wide * k)} /> : null}
            {lush ? <path d={lush} strokeWidth={round1(thin * k)} /> : null}
          </g>
        ))}
        {[start, ...past].map((l) => (
          <g key={toD(l)}>
            <path d={toD(l)} stroke={SOIL[2]} strokeWidth={round1(30 * k)} />
            <path d={toD(l)} stroke="#a4704c" strokeWidth={round1(25 * k)} />
          </g>
        ))}
      </g>
      {[start, ...links].map((l, i) => {
        const on = i === 0 || walked(i - 1, p);
        return (
          <g
            key={toD(l)}
            fill={on ? SOIL[2] : STRAW}
            color={on ? SOIL[2] : STRAW}
            opacity={on ? 0.9 : i - 1 === p.current ? 0.7 : 0.38}
          >
            {prints(l, k)}
          </g>
        );
      })}
      {spots(geo, steps([start, ...links]), [...steps(past), ...done], cuts).map((s) => (
        <g key={s.seed} transform={place(s.x, s.y, s.k)}>
          <Bit kind={s.kind} seed={s.seed} />
        </g>
      ))}
      <rect y={groundTop} width={w} height={h} fill="url(#bd-sol)" />
      {/* céu, serra e a casa */}
      <rect width={w} height={groundTop + 1} fill="url(#bd-ceu)" />
      <path
        d={`${ground(7, groundTop * 0.65, groundTop * 0.26)} V${groundTop} H-10 Z`}
        fill="#7d7a45"
      />
      <path
        d={`${ground(13, groundTop * 0.86, groundTop * 0.2)} V${groundTop} H-10 Z`}
        fill={DARK}
      />
      {[0.05, 0.09, 0.47, 0.52, 0.93].map((x, i) => (
        <g key={x} transform={place(w * x, groundTop, k * (1 + noise(i * 3) * 0.5))}>
          <Palm />
        </g>
      ))}
      <path d={`M0 ${groundTop} H${w}`} stroke={DEEP} strokeWidth={round1(6 * k)} />
      <g transform={place(door.x, door.y, house)}>
        <Casa />
      </g>
      {/* corte da frente */}
      <path
        d={`${ground(9, bottom, 14 * k)} V${h + 9} H-10 Z`}
        fill="url(#bd-face)"
        stroke="#a96f48"
        strokeWidth={round1(4 * k)}
      />
      <Root
        a={{ x: -w * 0.08, y: 0 }}
        b={{ x: w * 0.62, y: 0 }}
        c="#a9b45c"
        y={bottom + (h - bottom) * 0.56}
        tall={(h - bottom) * 0.8}
      />
    </>
  );
}

const sway = (i: number, seed: number) => (noise(i * 5.3 + seed) - 0.5) * 2;

export const scene: Scene = {
  layout: {
    row: ROW,
    size: SIZE,
    top: { largo: 86, coluna: 62, compacto: 50 },
    bottom: { largo: 70, coluna: 50, compacto: 24 },
    groupGap: { largo: 58, coluna: 50, compacto: 32 },
    shift: ({ index, mode }) =>
      mode === "coluna"
        ? { x: index % 2 ? 50 : 4, y: sway(index, 4) * 4 }
        : mode === "largo"
          ? { x: sway(index, 1) * 26, y: 30 + sway(index, 4) * 24 }
          : { x: sway(index, 1) * 3, y: 12 + sway(index, 4) * 4 },
    link,
  },
  Backdrop,
  Station,
  // Na trilha, antes do canteiro da vez: não cobre a planta nem o nome.
  companion: ({ geo, current, finished }) => {
    const i = finished ? geo.points.length - 1 : current;
    const p = geo.points[i] ?? { x: 0, y: 0 };
    const row = geo.rows[geo.rowOf[i] ?? 0];
    const dir = row?.dir ?? 1;
    if (geo.mode === "coluna") return { x: Math.max(p.x + 104, 196), y: p.y + 58, size: 50 };
    // Atrás dela, por onde veio; sem espaço na beira, do outro lado.
    const small = geo.mode === "compacto";
    const [far, room] = small ? [47, 18] : [128, 44];
    const back = p.x - dir * far;
    const x = back < room || back > geo.width - room ? p.x + dir * far : back;
    return small ? { x, y: p.y + 44, size: 33 } : { x, y: p.y - 16, size: 82 };
  },
  Runner: () => <span className="bd-formiga" />,
  speed: 46,
};
