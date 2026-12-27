import type { ReactNode } from "react";
import { type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { between } from "@/components/lesson/seed";

/** Placa: cada etapa é uma trilha que sai do chip e termina numa via. */
export const lessonArt: LessonDraw = (n, r) => {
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
      d = `M352 ${round1(y)} H${round1(turn)} l${-Math.abs(rise)} ${rise} H${round1(x + 10)}`;
      pin = <rect className="metal" x="344" y={round1(y - 4)} width="16" height="8" />;
    } else {
      const k = i - left;
      const x0 = 384 + k * 30;
      const y = 388 + k * 26;
      const x = between(r, 120, 220) + (k % 2) * 60;
      end = [x, y];
      d = `M${x0} 298 V${y - 22} l-22 22 H${round1(x + 10)}`;
      pin = <rect className="metal" x={x0 - 4} y="290" width="8" height="16" />;
    }
    return (
      <>
        <path className="line" d={d} />
        <path className="line pulse" d={d} pathLength="100" />
        {pin}
        <circle className="dot" cx={round1(end[0])} cy={round1(end[1])} r="10" />
        <circle className="hole" cx={round1(end[0])} cy={round1(end[1])} r="4" />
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
