import { describe, expect, it } from "vitest";
import { CONTENT } from "@/content";
import { areasByName, areasBySubject } from "./areaMatch";

/** Lista fixa: roadmap novo não muda o que estas buscas acham. */
const SIX = ["hardware", "backend", "frontend", "ia", "ciber", "linux"];
const AREAS = CONTENT.areas.filter((a) => SIX.includes(a.area.id));
const byName = (q: string) => areasByName(AREAS, q).map((a) => a.area.id);
const bySubject = (q: string) => areasBySubject(AREAS, q).map((a) => a.area.id);

describe("achar um roadmap", () => {
  it("pelo começo da palavra, e o nome que começa igual vem antes", () => {
    // Back-end e Front-end têm "IA" no nome comprido; "Cibersegurança" e "Linux" não.
    expect(byName("ia")).toEqual(["ia", "backend", "frontend"]);
    expect(byName("IA")).toEqual(byName("ia"));
    // No meio da palavra não vale.
    expect(byName("ware")).toEqual([]);
  });

  it("palavra do slogan e palavra de ligação não são nome", () => {
    // "Cibersegurança: do zero ao nível de Estado" e "Linux: do zero a administrar servidores".
    for (const q of ["estado", "servidor", "zero", "nivel", "do zero"])
      expect(byName(q), q).toEqual([]);
    expect(byName("com")).toEqual([]);
    expect(byName("de")).toEqual([]);
    expect(byName("front-end com ia")).toEqual(["frontend"]);
    // O slogan ainda conta como assunto.
    expect(bySubject("servidores")).toContain("linux");
  });

  it("com ou sem hífen, sem acento, com as palavras em qualquer ordem", () => {
    for (const q of ["front-end", "frontend", "front end", "FRONT"])
      expect(byName(q), q).toEqual(["frontend"]);
    expect(bySubject("maquinas ciber")).toEqual(["ciber"]);
  });

  it("pelo assunto que está nos tópicos, quem tem mais vem antes", () => {
    expect(bySubject("docker")).toContain("backend");
    expect(bySubject("react")[0]).toBe("frontend");
    expect(bySubject("ansible")).toContain("linux");
  });

  it("não repete no assunto quem já saiu pelo nome; vazio e inventado não acham nada", () => {
    expect(bySubject("linux")).not.toContain("linux");
    for (const q of ["", "  ", "-", "zzz"]) expect([...byName(q), ...bySubject(q)], q).toEqual([]);
  });
});
