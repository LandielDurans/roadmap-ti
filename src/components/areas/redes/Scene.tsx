// Central de Comutação física para as 14 fases de Engenharia de redes.
// Chassi de madeira/baquelite com prateleiras de aço escovado, trilhos de cobre, frestas de
// ventilação, feixes de cabos com braçadeiras e 14 equipamentos ilustrados com silhueta própria.
import type { ReactNode } from "react";
import { range, round1 } from "@/components/lesson/draw";
import { along, type LinkContext, noise, type Path, type Pt, toD } from "@/components/map/geometry";
import { turnX } from "@/components/map/routes";
import { type Scene, type SceneProps, type StationProps, walked } from "@/components/map/scene";

const WOOD = "#4c2f20";
const WOOD_DARK = "#2d1a11";
const COPPER = "#c4714a";
const COPPER_DARK = "#7d452a";
const STEEL = "#183941";
const STEEL_LIT = "#234f5a";
const STEEL_OFF = "#233439";
const STEEL_OFF2 = "#152328";
const SILVER = "#88a4aa";
const SILVER_DIM = "#4a656c";
const BRASS = "#f2b84b";
const BRASS_DARK = "#a87421";
const TEAL = "#74ccd2";
const TEAL_DARK = "#2b676c";
const CORAL = "#e8846b";
const CREAM = "#e9f4f5";
const HOLE = "#071215";

interface Pal {
  body: string;
  body2: string;
  edge: string;
  hi: string;
  accent: string;
  led: string;
  ledGlow: boolean;
  metal: string;
  screen: string;
}

function palette(state: StationProps["state"]): Pal {
  if (state === "done") {
    return {
      body: STEEL_LIT,
      body2: STEEL,
      edge: BRASS,
      hi: TEAL,
      accent: CORAL,
      led: TEAL,
      ledGlow: true,
      metal: BRASS,
      screen: "#0d2e35",
    };
  }
  if (state === "doing") {
    return {
      body: STEEL,
      body2: "#10272d",
      edge: TEAL,
      hi: BRASS,
      accent: COPPER,
      led: BRASS,
      ledGlow: true,
      metal: BRASS_DARK,
      screen: "#0b2228",
    };
  }
  return {
    body: STEEL_OFF,
    body2: STEEL_OFF2,
    edge: SILVER_DIM,
    hi: SILVER_DIM,
    accent: "#3d555b",
    led: HOLE,
    ledGlow: false,
    metal: "#567077",
    screen: "#0d181c",
  };
}

/** LED piloto reutilizável com halo quando ligado. */
const Led = ({
  x,
  y,
  c,
  glow,
  r = 3.2,
}: {
  x: number | string;
  y: number | string;
  c: string;
  glow: boolean;
  r?: number;
}) => (
  <g transform={`translate(${x} ${y})`}>
    {glow ? <circle r={r * 2.2} fill={c} opacity="0.28" /> : null}
    <circle r={r} fill={c} stroke={glow ? CREAM : SILVER_DIM} strokeWidth="0.9" />
  </g>
);

/** 14 peças físicas ilustradas com silhuetas próprias em viewBox -60 -60 120 120. */
function Piece({
  index,
  p,
  state,
}: {
  index: number;
  p: Pal;
  state: StationProps["state"];
}): ReactNode {
  const on = state === "done";
  const mid = state === "doing";
  switch (index % 14) {
    case 0: // Bobina de cabo com pino de latão
      return (
        <g>
          <rect
            x="-34"
            y="22"
            width="68"
            height="10"
            rx="3"
            fill={on ? WOOD : p.body2}
            stroke={p.edge}
            strokeWidth="1.8"
          />
          <ellipse
            cx="0"
            cy="-2"
            rx="30"
            ry="26"
            fill={on ? COPPER_DARK : p.body2}
            stroke={p.metal}
            strokeWidth="2.4"
          />
          <ellipse
            cx="0"
            cy="-2"
            rx="22"
            ry="19"
            fill={on ? COPPER : p.body}
            stroke={p.accent}
            strokeWidth="2.2"
          />
          <ellipse
            cx="0"
            cy="-2"
            rx="13"
            ry="11"
            fill={p.body2}
            stroke={p.metal}
            strokeWidth="1.8"
          />
          <circle cx="0" cy="-2" r="4.5" fill={HOLE} stroke={p.metal} strokeWidth="1.4" />
          <path
            d="M18 14 C34 18 38 -8 30 -24"
            fill="none"
            stroke={on ? TEAL : p.accent}
            strokeWidth="4.2"
            strokeLinecap="round"
          />
          <rect x="26" y="-33" width="8" height="10" rx="2" fill={p.metal} />
          <path d="M29 -33 V-41 Q30 -44 31 -41 V-33 Z" fill={on ? BRASS : SILVER} />
          <Led x="-24" y="27" c={p.led} glow={p.ledGlow} r={2.6} />
        </g>
      );
    case 1: // Patch panel graduado de 32 bits (IPv4 e sub-redes)
      return (
        <g>
          <rect
            x="-46"
            y="-22"
            width="92"
            height="44"
            rx="5"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.2"
          />
          <rect x="-40" y="-15" width="80" height="9" rx="2" fill={on ? BRASS_DARK : p.body2} />
          {[-34, -14, 6, 26].map((x, k) => (
            <g key={x}>
              <rect
                x={x}
                y="-13"
                width="14"
                height="5"
                rx="1"
                fill={on ? (k < 3 ? TEAL : CORAL) : SILVER_DIM}
              />
              <rect
                x={x}
                y="1"
                width="14"
                height="13"
                rx="2"
                fill={HOLE}
                stroke={p.metal}
                strokeWidth="1.4"
              />
              <circle cx={x + 7} cy="7.5" r="2.6" fill={on && k < 2 ? BRASS : "#03090b"} />
            </g>
          ))}
          <path
            d="M16 -24 V24"
            stroke={on ? CORAL : p.hi}
            strokeWidth="2.4"
            strokeDasharray="3 3"
          />
          <Led x="-41" y="-18" c={p.led} glow={p.ledGlow} r={2.6} />
        </g>
      );
    case 2: // Switch de rack 1U com portas RJ-45, SFPs e cabos coloridos
      return (
        <g>
          <rect
            x="-48"
            y="-17"
            width="96"
            height="34"
            rx="4"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.2"
          />
          <rect x="-52" y="-13" width="5" height="26" rx="1.5" fill={p.metal} />
          <rect x="47" y="-13" width="5" height="26" rx="1.5" fill={p.metal} />
          {range(6).map((i) => {
            const x = -36 + i * 10;
            return (
              <g key={i}>
                <rect
                  x={x}
                  y="-4"
                  width="7.5"
                  height="11"
                  rx="1.2"
                  fill={HOLE}
                  stroke={p.metal}
                  strokeWidth="1.1"
                />
                <circle
                  cx={x + 3.7}
                  cy="-9"
                  r="1.8"
                  fill={on && i % 2 === 0 ? TEAL : mid && i === 0 ? BRASS : SILVER_DIM}
                />
              </g>
            );
          })}
          <rect
            x="27"
            y="-6"
            width="14"
            height="13"
            rx="2"
            fill={p.body2}
            stroke={p.hi}
            strokeWidth="1.4"
          />
          {on ? (
            <path
              d="M-32 7 C-32 28 -10 28 -12 7 M-2 7 C-2 30 22 28 34 7"
              fill="none"
              stroke={CORAL}
              strokeWidth="3.2"
              strokeLinecap="round"
            />
          ) : null}
          <Led x="-42" y="10" c={p.led} glow={p.ledGlow} r={2.6} />
        </g>
      );
    case 3: // Osciloscópio / analisador de pacotes
      return (
        <g>
          <rect
            x="-42"
            y="-28"
            width="84"
            height="56"
            rx="7"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.2"
          />
          <rect
            x="-35"
            y="-20"
            width="48"
            height="36"
            rx="4"
            fill={p.screen}
            stroke={p.metal}
            strokeWidth="1.8"
          />
          <path
            d="M-32 2 H-22 L-16 -10 L-8 10 L-1 -4 H10"
            fill="none"
            stroke={on ? TEAL : mid ? BRASS : SILVER_DIM}
            strokeWidth="2.6"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <circle cx="26" cy="-10" r="6.5" fill={p.body2} stroke={p.metal} strokeWidth="1.8" />
          <path d="M26 -10 L30 -14" stroke={p.hi} strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="26" cy="8" r="6.5" fill={p.body2} stroke={p.metal} strokeWidth="1.8" />
          <path d="M26 8 L22 4" stroke={p.hi} strokeWidth="1.8" strokeLinecap="round" />
          <Led x="-30" y="22" c={p.led} glow={p.ledGlow} r={2.8} />
        </g>
      );
    case 4: // Módulo de serviços (DNS/DHCP/NTP — relógio + fichário)
      return (
        <g>
          <rect
            x="-42"
            y="-24"
            width="84"
            height="48"
            rx="6"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.2"
          />
          <circle cx="-15" cy="0" r="17" fill={p.screen} stroke={p.metal} strokeWidth="2.2" />
          <path
            d="M-15 -10 V0 L-7 4"
            fill="none"
            stroke={on ? BRASS : p.hi}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <rect
            x="8"
            y="-14"
            width="27"
            height="28"
            rx="3"
            fill={p.body2}
            stroke={p.metal}
            strokeWidth="1.6"
          />
          <path
            d="M13 -7 H30 M13 0 H26 M13 7 H30"
            stroke={on ? TEAL : SILVER_DIM}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <Led x="31" y="-18" c={p.led} glow={p.ledGlow} r={2.6} />
        </g>
      );
    case 5: // Painel hexadecimal IPv6 de 8 segmentos
      return (
        <g>
          <polygon
            points="-24,-32 24,-32 42,0 24,32 -24,32 -42,0"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.4"
          />
          <polygon
            points="-18,-24 18,-24 32,0 18,24 -18,24 -32,0"
            fill={p.screen}
            stroke={p.metal}
            strokeWidth="1.4"
          />
          {[-14, -5, 4, 13].map((x) => (
            <g key={x}>
              <rect x={x - 3} y="-12" width="6" height="9" rx="1.2" fill={on ? TEAL : p.accent} />
              <rect x={x - 3} y="3" width="6" height="9" rx="1.2" fill={on ? BRASS : p.accent} />
            </g>
          ))}
          <Led x="0" y="-26" c={p.led} glow={p.ledGlow} r={2.6} />
        </g>
      );
    case 6: // Roteador modular de núcleo em anel (OSPF + BFD)
      return (
        <g>
          <ellipse
            cx="0"
            cy="14"
            rx="38"
            ry="15"
            fill={p.body2}
            stroke={p.edge}
            strokeWidth="2.2"
          />
          <rect x="-38" y="-12" width="76" height="26" fill={p.body} />
          <line x1="-38" y1="-12" x2="-38" y2="14" stroke={p.edge} strokeWidth="2.2" />
          <line x1="38" y1="-12" x2="38" y2="14" stroke={p.edge} strokeWidth="2.2" />
          <ellipse
            cx="0"
            cy="-12"
            rx="38"
            ry="15"
            fill={on ? STEEL_LIT : p.body}
            stroke={p.edge}
            strokeWidth="2.2"
          />
          <path
            d="M-16 -12 H16 M0 -20 V-4"
            stroke={on ? BRASS : p.hi}
            strokeWidth="2.8"
            strokeLinecap="round"
          />
          <circle cx="-18" cy="4" r="3" fill={on ? CORAL : SILVER_DIM} />
          <circle cx="0" cy="7" r="3" fill={on ? TEAL : SILVER_DIM} />
          <circle cx="18" cy="4" r="3" fill={on ? BRASS : SILVER_DIM} />
          <Led x="26" y="-12" c={p.led} glow={p.ledGlow} r={2.8} />
        </g>
      );
    case 7: // Chassi de borda BGP com dois enlaces de operadora e chave seletora
      return (
        <g>
          <rect
            x="-36"
            y="-28"
            width="72"
            height="54"
            rx="5"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.4"
          />
          <rect
            x="-28"
            y="-20"
            width="56"
            height="16"
            rx="2"
            fill={p.screen}
            stroke={p.metal}
            strokeWidth="1.4"
          />
          <path
            d="M-20 -12 L0 -12 L14 -16 M0 -12 L14 -8"
            fill="none"
            stroke={on ? BRASS : p.hi}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle
            cx="-18"
            cy="12"
            r="7"
            fill={HOLE}
            stroke={on ? CORAL : p.metal}
            strokeWidth="2.4"
          />
          <circle
            cx="18"
            cy="12"
            r="7"
            fill={HOLE}
            stroke={on ? TEAL : p.metal}
            strokeWidth="2.4"
          />
          <path
            d="M-46 12 H-25 M25 12 H46"
            stroke={on ? COPPER : SILVER_DIM}
            strokeWidth="4"
            strokeLinecap="round"
          />
          <Led x="0" y="12" c={p.led} glow={p.ledGlow} r={3.2} />
        </g>
      );
    case 8: // Torre de rádio / Wi-Fi com arcos de sinal
      return (
        <g>
          <path
            d="M-24 32 L0 -20 L24 32 Z"
            fill={p.body2}
            stroke={p.edge}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M-15 14 H15 M-8 -2 H8 M-14 14 L8 -2 M14 14 L-8 -2"
            stroke={p.metal}
            strokeWidth="1.8"
          />
          <line
            x1="0"
            y1="-20"
            x2="0"
            y2="-34"
            stroke={p.metal}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="0" cy="-35" r="4.5" fill={on ? BRASS : mid ? BRASS : SILVER_DIM} />
          <path
            d="M-14 -39 A18 18 0 0 1 14 -39 M-24 -44 A30 30 0 0 1 24 -44"
            fill="none"
            stroke={on ? TEAL : mid ? BRASS : SILVER_DIM}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <Led x="0" y="24" c={p.led} glow={p.ledGlow} r={2.8} />
        </g>
      );
    case 9: // Porta/cofre blindado de firewall e túnel VPN
      return (
        <g>
          <path
            d="M-34 30 V-8 A34 34 0 0 1 34 -8 V30 Z"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.6"
          />
          <path
            d="M-24 26 V-6 A24 24 0 0 1 24 -6 V26 Z"
            fill={p.body2}
            stroke={p.metal}
            strokeWidth="1.8"
          />
          <circle
            cx="0"
            cy="4"
            r="11"
            fill={p.screen}
            stroke={on ? BRASS : p.metal}
            strokeWidth="2.4"
          />
          <path
            d="M0 -5 V13 M-9 4 H9"
            stroke={on ? CORAL : SILVER_DIM}
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <rect x="-39" y="-4" width="6" height="12" rx="1.5" fill={p.metal} />
          <rect x="-39" y="14" width="6" height="12" rx="1.5" fill={p.metal} />
          <Led x="0" y="-24" c={p.led} glow={p.ledGlow} r={2.8} />
        </g>
      );
    case 10: // Corredor de servidores spine-leaf em rack duplo
      return (
        <g>
          <rect
            x="-42"
            y="-32"
            width="32"
            height="62"
            rx="4"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.2"
          />
          <rect
            x="10"
            y="-32"
            width="32"
            height="62"
            rx="4"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.2"
          />
          {[-20, -6, 8, 20].map((y) => (
            <g key={y}>
              <rect
                x="-36"
                y={y}
                width="20"
                height="6"
                rx="1.5"
                fill={p.screen}
                stroke={p.metal}
                strokeWidth="1"
              />
              <rect
                x="16"
                y={y}
                width="20"
                height="6"
                rx="1.5"
                fill={p.screen}
                stroke={p.metal}
                strokeWidth="1"
              />
            </g>
          ))}
          <path
            d="M-10 -18 L10 -4 M-10 -4 L10 -18 M-10 10 L10 22 M-10 22 L10 10"
            stroke={on ? TEAL : p.hi}
            strokeWidth="2.2"
          />
          <Led x="-32" y="-26" c={p.led} glow={p.ledGlow} r={2.4} />
          <Led x="32" y="-26" c={on ? CORAL : p.led} glow={p.ledGlow} r={2.4} />
        </g>
      );
    case 11: // Galvanômetro duplo / medidor QoS de bancada
      return (
        <g>
          <path
            d="M-40 28 L-34 -26 H34 L40 28 Z"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path d="M-28 4 A28 28 0 0 1 28 4 Z" fill={p.screen} stroke={p.metal} strokeWidth="1.8" />
          <path
            d="M-22 2 A22 22 0 0 1 22 2"
            fill="none"
            stroke={on ? TEAL : SILVER_DIM}
            strokeWidth="3"
          />
          <path
            d="M8 -16 A22 22 0 0 1 22 2"
            fill="none"
            stroke={on ? BRASS : SILVER_DIM}
            strokeWidth="3.4"
          />
          <path
            d="M0 4 L12 -14"
            stroke={on ? CORAL : p.hi}
            strokeWidth="2.6"
            strokeLinecap="round"
          />
          <circle cx="0" cy="4" r="3.6" fill={p.metal} />
          <rect x="-24" y="13" width="13" height="7" rx="1.5" fill={on ? BRASS : p.accent} />
          <rect x="-6" y="13" width="13" height="7" rx="1.5" fill={on ? TEAL : p.accent} />
          <rect x="12" y="13" width="13" height="7" rx="1.5" fill={on ? CORAL : p.accent} />
        </g>
      );
    case 12: // Terminal de código e automação de rede
      return (
        <g>
          <rect
            x="-40"
            y="-32"
            width="80"
            height="46"
            rx="6"
            fill={p.body}
            stroke={p.edge}
            strokeWidth="2.2"
          />
          <rect
            x="-32"
            y="-24"
            width="64"
            height="30"
            rx="3"
            fill={p.screen}
            stroke={p.metal}
            strokeWidth="1.5"
          />
          <path
            d="M-22 -14 L-14 -9 L-22 -4"
            fill="none"
            stroke={on ? BRASS : p.hi}
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M-8 -9 H16 M-22 0 H8"
            stroke={on ? TEAL : SILVER_DIM}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M-44 20 L-36 14 H36 L44 20 V28 H-44 Z"
            fill={p.body2}
            stroke={p.metal}
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
          <Led x="30" y="23" c={p.led} glow={p.ledGlow} r={2.4} />
        </g>
      );
    default: // Mesa de plantão com livro de registro aberto e luminária
      return (
        <g>
          <path
            d="M-44 26 L-36 -6 H36 L44 26 Z"
            fill={on ? WOOD : p.body2}
            stroke={p.edge}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <path
            d="M-28 18 L-24 -2 Q-12 -6 0 0 Q12 -6 24 -2 L28 18 Q12 14 0 18 Q-12 14 -28 18 Z"
            fill={on ? CREAM : p.body}
            stroke={p.metal}
            strokeWidth="1.6"
          />
          <path
            d="M0 0 V18 M-18 4 H-5 M-18 10 H-5 M5 4 H18 M5 10 H18"
            stroke={on ? WOOD_DARK : SILVER_DIM}
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M24 -6 V-24 Q24 -32 10 -32"
            fill="none"
            stroke={p.metal}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <path
            d="M0 -32 H20 L16 -22 H4 Z"
            fill={on ? BRASS : p.body}
            stroke={p.edge}
            strokeWidth="1.6"
          />
          {on ? <polygon points="4,-22 16,-22 24,-2 -4,-2" fill={BRASS} opacity="0.2" /> : null}
          <Led x="-32" y="18" c={p.led} glow={p.ledGlow} r={2.6} />
        </g>
      );
  }
}

/** Estação no mapa em viewBox -60 -60 120 120: equipamento físico apoiado na prateleira. */
function Station({ index, state, here }: StationProps) {
  const p = palette(state);
  const doing = state === "doing";
  return (
    <g>
      {/* sombra suave sobre a bandeja do rack */}
      <ellipse cx="0" cy="36" rx="42" ry="8" fill="#040b0d" opacity="0.52" />
      {/* aro de destaque quando a pessoa está nesta estação */}
      {here ? (
        <ellipse
          className="rd-calling-ring"
          cx="0"
          cy="2"
          rx="51"
          ry="45"
          fill="none"
          stroke={BRASS}
          strokeWidth="2.8"
          strokeDasharray="9 5"
        />
      ) : null}
      <Piece index={index} p={p} state={state} />
      {doing ? (
        <circle
          className="rd-calling-ring"
          cx="0"
          cy="-44"
          r="6"
          fill={BRASS}
          stroke={CREAM}
          strokeWidth="1.4"
        />
      ) : null}
    </g>
  );
}

/** Objetos passivos de oficina para preencher os vãos largos das prateleiras de 2 nós. */
function ShelfProp({ kind, x, y, k }: { kind: number; x: number; y: number; k: number }) {
  const t = `translate(${round1(x)} ${round1(y)}) scale(${round1(k)})`;
  switch (kind % 4) {
    case 0: // Rolo de fibra óptica + etiqueta pendurada
      return (
        <g transform={t} opacity="0.82">
          <circle r="24" fill={WOOD_DARK} stroke={COPPER} strokeWidth="2.4" />
          <circle r="17" fill="none" stroke={BRASS} strokeWidth="3.5" opacity="0.72" />
          <circle r="11" fill="none" stroke={TEAL} strokeWidth="2.4" opacity="0.65" />
          <circle r="5" fill={HOLE} stroke={BRASS_DARK} strokeWidth="1.4" />
          <path d="M16 14 L24 30" stroke={BRASS_DARK} strokeWidth="1.4" />
          <rect x="19" y="28" width="16" height="10" rx="2" fill={BRASS} opacity="0.82" />
        </g>
      );
    case 1: // Régua de tomadas (PDU) com disjuntor âmbar
      return (
        <g transform={t} opacity="0.84">
          <rect
            x="-42"
            y="-12"
            width="84"
            height="24"
            rx="4"
            fill="#182b30"
            stroke={COPPER_DARK}
            strokeWidth="2"
          />
          {[-26, -10, 6, 22].map((ox) => (
            <g key={ox} transform={`translate(${ox} 0)`}>
              <rect
                x="-5"
                y="-6"
                width="10"
                height="12"
                rx="2"
                fill={HOLE}
                stroke={SILVER_DIM}
                strokeWidth="1.1"
              />
              <circle cx="-1.8" cy="-1.5" r="1.1" fill={SILVER} />
              <circle cx="1.8" cy="-1.5" r="1.1" fill={SILVER} />
            </g>
          ))}
          <circle cx="35" cy="0" r="3" fill={CORAL} />
        </g>
      );
    case 2: // Medidor RTT analógico de painel
      return (
        <g transform={t} opacity="0.84">
          <rect
            x="-30"
            y="-22"
            width="60"
            height="44"
            rx="5"
            fill="#1a3137"
            stroke={BRASS_DARK}
            strokeWidth="2"
          />
          <path
            d="M-22 6 A22 22 0 0 1 22 6 Z"
            fill="#09181c"
            stroke={SILVER_DIM}
            strokeWidth="1.4"
          />
          <path
            d="M-16 4 A16 16 0 0 1 16 4"
            fill="none"
            stroke={TEAL}
            strokeWidth="2.2"
            opacity="0.8"
          />
          <path d="M0 6 L9 -9" stroke={BRASS} strokeWidth="2.2" strokeLinecap="round" />
          <circle cx="0" cy="6" r="2.6" fill={BRASS} />
          <rect x="-14" y="12" width="28" height="5" rx="1.5" fill={WOOD} />
        </g>
      );
    default: // Antena auxiliar + bloco de patch com etiqueta
      return (
        <g transform={t} opacity="0.82">
          <rect
            x="-26"
            y="4"
            width="52"
            height="18"
            rx="3"
            fill="#182e34"
            stroke={COPPER_DARK}
            strokeWidth="1.8"
          />
          <line
            x1="-12"
            y1="4"
            x2="-12"
            y2="-22"
            stroke={SILVER}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <line
            x1="12"
            y1="4"
            x2="12"
            y2="-16"
            stroke={SILVER}
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <circle cx="-12" cy="-23" r="3" fill={BRASS} />
          <circle cx="12" cy="-17" r="2.6" fill={TEAL} />
          <circle cx="-16" cy="13" r="2.2" fill={TEAL} />
          <circle cx="-6" cy="13" r="2.2" fill={BRASS} />
          <rect x="4" y="9" width="16" height="8" rx="1.5" fill={BRASS_DARK} />
        </g>
      );
  }
}

const ROW = { largo: 256, coluna: 142, compacto: 96 } as const;
const SIZE = { largo: 132, coluna: 86, compacto: 60 } as const;

/** Feixe de cabos de patch em curvas suaves entre os módulos do rack. */
function link(a: Pt, b: Pt, ctx: LinkContext): Path {
  const { size, mode } = ctx.geometry;
  const foot = size * 0.28;
  const from = { x: a.x, y: a.y + foot };
  const to = { x: b.x, y: b.y + foot };

  if (mode === "coluna") {
    const sag = Math.min(48, Math.abs(b.y - a.y) * 0.36);
    const out = Math.max(a.x, b.x) + size * 0.62;
    return {
      from,
      steps: [{ c1: { x: out, y: from.y + sag * 0.45 }, c2: { x: out, y: to.y - sag * 0.45 }, to }],
    };
  }

  if (ctx.turn !== 0) {
    const margin = mode === "largo" ? 30 : 14;
    const x = turnX(ctx, margin);
    return {
      from,
      steps: [{ c1: { x, y: from.y + size * 0.3 }, c2: { x, y: to.y - size * 0.24 }, to }],
    };
  }

  const dx = b.x - a.x;
  const sag = Math.min(size * 0.42, Math.abs(dx) * 0.2) + (ctx.index % 2 ? 8 : 0);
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
  const { width: w, height: h, size, mode, links, rows, points } = geo;
  const k = size / 132;
  const woodW = mode === "largo" ? 22 : mode === "coluna" ? 12 : 8;
  const railW = mode === "largo" ? 12 : 6;
  const innerX = woodW + railW + 8;
  const innerW = Math.max(40, w - innerX * 2);

  // Agrupa as linhas por camada (prateleira/bandeja física do rack)
  const shelves: { group: number; top: number; bottom: number; items: number[] }[] = [];
  for (const r of rows) {
    const prev = shelves.at(-1);
    if (prev && prev.group === r.group) {
      prev.bottom = r.bottom;
      prev.items.push(...r.items);
    } else {
      shelves.push({ group: r.group, top: r.top, bottom: r.bottom, items: [...r.items] });
    }
  }

  return (
    <>
      <defs>
        <linearGradient id="rd-sc-wood" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3b2317" />
          <stop offset="0.5" stopColor="#5c3926" />
          <stop offset="1" stopColor="#2e1b11" />
        </linearGradient>
        <linearGradient id="rd-sc-chassis" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#241711" />
          <stop offset="0.5" stopColor="#1b120e" />
          <stop offset="1" stopColor="#130d0a" />
        </linearGradient>
        <linearGradient id="rd-sc-bay" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#17343b" />
          <stop offset="0.55" stopColor="#11282e" />
          <stop offset="1" stopColor="#0d1f24" />
        </linearGradient>
        <linearGradient id="rd-sc-copper" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7d452a" />
          <stop offset="0.5" stopColor="#d48358" />
          <stop offset="1" stopColor="#7d452a" />
        </linearGradient>
        <pattern id="rd-sc-brushed" width="64" height="16" patternUnits="userSpaceOnUse">
          <path d="M0 4 H64 M0 12 H64" stroke="#ffffff" strokeWidth="0.6" opacity="0.035" />
        </pattern>
        <pattern id="rd-sc-rackholes" width="12" height="22" patternUnits="userSpaceOnUse">
          <rect
            x="4"
            y="6"
            width="4"
            height="8"
            rx="1"
            fill="#1b100b"
            stroke="#f2b84b"
            strokeWidth="0.5"
            opacity="0.6"
          />
        </pattern>
      </defs>

      {/* fundo de baquelite/madeira escura do chassi */}
      <rect width={w} height={h} fill="url(#rd-sc-chassis)" />

      {/* molduras laterais grossas de madeira + trilhos verticais de cobre com furos de rack */}
      <rect x="0" y="0" width={woodW} height={h} fill="url(#rd-sc-wood)" />
      <rect x={w - woodW} y="0" width={woodW} height={h} fill="url(#rd-sc-wood)" />
      <rect x={woodW} y="0" width={railW} height={h} fill="url(#rd-sc-copper)" />
      <rect x={w - woodW - railW} y="0" width={railW} height={h} fill="url(#rd-sc-copper)" />
      {mode !== "compacto" ? (
        <>
          <rect x={woodW} y="0" width={railW} height={h} fill="url(#rd-sc-rackholes)" />
          <rect x={w - woodW - railW} y="0" width={railW} height={h} fill="url(#rd-sc-rackholes)" />
        </>
      ) : null}

      {/* cabos verticais de fundo descendo pelas laterais ligando as prateleiras */}
      {mode === "largo" ? (
        <g fill="none" opacity="0.45">
          <path d={`M${innerX + 14} 16 V${h - 16}`} stroke={COPPER_DARK} strokeWidth="6" />
          <path d={`M${innerX + 22} 16 V${h - 16}`} stroke={TEAL_DARK} strokeWidth="4" />
          <path d={`M${w - innerX - 14} 16 V${h - 16}`} stroke={COPPER_DARK} strokeWidth="6" />
          <path d={`M${w - innerX - 22} 16 V${h - 16}`} stroke={BRASS_DARK} strokeWidth="4" />
        </g>
      ) : null}

      {/* bandejas / prateleiras físicas de rack para cada camada */}
      {shelves.map((s) => {
        const padTop = mode === "largo" ? 42 : mode === "coluna" ? 30 : 18;
        const padBot = mode === "largo" ? 16 : 10;
        const sy = Math.max(8, round1(s.top - padTop));
        const sh = Math.max(60, round1(s.bottom - sy + padBot));
        return (
          <g key={s.group}>
            {/* chapa de aço-petróleo escovado */}
            <rect
              x={innerX}
              y={sy}
              width={innerW}
              height={sh}
              rx={mode === "compacto" ? 6 : 10}
              fill="url(#rd-sc-bay)"
              stroke={COPPER_DARK}
              strokeWidth="2"
            />
            <rect
              x={innerX}
              y={sy}
              width={innerW}
              height={sh}
              rx={mode === "compacto" ? 6 : 10}
              fill="url(#rd-sc-brushed)"
            />
            {/* frestas de ventilação no topo direito da bandeja */}
            {mode !== "compacto" ? (
              <g opacity="0.45">
                {range(6).map((v) => (
                  <rect
                    key={v}
                    x={round1(innerX + innerW - 96 + v * 12)}
                    y={round1(sy + 10)}
                    width="7"
                    height="3.5"
                    rx="1.5"
                    fill="#061013"
                    stroke={SILVER_DIM}
                    strokeWidth="0.6"
                  />
                ))}
              </g>
            ) : null}
            {/* prateleira inferior de madeira/cobre com filete quente */}
            <rect
              x={innerX + 2}
              y={round1(sy + sh - 10)}
              width={innerW - 4}
              height="10"
              rx="3"
              fill={WOOD}
            />
            <line
              x1={innerX + 6}
              y1={round1(sy + sh - 10)}
              x2={innerX + innerW - 6}
              y2={round1(sy + sh - 10)}
              stroke={BRASS}
              strokeWidth="1.4"
              opacity="0.55"
            />
            {/* parafusos de latão nos 4 cantos da bandeja */}
            {[
              [innerX + 10, sy + 10],
              [innerX + innerW - 10, sy + 10],
              [innerX + 10, sy + sh - 16],
              [innerX + innerW - 10, sy + sh - 16],
            ].map(([cx = 0, cy = 0]) => (
              <g key={`${cx}-${cy}`} transform={`translate(${round1(cx)} ${round1(cy)})`}>
                <circle r="3.6" fill={BRASS_DARK} stroke="#2a190c" strokeWidth="1" />
                <path d="M-2.2 -1.2 L2.2 1.2" stroke="#2a190c" strokeWidth="1.1" />
              </g>
            ))}
          </g>
        );
      })}

      {/* objetos passivos de oficina ocupando os vãos largos das linhas de 2 nós */}
      {mode === "largo"
        ? rows.map((r, ri) => {
            if (r.items.length !== 2) return null;
            const a = points[r.items[0] ?? 0];
            const b = points[r.items[1] ?? 0];
            if (!a || !b) return null;
            const midX = (a.x + b.x) / 2;
            const midY = (a.y + b.y) / 2 - 14;
            const leftGap = Math.min(a.x, b.x) - innerX;
            const rightGap = innerX + innerW - Math.max(a.x, b.x);
            return (
              <g key={`props-${r.group}-${r.items[0]}`}>
                <ShelfProp kind={ri} x={midX} y={midY} k={k * 0.92} />
                {ri > 0 && leftGap > 125 ? (
                  <ShelfProp kind={ri + 1} x={innerX + leftGap * 0.44} y={a.y - 6} k={k * 0.78} />
                ) : null}
                {rightGap > 125 ? (
                  <ShelfProp
                    kind={ri + 2}
                    x={Math.max(a.x, b.x) + rightGap * 0.56}
                    y={b.y - 6}
                    k={k * 0.78}
                  />
                ) : null}
              </g>
            );
          })
        : null}

      {/* feixe de cabos / eletroduto apagado (cabo fosco escuro + conectores prateados + braçadeiras) */}
      <g fill="none" strokeLinecap="round">
        {links.map((l, i) => {
          if (walked(i, p)) return null;
          const d = toD(l);
          const mid = along(l, 0.5);
          return (
            <g key={d}>
              <path
                d={d}
                stroke="#050c0e"
                strokeWidth={round1(11 * k)}
                opacity="0.55"
                transform={`translate(0 ${round1(3 * k)})`}
              />
              <path d={d} stroke="#1d353b" strokeWidth={round1(7.6 * k)} />
              <path d={d} stroke="#4e6d75" strokeWidth={round1(2.2 * k)} opacity="0.55" />
              {/* conectores prateados nas pontas e braçadeira/caixa de emenda no meio */}
              <circle
                cx={l.from.x}
                cy={l.from.y}
                r={round1(4.5 * k)}
                fill={SILVER_DIM}
                stroke="#0a161a"
                strokeWidth="1.2"
              />
              <circle
                cx={l.steps[0]?.to.x ?? l.from.x}
                cy={l.steps[0]?.to.y ?? l.from.y}
                r={round1(4.5 * k)}
                fill={SILVER_DIM}
                stroke="#0a161a"
                strokeWidth="1.2"
              />
              <rect
                x={round1(mid.x - 6 * k)}
                y={round1(mid.y - 5 * k)}
                width={round1(12 * k)}
                height={round1(10 * k)}
                rx={round1(2.5 * k)}
                fill="#29434a"
                stroke={SILVER_DIM}
                strokeWidth="1.3"
              />
            </g>
          );
        })}
      </g>

      {/* feixe de cabos ativos (energizados em cobre/verde-petróleo + braçadeiras de latão) */}
      <g fill="none" strokeLinecap="round">
        {links.map((l, i) => {
          if (!walked(i, p)) return null;
          const d = toD(l);
          const mid = along(l, 0.5);
          const main = i % 2 === 0 ? CORAL : TEAL;
          return (
            <g key={d}>
              <path
                d={d}
                stroke="#040b0d"
                strokeWidth={round1(12 * k)}
                opacity="0.58"
                transform={`translate(0 ${round1(3.5 * k)})`}
              />
              <path d={d} stroke={main} strokeWidth={round1(8 * k)} />
              <path
                d={d}
                stroke={CREAM}
                strokeWidth={round1(2.2 * k)}
                strokeDasharray={`${round1(6 * k)} ${round1(7 * k)}`}
                opacity="0.72"
              />
              {/* conectores e braçadeira de latão iluminada */}
              <circle
                cx={l.from.x}
                cy={l.from.y}
                r={round1(5 * k)}
                fill={BRASS}
                stroke={WOOD_DARK}
                strokeWidth="1.3"
              />
              <circle
                cx={l.steps[0]?.to.x ?? l.from.x}
                cy={l.steps[0]?.to.y ?? l.from.y}
                r={round1(5 * k)}
                fill={BRASS}
                stroke={WOOD_DARK}
                strokeWidth="1.3"
              />
              <rect
                x={round1(mid.x - 7 * k)}
                y={round1(mid.y - 5.5 * k)}
                width={round1(14 * k)}
                height={round1(11 * k)}
                rx={round1(3 * k)}
                fill={WOOD}
                stroke={BRASS}
                strokeWidth="1.6"
              />
              <circle cx={round1(mid.x)} cy={round1(mid.y)} r={round1(2.2 * k)} fill={BRASS} />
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
    top: { largo: 72, coluna: 52, compacto: 36 },
    bottom: { largo: 72, coluna: 56, compacto: 22 },
    groupGap: { largo: 62, coluna: 48, compacto: 30 },
    shift: ({ index, mode }) =>
      mode === "coluna"
        ? { x: index % 2 ? 32 : 4, y: sway(index, 3) * 4 }
        : mode === "largo"
          ? { x: sway(index, 2) * 22, y: 12 + sway(index, 5) * 14 }
          : { x: sway(index, 2) * 4, y: 6 + sway(index, 5) * 4 },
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
    const [far, room] = small ? [44, 18] : [116, 48];
    const back = p.x - dir * far;
    const x = back < room || back > geo.width - room ? p.x + dir * far : back;
    return small ? { x, y: p.y + 38, size: 32 } : { x, y: p.y - 12, size: 74 };
  },
  Runner: () => <div className="rd-pulse" />,
  speed: 62,
};
