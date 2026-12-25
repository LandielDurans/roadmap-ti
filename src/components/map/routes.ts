// Formas de ligar duas estações. Cada cena escolhe a sua e os parâmetros dela.
import type { LinkContext, Path, Pt, Step } from "./geometry";

/** Linha quebrada com os cantos cortados a 45 graus, como trilha de placa. */
export function chamfered(points: readonly Pt[], cut: number): Path {
  const steps: Step[] = [];
  for (let i = 1; i < points.length; i++) {
    const p = points[i] as Pt;
    const prev = points[i - 1] as Pt;
    const next = points[i + 1];
    if (!next) {
      steps.push({ to: p });
      continue;
    }
    const before = Math.hypot(p.x - prev.x, p.y - prev.y);
    const after = Math.hypot(next.x - p.x, next.y - p.y);
    const c = Math.min(cut, before / 2, after / 2);
    if (c < 1) {
      steps.push({ to: p });
      continue;
    }
    steps.push({
      to: { x: p.x - ((p.x - prev.x) / before) * c, y: p.y - ((p.y - prev.y) / before) * c },
    });
    steps.push({
      to: { x: p.x + ((next.x - p.x) / after) * c, y: p.y + ((next.y - p.y) / after) * c },
    });
  }
  return { from: points[0] as Pt, steps };
}

/** x da volta para a linha de baixo, perto da borda e longe dos rótulos. */
export const turnX = (ctx: LinkContext, margin: number) =>
  ctx.turn > 0 ? ctx.geometry.width - margin : margin;

/** Trilha de placa: anda reto e muda de linha com um trecho a 45 graus. */
export function traceLink(a: Pt, b: Pt, ctx: LinkContext, margin = 22, cut = 18): Path {
  if (ctx.turn !== 0) {
    const x = turnX(ctx, margin);
    return chamfered([a, { x, y: a.y }, { x, y: b.y }, b], cut);
  }
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const steps: Step[] = [];
  if (ctx.geometry.mode === "coluna") {
    const half = Math.abs(dx) / 2;
    const mid = (a.y + b.y) / 2;
    if (half > 0) {
      steps.push({ to: { x: a.x, y: mid - half } }, { to: { x: b.x, y: mid + half } });
    }
  } else {
    const half = Math.abs(dy) / 2;
    const mid = (a.x + b.x) / 2;
    const s = Math.sign(dx);
    if (half > 0) {
      steps.push({ to: { x: mid - s * half, y: a.y } }, { to: { x: mid + s * half, y: b.y } });
    }
  }
  steps.push({ to: b });
  return { from: a, steps };
}

/** Curva solta. `swell` diz quanto ela se afasta da reta. */
export function curveLink(a: Pt, b: Pt, ctx: LinkContext, swell = 0.5, bulge = 90): Path {
  if (ctx.turn !== 0) {
    const out = turnX(ctx, -bulge / 3);
    return { from: a, steps: [{ c1: { x: out, y: a.y }, c2: { x: out, y: b.y }, to: b }] };
  }
  if (ctx.geometry.mode === "coluna") {
    const dy = (b.y - a.y) * swell;
    return {
      from: a,
      steps: [{ c1: { x: a.x, y: a.y + dy }, c2: { x: b.x, y: b.y - dy }, to: b }],
    };
  }
  const dx = (b.x - a.x) * swell;
  return { from: a, steps: [{ c1: { x: a.x + dx, y: a.y }, c2: { x: b.x - dx, y: b.y }, to: b }] };
}
