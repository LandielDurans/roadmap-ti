// Front-end: a folha de criação. Uma única curva de caneta atravessa a página e cada fase é uma
// composição. Por fazer: rascunho a lápis. Em curso: a cor começa a entrar e a moldura de seleção
// aparece. Concluída: forma e cor.
import type { ReactNode } from "react";
import { along, type Geometry, type Pt, toD } from "@/components/map/geometry";
import { curveLink } from "@/components/map/routes";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";

const PAPER = "#f6f0e4";
const INK = "#211d2b";
const ROSE = "#ff4f87";
const SUN = "#ffc53d";
const SKY = "#5a7dff";
const LILAC = "#cdb9ff";
const PENCIL = "#8d8574";

const ARTS: readonly ReactNode[] = [
  // Olhar antes de codar
  <g key="olhar">
    <circle r="46" fill={ROSE} />
    <path d="M-40 0 Q0 -44 40 0 Q0 44 -40 0 Z" fill={PAPER} />
    <circle r="18" fill={SKY} />
    <circle r="8.5" fill={INK} />
    <circle cx="6" cy="-6" r="3.5" fill="#fff" />
  </g>,
  // HTML e CSS: a grade
  <g key="grade">
    <rect x="-46" y="-42" width="92" height="16" fill={INK} />
    <rect x="-46" y="-21" width="26" height="63" fill={SUN} />
    <rect x="-15" y="-21" width="61" height="35" fill={ROSE} />
    <rect x="-15" y="19" width="28" height="23" fill={SKY} />
    <rect x="18" y="19" width="28" height="23" fill={LILAC} />
  </g>,
  // Design: o leque de amostras
  <g key="leque">
    {[
      [-64, INK],
      [-32, SKY],
      [0, ROSE],
      [32, SUN],
    ].map(([a, c]) => (
      <path
        key={a}
        d="M-11 0 V-66 H11 V0 a11 11 0 0 1 -22 0 Z"
        fill={String(c)}
        transform={`translate(0 30) rotate(${a})`}
      />
    ))}
    <circle cy="30" r="4.5" fill={PAPER} />
  </g>,
  // JavaScript e TypeScript: as chaves e o valor que passa
  <g key="chaves">
    <circle r="30" fill={SUN} />
    <path
      d="M-22 -40 Q-38 -40 -38 -24 V-12 Q-38 0 -48 0 Q-38 0 -38 12 V24 Q-38 40 -22 40"
      fill="none"
      stroke={INK}
      strokeWidth="9"
      strokeLinecap="round"
    />
    <path
      d="M22 -40 Q38 -40 38 -24 V-12 Q38 0 48 0 Q38 0 38 12 V24 Q38 40 22 40"
      fill="none"
      stroke={INK}
      strokeWidth="9"
      strokeLinecap="round"
    />
    <circle r="11" fill={ROSE} />
  </g>,
  // React: quatro componentes, um conjunto
  <g key="componentes">
    <circle cx="-23" cy="-23" r="20" fill={SKY} />
    <rect x="4" y="-43" width="39" height="39" fill={INK} />
    <path d="M-43 43 V4 A39 39 0 0 1 -4 43 Z" fill={ROSE} />
    <path d="M4 43 L23.5 4 L43 43 Z" fill={SUN} />
  </g>,
  // Criar telas com IA: três direções, uma escolhida
  <g key="direcoes">
    <rect x="-23" y="-34" width="46" height="66" rx="4" fill={LILAC} transform="rotate(-20 0 40)" />
    <rect x="-23" y="-34" width="46" height="66" rx="4" fill={SKY} transform="rotate(20 0 40)" />
    <rect x="-24" y="-40" width="48" height="72" rx="4" fill={INK} />
    <path d="M0 -30 Q3 -12 19 -8 Q3 -4 0 14 Q-3 -4 -19 -8 Q-3 -12 0 -30 Z" fill={SUN} />
    <rect x="-14" y="20" width="28" height="5" rx="2.5" fill={PAPER} />
  </g>,
  // Interfaces para produtos com IA: a conversa
  <g key="conversa">
    <path d="M-46 -40 H22 V10 H-22 L-36 24 V10 H-46 Z" fill={INK} />
    <circle cx="-30" cy="-15" r="5.5" fill={ROSE} />
    <circle cx="-12" cy="-15" r="5.5" fill={SUN} />
    <circle cx="6" cy="-15" r="5.5" fill={LILAC} />
    <path d="M-10 16 H46 V42 H-10 Z" fill={ROSE} />
    <path d="M0 29 H34" fill="none" stroke={PAPER} strokeWidth="5" strokeLinecap="round" />
  </g>,
  // Movimento, dados e 3D: a bola no ar e o cubo
  <g key="movimento">
    <path
      d="M-46 38 A24 38 0 0 1 2 38"
      fill="none"
      stroke={INK}
      strokeWidth="4"
      strokeDasharray="1 9"
      strokeLinecap="round"
    />
    <circle cx="-36" cy="2" r="9" fill={LILAC} />
    <circle cx="-16" cy="-16" r="13" fill={ROSE} />
    <path d="M22 -14 L46 -1 L22 12 L-2 -1 Z" fill={SUN} />
    <path d="M-2 -1 L22 12 V42 L-2 29 Z" fill={SKY} />
    <path d="M46 -1 L22 12 V42 L46 29 Z" fill={INK} />
  </g>,
  // Qualidade: o medidor no verde
  <g key="medidor">
    <path d="M-46 24 A46 46 0 0 1 -23 -16 L-12 4 A23 23 0 0 0 -23 24 Z" fill={ROSE} />
    <path d="M-19 -18 A46 46 0 0 1 19 -18 L9 2 A23 23 0 0 0 -9 2 Z" fill={SUN} />
    <path d="M23 -16 A46 46 0 0 1 46 24 H23 A23 23 0 0 0 12 4 Z" fill={SKY} />
    <path d="M-3 19 L30 -8 L5 28 Z" fill={INK} />
    <circle cy="24" r="9" fill={INK} />
  </g>,
  // Portfólio: o quadro na parede
  <g key="quadro">
    <rect x="-46" y="-42" width="92" height="80" fill={INK} />
    <rect x="-38" y="-34" width="76" height="64" fill={LILAC} />
    <circle cx="15" cy="-13" r="12" fill={SUN} />
    <path d="M-38 30 L-14 -8 L10 30 Z" fill={ROSE} />
    <path d="M-6 30 L16 4 L38 30 Z" fill={SKY} />
  </g>,
];

/** Moldura de seleção de um editor de design: marca onde a pessoa está. */
function Selection() {
  const r = 55;
  return (
    <g className="fe-select" fill="none" stroke={ROSE} strokeWidth="2">
      <rect x={-r} y={-r} width={r * 2} height={r * 2} fill={PAPER} />
      {[-r, r].flatMap((x) =>
        [-r, r].map((y) => (
          <rect key={`${x}:${y}`} x={x - 4.5} y={y - 4.5} width="9" height="9" fill="#fff" />
        )),
      )}
    </g>
  );
}

function Station({ index, state, here }: StationProps) {
  const art = ARTS[index % ARTS.length];
  const done = state === "done";
  const started = !done && (state === "doing" || here);
  return (
    <g transform={done ? undefined : "scale(0.94)"}>
      {here ? <Selection /> : <g className="fe-halo">{art}</g>}
      {started ? <g clipPath="url(#fe-half)">{art}</g> : null}
      {done ? (
        art
      ) : (
        // Dois traços quase iguais, um por cima do outro: lápis de quem ainda está procurando a forma.
        <g className="fe-sketch">
          {art}
          <g transform="rotate(1.6) translate(1.2 -0.8)" opacity="0.5">
            {art}
          </g>
        </g>
      )}
    </g>
  );
}

/** Formas enormes e claras no fundo: dão profundidade e ritmo sem pedir leitura. */
function shapes(geo: Geometry): ReactNode[] {
  const { width: w, rows } = geo;
  const u = { largo: w / 5, coluna: w / 3, compacto: Math.min(150, w / 3) }[geo.mode];
  return rows.flatMap((row, r) => {
    if (geo.mode === "coluna" && r % 3) return [];
    const y = row.top;
    const flip = r % 2 === 0;
    return [
      flip ? (
        <circle key={`c${y}`} cx={w * 0.84} cy={y + u * 0.15} r={u * 0.62} fill="#fbdcd9" />
      ) : (
        <path
          key={`q${y}`}
          d={`M0 ${y - u * 0.2} a${u} ${u} 0 0 1 ${u} ${u} H0 Z`}
          fill="#fbe8bd"
        />
      ),
      flip ? (
        <path
          key={`t${y}`}
          d={`M${w * 0.3} ${y + u * 0.95} l${u * 0.52} ${-u * 0.9} l${u * 0.52} ${u * 0.9} Z`}
          fill="#eae4f8"
        />
      ) : (
        <path
          key={`s${y}`}
          d={`M${w * 0.62} ${y + u * 0.35} a${u * 0.45} ${u * 0.45} 0 0 1 ${u * 0.9} 0 Z`}
          fill="#dfe6fb"
        />
      ),
    ];
  });
}

/** Ponta da caneta: já saiu da estação atual e começa o próximo traço. */
const reach = (geo: Geometry) => (geo.mode === "coluna" ? 0.62 : 0.42);
function nib(p: SceneProps): Pt {
  const { geo, current, finished } = p;
  const link = finished ? undefined : geo.links[current];
  if (link) return along(link, reach(geo));
  const last = geo.points.at(-1) ?? { x: 0, y: 0 };
  // Na coluna o rótulo fica ao lado: a caneta descansa embaixo da estação.
  if (geo.mode === "coluna") return { x: last.x + 4, y: last.y + geo.size * 0.88 };
  return { x: last.x + geo.size * 0.5, y: last.y };
}

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h } = geo;
  const thick = geo.mode === "largo" ? 6 : 5;
  const next = p.finished ? undefined : geo.links[p.current];
  const step = next?.steps[0];
  const tip = nib(p);
  return (
    <>
      <defs>
        <pattern id="fe-dots" width="24" height="24" patternUnits="userSpaceOnUse">
          <circle cx="1.5" cy="1.5" r="1.1" fill="#d9cfba" />
        </pattern>
        <clipPath id="fe-half">
          <path d="M-60 60 V14 L60 -18 V60 Z" />
        </clipPath>
      </defs>
      <rect width={w} height={h} fill={PAPER} />
      {shapes(geo)}
      <rect width={w} height={h} fill="url(#fe-dots)" />
      <g fill="none" strokeLinecap="round">
        {geo.links.map((l, i) =>
          walked(i, p) ? (
            <path key={toD(l)} d={toD(l)} stroke={ROSE} strokeWidth={thick} />
          ) : (
            <path key={toD(l)} d={toD(l)} stroke={PENCIL} strokeWidth="2.5" strokeDasharray="7 9" />
          ),
        )}
        {next ? (
          <path
            d={toD(next)}
            pathLength={1}
            stroke={ROSE}
            strokeWidth={thick}
            strokeDasharray={`${reach(geo)} 2`}
          />
        ) : null}
      </g>
      {next && step?.c1 && step.c2 ? (
        <g className="fe-handles" stroke={SKY} strokeWidth="1.8" fill="#fff">
          <path d={`M${step.to.x} ${step.to.y} L${step.c2.x} ${step.c2.y}`} />
          <path d={`M${next.from.x} ${next.from.y} L${step.c1.x} ${step.c1.y}`} />
          <circle cx={step.c1.x} cy={step.c1.y} r="5" />
          <circle cx={step.c2.x} cy={step.c2.y} r="5" />
        </g>
      ) : null}
      {geo.links.map((l, i) => {
        const at = along(l, 0.5);
        const on = walked(i, p);
        return (
          <rect
            key={toD(l)}
            x={at.x - 4.5}
            y={at.y - 4.5}
            width="9"
            height="9"
            fill={on ? "#fff" : PAPER}
            stroke={on ? ROSE : PENCIL}
            strokeWidth="2"
          />
        );
      })}
      {next ? <circle cx={tip.x} cy={tip.y} r={thick * 0.7} fill={INK} /> : null}
    </>
  );
}

export const scene: Scene = {
  layout: {
    row: { largo: 214, coluna: 116, compacto: 116 },
    size: { largo: 116, coluna: 80, compacto: 62 },
    top: { largo: 64, coluna: 30, compacto: 40 },
    bottom: { largo: 26, coluna: 20, compacto: 18 },
    shift: ({ index, mode }) =>
      mode === "coluna"
        ? { x: index % 2 ? 48 : 12, y: 0 }
        : { x: 0, y: (index % 2 ? 1 : -1) * (mode === "largo" ? 20 : 12) },
    link: (a, b, ctx) =>
      curveLink(
        a,
        b,
        ctx,
        ctx.geometry.mode === "coluna" ? 0.6 : 0.55,
        ctx.geometry.mode === "largo" ? 96 : 40,
      ),
  },
  Backdrop,
  Station,
  companion: (p) => {
    const size = p.geo.mode === "largo" ? 78 : 52;
    const tip = nib(p);
    // A ponta da caneta fica em (7, 58) no desenho de 64.
    return { x: tip.x + size * 0.39, y: tip.y - size * 0.406, size };
  },
};
