import type { ReactNode } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { pick } from "@/components/lesson/seed";

/** Forma pintada na cor da peça. O tom (`data-tone`) está no `theme.css`. */
const T = ({ t, d }: { t: string; d: string }) => <path data-tone={t} d={d} />;

/** O que se pinta no pano de fundo, dentro de 166..474 por 112..318. */
const CLOTHS: readonly ReactNode[] = [
  // colinas e lua
  <g key="0">
    <T t="luz" d="M302 162 a28 28 0 1 0 56 0 a28 28 0 1 0 -56 0 Z" />
    <T t="tinta" d="M166 318 V262 Q220 196 286 244 Q340 282 380 250 Q430 214 474 246 V318 Z" />
    <T t="tinta2" d="M166 318 V290 Q240 246 320 288 Q400 322 474 280 V318 Z" />
  </g>,
  // cidade
  <g key="1">
    <T
      t="tinta"
      d="M166 318 V214 H206 V178 H244 V236 H270 V152 H312 V226 H344 V190 H386 V250 H410 V168 H448 V222 H474 V318 Z"
    />
    <T
      t="luz"
      d="M218 194 h12 v14 h-12 Z M284 170 h12 v14 h-12 Z M284 200 h12 v14 h-12 Z M358 206 h12 v14 h-12 Z M422 186 h12 v14 h-12 Z M422 216 h12 v14 h-12 Z M182 232 h12 v14 h-12 Z"
    />
  </g>,
  // arcos
  <g key="2">
    <T t="tinta" d="M180 318 V246 A140 128 0 0 1 460 246 V318 Z" />
    <T t="tinta2" d="M222 318 V256 A98 92 0 0 1 418 256 V318 Z" />
    <T t="luz" d="M266 318 V266 A54 56 0 0 1 374 266 V318 Z" />
  </g>,
  // raios
  <g key="3">
    <T
      t="tinta"
      d="M320 318 L166 288 V232 Z M320 318 L166 172 V118 L196 112 Z M320 318 L254 112 H308 Z M320 318 L366 112 H420 Z M320 318 L474 134 V190 Z M320 318 L474 246 V300 Z"
    />
    <T t="luz" d="M262 318 a58 58 0 0 1 116 0 Z" />
  </g>,
  // escadaria
  <g key="4">
    <T t="tinta" d="M474 318 V140 H430 V172 H386 V204 H342 V236 H298 V268 H254 V296 H210 V318 Z" />
    <T t="luz" d="M292 166 a24 24 0 1 0 48 0 a24 24 0 1 0 -48 0 Z" />
    <T t="tinta2" d="M474 318 V216 H440 V244 H396 V270 H352 V296 H308 V318 Z" />
  </g>,
  // janela
  <g key="5">
    <T t="tinta" d="M236 126 H404 V296 H236 Z" />
    <T t="luz" d="M248 138 H314 V204 H248 Z M326 138 H392 V204 H326 Z" />
    <T t="tinta2" d="M248 216 H314 V284 H248 Z M326 216 H392 V284 H326 Z" />
    <T t="tinta2" d="M224 296 H416 V310 H224 Z" />
  </g>,
];

/** Adereços em pé sobre y = 0, com até 104 de altura e 96 de largura. */
const PROPS: readonly ReactNode[] = [
  // cadeira
  <g key="0">
    <T t="escuro" d="M-28 0 L-24 -42 H-16 L-19 0 Z M20 0 L17 -42 H25 L29 0 Z" />
    <T t="destaque" d="M-26 -100 H24 V-58 H-26 Z" />
    <T t="escuro" d="M-26 -58 H-18 V-42 H-26 Z M16 -58 H24 V-42 H16 Z" />
    <T t="claro" d="M-34 -48 H32 V-36 H-34 Z" />
  </g>,
  // luminária de pé
  <g key="1">
    <T t="escuro" d="M-4 -64 H4 V-8 H-4 Z M-28 0 Q0 -18 28 0 Z" />
    <T t="destaque" d="M-22 -104 H22 L38 -58 H-38 Z" />
    <T t="luz" d="M-13 -58 a13 13 0 0 0 26 0 Z" />
  </g>,
  // mala
  <g key="2">
    <T t="escuro" d="M-18 -66 V-84 H18 V-66 H10 V-76 H-10 V-66 Z" />
    <T t="destaque" d="M-46 -66 H46 V0 H-46 Z" />
    <T t="claro" d="M-30 -66 H-18 V0 H-30 Z M18 -66 H30 V0 H18 Z" />
    <T t="luz" d="M-9 -44 H9 V-28 H-9 Z" />
  </g>,
  // vaso com flor
  <g key="3">
    <T t="escuro" d="M-3 -80 H3 V-44 H-3 Z" />
    <T
      t="destaque"
      d="M0 -104 L8 -92 L22 -94 L17 -80 L26 -69 L12 -66 L0 -54 L-12 -66 L-26 -69 L-17 -80 L-22 -94 L-8 -92 Z"
    />
    <T t="luz" d="M-8 -80 a8 8 0 1 0 16 0 a8 8 0 1 0 -16 0 Z" />
    <T t="claro" d="M-16 -48 H16 L12 -40 Q34 -22 18 0 H-18 Q-34 -22 -12 -40 Z" />
  </g>,
  // escada de abrir
  <g key="4">
    <T t="escuro" d="M4 -96 H12 L42 0 H32 Z" />
    <T t="claro" d="M-8 -100 H6 V-92 L-26 0 H-36 Z" />
    <T t="claro" d="M8 -92 H16 L12 0 H2 Z" />
    <T
      t="destaque"
      d="M-14 -74 H12 V-65 H-16 Z M-20 -50 H9 V-41 H-22 Z M-26 -26 H7 V-17 H-28 Z M-10 -104 H16 V-94 H-10 Z"
    />
  </g>,
  // ampulheta
  <g key="5">
    <T t="escuro" d="M-34 -104 H34 V-92 H-34 Z M-34 -12 H34 V0 H-34 Z" />
    <T
      t="claro"
      d="M-26 -92 H26 Q26 -64 5 -52 Q26 -40 26 -12 H-26 Q-26 -40 -5 -52 Q-26 -64 -26 -92 Z"
    />
    <T
      t="destaque"
      d="M-18 -78 H18 Q14 -64 0 -56 Q-14 -64 -18 -78 Z M-20 -12 Q-16 -28 0 -34 Q16 -28 20 -12 Z"
    />
  </g>,
];

/** Tábuas do piso, em perspectiva: a de trás é mais estreita. */
const BOARDS = range(8).map((i) => {
  const [a, b] = [i / 8, (i + 1) / 8];
  const back = (t: number) => round1(150 + 340 * t);
  const front = (t: number) => round1(56 + 528 * t);
  return {
    t: i % 2 ? "tabua2" : "tabua",
    d: `M${back(a)} 318 H${back(b)} L${front(b)} 412 H${front(a)} Z`,
  };
});

const spotlight = (x: number, lean: number) => (
  <g key={x} transform={`translate(${x} 76) rotate(${lean})`}>
    <T t="escuro" d="M-13 0 H13 L19 32 H-19 Z" />
    <T t="luz" d="M-21 30 H21 V39 H-21 Z" />
  </g>
);

/** Folha da cortina, presa do lado. A direita é o espelho. */
const Drape = () => (
  <g className="ae-drape">
    <T t="pano" d="M0 52 H132 C132 170 100 250 48 286 C70 330 76 380 70 430 H0 Z" />
    <T
      t="pano2"
      d="M30 52 H46 C46 170 34 240 20 284 L12 280 C24 236 30 160 30 52 Z M78 52 H94 C92 160 70 236 34 288 L26 284 C58 232 78 160 78 52 Z M22 300 L32 298 C44 340 46 390 44 430 H30 C32 386 30 340 22 300 Z"
    />
    <T t="luz" d="M0 278 H58 V294 H0 Z" />
  </g>
);

/**
 * Peças da maquete na ordem em que se monta um palco. Com menos capítulos, peças vizinhas entram
 * juntas; o palco pronto é sempre o mesmo.
 */
const STEPS: Readonly<Record<number, readonly (readonly number[])[]>> = {
  1: [[0, 1, 2, 3, 4, 5, 6, 7]],
  2: [
    [0, 1, 2, 3],
    [4, 5, 6, 7],
  ],
  3: [
    [0, 1],
    [2, 3, 4],
    [5, 6, 7],
  ],
  4: [[0, 1], [2, 3], [4], [5, 6, 7]],
  5: [[0, 1], [2, 3], [4], [5, 6], [7]],
  6: [[0], [1], [2, 3], [4], [5, 6], [7]],
  7: [[0], [1], [2], [3], [4], [5, 6], [7]],
  8: [[0], [1], [2], [3], [4], [5], [6], [7]],
};

/** Maquete de palco: cada etapa põe uma peça no lugar, e a última abre a cortina. */
export const lessonArt: LessonDraw = (n, r) => {
  const cloth = pick(r, CLOTHS);
  const prop = pick(r, PROPS);
  // Praticável e adereço de um lado, porta do outro. O lado também nasce do tópico.
  const flip = r() < 0.5;
  const side = (x: number) => (flip ? 640 - x : x);
  const set = (node: ReactNode) => (flip ? <g transform="matrix(-1 0 0 1 640 0)">{node}</g> : node);
  const propX = side(236);
  const doorX = side(424);

  const parts: ReactNode[] = [
    // piso
    <g key="piso">
      {BOARDS.map((b) => (
        <T key={b.d} t={b.t} d={b.d} />
      ))}
      <T t="borda" d="M56 412 H584 V436 H56 Z" />
    </g>,
    // pano de fundo, pendurado num sarrafo
    <g key="pano">
      <T t="fundo" d="M160 106 H480 V318 H160 Z" />
      {set(cloth)}
      <T t="escuro" d="M150 96 H490 V108 H150 Z" />
    </g>,
    // praticável com degrau
    <g key="praticavel">
      {set(
        <>
          <T t="tampo" d="M180 292 H298 L306 306 H168 Z" />
          <T t="frente" d="M168 306 H306 V362 H168 Z" />
          <T t="tampo" d="M306 330 H338 L350 342 H306 Z" />
          <T t="borda" d="M306 342 H350 V362 H306 Z" />
          <T t="borda" d="M180 318 H294 V350 H180 Z" />
        </>,
      )}
    </g>,
    // porta de cenário
    <g key="porta">
      {set(
        <>
          <T t="escuro" d="M384 178 H468 V356 H456 V190 H396 V356 H384 Z" />
          <T t="claro" d="M396 190 L438 202 V368 L396 356 Z" />
          <T t="destaque" d="M404 206 L430 213 V268 L404 262 Z M404 278 L430 284 V350 L404 343 Z" />
          <T t="luz" d="M430 272 h7 v9 h-7 Z" />
        </>,
      )}
    </g>,
    // adereço, em cima do praticável
    <g key="adereco" transform={`translate(${propX} 300) scale(1.2)`}>
      {prop}
    </g>,
    // vara de luz
    <g key="luz">
      <T
        t="facho"
        d={`M${propX - 14} 112 H${propX + 14} L${propX + 62} 304 H${propX - 62} Z M306 112 H334 L392 392 H248 Z M${doorX - 14} 112 H${doorX + 14} L${doorX + 56} 360 H${doorX - 56} Z`}
      />
      <T t="metal" d="M176 24 H180 V70 H176 Z M460 24 H464 V70 H460 Z M118 68 H522 V77 H118 Z" />
      {spotlight(propX, 0)}
      {spotlight(320, 0)}
      {spotlight(doorX, 0)}
    </g>,
    // marca do ator
    <g key="marca">
      <T t="poca" d="M236 386 a84 17 0 1 0 168 0 a84 17 0 1 0 -168 0 Z" />
      <T
        t="claro"
        d="M294 376 L308 372 L320 382 L332 372 L346 376 L330 386 L346 396 L332 400 L320 390 L308 400 L294 396 L310 386 Z"
      />
    </g>,
    // cortina
    <g key="cortina">
      <Drape />
      <g transform="matrix(-1 0 0 1 640 0)">
        <Drape />
      </g>
      <T
        t="pano"
        d={`M0 20 H640 V62 ${range(10)
          .map(() => "q-32 34 -64 0")
          .join(" ")} Z`}
      />
      <T t="luz" d="M0 14 H640 V24 H0 Z" />
    </g>,
  ];

  // Aula com mais de oito etapas: as que sobram acendem a ribalta, uma lâmpada por etapa.
  const extra = Math.max(0, n - 8);
  const lamps = range(extra).map((i) => {
    const x = round1(56 + (528 * (i + 0.5)) / extra);
    return [
      <g key={`ribalta-${x}`}>
        <T t="escuro" d={`M${x - 20} 428 H${x + 20} V438 H${x - 20} Z`} />
        <T t="luz" d={`M${x - 15} 428 a15 15 0 0 1 30 0 Z`} />
      </g>,
    ];
  });
  const steps: readonly ReactNode[][] = (STEPS[Math.min(n, 8)] ?? []).map((ids) =>
    ids.map((id) => parts[id]),
  );
  return {
    back: (
      <path
        className="ghost"
        d="M56 412 L150 318 H490 L584 412 M150 318 V96 M490 318 V96 M56 412 V24 H584 V412 M150 96 L56 24 M490 96 L584 24"
      />
    ),
    pieces: [...steps.slice(0, -1), ...lamps, ...steps.slice(-1)],
  };
};
