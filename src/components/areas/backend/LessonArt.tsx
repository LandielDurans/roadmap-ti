import { ART_H, type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { between } from "@/components/lesson/seed";

/** Rastro de uma requisição: cada etapa é um trecho, com começo e duração. */
export const lessonArt: LessonDraw = (n, r) => {
  const row = Math.min(58, 400 / n);
  const top = (ART_H - row * n) / 2;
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
              d={`M${round1(parent.x + 7)} ${round1(parent.y + height)} V${round1(b.y + height / 2)} H${round1(b.x)}`}
            />
          ) : null}
          <rect
            className="fill"
            x={round1(b.x)}
            y={round1(b.y)}
            width={round1(b.w)}
            height={round1(height)}
            rx="3"
          />
          <rect
            className="edge"
            x={round1(b.x)}
            y={round1(b.y)}
            width="5"
            height={round1(height)}
            rx="2"
          />
        </>
      );
    }),
  };
};
