// Full Stack: uma ladeira cortada de lado, ao anoitecer. A linha do bondinho desce em vaivém, um trecho
// de morro por vez, e a ordem vem do trilho. Em obra: só os dormentes e a plataforma tracejada, com o
// contorno do que falta. Em teste: trilho pronto, carro vazio e lona no lugar do telhado. Em operação:
// telhado, luz, bandeirola e gente esperando.
import { range, round1 } from "@/components/lesson/draw";
import {
  type Geometry,
  type LinkContext,
  type MapMode,
  noise,
  type Path,
  type Pt,
  type Step,
  samplePath,
  toD,
} from "@/components/map/geometry";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";
import { Car, CLAY, CORAL, DEEP, FOAM, INK, LAMP, Shelter, STEEL, STOPS, Trial } from "./stops";

const TUNNEL = 2;
const LOOP = 4;
const VIADUCT = 7;

// ---------- Parada ----------

function Station({ index, state, here }: StationProps) {
  const stop = STOPS[index % STOPS.length];
  if (state === "todo")
    return (
      <g>
        {/* estacas com a linha do pedreiro */}
        <path d="M-52 34 V6 M52 34 V6" stroke={STEEL} strokeWidth="3" strokeLinecap="round" />
        <path d="M-52 11 Q0 17 52 11" fill="none" stroke={STEEL} strokeWidth="1.2" />
        <rect
          x="-55"
          y="30"
          width="110"
          height="10"
          rx="2"
          fill={INK}
          fillOpacity="0.72"
          stroke="#a9d6cf"
          strokeWidth="1.8"
          strokeDasharray="7 5"
        />
        {here ? (
          <>
            <circle cx="-52" cy="0" r="20" fill="url(#fs-glow)" />
            <path d="M-57 -5 H-47 L-46 5 H-58 Z" fill={LAMP} />
            <path d="M-56 -5 Q-52 -13 -48 -5" fill="none" stroke={FOAM} strokeWidth="2" />
            {stop}
          </>
        ) : (
          <g className="fs-ghost">{stop}</g>
        )}
      </g>
    );
  const done = state === "done";
  return (
    <g>
      {done ? (
        <ellipse cy="-4" rx="66" ry="46" fill="url(#fs-glow)" />
      ) : (
        <g transform="translate(-38 28)">
          <Car empty />
        </g>
      )}
      <path
        d="M-48 30 V-34 M48 30 V-34"
        stroke={done ? FOAM : STEEL}
        strokeWidth="3.6"
        strokeLinecap="round"
      />
      <rect x="-57" y="30" width="114" height="10" rx="2" fill={done ? FOAM : STEEL} />
      <path d="M-57 35 H57 V38 a2 2 0 0 1 -2 2 H-55 a2 2 0 0 1 -2 -2 Z" fill="#4f8582" />
      {done ? <Shelter index={index} /> : null}
      <g transform={done ? undefined : "translate(8 0)"}>{stop}</g>
      {done ? null : <Trial />}
    </g>
  );
}

// ---------- Medidas ----------

const ROW = { largo: 258, coluna: 130, compacto: 106 } as const;
const SIZE = { largo: 136, coluna: 86, compacto: 66 } as const;
/** Quanto a ladeira cai de uma ponta à outra de um trecho. */
const FALL = { largo: 74, coluna: 0, compacto: 22 } as const;

/** O trilho passa atrás da plataforma, e não no meio da parada. */
const onRail = (p: Pt, size: number): Pt => ({ x: p.x, y: p.y + size * 0.235 });

/** Reta na plataforma, rampa entre duas paradas. */
function ramp(a: Pt, b: Pt, size: number): Path {
  const s = Math.sign(b.x - a.x) || 1;
  const gap = Math.abs(b.x - a.x);
  const flat = Math.min(size * 0.47, gap * 0.4);
  const [p, q] = [a.x + s * flat, b.x - s * flat];
  const lean = (gap - flat * 2) * 0.42;
  return {
    from: a,
    steps: [
      { to: { x: p, y: a.y } },
      { c1: { x: p + s * lean, y: a.y }, c2: { x: q - s * lean, y: b.y }, to: { x: q, y: b.y } },
      { to: b },
    ],
  };
}

/** Curva fechada na beira do morro, para voltar no sentido contrário no trecho de baixo. */
function hairpin(a: Pt, b: Pt, ctx: LinkContext): Path {
  const { width, size, mode } = ctx.geometry;
  const s = ctx.turn || 1;
  const reach = size * 0.5 + (mode === "largo" ? 78 : 12);
  const far = s > 0 ? Math.max(a.x, b.x) : Math.min(a.x, b.x);
  const x = s > 0 ? Math.min(width - 13, far + reach) : Math.max(13, far - reach);
  const flat = (p: Pt) => p.x + s * Math.min(size * 0.42, Math.abs(x - p.x) * 0.6);
  const r = Math.min(46, (b.y - a.y) * 0.36);
  const steps: Step[] = [
    { to: { x: flat(a), y: a.y } },
    { c1: { x: x - s * 6, y: a.y }, c2: { x, y: a.y + r * 0.3 }, to: { x, y: a.y + r } },
    { to: { x, y: b.y - r } },
    { c1: { x, y: b.y - r * 0.3 }, c2: { x: x - s * 6, y: b.y }, to: { x: flat(b), y: b.y } },
    { to: b },
  ];
  return { from: a, steps };
}

/** Celular: sai pela direita, por baixo do nome, cruza o morro e entra na parada seguinte pela esquerda. */
function switchback(a: Pt, b: Pt, size: number): Path {
  const right = a.x + size * 0.98;
  const left = Math.max(10, Math.min(a.x, b.x) - size * 0.5 - 9);
  const mid = a.y + size * 0.72;
  return {
    from: a,
    steps: [
      { to: { x: a.x + size * 0.36, y: a.y } },
      {
        c1: { x: a.x + size * 0.56, y: a.y },
        c2: { x: right, y: a.y + 6 },
        to: { x: right, y: a.y + 22 },
      },
      { c1: { x: right, y: a.y + 48 }, c2: { x: left, y: a.y + 30 }, to: { x: left, y: mid } },
      { to: { x: left, y: b.y - 26 } },
      {
        c1: { x: left, y: b.y - 6 },
        c2: { x: left + 8, y: b.y },
        to: { x: b.x - size * 0.36, y: b.y },
      },
      { to: b },
    ],
  };
}

// ---------- Terreno ----------

type Rgb = readonly [number, number, number];
const FAR: Rgb = [41, 91, 95];
const NEAR: Rgb = [20, 56, 61];
const tone = (t: number, lift = 0) =>
  `rgb(${FAR.map((v, i) => Math.round(v + ((NEAR[i] as number) - v) * t + lift)).join(" ")})`;

const line = (pts: readonly Pt[], dy = 0) =>
  pts.map((p) => `${round1(p.x)} ${round1(p.y + dy)}`).join(" L");

/** Caminho paralelo, a `d` pixels: os dois trilhos e o desvio saem daqui. */
function beside(pts: readonly Pt[], d: number | ((t: number) => number)): Pt[] {
  return pts.map((p, i) => {
    const [a, b] = [pts[Math.max(0, i - 1)] as Pt, pts[Math.min(pts.length - 1, i + 1)] as Pt];
    const len = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    const off = typeof d === "number" ? d : d(i / (pts.length - 1));
    return { x: p.x - ((b.y - a.y) / len) * off, y: p.y + ((b.x - a.x) / len) * off };
  });
}

/** Chão de cada trecho: o próprio caminho do trilho, um pouco abaixo, até as duas beiras do mapa. */
function grounds(geo: Geometry): Pt[][] {
  const { size, width, mode } = geo;
  return geo.rows.map((row) => {
    const pts: Pt[] = [];
    if (mode === "coluna") {
      const p = onRail(geo.points[row.items[0] ?? 0] as Pt, size);
      const k = noise(row.top * 0.37) * 10;
      pts.push(
        { x: 0, y: p.y - 6 - k },
        { x: p.x - size * 0.5, y: p.y },
        { x: p.x + size * 0.5, y: p.y },
        { x: p.x + size * 0.86, y: p.y + 13 },
        { x: width * 0.72, y: p.y + 24 + k },
        { x: width, y: p.y + 27 },
      );
    } else {
      for (const i of row.items) {
        const link = geo.links[i];
        if (link && row.items.includes(i + 1)) pts.push(...samplePath(link, 10).slice(0, -1));
        else pts.push(onRail(geo.points[i] as Pt, size));
      }
      const [first, last] = [pts[0] as Pt, pts.at(-1) as Pt];
      const edge = row.dir === 1 ? [0, width] : [width, 0];
      const step = size * 0.52 * row.dir;
      pts.unshift(
        { x: edge[0] as number, y: first.y - size * 0.1 },
        { x: first.x - step, y: first.y },
      );
      pts.push({ x: last.x + step, y: last.y }, { x: edge[1] as number, y: last.y + size * 0.12 });
      if (row.dir === -1) pts.reverse();
    }
    return pts.map((p) => ({ x: p.x, y: p.y + size * 0.045 }));
  });
}

/** Grota embaixo do viaduto. */
function gorge(ground: readonly Pt[], at: Pt, size: number): Pt[] {
  const [half, deep] = [size * 0.5, size * 0.21];
  const y = at.y + size * 0.045;
  const side = (s: 1 | -1): Pt[] => [
    { x: at.x + s * half * 1.08, y },
    { x: at.x + s * half * 1.05, y: y + deep * 0.6 },
    { x: at.x + s * half * 0.98, y: y + deep * 0.94 },
  ];
  return [
    ...ground.filter((p) => p.x < at.x - half * 1.08),
    ...side(-1),
    { x: at.x, y: y + deep },
    ...side(1).reverse(),
    ...ground.filter((p) => p.x > at.x + half * 1.08),
  ];
}

const heightAt = (pts: readonly Pt[], x: number): number => {
  const i = Math.max(
    1,
    pts.findIndex((p) => p.x >= x),
  );
  const [a, b] = [pts[i - 1] as Pt, pts[i] as Pt];
  return a.y + ((b.y - a.y) * (x - a.x)) / (b.x - a.x || 1);
};

// ---------- Mata e casas ----------

const GREENS = ["#2c7d70", "#3b9482", "#23685f", "#57a88f"] as const;

/** Três copas: pinheiro, copa redonda e cipreste. A base fica em 0 0. */
function Tree({ kind, tint }: { kind: number; tint: string }) {
  if (kind === 0)
    return (
      <>
        <path d="M-1.6 0 V-8 H1.6 V0 Z" fill={INK} />
        <path d="M0 -36 L9 -20 H5 L12 -6 H-12 L-5 -20 H-9 Z" fill={tint} />
        <path d="M0 -36 L9 -20 H5 L12 -6 H2 Z" fill={INK} opacity="0.24" />
      </>
    );
  if (kind === 1)
    return (
      <>
        <path d="M-1.8 0 V-14 H1.8 V0 Z" fill={INK} />
        <path
          d="M0 -33 C8 -33 13 -27 11 -21 C15 -16 10 -9 3 -10 C-3 -7 -13 -9 -12 -17 C-14 -25 -8 -33 0 -33 Z"
          fill={tint}
        />
        <path
          d="M11 -21 C15 -16 10 -9 3 -10 C-3 -7 -9 -8 -11 -12 C-3 -12 7 -13 11 -21 Z"
          fill={INK}
          opacity="0.24"
        />
      </>
    );
  return (
    <>
      <path d="M0 -40 C7 -30 8 -14 5 -2 H-5 C-8 -14 -7 -30 0 -40 Z" fill={tint} />
      <path d="M0 -40 C7 -30 8 -14 5 -2 H1 C3 -14 3 -28 0 -40 Z" fill={INK} opacity="0.24" />
    </>
  );
}

const WALLS = ["#d8ebe4", "#f0c5ae", "#a7d3cb"] as const;

/** Casa da encosta: a janela acende quando a linha passa a funcionar ali. */
function House({ seed, lit }: { seed: number; lit: boolean }) {
  const wall = WALLS[Math.floor(noise(seed) * WALLS.length)] as string;
  const tall = noise(seed + 3) > 0.5 ? 27 : 19;
  const pane = lit ? LAMP : "#24494d";
  return (
    <g>
      <path d={`M-13 3 V${-tall} H13 V3 Z`} fill={wall} />
      <path d={`M4 3 V${-tall} H13 V3 Z`} fill={INK} opacity="0.16" />
      <path d={`M-16 ${-tall} L-9 ${-tall - 9} H11 L16 ${-tall} Z`} fill={CLAY} />
      <path d={`M-9 ${-tall + 5} h6 v7 h-6 Z M2 ${-tall + 5} h6 v7 h-6 Z`} fill={pane} />
      {tall > 20 ? <path d="M-9 -9 h6 v7 h-6 Z" fill={pane} /> : null}
      <path d="M2 3 V-7 h6 V3 Z" fill={DEEP} />
    </g>
  );
}

interface Spot {
  x: number;
  row: number;
  scale: number;
  house: boolean;
  link: number;
  seed: number;
}

/** Onde cabe enfeite: entre uma parada e a outra, atrás do trilho e longe dos nomes. */
function spots(geo: Geometry): Spot[] {
  const { mode, size, width } = geo;
  const out: Spot[] = [];
  const fill = (from: number, to: number, row: number, link: number, scale: number) => {
    const each = (mode === "compacto" ? 40 : 25) * scale;
    const n = Math.floor((to - from) / each);
    const home =
      n >= 3 && (link !== LOOP || mode !== "largo")
        ? Math.floor(noise(link * 3.7 + row) * (n - 1))
        : -1;
    for (const k of range(Math.max(0, n))) {
      const seed = link * 17 + row * 5 + k * 3.3;
      const x = from + (k + 0.5) * each + (noise(seed) - 0.5) * each * 0.5;
      out.push({
        x,
        row,
        scale: scale * (0.78 + noise(seed + 1) * 0.36),
        house: k === home,
        link,
        seed,
      });
    }
  };
  const scale = mode === "largo" ? 1.12 : mode === "compacto" ? 0.6 : 0.68;
  geo.rows.forEach((row, r) => {
    if (mode === "coluna") {
      if (r % 3 !== 1) fill(width * 0.74, width - 6, r, row.items[0] ?? 0, scale);
      return;
    }
    const xs = row.items.map((i) => (geo.points[i] as Pt).x).sort((a, b) => a - b);
    const clear = size * 0.52;
    for (const i of row.items) {
      if (!row.items.includes(i + 1)) continue;
      const pair = [(geo.points[i] as Pt).x, (geo.points[i + 1] as Pt).x].sort((a, b) => a - b);
      fill((pair[0] as number) + clear, (pair[1] as number) - clear, r, i, scale);
    }
    // Nas beiras, só onde nenhuma curva passa: antes da primeira parada e depois da última.
    if (r === 0) fill(6, (xs[0] as number) - size * 0.76, r, 0, scale);
    if (r === geo.rows.length - 1)
      if (row.dir === 1)
        fill((xs.at(-1) as number) + size * 0.76, width - 6, r, row.items.at(-1) ?? 0, scale);
      else fill(6, (xs[0] as number) - size * 0.76, r, row.items.at(-1) ?? 0, scale);
  });
  return out;
}

/** Pedras e camadas do corte, bem apagadas: os nomes das paradas ficam por cima. */
function Strata({
  ground,
  row,
  geo,
  t,
}: {
  ground: readonly Pt[];
  row: number;
  geo: Geometry;
  t: number;
}) {
  const { width, size } = geo;
  const u = size / 136;
  const n = Math.round(width / 120);
  return (
    <g>
      <path d={`M${line(ground, 26 * u)}`} fill="none" stroke={tone(t, -14)} strokeWidth={7 * u} />
      <path
        d={`M${line(ground, 64 * u)}`}
        fill="none"
        stroke={tone(t, 12)}
        strokeWidth={2}
        strokeDasharray="46 22 12 30"
      />
      <g fill={tone(t, 18)}>
        {range(n).map((i) => {
          const x = (i + noise(row * 9 + i) * 0.9) * (width / n);
          const y = heightAt(ground, x) + (84 + noise(row * 4 + i * 7) * 70) * u;
          const r = (5 + noise(i * 3 + row) * 7) * u;
          return (
            <path
              key={i}
              d={`M${round1(x - r)} ${round1(y)} l${round1(r * 0.5)} ${round1(-r * 0.7)} h${round1(r)} l${round1(r * 0.6)} ${round1(r * 0.6)} l${round1(-r * 0.5)} ${round1(r * 0.6)} h${round1(-r * 1.1)} Z`}
            />
          );
        })}
      </g>
    </g>
  );
}

/** Boca do túnel: a parada fica dentro da pedra. */
function Tunnel({ at, size }: { at: Pt; size: number }) {
  const u = size / 120;
  return (
    <g transform={`translate(${at.x} ${at.y}) scale(${round1(u * 100) / 100})`}>
      <path
        d="M-96 6 L-84 -40 L-62 -78 L-26 -100 L14 -106 L52 -90 L78 -56 L88 -22 L98 8 Z"
        fill="#5b8987"
      />
      <path d="M-84 -40 L-62 -78 L-26 -100 L14 -106 L-8 -92 L-46 -66 L-66 -30 Z" fill="#8db7b2" />
      <path d="M52 -90 L78 -56 L88 -22 L98 8 H74 L70 -36 Z" fill="#3f6d6e" />
      <path d="M-67 6 V-34 A67 60 0 0 1 67 -34 V6 Z" fill="#a9ccc6" />
      <path d="M-60 6 V-32 A60 54 0 0 1 60 -32 V6 Z" fill="#0b1f23" />
      <path
        d="M-66 -40 L-59 -38 M-56 -66 L-50 -61 M-32 -86 L-28 -79 M0 -94 V-86 M32 -86 L28 -79 M56 -66 L50 -61 M66 -40 L59 -38"
        stroke="#5b8987"
        strokeWidth="2.4"
      />
    </g>
  );
}

/** Viaduto: tabuleiro e arcos, com a grota aparecendo pelos vãos. */
function Viaduct({ at, size }: { at: Pt; size: number }) {
  const [w, h] = [size * 1.1, size * 0.25];
  const [x, y] = [at.x - w / 2, at.y + size * 0.03];
  const n = 5;
  const pier = w * 0.045;
  const span = (w - pier * (n + 1)) / n;
  const r = span / 2;
  const holes = range(n)
    .map((i) => {
      const x0 = round1(x + pier + i * (span + pier));
      return `M${x0} ${round1(y + h)} V${round1(y + size * 0.075 + r)} a${round1(r)} ${round1(r)} 0 0 1 ${round1(span)} 0 V${round1(y + h)} Z`;
    })
    .join(" ");
  return (
    <path
      fillRule="evenodd"
      d={`M${round1(x)} ${round1(y)} h${round1(w)} v${round1(h)} h${round1(-w)} Z ${holes}`}
      fill="#9cc4be"
    />
  );
}

// ---------- Trilho ----------

/** Só dormentes onde ainda é obra; com trilhos e cabo onde o carro já passa. */
function Track({ pts, on, k }: { pts: readonly Pt[]; on: boolean; k: number }) {
  const d = `M${line(pts)}`;
  return (
    <g fill="none" strokeLinejoin="round">
      <path d={d} stroke="#0b2226" strokeOpacity="0.45" strokeWidth={round1(17 * k)} />
      <path
        d={d}
        stroke={on ? "#b07f62" : "#86b3ad"}
        strokeWidth={round1((on ? 14 : 12) * k)}
        strokeDasharray={`${round1(3.4 * k)} ${round1(5.6 * k)}`}
      />
      {on ? (
        <>
          {[-4, 4].map((o) => (
            <path
              key={o}
              d={`M${line(beside(pts, o * k))}`}
              stroke={FOAM}
              strokeWidth={round1(2 * k)}
            />
          ))}
          <path d={d} stroke={CORAL} strokeWidth={round1(1.4 * k)} />
        </>
      ) : null}
    </g>
  );
}

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h, size, mode, rows } = geo;
  const k = mode === "largo" ? 1 : mode === "coluna" ? 0.72 : 0.62;
  const at = (i: number) => {
    const q = geo.points[i];
    return q ? onRail(q, size) : undefined;
  };
  const via = at(VIADUCT);
  const cave = at(TUNNEL);
  const lands = grounds(geo).map((g, r) =>
    via && geo.rowOf[VIADUCT] === r ? gorge(g, via, size) : g,
  );
  const top = Math.min(...(lands[0] ?? []).map((q) => q.y));
  const here = p.finished ? undefined : geo.points[p.current];
  const plants = spots(geo);
  const ends = [geo.links[0], geo.links.at(-1)];
  return (
    <>
      <defs>
        <linearGradient id="fs-sky" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#12303a" />
          <stop offset="0.62" stopColor="#2b5f6b" />
          <stop offset="1" stopColor="#6f7f7c" />
        </linearGradient>
        <radialGradient id="fs-dusk">
          <stop offset="0" stopColor="#ffb08d" stopOpacity="0.85" />
          <stop offset="0.45" stopColor="#ff9e7a" stopOpacity="0.34" />
          <stop offset="1" stopColor="#ff9e7a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fs-glow">
          <stop offset="0" stopColor="#ffe3a6" stopOpacity="0.7" />
          <stop offset="0.6" stopColor="#ffd98a" stopOpacity="0.2" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="fs-here">
          <stop offset="0" stopColor="#6ef7dc" stopOpacity="0.42" />
          <stop offset="1" stopColor="#6ef7dc" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill={tone(1)} />
      <rect width={w} height={top + size * 0.7} fill="url(#fs-sky)" />
      <ellipse
        cx={w * 0.36}
        cy={top + size * 0.1}
        rx={Math.max(160, w * 0.36)}
        ry={size * 0.9}
        fill="url(#fs-dusk)"
      />
      <g fill={FOAM}>
        {range(Math.round(w / 46)).map((i) => (
          <circle
            key={i}
            cx={round1(noise(i * 2.3) * w)}
            cy={round1(noise(i * 4.1 + 2) * top * 0.5)}
            r={round1(0.7 + noise(i) * 0.8)}
            opacity="0.7"
          />
        ))}
      </g>
      {/* serra ao longe */}
      <path
        d={`M0 ${round1(top - size * 0.04)} C${round1(w * 0.12)} ${round1(top - size * 0.62)} ${round1(w * 0.24)} ${round1(top - size * 0.5)} ${round1(w * 0.36)} ${round1(top - size * 0.16)} S${round1(w * 0.62)} ${round1(top - size * 0.36)} ${round1(w * 0.76)} ${round1(top - size * 0.02)} S${round1(w * 0.94)} ${round1(top - size * 0.2)} ${w} ${round1(top)} V${round1(top + size)} H0 Z`}
        fill="#3b7377"
      />
      {lands.map((g, r) => {
        const t = rows.length < 2 ? 0 : r / (rows.length - 1);
        const row = rows[r];
        const inside = cave && geo.rowOf[TUNNEL] === r;
        return (
          <g key={row?.top}>
            {plants
              .filter((s) => s.row === r && !(inside && Math.abs(s.x - cave.x) < size * 0.8))
              .map((s) => (
                <g
                  key={s.x}
                  transform={`translate(${round1(s.x)} ${round1(heightAt(g, s.x) - (mode === "coluna" ? 0 : 11 * k))}) scale(${round1(s.scale * 100) / 100})`}
                >
                  {s.house ? (
                    <House seed={s.seed} lit={p.finished || s.link < p.current} />
                  ) : (
                    <Tree
                      kind={Math.floor(noise(s.seed + 5) * 3)}
                      tint={GREENS[Math.floor(noise(s.seed + 8) * GREENS.length)] as string}
                    />
                  )}
                </g>
              ))}
            {inside ? <Tunnel at={cave} size={size} /> : null}
            <path d={`M0 ${h} L${line(g)} L${w} ${h} Z`} fill={tone(t)} />
            <Strata ground={g} row={r} geo={geo} t={t} />
            <path
              d={`M${line(g, 1.6 * k)}`}
              fill="none"
              stroke="#5fb39f"
              strokeWidth={round1(4.6 * k)}
              strokeLinejoin="round"
            />
          </g>
        );
      })}
      {via ? <Viaduct at={via} size={size} /> : null}
      {here ? <circle cx={here.x} cy={here.y} r={size * 0.95} fill="url(#fs-here)" /> : null}
      {/* tocos de trilho além da primeira e da última parada */}
      {ends.map((l, e) => {
        const q = at(e ? geo.points.length - 1 : 0);
        const next = l && (e ? l.from : l.steps.at(-1)?.to);
        if (!q || !next || mode === "coluna") return null;
        const s = Math.sign(q.x - next.x) || 1;
        const x = q.x + s * size * 0.64;
        return (
          <g key={e ? "fim" : "inicio"}>
            <Track pts={[q, { x, y: q.y }]} on={e ? p.finished : p.states[0] !== "todo"} k={k} />
            <path
              d={`M${round1(x)} ${round1(q.y + 6 * k)} V${round1(q.y - 13 * k)}`}
              stroke={CLAY}
              strokeWidth={6 * k}
              strokeLinecap="round"
            />
          </g>
        );
      })}
      {geo.links.map((l, i) => {
        const on = walked(i, p);
        const pts = samplePath(l, 18);
        const loop = i === LOOP && mode !== "compacto" && geo.rowOf[i] === geo.rowOf[i + 1];
        const mid = pts[Math.floor(pts.length / 2)] as Pt;
        const lens = loop
          ? beside(pts.slice(1, -1), (t) => 17 * k * Math.min(1, Math.sin(Math.PI * t) * 1.7))
          : [];
        const passing = lens[Math.floor(lens.length / 2)];
        return (
          <g key={toD(l)}>
            {loop ? <Track pts={lens} on={on} k={k} /> : null}
            <Track pts={pts} on={on} k={k} />
            {loop && on && passing && mid ? (
              <g transform={`translate(${round1(passing.x)} ${round1(passing.y)}) scale(${k})`}>
                <Car />
              </g>
            ) : null}
          </g>
        );
      })}
    </>
  );
}

const sway = (index: number, seed: number) => (noise(index * 5.3 + seed) - 0.5) * 2;
const shift = ({
  index,
  col,
  count,
  mode,
}: {
  index: number;
  col: number;
  count: number;
  mode: MapMode;
}): Pt => {
  if (mode === "coluna") return { x: index % 2 ? 40 : 18, y: 0 };
  const drop = (col / Math.max(1, count - 1)) * FALL[mode];
  return mode === "largo"
    ? { x: sway(index, 1) * 20, y: drop + sway(index, 4) * 5 }
    : { x: sway(index, 1) * 3, y: drop };
};

export const scene: Scene = {
  layout: {
    row: ROW,
    size: SIZE,
    top: { largo: 86, coluna: 46, compacto: 36 },
    bottom: { largo: 44, coluna: 30, compacto: 26 },
    groupGap: { largo: 32, coluna: 44, compacto: 26 },
    shift,
    link: (a, b, ctx) => {
      const { size, mode } = ctx.geometry;
      const [p, q] = [onRail(a, size), onRail(b, size)];
      if (mode === "coluna") return switchback(p, q, size);
      return ctx.turn === 0 ? ramp(p, q, size) : hairpin(p, q, ctx);
    },
  },
  Backdrop,
  Station,
  companion: ({ geo, current, finished }) => {
    const p = geo.points[finished ? geo.points.length - 1 : current] ?? { x: 0, y: 0 };
    const size = geo.mode === "largo" ? 70 : geo.mode === "coluna" ? 42 : 36;
    // Grudada do lado de fora da parada, no poste da esquerda.
    return {
      x: Math.max(size / 2 + 4, p.x - geo.size * (geo.mode === "largo" ? 0.68 : 0.56)),
      y: p.y - geo.size * 0.08,
      size,
    };
  },
  Runner: () => <span className="fs-tram" />,
  speed: 150,
};
