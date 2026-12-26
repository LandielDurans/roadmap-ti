import type { CSSProperties } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { between } from "@/components/lesson/seed";

/** Anéis de defesa: concluir uma etapa alinha a abertura e libera o caminho até o núcleo. */
export const lessonArt: LessonDraw = (n, r) => {
  const [cx, cy] = [372, 240];
  const step = Math.min(34, 176 / n);
  const arc = (radius: number, from: number, to: number) => {
    const p = (deg: number) => {
      const a = (deg * Math.PI) / 180;
      return `${round1(cx + radius * Math.cos(a))} ${round1(cy + radius * Math.sin(a))}`;
    };
    return `M${p(from)} A${round1(radius)} ${round1(radius)} 0 ${to - from > 180 ? 1 : 0} 1 ${p(to)}`;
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
        <g key={i} className="ring" style={style} strokeWidth={round1(step * 0.46)}>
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
