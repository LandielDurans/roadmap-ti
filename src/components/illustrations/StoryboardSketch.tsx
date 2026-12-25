// Miniaturas do storyboard de Front-end: um desenho por fase, em traço, com um único destaque
// (classe `ink`, colorida em globals.css conforme o estado). Decorativas: o título fica ao lado.
import type { ReactNode } from "react";

const SKETCHES: readonly ReactNode[] = [
  // 0 · olhar antes de codar: o olho enquadrado
  <g key="olhar">
    <path d="M34 30 V20 H48 M112 20 H126 V30 M126 70 V80 H112 M48 80 H34 V70" />
    <path d="M48 50 Q80 22 112 50 Q80 78 48 50 Z" />
    <circle className="ink" cx="80" cy="50" r="10" />
  </g>,
  // 1 · HTML e CSS: caixas dentro de caixas
  <g key="caixas">
    <rect x="30" y="18" width="100" height="64" />
    <path d="M30 32 H130 M58 32 V82" />
    <rect x="66" y="40" width="56" height="34" strokeDasharray="4 3" />
    <rect className="ink" x="76" y="49" width="36" height="16" />
    <path d="M37 42 H51 M37 50 H48 M37 58 H51" />
  </g>,
  // 2 · design: corpo de tipo sobre as linhas-guia
  <g key="tipo">
    <path d="M24 28 H136 M24 47 H136" strokeDasharray="3 4" />
    <path className="ink-line" d="M24 70 H136" />
    <path d="M38 70 L55 28 L72 70 M44 56 H66" strokeWidth="5" />
    <path d="M107 48 V70 M107 59 a11 11 0 1 0 -22 0 a11 11 0 1 0 22 0" strokeWidth="5" />
  </g>,
  // 3 · JavaScript e TypeScript: chaves e o que passa dentro delas
  <g key="chaves">
    <path d="M56 20 Q44 20 44 32 V42 Q44 50 34 50 Q44 50 44 58 V68 Q44 80 56 80" strokeWidth="3" />
    <path
      d="M104 20 Q116 20 116 32 V42 Q116 50 126 50 Q116 50 116 58 V68 Q116 80 104 80"
      strokeWidth="3"
    />
    <circle cx="64" cy="50" r="4" />
    <circle className="ink" cx="80" cy="50" r="6" />
    <circle cx="96" cy="50" r="4" />
  </g>,
  // 4 · React: árvore de componentes
  <g key="arvore">
    <rect x="62" y="16" width="36" height="18" />
    <path d="M80 34 V50 M40 62 V50 H120 V62" />
    <rect x="24" y="62" width="32" height="18" />
    <rect className="ink" x="64" y="62" width="32" height="18" />
    <path d="M80 50 V62" />
    <rect x="104" y="62" width="32" height="18" />
  </g>,
  // 5 · criar telas com IA: um pedido, três direções, uma escolha
  <g key="direcoes">
    <path d="M20 42 H52 M20 50 H46 M20 58 H50" />
    <path d="M58 50 H74 M69 45 L75 50 L69 55" />
    <rect x="84" y="14" width="50" height="20" />
    <rect className="ink" x="84" y="40" width="50" height="20" />
    <rect x="84" y="66" width="50" height="20" />
    <path d="M92 24 H126 M92 76 H126" strokeDasharray="4 3" />
  </g>,
  // 6 · interface de produto com IA: pergunta, resposta em fluxo e fonte
  <g key="conversa">
    <path d="M82 18 H134 V36 H128 L124 42 V36 H82 Z" />
    <path d="M26 52 H104 M26 62 H92" />
    <path d="M26 72 H58" />
    <rect className="ink" x="62" y="67" width="5" height="11" />
    <rect x="110" y="66" width="24" height="14" />
    <path d="M116 73 H128" />
  </g>,
  // 7 · movimento: curva de aceleração com as alças
  <g key="curva">
    <path d="M34 18 V82 H132" />
    <path className="ink-line" d="M34 82 C74 82 66 22 126 22" strokeWidth="3" />
    <path d="M34 82 H76 M126 22 H84" strokeDasharray="3 3" />
    <circle className="ink" cx="78" cy="82" r="5" />
    <circle className="ink" cx="82" cy="22" r="5" />
  </g>,
  // 8 · qualidade: medidor
  <g key="medidor">
    <path d="M40 72 A40 40 0 0 1 120 72" strokeWidth="3" />
    <path d="M46 52 L52 55 M62 37 L66 43 M80 32 V39 M98 37 L94 43" />
    <path className="ink-line" d="M80 72 L106 50" strokeWidth="3" />
    <circle className="ink" cx="80" cy="72" r="5" />
    <path d="M58 86 H102" />
  </g>,
  // 9 · portfólio: a página publicada
  <g key="portfolio">
    <rect x="30" y="16" width="100" height="68" />
    <path d="M30 28 H130 M36 22 H40 M45 22 H49" />
    <rect x="38" y="36" width="48" height="40" />
    <path d="M38 68 L54 52 L64 62 L72 55 L86 68" />
    <path d="M94 40 H122 M94 48 H116 M94 56 H120" />
    <rect className="ink" x="94" y="66" width="22" height="10" />
  </g>,
];

export function StoryboardSketch({ order }: { order: number }) {
  return (
    <span className="phase-sketch">
      <svg
        viewBox="0 0 160 100"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        aria-hidden="true"
      >
        {SKETCHES[order] ?? null}
      </svg>
    </span>
  );
}
