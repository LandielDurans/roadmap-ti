// Prompts: uma folha de álbum com treze selos soltos. Cada fase é um selo de formato próprio, colado
// torto. A postar: só as cantoneiras e o picote vazado. Em trânsito: colado por um lado, com um canto
// levantado e as ondas do carimbo pela metade. Entregue: plano, com o carimbo redondo por cima. Um
// barbante solto, com um laço entre um selo e o seguinte, mostra a ordem.
import { range } from "@/components/lesson/draw";
import { type Geometry, noise, type Pt, type Step, toD } from "@/components/map/geometry";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";
import type { P } from "./perforation";
import { INK, PAPER, STAMPS, type Stamp } from "./stamps";

const PAGE = "#22354e";
const SLOT = "#17253a";
const TRACE = "#9dbbe0";
const LACRE = "#ff9b8a";

// ---------- Selo ----------

const f = (n: number) => Math.round(n * 1000) / 1000;

/** Dobra: os dois lados da linha, como recorte, e a matriz que deita o canto por cima do selo. */
function folding([a, b, corner]: Stamp["fold"]) {
  const size = Math.hypot(b[0] - a[0], b[1] - a[1]);
  const t: P = [(b[0] - a[0]) / size, (b[1] - a[1]) / size];
  const s = Math.sign((corner[0] - a[0]) * -t[1] + (corner[1] - a[1]) * t[0]);
  const n: P = [-t[1] * s, t[0] * s];
  const side = (dir: number) => {
    const at = (along: number, out: number) =>
      `${f(a[0] + t[0] * along + n[0] * out * dir)} ${f(a[1] + t[1] * along + n[1] * out * dir)}`;
    return `M${at(-200, 0)} L${at(200, 0)} L${at(200, 200)} L${at(-200, 200)} Z`;
  };
  // Menos de 2 porque o canto está levantado, e não deitado: visto de cima, ele encurta.
  const k = 1.72;
  const d = a[0] * n[0] + a[1] * n[1];
  const matrix = [
    1 - k * n[0] * n[0],
    -k * n[0] * n[1],
    -k * n[0] * n[1],
    1 - k * n[1] * n[1],
    k * d * n[0],
    k * d * n[1],
  ].map(f);
  return {
    kept: side(-1),
    corner: side(1),
    flip: `matrix(${matrix.join(" ")})`,
    crease: `M${f(a[0])} ${f(a[1])} L${f(b[0])} ${f(b[1])}`,
  };
}
const FOLDS = STAMPS.map((s) => folding(s.fold));

/** Ondas do carimbo: três linhas que saem do selo e seguem pela folha. */
const waves = (dir: 1 | -1, from: number, periods: number) =>
  [-8, 0, 8]
    .map(
      (y) =>
        `M${from * dir} ${y}${range(periods * 2)
          .map((i) => ` q${2.2 * dir} ${i % 2 ? 4.4 : -4.4} ${4.4 * dir} 0`)
          .join("")}`,
    )
    .join(" ");

/** Carimbo inteiro (anel fechado, ondas até o fim) ou pela metade (só o começo das ondas). */
function Postmark({ stamp, done }: { stamp: Stamp; done: boolean }) {
  const [x, y, dir] = stamp.mark;
  return (
    <g transform={`translate(${x} ${y}) rotate(-9)`} fill="none" strokeLinecap="round">
      <path d={waves(dir, done ? 19.5 : -15, done ? 1.5 : 3)} strokeWidth="2.4" />
      {done ? (
        <>
          <circle r="17" strokeWidth="3.2" />
          <circle r="11" strokeWidth="1.6" />
          <path d="M-5 -3.6 H5 M-7 0 H7 M-5 3.6 H5" strokeWidth="2.2" />
        </>
      ) : null}
    </g>
  );
}

/** Furos do meio (par, quadra e bloco): deixam ver a folha. */
const Holes = ({ at }: { at?: readonly P[] }) =>
  at ? (
    <g fill={PAGE}>
      {at.map(([x, y]) => (
        <circle key={`${x}:${y}`} cx={x} cy={y} r="2.1" />
      ))}
    </g>
  ) : null;

/** O lugar do selo: cantoneiras e picote vazado, com o desenho em contorno. */
const Vacant = ({ stamp, art }: { stamp: Stamp; art: boolean }) => (
  <g>
    <path d={stamp.outline} fill={SLOT} stroke={TRACE} strokeWidth="1.5" strokeLinejoin="round" />
    {stamp.holes && art ? (
      <g fill="none" stroke={TRACE} strokeWidth="1" opacity="0.7">
        {stamp.holes.map(([x, y]) => (
          <circle key={`${x}:${y}`} cx={x} cy={y} r="1.7" />
        ))}
      </g>
    ) : null}
    {art ? <g className="pc-ghost">{stamp.art}</g> : null}
    <path d={stamp.mounts} fill="#6d8fbb" stroke="#0f1a2a" strokeWidth="1" strokeLinejoin="round" />
  </g>
);

function Station({ index, state, here }: StationProps) {
  const i = index % STAMPS.length;
  const stamp = STAMPS[i] as Stamp;
  const fold = FOLDS[i] as (typeof FOLDS)[number];
  const done = state === "done";
  if (!done && state !== "doing" && !here)
    return (
      <g transform={`rotate(${stamp.tilt})`}>
        <Vacant stamp={stamp} art />
      </g>
    );
  const id = `pc-${index}`;
  const face = (
    <>
      <path d={stamp.outline} fill={PAPER} />
      {stamp.panel}
      {stamp.art}
      <Holes at={stamp.holes} />
      <g clipPath={`url(#${id}-borda)`} stroke={INK} opacity="0.86">
        <Postmark stamp={stamp} done={done} />
      </g>
    </>
  );
  return (
    <g transform={`rotate(${stamp.tilt})`}>
      <defs>
        <clipPath id={`${id}-borda`}>
          <path d={stamp.outline} />
        </clipPath>
        {done ? null : (
          <>
            <clipPath id={`${id}-fica`}>
              <path d={fold.kept} />
            </clipPath>
            <clipPath id={`${id}-canto`}>
              <path d={fold.corner} />
            </clipPath>
          </>
        )}
      </defs>
      {done ? (
        <>
          <path d={stamp.outline} transform="translate(1.4 2.6)" fill="#0b1422" opacity="0.55" />
          {/* a tinta que passou do selo para a folha */}
          <g stroke={TRACE} opacity="0.62">
            <Postmark stamp={stamp} done />
          </g>
          {face}
        </>
      ) : (
        <>
          <Vacant stamp={stamp} art={false} />
          <g transform="rotate(4)">
            <g clipPath={`url(#${id}-fica)`}>
              <path d={stamp.outline} transform="translate(3 6)" fill="#0b1422" opacity="0.5" />
              {face}
            </g>
            {/* o canto levantado mostra o verso */}
            <g transform={`translate(1.6 2.4) ${fold.flip}`} clipPath={`url(#${id}-canto)`}>
              <path d={stamp.outline} fill="#0b1422" opacity="0.4" />
            </g>
            <g transform={fold.flip}>
              <path d={stamp.outline} clipPath={`url(#${id}-canto)`} fill="#c4d5ea" />
            </g>
            <path d={fold.crease} stroke="#eef5fd" strokeWidth="1.8" />
          </g>
        </>
      )}
    </g>
  );
}

// ---------- Folha ----------

/** Barbante com um laço: chega pela barriga, dá a volta e segue. `n` aponta para o lado do laço. */
function looped(a: Pt, b: Pt, at: Pt, u: Pt, side: 1 | -1, r: number, belly = 0.5): Step[] {
  const n = { x: u.y * side, y: -u.x * side };
  const p = (along: number, out: number): Pt => ({
    x: at.x + u.x * along + n.x * out,
    y: at.y + u.y * along + n.y * out,
  });
  const [g, k, h] = [r * 0.2, r * 1.75, r * 1.45];
  const lead = Math.hypot(at.x - a.x, at.y - a.y) * belly;
  const tail = Math.hypot(b.x - at.x, b.y - at.y) * belly;
  const s = Math.hypot(k, h);
  return [
    {
      c1: { x: a.x + u.x * lead * 0.6, y: a.y + u.y * lead * 0.6 },
      c2: p(-g - (k / s) * lead, (-h / s) * lead * 0.62),
      to: p(-g, 0),
    },
    { c1: p(-g + k, h), c2: p(g - k, h), to: p(g, 0) },
    {
      c1: p(g + (k / s) * tail, (-h / s) * tail * 0.62),
      c2: { x: b.x - u.x * tail * 0.6, y: b.y - u.y * tail * 0.6 },
      to: b,
    },
  ];
}

const DOWN: Pt = { x: 0, y: 1 };

/** Pinça de filatelista: duas lâminas finas presas numa ponta e abertas na outra. */
const tweezers = (
  <g>
    <path
      d="M0 -6 L72 -19 Q98 -21 124 -8 L122 -4 Q96 -13 72 -12 L10 0 L72 12 Q96 13 122 4 L124 8 Q98 21 72 19 L0 6 Z"
      fill="#0b1422"
      opacity="0.36"
      transform="translate(4 -5)"
    />
    <path d="M0 6 L72 19 Q98 21 124 8 L122 4 Q96 13 72 12 L8 0 Z" fill="#6f89ab" />
    <path d="M0 -6 L72 -19 Q98 -21 124 -8 L122 -4 Q96 -13 72 -12 L8 0 Z" fill="#b9cbe2" />
    <path
      d="M42 -11.6 L43 -7.6 M49 -12.8 L50 -8.8 M56 -14 L57 -10"
      stroke="#5f7ba0"
      strokeWidth="2"
    />
    <rect x="-13" y="-7" width="22" height="14" rx="4.4" fill="#e0523d" />
    <path d="M-8 -2.8 H3" stroke="#ffc3b8" strokeWidth="2" strokeLinecap="round" />
  </g>
);

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h, mode, size } = geo;
  const wide = w >= 620;
  const m = wide ? 9 : 5;
  const spine = wide ? 34 : 0;
  const spot = p.finished ? undefined : geo.points[p.current];
  const curl = wide ? 54 : 30;
  const [r, b] = [w - m, h - m];
  const last = geo.rows.at(-1);
  const groups = [...new Set(geo.rows.map((row) => row.group))].map(
    (g) => geo.rows.find((row) => row.group === g) as Geometry["rows"][number],
  );
  return (
    <>
      <defs>
        <linearGradient id="pc-page" x1="0" y1="0" x2="0.7" y2="1">
          <stop offset="0" stopColor="#2f4866" />
          <stop offset="0.45" stopColor={PAGE} />
          <stop offset="1" stopColor="#1b2b41" />
        </linearGradient>
        <linearGradient id="pc-curl" x1="1" y1="1" x2="0" y2="0">
          <stop offset="0.48" stopColor="#5f80a8" />
          <stop offset="0.62" stopColor="#a9c3e2" />
          <stop offset="0.9" stopColor="#6d8fbb" />
        </linearGradient>
        <radialGradient id="pc-window" cx="0.12" cy="0" r="0.9">
          <stop offset="0" stopColor="#dbe7f5" stopOpacity="0.2" />
          <stop offset="1" stopColor="#dbe7f5" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="pc-spot">
          <stop offset="0" stopColor="#dbe7f5" stopOpacity="0.42" />
          <stop offset="0.6" stopColor="#dbe7f5" stopOpacity="0.12" />
          <stop offset="1" stopColor="#dbe7f5" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="pc-rule">
          <stop offset="0" stopColor={LACRE} stopOpacity="0.8" />
          <stop offset="1" stopColor={LACRE} stopOpacity="0" />
        </linearGradient>
        <pattern id="pc-grid" width="18" height="18" patternUnits="userSpaceOnUse">
          <circle cx="9" cy="9" r="1" fill="#b9d3f2" opacity="0.2" />
        </pattern>
      </defs>
      {/* mesa e as folhas de baixo */}
      <rect width={w} height={h} fill="#0d141e" />
      <rect x={m + 3} y={m + 4} width={w - 2 * m} height={h - 2 * m} rx="5" fill="#0a1019" />
      <path d={`M${m} ${m + 3} H${r + 3} V${b + 3} H${m + 3} Z`} fill="#3b5678" />
      {/* a folha, com o canto de baixo levantado */}
      <path
        d={`M${m + 5} ${m} H${r - 5} q5 0 5 5 V${b - curl} L${r - curl} ${b} H${m + 5} q-5 0 -5 -5 V${m + 5} q0 -5 5 -5 Z`}
        fill="url(#pc-page)"
      />
      <path
        d={`M${m + spine + 14} ${m + 14} H${r - 14} V${b - curl - 6} L${r - curl - 6} ${b - 14} H${m + spine + 14} Z`}
        fill="url(#pc-grid)"
      />
      <path d={`M${m} ${m} H${r} V${b - curl} L${r - curl} ${b} H${m} Z`} fill="url(#pc-window)" />
      <path
        d={`M${r} ${b - curl} L${r - curl} ${b} L${r - curl - 10} ${b} Q${r - curl * 0.74} ${b - curl * 0.5} ${r} ${b - curl - 10} Z`}
        fill="#0b1422"
        opacity="0.34"
      />
      <path
        d={`M${r} ${b - curl} L${r - curl} ${b} Q${r - curl * 0.86} ${b - curl * 0.52} ${r - curl * 0.94} ${b - curl * 0.9} Q${r - curl * 0.5} ${b - curl * 0.84} ${r} ${b - curl} Z`}
        fill="url(#pc-curl)"
      />
      {wide ? (
        <g>
          {/* lombada: vinco e ilhoses */}
          <path
            d={`M${m} ${m + 5} V${b - 5} H${m + spine} V${m + 1} H${m + 5} Z`}
            fill="#0b1422"
            opacity="0.2"
          />
          <path
            d={`M${m + spine} ${m + 1} V${b}`}
            stroke="#0b1422"
            strokeOpacity="0.5"
            strokeWidth="2.4"
          />
          <path
            d={`M${m + spine + 2} ${m + 1} V${b}`}
            stroke="#a9c3e2"
            strokeOpacity="0.28"
            strokeWidth="1.2"
          />
          {[0.05, 0.5, 0.95].map((t) => (
            <g key={t}>
              <circle
                cx={m + spine / 2}
                cy={h * t}
                r="7.5"
                fill="#0d141e"
                stroke="#8fa9c8"
                strokeWidth="2.6"
              />
              <path
                d={`M${m + spine / 2} ${h * t} H0`}
                stroke="#dbe7f5"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
          ))}
        </g>
      ) : null}
      {/* fio embaixo do nome de cada camada */}
      {groups.map((row) => {
        const right = mode === "coluna" || row.dir === 1;
        const [y, span] = [row.top + (mode === "compacto" ? 6 : -6), w * (wide ? 0.32 : 0.42)];
        return (
          <g
            key={row.group}
            transform={right ? `translate(${w - 20} ${y}) scale(-1 1)` : `translate(20 ${y})`}
          >
            <rect width={span} height="1.6" fill="url(#pc-rule)" />
          </g>
        );
      })}
      {mode === "largo" && last ? (
        <g transform={`translate(${w * 0.082} ${last.top + 142}) rotate(-72)`}>{tweezers}</g>
      ) : null}
      {spot ? <circle cx={spot.x} cy={spot.y} r={size * 1.15} fill="url(#pc-spot)" /> : null}
      {/* barbante: torcido em duas cores até onde a pessoa chegou, liso e apagado depois */}
      {geo.links.map((l, i) => {
        const d = toD(l);
        const on = walked(i, p);
        const thick = mode === "largo" ? 3.6 : 3;
        return (
          <g key={d} fill="none" strokeLinejoin="round">
            <path
              d={d}
              transform="translate(1 2.6)"
              stroke="#0b1422"
              strokeOpacity="0.5"
              strokeWidth={thick + 0.6}
            />
            <path d={d} stroke={on ? "#f2f6fb" : "#6f8bb0"} strokeWidth={on ? thick : 1.8} />
            {on ? (
              <path d={d} stroke="#e0523d" strokeWidth={thick} strokeDasharray="3.4 5" />
            ) : null}
          </g>
        );
      })}
    </>
  );
}

const ROW = { largo: 202, coluna: 124, compacto: 104 } as const;
const SIZE = { largo: 138, coluna: 90, compacto: 68 } as const;

export const scene: Scene = {
  layout: {
    row: ROW,
    size: SIZE,
    top: { largo: 14, coluna: 14, compacto: 10 },
    bottom: { largo: 26, coluna: 26, compacto: 18 },
    groupGap: { largo: 48, coluna: 46, compacto: 28 },
    shift: ({ index, mode }) => {
      if (mode === "coluna") return { x: index % 2 ? 34 : 4, y: 4 };
      // O 7 anda um pouco para dentro: o barbante desce ao lado do nome dele.
      const away = (seed: number) => (noise(index * 5.3 + seed) - 0.5) * 2;
      return mode === "largo"
        ? { x: away(1) * 24 + (index === 7 ? 30 : 0), y: 8 + away(4) * 8 }
        : { x: away(1) * 3, y: 6 + away(4) * 3 };
    },
    link: (a, b, ctx) => {
      const { mode, size, width } = ctx.geometry;
      const side = ctx.index % 2 ? 1 : -1;
      if (mode === "coluna") {
        // Entre um selo e o de baixo há pouco mais que um dedo: o laço é pequeno e deitado.
        const at = { x: (a.x + b.x) / 2 + side * 6, y: (a.y + b.y) / 2 + 2 };
        return { from: a, steps: looped(a, b, at, DOWN, side, 12, 0.4) };
      }
      const gap = Math.abs(b.x - a.x) - size;
      if (ctx.turn === 0) {
        const dist = Math.hypot(b.x - a.x, b.y - a.y);
        const u = { x: (b.x - a.x) / dist, y: (b.y - a.y) / dist };
        const t = 0.44 + noise(ctx.index * 2.7) * 0.12;
        const at = { x: a.x + (b.x - a.x) * t, y: a.y + (b.y - a.y) * t + side * 4 };
        // Lado a lado, sem espaço para o laço: só uma barriga frouxa.
        if (gap < 50) {
          const c = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 + 14 };
          return {
            from: a,
            steps: [
              { c1: { x: a.x + u.x * 20, y: c.y }, c2: { x: b.x - u.x * 20, y: c.y }, to: b },
            ],
          };
        }
        return { from: a, steps: looped(a, b, at, u, side, mode === "largo" ? 25 : 17) };
      }
      // Muda de linha rente à borda, longe dos rótulos, e o laço fica do lado de dentro.
      const s = ctx.turn;
      const room = (s > 0 ? width - Math.max(a.x, b.x) : Math.min(a.x, b.x)) - size / 2;
      if (room < 34) {
        const x = s > 0 ? width - 9 : 9;
        return {
          from: a,
          steps: [
            {
              c1: { x: a.x + s * size * 0.4, y: a.y },
              c2: { x, y: a.y + 4 },
              to: { x, y: a.y + size * 0.5 },
            },
            { to: { x, y: b.y - size * 0.5 } },
            { c1: { x, y: b.y - 4 }, c2: { x: b.x + s * size * 0.4, y: b.y }, to: b },
          ],
        };
      }
      const x = s > 0 ? width - 34 : 48;
      const at = {
        x: s > 0 ? Math.min(x, a.x + 150) : Math.max(x, a.x - 150),
        y: (a.y + b.y) / 2 + 6,
      };
      const [first, loop, end] = looped(
        a,
        b,
        at,
        DOWN,
        s > 0 ? -1 : 1,
        mode === "largo" ? 22 : 15,
        0.42,
      );
      return {
        from: a,
        steps: [
          { ...(first as Step), c1: { x: at.x + s * 6, y: a.y - 6 } },
          loop as Step,
          { ...(end as Step), c2: { x: at.x + s * 6, y: b.y + 6 } },
        ],
      };
    },
  },
  Backdrop,
  Station,
  companion: ({ geo, current, finished }) => {
    const at = finished ? geo.points.length - 1 : current;
    const p = geo.points[at] ?? { x: 0, y: 0 };
    // Encostada no lado de fora do selo. Em tela estreita ela pisa no próprio selo, sem tocar no vizinho.
    const tight = geo.width < 620;
    const size = geo.mode === "largo" ? 68 : tight && geo.mode === "compacto" ? 34 : 44;
    const x = p.x - geo.size * (tight ? 0.36 : 0.56);
    return {
      x: Math.min(geo.width - size / 2 - 2, Math.max(size / 2 + 4, x)),
      y: p.y + geo.size * (tight ? 0.22 : 0.14),
      size,
    };
  },
  Runner: () => <span className="pc-letter" />,
  speed: 170,
};
