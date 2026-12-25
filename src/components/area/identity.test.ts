import { describe, expect, it } from "vitest";
import { AREAS } from "@/content";
import { AREA_IDS } from "@/domain/ids";
import { compactLabel, groupByLayer, phaseLayer, projectCode, splitTabLabel } from "./identity";

describe("camadas de fases", () => {
  const phasesOf = (id: string) => AREAS.find((a) => a.area.id === id)?.phases ?? [];

  it("IA: três camadas, e cada fase em uma só, na ordem", () => {
    const phases = phasesOf("ia");
    const groups = groupByLayer("ia", phases);
    expect(groups.map((g) => [g.layer?.title, g.phases[0]?.order, g.phases.at(-1)?.order])).toEqual(
      [
        ["Usar", 0, 3],
        ["Construir", 4, 10],
        ["Modelos por dentro", 11, 13],
      ],
    );
    expect(groups.flatMap((g) => g.phases)).toEqual(phases);
  });

  it("as outras áreas ficam num grupo só, sem camada", () => {
    for (const id of AREA_IDS.filter((a) => a !== "ia")) {
      const groups = groupByLayer(id, phasesOf(id));
      expect(groups, id).toHaveLength(1);
      expect(groups[0]?.layer, id).toBeNull();
    }
  });

  it("fase fora das camadas não some da lista", () => {
    const extra = { ...(phasesOf("ia")[0] as (typeof AREAS)[number]["phases"][number]), order: 14 };
    expect(phaseLayer("ia", extra)).toBeNull();
    expect(groupByLayer("ia", [...phasesOf("ia"), extra]).at(-1)?.phases).toEqual([extra]);
  });
});

describe("compactLabel", () => {
  it("cabe numa coluna de celular em todas as áreas", () => {
    const labels = AREAS.map((a) => compactLabel(a.area));
    expect(labels).toEqual(["Hardware", "Back-end", "Front-end", "IA", "Ciber", "Linux"]);
    for (const l of labels) expect(l.length).toBeLessThanOrEqual(9);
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
