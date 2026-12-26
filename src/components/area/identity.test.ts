import { describe, expect, it } from "vitest";
import { AREAS } from "@/content";
import type { AreaId } from "@/domain/ids";
import { VISUALS } from "@/test/visuals";
import { compactLabel, groupByLayer, phaseLayer, projectCode, splitTabLabel } from "./identity";

describe("camadas de fases", () => {
  const phasesOf = (id: AreaId) => AREAS.find((a) => a.area.id === id)?.phases ?? [];
  const layersOf = (id: AreaId) => VISUALS.find(([area]) => area === id)?.[1].layers;

  it("IA: três camadas, e cada fase em uma só, na ordem", () => {
    const phases = phasesOf("ia");
    const groups = groupByLayer(layersOf("ia"), phases);
    expect(groups.map((g) => [g.layer?.title, g.phases[0]?.order, g.phases.at(-1)?.order])).toEqual(
      [
        ["Usar", 0, 3],
        ["Construir", 4, 10],
        ["Modelos por dentro", 11, 13],
      ],
    );
    expect(groups.flatMap((g) => g.phases)).toEqual(phases);
  });

  it("em toda área: nenhuma fase some, e camada declarada cobre todas as fases sem se cruzar", () => {
    for (const [id, { layers }] of VISUALS) {
      const phases = phasesOf(id);
      const groups = groupByLayer(layers, phases);
      expect(
        groups.flatMap((g) => g.phases),
        id,
      ).toEqual(phases);
      expect(
        groups.map((g) => g.layer),
        id,
      ).toEqual(layers ?? [null]);
    }
  });

  it("fase fora das camadas não some da lista", () => {
    const extra = { ...(phasesOf("ia")[0] as (typeof AREAS)[number]["phases"][number]), order: 14 };
    expect(phaseLayer(layersOf("ia"), extra)).toBeNull();
    expect(groupByLayer(layersOf("ia"), [...phasesOf("ia"), extra]).at(-1)?.phases).toEqual([
      extra,
    ]);
  });
});

describe("compactLabel", () => {
  it("cabe numa coluna de celular em todas as áreas", () => {
    const labels = AREAS.map((a) => compactLabel(a.area));
    expect(labels.slice(0, 6)).toEqual([
      "Hardware",
      "Back-end",
      "Front-end",
      "IA",
      "Ciber",
      "Linux",
    ]);
    for (const l of labels) expect(l.length).toBeLessThanOrEqual(9);
  });
});

describe("título curto da fase", () => {
  it("cabe em duas linhas curtas, sem repetir na mesma área", () => {
    for (const { area, phases } of AREAS) {
      const titles = phases.map((p) => p.short);
      expect(new Set(titles).size, area.id).toBe(titles.length);
      for (const t of titles) {
        expect(t.trim(), area.id).not.toBe("");
        expect(t.length, `${area.id}: ${t}`).toBeLessThanOrEqual(25);
      }
    }
  });
});

describe("projectCode", () => {
  it("mostra só o código curto", () => {
    expect(projectCode({ id: "be-p01-cli-de-financas", order: 1 })).toBe("P01");
    expect(projectCode({ id: "cs-p12-exercicio", order: 12 })).toBe("P12");
    expect(projectCode({ id: "p07", order: 7 })).toBe("P07");
  });
  it("sem código no id, usa a ordem", () => {
    expect(projectCode({ id: "placa-propria", order: 3 })).toBe("P03");
  });
});

describe("splitTabLabel", () => {
  it("separa a explicação entre parênteses", () => {
    expect(splitTabLabel("Console (início)")).toEqual({ name: "Console", hint: "início" });
    expect(splitTabLabel("Carreira & Entrevistas")).toEqual({
      name: "Carreira & Entrevistas",
      hint: null,
    });
  });
});
