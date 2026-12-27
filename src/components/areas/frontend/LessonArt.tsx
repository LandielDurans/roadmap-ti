import type { ReactNode } from "react";
import { ART_H, ART_W, type LessonDraw, range, round1 } from "@/components/lesson/draw";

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
export const lessonArt: LessonDraw = (n, r) => {
  const cols = n <= 4 ? 2 : n <= 9 ? 3 : 4;
  const rows = Math.ceil(n / cols);
  const size = Math.min(ART_W / cols, ART_H / rows, 200) - 8;
  const [x0, y0] = [ART_W - cols * (size + 8), (ART_H - rows * (size + 8)) / 2 + 4];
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
          transform={`translate(${round1(x0 + c * (size + 8))} ${round1(y0 + l * (size + 8))}) scale(${round1(size) / 100})`}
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
