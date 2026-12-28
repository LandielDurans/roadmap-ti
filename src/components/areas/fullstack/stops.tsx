// O que fica em cada uma das treze paradas. Cabe em -32..32 e pisa em y = 30. O que tem `data-x` é
// miudeza: some quando a parada ainda está em obra e só o contorno aparece.
import type { ReactNode } from "react";
import { range } from "@/components/lesson/draw";

export const INK = "#0c2428";
export const TEAL = "#2fb7a3";
export const DEEP = "#0f766a";
export const FOAM = "#e4f6f0";
export const STEEL = "#8fb9b6";
export const CORAL = "#ff9e7a";
export const CLAY = "#d8694a";
const WOOD = "#c98f66";
const BARK = "#8f5a3f";
export const LAMP = "#ffd98a";
const SKIN = "#f4cdb0";

/** Rodas de vagão: aro claro, miolo escuro. */
const wheels = (at: readonly number[], y: number, r: number) =>
  at.map((x) => (
    <g key={x}>
      <circle cx={x} cy={y} r={r} fill={STEEL} />
      <circle cx={x} cy={y} r={r * 0.52} fill={INK} data-x="" />
    </g>
  ));

/** Picote do bilhete: o mesmo zigue-zague nos dois lados do corte. */
const cut = "l4 5 l-4 5 l4 5 l-4 5 l4 5 l-4 5 l4 5 l-4 5";

export const STOPS: readonly ReactNode[] = [
  // 0: carrinho de madeira, com uma roda só encaixada no trilho
  <g key="carrinho">
    <rect x="-31" y="27" width="62" height="3.4" fill={STEEL} />
    <path d="M18 -8 L30 -22" fill="none" stroke={BARK} strokeWidth="4.4" strokeLinecap="round" />
    <path d="M-25 -9 H21 L16 14 H-20 Z" fill={WOOD} />
    <path d="M-23 -1 H19 M-21.6 6.6 H17.6" stroke={BARK} strokeWidth="1.8" data-x="" />
    <rect x="-28" y="-13" width="52" height="6" rx="1.4" fill={BARK} />
    <circle cx="-10" cy="17" r="10" fill={FOAM} />
    <circle cx="-10" cy="17" r="6.6" fill={BARK} data-x="" />
    <path
      d="M-10 10 V24 M-17 17 H-3"
      stroke={FOAM}
      strokeWidth="2.4"
      strokeLinecap="round"
      data-x=""
    />
    <path d="M4 27 V19 H18 V27 Z" fill={CORAL} />
    <circle cx="11" cy="15.4" r="3" fill={STEEL} />
  </g>,
  // 1: dois bilhetes com o mesmo picote, e o carimbo dividido entre eles
  <g key="bilhetes">
    <rect x="-28" y="24" width="56" height="6" rx="1.4" fill={BARK} />
    <g transform="rotate(-5 -14 24)">
      <path d={`M-31 -17 H-5 ${cut} H-31 Z`} fill={FOAM} />
      <path d="M-26 -9 H-13 M-26 -2 H-16" stroke={STEEL} strokeWidth="3" data-x="" />
      <path d="M-4.6 -2 A9 9 0 0 0 -4.6 16 Z" fill={CLAY} />
    </g>
    <g transform="rotate(5 14 24)">
      <path d={`M5 -17 ${cut} H31 V-17 Z`} fill="#ffd0bd" />
      <path d="M17 -9 H26 M19 -2 H26 M17 16 H26" stroke={CLAY} strokeWidth="3" data-x="" />
      <path d="M5.4 -2 A9 9 0 0 1 5.4 16 Z" fill={CLAY} />
    </g>
  </g>,
  // 2: arquivo de gavetas cravado na pedra
  <g key="arquivo">
    <path d="M-34 30 L-31 2 L-20 -18 L-3 -27 L17 -22 L29 -6 L34 30 Z" fill="#54807f" />
    <path d="M-31 2 L-20 -18 L-3 -27 L-9 -12 L-20 4 Z" fill="#86b0ac" data-x="" />
    <rect x="-19" y="-12" width="36" height="42" rx="2" fill={DEEP} />
    {[-8, 4.6, 17.2].map((y, i) => (
      <g key={y}>
        <rect x="-15.4" y={y} width="13" height="10" rx="1.2" fill={TEAL} />
        <circle cx="-9" cy={y + 5} r="1.7" fill={LAMP} data-x="" />
        {i === 1 ? null : (
          <>
            <rect x="0.4" y={y} width="13" height="10" rx="1.2" fill={TEAL} />
            <circle cx="6.8" cy={y + 5} r="1.7" fill={LAMP} data-x="" />
          </>
        )}
      </g>
    ))}
    {/* a gaveta aberta, com fichas dentro */}
    <path d="M3 1 H13 V9 H3 Z" fill={FOAM} />
    <path d="M-1 6 H16.6 L20 9.4 V19 H2.4 L-1 15.6 Z" fill={CORAL} />
    <circle cx="11.4" cy="13.4" r="1.9" fill={INK} data-x="" />
  </g>,
  // 3: janela com a vista emoldurada
  <g key="janela">
    <path d="M-20 24 V30 M20 24 V30" stroke={BARK} strokeWidth="5" />
    <rect x="-27" y="-25" width="54" height="45" rx="3" fill={WOOD} />
    <rect x="-21.6" y="-19.6" width="43.2" height="34.4" fill="#ffc7ac" />
    <circle cx="8" cy="-5" r="7.4" fill={CLAY} data-x="" />
    <path d="M-21.6 14.8 V1 Q-11 -8 0 2 T21.6 0 V14.8 Z" fill={TEAL} data-x="" />
    <path d="M-21.6 14.8 V9 Q-4 1 21.6 10 V14.8 Z" fill={DEEP} data-x="" />
    <path d="M0 -19.6 V14.8" stroke={WOOD} strokeWidth="3" />
    <rect x="-31" y="18" width="62" height="6.4" rx="1.6" fill={FOAM} />
    <path d="M13 9 H23 L21 18 H15 Z" fill={CLAY} />
    <path
      d="M18 9 C12 6 12 -1 14 -3 C18 0 18 4 18 9 C19 4 22 1 25 1 C25 6 22 9 18 9 Z"
      fill="#6ef7dc"
    />
  </g>,
  // 4: alavanca de freio com três posições
  <g key="freio">
    <path d="M-28 30 L-22 16 H22 L28 30 Z" fill={DEEP} />
    <path
      d="M-23 -1 A26 26 0 0 1 23 -1"
      fill="none"
      stroke={STEEL}
      strokeWidth="8.6"
      strokeLinecap="round"
    />
    <circle cx="-20" cy="-4.4" r="3" fill={INK} />
    <circle cx="0" cy="-14" r="3" fill={INK} />
    <circle cx="20" cy="-4.4" r="3" fill={LAMP} />
    <path d="M0 18 L28 -14" fill="none" stroke={FOAM} strokeWidth="6" strokeLinecap="round" />
    <circle cx="28" cy="-15" r="6.6" fill={CORAL} />
    <circle cy="18" r="6" fill={FOAM} />
    <circle cy="18" r="2.4" fill={INK} data-x="" />
  </g>,
  // 5: catraca com um molho de chaves
  <g key="catraca">
    <rect x="-20" y="24.6" width="36" height="5.4" rx="1.4" fill={STEEL} />
    <path d="M-9 -8 H5 L7 26 H-11 Z" fill={DEEP} />
    <path
      d="M-2 -12 L28 -17 M-2 -12 L-25 6 M-2 -12 L-14 -29"
      fill="none"
      stroke={FOAM}
      strokeWidth="5.4"
      strokeLinecap="round"
    />
    <circle cx="-2" cy="-12" r="8.4" fill={TEAL} />
    <circle cx="-2" cy="-12" r="3.4" fill={INK} data-x="" />
    <circle cx="20" cy="-8" r="7" fill="none" stroke={LAMP} strokeWidth="2.8" />
    <path
      d="M15 -3 L12.4 14 M12.8 11 L16.6 11.8 M13.4 7 L16.4 7.6"
      fill="none"
      stroke={CORAL}
      strokeWidth="3.4"
      strokeLinecap="round"
    />
    <path
      d="M23 -2 L27 17 M26.4 14 L22.6 14.8 M25.4 9.4 L22.4 10"
      fill="none"
      stroke={LAMP}
      strokeWidth="3.4"
      strokeLinecap="round"
    />
  </g>,
  // 6: sino ligado por um fio a três plataformas
  <g key="sino">
    <path
      d="M0 0 V22 M-1 1 C-8 12 -23 6 -23 20 M1 1 C8 12 23 6 23 20"
      fill="none"
      stroke={CORAL}
      strokeWidth="2.4"
    />
    <path d="M-12 -24 H12" stroke={BARK} strokeWidth="5" strokeLinecap="round" />
    <path
      d="M-15 -3 C-9 -7 -12 -24 0 -24 C12 -24 9 -7 15 -3 Z"
      fill={LAMP}
      strokeLinejoin="round"
    />
    <path d="M-7 -9 C-5 -13 -6 -20 -1 -21 C-2 -16 -2 -12 -3 -8 Z" fill="#fff4d6" data-x="" />
    <circle cy="0" r="4" fill={CLAY} />
    {[-23, 0, 23].map((x) => (
      <g key={x}>
        <rect x={x - 9} y="22" width="18" height="8" rx="1.4" fill={TEAL} />
        <circle cx={x} cy="20.6" r="3" fill={FOAM} />
      </g>
    ))}
  </g>,
  // 7: vagão de carga com caixas de tamanhos diferentes
  <g key="carga">
    {wheels([-19, 19], 23.6, 6.6)}
    <rect x="-32" y="12" width="64" height="7.6" rx="1.6" fill={CLAY} />
    <rect x="-28" y="-14" width="26" height="26" rx="1.4" fill={WOOD} />
    <path d="M-15 -14 V12 M-28 -4 H-2" stroke={BARK} strokeWidth="2.2" data-x="" />
    <rect x="-23" y="-27" width="14" height="13" rx="1.4" fill={CORAL} />
    <rect x="0" y="-5" width="18" height="17" rx="1.4" fill={TEAL} />
    <path d="M0 2 H18" stroke={FOAM} strokeWidth="2.6" data-x="" />
    <rect x="19.6" y="3" width="10" height="9" rx="1.2" fill={FOAM} />
    <path d="M4 -5 L7 -13 H13 L15 -5 Z" fill={LAMP} />
  </g>,
  // 8: boneco de pano sentado no banco, em viagem de teste
  <g key="boneco">
    <path d="M-24 12 V30 M24 12 V30" stroke={BARK} strokeWidth="4.6" />
    <rect x="-30" y="-8" width="60" height="6.4" rx="1.6" fill={WOOD} />
    <path d="M-25 -4 V12 M25 -4 V12" stroke={BARK} strokeWidth="4" />
    <path d="M-7 -4 H7 L12 13 H-12 Z" fill={TEAL} />
    <path
      d="M-8 1 L-19 9 M8 1 L19 7"
      fill="none"
      stroke={FOAM}
      strokeWidth="5"
      strokeLinecap="round"
    />
    <rect x="-30" y="10" width="60" height="6" rx="1.6" fill={WOOD} />
    <path
      d="M-5 14 L-8 27 M5 14 L9 26"
      fill="none"
      stroke={CORAL}
      strokeWidth="5.4"
      strokeLinecap="round"
    />
    <circle cy="-14" r="10.4" fill="#f0c096" />
    <path
      d="M-10 -16 C-11 -28 11 -28 10 -16 C5 -21 -4 -22 -10 -16 Z"
      fill={CLAY}
      strokeLinejoin="round"
    />
    <circle cx="-3.8" cy="-12.4" r="1.6" fill={INK} data-x="" />
    <circle cx="3.8" cy="-12.4" r="1.6" fill={INK} data-x="" />
    <path
      d="M-4.4 -8.2 Q0 -5 4.4 -8.2"
      fill="none"
      stroke={CLAY}
      strokeWidth="1.8"
      strokeDasharray="2 1.2"
      data-x=""
    />
    <path d="M-4 2 h7 v6 h-7 Z" fill={LAMP} data-x="" />
  </g>,
  // 9: carro parado, com calço na roda e bandeira verde
  <g key="parado">
    <path d="M25 26 V-28" stroke={FOAM} strokeWidth="3" strokeLinecap="round" />
    <path d="M25 -28 C16 -32 10 -23 1 -27 V-14 C10 -10 16 -19 25 -15 Z" fill="#7be08f" />
    {wheels([-20, 4], 23.4, 6.6)}
    <rect x="-31" y="-8" width="46" height="28" rx="5" fill={CORAL} />
    <path d="M-31 9 H15 V15 a5 5 0 0 1 -5 5 H-26 a5 5 0 0 1 -5 -5 Z" fill={CLAY} />
    <path d="M-26 -3 H-15 V6 H-26 Z M-12 -3 H-2 V6 H-12 Z M1 -3 H11 V6 H1 Z" fill={INK} />
    <rect x="-33" y="-12" width="50" height="5.4" rx="2" fill={FOAM} />
    <path d="M9 30 L24 30 L9 17 Z" fill={LAMP} />
  </g>,
  // 10: mostrador com o ponteiro do cabo, e um caderno ao lado
  <g key="mostrador">
    <path d="M-14 12 L-20 30 H0 L-6 12 Z" fill={DEEP} />
    <circle cx="-10" cy="-5" r="21" fill={STEEL} />
    <circle cx="-10" cy="-5" r="16.6" fill={FOAM} />
    <path
      d="M-22 -5 h4 M-10 -17 v4 M-18.6 -13.6 l2.8 2.8 M-1.4 -13.6 l-2.8 2.8"
      stroke={INK}
      strokeWidth="2.2"
      data-x=""
    />
    <path d="M2.4 -4 A12.4 12.4 0 0 1 -2 4.8" stroke={CLAY} strokeWidth="4" fill="none" data-x="" />
    <path d="M-10 -5 L-2 -15" stroke={CLAY} strokeWidth="3.6" strokeLinecap="round" />
    <circle cx="-10" cy="-5" r="3.2" fill={INK} />
    <g transform="rotate(9 22 30)">
      <rect x="11" y="4" width="20" height="26" rx="2" fill={CORAL} />
      <rect x="15" y="4" width="16" height="26" rx="2" fill={FOAM} />
      <path d="M18.4 11 H28 M18.4 16.6 H28 M18.4 22 H25" stroke={STEEL} strokeWidth="2" data-x="" />
    </g>
  </g>,
  // 11: desvio, com o trilho velho e o novo lado a lado
  <g key="desvio">
    <path d="M-33 30 L-30 -25 H30 L33 30 Z" fill="#315f61" />
    <g fill="none">
      <path
        d="M3 30 C1 12 -14 2 -19 -24"
        stroke={BARK}
        strokeWidth="17"
        strokeDasharray="3.6 4.6"
      />
      <path
        d="M-3 30 C-5 12 -19 2 -24 -24 M8 30 C6 12 -8 2 -13 -24"
        stroke="#d59a7c"
        strokeWidth="2.6"
        strokeDasharray="15 3"
      />
      <path d="M5 30 C7 12 14 2 19 -24" stroke={STEEL} strokeWidth="17" strokeDasharray="3.6 4.6" />
      <path d="M-1 30 C1 12 8 2 13 -24 M10 30 C12 12 20 2 25 -24" stroke={FOAM} strokeWidth="3.2" />
    </g>
    <path d="M27 28 L22 12" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
    <circle cx="21.4" cy="9.6" r="5.4" fill={CORAL} />
    <rect x="20" y="26" width="13" height="4.4" rx="1" fill={LAMP} />
  </g>,
  // 12: boné no gancho, com o bilhete de passagem do posto
  <g key="bone">
    <path d="M-25 -22 V30 M25 -22 V30" stroke={BARK} strokeWidth="4.6" />
    <rect x="-31" y="-28" width="62" height="8" rx="2" fill={WOOD} />
    <path
      d="M-9 -21 V-15 M18 -21 V-6"
      fill="none"
      stroke={STEEL}
      strokeWidth="3"
      strokeLinecap="round"
    />
    <path d="M-22 7 C-26 -11 -16 -16 -8 -16 C2 -16 9 -10 7 7 Z" fill={CORAL} />
    <path d="M-23 1 Q-8 -4 8 1 L7.4 8 Q-8 3 -22.4 8 Z" fill={CLAY} />
    <path d="M-22 8 Q-8 3 8 8 Q15 11 13 15 Q-4 9 -20 14 Z" fill={INK} />
    <circle cx="-8" cy="-8" r="3" fill={LAMP} data-x="" />
    <g transform="rotate(7 18 -4)">
      <path d="M10 -5 H26 V21 l-4 -3 l-4 3 l-4 -3 l-4 3 Z" fill={FOAM} />
      <path d="M13.6 1.4 H22.6 M13.6 6.4 H20" stroke={STEEL} strokeWidth="2.2" data-x="" />
      <circle cx="18" cy="12" r="3.2" fill={TEAL} data-x="" />
    </g>
  </g>,
];

/** Quem espera na plataforma: casaco e cabeça, sem rosto. */
const Person = ({ x, h, coat }: { x: number; h: number; coat: string }) => (
  <g transform={`translate(${x} 30)`}>
    <path d={`M-5 0 L-4.4 ${-h + 9} a4.4 4.6 0 0 1 8.8 0 L5 0 Z`} fill={coat} />
    <circle cy={-h} r="4.6" fill={SKIN} />
  </g>
);

/** Telha em meia-cana: a beira do telhado. */
const eave = range(8)
  .map(() => "a7.25 5.6 0 0 1 -14.5 0")
  .join(" ");

/** Parada pronta: telhado de telha, luz, bandeirola e gente. */
export const Shelter = ({ index }: { index: number }) => (
  <g>
    <path d="M46 -48 V-74" stroke={FOAM} strokeWidth="2.6" strokeLinecap="round" />
    <path className="fs-flag" d="M46 -74 L27 -68.6 L46 -62 Z" fill="#6ef7dc" />
    <path d="M-48 -32 H48 L40 -50 H-40 Z" fill={CORAL} />
    <path d="M-43 -44 H43 L40 -50 H-40 Z" fill="#ffc2a8" />
    <path d={`M58 -33 ${eave} L-47 -38 H47 Z`} fill={CLAY} />
    <path d="M-20 -30 V-27 M20 -30 V-27" stroke={INK} strokeWidth="2" />
    <circle className="fs-lamp" cx="-39" cy="-23" r="4" fill={LAMP} />
    <circle className="fs-lamp" cx="39" cy="-23" r="4" fill={LAMP} />
    <Person x={-41} h={24} coat={index % 2 ? "#ffc2a8" : TEAL} />
    <Person x={43} h={index % 3 ? 25 : 18} coat={index % 2 ? DEEP : "#9ccfe0"} />
  </g>
);

/** Parada em teste: lona no lugar do telhado, presa por cordas, e um carro vazio no trilho. */
export const Trial = () => (
  <g>
    <path
      d="M-56 -28 L-48 -46 Q-24 -36 0 -45 Q24 -36 48 -46 L56 -28 Q44 -33 34 -28 Q17 -38 0 -31 Q-17 -38 -34 -28 Q-44 -33 -56 -28 Z"
      fill="#a9d6cf"
    />
    <path
      d="M-48 -46 Q-24 -36 0 -45 Q24 -36 48 -46 L50 -41 Q24 -31 0 -40 Q-24 -31 -50 -41 Z"
      fill="#d6efe9"
    />
    <path d="M10 -37 h10 v7 h-10 Z" fill="#6da59d" />
    <path d="M-56 -28 L-60 29 M56 -28 L60 29" fill="none" stroke="#d6efe9" strokeWidth="1.6" />
  </g>
);

/** O carro da linha, de lado, sem ninguém dentro. */
export const Car = ({ empty = false }: { empty?: boolean }) => (
  <g>
    <rect x="-19" y="-24" width="38" height="22" rx="4" fill={empty ? STEEL : CORAL} />
    <path
      d="M-19 -9 H19 V-6 a4 4 0 0 1 -4 4 H-15 a4 4 0 0 1 -4 -4 Z"
      fill={empty ? "#628d8b" : CLAY}
    />
    <path
      d="M-15 -20 H-5 V-11 H-15 Z M-2.6 -20 H6 V-11 H-2.6 Z M8.4 -20 H15.4 V-11 H8.4 Z"
      fill={empty ? "#14363a" : LAMP}
    />
    <rect x="-21" y="-27" width="42" height="4.4" rx="1.8" fill={FOAM} />
    <circle cx="-11" cy="-1" r="3.6" fill={INK} />
    <circle cx="11" cy="-1" r="3.6" fill={INK} />
  </g>
);
