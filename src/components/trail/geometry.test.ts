import { describe, expect, it } from "vitest";
import { buildTrail, focusOn, type Trail } from "@/application/trail/trail";
import { type Path, samplePath } from "@/components/map/geometry";
import { AREAS } from "@/content";
import { createDefaultState } from "@/domain/state";
import {
  columnsFor,
  layoutTrail,
  linkPath,
  NAME,
  smoothest,
  stagesInView,
  type TrailLayout,
} from "./geometry";

const app = createDefaultState("2026-12-26T00:00:00.000Z");
/** Telas de 360, 768 e 1440 px, descontadas as margens e o menu. */
const WIDTHS = [328, 720, 1080];
/** Alturas desiguais, como as de títulos de uma a quatro linhas. */
const heightsOf = (trail: Trail) =>
  new Map([...trail.nodes.keys()].map((id, i) => [id, [48, 56, 75, 94][i % 4] as number]));

const cases = AREAS.flatMap((area) => {
  const trail = buildTrail(area, app, () => false);
  return WIDTHS.map((width) => ({
    name: `${area.area.id}, ${width}px`,
    trail,
    layout: layoutTrail({
      stages: trail.stages,
      threads: trail.threads,
      heights: heightsOf(trail),
      ...columnsFor(width),
    }),
  }));
});

/** Pontos por onde o fio passa, com a chegada de cada trecho. */
const knots = (p: Path) => [p.from, ...p.steps.map((s) => s.to)];
/** Cartões que a linha atravessa. */
const crossed = (layout: TrailLayout, path: Path) => {
  // `samplePath` só dá as pontas dos trechos retos, e é no meio deles que a linha cruzaria um cartão.
  const points = samplePath(path, 24).flatMap((p, i, all) => {
    const q = all[i + 1] ?? p;
    return [p, { x: (p.x + q.x) / 2, y: (p.y + q.y) / 2 }];
  });
  return [...layout.cards]
    .filter(([, box]) =>
      points.some(
        (p) =>
          p.x > box.x + 1 &&
          p.x < box.x + layout.card - 1 &&
          p.y > box.top + 1 &&
          p.y < box.top + box.height - 1,
      ),
    )
    .map(([topic]) => topic);
};

describe.each(cases)("trilha de $name", ({ trail, layout }) => {
  it("cartões da mesma etapa não se cobrem, e os vãos somam a posição", () => {
    for (const stage of trail.stages) {
      let bottom = 0;
      for (const id of stage.nodes) {
        const box = layout.cards.get(id);
        if (!box) throw new Error(id);
        expect(box.space, id).toBeGreaterThanOrEqual(0);
        expect(box.top, id).toBeCloseTo(bottom + box.space + (box.named ? NAME : 0));
        bottom = box.top + box.height;
      }
      expect(bottom).toBeLessThanOrEqual(layout.height);
    }
  });

  it("cada fio é uma linha só e passa pela marca de todos os tópicos dele, em ordem", () => {
    expect(layout.threads).toHaveLength(trail.threads.length);
    for (const t of trail.threads) {
      const line = layout.threads.find((l) => l.id === t.id);
      if (!line) throw new Error(t.id);
      const points = knots(line.path);
      let at = -1;
      for (const id of t.nodes) {
        const box = layout.cards.get(id);
        const next = points.findIndex((p, i) => i > at && p.x === box?.x && p.y === box.y);
        expect(next, `${t.id}: ${id}`).toBeGreaterThan(at);
        at = next;
      }
      expect(at, `${t.id}: termina no último tópico`).toBe(points.length - 1);
    }
  });

  it("nenhum fio passa por cima de um cartão: ele corre nos vãos ou na marca", () => {
    const over = layout.threads.flatMap(({ id, path }) =>
      crossed(layout, path).map((topic) => `${id} sobre ${topic}`),
    );
    expect(over).toEqual([]);
  });

  it("nenhuma ligação risca um cartão, por mais etapas que ela atravesse", () => {
    const over = [...trail.nodes.keys()].flatMap((to) =>
      (trail.before.get(to) ?? []).flatMap((from) => {
        const path = linkPath(layout, { from, to });
        return path ? crossed(layout, path).map((c) => `${from} até ${to} sobre ${c}`) : [from];
      }),
    );
    expect(over).toEqual([]);
  });

  it("dois fios não dividem a mesma faixa ao atravessar uma etapa", () => {
    const used = new Set<string>();
    for (const { path } of layout.threads) {
      let from = path.from;
      for (const s of path.steps) {
        const flat = !s.c1 && s.to.y === from.y && s.to.x - from.x > layout.card / 2;
        if (flat) {
          const key = `${Math.floor(from.x / layout.pitch)}: ${Math.round(from.y)}`;
          expect(used.has(key), key).toBe(false);
          used.add(key);
        }
        from = s.to;
      }
    }
  });

  it("tudo cabe no quadro, inclusive as voltas das ligações", () => {
    const outside = (path: Path) =>
      samplePath(path).some((p) => p.x < 0 || p.x > layout.width || p.y < 0 || p.y > layout.height);
    expect(layout.threads.filter((t) => outside(t.path)).map((t) => t.id)).toEqual([]);
    const links = [...trail.nodes.keys()].flatMap((id) => focusOn(trail, id)?.links ?? []);
    expect(links.length).toBeGreaterThan(trail.nodes.size / 2);
    const bad = links.filter((l) => {
      const path = linkPath(layout, l);
      return !path || outside(path);
    });
    expect(bad).toEqual([]);
  });
});

describe("smoothest", () => {
  it("passa pela abertura que menos desvia o fio, olhando o caminho inteiro", () => {
    expect(smoothest(100, 100, [[8, 500]])).toEqual([0]);
    // Olhando só a próxima etapa, a do meio pediria a abertura de cima e o fio subiria à toa.
    expect(smoothest(400, 300, [[520], [10, 540], [0, 280]])).toEqual([0, 1, 1]);
  });
  it("etapas vizinhas não têm o que escolher", () => {
    expect(smoothest(0, 900, [])).toEqual([]);
  });
});

describe("columnsFor", () => {
  it("no celular cabe uma etapa e a ponta da próxima; em telas largas, de duas a quatro", () => {
    const phone = columnsFor(328);
    expect(phone.pitch).toBeLessThan(328);
    expect(phone.pitch).toBeGreaterThan(328 * 0.9);
    expect(720 / columnsFor(720).pitch).toBeGreaterThan(2);
    expect(1080 / columnsFor(1080).pitch).toBeGreaterThan(3);
    expect(1080 / columnsFor(1080).pitch).toBeLessThan(4);
  });
});

describe("stagesInView", () => {
  const wide = columnsFor(1080);
  const phone = columnsFor(328);
  it("conta as etapas que mostram um terço do cartão ou mais", () => {
    expect(stagesInView(0, 1080, wide, 11)).toEqual({ first: 0, last: 3 });
    expect(stagesInView(wide.pitch * 2, 1080, wide, 11)).toEqual({ first: 2, last: 5 });
    expect(stagesInView(phone.pitch * 4, 328, phone, 11)).toEqual({ first: 4, last: 4 });
  });
  it("no meio de um deslize, nunca fica sem etapa", () => {
    for (let x = 0; x <= phone.pitch * 10; x += 7) {
      const { first, last } = stagesInView(x, 328, phone, 11);
      expect(first).toBeGreaterThanOrEqual(0);
      expect(last).toBeLessThan(11);
    }
  });
});
