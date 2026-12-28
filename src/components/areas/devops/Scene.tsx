// DevOps: canal com eclusas visto de cima. Cada fase é uma bacia. Vazia: fundo de pedra, comportas
// fechadas e a marca da carga. Enchendo: água pela metade. Aberta: água cheia e gente na margem.
import type { ReactNode } from "react";
import { range, round1 } from "@/components/lesson/draw";
import {
  along,
  type Geometry,
  type LinkContext,
  noise,
  type Path,
  type Pt,
  samplePath,
  toD,
} from "@/components/map/geometry";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";
import type { TopicStatus } from "@/domain/state";
import {
  BARK,
  BRICK,
  CARGAS,
  CLOTH,
  Crown,
  DEEP,
  FOAM,
  Folk,
  INK,
  LIME,
  Sail,
  STONE,
  STONE2,
  STONE3,
  WATER,
} from "./cargas";

/** Trecho em que o canal passa por cima de um rio. */
const BRIDGE = 7;

function Station({ index, state, here }: StationProps) {
  const load = CARGAS[index % CARGAS.length];
  if (state === "todo" && !here) return <g className="dv-mark">{load}</g>;
  return <g transform={state === "done" ? undefined : "rotate(9) translate(0 2)"}>{load}</g>;
}

const ROW = { largo: 292, coluna: 142, compacto: 104 } as const;
const SIZE = { largo: 140, coluna: 88, compacto: 66 } as const;
const WIDE = { largo: 40, coluna: 25, compacto: 20 } as const;

/** Curva macia por todos os pontos, dentro de `min` a `max`. */
function ride(pts: readonly Pt[], min = -40, max = 9999): Path {
  const at = (i: number) => pts[Math.max(0, Math.min(pts.length - 1, i))] as Pt;
  const pull = (i: number, s: number) => ({
    x: Math.max(min, Math.min(max, at(i).x + (s * (at(i + 1).x - at(i - 1).x)) / 6)),
    y: at(i).y + (s * (at(i + 1).y - at(i - 1).y)) / 6,
  });
  return {
    from: at(0),
    steps: pts.slice(1).map((to, i) => ({ c1: pull(i, 1), c2: pull(i + 1, -1), to })),
  };
}

/** Bojo na mesma linha, volta na beira do mapa ou, no celular, descida. */
function link(a: Pt, b: Pt, ctx: LinkContext): Path {
  const { width, size, mode } = ctx.geometry;
  const y = (t: number) => a.y + (b.y - a.y) * t;
  const mid = (a.x + b.x) / 2;
  if (mode === "coluna") {
    const lip = size * 0.56;
    return ride([
      a,
      { x: a.x, y: a.y + lip },
      { x: mid + 9, y: y(0.5) },
      { x: b.x, y: b.y - lip },
      b,
    ]);
  }
  const s = ctx.turn || Math.sign(b.x - a.x);
  if (ctx.turn === 0) {
    const gap = Math.abs(b.x - a.x);
    const flat = Math.min(size * 0.54, gap * 0.38);
    const bow = Math.max(-size * 0.3, (size - gap) * 0.24);
    return ride([
      a,
      { x: a.x + s * flat, y: a.y },
      { x: mid, y: y(0.5) + bow },
      { x: b.x - s * flat, y: b.y },
      b,
    ]);
  }
  const edge = WIDE[mode] / 2 + 8;
  const far = s > 0 ? Math.max(a.x, b.x) : Math.min(a.x, b.x);
  const out = far + s * (size * 0.5 + (mode === "largo" ? 92 : 30));
  const x = Math.max(edge, Math.min(width - edge, out));
  const lip = (p: Pt) => p.x + s * Math.min(size * 0.54, Math.abs(x - p.x) * 0.7);
  return ride(
    [a, { x: lip(a), y: a.y }, { x, y: y(0.3) }, { x, y: y(0.7) }, { x: lip(b), y: b.y }, b],
    edge,
    width - edge,
  );
}

const Line = ({
  d,
  c,
  w,
  o,
  dash,
}: {
  d: string;
  c: string;
  w: number;
  o?: number;
  dash?: readonly number[];
}) => (
  <path
    d={d}
    stroke={c}
    strokeWidth={round1(w)}
    strokeOpacity={o}
    strokeDasharray={dash?.map(round1).join(" ")}
    strokeLinecap={dash && dash.length > 2 ? "round" : undefined}
  />
);

/** Contornos, em -56..56 por -48..48. */
const BASINS = [
  "M-56 0 C-56 -30 -30 -47 2 -47 C34 -47 56 -28 56 0 C56 28 32 47 0 47 C-32 47 -56 30 -56 0 Z",
  "M-56 -14 L-34 -47 H36 L56 -16 V18 L38 47 H-34 L-56 18 Z",
  "M-56 -4 C-58 -36 -28 -50 -4 -44 C18 -38 26 -52 42 -40 C58 -28 57 -6 56 6 C54 32 34 48 12 46 C-8 44 -16 50 -34 43 C-52 36 -55 16 -56 -4 Z",
  "M-56 -26 Q-56 -47 -34 -47 H34 Q56 -47 56 -26 V26 Q56 47 34 47 H-34 Q-56 47 -56 26 Z",
] as const;
const shapeOf = (i: number) => (i * 3 + 1) % BASINS.length;

const PAVING =
  "M-56 -24 H56 M-56 -4 H56 M-56 16 H56 M-56 36 H56 M-38 -44 V-24 M0 -44 V-24 M36 -44 V-24 M-20 -24 V-4 M18 -24 V-4 M-40 -4 V16 M40 -4 V16 M-18 16 V36 M20 16 V36";
const SLOPE = "M-70 18 Q-52 2 -34 10 T4 2 T38 -8 T72 -16";
const WAVES = "M-40 32 q6 -5 12 0 t12 0 M22 34 q6 -5 12 0 t12 0";
const WAVES_UP = "M-46 -24 q6 -5 12 0 t12 0 M24 -34 q5 -4 10 0 t10 0";

const SHIRTS = [LIME, BRICK, CLOTH, "#7cc0ff"] as const;

function Rim({ at, i, k, here }: { at: Pt; i: number; k: number; here: boolean }) {
  const d = BASINS[shapeOf(i)] as string;
  return (
    <g transform={`translate(${at.x} ${at.y}) scale(${k})`} fill="none" strokeLinejoin="round">
      <g transform="translate(5 7)">
        <Line d={d} c={INK} w={20} o={0.3} />
      </g>
      {here ? <Line d={d} c={LIME} w={25} /> : null}
      <Line d={d} c={STONE} w={18} />
      <Line d={d} c={STONE3} w={18} dash={[1.6, 13]} />
    </g>
  );
}

function Inside({ at, i, k, state }: { at: Pt; i: number; k: number; state: TopicStatus }) {
  const form = shapeOf(i);
  const d = BASINS[form] as string;
  const done = state === "done";
  return (
    <g transform={`translate(${at.x} ${at.y}) scale(${k})`}>
      <path d={d} fill={done ? WATER : "#8d9c93"} />
      <g clipPath={`url(#dv-b${form})`} fill="none" strokeLinecap="round">
        <g transform="translate(-2 -3)">
          <Line d={d} c={done ? DEEP : "#5d706b"} w={13} o={done ? 0.55 : 1} />
        </g>
        {done ? null : <Line d={PAVING} c="#6d7f78" w={1.6} />}
        {state === "todo" ? (
          <path
            d="M-42 34 C-40 28 -20 28 -16 33 C-14 40 -38 41 -42 34 Z M22 -32 C26 -37 42 -36 44 -31 C42 -26 24 -26 22 -32 Z"
            fill="#4f93b4"
          />
        ) : null}
        {state === "doing" ? (
          <>
            <path d={`${SLOPE} V60 H-70 Z`} fill={WATER} />
            <Line d={SLOPE} c={FOAM} w={4} />
          </>
        ) : null}
        {state === "todo" ? null : (
          <Line d={done ? `${WAVES} ${WAVES_UP}` : WAVES} c="#8fd6fa" w={2.2} />
        )}
      </g>
    </g>
  );
}

/** Par de folhas: fechadas, encostam em bico; abertas, somem na parede. */
function Gate({
  at,
  to,
  r,
  half,
  open,
}: {
  at: Pt;
  to: Pt;
  r: number;
  half: number;
  open: boolean;
}) {
  const a = Math.atan2(to.y - at.y, to.x - at.x);
  const [x, y] = [at.x + Math.cos(a) * r, at.y + Math.sin(a) * r];
  const k = half / 20;
  const turn = open ? -4 : 62;
  return (
    <g
      transform={`translate(${round1(x)} ${round1(y)}) rotate(${round1((a * 180) / Math.PI)}) scale(${round1(k * 100) / 100})`}
    >
      {[1, -1].map((s) => (
        <g
          key={s}
          transform={`scale(1 ${s}) translate(-4 21) rotate(${-turn})`}
          strokeLinecap="round"
        >
          <path
            d="M-15 2 H24"
            stroke={INK}
            strokeOpacity="0.35"
            strokeWidth="7"
            transform="translate(1 3)"
          />
          <path d="M0 0 H23" stroke={BARK} strokeWidth="7" strokeLinecap="butt" />
          <path d="M-17 0 H4" stroke={CLOTH} strokeWidth="5.6" />
          <path d="M-17 0 h0.1" stroke={BRICK} strokeWidth="5.6" />
        </g>
      ))}
    </g>
  );
}

/** Chão de cada camada: horta, vila, pedreira, mata e beira do lago. */
const LANDS = [
  ["#2f6b50", "#3a7a54", "#4a7f4c", "#356f5b"],
  ["#35694f", "#437552", "#3a6a5a", "#4b7a50"],
  ["#4e6f5e", "#5a7565", "#446a59", "#637a68"],
  ["#265e4a", "#2d6a4e", "#235647", "#337052"],
  ["#2d6a5a", "#357660", "#2a6157", "#3b7a5c"],
] as const;
const landAt = (geo: Geometry, y: number) =>
  (geo.rows.findLast((r) => r.top - 40 <= y)?.group ?? 0) % LANDS.length;

const line = (pts: readonly Pt[]) => pts.map((p) => `${round1(p.x)} ${round1(p.y)}`).join(" L");

type Kind = "arvore" | "casa" | "pedra" | "junco";
interface Spot extends Pt {
  kind: Kind;
  seed: number;
}
/** Em cada chão: parte que não é árvore, o que é, e quanto fica coberto. */
const GROWS: readonly (readonly [number, Kind, number])[] = [
  [0.34, "junco", 0.62],
  [0.62, "casa", 0.72],
  [0.66, "pedra", 0.62],
  [0, "arvore", 0.95],
  [0.3, "casa", 0.62],
];

/** Onde cabe enfeite: longe da água, das bacias e dos nomes. */
function spots(geo: Geometry, water: readonly Pt[]): Spot[] {
  const { mode, size, width, height, points, rows, cell } = geo;
  const step = mode === "largo" ? 50 : 32;
  const wide = WIDE[mode] / 2 + step * 0.52;
  const pad = step * 0.36;
  const [cols, lines] = [Math.ceil(width / step), Math.ceil(height / step)];
  const names = points.map((p) =>
    mode === "coluna"
      ? { l: p.x + size * 0.4, r: width, t: p.y - 32, b: p.y + 32 }
      : {
          l: p.x - cell / 2,
          r: p.x + cell / 2,
          t: p.y,
          b: p.y + size / 2 + (mode === "largo" ? 74 : 34),
        },
  );
  const titles = rows
    .filter((r, i) => rows[i - 1]?.group !== r.group)
    .map((r) => {
      const right = mode === "coluna" || r.dir === 1;
      return { l: right ? width - 260 : 0, r: right ? width : 260, t: r.top - 46, b: r.top + 4 };
    });
  const taken = [...names, ...titles];
  return range(cols * lines).flatMap((n) => {
    const seed = n * 1.37 + width * 0.01;
    const x = ((n % cols) + 0.5 + (noise(seed) - 0.5) * 0.7) * step;
    const y = (Math.floor(n / cols) + 0.5 + (noise(seed + 9) - 0.5) * 0.7) * step;
    const near = (pts: readonly Pt[], d: number) =>
      pts.some((p) => Math.hypot(p.x - x, p.y - y) < d);
    const [part, other, cover] = GROWS[landAt(geo, y)] ?? [0, "arvore", 0.6];
    if (noise(seed + 2) > cover) return [];
    if (taken.some((b) => x > b.l - pad && x < b.r + pad && y > b.t - pad && y < b.b + pad))
      return [];
    if (near(points, size * 0.66 + pad) || near(water, wide)) return [];
    return [{ x, y, kind: noise(seed + 4) < part ? other : "arvore", seed }];
  });
}

const ROOFS = ["#d9785a", "#c9d6d2", "#6f9fc4"] as const;

function Bit({ kind, seed }: { kind: Kind; seed: number }): ReactNode {
  if (kind === "arvore") return <Crown warm={noise(seed + 6) > 0.5} />;
  if (kind === "casa")
    return (
      <g transform={`rotate(${Math.round(noise(seed + 5) * 50 - 25)})`}>
        <path d="M-11 -6 H19 V20 H-8 Z" fill={INK} opacity="0.3" />
        <path d="M-15 -11 H15 V11 H-15 Z" fill={ROOFS[Math.floor(noise(seed + 7) * 3)]} />
        <path d="M-15 0 H15 V11 H-15 Z" fill={INK} opacity="0.24" />
        <path d="M-15 11 H15 V15 H-15 Z M5 -8 h5 v6 h-5 Z" fill={STONE} />
      </g>
    );
  if (kind === "pedra")
    return (
      <>
        <path d="M-9 0 L14 -2 L16 9 L6 16 L-8 12 Z" fill={INK} opacity="0.3" />
        <path d="M-12 -4 L-2 -11 L11 -6 L13 5 L3 12 L-11 8 Z" fill="#93a49c" />
        <path d="M-12 -4 L-2 -11 L11 -6 L1 1 Z" fill="#c4d0c9" />
      </>
    );
  return (
    <path
      d="M-9 9 Q-9 -3 -13 -9 M-4 10 Q-4 -5 -5 -13 M2 10 Q2 -4 5 -12 M7 9 Q8 -1 13 -7"
      fill="none"
      stroke="#9cc56a"
      strokeWidth="2.6"
      strokeLinecap="round"
    />
  );
}

/** Talhões tortos, alguns arados. */
function Fields({ geo }: { geo: Geometry }) {
  const { width, height, mode } = geo;
  const step = mode === "largo" ? 176 : 104;
  const [cols, lines] = [Math.ceil(width / step) + 1, Math.ceil(height / step) + 1];
  const knot = (c: number, l: number): Pt => ({
    x: (c - 0.4 + (noise(c * 7.3 + l * 3.9) - 0.5) * 0.6) * step,
    y: (l - 0.4 + (noise(c * 2.7 + l * 9.1) - 0.5) * 0.6) * step,
  });
  return (
    <>
      {range(cols * lines).map((n) => {
        const [c, l] = [n % cols, Math.floor(n / cols)];
        const quad = `M${line([knot(c, l), knot(c + 1, l), knot(c + 1, l + 1), knot(c, l + 1)])} Z`;
        const tint = LANDS[landAt(geo, (l + 0.1) * step)]?.[Math.floor(noise(n * 1.9) * 4)];
        const till = Math.floor(noise(n * 4.7) * 5);
        return (
          <g key={n}>
            <path d={quad} fill={tint} stroke="#24553f" strokeWidth={mode === "largo" ? 5 : 3} />
            {till < 3 ? <path d={quad} fill={`url(#dv-till${till})`} /> : null}
          </g>
        );
      })}
    </>
  );
}

type Flow = "seco" | "fio" | "cheio";

function Canal({ d, w, flow }: { d: string; w: number; flow: Flow }) {
  const k = w / 40;
  const full = flow === "cheio";
  return (
    <g fill="none" strokeLinejoin="round">
      <Line d={d} c={full ? STONE : STONE2} w={w + 14 * k} />
      <Line d={d} c={STONE3} w={w + 14 * k} dash={[1.8 * k, 14 * k]} />
      <Line d={d} c="#41605f" w={w} />
      <Line d={d} c={full ? WATER : "#84938a"} w={w - 6 * k} />
      {full ? <Line d={d} c="#8fd6fa" w={2.6 * k} dash={[22 * k, 30 * k, 9 * k, 34 * k]} /> : null}
      {flow === "seco" ? (
        <Line d={d} c="#4f93b4" w={9 * k} dash={[8 * k, 54 * k, 2 * k, 38 * k]} />
      ) : null}
      {flow === "fio" ? (
        <>
          <Line d={d} c={WATER} w={w * 0.42} />
          <Line d={d} c={FOAM} w={2.4 * k} dash={[10 * k, 16 * k, 5 * k, 14 * k]} />
        </>
      ) : null}
    </g>
  );
}

/** Rio que cruza o mapa por baixo do canal, no trecho da ponte. */
function riverOf(geo: Geometry): { d: string; pts: Pt[]; at: Pt } | null {
  const bridge = geo.links[BRIDGE];
  const row = geo.rows[geo.rowOf[BRIDGE] ?? 0];
  if (!bridge || !row) return null;
  const at = along(bridge, 0.5);
  const far = geo.width + 30;
  const [s, big] = [row.dir, geo.mode === "largo"];
  const [up, down] = [row.top - (big ? 72 : 26), row.bottom - 8];
  let way: Pt[];
  if (geo.mode === "coluna") way = [{ x: -30, y: at.y + 14 }, at, { x: far, y: at.y - 10 }];
  else if (geo.rowOf[BRIDGE] !== geo.rowOf[BRIDGE + 1]) return null;
  else {
    way = [
      { x: far, y: up - 14 },
      { x: at.x + 170, y: up },
      { x: at.x + 12, y: (up + at.y) / 2 },
      at,
      { x: at.x - 10, y: (at.y + down) / 2 },
      { x: at.x - 150, y: down },
      { x: at.x - 330, y: down + 10 },
      { x: -30, y: down - 4 },
    ].map((p) => (s === 1 ? p : { x: 2 * at.x - p.x, y: p.y }));
  }
  const path = ride(way);
  return { d: toD(path), pts: samplePath(path, 30), at };
}

const Arches = ({ at, w }: { at: Pt; w: number }) => (
  <g transform={`translate(${round1(at.x)} ${round1(at.y + w / 2)}) scale(${w / 40})`}>
    <path d="M-50 0 H50 V34 H-50 Z" fill={INK} opacity="0.32" />
    <path
      d="M-50 0 H50 V25 H-45 V20 a12 11 0 0 1 24 0 V25 H-12 V20 a12 11 0 0 1 24 0 V25 H21 V20 a12 11 0 0 1 24 0 V25 H50 V0 Z M-50 0 V25 H-45 V8 Z"
      fill={STONE2}
    />
  </g>
);

/** Lago alto, no fim. `wet`: o ponto está nele ou na areia. */
function lakeOf(geo: Geometry): { d: string; wet: (p: Pt) => boolean; boats: Pt[] } {
  const { width: w, height: h, mode, size, points, rows } = geo;
  const p = points.at(-1) ?? { x: 0, y: 0 };
  const flip = rows.at(-1)?.dir === -1;
  const x = (v: number) => (flip ? w - v : v);
  const u = size / (mode === "largo" ? 140 : 180);
  const room = w - x(p.x) - size * 0.74;
  // A praia passa por fora do nome da última fase.
  const far = mode === "largo" ? Math.min(1.02, (w - x(p.x) - 118) / room) : 1.02;
  const shore: Pt[] =
    mode === "coluna"
      ? [0, 0.3, 0.6, 0.9, 1.1].map((t, i) => ({
          x: w * t,
          y: p.y + size * (0.84 - (i % 2) * 0.12),
        }))
      : [
          [-0.1, -108],
          [0.5, -96],
          [0.84, -46],
          [far, 30],
          [far, (h - p.y) * 0.62],
          [2, h - p.y],
        ].map(([t = 0, dy = 0]) => ({ x: x(w - room * t), y: p.y + dy * (dy > 31 ? 1 : u) }));
  const corner = mode === "coluna" ? `V${h + 9} H-9` : `V${h + 9} H${x(w + 9)} V${p.y - 108 * u}`;
  const near = samplePath(ride(shore), 8);
  return {
    d: `${toD(ride(shore))} ${corner} Z`,
    wet: (q) =>
      near.some((e) =>
        mode === "coluna" ? q.y > e.y - 24 : Math.abs(e.y - q.y) < 24 && x(q.x) > x(e.x) - 34,
      ),
    boats:
      mode === "coluna"
        ? [{ x: w * 0.68, y: p.y + size * 1.1 }]
        : [
            { x: x(w - room * 0.42), y: p.y - 44 * u },
            { x: x(w - room * 0.74), y: p.y + 96 * u },
          ],
  };
}

function Backdrop(p: SceneProps) {
  const { geo, states } = p;
  const { width: w, height: h, size, mode, points, links } = geo;
  const k = size / 128;
  const wide = WIDE[mode];
  const [first, last] = [points[0] as Pt, points.at(-1) as Pt];
  const river = riverOf(geo);
  const lake = lakeOf(geo);
  const down = mode === "coluna";
  const side = geo.rows.at(-1)?.dir ?? 1;
  const mouth: Pt = down ? { x: first.x, y: -20 } : { x: -20, y: first.y + 18 };
  const exit: Pt = down
    ? { x: last.x, y: last.y + size * 1.1 }
    : { x: last.x + side * (size * 0.5 + (side === 1 ? w - last.x : last.x) * 0.24), y: last.y };
  const wet = [mouth, exit, ...links.flatMap((l) => samplePath(l, 12)), ...(river?.pts ?? [])];
  const here = p.finished ? -1 : p.current;
  const flowOf = (i: number): Flow => (walked(i, p) ? "cheio" : i === p.current ? "fio" : "seco");
  /** Vizinho de caminho: para onde a boca da bacia aponta. */
  const ahead = (i: number): Pt => links[i]?.steps[0]?.to ?? exit;
  const behind = (i: number): Pt => links[i - 1]?.steps.at(-2)?.to ?? mouth;
  const lip = (down ? 50 : 58) * k + wide * 0.12;
  return (
    <>
      <defs>
        {BASINS.map((d, i) => (
          <clipPath key={d} id={`dv-b${i}`}>
            <path d={d} />
          </clipPath>
        ))}
        {[24, -38, 82].map((a, i) => (
          <pattern
            key={a}
            id={`dv-till${i}`}
            width="11"
            height="11"
            patternUnits="userSpaceOnUse"
            patternTransform={`rotate(${a})`}
          >
            <path d="M0 3 H11" stroke="#f3f7c9" strokeOpacity="0.13" strokeWidth="3" />
            <path d="M0 7.6 H11" stroke={INK} strokeOpacity="0.14" strokeWidth="2.4" />
          </pattern>
        ))}
        <radialGradient id="dv-lamp">
          <stop offset="0" stopColor="#ffe9ae" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffdf85" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="dv-sun" cx="0.1" cy="0" r="1">
          <stop offset="0" stopColor="#fff3c4" stopOpacity="0.3" />
          <stop offset="0.5" stopColor="#fff3c4" stopOpacity="0" />
          <stop offset="1" stopColor="#0a2c3c" stopOpacity="0.2" />
        </radialGradient>
        <linearGradient id="dv-lake" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#5cc0f0" />
          <stop offset="1" stopColor="#1f86cb" />
        </linearGradient>
      </defs>
      <rect width={w} height={h} fill="#2f6b50" />
      <Fields geo={geo} />
      {river ? (
        <g fill="none">
          <Line d={river.d} c="#8fae6c" w={wide * 0.95} />
          <Line d={river.d} c="#1f7f93" w={wide * 0.72} />
          <Line d={river.d} c="#7fd0d2" w={2.2 * k} dash={[16 * k, 26 * k, 7 * k, 30 * k]} />
        </g>
      ) : null}
      <Canal d={`M${line([last, exit])}`} w={wide} flow={p.finished ? "cheio" : "seco"} />
      <path
        d={lake.d}
        fill="none"
        stroke="#e8e6bf"
        strokeWidth={round1(16 * k)}
        strokeLinejoin="round"
      />
      <path d={lake.d} fill="url(#dv-lake)" />
      {lake.boats.map((q) => (
        <g
          key={q.x}
          transform={`translate(${round1(q.x)} ${round1(q.y)}) scale(${round1(k * (down ? 1.3 : 1) * 100) / 100})`}
        >
          <Sail />
        </g>
      ))}
      {spots(geo, wet)
        .filter((s) => !lake.wet(s))
        .map((s) => (
          <g
            key={s.seed}
            transform={`translate(${round1(s.x)} ${round1(s.y)}) scale(${round1((mode === "largo" ? 1.15 : 0.68) * (0.8 + noise(s.seed + 3) * 0.4) * 100) / 100})`}
          >
            <Bit kind={s.kind} seed={s.seed} />
          </g>
        ))}
      <rect width={w} height={h} fill="url(#dv-sun)" />
      {points.map((q, i) => (
        <Rim key={`${q.x}-${q.y}`} at={q} i={i} k={k} here={i === here} />
      ))}
      {river && !down ? <Arches at={river.at} w={wide} /> : null}
      <Canal d={`M${line([mouth, first])}`} w={wide} flow="cheio" />
      {links.map((l, i) => (
        <Canal key={toD(l)} d={toD(l)} w={wide} flow={flowOf(i)} />
      ))}
      {points.map((q, i) => {
        const state = states[i] ?? "todo";
        const open = state === "done";
        return (
          <g key={`${q.x}-${q.y}`}>
            <Inside at={q} i={i} k={k} state={state} />
            <Gate at={q} to={behind(i)} r={lip} half={wide / 2} open={open} />
            <Gate at={q} to={ahead(i)} r={lip} half={wide / 2} open={open} />
            {open ? (
              <g transform={`translate(${q.x} ${q.y}) scale(${k})`}>
                {[
                  [-47, -44],
                  [44, -47],
                  [55, -35],
                ].map(([x = 0, y = 0], n) => (
                  <Folk key={x} x={x} y={y} c={SHIRTS[(i + n) % SHIRTS.length] as string} />
                ))}
              </g>
            ) : null}
          </g>
        );
      })}
    </>
  );
}

const sway = (i: number, seed: number) => (noise(i * 5.3 + seed) - 0.5) * 2;

export const scene: Scene = {
  layout: {
    row: ROW,
    size: SIZE,
    top: { largo: 54, coluna: 44, compacto: 24 },
    bottom: { largo: 20, coluna: 64, compacto: 14 },
    groupGap: { largo: 46, coluna: 40, compacto: 20 },
    shift: ({ index, mode }) =>
      mode === "coluna"
        ? { x: index % 2 ? 52 : 6, y: 0 }
        : mode === "largo"
          ? { x: sway(index, 1) * 30, y: 48 + sway(index, 4) * 16 }
          : { x: sway(index, 1) * 3, y: 6 + sway(index, 4) * 6 },
    link,
  },
  Backdrop,
  Station,
  // Na grama, ao lado da bacia da vez: não cobre o desenho, o nome nem o título da camada.
  companion: ({ geo, current, finished }) => {
    const i = finished ? geo.points.length - 1 : current;
    const p = geo.points[i] ?? { x: 0, y: 0 };
    const row = geo.rows[geo.rowOf[i] ?? 0];
    const dir = row?.dir ?? 1;
    if (geo.mode === "coluna")
      return i % 2 ? { x: p.x - 70, y: p.y, size: 44 } : { x: p.x - 37, y: p.y - 62, size: 44 };
    if (geo.mode === "compacto")
      return { x: p.x + (row?.items[0] === i ? dir : -dir) * 56, y: p.y + 28, size: 38 };
    return { x: Math.max(38, p.x - dir * 66), y: p.y - 96, size: 70 };
  },
  Runner: () => <span className="dv-barge" />,
  speed: 90,
};
