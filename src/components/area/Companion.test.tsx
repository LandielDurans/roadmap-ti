import { render } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { AREAS } from "@/content";
import type { AreaId } from "@/domain/ids";
import { Companion } from "./Companion";
import type { CompanionMood } from "./visual";

const PUBLISHED = AREAS.map((a) => a.area.id);
const art = (area: AreaId, mood?: CompanionMood) => {
  const { container, unmount } = render(<Companion area={area} mood={mood} />);
  const svg = container.querySelector("svg.companion") as SVGElement;
  const html = Array.from(svg.children, (c) => c.outerHTML).join("");
  expect(svg).toHaveAttribute("aria-hidden", "true");
  unmount();
  return html;
};

describe("Companion", () => {
  it("um personagem por área publicada, todos diferentes", () => {
    const drawings = PUBLISHED.map((a) => art(a));
    for (const [i, html] of drawings.entries()) expect(html, PUBLISHED[i]).not.toBe("");
    expect(new Set(drawings).size).toBe(PUBLISHED.length);
  });

  it("comemorar muda o desenho, e não só o movimento", () => {
    for (const a of PUBLISHED) expect(art(a, "comemora"), a).not.toBe(art(a, "parado"));
  });
});
