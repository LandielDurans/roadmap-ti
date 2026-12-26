// Geometria da trilha: em que altura fica cada cartão e por onde passam os fios. Pura e em pixels da
// tela. Etapa é coluna; fio é uma linha contínua que desce pelos cartões da trilha dela, sai por baixo
// do último e segue para a próxima etapa. Onde a trilha não tem tópico, o fio passa entre os cartões.
import type { TrailLink, TrailStage, TrailThread } from "@/application/trail/trail";
import type { Path, Pt, Step } from "@/components/map/geometry";

/** Do começo da coluna até o fio: dentro cabe a volta das ligações da mesma etapa. */
export const INSET = 28;
/** Altura do nome da trilha, escrito onde o fio começa. */
export const NAME = 26;
/** Raio da marca do tópico. */
export const BEAD = 11;
/** Altura de um cartão que ainda não foi medido. */
export const CARD = 56;

/** Entre dois cartões do mesmo fio. */
const GAP = 8;
/** Entre um fio e o vizinho. */
const GROUP = 18;
/** Faixa livre para um fio que passa, ou que sai por baixo do último cartão. */
const LANE = 16;
/** Raio da curva do fio ao sair do último cartão. */
const TURN = 12;

export interface Columns {
  /** De uma etapa até a seguinte. */
  pitch: number;
  card: number;
}

/** Celular: uma etapa por vez, com a ponta da próxima à vista. Telas largas: três etapas e meia. */
export function columnsFor(width: number): Columns {
  if (width < 560) return { pitch: width - 16, card: width - 16 - 38 };
  const pitch = Math.round(Math.min(312, Math.max(268, width / 3.5)));
  return { pitch, card: pitch - 56 };
}

export interface CardBox {
  /** Centro da marca. */
  x: number;
  y: number;
  top: number;
  height: number;
  /** Espaço entre o cartão anterior (ou o topo da etapa) e este. */
  space: number;
  /** O fio começa aqui: o nome da trilha vai em cima. */
  named: boolean;
}

export interface TrailLayout extends Columns {
  width: number;
  height: number;
  cards: ReadonlyMap<string, CardBox>;
  threads: { id: string; path: Path }[];
}

interface Group {
  thread: string;
  nodes: string[];
  named: boolean;
  /** O fio segue para outra etapa. */
  goesOn: boolean;
}

/** Por onde o fio passa numa etapa: pelos cartões, ou reto numa faixa entre eles. */
type Crossing = { nodes: string[]; out: number | null } | { lane: number };

function groupsOf(stages: readonly TrailStage[], threads: readonly TrailThread[]): Group[][] {
  const groups: Group[][] = stages.map(() => []);
  for (const t of threads)
    t.stages.forEach((stage, i) => {
      const own = new Set(t.nodes);
      groups[stage]?.push({
        thread: t.id,
        nodes: (stages[stage]?.nodes ?? []).filter((id) => own.has(id)),
        named: i === 0,
        goesOn: i < t.stages.length - 1,
      });
    });
  // Na etapa, os grupos ficam na ordem de leitura, não na ordem das trilhas.
  stages.forEach((s, i) => {
    groups[i]?.sort(
      (a, b) => s.nodes.indexOf(a.nodes[0] ?? "") - s.nodes.indexOf(b.nodes[0] ?? ""),
    );
  });
  return groups;
}

export interface LayoutInput extends Columns {
  stages: readonly TrailStage[];
  threads: readonly TrailThread[];
  /** Altura medida de cada cartão. */
  heights: ReadonlyMap<string, number>;
}

/** Empilha uma etapa. `passing[k]` são os fios que passam antes do grupo `k` (o último: depois de todos). */
function stack(
  groups: readonly Group[],
  passing: readonly (readonly string[])[],
  x: number,
  heights: ReadonlyMap<string, number>,
) {
  const cards = new Map<string, CardBox>();
  const crossings = new Map<string, Crossing>();
  /** Altura em que um fio pode passar antes de cada grupo e depois do último. */
  const openings: number[] = [];
  let y = 0;
  let below = 0;
  const pass = (list: readonly string[] = []) => {
    if (list.length > 0 && y > 0) y += GROUP - GAP;
    openings.push(y + LANE / 2);
    for (const id of list) {
      crossings.set(id, { lane: y + LANE / 2 });
      y += LANE;
    }
  };
  groups.forEach((g, k) => {
    pass(passing[k]);
    if (y > 0) y += GROUP;
    if (g.named) y += NAME;
    g.nodes.forEach((id, i) => {
      if (i > 0) y += GAP;
      const height = heights.get(id) ?? CARD;
      const named = g.named && i === 0;
      const space = y - below - (named ? NAME : 0);
      cards.set(id, { x, y: y + height / 2, top: y, height, space, named });
      y += height;
      below = y;
    });
    const out = g.goesOn ? y + LANE - 2 : null;
    if (out !== null) y = out;
    crossings.set(g.thread, { nodes: g.nodes, out });
  });
  pass(passing[groups.length]);
  return { cards, crossings, openings, height: y };
}

/** Curva deitada: sai e chega na horizontal. */
function sway(from: Pt, to: Pt, pull = 0.55): Step {
  const dx = (to.x - from.x) * pull;
  return { c1: { x: from.x + dx, y: from.y }, c2: { x: to.x - dx, y: to.y }, to };
}

/**
 * Uma abertura por etapa, da saída `start` à chegada `end`, com a menor soma dos desníveis ao quadrado:
 * dois degraus pequenos valem mais que um salto.
 */
export function smoothest(
  start: number,
  end: number,
  openings: readonly (readonly number[])[],
): number[] {
  let routes = [{ y: start, cost: 0, picks: [] as number[] }];
  const reach = (y: number) =>
    routes
      .map((r) => ({ ...r, cost: r.cost + (y - r.y) ** 2 }))
      .reduce((a, b) => (b.cost < a.cost ? b : a));
  for (const column of openings)
    routes = column.map((y, k) => {
      const best = reach(y);
      return { y, cost: best.cost, picks: [...best.picks, k] };
    });
  return reach(end).picks;
}

export function layoutTrail({ stages, threads, heights, pitch, card }: LayoutInput): TrailLayout {
  const groups = groupsOf(stages, threads);
  const x = (stage: number) => stage * pitch + INSET;
  const draw = (passing: string[][][]) =>
    groups.map((g, i) => stack(g, passing[i] ?? [], x(i), heights));

  // Primeiro só os cartões. Depois cada fio que atravessa etapas sem tópico escolhe por onde passar em
  // cada uma, do jeito que menos sobe e desce no caminho todo.
  const rough = draw([]);
  const wishes = groups.map((g) =>
    Array.from({ length: g.length + 1 }, (): { id: string; y: number }[] => []),
  );
  for (const t of threads)
    t.stages.slice(1).forEach((to, i) => {
      const from = t.stages[i] as number;
      const crossing = rough[from]?.crossings.get(t.id);
      const start = crossing && "nodes" in crossing ? (crossing.out ?? 0) : 0;
      const first = stages[to]?.nodes.find((id) => t.nodes.includes(id)) ?? "";
      const end = rough[to]?.cards.get(first)?.y ?? 0;
      const between = rough.slice(from + 1, to).map((c) => c.openings);
      let y = start;
      smoothest(start, end, between).forEach((k, j) => {
        const opening = between[j]?.[k] ?? 0;
        wishes[from + 1 + j]?.[k]?.push({ id: t.id, y });
        y = opening;
      });
    });
  const columns = draw(
    wishes.map((w) => w.map((list) => list.sort((a, b) => a.y - b.y).map((p) => p.id))),
  );

  const cards = new Map(columns.flatMap((c) => [...c.cards]));
  return {
    pitch,
    card,
    width: stages.length * pitch + INSET,
    height: Math.max(0, ...columns.map((c) => c.height)),
    cards,
    threads: threads.map((t) => {
      const points: Step[] = [];
      let from: Pt | null = null;
      let at: Pt = { x: 0, y: 0 };
      const enter = (p: Pt) => {
        if (from) points.push(sway(at, p));
        else from = p;
        at = p;
      };
      const line = (p: Pt) => {
        points.push({ to: p });
        at = p;
      };
      const last = t.stages.at(-1) ?? 0;
      for (let s = t.stages[0] ?? 0; s <= last; s++) {
        const crossing = columns[s]?.crossings.get(t.id);
        if (!crossing) continue;
        const right = x(s) + card;
        if ("lane" in crossing) {
          enter({ x: x(s), y: crossing.lane });
          line({ x: right, y: crossing.lane });
          continue;
        }
        crossing.nodes.forEach((id, i) => {
          const p = { x: x(s), y: cards.get(id)?.y ?? 0 };
          if (i === 0) enter(p);
          else line(p);
        });
        if (crossing.out === null) continue;
        const { out } = crossing;
        line({ x: x(s), y: out - TURN });
        const turned = { x: x(s) + TURN, y: out };
        points.push({ c1: { x: x(s), y: out - 4 }, c2: { x: x(s) + 4, y: out }, to: turned });
        at = turned;
        line({ x: right, y: out });
      }
      return { id: t.id, path: { from: from ?? { x: 0, y: 0 }, steps: points } };
    }),
  };
}

/** Alturas livres de uma etapa: acima do primeiro cartão, entre os cartões e abaixo do último. */
function gapsAt(layout: TrailLayout, x: number): number[] {
  const own = [...layout.cards.values()].filter((c) => Math.abs(c.x - x) < 1);
  if (own.length === 0) return [0];
  const over = Math.min(...own.map((c) => c.top - (c.named ? NAME : 0))) - GAP / 2;
  const under = own.map((c) => c.top + c.height + GAP / 2);
  return over < 0 ? under : [over, ...under];
}

/**
 * Ligação de pré-requisito. Entre etapas, curvas deitadas que passam pelos vãos das etapas do meio, sem
 * riscar cartão nenhum; na mesma etapa, uma volta à esquerda.
 */
export function linkPath(layout: TrailLayout, link: Pick<TrailLink, "from" | "to">): Path | null {
  const a = layout.cards.get(link.from);
  const b = layout.cards.get(link.to);
  if (!a || !b) return null;
  const to = { x: b.x - BEAD, y: b.y };
  if (a.x !== b.x) {
    const from = { x: a.x + layout.card, y: a.y };
    const steps: Step[] = [];
    let at = from;
    const middle: number[] = [];
    for (let x = a.x + layout.pitch; x < b.x - 1; x += layout.pitch) middle.push(x);
    const gaps = middle.map((x) => gapsAt(layout, x));
    smoothest(from.y, to.y, gaps).forEach((k, i) => {
      const enter = { x: middle[i] ?? 0, y: gaps[i]?.[k] ?? 0 };
      steps.push(sway(at, enter));
      at = { x: enter.x + layout.card, y: enter.y };
      steps.push({ to: at });
    });
    return { from, steps: [...steps, sway(at, to)] };
  }
  const from = { x: a.x - BEAD, y: a.y };
  // Quanto mais longe, mais aberta: as voltas ficam uma dentro da outra.
  const out = a.x - BEAD - Math.min(INSET - BEAD - 2, 8 + Math.abs(b.y - a.y) * 0.03) * (4 / 3);
  return { from, steps: [{ c1: { x: out, y: a.y }, c2: { x: out, y: b.y }, to }] };
}

/** Etapas à vista, dada a rolagem. Conta a que mostra pelo menos um terço do cartão. */
export function stagesInView(
  scroll: number,
  width: number,
  { pitch, card }: Columns,
  count: number,
): { first: number; last: number } {
  const shows = (i: number) => {
    const left = i * pitch + INSET - scroll;
    return left + (card * 2) / 3 >= 0 && left + card / 3 <= width;
  };
  const seen = Array.from({ length: count }, (_, i) => i).filter(shows);
  const first = seen[0] ?? Math.min(count - 1, Math.max(0, Math.round(scroll / pitch)));
  return { first, last: seen.at(-1) ?? first };
}
