// O desenho da aula (ADR 0011): nasce do id do tópico, com o vocabulário visual da área, e tem uma
// peça por etapa. Etapa concluída acende a peça. O mesmo desenho abre a página, marca cada capítulo
// e volta no fechamento. É decorativo: o que ele mostra também está escrito na página.
import { type CSSProperties, type ReactNode, useLayoutEffect, useRef } from "react";
import type { AreaId } from "@/domain/ids";
import { between, seeded } from "./seed";

const W = 640;
const H = 480;

interface Scene {
  /** O que não é etapa (chip, grade, núcleo). */
  back?: ReactNode;
  pieces: ReactNode[];
  front?: ReactNode;
}
type Draw = (n: number, r: () => number) => Scene;

const range = (n: number) => Array.from({ length: n }, (_, i) => i);
const f = (v: number) => Math.round(v * 10) / 10;

/** Placa: cada etapa é uma trilha que sai do chip e termina numa via. */
const board: Draw = (n, r) => {
  const left = Math.max(1, Math.ceil(n * 0.62));
  const gap = Math.min(24, 150 / left);
  const up = Math.ceil(left / 2);
  const pieces = range(n).map((i) => {
    let d: string;
    let end: [number, number];
    let pin: ReactNode;
    if (i < left) {
      const y = 214 + (i - (left - 1) / 2) * gap;
      const rising = i < up;
      const order = rising ? i : left - 1 - i;
      const turn = 326 - order * gap * 0.62;
      const rise = rising ? -78 : 54;
      const x = between(r, 34, 150) + (i % 2) * 40;
      end = [x, y + rise];
      d = `M352 ${f(y)} H${f(turn)} l${-Math.abs(rise)} ${rise} H${f(x + 10)}`;
      pin = <rect className="metal" x="344" y={f(y - 4)} width="16" height="8" />;
    } else {
      const k = i - left;
      const x0 = 384 + k * 30;
      const y = 388 + k * 26;
      const x = between(r, 120, 220) + (k % 2) * 60;
      end = [x, y];
      d = `M${x0} 298 V${y - 22} l-22 22 H${f(x + 10)}`;
      pin = <rect className="metal" x={x0 - 4} y="290" width="8" height="16" />;
    }
    return (
      <>
        <path className="line" d={d} />
        <path className="line pulse" d={d} pathLength="100" />
        {pin}
        <circle className="dot" cx={f(end[0])} cy={f(end[1])} r="10" />
        <circle className="hole" cx={f(end[0])} cy={f(end[1])} r="4" />
      </>
    );
  });
  return {
    back: (
      <>
        {range(7).map((k) => (
          <path
            key={k}
            className="ghost"
            d={`M508 ${154 + k * 20} H${540 + k * 7} l60 ${k < 4 ? -60 : 60} H700`}
          />
        ))}
        {range(5).map((k) => (
          <path key={k} className="ghost" d={`M${388 + k * 22} 138 V${104 - k * 9} l50 -50 V-20`} />
        ))}
      </>
    ),
    pieces,
    front: (
      <>
        <rect className="body" x="360" y="138" width="152" height="152" rx="8" />
        <rect className="ghost" x="392" y="170" width="88" height="88" rx="4" />
        <circle className="metal" cx="376" cy="154" r="4" />
      </>
    ),
  };
};

/** Rastro de uma requisição: cada etapa é um trecho, com começo e duração. */
const trace: Draw = (n, r) => {
  const row = Math.min(58, 400 / n);
  const top = (H - row * n) / 2;
  const height = Math.max(12, row * 0.52);
  let start = 70;
  const bars = range(n).map((i) => {
    if (i > 0) start += between(r, 12, 330 / n);
    const width = i === 0 ? 540 : between(r, 110, Math.max(130, 600 - start));
    return { x: start, y: top + i * row, w: Math.min(width, 625 - start) };
  });
  return {
    back: (
      <>
        {range(6).map((k) => (
          <path key={k} className="ghost" d={`M${70 + k * 111} 16 V464`} />
        ))}
      </>
    ),
    pieces: bars.map((b, i) => {
      const parent = bars[i - 1];
      return (
        <>
          {parent ? (
            <path
              className="line"
              d={`M${f(parent.x + 7)} ${f(parent.y + height)} V${f(b.y + height / 2)} H${f(b.x)}`}
            />
          ) : null}
          <rect className="fill" x={f(b.x)} y={f(b.y)} width={f(b.w)} height={f(height)} rx="3" />
          <rect className="edge" x={f(b.x)} y={f(b.y)} width="5" height={f(height)} rx="2" />
        </>
      );
    }),
  };
};

/** Formas de um módulo de cartaz, numa caixa de 100 por 100. */
const SHAPES: ReactNode[] = [
  <path key="0" d="M0 100 A100 100 0 0 1 100 0 V100 Z" />,
  <circle key="1" cx="50" cy="50" r="38" />,
  <path key="2" d="M0 50 A50 50 0 0 1 100 50 Z M0 100 A50 50 0 0 1 100 100 Z" />,
  <path key="3" d="M0 8h100v14H0z M0 32h100v14H0z M0 56h100v14H0z M0 80h100v14H0z" />,
  <path key="4" d="M0 0 H50 A50 50 0 0 1 100 50 V100 H50 A50 50 0 0 1 0 50 Z" />,
  <path key="5" d="M100 0 V100 H0 Z" />,
  <path key="6" d="M50 0 A50 50 0 0 1 50 100 Z M0 0 A50 50 0 0 1 0 100 Z" />,
];

/** Cartaz em módulos: rascunho tracejado que ganha forma e cor. */
const poster: Draw = (n, r) => {
  const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4;
  const rows = Math.ceil(n / cols);
  const size = Math.min(W / cols, H / rows, 200) - 8;
  const [x0, y0] = [W - cols * (size + 8), (H - rows * (size + 8)) / 2 + 4];
  const shift = Math.floor(r() * SHAPES.length);
  const step = 1 + Math.floor(r() * (SHAPES.length - 1));
  const tone = Math.floor(r() * 4);
  return {
    pieces: range(n).map((i) => {
      const [c, l] = [i % cols, Math.floor(i / cols)];
      const turn = Math.floor(r() * 4) * 90;
      return (
        <g
          key={i}
          transform={`translate(${f(x0 + c * (size + 8))} ${f(y0 + l * (size + 8))}) scale(${f(size) / 100})`}
          data-tone={(i + l + tone) % 4}
        >
          <rect className="cell" width="100" height="100" />
          <g className="shape" transform={`rotate(${turn} 50 50)`}>
            {SHAPES[(shift + i * step) % SHAPES.length]}
          </g>
        </g>
      );
    }),
  };
};

/** Grafo: a rota das etapas passa por uma vizinhança de nós pequenos. */
const graph: Draw = (n, r) => {
  const route = range(n).map((i): [number, number] => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    return [70 + t * 500, 250 + Math.sin(t * 5 + r() * 0.8) * 120 + between(r, -34, 34)];
  });
  const near = (a: readonly [number, number], b: readonly [number, number]) =>
    Math.hypot(a[0] - b[0], a[1] - b[1]);
  const small: [number, number][] = [];
  for (let k = 0; k < 260 && small.length < 34; k++) {
    const p: [number, number] = [between(r, 16, W - 16), between(r, 16, H - 16)];
    if (route.every((q) => near(p, q) > 46) && small.every((q) => near(p, q) > 48)) small.push(p);
  }
  const all = [...route, ...small];
  const links = small.flatMap((p, k) =>
    all
      .map((q) => ({ q, d: near(p, q) }))
      .filter((e) => e.d > 1)
      .sort((a, b) => a.d - b.d)
      .slice(0, 2)
      .map((e, j) => ({ key: `${k}-${j}`, p, q: e.q })),
  );
  return {
    back: (
      <>
        {links.map(({ key, p, q }) => (
          <path key={key} className="ghost" d={`M${f(p[0])} ${f(p[1])} L${f(q[0])} ${f(q[1])}`} />
        ))}
        {small.map((p) => (
          <circle key={`${p[0]}`} className="speck" cx={f(p[0])} cy={f(p[1])} r="4" />
        ))}
      </>
    ),
    pieces: route.map((p, i) => {
      const a = route[i - 1];
      const mid = a ? (a[0] + p[0]) / 2 : 0;
      return (
        <>
          {a ? (
            <path
              className="line"
              d={`M${f(a[0])} ${f(a[1])} C${f(mid)} ${f(a[1])} ${f(mid)} ${f(p[1])} ${f(p[0])} ${f(p[1])}`}
            />
          ) : null}
          <circle className="halo" cx={f(p[0])} cy={f(p[1])} r="24" />
          <circle className="dot" cx={f(p[0])} cy={f(p[1])} r="12" />
        </>
      );
    }),
  };
};

/** Anéis de defesa: concluir uma etapa alinha a abertura e libera o caminho até o núcleo. */
const rings: Draw = (n, r) => {
  const [cx, cy] = [372, 240];
  const step = Math.min(34, 176 / n);
  const arc = (radius: number, from: number, to: number) => {
    const p = (deg: number) => {
      const a = (deg * Math.PI) / 180;
      return `${f(cx + radius * Math.cos(a))} ${f(cy + radius * Math.sin(a))}`;
    };
    return `M${p(from)} A${f(radius)} ${f(radius)} 0 ${to - from > 180 ? 1 : 0} 1 ${p(to)}`;
  };
  return {
    back: <path className="ghost" d={`M0 ${cy} H${cx - 34}`} strokeDasharray="4 8" />,
    pieces: range(n).map((i) => {
      const radius = 222 - i * step;
      // Abertura no lado esquerdo (180 graus); fechado, o anel gira para longe dela.
      const hole = Math.min(40, 1500 / radius);
      const cut = 180 + hole + between(r, 60, 180);
      const style = {
        "--turn": `${Math.round(between(r, 50, 310))}deg`,
        transformOrigin: `${cx}px ${cy}px`,
      } as CSSProperties;
      return (
        <g key={i} className="ring" style={style} strokeWidth={f(step * 0.46)}>
          <path
            className="line"
            d={`${arc(radius, 180 + hole / 2, cut)} ${arc(radius, cut + 5, 540 - hole / 2)}`}
          />
        </g>
      );
    }),
    front: (
      <>
        <rect className="body" x={cx - 17} y={cy - 17} width="34" height="34" />
        <rect className="metal" x={cx - 6} y={cy - 6} width="12" height="12" />
      </>
    ),
  };
};

/** Travessia: placas de gelo que diminuem até o horizonte, sob a aurora. */
const floes: Draw = (n, r) => {
  const pieces = range(n).map((i) => {
    const t = n === 1 ? 0 : i / (n - 1);
    const s = 74 - 46 * t;
    const x = 90 + 440 * t + Math.sin(i * 2.1) * 46 * (1 - t * 0.6);
    const y = 424 - 218 * t ** 0.82;
    const edge = range(7).map((k): [number, number] => {
      const a = (k / 7) * Math.PI * 2;
      const q = between(r, 0.82, 1.12);
      return [x + Math.cos(a) * s * q, y + Math.sin(a) * s * 0.36 * q];
    });
    const shape = (dy: number) => edge.map(([px, py]) => `${f(px)},${f(py + dy)}`).join(" ");
    return (
      <>
        <polygon className="edge" points={shape(s * 0.16)} />
        <polygon className="fill" points={shape(0)} />
      </>
    );
  });
  return {
    back: (
      <>
        {range(3).map((k) => (
          <path
            key={k}
            className="ribbon"
            d={`M-10 ${120 + k * 26} C140 ${20 + k * 30} 260 ${170 - k * 10} 400 ${70 + k * 18} S600 ${40 + k * 30} 660 ${90 + k * 10}`}
          />
        ))}
        <path className="ghost" d="M0 196 H640" />
      </>
    ),
    pieces,
  };
};

// Por texto: uma área nova usa a placa até ganhar desenho próprio.
const DRAW: Partial<Record<string, Draw>> = {
  hardware: board,
  backend: trace,
  frontend: poster,
  ia: graph,
  ciber: rings,
  linux: floes,
};

/** Enquadra uma peça: ela fica à direita da banda e o resto do desenho sangra em volta. */
export function frameOn(
  piece: { x: number; y: number; width: number; height: number },
  box: { w: number; h: number },
): string {
  const ratio = box.w / box.h;
  const wide = ratio > 2;
  const share = wide ? 0.42 : 0.8;
  const v = Math.min(
    wide ? 900 : 560,
    Math.max(300, piece.width / share, piece.height * 1.2 * ratio),
  );
  const h = v / ratio;
  // Na banda larga o título ocupa a esquerda: a peça começa depois dele, mesmo que sangre à direita.
  const at = wide ? Math.max(0.76, 0.6 + piece.width / 2 / v) : 0.5;
  return [piece.x + piece.width / 2 - v * at, piece.y + piece.height / 2 - h / 2, v, h]
    .map(f)
    .join(" ");
}

export function LessonArt({
  area,
  topicId,
  lit,
  only,
  next,
  className = "",
}: {
  area: AreaId;
  topicId: string;
  /** Uma entrada por etapa: concluída ou não. */
  lit: readonly boolean[];
  /** Cena de capítulo: a câmera chega perto desta etapa. */
  only?: number;
  /** Próxima etapa a estudar. */
  next?: number;
  className?: string;
}) {
  const n = Math.max(1, lit.length);
  const { back, pieces, front } = (DRAW[area] ?? board)(n, seeded(topicId));
  const ref = useRef<SVGSVGElement>(null);
  useLayoutEffect(() => {
    const svg = ref.current;
    if (!svg || only === undefined || typeof ResizeObserver === "undefined") return;
    const aim = () => {
      const piece = svg.querySelectorAll<SVGGElement>(":scope > .piece")[only];
      const { clientWidth: w, clientHeight: h } = svg;
      if (piece && w && h) svg.setAttribute("viewBox", frameOn(piece.getBBox(), { w, h }));
    };
    aim();
    const ro = new ResizeObserver(aim);
    ro.observe(svg);
    return () => ro.disconnect();
  }, [only]);
  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio={only === undefined ? undefined : "xMidYMid slice"}
      className={`lesson-art ${only === undefined ? "" : "is-close"} ${className}`}
      data-scene={area}
      aria-hidden="true"
      focusable="false"
    >
      <g className="back">{back}</g>
      {pieces.map((piece, i) => (
        <g
          // biome-ignore lint/suspicious/noArrayIndexKey: a peça é a posição da etapa
          key={i}
          className="piece"
          data-lit={lit[i] ? "true" : undefined}
          data-on={only === i || next === i ? "true" : undefined}
          style={{ "--t": n === 1 ? 0 : i / (n - 1), "--i": i } as CSSProperties}
        >
          {piece}
        </g>
      ))}
      <g className="front">{front}</g>
    </svg>
  );
}
