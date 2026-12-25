import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Companion } from "./Companion";
import { COMPANIONS } from "./companions";

const AREAS = ["hardware", "backend", "frontend", "ia", "ciber", "linux"];
const art = (area: string, mood?: "parado" | "andando" | "comemora") => {
  const { container, unmount } = render(<Companion area={area} mood={mood} />);
  const svg = container.querySelector("svg.companion") as SVGElement;
  const html = Array.from(svg.children, (c) => c.outerHTML).join("");
  expect(svg).toHaveAttribute("aria-hidden", "true");
  unmount();
  return html;
};

describe("Companion", () => {
  it("um personagem por área, incluindo a de Linux, todos diferentes", () => {
    expect(Object.keys(COMPANIONS).sort()).toEqual([...AREAS].sort());
    expect(new Set(AREAS.map((a) => art(a))).size).toBe(AREAS.length);
  });

  it("comemorar muda o desenho, e não só o movimento", () => {
    for (const a of AREAS) expect(art(a, "comemora"), a).not.toBe(art(a, "parado"));
  });
});
