// Toda tela de toda área abre. Um caso por área: com 20 roadmaps, um laço só passaria do tempo do teste.
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { areaHref } from "@/application/routing/hashRoute";
import { AREAS } from "@/content";
import { AREA_VIEW_IDS } from "@/domain/content";
import { renderApp } from "@/test/site";

async function go(hash: string) {
  await act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}
/** Abre o site e confere cada tela: um título só, o da tela, na área certa e sem erro no console. */
async function visit(screens: { hash: string; title: string; area?: string }[]) {
  const errors = vi.spyOn(console, "error");
  renderApp();
  await waitFor(() => expect(document.documentElement.dataset.hydrated).toBe("true"));
  for (const s of screens) {
    await go(s.hash);
    const h1s = screen.getAllByRole("heading", { level: 1 });
    expect(h1s, s.hash).toHaveLength(1);
    expect(h1s[0], s.hash).toHaveTextContent(s.title);
    expect(document.documentElement.dataset.area, s.hash).toBe(s.area);
  }
  expect(errors).not.toHaveBeenCalled();
}

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

it("escolha e Sobre abrem sem erro", () =>
  visit([
    { hash: "#inicio", title: "Escolha seu roadmap" },
    { hash: "#sobre", title: "Sobre e como usar" },
  ]));

it("Voltar da área para a escolha põe o foco no cartão aberto, mesmo com a tela refeita", async () => {
  const user = userEvent.setup();
  renderApp();
  await go("#familia-maquinas");
  const link = () => document.querySelector('article[data-area="linux"] a') as HTMLElement;
  const before = link();
  await user.click(before);
  await waitFor(() => expect(document.documentElement.dataset.area).toBe("linux"));
  expect(before.isConnected).toBe(false);
  await act(async () => window.history.back());
  await waitFor(() => expect(link()).toHaveFocus());
});

describe.each(AREAS.map((a) => [a.area.id, a] as const))("%s", (id, { area, phases }) => {
  it("as sete telas abrem sem erro, com um único h1", async () => {
    expect(AREA_VIEW_IDS).toHaveLength(7);
    await visit(
      AREA_VIEW_IDS.map((v) => ({
        hash: areaHref(id, v),
        title: v === "inicio" ? area.headline : area.tabs[v].title,
        area: id,
      })),
    );
  });

  it("mapa próprio: uma estação por fase, com desenho, e um personagem só", async () => {
    renderApp();
    await go(areaHref(id, "roadmap"));
    const map = document.querySelector(".map") as HTMLElement;
    expect(map).toHaveAttribute("data-scene", id);
    const nav = within(map).getByRole("navigation", { name: area.labels.timeline });
    expect(within(nav).getAllByRole("button")).toHaveLength(phases.length);
    for (const art of Array.from(map.querySelectorAll(".station-art")))
      expect(art.childElementCount).toBeGreaterThan(0);
    expect(map.querySelectorAll(".companion")).toHaveLength(1);
  });
});
