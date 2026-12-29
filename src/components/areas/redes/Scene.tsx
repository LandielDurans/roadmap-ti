// Mesa de comutação das 14 fases de Engenharia de redes.
// Sem linha (todo): tampa abaixada, emblema só gravado na chapa e lâmpada apagada.
// Chamando (doing): anel pulsante âmbar e pino meio encaixado no jaque.
// Em linha (done): cordão plugado, emblema aceso e lâmpada piloto verde-petróleo.
import type { ReactNode } from "react";
import { round1 } from "@/components/lesson/draw";
import { type LinkContext, noise, type Path, type Pt, toD } from "@/components/map/geometry";
import { turnX } from "@/components/map/routes";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";

const WOOD = "#3e261b";
const STEEL = "#133037";
const STEEL_LIT = "#1a4149";
const STEEL_DARK = "#0b1e23";
const BRASS = "#f2b84b";
const BRASS_DARK = "#b98020";
const TEAL = "#74ccd2";
const TEAL_DARK = "#2b676c";
const CORAL = "#e8846b";
const CREAM = "#e9f4f5";
const HOLE = "#051114";

/** 14 emblemas distintos, um para cada Quadro (0 a 13) de Engenharia de redes. */
function Emblem({ index }: { index: number }): ReactNode {
  switch (index % 14) {
    case 0: // Quadro 0: Primeiros passos — cabo e pacote entre dois nós
      return (
        <g>
          <path
            d="M-20 4 C-10 -12 10 16 20 -2"
            fill="none"
            stroke={TEAL}
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <rect x="-8" y="-9" width="16" height="12" rx="3" fill={BRASS} />
          <circle cx="-20" cy="4" r="5" fill={CORAL} />
          <circle cx="20" cy="-2" r="5" fill={TEAL} />
        </g>
      );
    case 1: // Quadro 1: IPv4, sub-redes e ARP — 4 blocos de octetos divididos
      return (
        <g>
          <rect x="-22" y="-15" width="19" height="12" rx="2.5" fill={TEAL} />
          <rect x="3" y="-15" width="19" height="12" rx="2.5" fill={BRASS} />
          <rect x="-22" y="3" width="11" height="12" rx="2.5" fill={CORAL} />
          <rect x="-7" y="3" width="11" height="12" rx="2.5" fill={TEAL_DARK} />
          <rect x="8" y="3" width="14" height="12" rx="2.5" fill={CREAM} />
        </g>
      );
    case 2: // Quadro 2: Comutação Ethernet e VLANs — switch com portas e cruzamento
      return (
        <g>
          <rect
            x="-23"
            y="-14"
            width="46"
            height="28"
            rx="4"
            fill={TEAL_DARK}
            stroke={TEAL}
            strokeWidth="2"
          />
          <path
            d="M-14 -5 L14 5 M-14 5 L14 -5"
            fill="none"
            stroke={BRASS}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="-14" cy="-5" r="3" fill={CREAM} />
          <circle cx="-14" cy="5" r="3" fill={CORAL} />
          <circle cx="14" cy="-5" r="3" fill={CORAL} />
          <circle cx="14" cy="5" r="3" fill={CREAM} />
        </g>
      );
    case 3: // Quadro 3: Transporte e captura — fluxo de pacotes sob lupa
      return (
        <g>
          <path
            d="M-23 4 H-14 L-9 -8 L-2 10 L5 -2 H22"
            fill="none"
            stroke={TEAL}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="4" cy="-4" r="11" fill="none" stroke={BRASS} strokeWidth="2.8" />
          <path d="M12 4 L21 13" stroke={CORAL} strokeWidth="3.8" strokeLinecap="round" />
        </g>
      );
    case 4: // Quadro 4: Serviços essenciais (DHCP, DNS, NAT, NTP) — relógio e árvore
      return (
        <g>
          <circle cx="-8" cy="-1" r="13" fill={TEAL_DARK} stroke={TEAL} strokeWidth="2.2" />
          <path
            d="M-8 -8 V-1 L-2 2"
            fill="none"
            stroke={BRASS}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M9 -12 V12 M9 -6 H20 M9 4 H20"
            fill="none"
            stroke={CREAM}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <circle cx="20" cy="-6" r="3.2" fill={BRASS} />
          <circle cx="20" cy="4" r="3.2" fill={CORAL} />
        </g>
      );
    case 5: // Quadro 5: IPv6 na prática — hexágono com compressão ::
      return (
        <g>
          <polygon
            points="0,-20 18,-10 18,10 0,20 -18,10 -18,-10"
            fill={TEAL_DARK}
            stroke={TEAL}
            strokeWidth="2.4"
          />
          <circle cx="-5" cy="-5" r="2.8" fill={BRASS} />
          <circle cx="-5" cy="5" r="2.8" fill={BRASS} />
          <circle cx="5" cy="-5" r="2.8" fill={CREAM} />
          <circle cx="5" cy="5" r="2.8" fill={CREAM} />
        </g>
      );
    case 6: // Quadro 6: Roteamento interno e HA — anel OSPF de 3 unidades
      return (
        <g>
          <path
            d="M0 -15 L18 11 L-18 11 Z"
            fill="none"
            stroke={TEAL}
            strokeWidth="2.6"
            strokeLinejoin="round"
          />
          <circle cx="0" cy="-15" r="6" fill={BRASS} />
          <circle cx="18" cy="11" r="6" fill={CORAL} />
          <circle cx="-18" cy="11" r="6" fill={TEAL} />
          <circle cx="0" cy="2" r="3.2" fill={CREAM} />
        </g>
      );
    case 7: // Quadro 7: BGP e borda da internet — globo de AS com 2 enlaces externos
      return (
        <g>
          <circle cx="0" cy="0" r="15" fill={TEAL_DARK} stroke={TEAL} strokeWidth="2.2" />
          <ellipse cx="0" cy="0" rx="7" ry="15" fill="none" stroke={CREAM} strokeWidth="1.6" />
          <path d="M-15 0 H15" stroke={CREAM} strokeWidth="1.6" />
          <path
            d="M-23 -12 L-11 -6 M23 12 L11 6"
            stroke={BRASS}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="-23" cy="-12" r="3.2" fill={CORAL} />
          <circle cx="23" cy="12" r="3.2" fill={BRASS} />
        </g>
      );
    case 8: // Quadro 8: Wi-Fi e engenharia de rádio — antena e arcos RF
      return (
        <g>
          <path d="M0 16 V-2" stroke={CREAM} strokeWidth="3" strokeLinecap="round" />
          <circle cx="0" cy="-4" r="4" fill={BRASS} />
          <path
            d="M-9 -9 A11 11 0 0 1 9 -9 M-16 -14 A20 20 0 0 1 16 -14"
            fill="none"
            stroke={TEAL}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <path d="M-7 16 H7" stroke={BRASS} strokeWidth="2.6" strokeLinecap="round" />
        </g>
      );
    case 9: // Quadro 9: Segurança, firewalls e VPN — escudo com fechadura de túnel
      return (
        <g>
          <path
            d="M0 -19 L17 -12 V2 C17 12 9 18 0 21 C-9 18 -17 12 -17 2 V-12 Z"
            fill={TEAL_DARK}
            stroke={BRASS}
            strokeWidth="2.4"
          />
          <circle cx="0" cy="-2" r="4.5" fill={CORAL} />
          <path d="M0 2 V9" stroke={CREAM} strokeWidth="3" strokeLinecap="round" />
        </g>
      );
    case 10: // Quadro 10: Data center spine-leaf — 2 spines e 3 leafs em malha
      return (
        <g>
          <path
            d="M-11 -12 L-18 11 M-11 -12 L0 11 M-11 -12 L18 11 M11 -12 L-18 11 M11 -12 L0 11 M11 -12 L18 11"
            stroke={TEAL}
            strokeWidth="1.8"
          />
          <rect x="-17" y="-17" width="12" height="8" rx="2" fill={BRASS} />
          <rect x="5" y="-17" width="12" height="8" rx="2" fill={BRASS} />
          <rect x="-23" y="8" width="10" height="8" rx="2" fill={CORAL} />
          <rect x="-5" y="8" width="10" height="8" rx="2" fill={CREAM} />
          <rect x="13" y="8" width="10" height="8" rx="2" fill={CORAL} />
        </g>
      );
    case 11: // Quadro 11: QoS, desempenho e telemetria — mostrador com filas priorizadas
      return (
        <g>
          <path
            d="M-19 2 A19 19 0 0 1 19 2"
            fill="none"
            stroke={TEAL}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path d="M0 2 L10 -11" stroke={CORAL} strokeWidth="2.8" strokeLinecap="round" />
          <circle cx="0" cy="2" r="3.4" fill={BRASS} />
          <rect x="-18" y="9" width="10" height="6" rx="1.5" fill={BRASS} />
          <rect x="-5" y="9" width="10" height="6" rx="1.5" fill={TEAL} />
          <rect x="8" y="9" width="10" height="6" rx="1.5" fill={CREAM} />
        </g>
      );
    case 12: // Quadro 12: Automação e rede como código — chaves { } e nó central
      return (
        <g>
          <path
            d="M-12 -16 C-18 -16 -18 -8 -18 -4 C-18 -1 -22 0 -22 0 C-22 0 -18 1 -18 4 C-18 8 -18 16 -12 16"
            fill="none"
            stroke={TEAL}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M12 -16 C18 -16 18 -8 18 -4 C18 -1 22 0 22 0 C22 0 18 1 18 4 C18 8 18 16 12 16"
            fill="none"
            stroke={TEAL}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="0" cy="0" r="8" fill={BRASS} />
          <circle cx="0" cy="0" r="3.2" fill={STEEL_DARK} />
        </g>
      );
    default: // Quadro 13: Operação em produção e carreira — chave de mudança e estrela
      return (
        <g>
          <circle cx="0" cy="0" r="17" fill={TEAL_DARK} stroke={BRASS} strokeWidth="2.4" />
          <polygon
            points="0,-12 3.6,-4 12,-3.5 5.6,2 7.5,10.5 0,6 -7.5,10.5 -5.6,2 -12,-3.5 -3.6,-4"
            fill={BRASS}
          />
          <circle cx="0" cy="0" r="3" fill={CREAM} />
        </g>
      );
  }
}

/** Módulo de estação da mesa de comutação em viewBox -60 -60 120 120. */
function Station({ index, state, here }: StationProps) {
  const done = state === "done";
  const doing = state === "doing";
  const todo = state === "todo";

  return (
    <g>
      {/* destaque de posição atual */}
      {here ? (
        <rect
          x="-49"
          y="-49"
          width="98"
          height="98"
          rx="17"
          fill="none"
          stroke={BRASS}
          strokeWidth="3.2"
          strokeDasharray="8 5"
        />
      ) : null}

      {/* corpo do módulo na chapa */}
      <rect
        x="-42"
        y="-42"
        width="84"
        height="84"
        rx="12"
        fill={done ? STEEL_LIT : todo ? STEEL_DARK : STEEL}
        stroke={done ? BRASS : doing ? TEAL : "#2a4f57"}
        strokeWidth={done ? 3.2 : doing ? 2.6 : 2}
      />

      {/* rebites nos 4 cantos */}
      {[
        [-34, -34],
        [34, -34],
        [-34, 34],
        [34, 34],
      ].map(([cx, cy]) => (
        <circle
          key={`${cx}-${cy}`}
          cx={cx}
          cy={cy}
          r="2.4"
          fill={done ? BRASS : doing ? BRASS_DARK : "#2d555e"}
        />
      ))}

      {/* lâmpada piloto superior (forma + cor distintas por estado) */}
      <g transform="translate(0 -32)">
        {doing ? (
          <circle
            className="rd-calling-ring"
            r="10.5"
            fill="none"
            stroke={BRASS}
            strokeWidth="2.4"
          />
        ) : null}
        {done ? <circle r="10" fill={TEAL} opacity="0.28" /> : null}
        <circle
          r="5.6"
          fill={done ? TEAL : doing ? BRASS : HOLE}
          stroke={done ? CREAM : doing ? BRASS : "#3a6168"}
          strokeWidth="1.6"
        />
        {!todo ? <circle cx="-1.6" cy="-1.6" r="1.6" fill="#ffffff" opacity="0.85" /> : null}
      </g>

      {/* tampa superior abaixada quando "Sem linha" (distinção estrutural clara) */}
      {todo ? (
        <path d="M-34 -20 H34 V-12 H-34 Z" fill="#0f282e" stroke="#2d555e" strokeWidth="1.4" />
      ) : null}

      {/* emblema central do Quadro (0..13) */}
      <g transform="translate(0 1)">
        {done ? (
          <Emblem index={index} />
        ) : (
          <g className="rd-engraved" {...(doing ? { "data-calling": "" } : {})}>
            <Emblem index={index} />
          </g>
        )}
      </g>

      {/* jaque inferior e pino telefônico (estado pela forma!) */}
      <g transform="translate(0 38)">
        <circle
          r="7.5"
          fill={HOLE}
          stroke={done ? BRASS : doing ? BRASS_DARK : "#2d555e"}
          strokeWidth="2.2"
        />
        <circle r="3.4" fill="#02080a" />
        {doing ? (
          /* pino meio encaixado, inclinado chegando no jaque */
          <g transform="translate(8 9) rotate(-32)">
            <rect x="-3" y="0" width="6" height="9" rx="1.8" fill={TEAL_DARK} />
            <path d="M-1.5 0 V-7.5 Q0 -9.5 1.5 -7.5 V0 Z" fill={BRASS} />
          </g>
        ) : null}
        {done ? (
          /* pino totalmente plugado com trecho de cordão trançado saindo */
          <g>
            <circle r="4.8" fill={TEAL_DARK} stroke={BRASS} strokeWidth="1.8" />
            <path d="M0 5 V14" stroke={CORAL} strokeWidth="3.6" strokeLinecap="round" />
            <path d="M0 5 V14" stroke={CREAM} strokeWidth="1.2" strokeDasharray="2 3" />
          </g>
        ) : null}
      </g>
    </g>
  );
}

const ROW = { largo: 244, coluna: 138, compacto: 96 } as const;
const SIZE = { largo: 128, coluna: 84, compacto: 60 } as const;

/** Cordões trançados em curvas catenárias suaves entre os módulos da mesa. */
function link(a: Pt, b: Pt, ctx: LinkContext): Path {
  const { size, mode } = ctx.geometry;
  const foot = size * 0.34;
  const from = { x: a.x, y: a.y + foot };
  const to = { x: b.x, y: b.y + foot };

  if (mode === "coluna") {
    const sag = Math.min(48, Math.abs(b.y - a.y) * 0.36);
    const out = Math.max(a.x, b.x) + size * 0.62;
    return {
      from,
      steps: [
        {
          c1: { x: out, y: from.y + sag * 0.45 },
          c2: { x: out, y: to.y - sag * 0.45 },
          to,
        },
      ],
    };
  }

  if (ctx.turn !== 0) {
    const margin = mode === "largo" ? 26 : 14;
    const x = turnX(ctx, margin);
    return {
      from,
      steps: [
        {
          c1: { x, y: from.y + size * 0.28 },
          c2: { x, y: to.y - size * 0.24 },
          to,
        },
      ],
    };
  }

  const dx = b.x - a.x;
  const sag = Math.min(size * 0.46, Math.abs(dx) * 0.22) + (ctx.index % 2 ? 10 : 0);
  return {
    from,
    steps: [
      {
        c1: { x: from.x + dx * 0.28, y: Math.max(from.y, to.y) + sag },
        c2: { x: from.x + dx * 0.72, y: Math.max(from.y, to.y) + sag },
        to,
      },
    ],
  };
}

function Backdrop(p: SceneProps) {
  const { geo } = p;
  const { width: w, height: h, size, mode, links, rows } = geo;
  const k = size / 128;
  const railW = mode === "largo" ? 16 : mode === "coluna" ? 10 : 8;

  // Divisórias de bancada entre cada camada (grupo)
  const dividers = rows.filter((r, i) => i > 0 && rows[i - 1]?.group !== r.group);

  return (
    <>
      <defs>
        <linearGradient id="rd-sc-panel" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#0d252b" />
          <stop offset="0.5" stopColor="#091b20" />
          <stop offset="1" stopColor="#061316" />
        </linearGradient>
        <linearGradient id="rd-sc-brass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#b98020" />
          <stop offset="0.5" stopColor="#f2b84b" />
          <stop offset="1" stopColor="#b98020" />
        </linearGradient>
        <pattern id="rd-sc-jacks" width="56" height="56" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="2.2" fill="#040d10" stroke="#1b3e46" strokeWidth="0.9" />
          <circle cx="42" cy="42" r="2.2" fill="#040d10" stroke="#1b3e46" strokeWidth="0.9" />
          <path d="M0 28 H56" stroke="#133138" strokeWidth="0.6" opacity="0.45" />
        </pattern>
      </defs>

      {/* chapa aço-petróleo da mesa */}
      <rect width={w} height={h} fill="url(#rd-sc-panel)" />
      <rect width={w} height={h} fill="url(#rd-sc-jacks)" opacity="0.65" />

      {/* molduras laterais de madeira escura com filete de latão */}
      <rect x="0" y="0" width={railW} height={h} fill={WOOD} />
      <rect x={w - railW} y="0" width={railW} height={h} fill={WOOD} />
      <path
        d={`M${railW} 0 V${h} M${w - railW} 0 V${h}`}
        stroke={BRASS_DARK}
        strokeWidth="1.6"
        opacity="0.7"
      />

      {/* divisórias metálicas entre as seções da central */}
      {dividers.map((r) => {
        const y = round1(r.top - (mode === "largo" ? 28 : mode === "coluna" ? 22 : 14));
        return (
          <g key={r.group}>
            <line
              x1={railW + 8}
              y1={y}
              x2={w - railW - 8}
              y2={y}
              stroke="url(#rd-sc-brass)"
              strokeWidth="1.6"
              opacity="0.42"
            />
            <circle cx={railW + 14} cy={y} r="3" fill={BRASS_DARK} opacity="0.75" />
            <circle cx={w - railW - 14} cy={y} r="3" fill={BRASS_DARK} opacity="0.75" />
          </g>
        );
      })}

      {/* canais apagados (ainda não percorridos) */}
      <g fill="none" strokeLinecap="round">
        {links.map((l, i) => {
          if (walked(i, p)) return null;
          const d = toD(l);
          return (
            <path
              key={d}
              d={d}
              stroke="#1f444c"
              strokeWidth={round1(4.2 * k)}
              strokeDasharray={`${round1(7 * k)} ${round1(7 * k)}`}
              opacity={i === p.current ? 0.85 : 0.5}
            />
          );
        })}
      </g>

      {/* cordões trançados já ligados */}
      <g fill="none" strokeLinecap="round">
        {links.map((l, i) => {
          if (!walked(i, p)) return null;
          const d = toD(l);
          const color = i % 2 === 0 ? CORAL : TEAL;
          return (
            <g key={d}>
              <path
                d={d}
                stroke="#030a0c"
                strokeWidth={round1(8.5 * k)}
                opacity="0.48"
                transform={`translate(0 ${round1(3 * k)})`}
              />
              <path d={d} stroke={color} strokeWidth={round1(5.4 * k)} />
              <path
                d={d}
                stroke={CREAM}
                strokeWidth={round1(1.8 * k)}
                strokeDasharray={`${round1(5 * k)} ${round1(6 * k)}`}
                opacity="0.65"
              />
            </g>
          );
        })}
      </g>
    </>
  );
}

const sway = (i: number, seed: number) => (noise(i * 4.7 + seed) - 0.5) * 2;

export const scene: Scene = {
  layout: {
    row: ROW,
    size: SIZE,
    top: { largo: 64, coluna: 48, compacto: 36 },
    bottom: { largo: 68, coluna: 52, compacto: 22 },
    groupGap: { largo: 54, coluna: 44, compacto: 28 },
    shift: ({ index, mode }) =>
      mode === "coluna"
        ? { x: index % 2 ? 36 : 4, y: sway(index, 3) * 4 }
        : mode === "largo"
          ? { x: sway(index, 2) * 24, y: 18 + sway(index, 5) * 20 }
          : { x: sway(index, 2) * 4, y: 8 + sway(index, 5) * 4 },
    link,
  },
  Backdrop,
  Station,
  companion: ({ geo, current, finished }) => {
    const i = finished ? geo.points.length - 1 : current;
    const p = geo.points[i] ?? { x: 0, y: 0 };
    const row = geo.rows[geo.rowOf[i] ?? 0];
    const dir = row?.dir ?? 1;
    if (geo.mode === "coluna") {
      const x = Math.min(geo.width - 34, Math.max(p.x + 92, 184));
      return { x, y: p.y + 42, size: 48 };
    }
    const small = geo.mode === "compacto";
    const [far, room] = small ? [44, 18] : [116, 46];
    const back = p.x - dir * far;
    const x = back < room || back > geo.width - room ? p.x + dir * far : back;
    return small ? { x, y: p.y + 38, size: 32 } : { x, y: p.y - 12, size: 76 };
  },
  Runner: () => <div className="rd-pulse" />,
  speed: 62,
};
