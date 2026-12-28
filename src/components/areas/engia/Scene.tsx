// Engenharia de IA: o teatro em corte lateral, sem a parede da frente. Cada andar é uma camada e cada
// ato é um palco pendurado na vara do andar. Por fazer: cortina fechada, refletor virado para cima e
// só a sombra do cenário no pano. Em curso: cortina pela metade, cenário escorado e facho estreito.
// Concluída: cortina presa, facho largo e ribalta acesa. Um cabo de luz solto liga um palco ao outro.
import type { ReactNode } from "react";
import { along, type Geometry, noise, type Path, type Pt, toD } from "@/components/map/geometry";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";
import type { TopicStatus } from "@/domain/state";
import { FULL, SETS, SHADOW } from "./sets";

const AMBER = "#ffc86b";
const PIPE = "#8d7ba8";
const CUT = "#4a3463";

/** Lado do refletor em cada palco: alterna, para o facho cruzar a cena de um lado e do outro. */
const lampSide = (index: number) => (index % 2 ? -1 : 1);

// ---------- Estação ----------

/** Cano com pano: a sala de leitura não tem mais que isso. */
const pipeFrame = (
  <g fill="none" stroke={PIPE} strokeWidth="4" strokeLinecap="round">
    <path d="M-50 40 V-45 M50 40 V-45 M-55 -45 H55" />
  </g>
);
/** Madeira crua com cantoneiras: a oficina. */
const woodFrame = (
  <g>
    <path d="M-54 40 V-49 H54 V40 H46 V-41 H-46 V40 Z" fill="#a56a3d" />
    <path d="M-46 -41 H-30 L-46 -25 Z M46 -41 H30 L46 -25 Z" fill="#7d4a2c" />
    <path
      d="M-50 -45 h0.1 M50 -45 h0.1 M-50 30 h0.1 M50 30 h0.1"
      stroke="#f0cfa4"
      strokeWidth="3"
      strokeLinecap="round"
    />
  </g>
);
/** Treliça de iluminação: o ensaio técnico. */
const trussFrame = (
  <g fill="none" stroke={PIPE} strokeWidth="2.4">
    <path d="M-55 40 V-51 H55 V40 M-47 40 V-42 H47 V40" />
    <path
      d="M-47 -42 L-38 -51 L-29 -42 L-20 -51 L-11 -42 L-2 -51 L7 -42 L16 -51 L25 -42 L34 -51 L43 -42 L47 -51 M-55 -42 L-47 -30 L-55 -18 L-47 -6 L-55 6 L-47 18 L-55 30 M55 -42 L47 -30 L55 -18 L47 -6 L55 6 L47 18 L55 30"
      strokeWidth="1.8"
    />
  </g>
);
/** Boca de cena com lâmpadas: a temporada. */
const ARCH_BULBS: readonly [number, number][] = [
  ...[-32, -16, 0, 16, 32].map((y): [number, number] => [-52, y]),
  ...[-30, -10, 10, 30].map((x): [number, number] => [x, -52]),
  ...[-32, -16, 0, 16, 32].map((y): [number, number] => [52, y]),
];
const archFrame = (lit: boolean) => (
  <g>
    <path
      d="M-59 41 V-38 Q-59 -59 -38 -59 H38 Q59 -59 59 -38 V41 H45 V-36 Q45 -45 36 -45 H-36 Q-45 -45 -45 -36 V41 Z"
      fill={lit ? "#a8301f" : "#5d2430"}
    />
    {ARCH_BULBS.map(([x, y]) =>
      lit ? (
        <circle key={`${x}:${y}`} cx={x} cy={y} r="3.4" fill="#ffe2a3" />
      ) : (
        <circle
          key={`${x}:${y}`}
          cx={x}
          cy={y}
          r="2.6"
          fill="none"
          stroke="#b98a78"
          strokeWidth="1.4"
        />
      ),
    )}
  </g>
);
const FRAMES: readonly ((lit: boolean) => ReactNode)[] = [
  () => pipeFrame,
  () => woodFrame,
  () => trussFrame,
  archFrame,
];

/** Cortina fechada: duas folhas que se encontram no meio, com a barra ondulada. */
const CLOSED =
  "M-46 -44 H46 V31 q-4 6 -7.7 0 q-3.8 6 -7.6 0 q-3.8 6 -7.7 0 q-3.8 6 -7.6 0 q-3.8 6 -7.7 0 q-3.8 6 -7.7 0 q-3.8 6 -7.6 0 q-3.8 6 -7.7 0 q-3.8 6 -7.6 0 q-3.8 6 -7.7 0 q-3.8 6 -7.7 0 q-3.8 6 -7.7 0 Z";
const CLOSED_FOLDS =
  "M-38.3 -44 V31 M-30.7 -44 V31 M-23 -44 V31 M-15.4 -44 V31 M-7.7 -44 V31 M7.6 -44 V31 M15.3 -44 V31 M23 -44 V31 M30.7 -44 V31 M38.4 -44 V31";
/** Folha esquerda no meio do caminho e presa no lado; a direita é o espelho. */
const HALF =
  "M-46 -44 H-23 C-25 -22 -22 4 -25 31 q-3 6 -5.4 0 q-2.6 6 -5.2 0 q-2.6 6 -5.2 0 q-2.6 6 -5.2 0 Z";
const HALF_FOLDS =
  "M-40.6 -44 V31 M-35.2 -44 C-36 -20 -34.4 6 -35.8 31 M-29.6 -44 C-31.4 -20 -29 6 -30.6 31";
const TIED = "M-46 -44 H-27 C-28 -20 -34 -4 -40 5 C-37 14 -36.4 24 -37 33 H-46 Z";
const TIED_FOLDS = "M-40.6 -44 C-41 -22 -42.6 -8 -43.4 3 M-34 -44 C-35 -24 -39 -8 -42 3";

const Mirrored = ({ children }: { children: ReactNode }) => (
  <>
    {children}
    <g transform="scale(-1 1)">{children}</g>
  </>
);

function Curtain({ stage }: { stage: "fechada" | "metade" | "presa" }) {
  if (stage === "fechada")
    return (
      <g>
        <path d={CLOSED} fill="#5f1a6b" />
        <path d={CLOSED_FOLDS} stroke="#471150" strokeWidth="3" fill="none" />
        <path d="M0 -44 V33" stroke="#33093b" strokeWidth="2" fill="none" />
      </g>
    );
  const half = stage === "metade";
  return (
    <Mirrored>
      <path d={half ? HALF : TIED} fill={half ? "#8b1798" : "#b01abd"} />
      <path
        d={half ? HALF_FOLDS : TIED_FOLDS}
        stroke={half ? "#64106e" : "#7d0f88"}
        strokeWidth="3"
        fill="none"
      />
      {half ? null : <rect x="-47" y="2" width="9" height="5.6" rx="2.6" fill={AMBER} />}
    </Mirrored>
  );
}

/** Refletor preso na vara. Apagado, aponta para o teto; aceso, para o meio do palco. */
function Lamp({ side, on, top }: { side: number; on: boolean; top: number }) {
  return (
    <g transform={`translate(${side * 27} ${top})`}>
      <path d="M0 -3 V6" stroke={PIPE} strokeWidth="3" />
      <g transform={`rotate(${on ? side * 19 : 180 - side * 24})`}>
        <path d="M-6 -8 H6 L8.4 7 H-8.4 Z" fill="#241433" stroke={PIPE} strokeWidth="2" />
        <rect
          x="-9.4"
          y="5.4"
          width="18.8"
          height="4.6"
          rx="2.2"
          fill={on ? "#fff1cf" : "#6b5a85"}
        />
      </g>
    </g>
  );
}

const beam = (side: number, top: number, half: number) => {
  const x = side * 25;
  return `M${x - 7} ${top + 9} L${x + 7} ${top + 9} L${half} 35 Q0 ${35 + half * 0.22} ${-half} 35 Z`;
};

function Station({ index, group, state, here }: StationProps) {
  const done = state === "done";
  const started = !done && (state === "doing" || here);
  const set = SETS[index % SETS.length] ?? (() => null);
  const frame = FRAMES[group % FRAMES.length] ?? archFrame;
  const side = lampSide(index);
  const top = group % FRAMES.length === 3 ? -64 : -55;
  return (
    <g>
      {done ? <ellipse cy="46" rx="74" ry="15" fill="url(#ae-pool)" /> : null}
      <rect x="-46" y="-45" width="92" height="78" fill={done ? "url(#ae-cyc)" : "#180c22"} />
      {/* tablado */}
      <path
        d="M-47 30 H47 L57 42 H-57 Z"
        fill={done ? "#c98a55" : started ? "#80543b" : "#4c3348"}
      />
      <path
        d="M-28 30 L-34 42 M-9.4 30 L-11.4 42 M9.4 30 L11.4 42 M28 30 L34 42"
        stroke={done ? "#94592f" : started ? "#5d3a2c" : "#362338"}
        strokeWidth="1.6"
      />
      <rect
        x="-57"
        y="42"
        width="114"
        height="9"
        rx="1.5"
        fill={done ? "#7d4a2c" : started ? "#553426" : "#33213a"}
      />
      {done || started ? (
        <>
          {started ? (
            <path
              d="M-19 33 V-37 M19 33 V-37 M-21 -35 H21 M-19 -34 L19 -12 M19 -34 L-19 -12 M0 -35 V-23"
              stroke="#8f5b36"
              strokeWidth="3.6"
              fill="none"
            />
          ) : (
            <ellipse cy="35.5" rx="40" ry="5.4" fill="#ffe7b8" opacity="0.75" />
          )}
          {/* em ensaio o cenário fica menor: sobra à vista a armação de madeira que o segura */}
          <g transform={started ? "matrix(0.84 0 0 0.84 0 5.4)" : undefined}>{set(FULL)}</g>
          <path
            className={started ? "ae-beam" : undefined}
            d={beam(side, top, done ? 44 : 15)}
            fill="url(#ae-beam)"
          />
          <Curtain stage={done ? "presa" : "metade"} />
        </>
      ) : (
        <>
          <Curtain stage="fechada" />
          <g opacity="0.92">{set(SHADOW)}</g>
        </>
      )}
      {frame(done)}
      <Lamp side={side} on={done || started} top={top} />
      {/* ribalta */}
      {[-42, -21, 0, 21, 42].map((x) => (
        <path
          key={x}
          d={`M${x - 5} 47 a5 5 0 0 1 10 0 Z`}
          fill={done ? "#ffe2a3" : "#241433"}
          stroke={done ? "none" : "#7b6594"}
          strokeWidth="1.2"
        />
      ))}
    </g>
  );
}

// ---------- Prédio ----------

interface Floor {
  group: number;
  top: number;
  bottom: number;
  /** Estado dos atos deste andar: a luz de serviço só acende com o andar inteiro pronto. */
  lit: boolean;
  here: boolean;
}

const GAP = { largo: 54, coluna: 54, compacto: 30 } as const;
const ROOF = { largo: 60, coluna: 44, compacto: 34 } as const;

function floors({ geo, states, current, finished }: SceneProps): Floor[] {
  const groups = [...new Set(geo.rows.map((r) => r.group))];
  const topOf = (g: number) => (geo.rows.find((r) => r.group === g)?.top ?? 0) - GAP[geo.mode];
  return groups.map((group, i) => {
    const items = geo.rows.filter((r) => r.group === group).flatMap((r) => r.items);
    const next = groups[i + 1];
    return {
      group,
      top: topOf(group),
      bottom: next === undefined ? geo.height : topOf(next),
      lit: items.every((k) => (states[k] as TopicStatus) === "done"),
      here: !finished && items.includes(current),
    };
  });
}

/** Paredes: cada andar tem a sua cor, todas escuras o bastante para o rótulo. */
const WALLS = [
  ["#3a2238", "#241329"],
  ["#33213f", "#1d1230"],
  ["#1d1230", "#130b21"],
  ["#451530", "#270c22"],
] as const;
/** Lombadas na estante da sala de leitura. */
function Shelf({ x, y, w, seed }: { x: number; y: number; w: number; seed: number }) {
  const n = Math.floor(w / 9);
  return (
    <g>
      {Array.from({ length: n }, (_, i) => i).map((i) => {
        const tall = 14 + noise(seed + i * 3.7) * 13;
        return noise(seed * 3 + i * 1.9) < 0.14 ? null : (
          <rect
            key={i}
            x={x + i * 9}
            y={y - tall}
            width="7.4"
            height={tall}
            fill={["#5a3553", "#6b4152", "#4b2d5c"][i % 3]}
          />
        );
      })}
      <rect x={x - 4} y={y} width={n * 9 + 6} height="4" fill="#70495a" />
    </g>
  );
}

/** Tapadeira encostada na parede da oficina: vê-se a armação de trás. */
const flat = (x: number, y: number, w: number, h: number, lean: number) => (
  <g key={x} transform={`rotate(${lean} ${x} ${y})`} fill="none" stroke="#6a4650" strokeWidth="5">
    <path d={`M${x} ${y} V${y - h} H${x + w} V${y} Z M${x} ${y - h * 0.5} H${x + w}`} />
    <path d={`M${x} ${y - h * 0.5} L${x + w} ${y - h}`} strokeWidth="3" />
  </g>
);

/** Cordas dos dois lados do andar técnico e a altura em que o contrapeso de cada uma parou. */
function weights(w: number, top: number, ground: number, big: boolean): Pt[] {
  const [from, step, n] = big ? [24, 11, 7] : [10, 6, 4];
  return [0, 1].flatMap((s) =>
    Array.from({ length: n }, (_, i) => ({
      x: s ? w - from - i * step : from + i * step,
      y: top + (ground - top) * (0.3 + noise(i * 4.3 + s * 9) * 0.5),
    })),
  );
}

/** O que se vê ao fundo de cada andar, sempre nas beiradas: o meio é dos palcos e dos rótulos. */
function Room({ floor, geo }: { floor: Floor; geo: Geometry }) {
  const { width: w, mode } = geo;
  const { top, bottom, lit } = floor;
  const big = mode === "largo";
  const ground = bottom - (big ? 11 : 8);
  const kind = floor.group % WALLS.length;
  if (kind === 0) {
    const step = big ? 118 : 74;
    const n = Math.ceil(w / step);
    return (
      <g>
        {/* caibros do sótão */}
        <path
          d={Array.from(
            { length: n },
            (_, i) => `M${i * step} ${top} l${step / 2} 26 l${step / 2} -26`,
          ).join(" ")}
          fill="none"
          stroke="#573349"
          strokeWidth={big ? 7 : 5}
        />
        <rect y={top} width={w} height="6" fill="#573349" />
        {big ? (
          <>
            <Shelf x={w * 0.29} y={ground - 58} w={92} seed={4} />
            <Shelf x={w * 0.62} y={ground - 84} w={104} seed={11} />
          </>
        ) : null}
      </g>
    );
  }
  if (kind === 1)
    return (
      <g>
        {/* tijolos à mostra, em manchas */}
        {Array.from({ length: Math.round((w * (bottom - top)) / 9000) }, (_, i) => i).map((i) => {
          const x = Math.round((noise(i * 3.1) * w) / 26) * 26;
          const y = top + 14 + Math.round((noise(i * 7.7 + 2) * (ground - top - 40)) / 12) * 12;
          return (
            <path
              key={i}
              d={`M${x} ${y} h24 v10 h-24 Z M${x + 13} ${y + 12} h24 v10 h-24 Z`}
              fill="#442a45"
            />
          );
        })}
        {big ? (
          <>
            {flat(w * 0.31, ground, 64, 128, 7)}
            {flat(w * 0.645, ground, 78, 104, -6)}
          </>
        ) : null}
      </g>
    );
  if (kind === 2)
    return (
      <g>
        {/* cordas do urdimento, com o contrapeso no fim de cada uma */}
        {weights(w, top, ground, big).map(({ x, y }) => (
          <g key={x}>
            <path d={`M${x} ${top} V${ground}`} stroke="#55407a" strokeWidth="1.8" />
            <rect
              x={x - (big ? 4 : 2.6)}
              y={y}
              width={big ? 8 : 5.2}
              height={big ? 34 : 20}
              rx="1.5"
              fill="#6b5592"
            />
          </g>
        ))}
      </g>
    );
  const seat = big ? 30 : 22;
  const n = Math.floor(w / seat);
  return (
    <g>
      {/* a plateia, vista de trás */}
      {[1, 0].map((row) => (
        <path
          key={row}
          d={Array.from({ length: n + 1 }, (_, i) => {
            const x = i * seat - (row ? seat / 2 : 0) + 3;
            const y = ground - row * (big ? 13 : 9);
            const h = big ? 25 : 17;
            return `M${x} ${y} v${-h + 7} a${seat / 2 - 3} 7 0 0 1 ${seat - 6} 0 v${h - 7} Z`;
          }).join(" ")}
          fill={row ? "#5a1a3a" : lit ? "#93264f" : "#74203f"}
        />
      ))}
    </g>
  );
}

/** Pontos de ancoragem do cabo: os cantos de cima do palco, onde ficam os ganchos. */
const hook = (p: Pt, size: number, side: number): Pt => ({
  x: p.x + side * size * 0.45,
  y: p.y - size * 0.34,
});

/** Cabo solto entre dois ganchos: a barriga desce no meio, como em qualquer corda. */
function sag(a: Pt, b: Pt, drop: number): Path["steps"][number] {
  const dx = b.x - a.x;
  return {
    c1: { x: a.x + dx * 0.24, y: a.y + drop },
    c2: { x: b.x - dx * 0.24, y: b.y + drop },
    to: b,
  };
}

function Bulbs({ path, on, big }: { path: Path; on: boolean; big: boolean }) {
  const count = Math.max(3, Math.round(spanOf(path) / (big ? 40 : 27)));
  const r = big ? 4.6 : 3.4;
  return (
    <g>
      {Array.from({ length: count }, (_, k) => (k + 0.6) / (count + 0.2)).map((t) => {
        const q = along(path, t);
        return (
          <g key={t}>
            {on ? <circle cx={q.x} cy={q.y + r * 1.7} r={r * 3} fill="url(#ae-bulb)" /> : null}
            <rect x={q.x - r * 0.5} y={q.y - 1} width={r} height={r * 0.9} fill="#0b0612" />
            <circle
              cx={q.x}
              cy={q.y + r * 1.6}
              r={on ? r : r * 0.86}
              fill={on ? "#ffe2a3" : "#1c1029"}
              stroke={on ? "none" : "#a491c0"}
              strokeWidth="1.3"
            />
          </g>
        );
      })}
    </g>
  );
}
const spanOf = (path: Path) => {
  let from = path.from;
  let sum = 0;
  for (const s of path.steps) {
    sum += Math.hypot(s.to.x - from.x, s.to.y - from.y);
    from = s.to;
  }
  return sum;
};

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h, mode, size } = geo;
  const big = mode === "largo";
  const roof = (geo.rows[0]?.top ?? 0) - GAP[mode];
  const slab = big ? 11 : 8;
  const side = big ? 13 : 6;
  const list = floors(p);
  const spot = p.finished ? undefined : geo.points[p.current];
  return (
    <>
      <defs>
        <linearGradient id="ae-night" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#07040f" />
          <stop offset="1" stopColor="#241040" />
        </linearGradient>
        {WALLS.map(([a, b], i) => (
          <linearGradient key={a} id={`ae-wall-${i}`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor={a} />
            <stop offset="1" stopColor={b} />
          </linearGradient>
        ))}
        <linearGradient id="ae-cyc" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3b1257" />
          <stop offset="1" stopColor="#9a3f86" />
        </linearGradient>
        <linearGradient id="ae-beam" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff1cf" stopOpacity="0.8" />
          <stop offset="0.45" stopColor={AMBER} stopOpacity="0.26" />
          <stop offset="1" stopColor={AMBER} stopOpacity="0.14" />
        </linearGradient>
        <radialGradient id="ae-pool">
          <stop offset="0" stopColor={AMBER} stopOpacity="0.55" />
          <stop offset="1" stopColor={AMBER} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ae-bulb">
          <stop offset="0" stopColor={AMBER} stopOpacity="0.6" />
          <stop offset="1" stopColor={AMBER} stopOpacity="0" />
        </radialGradient>
        <radialGradient id="ae-spot">
          <stop offset="0" stopColor="#f04dff" stopOpacity="0.34" />
          <stop offset="1" stopColor="#e30df2" stopOpacity="0" />
        </radialGradient>
      </defs>
      {/* céu, telhado e a torre do urdimento */}
      <rect width={w} height={roof + 2} fill="url(#ae-night)" />
      <g fill="#ffe7bf">
        {Array.from({ length: Math.round(w / 40) }, (_, i) => i).map((i) => (
          <circle
            key={i}
            cx={noise(i * 2.9) * w}
            cy={noise(i * 6.1 + 1) * roof * 0.6}
            r={0.6 + noise(i) * 0.9}
            opacity={0.35 + noise(i * 8) * 0.5}
          />
        ))}
      </g>
      <path
        d={`M0 ${roof} V${roof * 0.72} L${w * 0.3} ${roof * 0.42} V${roof * 0.2} H${w * 0.7} V${roof * 0.42} L${w} ${roof * 0.72} V${roof} Z`}
        fill={CUT}
      />
      <path
        d={`M${w * 0.3 + side} ${roof} V${roof * 0.2 + slab * 0.8} H${w * 0.7 - side} V${roof} Z`}
        fill="#1b1030"
      />
      {/* andares */}
      {list.map((f) => (
        <g key={f.group}>
          <rect
            y={f.top}
            width={w}
            height={f.bottom - f.top}
            fill={`url(#ae-wall-${f.group % WALLS.length})`}
          />
          <Room floor={f} geo={geo} />
          <rect y={f.bottom - slab} width={w} height={slab} fill={CUT} />
          <path d={`M0 ${f.bottom - slab} H${w}`} stroke="#8a6aa6" strokeOpacity="0.6" />
        </g>
      ))}
      <path
        d={`M0 ${roof} H${side} V${h} H0 Z M${w} ${roof} H${w - side} V${h} H${w} Z`}
        fill={CUT}
      />
      {/* a vara de cada linha e as cordas que seguram os palcos */}
      {geo.rows.map((row) => {
        const y = row.top - (big ? 5 : mode === "coluna" ? 6 : -9);
        const end = mode === "coluna" ? size + 58 : w - side;
        return (
          <g key={row.top} stroke="#7d6a86" strokeWidth={big ? 2.4 : 1.8}>
            <path d={`M${side} ${y} H${end}`} stroke="#5d4a75" strokeWidth={big ? 4 : 3} />
            {row.items.map((i) => {
              const q = geo.points[i];
              if (!q) return null;
              return [-1, 1].map((s) => (
                <path
                  key={`${i}:${s}`}
                  d={`M${q.x + s * size * 0.36} ${y} V${q.y - size * 0.36}`}
                />
              ));
            })}
          </g>
        );
      })}
      {spot ? <circle cx={spot.x} cy={spot.y} r={size * 1.25} fill="url(#ae-spot)" /> : null}
      {/* cabo de luz */}
      {geo.links.map((l, i) => {
        const on = walked(i, p);
        const d = toD(l);
        return (
          <g key={d}>
            <path
              d={d}
              fill="none"
              stroke="#0b0612"
              strokeWidth={big ? 5 : 4}
              strokeLinecap="round"
            />
            <path
              d={d}
              fill="none"
              stroke={on ? "#d99a4c" : "#6d5a89"}
              strokeWidth={big ? 2 : 1.6}
              strokeLinecap="round"
            />
            {l.steps.length === 3 ? (
              <g fill="#140b20" stroke="#9d8ab8" strokeWidth={big ? 2.4 : 1.8}>
                {l.steps.slice(0, 2).map(({ to }) => (
                  <circle key={to.y} cx={to.x} cy={to.y} r={big ? 5.5 : 3.8} />
                ))}
              </g>
            ) : null}
            <Bulbs path={l} on={on} big={big} />
          </g>
        );
      })}
    </>
  );
}

export const scene: Scene = {
  layout: {
    row: { largo: 222, coluna: 118, compacto: 117 },
    size: { largo: 142, coluna: 92, compacto: 70 },
    top: { largo: ROOF.largo, coluna: ROOF.coluna, compacto: ROOF.compacto },
    bottom: { largo: 36, coluna: 20, compacto: 28 },
    groupGap: GAP,
    shift: ({ index, col, mode }) =>
      mode === "coluna"
        ? { x: index % 2 ? 40 : 10, y: 0 }
        : {
            x: mode === "largo" ? (noise(index * 3.3) - 0.5) * 40 : 0,
            y: mode === "largo" ? 8 + (col % 2) * 14 : 13 + (col % 2) * 3,
          },
    link: (a, b, ctx) => {
      const { mode, size, width } = ctx.geometry;
      if (mode === "coluna") {
        // Entre dois andares o cabo desce rente à parede, longe do nome da camada.
        const { rows, rowOf } = ctx.geometry;
        const floorOf = (i: number) => rows[rowOf[i] ?? 0]?.group;
        const s = ctx.index % 2 || floorOf(ctx.index) !== floorOf(ctx.index + 1) ? -1 : 1;
        const from = { x: a.x + s * size * 0.45, y: a.y + size * 0.36 };
        const to = hook(b, size, s);
        const out = Math.max(6, Math.max(s * from.x, s * to.x) + 12);
        const x = Math.max(8, s > 0 ? out : Math.min(from.x, to.x) - 14);
        return { from, steps: [{ c1: { x, y: from.y + 10 }, c2: { x, y: to.y - 10 }, to }] };
      }
      const drop = size * (mode === "largo" ? 0.42 : 0.3);
      if (ctx.turn === 0) {
        const s = Math.sign(b.x - a.x) || 1;
        const from = hook(a, size, s);
        return { from, steps: [sag(from, hook(b, size, -s), drop)] };
      }
      // Muda de andar: o cabo vai até a parede, desce por ela e volta ao palco de baixo.
      const s = ctx.turn;
      const x = s > 0 ? width - (mode === "largo" ? 30 : 9) : mode === "largo" ? 30 : 9;
      const from = hook(a, size, s);
      const to = hook(b, size, s);
      const high = { x, y: from.y + size * 0.1 };
      const low = { x, y: to.y - size * 0.16 };
      return {
        from,
        steps: [sag(from, high, drop * 0.6), { to: low }, sag(low, to, drop * 0.6)],
      };
    },
  },
  Backdrop,
  Station,
  companion: ({ geo, current, finished }) => {
    const at = finished ? geo.points.length - 1 : current;
    const p = geo.points[at] ?? { x: 0, y: 0 };
    const size = { largo: 66, coluna: 46, compacto: 40 }[geo.mode];
    // Do lado oposto ao refletor e abaixo do nome da camada. Na coluna, mais para dentro: o rótulo
    // começa logo depois do palco.
    const reach = geo.size * (geo.mode === "coluna" ? 0.3 : 0.5);
    const x = p.x - lampSide(at) * reach;
    return {
      x: Math.min(geo.width - size / 2 - 2, Math.max(size / 2 + 2, x)),
      y: Math.max(size / 2, p.y - geo.size * 0.28),
      size,
    };
  },
  Runner: () => <span className="ae-glint" />,
  speed: 190,
};
