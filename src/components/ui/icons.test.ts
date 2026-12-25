import { describe, expect, it } from "vitest";
import { AREAS } from "@/content";
import { AREA_VIEW_IDS } from "@/domain/content";
import { ICONS } from "./icons";

// `Icon` cai num círculo quando o nome não existe: sem este teste, o erro passaria despercebido.
describe("ícones citados pelo conteúdo", () => {
  const known = new Set(Object.keys(ICONS));

  it.each(AREAS.map((a) => [a.area.id, a] as const))("%s: todos existem no mapa", (_, a) => {
    const used = [
      a.area.icon,
      ...AREA_VIEW_IDS.map((v) => a.area.tabs[v].icon),
      ...a.tracks.map((t) => t.icon),
    ];
    expect(used.length).toBeGreaterThan(10);
    expect(used.filter((name) => !known.has(name))).toEqual([]);
  });

  it("controle negativo: um nome inventado não está no mapa", () => {
    expect(known.has("nao-existe")).toBe(false);
  });
});
