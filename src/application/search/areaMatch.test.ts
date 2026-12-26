import { describe, expect, it } from "vitest";
import { CONTENT } from "@/content";
import { areasByName, areasBySubject } from "./areaMatch";

const AREAS = CONTENT.areas;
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
