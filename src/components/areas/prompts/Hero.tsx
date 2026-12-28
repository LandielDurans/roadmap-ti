// Ilustração original da área Prompts: o balcão de um posto de correio de bairro, visto de cima e em
// ângulo. A carta ainda tem uma linha em branco. O texto é decorativo; a descrição está no <desc>.
import { range, round1 } from "@/components/lesson/draw";

const LACRE = "#e0523d";
const LACRE_DARK = "#a83526";
const PAPER = "#f6f9fd";
const INK = "#1b2c47";

// Projeção do balcão: x corre para a direita e desce um pouco; y vem para quem olha; z sobe.
const [OX, OY] = [150, 172];
const px = (x: number, y: number) => round1(OX + x * 0.9 - y * 0.58);
const py = (x: number, y: number, z = 0) => round1(OY + x * 0.24 + y * 0.5 - z);
const at = (x: number, y: number, z = 0) => `${px(x, y)} ${py(x, y, z)}`;
/** Deitado no tampo; em pé, de frente para quem olha, na profundidade `y`. */
const FLAT = `matrix(0.9 0.24 -0.58 0.5 ${OX} ${OY})`;
const upright = (y: number, z = 0) => `matrix(0.9 0.24 0 1 ${px(0, y)} ${py(0, y, z)})`;

/** Caixa: tampo, frente e lado direito. */
function Box({
  x,
  y,
  z = 0,
  w,
  d,
  h,
  fill,
}: {
  x: number;
  y: number;
  z?: number;
  w: number;
  d: number;
  h: number;
  /** Tampo, frente e lado. */
  fill: readonly [string, string, string];
}) {
  const [X, Y, Z] = [x + w, y + d, z + h];
  return (
    <g>
      <path
        d={`M${at(x, y, Z)} L${at(X, y, Z)} L${at(X, Y, Z)} L${at(x, Y, Z)} Z`}
        fill={fill[0]}
      />
      <path
        d={`M${at(x, Y, Z)} L${at(X, Y, Z)} L${at(X, Y, z)} L${at(x, Y, z)} Z`}
        fill={fill[1]}
      />
      <path
        d={`M${at(X, y, Z)} L${at(X, Y, Z)} L${at(X, Y, z)} L${at(X, y, z)} Z`}
        fill={fill[2]}
      />
    </g>
  );
}

/** Rabisco de quem escreve à mão, numa linha de largura `w`. */
const scribble = (y: number, w: number) =>
  `M14 ${y} ${range(Math.round(w / 12))
    .map((i) => `q3 ${i % 3 === 1 ? -11 : -7} 6 0 t6 0`)
    .join(" ")}`;

/** Cartas no escaninho: coluna, linha, inclinação e largura. Quase tudo está vazio. */
const LETTERS: readonly [number, number, number, number][] = [
  [0, 1, -7, 30],
  [2, 0, 5, 26],
  [2, 0, -4, 20],
  [3, 2, 6, 30],
  [5, 1, -5, 24],
];
const [CELL_W, CELL_H] = [72, 48];

export function Hero({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="pc-hero-title pc-hero-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="pc-hero-title">Balcão de um posto de correio de bairro, visto de cima</title>
      <desc id="pc-hero-desc">
        Sobre o balcão, uma folha tem três linhas escritas e uma em branco, com um lápis ao lado. Um
        envelope aberto espera por ela. Uma balança de carta marca um pouco antes do limite, e um
        carimbo está encostado na almofada de tinta. Ao fundo, escaninhos com poucas cartas.
      </desc>
      <defs>
        <linearGradient id="pc-hero-top" x1="0" y1="0" x2="0.9" y2="1">
          <stop offset="0" stopColor="#6f90b8" />
          <stop offset="0.5" stopColor="#4d6d95" />
          <stop offset="1" stopColor="#38547a" />
        </linearGradient>
        <linearGradient id="pc-hero-wall" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#40597c" />
          <stop offset="1" stopColor="#2a3d59" />
        </linearGradient>
        <linearGradient id="pc-hero-cell" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#101927" />
          <stop offset="1" stopColor="#1f2f47" />
        </linearGradient>
        <radialGradient id="pc-hero-pool">
          <stop offset="0" stopColor="#eef5fd" stopOpacity="0.5" />
          <stop offset="1" stopColor="#dbe7f5" stopOpacity="0" />
        </radialGradient>
        <clipPath id="pc-hero-counter">
          <path d={`M${at(0, 0)} L${at(430, 0)} L${at(430, 212)} L${at(0, 212)} Z`} />
        </clipPath>
      </defs>

      {/* escaninhos na parede */}
      <path
        d={`M${at(-4, 0, 158)} L${at(434, 0, 158)} l9 -8 L${round1(px(-4, 0) + 9)} ${round1(py(-4, 0, 158) - 8)} Z`}
        fill="#7f9cc0"
      />
      <path
        d={`M${at(434, 0, 158)} l9 -8 V${round1(py(434, 0) - 8)} L${at(434, 0)} Z`}
        fill="#1a283c"
      />
      <g transform={upright(0)}>
        <rect x="-4" y="-158" width="438" height="160" fill="url(#pc-hero-wall)" />
        {range(3).map((row) =>
          range(6).map((col) => (
            <g
              key={`${col}-${row}`}
              transform={`translate(${2 + col * CELL_W} ${-152 + row * (CELL_H + 3)})`}
            >
              <rect width={CELL_W - 6} height={CELL_H - 10} fill="url(#pc-hero-cell)" />
              <path d={`M0 ${CELL_H - 14} H${CELL_W - 6} V${CELL_H - 10} H0 Z`} fill="#3a5478" />
              {LETTERS.filter(([c, l]) => c === col && l === row).map(([, , lean, w], i) => (
                <g
                  key={lean}
                  transform={`translate(${12 + i * 26} ${CELL_H - 14}) rotate(${lean})`}
                >
                  <rect y="-25" width={w} height="25" rx="1.2" fill={i ? "#c3d3e7" : PAPER} />
                  <rect x={w - 9} y="-22" width="6" height="7" fill={LACRE} />
                </g>
              ))}
              <rect
                x="20"
                y={CELL_H - 8.4}
                width="26"
                height="5.6"
                rx="1"
                fill={col === 4 && row === 1 ? "#ff9b8a" : "#c3d3e7"}
                opacity={col === 4 && row === 1 ? 1 : 0.7}
              />
            </g>
          )),
        )}
      </g>

      {/* balcão */}
      <path
        d={`M${at(0, 212)} L${at(430, 212)} L${at(430, 212, -40)} L${at(0, 212, -40)} Z`}
        fill="#2c4263"
      />
      <path
        d={`M${at(430, 0)} L${at(430, 212)} L${at(430, 212, -40)} L${at(430, 0, -40)} Z`}
        fill="#1d2d45"
      />
      <path
        d={`M${at(0, 212, -12)} L${at(430, 212, -12)} L${at(430, 0, -12)}`}
        fill="none"
        stroke="#15202f"
        strokeOpacity="0.55"
        strokeWidth="2.4"
      />
      <path
        d={`M${at(0, 0)} L${at(430, 0)} L${at(430, 212)} L${at(0, 212)} Z`}
        fill="url(#pc-hero-top)"
      />
      <path
        d={`M${at(0, 212)} L${at(430, 212)} L${at(430, 0)}`}
        fill="none"
        stroke="#b9d3f2"
        strokeWidth="2.4"
        strokeLinejoin="round"
      />
      <g clipPath="url(#pc-hero-counter)">
        {/* sombra que a parede deixa no fundo do tampo */}
        <path
          d={`M${at(0, 0)} L${at(430, 0)} L${at(430, 24)} L${at(0, 24)} Z`}
          fill="#1b2c47"
          opacity="0.34"
        />
        <ellipse cx="258" cy="300" rx="190" ry="78" fill="url(#pc-hero-pool)" />
        {/* a janela da rua, desenhada no tampo pelo sol da manhã */}
        <g transform={FLAT}>
          <path
            d="M10 96 H50 L38 142 H-2 Z M58 96 H98 L86 142 H46 Z M-4 150 H36 L24 196 H-16 Z M44 150 H84 L72 196 H32 Z"
            fill="#f6f9fd"
            opacity="0.3"
          />
        </g>
      </g>

      {/* envelope aberto, à espera */}
      <g transform={FLAT}>
        <g transform="translate(246 126) rotate(-8) scale(0.97)">
          <path d="M6 8 H128 V84 H6 Z" fill="#17253b" opacity="0.4" />
          <path d="M0 0 L16 -50 Q20 -56 28 -56 H94 Q102 -56 106 -50 L122 0 Z" fill="#c3d3e7" />
          <path d="M9 0 L22 -44 Q24 -48 30 -48 H92 Q98 -48 100 -44 L113 0 Z" fill={LACRE} />
          <rect width="122" height="76" rx="2" fill="#dfeaf7" />
          <path d="M0 0 L61 46 L122 0 Z" fill="#17253b" opacity="0.32" />
          <path d="M0 0 L61 40 L122 0" fill="none" stroke="#8fa6c4" strokeWidth="2.4" />
          <path d="M0 76 L48 31 M122 76 L74 31" stroke="#a9bdd8" strokeWidth="2.4" />
          <path d="M0 0 L61 40 L122 0 V4 L61 46 L0 4 Z" fill={PAPER} />
        </g>
      </g>

      {/* folha: três linhas escritas e uma em branco */}
      <g transform={FLAT}>
        <g transform="translate(108 62) rotate(6)">
          <path d="M8 9 H142 V146 H8 Z" fill="#17253b" opacity="0.4" />
          <path d="M0 0 H116 L134 18 V136 H0 Z" fill={PAPER} />
          <path d="M116 0 L134 18 H116 Z" fill="#b5c8e0" />
          <path d="M12 33 H122 M12 60 H122 M12 87 H122" stroke="#c3d3e7" strokeWidth="1.8" />
          <path
            d={`${scribble(31, 92)} ${scribble(58, 104)} ${scribble(85, 74)}`}
            fill="none"
            stroke={INK}
            strokeWidth="3.4"
            strokeLinecap="round"
          />
          {/* a linha que falta */}
          <rect x="8" y="97" width="118" height="22" rx="3" fill="#ffd9d0" />
          <path
            className="pc-blank"
            d="M14 113 H120"
            stroke={LACRE}
            strokeWidth="3.4"
            strokeDasharray="8 7"
            strokeLinecap="round"
          />
        </g>
        {/* lápis */}
        <g transform="translate(15 190) rotate(-8) scale(0.82)">
          <path d="M4 9 H96 V16 H4 Z" fill="#17253b" opacity="0.4" />
          <rect x="0" y="0" width="80" height="11" rx="2" fill={LACRE} />
          <rect x="0" y="7" width="80" height="4" fill={LACRE_DARK} />
          <rect x="-13" y="0" width="14" height="11" rx="3" fill="#ffb9a4" />
          <path d="M80 0 L99 5.5 L80 11 Z" fill="#ffe3c9" />
          <path d="M92 3.4 L99 5.5 L92 7.6 Z" fill={INK} />
        </g>
      </g>

      {/* balança de carta */}
      <path
        d={`M${at(14, 86)} L${at(104, 86)} L${at(120, 58)} L${at(102, 28)} L${at(14, 40)} Z`}
        fill="#17253b"
        opacity="0.4"
      />
      <Box x={10} y={26} w={86} d={52} h={14} fill={["#c3d3e7", "#8fa6c4", "#5c7699"]} />
      <Box x={22} y={36} z={14} w={62} d={30} h={58} fill={["#5c7ba6", "#3a5a88", "#253f66"]} />
      <g transform={`${upright(66, 14)} translate(-14 0)`}>
        <circle cx="67" cy="-29" r="24.5" fill="#22375a" />
        <circle cx="67" cy="-29" r="21.5" fill={PAPER} />
        {/* faixa do limite, o ponteiro antes dela */}
        <path
          d="M80.4 -39.2 A16.8 16.8 0 0 1 80.4 -18.8"
          fill="none"
          stroke={LACRE}
          strokeWidth="5.6"
        />
        <path
          d="M52 -29 h5 M56.4 -39.6 l3.6 3.6 M67 -44 v5 M56.4 -18.4 l3.6 -3.6"
          stroke="#8fa6c4"
          strokeWidth="2.4"
        />
        <path
          className="pc-needle"
          d="M67 -29 L74 -42"
          stroke={INK}
          strokeWidth="3.6"
          strokeLinecap="round"
        />
        <circle cx="67" cy="-29" r="3.8" fill={INK} />
      </g>
      <Box x={46} y={46} z={72} w={14} d={10} h={12} fill={["#c3d3e7", "#8fa6c4", "#5c7699"]} />
      <Box x={6} y={24} z={84} w={94} d={54} h={5} fill={["#dfeaf7", "#a9bdd8", "#6d87a9"]} />
      <g transform={`matrix(0.9 0.24 -0.58 0.5 ${px(0, 0)} ${py(0, 0, 90)})`}>
        <g transform="translate(20 32) rotate(-5)">
          <path d="M4 5 H72 V44 H4 Z" fill="#17253b" opacity="0.3" />
          <rect width="68" height="38" rx="1.4" fill={PAPER} />
          <path d="M0 0 L34 22 L68 0" fill="none" stroke="#a9bdd8" strokeWidth="2.4" />
          <circle cx="34" cy="21" r="6.4" fill={LACRE} />
        </g>
      </g>

      {/* almofada de tinta e o carimbo encostado nela */}
      <path
        d={`M${at(330, 84)} L${at(416, 84)} L${at(428, 58)} L${at(414, 20)} L${at(330, 26)} Z`}
        fill="#17253b"
        opacity="0.4"
      />
      <Box x={328} y={16} w={86} d={58} h={12} fill={["#33507a", "#253f66", "#1b2f4e"]} />
      <path
        d={`M${at(335, 22, 12)} L${at(407, 22, 12)} L${at(407, 68, 12)} L${at(335, 68, 12)} Z`}
        fill={LACRE_DARK}
      />
      <path
        d={`M${at(335, 26, 12)} L${at(407, 26, 12)} L${at(407, 68, 12)} L${at(335, 68, 12)} Z`}
        fill={LACRE}
      />
      <g transform={`translate(${px(386, 92)} ${py(386, 92)}) rotate(33) scale(0.9)`}>
        <path d="M-32 6 Q0 18 38 4 L52 -8 L30 -14 Z" fill="#17253b" opacity="0.4" />
        <path d="M-34 -2 H34 V8 Q0 15 -34 8 Z" fill={LACRE_DARK} />
        <path d="M-34 -18 H34 V0 Q0 8 -34 0 Z" fill="#a9bdd8" />
        <path d="M-34 -18 Q0 -26 34 -18 Q0 -10 -34 -18 Z" fill={PAPER} />
        <path d="M12 -14.4 Q24 -15.4 34 -18 V0 Q23 3 12 4 Z" fill="#6d87a9" />
        <path
          d="M-9 -18 C-6 -34 -8 -42 -13 -50 H13 C8 -42 6 -34 9 -18 Q0 -14 -9 -18 Z"
          fill="#c98a5a"
        />
        <path d="M2 -16 C3 -34 2 -44 4 -50 H13 C8 -42 6 -34 9 -18 Q6 -16 2 -16 Z" fill="#94603a" />
        <ellipse cy="-62" rx="19" ry="17" fill="#c98a5a" />
        <path d="M4 -45.4 A19 17 0 0 0 10 -76 A24 24 0 0 1 4 -45.4 Z" fill="#94603a" />
        <path
          d="M-11 -66 Q-8 -73 0 -74"
          fill="none"
          stroke="#f4cda6"
          strokeWidth="3.4"
          strokeLinecap="round"
        />
      </g>
    </svg>
  );
}
