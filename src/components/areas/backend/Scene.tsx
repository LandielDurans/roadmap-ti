// Back-end: maquete isométrica de serviços ligados por esteiras. O pacote é a requisição.
// Por fazer: só o aramado da obra. Em curso: a base de pé e o resto em aramado, com a luz âmbar.
// Concluída: serviço no ar, com janelas acesas e a luz de saúde ligada.
import { createContext, type ReactNode, useContext } from "react";
import { type LinkContext, type Path, type Pt, type Step, toD } from "@/components/map/geometry";
import { turnX } from "@/components/map/routes";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";

/** Metade do serviço ainda em obra desenha em aramado. */
const Wire = createContext(false);

/** Centro da plataforma dentro da arte (a esteira chega ali). */
const FLOOR = 16;
/** Isométrica 2:1: x para baixo à direita, y para baixo à esquerda, z para cima. */
const iso = (x: number, y: number, z: number) => `${x - y} ${(x + y) / 2 - z + FLOOR}`;

type Skin = readonly [top: string, left: string, right: string];
const CREAM: Skin = ["#fff3e0", "#e8c9a2", "#b98d63"];
const ORANGE: Skin = ["#ffb570", "#f97316", "#b8430a"];
const EMBER: Skin = ["#fca57c", "#dc4a26", "#96290f"];
const AMBER: Skin = ["#ffe08a", "#f5b62e", "#b57a0c"];
const COAL: Skin = ["#6b5646", "#4a392d", "#33261d"];
const SLATE: Skin = ["#4c3b2e", "#37291f", "#281d15"];

const WIRE = { fill: "#17100b", stroke: "#b08a68", strokeWidth: 1.3, strokeDasharray: "3.5 3" };

function Box({
  x,
  y,
  z = 0,
  w,
  d,
  h,
  skin,
  children,
}: {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  skin: Skin;
  children?: ReactNode;
}) {
  const wire = useContext(Wire);
  const top = `M${iso(x, y, z + h)} L${iso(x + w, y, z + h)} L${iso(x + w, y + d, z + h)} L${iso(x, y + d, z + h)} Z`;
  const left = `M${iso(x, y + d, z)} L${iso(x + w, y + d, z)} L${iso(x + w, y + d, z + h)} L${iso(x, y + d, z + h)} Z`;
  const right = `M${iso(x + w, y + d, z)} L${iso(x + w, y, z)} L${iso(x + w, y, z + h)} L${iso(x + w, y + d, z + h)} Z`;
  if (wire)
    return (
      <g {...WIRE} strokeLinejoin="round">
        <path d={left} />
        <path d={right} />
        <path d={top} />
      </g>
    );
  return (
    <g strokeLinejoin="round" strokeWidth="0.6">
      <path d={left} fill={skin[1]} stroke={skin[1]} />
      <path d={right} fill={skin[2]} stroke={skin[2]} />
      <path d={top} fill={skin[0]} stroke={skin[0]} />
      {children}
    </g>
  );
}

/** Desenho no plano da face esquerda: (u ao longo da face, v para cima). */
const onLeft = (x: number, y: number, z: number) =>
  `matrix(1 0.5 0 -1 ${x - y} ${(x + y) / 2 - z + FLOOR})`;
/** Idem, na face direita. */
const onRight = (x: number, y: number, z: number) =>
  `matrix(1 -0.5 0 -1 ${x - y} ${(x + y) / 2 - z + FLOOR})`;

function Drum({ z, h, r = 24, skin }: { z: number; h: number; r?: number; skin: Skin }) {
  const wire = useContext(Wire);
  const cy = FLOOR - z;
  const side = `M${-r} ${cy - h} V${cy} A${r} ${r / 2} 0 0 0 ${r} ${cy} V${cy - h} Z`;
  if (wire)
    return (
      <g {...WIRE}>
        <path d={side} />
        <ellipse cy={cy - h} rx={r} ry={r / 2} />
      </g>
    );
  return (
    <g>
      <path d={side} fill={skin[2]} />
      <path
        d={`M${-r} ${cy - h} V${cy} A${r} ${r / 2} 0 0 0 ${r * 0.25} ${cy + r * 0.485} V${cy - h} Z`}
        fill={skin[1]}
      />
      <ellipse cy={cy - h} rx={r} ry={r / 2} fill={skin[0]} />
    </g>
  );
}

/** Enfeites que só existem com o serviço no ar. */
function Live({ children }: { children: ReactNode }) {
  return useContext(Wire) ? null : children;
}

interface Service {
  base: ReactNode;
  rest: ReactNode;
}

const SERVICES: readonly Service[] = [
  // Antes do primeiro servidor: o terminal.
  {
    base: <Box x={-18} y={-16} w={36} d={34} h={9} skin={COAL} />,
    rest: (
      <Box x={-18} y={2} z={9} w={40} d={8} h={42} skin={COAL}>
        <g transform={onLeft(-18, 10, 9)}>
          <rect x="4" y="5" width="32" height="32" rx="2" fill="#1c120a" />
          <path
            d="M10 27 l6 -5 l-6 -5 M20 14 h9"
            fill="none"
            stroke="#ffb570"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      </Box>
    ),
  },
  // Java do zero: a xícara.
  {
    base: <Drum z={0} h={5} r={34} skin={CREAM} />,
    rest: (
      <>
        <path d="M22 -14 q20 -2 17 12 q-3 11 -20 8" fill="none" stroke="#b98d63" strokeWidth="6" />
        <Drum z={5} h={32} r={24} skin={CREAM} />
        <Live>
          <ellipse cy={FLOOR - 37} rx="19" ry="8.5" fill="#5a2c12" />
          <g
            className="be-steam"
            fill="none"
            stroke="#fff3e0"
            strokeWidth="3"
            strokeLinecap="round"
            opacity="0.7"
          >
            <path d="M-7 -31 q-5 -6 0 -11 q5 -5 0 -11" />
            <path d="M7 -31 q-5 -6 0 -11 q5 -5 0 -11" />
          </g>
        </Live>
      </>
    ),
  },
  // Java profissional: módulos encaixados.
  {
    base: <Box x={-24} y={-24} w={48} d={48} h={14} skin={ORANGE} />,
    rest: (
      <>
        <Box x={-24} y={-24} z={16} w={48} d={48} h={14} skin={CREAM} />
        <Box x={-24} y={-24} z={32} w={22} d={48} h={14} skin={AMBER} />
        <Box x={2} y={2} z={32} w={22} d={22} h={14} skin={EMBER} />
      </>
    ),
  },
  // Dados: o banco.
  {
    base: <Drum z={0} h={14} r={30} skin={ORANGE} />,
    rest: (
      <>
        <Drum z={18} h={14} r={30} skin={CREAM} />
        <Drum z={36} h={14} r={30} skin={ORANGE} />
      </>
    ),
  },
  // Spring e APIs: o rack com as portas.
  {
    base: <Box x={-20} y={-20} w={40} d={40} h={20} skin={COAL} />,
    rest: (
      <Box x={-20} y={-20} z={20} w={40} d={40} h={44} skin={COAL}>
        <g transform={onLeft(-20, 20, 0)}>
          {[6, 24, 42].map((v, i) => (
            <g key={v}>
              <rect x="4" y={v} width="32" height="13" rx="2" fill="#1c120a" />
              <rect
                x="8"
                y={v + 4}
                width="12"
                height="5"
                fill={["#f97316", "#ffe08a", "#fff3e0"][i]}
              />
              <circle cx="26" cy={v + 6.5} r="2" fill="#4ade80" />
              <circle cx="32" cy={v + 6.5} r="2" fill="#4ade80" />
            </g>
          ))}
        </g>
      </Box>
    ),
  },
  // Sistemas distribuídos: quatro nós e a malha entre eles.
  {
    base: (
      <>
        <Box x={-30} y={-30} w={20} d={20} h={24} skin={CREAM} />
        <Live>
          <path
            d={`M${iso(-10, -20, 8)} L${iso(12, -20, 8)} M${iso(-20, -10, 8)} L${iso(-20, 12, 8)}`}
            stroke="#f97316"
            strokeWidth="4"
          />
        </Live>
      </>
    ),
    rest: (
      <>
        <Box x={10} y={-30} w={20} d={20} h={38} skin={ORANGE} />
        <Box x={-30} y={10} w={20} d={20} h={30} skin={AMBER} />
        <Live>
          <path
            d={`M${iso(20, -10, 8)} L${iso(20, 12, 8)} M${iso(-10, 20, 8)} L${iso(12, 20, 8)}`}
            stroke="#f97316"
            strokeWidth="4"
          />
        </Live>
        <Box x={10} y={10} w={20} d={20} h={22} skin={EMBER} />
      </>
    ),
  },
  // No ar: contêineres empilhados.
  {
    base: <Box x={-28} y={-20} w={56} d={20} h={20} skin={EMBER} />,
    rest: (
      <>
        <Box x={-28} y={2} w={56} d={20} h={20} skin={AMBER}>
          <g transform={onLeft(-28, 22, 0)} stroke="#b57a0c" strokeWidth="2">
            {[8, 16, 24, 32, 40, 48].map((u) => (
              <path key={u} d={`M${u} 3 V17`} />
            ))}
          </g>
        </Box>
        <Box x={-20} y={-9} z={20} w={44} d={20} h={20} skin={CREAM}>
          <g transform={onLeft(-20, 11, 20)} stroke="#c9a27a" strokeWidth="2">
            {[7, 14.5, 22, 29.5, 37].map((u) => (
              <path key={u} d={`M${u} 3 V17`} />
            ))}
          </g>
        </Box>
      </>
    ),
  },
  // IA para quem é back-end: o cubo com núcleo.
  {
    base: <Box x={-24} y={-24} w={48} d={48} h={8} skin={COAL} />,
    rest: (
      <Box x={-20} y={-20} z={12} w={40} d={40} h={40} skin={ORANGE}>
        <g
          transform={onLeft(-20, 20, 12)}
          fill="none"
          stroke="#ffe9c9"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <circle cx="20" cy="20" r="8" fill="#ffe9c9" />
          <path d="M20 28 V36 M20 12 V4 M12 20 H4 M28 20 H36" />
        </g>
        <g
          transform={onRight(20, 20, 12)}
          fill="none"
          stroke="#ffcf9e"
          strokeWidth="2.4"
          strokeLinecap="round"
        >
          <path d="M8 8 V20 H20 V34 M32 6 V14 M30 34 V26" />
        </g>
      </Box>
    ),
  },
  // IA em produção: o painel que mede tudo.
  {
    base: <Box x={-26} y={-4} w={52} d={16} h={8} skin={COAL} />,
    rest: (
      <Box x={-30} y={0} z={8} w={60} d={8} h={46} skin={SLATE}>
        <g transform={onLeft(-30, 8, 8)}>
          <rect x="4" y="4" width="52" height="38" rx="2" fill="#1c120a" />
          <rect x="9" y="9" width="6" height="9" fill="#ffe08a" />
          <rect x="18" y="9" width="6" height="15" fill="#f97316" />
          <rect x="27" y="9" width="6" height="12" fill="#ffe08a" />
          <path
            d="M9 30 L20 34 L31 29 L51 37"
            fill="none"
            stroke="#4ade80"
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="45" cy="16" r="6.5" fill="none" stroke="#fff3e0" strokeWidth="3" />
        </g>
      </Box>
    ),
  },
  // Carreira: o pódio com a bandeira.
  {
    base: <Box x={-26} y={-26} w={52} d={52} h={10} skin={CREAM} />,
    rest: (
      <>
        <Box x={-16} y={-16} z={10} w={32} d={32} h={12} skin={ORANGE} />
        <Live>
          <path d="M0 -6 V-52" stroke="#fff3e0" strokeWidth="3.5" strokeLinecap="round" />
          <path d="M1 -52 q10 -6 19 0 q8 5 16 0 V-31 q-8 5 -16 0 q-9 -6 -19 0 Z" fill="#dc4a26" />
        </Live>
      </>
    ),
  },
];

function Lamp({ state }: { state: "off" | "wait" | "ok" }) {
  const color = { off: "#5b4535", wait: "#fbbf24", ok: "#4ade80" }[state];
  return (
    <g transform="translate(34 22)">
      {state === "off" ? null : (
        <circle
          r="13"
          fill={color}
          opacity="0.28"
          className={state === "ok" ? "be-ok" : "be-wait"}
        />
      )}
      <path d="M0 0 V13" stroke="#8a6a4f" strokeWidth="2.4" />
      <circle r="5" fill={color} stroke="#17100b" strokeWidth="1.5" />
    </g>
  );
}

function Station({ index, state, here }: StationProps) {
  const s = SERVICES[index % SERVICES.length] as Service;
  const done = state === "done";
  const building = !done && (state === "doing" || here);
  const plate: Skin = done ? ["#7a5537", "#5b3d25", "#442c19"] : ["#3b2a1d", "#2c1f15", "#21160e"];
  return (
    <g>
      <Box x={-38} y={-38} z={-8} w={76} d={76} h={8} skin={plate} />
      {done || building ? (
        <ellipse cy={FLOOR + 3} rx="44" ry="21" fill="#0d0704" opacity="0.45" />
      ) : null}
      <Wire.Provider value={!done && !building}>{s.base}</Wire.Provider>
      <Wire.Provider value={!done}>{s.rest}</Wire.Provider>
      <Lamp state={done ? "ok" : building ? "wait" : "off"} />
    </g>
  );
}

const lift = (p: Pt, ctx: LinkContext): Pt => ({
  x: p.x,
  y: p.y + (FLOOR / 120) * ctx.geometry.size,
});

/** Esteira em isométrica: sempre no ângulo 2:1. Com rótulo embaixo da estação, passa por cima dele. */
function belt(from: Pt, to: Pt, ctx: LinkContext): Path {
  const a = lift(from, ctx);
  const b = lift(to, ctx);
  const steps: Step[] = [];
  if (ctx.turn !== 0) {
    const x = turnX(ctx, ctx.geometry.mode === "largo" ? 30 : 16);
    steps.push(
      { to: { x, y: a.y + Math.abs(x - a.x) / 2 } },
      { to: { x, y: b.y - Math.abs(x - b.x) / 2 } },
    );
  } else if (ctx.geometry.mode === "coluna") {
    const half = Math.abs(b.x - a.x) / 4;
    const mid = (a.y + b.y) / 2;
    steps.push({ to: { x: a.x, y: mid - half } }, { to: { x: b.x, y: mid + half } });
  } else {
    const dx = Math.abs(b.x - a.x);
    const s = Math.sign(b.x - a.x);
    const down = ctx.geometry.mode === "compacto" && ctx.index % 2 === 0 ? 1 : -1;
    const first = dx / 2 + down * (b.y - a.y);
    steps.push({ to: { x: a.x + s * first, y: a.y + (down * first) / 2 } });
  }
  steps.push({ to: b });
  return { from: a, steps };
}

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h } = geo;
  const thick = geo.mode === "largo" ? 24 : 16;
  const spot = p.finished ? undefined : geo.points[p.current];
  return (
    <>
      <defs>
        <linearGradient id="be-floor" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#2a1a0f" />
          <stop offset="1" stopColor="#150d08" />
        </linearGradient>
        <pattern id="be-grid" width="64" height="32" patternUnits="userSpaceOnUse">
          <path d="M0 16 L32 0 L64 16 L32 32 Z" fill="none" stroke="#ffd9ae" strokeOpacity="0.07" />
        </pattern>
        <radialGradient id="be-spot">
          <stop offset="0" stopColor="#fbbf24" stopOpacity="0.3" />
          <stop offset="0.5" stopColor="#f97316" stopOpacity="0.12" />
          <stop offset="1" stopColor="#f97316" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width={w} height={h} fill="url(#be-floor)" />
      <rect width={w} height={h} fill="url(#be-grid)" />
      {spot ? (
        <ellipse
          cx={spot.x}
          cy={spot.y + 16}
          rx={geo.size * 2.1}
          ry={geo.size * 1.1}
          fill="url(#be-spot)"
        />
      ) : null}
      <g fill="none" strokeLinejoin="round" strokeLinecap="round">
        <g transform="translate(0 7)" stroke="#0c0704">
          {geo.links.map((l) => (
            <path key={toD(l)} d={toD(l)} strokeWidth={thick + 2} />
          ))}
        </g>
        {geo.links.map((l, i) => {
          const on = walked(i, p);
          return (
            <g key={toD(l)}>
              <path d={toD(l)} stroke={on ? "#ffb570" : "#6d5140"} strokeWidth={thick} />
              <path d={toD(l)} stroke={on ? "#b8430a" : "#33241a"} strokeWidth={thick - 4} />
              <path
                d={toD(l)}
                stroke={on ? "#ffb570" : "#5b4535"}
                strokeWidth="2.5"
                strokeDasharray={on ? "10 12" : "2 14"}
              />
            </g>
          );
        })}
      </g>
    </>
  );
}

export const scene: Scene = {
  layout: {
    row: { largo: 216, coluna: 112, compacto: 116 },
    size: { largo: 128, coluna: 88, compacto: 72 },
    top: { largo: 44, coluna: 26, compacto: 32 },
    bottom: { largo: 20, coluna: 26, compacto: 16 },
    shift: ({ index, mode }) =>
      mode === "coluna" ? { x: index % 2 ? 48 : 6, y: 0 } : { x: 0, y: index % 2 ? 10 : 0 },
    link: belt,
  },
  Backdrop,
  Station,
  companion: ({ geo, current, finished }) => {
    const p = geo.points[finished ? geo.points.length - 1 : current] ?? { x: 0, y: 0 };
    const size = geo.mode === "largo" ? 58 : 40;
    return { x: Math.max(size / 2 + 4, p.x - geo.size * 0.46), y: p.y + geo.size * 0.1, size };
  },
  Runner: () => (
    <svg viewBox="0 0 24 24" className="be-packet" aria-hidden="true">
      <path d="M12 2 L22 7 L12 12 L2 7 Z" fill="#fff7ed" />
      <path d="M2 7 L12 12 V22 L2 17 Z" fill="#ffc48a" />
      <path d="M22 7 L12 12 V22 L22 17 Z" fill="#e8772a" />
    </svg>
  ),
  speed: 190,
};
