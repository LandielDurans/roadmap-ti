// Peças comuns dos personagens (viewBox 0 0 64 64). O traço é cheio e simples para continuar
// legível em 28px; o movimento está em styles/mapa.css, nas classes `c-*`.

/** Par de olhos. A pálpebra pisca por opacidade, na cor da pele. */
export function Eyes({
  x,
  y,
  gap,
  r = 4.2,
  look = 0,
  lookY = 0,
  skin,
  ink = "#15131c",
}: {
  /** Centro entre os dois olhos. */
  x: number;
  y: number;
  gap: number;
  r?: number;
  /** Para onde olha: -1 esquerda, 1 direita. */
  look?: number;
  lookY?: number;
  skin: string;
  ink?: string;
}) {
  const eyes = [x - gap / 2, x + gap / 2];
  return (
    <g>
      {eyes.map((cx) => (
        <g key={cx}>
          <circle cx={cx} cy={y} r={r} fill="#fff" />
          <circle cx={cx + look * r * 0.32} cy={y + lookY * r * 0.32} r={r * 0.62} fill={ink} />
          <circle cx={cx + look * r * 0.32 + r * 0.2} cy={y - r * 0.25} r={r * 0.2} fill="#fff" />
        </g>
      ))}
      <g className="c-lids">
        {eyes.map((cx) => (
          <g key={cx}>
            <circle cx={cx} cy={y} r={r + 0.4} fill={skin} />
            <path
              d={`M${cx - r * 0.8} ${y + 0.6} q${r * 0.8} ${r * 0.6} ${r * 1.6} 0`}
              fill="none"
              stroke={ink}
              strokeWidth="1.4"
              strokeLinecap="round"
            />
          </g>
        ))}
      </g>
    </g>
  );
}

/** Olhos fechados de alegria: usados quando o personagem comemora. */
export function HappyEyes({
  x,
  y,
  gap,
  r = 4.2,
  ink = "#15131c",
}: {
  x: number;
  y: number;
  gap: number;
  r?: number;
  ink?: string;
}) {
  return (
    <g fill="none" stroke={ink} strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
      {[x - gap / 2, x + gap / 2].map((cx) => (
        <path
          key={cx}
          d={`M${cx - r * 0.85} ${y + r * 0.35} q${r * 0.85} ${-r * 1.3} ${r * 1.7} 0`}
        />
      ))}
    </g>
  );
}
