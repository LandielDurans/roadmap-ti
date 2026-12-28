// O pátio de tingir e secar, no fim da tarde. No novelo: só o novelo e o contorno costurado. No
// tear: meio pano e os fios soltos. Arrematada: pano inteiro, com franja e a ponta do avesso à vista.
import type { ReactNode } from "react";
import { range, round1 } from "@/components/lesson/draw";
import { type Geometry, noise, type Pt } from "@/components/map/geometry";
import type { Scene, SceneProps, StationProps } from "@/components/map/scene";
import { Yarn } from "./Companion";
import {
  Bamboo,
  type Cloth,
  CREAM,
  Flap,
  fringe,
  GOLD,
  HOLE,
  INK,
  LEAF,
  LEAF2,
  LINEN,
  outline,
  P,
  PANOS,
  S,
  WALL,
  WALL2,
  WOOD,
  WOOD2,
  warp,
} from "./panos";

function Pano({
  cloth,
  state,
  here,
  id,
}: {
  cloth: Cloth;
  state: StationProps["state"];
  here: boolean;
  id: string;
}) {
  const { at, turn, c, art, shape, folds = [], bare } = cloth;
  const [x, y, w, h] = at;
  const whole = cloth.whole ?? shape ?? outline(w, h);
  const done = state === "done";
  const cut = done && !bare ? 21 : 0;
  const seen = done ? h : Math.round(h * 0.5);
  return (
    <g transform={turn}>
      <g transform={`translate(${x} ${y})`}>
        {done ? null : (
          <path
            d={whole}
            fill={INK}
            fillOpacity="0.26"
            stroke={here ? CREAM : LINEN}
            strokeOpacity={here ? 1 : 0.62}
            strokeWidth={here ? 3 : 2}
            strokeDasharray="6 5"
            strokeLinecap="round"
          />
        )}
        {cut ? <S d={fringe(w - cut, h - 3)} c={c} w={2} /> : null}
        {state === "todo" ? null : (
          <>
            {done ? null : <S d={warp(shape ? w * 0.5 : w, seen - 2, h - seen, w)} c={c} w={1.8} />}
            <clipPath id={id}>
              <path d={shape ?? outline(w, h, cut)} />
            </clipPath>
            <g clipPath={`url(#${id})`}>
              <svg
                x="-4"
                y="-4"
                width={w + 8}
                height={seen + 8}
                viewBox={`-4 -4 ${w + 8} ${seen + 8}`}
                aria-hidden="true"
              >
                {art}
                {folds.map((f) => (
                  <g key={f}>
                    <P
                      d={`M${w * f} -4 q7 ${h / 2} 2 ${h + 8} h7 q3 ${-h / 2} -3 ${-h - 8} Z`}
                      c={INK}
                      o={0.16}
                    />
                    <P
                      d={`M${w * f - 6} -4 q3 ${h / 2} -2 ${h + 8} h6 q5 ${-h / 2} 1 ${-h - 8} Z`}
                      c="#fff"
                      o={0.16}
                    />
                  </g>
                ))}
              </svg>
            </g>
            {cut ? <Flap w={w} h={h} s={cut} c={c} /> : null}
          </>
        )}
      </g>
    </g>
  );
}

function Station({ index, state, here }: StationProps) {
  const p = PANOS[index % PANOS.length];
  if (!p) return null;
  return (
    <g>
      {here ? <ellipse cy="50" rx={p.half + 14} ry="17" fill={GOLD} opacity="0.5" /> : null}
      <ellipse cx="14" cy="52" rx={p.half + 6} ry="9" fill={INK} opacity="0.34" />
      {p.back}
      {p.cloths.map((c, i) => (
        <Pano key={c.at[0]} cloth={c} state={state} here={here} id={`an-p${index}-${i}`} />
      ))}
      {p.front}
      {state === "done" ? (
        p.done
      ) : (
        <Yarn x={p.ball[0]} y={p.ball[1]} r={state === "doing" ? 8 : 11} c={p.cloths[0]?.c} />
      )}
    </g>
  );
}

/** Onde cada pano ficou: ninguém alinhou o pátio. Largo e celular. */
const LARGO = [
  [-22, 34],
  [16, 62],
  [-26, 58],
  [10, 66],
  [-14, 18],
  [34, 58],
  [-12, 26],
  [20, 30],
  [-16, 66],
  [-8, 24],
  [-36, 60],
  [-24, 58],
  [26, 22],
  [-8, 52],
] as const;
const COLUNA = [8, 34, 20, 52, 18, 38, 48, 14, 40, 28, 12, 6, 40, 22] as const;

const place = (x: number, y: number, k = 1) =>
  `translate(${round1(x)} ${round1(y)}) scale(${round1(k * 10) / 10})`;

/** Lado e lugar do poste em que o bicho-preguiça se pendura. */
function perch({ geo, current, finished }: SceneProps): Pt & { size: number } {
  const { mode, points, size, width, rowOf } = geo;
  const i = finished ? points.length - 1 : current;
  const p = points[i] ?? { x: 0, y: 0 };
  if (mode === "coluna") return { x: width - 48, y: p.y + 62, size: 54 };
  const k = size / 120;
  const reach = (n: number, side: number) =>
    ((side < 0 && PANOS[n]?.left) || PANOS[n]?.half || 60) * k;
  /** Folga até o vizinho ou até a beira, de cada lado. */
  const room = (dir: number) =>
    Math.min(
      ...points.map((q, n) =>
        n !== i && rowOf[n] === rowOf[i] && (q.x - p.x) * dir > 0
          ? Math.abs(q.x - p.x) - reach(n, -dir) - reach(i, dir)
          : 9999,
      ),
      (dir > 0 ? width - p.x : p.x) - reach(i, dir),
    );
  const dir = room(1) >= room(-1) ? 1 : -1;
  const free = room(dir);
  if (mode === "largo" && free > 68) {
    const s = Math.min(86, free);
    return { x: p.x + dir * (reach(i, dir) + s * 0.5), y: p.y - size * 0.1, size: s };
  }
  // Fileira apertada: desce para o lado do nome.
  const side = mode === "compacto" ? (p.x > width / 2 ? -1 : 1) : dir;
  const [s, gap, down] =
    mode === "largo" ? [64, 124, 44] : [32, Math.min(42, geo.cell / 2 + 4), 18];
  const x = Math.max(s * 0.5, Math.min(width - s * 0.5, p.x + side * gap));
  return { x, y: p.y + size * 0.5 + down, size: s };
}

type Kind = "tina" | "vaso" | "bacia" | "cesto" | "tufo" | "folha";
const DYES = ["#7fe3cf", "#ff9b6a", "#8ecbff", "#ffa8c0", "#d9b3ff", "#ffd27a"];

function Prop({ kind, seed }: { kind: Kind; seed: number }): ReactNode {
  const dye = DYES[Math.floor(noise(seed + 2) * DYES.length)] ?? LINEN;
  if (kind === "tina" || kind === "bacia") {
    const [w, h] = kind === "tina" ? [26, 24] : [18, 8];
    return (
      <>
        <ellipse cx="6" cy={h + 3} rx={w + 5} ry="7" fill={INK} opacity="0.3" />
        <P
          d={`M${-w} 0 L${-w + 4} ${h} Q0 ${h + 9} ${w - 4} ${h} L${w} 0 Z`}
          c={kind === "tina" ? WOOD : "#c98a94"}
        />
        <P
          d={`M4 6 L${w} 0 L${w - 4} ${h} Q${w / 2} ${h + 6} 4 ${h + 5} Z`}
          c={kind === "tina" ? WOOD2 : "#94586c"}
          o={0.7}
        />
        <ellipse rx={w} ry="8" fill={kind === "tina" ? "#e0a56c" : "#f0b9b4"} />
        <ellipse rx={w - 4} ry="5.6" fill={dye} />
        <ellipse cx="-6" cy="-1.4" rx={w * 0.34} ry="1.6" fill="#fff" opacity="0.5" />
      </>
    );
  }
  if (kind === "cesto")
    return (
      <>
        <ellipse cx="6" cy="17" rx="24" ry="6" fill={INK} opacity="0.3" />
        <Yarn x={-9} y={-3} r={9} c={dye} />
        <Yarn x={9} y={-4} r={9} c={DYES[Math.floor(noise(seed + 5) * 6)]} />
        <P d="M-21 0 H21 L16 17 Q0 21 -16 17 Z" c="#c78f4e" />
        <S d="M-19 6 H19 M-17 12 H17 M-10 1 L-8 18 M0 1 V19 M10 1 L8 18" c={WOOD2} w={1.8} />
      </>
    );
  if (kind === "vaso")
    return (
      <>
        <ellipse cx="6" cy="17" rx="18" ry="5" fill={INK} opacity="0.3" />
        <S
          d="M0 0 C-2 -14 -14 -16 -18 -26 M0 0 C0 -16 2 -20 -2 -36 M0 0 C2 -14 12 -16 18 -24"
          c={LEAF2}
          w={7}
        />
        <S
          d="M0 0 C-2 -14 -13 -16 -17 -24 M0 0 C0 -16 2 -20 -2 -33 M0 0 C2 -14 11 -16 16 -22"
          c={LEAF}
          w={3}
        />
        <P d="M-14 -2 H14 L10 17 H-10 Z" c="#c9654a" />
        <P d="M-16 -5 H16 V2 H-16 Z" c="#e98a63" />
      </>
    );
  if (kind === "tufo")
    return (
      <S
        d="M-7 6 Q-8 -1 -12 -5 M-2 7 Q-3 -3 -4 -9 M3 7 Q3 -3 7 -8 M7 6 Q9 0 13 -2"
        c={LEAF}
        w={2.6}
      />
    );
  return <P d="M-7 2 C-4 -5 4 -6 8 -2 C4 4 -2 6 -7 2 Z" c={noise(seed) > 0.5 ? "#c98a5a" : LEAF} />;
}

/** Enfeite só onde sobra chão: longe dos panos, dos nomes e do poste. */
function props(geo: Geometry, post: Pt, top: number) {
  const { mode, size, width, height, points, cell, rows } = geo;
  const big = mode === "largo";
  const k = big ? 1 : mode === "coluna" ? 0.7 : 0.55;
  const step = (mode === "compacto" ? 124 : 80) * k;
  const cols = Math.ceil(width / step);
  return range(cols * Math.ceil(height / step)).flatMap((n) => {
    const seed = n * 1.37 + width * 0.013;
    const x = ((n % cols) + 0.5 + (noise(seed) - 0.5) * 0.7) * step;
    const y = (Math.floor(n / cols) + 0.5 + (noise(seed + 9) - 0.5) * 0.7) * step;
    const busy = points.some(({ x: px, y: py }, i) => {
      const half = ((PANOS[i]?.half ?? 60) * size) / 120 + 32 * k;
      const cloth = Math.abs(x - px) < half && y > py - size * 0.86 && y < py + size * 0.62;
      const name =
        mode === "coluna"
          ? x > px && Math.abs(y - py) < 46
          : Math.abs(x - px) < cell / 2 + 26 * k && y > py && y < py + size / 2 + (big ? 76 : 42);
      return cloth || name;
    });
    const title = rows.some(
      (r, i) => rows[i - 1]?.group !== r.group && y > r.top - 108 * k && y < r.top + 26 * k,
    );
    if (
      busy ||
      title ||
      y < top + 30 * k ||
      y > height - 26 * k ||
      x < 22 * k ||
      x > width - 26 * k
    )
      return [];
    if (Math.hypot(x - post.x, y - post.y) < 84 * k) return [];
    const roll = noise(seed + 4);
    const kind: Kind =
      roll < 0.17
        ? "tina"
        : roll < 0.29
          ? "vaso"
          : roll < 0.4
            ? "bacia"
            : roll < 0.5
              ? "cesto"
              : roll < 0.74
                ? "tufo"
                : "folha";
    return [{ x, y, kind, seed, k: k * (0.86 + noise(seed + 3) * 0.3) }];
  });
}

/** Mancha de chão de contorno solto, em volta de um ponto. */
function patch(x: number, y: number, rx: number, ry: number, seed: number): string {
  const pts = range(9).map((i) => {
    const a = (i / 9) * Math.PI * 2;
    const r = 0.84 + noise(seed + i * 2.1) * 0.32;
    return { x: x + Math.cos(a) * rx * r, y: y + Math.sin(a) * ry * r };
  });
  const mid = (a: Pt, b: Pt) => `${round1((a.x + b.x) / 2)} ${round1((a.y + b.y) / 2)}`;
  const at = (i: number) => pts[i % 9] as Pt;
  return `M${mid(at(8), at(0))} ${pts
    .map((p, i) => `Q${round1(p.x)} ${round1(p.y)} ${mid(p, at(i + 1))}`)
    .join(" ")} Z`;
}

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h, size, mode, points, rows } = geo;
  const k = size / 148;
  const big = mode === "largo";
  const top = (rows[0]?.top ?? 0) - (big ? 62 : mode === "coluna" ? 44 : 26);
  const post = perch(p);
  const at = (i: number) => points[i] ?? { x: 0, y: 0 };
  const breaks = rows.filter((r, i) => i > 0 && rows[i - 1]?.group !== r.group);
  const pole = post.x - post.size * 0.4;
  const foot = post.y + post.size * (mode === "coluna" ? 0.56 : 0.72);
  return (
    <>
      <defs>
        <linearGradient id="an-chao" x1="0" y1="0" x2="0.5" y2="1">
          <stop offset="0" stopColor="#a86c74" />
          <stop offset="0.4" stopColor="#83506a" />
          <stop offset="1" stopColor="#5a3557" />
        </linearGradient>
        <linearGradient id="an-parede" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#f3bd93" />
          <stop offset="0.6" stopColor={WALL} />
          <stop offset="1" stopColor={WALL2} />
        </linearGradient>
        <pattern id="an-laje" width={96 * k} height={64 * k} patternUnits="userSpaceOnUse">
          <path
            d={`M0 0 H${96 * k} M0 ${32 * k} H${96 * k} M${26 * k} 0 V${32 * k} M${74 * k} 0 V${32 * k} M${4 * k} ${32 * k} V${64 * k} M${52 * k} ${32 * k} V${64 * k}`}
            stroke="#3d2140"
            strokeOpacity="0.2"
            strokeWidth="2.4"
          />
        </pattern>
        <pattern id="an-ladrilho" width={44 * k} height={44 * k} patternUnits="userSpaceOnUse">
          <g transform={`scale(${k})`}>
            <P d="M0 0 H44 V44 H0 Z" c="#c98a86" />
            <P
              d="M22 3 C30 12 30 18 22 22 C14 18 14 12 22 3 Z M22 41 C30 32 30 26 22 22 C14 26 14 32 22 41 Z M3 22 C12 30 18 30 22 22 C18 14 12 14 3 22 Z M41 22 C32 30 26 30 22 22 C26 14 32 14 41 22 Z"
              c="#8f5670"
            />
            <P
              d="M0 0 H9 L0 9 Z M44 0 H35 L44 9 Z M0 44 H9 L0 35 Z M44 44 H35 L44 35 Z"
              c="#e8b59c"
            />
          </g>
        </pattern>
      </defs>
      <rect width={w} height={h} fill="url(#an-chao)" />
      <rect width={w} height={h} fill="url(#an-laje)" />
      {/* tapete de ladrilho na varanda e canteiros de grama */}
      <path
        d={patch(at(1).x, at(1).y + 30 * k, size * 1.35, size * 0.82, 3)}
        fill="url(#an-ladrilho)"
        opacity="0.8"
      />
      <path
        d={patch(at(11).x, at(11).y + 30 * k, size * 1.2, size * 0.78, 8)}
        fill="url(#an-ladrilho)"
        opacity="0.6"
      />
      {[5, 8, 12].map((i) => (
        <g key={i}>
          <path d={patch(at(i).x, at(i).y + 44 * k, size * 1.1, size * 0.5, i)} fill="#33502f" />
          <path
            d={patch(at(i).x - 5 * k, at(i).y + 40 * k, size * 1.02, size * 0.44, i)}
            fill="#4c7040"
          />
        </g>
      ))}
      {/* sol que passa pelo cobogó */}
      {[0.16, 0.44, 0.74].map((v, n) => (
        <g
          key={v}
          transform={`translate(${round1(w * (n % 2 ? 0.48 : 0.06))} ${round1(top + (h - top) * v)}) skewX(38) scale(${round1((big ? 3.1 : 1.7) * 10) / 10})`}
          fill="#ffc98a"
          opacity={0.26 - n * 0.05}
        >
          {range(24).map((i) => (
            <path
              key={i}
              d={HOLE}
              transform={`translate(${(i % 8) * 18} ${Math.floor(i / 8) * 18})`}
            />
          ))}
        </g>
      ))}
      {/* muretas e degraus entre uma parte do pátio e outra */}
      {breaks.map((r, n) => {
        const right = mode === "coluna" || r.dir === 1;
        const y = r.top - (big ? 48 : mode === "coluna" ? 42 : 20);
        const tall = big ? 46 : mode === "coluna" ? 36 : 24;
        const long = w * (big ? 0.36 + noise(n) * 0.1 : mode === "coluna" ? 0.62 : 0.4);
        const x = right ? w - long : 0;
        const steps = right ? x : long;
        return (
          <g key={r.group}>
            <path
              d={`M${x - 8} ${y + tall} h${long + 16} v${9 * k} h${-long - 16} Z`}
              fill={INK}
              opacity="0.3"
            />
            <rect x={x} y={y} width={long} height={tall} fill={right ? WALL2 : WALL} />
            <path
              d={`M${x - 4} ${y} h${long + 8}`}
              stroke="#b9573f"
              strokeWidth={round1(11 * k)}
              strokeLinecap="round"
            />
            <path
              d={`M${x} ${y - 2} h${long}`}
              stroke="#e98a63"
              strokeWidth={round1(6 * k)}
              strokeLinecap="round"
              strokeDasharray={`${round1(6 * k)} ${round1(10 * k)}`}
            />
            {range(3).map((i) => (
              <rect
                key={i}
                x={right ? steps - (i + 1) * 20 * k : steps + i * 20 * k}
                y={y + (tall * (i + 1)) / 4}
                width={20 * k}
                height={(tall * (3 - i)) / 4}
                fill={["#efc3a4", "#dba68c", "#c08e8c"][i]}
              />
            ))}
          </g>
        );
      })}
      {props(geo, post, top).map((s) => (
        <g key={s.seed} transform={place(s.x, s.y, s.k)}>
          <Prop kind={s.kind} seed={s.seed} />
        </g>
      ))}
      {/* a casa, com o cobogó aceso */}
      <rect width={w} height={top} fill="url(#an-parede)" />
      <rect y={top - 9 * k} width={w} height={9 * k} fill="#8a5566" />
      <rect y={top} width={w} height={12 * k} fill={INK} opacity="0.26" />
      {range(Math.ceil(w / (17 * k))).map((i) => (
        <path
          key={i}
          d={`M${round1(i * 17 * k)} 0 h${round1(17 * k)} v${round1(13 * k)} a${round1(8.5 * k)} ${round1(8.5 * k)} 0 0 1 ${round1(-17 * k)} 0 Z`}
          fill={i % 2 ? "#c9654a" : "#b9573f"}
        />
      ))}
      {[0.06, 0.7].slice(0, mode === "coluna" ? 1 : 2).map((v) => (
        <g key={v} transform={place(w * v, top * 0.36, k)}>
          {range(18).map((i) => (
            <path
              key={i}
              d={HOLE}
              transform={`translate(${(i % 9) * 19} ${Math.floor(i / 9) * 19})`}
              fill={i % 4 ? "#fff0c4" : "#ffd493"}
            />
          ))}
        </g>
      ))}
      <g transform={place(w * (mode === "coluna" ? 0.7 : 0.46), top, k)}>
        <P d="M-26 0 V-46 C-26 -66 26 -66 26 -46 V0 Z" c="#4a2440" />
        <P d="M-26 0 V-46 C-26 -58 -14 -62 -6 -61 V0 Z" c="#4c8f86" />
        <P d="M-34 0 H34 V6 H-34 Z" c="#efc3a4" />
      </g>
      {/* poste em que o bicho-preguiça se pendura */}
      <ellipse
        cx={pole + 8}
        cy={foot}
        rx={post.size * 0.3}
        ry={post.size * 0.07}
        fill={INK}
        opacity="0.34"
      />
      <Bamboo
        d={`M${round1(pole)} ${round1(post.y - post.size * 0.5)} V${round1(foot)}`}
        w={big ? 8 : 5}
      />
    </>
  );
}

export const scene: Scene = {
  layout: {
    row: { largo: 292, coluna: 152, compacto: 120 },
    size: { largo: 148, coluna: 100, compacto: 56 },
    top: { largo: 74, coluna: 62, compacto: 44 },
    bottom: { largo: 76, coluna: 40, compacto: 18 },
    groupGap: { largo: 72, coluna: 58, compacto: 32 },
    shift: ({ index, count, mode }) => {
      const [x = 0, y = 0] = LARGO[index] ?? [];
      if (mode === "coluna") return { x: COLUNA[index] ?? 0, y: (y - 40) * 0.14 };
      return mode === "largo"
        ? { x: count === 3 ? Math.max(-28, Math.min(28, x)) : x, y }
        : { x: x * 0.12, y: 22 + y * 0.1 };
    },
    // Nada liga um pano ao outro: a ordem está no número e em quem está pendurado ao lado.
    link: (a, b) => ({ from: a, steps: [{ to: b }] }),
  },
  Backdrop,
  Station,
  companion: perch,
};
