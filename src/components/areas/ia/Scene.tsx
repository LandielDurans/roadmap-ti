// IA: uma rede que se acende em três profundidades. Cada camada é um plano; descer é entender mais
// por dentro. Por fazer: anel vazio. Em curso: o núcleo pulsa. Concluída: neurônio aceso, com os
// ramos ligados aos vizinhos.
import { type Geometry, noise, type Pt, toD } from "@/components/map/geometry";
import { curveLink } from "@/components/map/routes";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";

/** Mesmas cores de `[data-layer]` em globals.css. */
const LAYER = ["#67e8f9", "#a5b4fc", "#d8ccff"];
const DEEP = ["#0e7490", "#4f46c8", "#7a5bd6"];
const tone = (group: number) => group % LAYER.length;

type Dot = readonly [x: number, y: number];
/** Desenho de cada fase: um pequeno grafo, com pontos e ligações entre eles (pelos índices). */
const MOTIFS: readonly { dots: readonly Dot[]; edges: string }[] = [
  // entender: um ponto observado por um arco
  { dots: [[0, 4]], edges: "M-15 4 A15 15 0 0 1 15 4 M-9 -9 L-13 -15 M9 -9 L13 -15 M0 -12 V-19" },
  // prompt: pergunta e resposta
  {
    dots: [
      [-13, -7],
      [13, 8],
    ],
    edges: "M-13 -7 C6 -7 -6 8 13 8",
  },
  // dia a dia: três usos em volta de um centro
  {
    dots: [
      [0, 0],
      [0, -16],
      [14, 9],
      [-14, 9],
    ],
    edges: "M0 0 V-16 M0 0 L14 9 M0 0 L-14 9",
  },
  // código com agentes: o sinal do terminal
  {
    dots: [
      [4, 0],
      [15, 11],
    ],
    edges: "M-11 -13 L4 0 L-11 13 M3 11 H15",
  },
  // API: ida e volta
  {
    dots: [
      [-15, 0],
      [15, 0],
    ],
    edges: "M-15 0 Q0 -17 15 0 M15 0 Q0 17 -15 0",
  },
  // embeddings: vizinhos próximos e um distante
  {
    dots: [
      [-12, 8],
      [-5, 14],
      [-14, -1],
      [-2, 4],
      [13, -12],
    ],
    edges: "M-12 8 L-5 14 M-12 8 L-14 -1 M-12 8 L-2 4 M-5 14 L-2 4",
  },
  // RAG: três fontes, uma resposta
  {
    dots: [
      [14, 0],
      [-14, -13],
      [-14, 0],
      [-14, 13],
    ],
    edges: "M-14 -13 L14 0 M-14 0 H14 M-14 13 L14 0",
  },
  // grafos: a malha fechada
  {
    dots: [
      [0, -16],
      [15, -4],
      [9, 14],
      [-9, 14],
      [-15, -4],
    ],
    edges: "M0 -16 L15 -4 L9 14 L-9 14 L-15 -4 Z M0 -16 L9 14 M-15 -4 L15 -4",
  },
  // agentes: o centro e as ferramentas
  {
    dots: [
      [0, 0],
      [0, -17],
      [16, -5],
      [10, 14],
      [-10, 14],
      [-16, -5],
    ],
    edges: "M0 0 V-17 M0 0 L16 -5 M0 0 L10 14 M0 0 L-10 14 M0 0 L-16 -5",
  },
  // qualidade: o visto
  {
    dots: [
      [-14, 1],
      [-4, 12],
      [15, -11],
    ],
    edges: "M-14 1 L-4 12 L15 -11",
  },
  // carreira: degraus
  {
    dots: [
      [-15, 13],
      [-4, 4],
      [6, -4],
      [15, -14],
    ],
    edges: "M-15 13 L-4 4 L6 -4 L15 -14",
  },
  // modelos por dentro: duas camadas
  {
    dots: [
      [-13, -10],
      [-13, 10],
      [13, -10],
      [13, 10],
    ],
    edges: "M-13 -10 H13 M-13 10 H13 M-13 -10 L13 10 M-13 10 L13 -10",
  },
  // um LLM do zero: três camadas
  {
    dots: [
      [-15, -9],
      [-15, 9],
      [0, -15],
      [0, 0],
      [0, 15],
      [15, 0],
    ],
    edges: "M-15 -9 L0 -15 M-15 -9 L0 0 M-15 9 L0 0 M-15 9 L0 15 M0 -15 L15 0 M0 0 H15 M0 15 L15 0",
  },
  // larga escala: a grade de máquinas
  {
    dots: [
      [-13, -13],
      [0, -13],
      [13, -13],
      [-13, 0],
      [0, 0],
      [13, 0],
      [-13, 13],
      [0, 13],
      [13, 13],
    ],
    edges: "M-13 -13 H13 M-13 0 H13 M-13 13 H13",
  },
];

function Motif({ index, color }: { index: number; color: string }) {
  const m = MOTIFS[index % MOTIFS.length];
  if (!m) return null;
  return (
    <g>
      <path
        d={m.edges}
        fill="none"
        stroke={color}
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {m.dots.map(([x, y]) => (
        <circle key={`${x}:${y}`} cx={x} cy={y} r="3.8" fill={color} />
      ))}
    </g>
  );
}

/** Ramos que saem do corpo e se dividem. Sempre iguais para a mesma fase. */
function branches(index: number): { d: string; tip: Pt }[] {
  const n = 6;
  return Array.from({ length: n }, (_, k) => {
    const a = ((k + noise(index * 9 + k) * 0.7) / n) * Math.PI * 2;
    const long = 44 + noise(index * 5 + k * 3) * 14;
    const bend = a + (noise(index + k * 11) - 0.5) * 0.9;
    const at = (r: number, t: number) =>
      `${(Math.cos(t) * r).toFixed(1)} ${(Math.sin(t) * r).toFixed(1)}`;
    const tip = { x: Math.cos(bend) * long, y: Math.sin(bend) * long };
    const fork = bend + (k % 2 ? 0.34 : -0.34);
    return {
      d: `M${at(26, a)} Q${at(38, a)} ${at(long, bend)} M${at(39, (a + bend) / 2)} L${at(long - 3, fork)}`,
      tip,
    };
  });
}

function Station({ index, group, state, here }: StationProps) {
  const light = LAYER[tone(group)];
  const done = state === "done";
  const active = !done && (state === "doing" || here);
  return (
    <g>
      {done ? <circle r="58" fill={`url(#ia-halo-${tone(group)})`} /> : null}
      <g opacity={done ? 0.95 : active ? 0.7 : 0.3} strokeLinecap="round">
        {branches(index).map((b) => (
          <g key={b.d}>
            <path d={b.d} fill="none" stroke={light} strokeWidth={done ? 3 : 2} />
            <circle cx={b.tip.x} cy={b.tip.y} r={done ? 3.4 : 2.4} fill={light} />
          </g>
        ))}
      </g>
      <circle r="31" fill="#081120" />
      {done ? (
        <>
          <circle r="30" fill={`url(#ia-body-${tone(group)})`} />
          <ellipse
            cx="-10"
            cy="-17"
            rx="10"
            ry="5.5"
            fill="#fff"
            opacity="0.7"
            transform="rotate(-28 -10 -17)"
          />
          <Motif index={index} color="#071426" />
        </>
      ) : (
        <>
          <circle
            r="29"
            fill="none"
            stroke={light}
            strokeWidth={active ? 3.5 : 2}
            strokeDasharray={active ? undefined : "4 5"}
            opacity={active ? 1 : 0.75}
          />
          {active ? <circle r="24" fill={DEEP[tone(group)]} className="ia-core" /> : null}
          <g opacity={active ? 1 : 0.6}>
            <Motif index={index} color={active ? "#f4fbff" : (light ?? "#fff")} />
          </g>
        </>
      )}
    </g>
  );
}

/** Ligações extras entre vizinhos de linhas seguidas: é o que faz a rota parecer uma rede. */
function synapses(geo: Geometry): { a: number; b: number; d: string }[] {
  if (geo.mode === "coluna") return [];
  const out: { a: number; b: number; d: string }[] = [];
  for (let r = 1; r < geo.rows.length; r++) {
    // Com um painel aberto entre as linhas, a ligação passaria por trás dele sem dizer nada.
    if (geo.band?.row === r - 1) continue;
    const above = geo.rows[r - 1]?.items ?? [];
    for (const b of geo.rows[r]?.items ?? []) {
      const q = geo.points[b] as Pt;
      const near = [...above].sort(
        (i, j) => Math.abs((geo.points[i] as Pt).x - q.x) - Math.abs((geo.points[j] as Pt).x - q.x),
      );
      for (const a of near.slice(0, 2)) {
        if (b - a === 1) continue;
        const p = geo.points[a] as Pt;
        const m = (p.y + q.y) / 2;
        out.push({ a, b, d: `M${p.x} ${p.y} C${p.x} ${m} ${q.x} ${m} ${q.x} ${q.y}` });
      }
    }
  }
  return out;
}

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h } = geo;
  const groups = [...new Set(geo.rows.map((r) => r.group))].map((g) => {
    const rows = geo.rows.filter((r) => r.group === g);
    const items = rows.flatMap((r) => r.items);
    return {
      g,
      top: rows[0]?.top ?? 0,
      bottom: rows.at(-1)?.bottom ?? 0,
      reached: p.finished || (items[0] ?? 0) <= p.current,
    };
  });
  const thick = geo.mode === "largo" ? 5 : 4;
  const spot = p.finished ? undefined : geo.points[p.current];
  const colorOf = (i: number) => LAYER[tone(geo.rows[geo.rowOf[i] ?? 0]?.group ?? 0)];
  const many = groups.length > 1;
  return (
    <>
      <defs>
        <linearGradient id="ia-depth" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0c2b3d" />
          <stop offset="0.42" stopColor="#10173a" />
          <stop offset="1" stopColor="#0d0820" />
        </linearGradient>
        {LAYER.map((c, i) => (
          <g key={c}>
            <radialGradient id={`ia-body-${i}`} cx="0.36" cy="0.3" r="0.85">
              <stop offset="0" stopColor="#f2fdff" />
              <stop offset="0.35" stopColor={c} />
              <stop offset="1" stopColor={DEEP[i]} />
            </radialGradient>
            <radialGradient id={`ia-halo-${i}`}>
              <stop offset="0.4" stopColor={c} stopOpacity="0.4" />
              <stop offset="1" stopColor={c} stopOpacity="0" />
            </radialGradient>
            <linearGradient id={`ia-plane-${i}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0" stopColor={c} stopOpacity="0.2" />
              <stop offset="1" stopColor={c} stopOpacity="0.02" />
            </linearGradient>
          </g>
        ))}
        <radialGradient id="ia-spot">
          <stop offset="0" stopColor="#e6fbff" stopOpacity="0.28" />
          <stop offset="1" stopColor="#67e8f9" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill="url(#ia-depth)" />
      {many
        ? groups.map(({ g, top, bottom, reached }) => {
            const cy = (top + bottom) / 2 + 6;
            const ry = (bottom - top) / 2 + (geo.mode === "largo" ? 26 : 14);
            return (
              <g key={g} opacity={reached ? 1 : 0.5}>
                <ellipse
                  cx={w / 2}
                  cy={cy + 16}
                  rx={w * 0.66}
                  ry={ry}
                  fill="#040814"
                  opacity="0.5"
                />
                <ellipse
                  cx={w / 2}
                  cy={cy}
                  rx={w * 0.66}
                  ry={ry}
                  fill={`url(#ia-plane-${tone(g)})`}
                  stroke={LAYER[tone(g)]}
                  strokeOpacity="0.32"
                  strokeWidth="1.5"
                />
              </g>
            );
          })
        : null}
      {spot ? <circle cx={spot.x} cy={spot.y} r={geo.size * 1.5} fill="url(#ia-spot)" /> : null}
      <g fill="none" strokeLinecap="round">
        {synapses(geo).map((s) => {
          const on = p.states[s.a] === "done" && p.states[s.b] === "done";
          return (
            <path
              key={s.d}
              d={s.d}
              stroke={colorOf(s.b)}
              strokeWidth={on ? 2 : 1.2}
              opacity={on ? 0.6 : 0.2}
            />
          );
        })}
        {geo.links.map((l, i) => {
          const d = toD(l);
          if (!walked(i, p))
            return (
              <path
                key={d}
                d={d}
                stroke="#7f95bd"
                strokeWidth="2.4"
                strokeDasharray="1 9"
                opacity="0.9"
              />
            );
          return (
            <g key={d} stroke={colorOf(i)}>
              <path d={d} strokeWidth={thick * 3.4} opacity="0.16" />
              <path d={d} strokeWidth={thick} opacity="0.95" />
            </g>
          );
        })}
      </g>
    </>
  );
}

export const scene: Scene = {
  layout: {
    row: { largo: 178, coluna: 112, compacto: 96 },
    size: { largo: 124, coluna: 88, compacto: 72 },
    top: { largo: 10, coluna: 4, compacto: 2 },
    bottom: { largo: 44, coluna: 36, compacto: 22 },
    groupGap: { largo: 50, coluna: 52, compacto: 20 },
    shift: ({ index, mode }) =>
      mode === "coluna"
        ? { x: 6 + noise(index * 2.3) * 40, y: 0 }
        : {
            x: (noise(index * 3.7) - 0.5) * (mode === "largo" ? 44 : 8),
            y: (noise(index * 5.9 + 1) - 0.5) * (mode === "largo" ? 26 : 16),
          },
    link: (a, b, ctx) => curveLink(a, b, ctx, 0.5, ctx.geometry.mode === "largo" ? 70 : 30),
  },
  Backdrop,
  Station,
  companion: ({ geo, current, finished }) => {
    const p = geo.points[finished ? geo.points.length - 1 : current] ?? { x: 0, y: 0 };
    const size = geo.mode === "largo" ? 62 : 44;
    return { x: Math.max(size / 2, p.x - geo.size * 0.52), y: p.y - geo.size * 0.2, size };
  },
  Runner: () => <span className="ia-signal" />,
  speed: 240,
};
