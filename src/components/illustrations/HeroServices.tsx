// Ilustração original da área Back-end: terminal com o build verde, serviços ligados por fila e
// banco, e o pipeline com o deploy rodando. O texto é decorativo; a descrição está no <desc>.

const MONO = "ui-monospace, monospace";

function Service({
  x,
  y,
  w,
  title,
  note,
  dot,
}: {
  x: number;
  y: number;
  w: number;
  title: string;
  note: string;
  dot: string;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height="62" rx="8" fill="#201811" stroke="#f97316" />
      <rect x={x} y={y} width="5" height="62" rx="2.5" fill="url(#hs-brand)" />
      <circle cx={x + w - 18} cy={y + 20} r="5" fill={dot} />
      <text x={x + 18} y={y + 26} fill="#f8f1ea" fontSize="16" fontWeight="700">
        {title}
      </text>
      <text x={x + 18} y={y + 47} fill="#cbb9a8" fontSize="13" fontFamily={MONO}>
        {note}
      </text>
    </g>
  );
}

const STAGES: [string, boolean][] = [
  ["build", true],
  ["testes", true],
  ["imagem", true],
  ["deploy", false],
];

export function HeroServices({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 560 440"
      role="img"
      aria-labelledby="hs-title hs-desc"
      className={`h-auto w-full ${className}`}
    >
      <title id="hs-title">Serviços de back-end ligados por fila e banco de dados</title>
      <desc id="hs-desc">
        Um terminal mostra o build do projeto Java aprovado nos testes. Ao lado, uma API publica
        documentos numa fila; um worker os consome, gera embeddings e grava no PostgreSQL, base das
        respostas com RAG. Embaixo, o pipeline tem build, testes e imagem concluídos e o deploy
        rodando.
      </desc>
      <defs>
        <linearGradient id="hs-brand" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#fbbf24" />
          <stop offset="0.55" stopColor="#f97316" />
          <stop offset="1" stopColor="#ef4444" />
        </linearGradient>
        <linearGradient id="hs-db" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#7c2d12" />
          <stop offset="0.5" stopColor="#c2410c" />
          <stop offset="1" stopColor="#7c2d12" />
        </linearGradient>
        <radialGradient id="hs-glow" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#f97316" stopOpacity="0.28" />
          <stop offset="1" stopColor="#f97316" stopOpacity="0" />
        </radialGradient>
      </defs>

      <ellipse cx="340" cy="200" rx="218" ry="196" fill="url(#hs-glow)" />

      {/* ligações entre os serviços */}
      <g fill="none" stroke="#fdba74" strokeWidth="2.5" strokeDasharray="7 5">
        <path d="M456 98 V140" className="wire-flow" />
        <path d="M456 204 V240" className="wire-flow" />
        <path d="M372 283 H348" className="wire-flow" />
        <path d="M190 283 H166" className="wire-flow" />
      </g>
      <g fill="#fdba74">
        <path d="M449 139 h14 l-7 11 z" />
        <path d="M449 239 h14 l-7 11 z" />
        <path d="M349 276 v14 l-11 -7 z" />
        <path d="M167 276 v14 l-11 -7 z" />
      </g>

      {/* terminal */}
      <g className="float-b">
        <rect x="16" y="18" width="316" height="184" rx="10" fill="#0d0907" stroke="#5a4330" />
        <path d="M16 28 a10 10 0 0 1 10 -10 h296 a10 10 0 0 1 10 10 v20 h-316 z" fill="#2c2118" />
        <circle cx="34" cy="33" r="5" fill="#f97316" />
        <circle cx="51" cy="33" r="5" fill="#6b5440" />
        <circle cx="68" cy="33" r="5" fill="#6b5440" />
        <g fontFamily={MONO} fontSize="14.5">
          <text x="34" y="76" fill="#f8f1ea">
            <tspan fill="#f97316">$ </tspan>./mvnw verify
          </text>
          <text x="34" y="101" fill="#cbb9a8">
            Tests run: 128, Failures: 0
          </text>
          <text x="34" y="126" fill="#4ac58e" fontWeight="700">
            BUILD SUCCESS
          </text>
          <text x="34" y="156" fill="#f8f1ea">
            <tspan fill="#f97316">$ </tspan>docker compose up -d
          </text>
          <text x="34" y="181" fill="#cbb9a8">
            4 serviços no ar
          </text>
        </g>
      </g>

      <Service x={372} y={36} w={168} title="API" note="Spring + RAG" dot="#4ac58e" />

      {/* fila */}
      <g>
        <rect x="356" y="152" width="188" height="52" rx="26" fill="#17110c" stroke="#fbbf24" />
        <ellipse cx="527" cy="178" rx="13" ry="21" fill="#2c2118" stroke="#fbbf24" />
        {[0, 1, 2, 3].map((i) => (
          <rect
            key={i}
            x={378 + i * 32}
            y="165"
            width="24"
            height="26"
            rx="4"
            fill={i === 3 ? "#f97316" : "#fbbf24"}
            opacity={0.45 + i * 0.18}
          />
        ))}
      </g>

      <Service x={372} y={252} w={168} title="Worker" note="consome a fila" dot="#4ac58e" />
      <Service x={190} y={252} w={146} title="Vetores" note="embeddings" dot="#fd9e61" />

      {/* banco */}
      <g stroke="#fdba74">
        <path d="M28 252 v72 a63 17 0 0 0 126 0 v-72" fill="url(#hs-db)" />
        <path d="M28 288 a63 17 0 0 0 126 0" fill="none" strokeOpacity="0.6" />
        <ellipse cx="91" cy="252" rx="63" ry="17" fill="#9a3412" />
      </g>
      <text x="91" y="321" textAnchor="middle" fill="#fff" fontSize="14" fontFamily={MONO}>
        Postgres
      </text>

      {/* pipeline */}
      <path d="M70 384 H350" stroke="#4ac58e" strokeWidth="3" />
      <path
        d="M350 384 H490"
        stroke="#fd9e61"
        strokeWidth="3"
        strokeDasharray="7 5"
        className="wire-flow"
      />
      {STAGES.map(([label, done], i) => {
        const x = 70 + i * 140;
        return (
          <g key={label}>
            <circle
              cx={x}
              cy="384"
              r="15"
              fill="#0d0907"
              stroke={done ? "#4ac58e" : "#fd9e61"}
              strokeWidth="3"
            />
            {done ? (
              <path
                d={`M${x - 6} 384 l4.5 5 l8 -9.5`}
                fill="none"
                stroke="#4ac58e"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            ) : (
              <circle cx={x} cy="384" r="5" fill="#fd9e61" />
            )}
            <text x={x} y="422" textAnchor="middle" fill="#cbb9a8" fontSize="14" fontFamily={MONO}>
              {label}
            </text>
          </g>
        );
      })}
    </svg>
  );
}
