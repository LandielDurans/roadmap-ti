// Geometria do diagrama de fluxo: em que coluna cada nó fica e por onde passa cada seta.
import type { Diagram } from "@/domain/lesson";

export type Flow = Extract<Diagram, { type: "fluxo" }>;
export type FlowNode = Flow["nodes"][number];
export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

/** Nós por posição no caminho (o mais longo até ele). Seta que volta não empurra ninguém. */
export function rankNodes(flow: Flow): FlowNode[][] {
  const out = new Map<string, string[]>(flow.nodes.map((n) => [n.id, []]));
  for (const e of flow.edges) out.get(e.from)?.push(e.to);
  const back = new Set<string>();
  const seen = new Map<string, "aberto" | "fechado">();
  const visit = (id: string) => {
    seen.set(id, "aberto");
    for (const to of out.get(id) ?? []) {
      if (seen.get(to) === "aberto") back.add(`${id}>${to}`);
      else if (!seen.has(to)) visit(to);
    }
    seen.set(id, "fechado");
  };
  for (const n of flow.nodes) if (!seen.has(n.id)) visit(n.id);

  const rank = new Map(flow.nodes.map((n) => [n.id, 0]));
  // Sem ciclos, repetir uma vez por nó basta para o caminho mais longo se propagar.
  for (const _ of flow.nodes)
    for (const e of flow.edges)
      if (!back.has(`${e.from}>${e.to}`))
        rank.set(e.to, Math.max(rank.get(e.to) ?? 0, (rank.get(e.from) ?? 0) + 1));

  const ranks: FlowNode[][] = [];
  for (const n of flow.nodes) {
    const r = rank.get(n.id) ?? 0;
    while (ranks.length <= r) ranks.push([]);
    ranks[r]?.push(n);
  }
  return ranks;
}

export type Lane = "direta" | "antes" | "depois";

/** Vizinhos ligam direto; seta que pula ou volta dá a volta por fora, em lados opostos. */
export function laneOf(fromRank: number, toRank: number): Lane {
  if (toRank === fromRank + 1) return "direta";
  return toRank > fromRank ? "antes" : "depois";
}

export interface EdgePath {
  d: string;
  /** Ponta da seta e direção, em graus (0 aponta para a direita). */
  tip: { x: number; y: number; angle: number };
  label: { x: number; y: number };
}

/** Distância entre o nó e o ponto em que as ligações com nome se separam. */
export const TRUNK = 18;

const n1 = (v: number) => Math.round(v * 10) / 10;
type Point = readonly [number, number];

/** Linha quebrada com cantos arredondados. */
function rounded(points: readonly Point[], radius: number): string {
  let d = "";
  for (const [i, p] of points.entries()) {
    const [prev, next] = [points[i - 1], points[i + 1]];
    if (!prev || !next) {
      d += `${prev ? " L" : "M"}${n1(p[0])} ${n1(p[1])}`;
      continue;
    }
    const near = (q: Point): Point => {
      const size = Math.hypot(q[0] - p[0], q[1] - p[1]);
      const k = size === 0 ? 0 : Math.min(radius, size / 2) / size;
      return [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
    };
    const [a, b] = [near(prev), near(next)];
    d += ` L${n1(a[0])} ${n1(a[1])} Q${n1(p[0])} ${n1(p[1])} ${n1(b[0])} ${n1(b[1])}`;
  }
  return d;
}

export interface EdgeOptions {
  /** Com nome nas setas, o traço vira cotovelo: sobra um trecho reto para o texto. */
  elbow?: boolean;
  /** Várias setas com nome chegam ao mesmo nó: a dobra fica perto dele, e o nome, perto da saída. */
  merge?: boolean;
  /** Há um vizinho entre o nó e a faixa de fora: o traço contorna em vez de atravessar. */
  blocked?: { from: boolean; to: boolean };
}

export function edgePath(
  a: Box,
  b: Box,
  horizontal: boolean,
  lane: Lane,
  size: { w: number; h: number },
  { elbow = false, merge = false, blocked = { from: false, to: false } }: EdgeOptions = {},
): EdgePath {
  // Calcula como se fosse horizontal; na vertical, troca os eixos no fim.
  const flip = (r: Box): Box => (horizontal ? r : { x: r.y, y: r.x, w: r.h, h: r.w });
  const [s, t] = [flip(a), flip(b)];
  const at = (x: number, y: number): Point => (horizontal ? [x, y] : [y, x]);
  const place = (x: number, y: number) => (horizontal ? { x, y } : { x: y, y: x });
  /** Ponta que entra pelo começo do nó, no sentido da leitura. */
  const enter = (y: number) => ({ ...place(t.x - 3, y), angle: horizontal ? 0 : 90 });

  if (lane === "direta") {
    const [x1, y1] = [s.x + s.w, s.y + s.h / 2];
    const [x2, y2] = [t.x - 9, t.y + t.h / 2];
    const mid = (x1 + x2) / 2;
    if (elbow) {
      const trunk = merge ? x2 - TRUNK : x1 + TRUNK;
      const points =
        Math.abs(y2 - y1) < 2
          ? [at(x1, y2), at(x2, y2)]
          : [at(x1, y1), at(trunk, y1), at(trunk, y2), at(x2, y2)];
      return {
        d: rounded(points, 10),
        tip: enter(y2),
        label: merge ? place((x1 + trunk) / 2, y1) : place((trunk + x2) / 2, y2),
      };
    }
    return {
      d: `M${at(x1, y1).map(n1).join(" ")} C${[at(mid, y1), at(mid, y2), at(x2, y2)]
        .map((p) => p.map(n1).join(" "))
        .join(" ")}`,
      tip: enter(y2),
      label: place(mid, (y1 + y2) / 2),
    };
  }

  const before = lane === "antes";
  const out = before ? 12 : (horizontal ? size.h : size.w) - 12;
  const edge = (r: Box) => (before ? r.y : r.y + r.h);
  // A saída fica um pouco fora do centro, onde passam as setas diretas.
  const start: Point[] = blocked.from
    ? [at(s.x + s.w, s.y + s.h * 0.7), at(s.x + s.w + 14, s.y + s.h * 0.7), at(s.x + s.w + 14, out)]
    : [at(s.x + s.w / 2, edge(s)), at(s.x + s.w / 2, out)];
  const x2 = t.x + t.w / 2 + (before ? -10 : 10);
  const y2 = t.y + t.h * 0.3;
  const inward = before ? -1 : 1;
  const end: Point[] = blocked.to
    ? [at(t.x - 20, out), at(t.x - 20, y2), at(t.x - 9, y2)]
    : [at(x2, out), at(x2, edge(t) + inward * 9)];
  const from = blocked.from ? s.x + s.w + 14 : s.x + s.w / 2;
  return {
    d: rounded([...start, ...end], 14),
    tip: blocked.to
      ? enter(y2)
      : {
          ...place(x2, edge(t) + inward * 3),
          angle: horizontal ? (before ? 90 : -90) : before ? 0 : 180,
        },
    label: place((from + (blocked.to ? t.x - 20 : x2)) / 2, out),
  };
}

/** Setas diretas que se juntam num nó, cada uma saindo sozinha do seu. */
export function mergingEdges(flow: Flow, lanes: readonly Lane[]): boolean[] {
  const direct = flow.edges.filter((_, i) => lanes[i] === "direta");
  return flow.edges.map(
    (e, i) =>
      lanes[i] === "direta" &&
      direct.filter((x) => x.to === e.to).length > 1 &&
      direct.filter((x) => x.from === e.from).length === 1,
  );
}

/** Menor largura em que o nome de um nó ainda se lê ao lado dos vizinhos. */
const NODE_MIN = 92;
/** Fileira que não cabe na tela, nem na vertical: o fluxo vira lista. */
export function flowFits(
  ranks: readonly (readonly unknown[])[],
  lanes: readonly Lane[],
  width: number,
) {
  const widest = Math.max(...ranks.map((r) => r.length));
  const sides = 44 * (Number(lanes.includes("antes")) + Number(lanes.includes("depois")));
  return width >= widest * NODE_MIN + (widest - 1) * 12 + sides;
}

/** Na vertical, o nome da faixa de fora só cabe na altura dos vãos entre os nós. */
export function nearestGap(
  y: number,
  ranks: readonly (readonly { id: string }[])[],
  boxes: ReadonlyMap<string, Box>,
): number {
  const spans = ranks.map((r) => {
    const own = r.flatMap((n) => boxes.get(n.id) ?? []);
    return {
      top: Math.min(...own.map((b) => b.y)),
      end: Math.max(...own.map((b) => b.y + b.h)),
    };
  });
  const gaps = spans.slice(1).map((s, i) => ((spans[i]?.end ?? s.top) + s.top) / 2);
  return gaps.reduce((best, g) => (Math.abs(g - y) < Math.abs(best - y) ? g : best), gaps[0] ?? y);
}
