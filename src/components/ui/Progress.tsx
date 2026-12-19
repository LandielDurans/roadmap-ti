import { percent } from "@/application/progress/selectors";

export function ProgressBar({
  value,
  label,
  className = "",
}: {
  value: number;
  label: string;
  className?: string;
}) {
  const p = percent(value);
  return (
    <div
      className={`bar ${className}`}
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={p}
    >
      <span style={{ width: `${p}%` }} />
    </div>
  );
}

export interface RingSpec {
  label: string;
  value: number;
  color: string;
}

/** Anéis concêntricos (geral = azul, essenciais = magenta, projetos = roxo). */
export function ProgressRing({
  rings,
  size = 200,
  center,
  centerLabel,
}: {
  rings: RingSpec[];
  size?: number;
  center: string;
  centerLabel: string;
}) {
  const stroke = 12;
  const gap = 6;
  const c = size / 2;
  const desc = rings.map((r) => `${r.label}: ${percent(r.value)}%`).join("; ");
  return (
    <figure className="flex flex-col items-center gap-4 m-0">
      <svg
        width={size}
        height={size}
        viewBox={`0 0 ${size} ${size}`}
        role="img"
        aria-label={`Progresso. ${desc}`}
        className="max-w-full h-auto"
      >
        {rings.map((r, i) => {
          const radius = c - stroke / 2 - i * (stroke + gap);
          const len = 2 * Math.PI * radius;
          const v = Math.max(0, Math.min(1, r.value));
          return (
            <g key={r.label} transform={`rotate(-90 ${c} ${c})`}>
              <circle
                cx={c}
                cy={c}
                r={radius}
                fill="none"
                stroke="rgba(255,255,255,0.07)"
                strokeWidth={stroke}
              />
              <circle
                cx={c}
                cy={c}
                r={radius}
                fill="none"
                stroke={r.color}
                strokeWidth={stroke}
                strokeLinecap="round"
                strokeDasharray={`${len * v} ${len}`}
                opacity={v === 0 ? 0 : 1}
              />
            </g>
          );
        })}
        <text
          x={c}
          y={c - 4}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#f3f1f7"
          fontSize={Math.round(size * 0.16)}
          fontWeight={300}
        >
          {center}
        </text>
        <text
          x={c}
          y={c + size * 0.12}
          textAnchor="middle"
          dominantBaseline="middle"
          fill="#b4adc4"
          fontSize={13}
        >
          {centerLabel}
        </text>
      </svg>
      <figcaption className="w-full">
        <ul className="grid gap-2 text-sm">
          {rings.map((r) => (
            <li key={r.label} className="flex items-center justify-between gap-3">
              <span className="flex items-center gap-2 text-text-muted">
                <span
                  aria-hidden="true"
                  className="inline-block size-2.5 rounded-full"
                  style={{ background: r.color }}
                />
                {r.label}
              </span>
              <span className="font-mono tabular-nums">{percent(r.value)}%</span>
            </li>
          ))}
        </ul>
      </figcaption>
    </figure>
  );
}
