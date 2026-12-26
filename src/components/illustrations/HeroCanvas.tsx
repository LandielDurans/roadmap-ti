// Ilustração original da área Front-end: a prancheta de um editor de design. A IA propõe três
// direções, a pessoa escolhe uma e ajusta tipo, medida e contraste. O texto é decorativo; a
// descrição está no <desc>.

const ROSE = "#ff4f87";
const PAPER = "#f3efe6";
const INK = "#17171a";
const LINE = "#4a4a52";
const TEXT = "#f5f4f2";
const MUTED = "#bdbcc2";

/** Contorno de seleção com alças nos cantos, como num editor de design. */
function Selection({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g stroke={ROSE} strokeWidth="2">
      <rect x={x} y={y} width={w} height={h} fill="none" />
      {[
        [x, y],
        [x + w, y],
        [x, y + h],
        [x + w, y + h],
      ].map(([cx = 0, cy = 0]) => (
        <rect key={`${cx}-${cy}`} x={cx - 4} y={cy - 4} width="8" height="8" fill="#fff" />
      ))}
    </g>
  );
}

function Cursor({ x, y, color, name }: { x: number; y: number; color: string; name: string }) {
  const w = name.length * 8 + 16;
  return (
    <g>
      <path
        d={`M${x} ${y} l0 21 l5.5 -5.5 l8 0 z`}
        fill={color}
        stroke={INK}
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect x={x + 13} y={y + 17} width={w} height="24" rx="4" fill={color} />
      <text
        x={x + 13 + w / 2}
        y={y + 34}
        textAnchor="middle"
        fill={INK}
        fontSize="14"
        fontWeight="700"
      >
        {name}
      </text>
    </g>
  );
}

const LAYERS = ["Título", "Imagem", "Texto", "Botão"];
/** As três direções: duas com vícios conhecidos (cartões iguais, tudo no centro) e a escolhida. */
const THUMBS = [
  { x: 150, label: "A" },
  { x: 268, label: "B" },
  { x: 386, label: "C" },
] as const;

export function HeroCanvas({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="hc-title hc-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="hc-title">Prancheta de design com uma tela em edição</title>
      <desc id="hc-desc">
        Uma tela clara com título grande, imagem abstrata e botão está aberta num editor de design,
        com o título selecionado, a distância entre os blocos medida e o contraste conferido.
        Embaixo, três direções propostas pela IA: a pessoa escolheu a segunda e descartou as que
        repetem cartões iguais e tudo centralizado.
      </desc>
      <defs>
        <clipPath id="hc-photo">
          <rect x="386" y="78" width="146" height="198" />
        </clipPath>
        <clipPath id="hc-mini">
          <rect x="320" y="334" width="42" height="56" />
        </clipPath>
      </defs>

      {/* tela em edição */}
      <text x="150" y="30" fill={MUTED} fontSize="14">
        Tela inicial
      </text>
      <text x="532" y="30" textAnchor="end" fill="#9a99a1" fontSize="14">
        1440 × 900
      </text>
      <rect x="150" y="40" width="382" height="236" fill={PAPER} />
      <circle cx="173" cy="60" r="6" fill={INK} />
      <path d="M452 60 H474 M484 60 H506" stroke={INK} strokeWidth="3" />
      <g clipPath="url(#hc-photo)">
        <rect x="386" y="78" width="146" height="198" fill="#232327" />
        <circle cx="478" cy="160" r="58" fill={ROSE} />
        <path d="M386 276 V214 A62 62 0 0 1 448 276 Z" fill="#ffe08a" />
        <path d="M420 78 V276 M386 160 H532" stroke={PAPER} strokeOpacity="0.28" />
      </g>
      <g fill={INK} fontSize="46" fontWeight="800" letterSpacing="-2">
        <text x="172" y="128">
          Menos,
        </text>
        <text x="172" y="172">
          melhor.
        </text>
      </g>
      <path d="M172 214 H330 M172 227 H296" stroke="#8a857a" strokeWidth="4" />
      <rect x="172" y="240" width="88" height="24" rx="12" fill="#cf1d5a" />
      <text x="216" y="257" textAnchor="middle" fill="#fff" fontSize="13" fontWeight="700">
        Publicar
      </text>

      {/* seleção, medida e guia */}
      <path d="M164 34 V282" stroke={ROSE} strokeOpacity="0.55" strokeDasharray="4 4" />
      <Selection x={164} y={86} w={190} h={98} />
      <g stroke={ROSE} strokeWidth="1.5">
        <path d="M290 185 V212 M285 185.5 H295 M285 211.5 H295" />
      </g>
      <rect x="298" y="189" width="28" height="19" rx="3" fill={ROSE} />
      <text x="312" y="203" textAnchor="middle" fill={INK} fontSize="13" fontWeight="700">
        24
      </text>

      {/* painel de camadas */}
      <rect x="8" y="64" width="124" height="138" rx="4" fill="#232327" stroke={LINE} />
      <text x="20" y="86" fill={MUTED} fontSize="13">
        Camadas
      </text>
      {LAYERS.map((name, i) => {
        const y = 96 + i * 26;
        return (
          <g key={name}>
            {i === 0 ? (
              <rect x="9" y={y} width="122" height="25" fill={ROSE} opacity="0.28" />
            ) : null}
            <rect
              x="20"
              y={y + 7}
              width="11"
              height="11"
              fill="none"
              stroke={i === 0 ? ROSE : "#9a99a1"}
              strokeWidth="1.5"
            />
            <text x="40" y={y + 18} fill={TEXT} fontSize="14" fontWeight={i === 0 ? 700 : 400}>
              {name}
            </text>
          </g>
        );
      })}

      {/* contraste conferido */}
      <rect x="8" y="214" width="124" height="62" rx="4" fill="#232327" stroke={LINE} />
      <rect x="18" y="226" width="38" height="38" fill={PAPER} />
      <text x="37" y="252" textAnchor="middle" fill={INK} fontSize="19" fontWeight="800">
        Aa
      </text>
      <text x="66" y="242" fill={TEXT} fontSize="14" fontWeight="700">
        15,6 : 1
      </text>
      <path
        d="M67 256 l4 4 l8 -9"
        fill="none"
        stroke="#4ac58e"
        strokeWidth="2.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <text x="84" y="261" fill={MUTED} fontSize="13">
        AAA
      </text>

      {/* as três direções */}
      <path
        d="M315 324 V290"
        stroke={ROSE}
        strokeWidth="2"
        strokeDasharray="7 5"
        fill="none"
        className="wire-flow"
      />
      <path d="M308 292 h14 l-7 -10 z" fill={ROSE} />
      <text x="8" y="352" fill={MUTED} fontSize="14">
        3 direções,
      </text>
      <text x="8" y="371" fill={TEXT} fontSize="14" fontWeight="700">
        1 escolha
      </text>
      {THUMBS.map(({ x, label }) => (
        <g key={label} opacity={label === "B" ? 1 : 0.5}>
          <rect x={x} y="334" width="94" height="56" fill={PAPER} />
          <text x={x} y="412" fill={TEXT} fontSize="14" fontWeight="700">
            {label}
          </text>
        </g>
      ))}
      <g opacity="0.5" fill="none" stroke={INK} strokeWidth="1.5">
        <path d="M182 344 H212" strokeWidth="4" />
        <rect x="157" y="356" width="23" height="26" />
        <rect x="185.5" y="356" width="23" height="26" />
        <rect x="214" y="356" width="23" height="26" />
        <path d="M410 348 H456" strokeWidth="5" />
        <path d="M416 359 H450 M421 366 H445" />
        <rect x="421" y="373" width="24" height="9" rx="4.5" />
      </g>
      <g>
        <path d="M276 350 H308 M276 360 H302" stroke={INK} strokeWidth="6" />
        <rect x="276" y="374" width="18" height="7" rx="3.5" fill="#cf1d5a" />
        <g clipPath="url(#hc-mini)">
          <rect x="320" y="334" width="42" height="56" fill="#232327" />
          <circle cx="348" cy="356" r="17" fill={ROSE} />
        </g>
      </g>
      <g fill="#9a99a1" fontSize="14">
        <text x="166" y="412">
          descartada
        </text>
        <text x="402" y="412">
          descartada
        </text>
      </g>
      <Selection x={268} y={334} w={94} h={56} />
      <text x="284" y="412" fill={ROSE} fontSize="14" fontWeight="700">
        escolhida
      </text>

      <g className="float-b">
        <Cursor x={488} y={336} color="#e4e2dd" name="IA" />
      </g>
      <g className="float-a">
        <Cursor x={350} y={180} color={ROSE} name="você" />
      </g>
    </svg>
  );
}
