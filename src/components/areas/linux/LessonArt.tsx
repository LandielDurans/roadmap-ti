import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { between } from "@/components/lesson/seed";

/** Travessia: placas de gelo que diminuem até o horizonte, sob a aurora. */
export const lessonArt: LessonDraw = (n, r) => {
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
    const shape = (dy: number) =>
      edge.map(([px, py]) => `${round1(px)},${round1(py + dy)}`).join(" ");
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
