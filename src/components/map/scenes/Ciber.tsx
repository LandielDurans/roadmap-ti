// Cibersegurança: planta baixa de uma rede dividida em salas. Cada fase limpa uma sala e empurra o
// vírus para a porta seguinte. Por fazer: chapa só no contorno, com raízes da infecção pelos cantos.
// Em curso: a chapa na mira. Concluída: chapa cheia e trancada. No fim, o vírus está no pote.
import type { ReactNode } from "react";
import { along, type Geometry, noise, type Pt, toD } from "../geometry";
import { traceLink } from "../routes";
import { type Scene, type SceneProps, type StationProps, walked } from "../scene";

const LIME = "#a3e635";
const GREEN = "#4ade80";
const ROT = "#5b1530";
const ROT_EDGE = "#c02552";

/** Um objeto por fase, em traço reto. `currentColor` muda com o estado. */
const GLYPHS: readonly ReactNode[] = [
  // ética e lei: a balança
  <path
    key="0"
    d="M0 -26 V24 M-14 25 H14 M-24 -17 H24 M-24 -17 L-34 6 H-14 Z M24 -17 L14 6 H34 Z"
  />,
  // base técnica: a rede
  <path
    key="1"
    d="M-10 -27 H10 V-11 H-10 Z M-34 11 H-16 V27 H-34 Z M-9 11 H9 V27 H-9 Z M16 11 H34 V27 H16 Z M0 -11 V11 M-25 11 V0 H25 V11"
  />,
  // fundamentos: a chave
  <path key="2" d="M-30 0 a13 13 0 1 0 26 0 a13 13 0 1 0 -26 0 M-4 0 H32 V13 M20 0 V10" />,
  // hacking ético: a lupa sobre a falha
  <path
    key="3"
    d="M-26 -6 a19 19 0 1 0 38 0 a19 19 0 1 0 -38 0 M7 8 L28 28 M-12 -15 V-3 M-12 5 V6"
  />,
  // web e APIs: a janela com cadeado
  <path
    key="4"
    d="M-32 -25 H32 V25 H-32 Z M-32 -12 H32 M-24 -18.5 H-20 M-10 3 H10 V17 H-10 Z M-6 3 V-1 a6 6 0 0 1 12 0 V3"
  />,
  // defesa e resposta: o alarme
  <path
    key="5"
    d="M-18 16 V0 a18 18 0 0 1 36 0 V16 M-27 25 V16 H27 V25 Z M0 -4 V8 M-28 -14 L-34 -18 M28 -14 L34 -18 M0 -26 V-31"
  />,
  // ambientes corporativos: os prédios
  <path
    key="6"
    d="M-28 26 V-26 H2 V26 M2 -8 H28 V26 M-35 26 H35 M-19 -15 H-15 M-11 -15 H-7 M-19 -3 H-15 M-11 -3 H-7 M-19 9 H-15 M-11 9 H-7 M13 3 H18 M13 14 H18"
  />,
  // red team e purple team: as duas bandeiras
  <path
    key="7"
    d="M-20 28 L16 -22 M20 28 L-16 -22 M16 -22 L34 -14 L24 -2 M-16 -22 L-34 -14 L-24 -2"
  />,
  // binários: o bloco de bytes
  <path
    key="8"
    d="M-34 -24 H-24 V-6 H-34 Z M-13 -24 V-6 M-2 -24 H8 V-6 H-2 Z M20 -24 V-6 M32 -24 V-6 M-32 7 V25 M-21 7 H-11 V25 H-21 Z M0 7 V25 M11 7 V25 M22 7 H32 V25 H22 Z"
  />,
  // nível de Estado: o satélite
  <path
    key="9"
    d="M-9 -9 L9 9 M-9 9 V-9 H9 V9 Z M-13 -13 L-31 -31 M13 13 L31 31 M-34 -20 L-20 -34 M20 34 L34 20 M-27 12 A28 28 0 0 0 -12 27 M-18 9 A19 19 0 0 0 -9 18"
  />,
  // governança e carreira: o certificado com selo
  <path
    key="10"
    d="M-32 -25 H32 V14 H12 M-6 14 H-32 V-25 M-20 -13 H20 M-20 -2 H4 M-5 12 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 M-2 20 V31 L3 27 L8 31 V20"
  />,
];

const PLATE = "M-36 -48 H36 L48 -36 V36 L36 48 H-36 L-48 36 V-36 Z";

function Padlock() {
  return (
    <g transform="translate(40 -38)">
      <circle r="17" fill="#07130c" />
      <path d="M-6 -2 V-6 a6 6 0 0 1 12 0 V-2" fill="none" stroke={LIME} strokeWidth="3" />
      <rect x="-9" y="-3" width="18" height="13" fill={LIME} />
      <path d="M0 1 V6" stroke="#07130c" strokeWidth="2.6" />
    </g>
  );
}

function Station({ index, state, here }: StationProps) {
  const done = state === "done";
  const active = !done && (state === "doing" || here);
  const glyph = GLYPHS[index % GLYPHS.length];
  const color = done ? "#06210f" : active ? "#eaffd8" : "#7ea08a";
  return (
    <g>
      <path
        d={PLATE}
        fill={done ? GREEN : active ? "#1a5a35" : "#0c1a12"}
        stroke={done ? "#bbf7d0" : active ? LIME : "#5b7d68"}
        strokeWidth={active ? 3 : 2}
        strokeDasharray={done || active ? undefined : "6 5"}
      />
      <g
        transform="scale(0.96)"
        fill="none"
        stroke={color}
        strokeWidth={done ? 4.5 : 3.2}
        strokeLinecap="square"
        strokeLinejoin="miter"
      >
        {glyph}
      </g>
      {done ? <Padlock /> : null}
      {here ? (
        <path
          className="cs-aim"
          d="M-60 -42 V-60 H-42 M42 -60 H60 V-42 M60 42 V60 H42 M-42 60 H-60 V42"
          fill="none"
          stroke={LIME}
          strokeWidth="4"
        />
      ) : null}
    </g>
  );
}

interface Room {
  index: number;
  x: number;
  y: number;
  w: number;
  h: number;
}

function rooms(geo: Geometry): Room[] {
  const pad = geo.mode === "largo" ? 12 : 6;
  return geo.rows.flatMap((row) => {
    const k = row.items.length;
    const cell = (geo.width - pad * 2) / k;
    return row.items.map((index, col) => {
      const slot = row.dir === 1 ? col : k - 1 - col;
      return { index, x: pad + slot * cell, y: row.top, w: cell, h: row.bottom - row.top };
    });
  });
}

/** Mancha que cresce de um canto da sala: contorno irregular, sempre igual para a mesma sala. */
function creep(corner: Pt, sx: number, sy: number, size: number, seed: number): string {
  const n = 7;
  const pts = Array.from({ length: n + 1 }, (_, i) => {
    const a = (i / n) * (Math.PI / 2);
    const long = i % 2 ? 1 : 0.55;
    const r = size * long * (0.62 + noise(seed + i * 2.7) * 0.6);
    return { x: corner.x + Math.cos(a) * r * sx, y: corner.y + Math.sin(a) * r * sy };
  });
  const f = (v: number) => v.toFixed(1);
  let d = `M${f(corner.x)} ${f(corner.y)} L${f(pts[0]?.x ?? 0)} ${f(pts[0]?.y ?? 0)}`;
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1] as Pt;
    const b = pts[i] as Pt;
    d += ` Q${f(corner.x + (a.x - corner.x) * 0.62 + (b.x - corner.x) * 0.1)} ${f(corner.y + (b.y - corner.y) * 0.62 + (a.y - corner.y) * 0.1)} ${f(b.x)} ${f(b.y)}`;
  }
  return `${d} Z`;
}

function Backdrop(p: SceneProps) {
  const { geo, current, finished, states } = p;
  const { width: w, height: h } = geo;
  const big = geo.mode === "largo";
  const wall = big ? 8 : 6;
  const list = rooms(geo);
  const edge = finished ? undefined : geo.links[current];
  const here = finished ? undefined : geo.points[current];
  // Ondas de defesa: saem da sala atual na direção do vírus.
  const toward = edge && here ? along(edge, 0.3) : undefined;
  const angle =
    toward && here ? (Math.atan2(toward.y - here.y, toward.x - here.x) * 180) / Math.PI : 0;
  return (
    <>
      <defs>
        <pattern id="cs-tiles" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M24 0 H0 V24" fill="none" stroke="#86efac" strokeOpacity="0.1" />
        </pattern>
        <radialGradient id="cs-spot">
          <stop offset="0" stopColor="#a3e635" stopOpacity="0.32" />
          <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="cs-rot">
          <stop offset="0" stopColor="#f43f5e" stopOpacity="0.34" />
          <stop offset="1" stopColor="#f43f5e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill="#050c08" />
      {list.map((r) => {
        const clean = states[r.index] === "done";
        const now = !finished && r.index === current;
        const size = Math.min(r.w, r.h) * (r.index === current + 1 ? 0.42 : 0.3);
        return (
          <g key={r.index}>
            <rect
              x={r.x}
              y={r.y}
              width={r.w}
              height={r.h}
              fill={clean ? "#0e2f1c" : now ? "#103a21" : "#0a130e"}
            />
            {clean || now ? (
              <rect x={r.x} y={r.y} width={r.w} height={r.h} fill="url(#cs-tiles)" />
            ) : null}
            {clean || now ? null : (
              <g
                className={r.index === current + 1 ? "cs-near" : undefined}
                fill={ROT}
                stroke={ROT_EDGE}
                strokeWidth="1.6"
                strokeOpacity="0.75"
                fillOpacity="0.72"
              >
                <path d={creep({ x: r.x, y: r.y }, 1, 1, size, r.index * 3)} />
                <path d={creep({ x: r.x + r.w, y: r.y }, -1, 1, size * 0.8, r.index * 5 + 1)} />
                <path d={creep({ x: r.x + r.w, y: r.y + r.h }, -1, -1, size, r.index * 7 + 2)} />
                {big ? (
                  <path d={creep({ x: r.x, y: r.y + r.h }, 1, -1, size * 0.7, r.index * 11 + 3)} />
                ) : null}
              </g>
            )}
          </g>
        );
      })}
      <g fill="none" stroke="#3f7a58" strokeWidth={wall}>
        {list.map((r) => (
          <rect key={r.index} x={r.x} y={r.y} width={r.w} height={r.h} />
        ))}
      </g>
      <g fill="none" stroke="#07120b" strokeWidth={wall - 4}>
        {list.map((r) => (
          <rect key={r.index} x={r.x} y={r.y} width={r.w} height={r.h} />
        ))}
      </g>
      {here ? <circle cx={here.x} cy={here.y} r={geo.size * 1.45} fill="url(#cs-spot)" /> : null}
      {geo.links.map((l, i) => {
        const on = walked(i, p);
        const door = doorOf(geo, list, i, wall);
        return door ? (
          <g key={toD(l)}>
            <rect
              x={door.x - door.w / 2}
              y={door.y - door.h / 2}
              width={door.w}
              height={door.h}
              fill={on ? "#0e2f1c" : "#0a130e"}
            />
            <path
              d={
                door.side
                  ? `M${door.x - wall} ${door.y - door.h / 2} h${wall * 2} M${door.x - wall} ${door.y + door.h / 2} h${wall * 2}`
                  : `M${door.x - door.w / 2} ${door.y - wall} v${wall * 2} M${door.x + door.w / 2} ${door.y - wall} v${wall * 2}`
              }
              stroke={on ? LIME : "#5b7d68"}
              strokeWidth="4"
            />
          </g>
        ) : null;
      })}
      <g fill="none" strokeLinejoin="round">
        {geo.links.map((l, i) => {
          const d = toD(l);
          if (!walked(i, p))
            return (
              <path
                key={d}
                d={d}
                stroke={i === current ? "#fb7185" : "#8f4a5f"}
                strokeWidth="3"
                strokeDasharray="4 8"
              />
            );
          return (
            <g key={d}>
              <path d={d} stroke={GREEN} strokeWidth={big ? 14 : 11} opacity="0.2" />
              <path d={d} stroke={LIME} strokeWidth={big ? 5 : 4} />
            </g>
          );
        })}
      </g>
      {here && toward ? (
        <g
          className="cs-wave"
          transform={`translate(${here.x} ${here.y}) rotate(${angle}) scale(${geo.size / 110})`}
          fill="none"
          stroke={LIME}
          strokeLinecap="round"
        >
          <path d="M66 -26 A71 71 0 0 1 66 26" strokeWidth="5" />
          <path d="M77 -19 A79 79 0 0 1 77 19" strokeWidth="3.5" opacity="0.6" />
        </g>
      ) : null}
      {!finished && edge ? (
        <circle cx={virusAt(p).x} cy={virusAt(p).y} r={geo.size} fill="url(#cs-rot)" />
      ) : null}
    </>
  );
}

interface Door {
  x: number;
  y: number;
  w: number;
  h: number;
  /** Porta entre salas vizinhas da mesma linha. */
  side: boolean;
}

/** Abertura na parede por onde a rota passa. */
function doorOf(geo: Geometry, list: Room[], i: number, wall: number): Door | null {
  const gap = geo.mode === "largo" ? 46 : 30;
  const [a, b, link] = [list[i], list[i + 1], geo.links[i]];
  if (!a || !b || !link) return null;
  if (a.y !== b.y) {
    // Com painel aberto entre as linhas, as duas paredes ficam escondidas atrás dele.
    const x = geo.mode === "coluna" ? along(link, 0.5).x : (link.steps[1]?.to.x ?? link.from.x);
    return { x, y: a.y + a.h, w: gap, h: wall + 2, side: false };
  }
  return { x: Math.max(a.x, b.x), y: link.from.y, w: wall + 2, h: gap, side: true };
}

function virusAt(p: SceneProps): Pt & { size: number } {
  const { geo, current, finished } = p;
  const size = { largo: 92, coluna: 58, compacto: 50 }[geo.mode];
  const inside = (x: number) => Math.max(size / 2 + 8, Math.min(geo.width - size / 2 - 8, x));
  const link = finished ? undefined : geo.links[current];
  const last = geo.points[finished ? geo.points.length - 1 : current] ?? { x: 0, y: 0 };
  if (!link) {
    // No pote (ou encurralado na última sala), do lado de dentro da planta.
    const row = geo.rows.at(-1);
    const side = geo.mode === "coluna" ? 1 : row?.dir === 1 ? 1 : -1;
    const far = geo.size / 2 + size * 0.55;
    if (geo.mode === "coluna") return { x: inside(last.x), y: last.y + far + 6, size };
    return { x: inside(last.x + side * far), y: last.y, size };
  }
  const at = along(link, 0.5);
  if (geo.mode === "coluna") return { x: inside(at.x + size * 0.86), y: at.y, size };
  return { x: inside(at.x), y: at.y - (geo.mode === "compacto" ? 4 : 0), size };
}

export const ciber: Scene = {
  layout: {
    row: { largo: 206, coluna: 128, compacto: 116 },
    size: { largo: 108, coluna: 72, compacto: 56 },
    top: { largo: 12, coluna: 6, compacto: 6 },
    bottom: { largo: 12, coluna: 6, compacto: 6 },
    shift: ({ mode, index }) =>
      mode === "coluna"
        ? { x: index % 2 ? 40 : 14, y: 28 }
        : { x: 0, y: mode === "largo" ? 24 : 16 },
    link: (a, b, ctx) => traceLink(a, b, ctx, ctx.geometry.mode === "largo" ? 34 : 18, 14),
  },
  Backdrop,
  Station,
  companion: virusAt,
  Runner: () => <span className="cs-ping" />,
  speed: 210,
};
