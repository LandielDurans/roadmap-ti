import { ART_H, ART_W, type LessonDraw, range, round1 } from "@/components/lesson/draw";
import { between } from "@/components/lesson/seed";

/** Grafo: a rota das etapas passa por uma vizinhança de nós pequenos. */
export const lessonArt: LessonDraw = (n, r) => {
  const route = range(n).map((i): [number, number] => {
    const t = n === 1 ? 0.5 : i / (n - 1);
    return [70 + t * 500, 250 + Math.sin(t * 5 + r() * 0.8) * 120 + between(r, -34, 34)];
  });
  const near = (a: readonly [number, number], b: readonly [number, number]) =>
    Math.hypot(a[0] - b[0], a[1] - b[1]);
  const small: [number, number][] = [];
  for (let k = 0; k < 260 && small.length < 34; k++) {
    const p: [number, number] = [between(r, 16, ART_W - 16), between(r, 16, ART_H - 16)];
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
          <path
            key={key}
            className="ghost"
            d={`M${round1(p[0])} ${round1(p[1])} L${round1(q[0])} ${round1(q[1])}`}
          />
        ))}
        {small.map((p) => (
          <circle key={`${p[0]}`} className="speck" cx={round1(p[0])} cy={round1(p[1])} r="4" />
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
              d={`M${round1(a[0])} ${round1(a[1])} C${round1(mid)} ${round1(a[1])} ${round1(mid)} ${round1(p[1])} ${round1(p[0])} ${round1(p[1])}`}
            />
          ) : null}
          <circle className="halo" cx={round1(p[0])} cy={round1(p[1])} r="24" />
          <circle className="dot" cx={round1(p[0])} cy={round1(p[1])} r="12" />
        </>
      );
    }),
  };
};
