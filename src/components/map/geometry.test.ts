import { describe, expect, it } from "vitest";
import { VISUALS } from "@/test/visuals";
import { balanced, buildGeometry, lengthOf, samplePath, splitRows } from "./geometry";

const WIDTHS = [328, 700, 1078];
/** Quantidades reais: áreas de 10 e 11 fases num grupo só e a IA, com 14 em três camadas. */
const GROUPS = [[10], [11], [4, 7, 3]];
const each = (
  fn: (name: string, geo: ReturnType<typeof buildGeometry>, n: number) => void,
  extra: { compact?: boolean; open?: number; bandHeight?: number } = {},
) => {
  for (const [area, { scene }] of VISUALS)
    for (const groups of GROUPS)
      for (const width of WIDTHS) {
        const n = groups.reduce((a, b) => a + b, 0);
        fn(
          `${area}, ${n} fases, ${width}px`,
          buildGeometry({ layout: scene.layout, groups, width, ...extra }),
          n,
        );
      }
};

describe("splitRows", () => {
  it("linhas parelhas, as maiores primeiro, sem uma estação sozinha no fim", () => {
    expect(splitRows(11, 4)).toEqual([4, 4, 3]);
    expect(splitRows(10, 4)).toEqual([4, 3, 3]);
    expect(splitRows(10, 3)).toEqual([3, 3, 2, 2]);
    expect(splitRows(4, 4)).toEqual([4]);
    expect(splitRows(0, 4)).toEqual([]);
  });
});

describe("balanced", () => {
  it("quebra só o que não cabe, e no ponto que deixa as linhas parecidas", () => {
    expect(balanced("Java do zero", 180)).toEqual(["Java do zero"]);
    expect(balanced("Computação e ferramentas", 164)).toEqual(["Computação e", "ferramentas"]);
    expect(balanced("Cibersegurança", 20)).toEqual(["Cibersegurança"]);
  });
});

describe("buildGeometry", () => {
  it("toda estação cabe na largura e a rota liga cada uma à seguinte", () => {
    for (const compact of [false, true])
      each(
        (name, geo, n) => {
          expect(geo.points, name).toHaveLength(n);
          expect(geo.links, name).toHaveLength(n - 1);
          for (const p of geo.points) {
            expect(p.x - geo.size / 2, name).toBeGreaterThanOrEqual(0);
            expect(p.x + geo.size / 2, name).toBeLessThanOrEqual(geo.width);
            expect(p.y + geo.size / 2, name).toBeLessThanOrEqual(geo.height);
          }
          for (const l of geo.links) {
            const pts = samplePath(l);
            expect(lengthOf(pts), name).toBeGreaterThan(0);
            for (const p of pts) {
              expect(p.x, name).toBeGreaterThanOrEqual(0);
              expect(p.x, name).toBeLessThanOrEqual(geo.width);
            }
          }
        },
        { compact },
      );
  });

  it("alvo de toque de pelo menos 44px, e nenhuma estação em cima da outra", () => {
    for (const compact of [false, true])
      each(
        (name, geo) => {
          expect(geo.size, name).toBeGreaterThanOrEqual(44);
          if (geo.mode !== "coluna") expect(geo.cell, name).toBeGreaterThanOrEqual(44);
          geo.points.forEach((a, i) => {
            geo.points.slice(i + 1).forEach((b, k) => {
              if (geo.rowOf[i] === geo.rowOf[i + 1 + k])
                expect(Math.abs(a.x - b.x), name).toBeGreaterThanOrEqual(geo.cell);
              else expect(Math.abs(a.y - b.y), name).toBeGreaterThanOrEqual(geo.size * 0.9);
            });
          });
        },
        { compact },
      );
  });

  it("abrir uma estação abre espaço logo abaixo da linha dela e empurra só o que vem depois", () => {
    each(
      (name, geo) => {
        const layout = VISUALS.find(([area]) => name.startsWith(`${area},`))?.[1].scene.layout;
        if (!layout || !geo.band) throw new Error(name);
        const { band } = geo;
        const closed = buildGeometry({
          layout,
          groups: GROUPS.find((g) => g.reduce((a, b) => a + b, 0) === geo.points.length) ?? [],
          width: geo.width,
        });
        expect(band.row, name).toBe(geo.rowOf[5]);
        geo.points.forEach((p, i) => {
          const before = closed.points[i];
          if ((geo.rowOf[i] ?? 0) <= band.row) {
            expect(p, name).toEqual(before);
            expect(p.y, name).toBeLessThan(band.top);
          } else {
            expect(p.y - (before?.y ?? 0), name).toBeGreaterThanOrEqual(300);
            expect(p.y - geo.size / 2, name).toBeGreaterThan(band.top + 300 - geo.size / 2);
          }
        });
      },
      { open: 5, bandHeight: 300 },
    );
  });
});
