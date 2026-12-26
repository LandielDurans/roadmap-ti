import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Statement, splitStatement } from "./Statement";

describe("enunciado", () => {
  it("texto simples continua um parágrafo", () => {
    expect(splitStatement("Some os valores - inclusive os negativos.")).toEqual([
      { kind: "p", lines: ["Some os valores - inclusive os negativos."] },
    ]);
  });

  it("separa parágrafos, lista e lista numerada, sem perder a ordem", () => {
    expect(
      splitStatement("Conserte:\n1. o contraste\n2. a hora\n\nMude só o CSS.\n- um\n- dois"),
    ).toEqual([
      { kind: "p", lines: ["Conserte:"] },
      { kind: "ol", lines: ["o contraste", "a hora"] },
      { kind: "p", lines: ["Mude só o CSS."] },
      { kind: "ul", lines: ["um", "dois"] },
    ]);
  });

  it("mostra itens com código", () => {
    render(<Statement text={"Faça:\n- mude `.hoje`\n- salve"} />);
    expect(screen.getAllByRole("listitem").map((li) => li.textContent)).toEqual([
      "mude .hoje",
      "salve",
    ]);
  });
});
