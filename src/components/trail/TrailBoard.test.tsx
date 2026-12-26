import { act, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { areaHref } from "@/application/routing/hashRoute";
import { App } from "@/components/App";
import { AREAS } from "@/content";
import type { AreaId } from "@/domain/ids";
import { createDefaultState, STORAGE_KEY_V2 } from "@/domain/state";

async function open(area: AreaId, done: string[] = []) {
  const now = "2026-12-26T00:00:00.000Z";
  const topics = Object.fromEntries(
    done.map((id) => [id, { status: "done", checked: [], notes: "", updatedAt: now }]),
  );
  localStorage.setItem(STORAGE_KEY_V2, JSON.stringify({ ...createDefaultState(now), topics }));
  render(<App />);
  await act(async () => {
    window.location.hash = areaHref(area, "trilhas");
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}
const card = (id: string) => {
  const el = document.querySelector<HTMLElement>(`.trilha-card[data-topic="${id}"]`);
  if (!el) throw new Error(`sem cartão: ${id}`);
  return el;
};
const role = (id: string) => card(id).closest("li")?.dataset.role;
const backend = () => {
  const area = AREAS.find((a) => a.area.id === "backend");
  if (!area) throw new Error("sem back-end");
  return area;
};
/** Um tópico com um único pré-requisito, que por sua vez não depende de ninguém. */
const pair = () => {
  const { topics } = backend();
  const second = topics.find((t) => {
    const [first, ...rest] = t.prerequisites;
    const before = topics.find((x) => x.id === first);
    return rest.length === 0 && before?.prerequisites.length === 0;
  });
  const first = topics.find((t) => t.id === second?.prerequisites[0]);
  if (!first || !second) throw new Error("sem par");
  return { first, second };
};
const plain = (text: string) => text.replace(/`/g, "");

beforeEach(() => {
  localStorage.clear();
  window.history.replaceState(null, "", "/");
  // O jsdom não rola a página.
  vi.spyOn(window, "scrollBy").mockImplementation(() => {});
});

describe("trilha interativa", () => {
  it.each(AREAS.map((a) => [a.area.id, a] as const))(
    "%s: uma lista por etapa, um fio por trilha e um cartão por tópico",
    async (id, area) => {
      await open(id);
      const main = screen.getByRole("main");
      for (const p of area.phases) {
        const stage = within(main).getByRole("region", {
          name: (name) => name.startsWith(p.code) && name.endsWith(p.title),
        });
        const own = area.topics.filter((t) => t.phase === p.id);
        expect(within(within(stage).getByRole("list")).getAllByRole("listitem")).toHaveLength(
          own.length,
        );
      }
      expect(main.querySelectorAll(".trilha-fio")).toHaveLength(area.tracks.length);
      expect(main.querySelectorAll(".trilha-card")).toHaveLength(area.topics.length);
      // Uma parada de Tab só; as ligações não aparecem em repouso.
      expect(main.querySelectorAll(".trilha-card[tabindex='0']")).toHaveLength(1);
      expect(main.querySelectorAll(".trilha-elo")).toHaveLength(0);
    },
  );

  it("escolher um tópico acende o que vem antes e o que ele libera, e apaga o resto", async () => {
    const user = userEvent.setup();
    const { first, second } = pair();
    await open("backend");
    await user.click(card(second.id));
    expect(role(second.id)).toBe("eu");
    expect(role(first.id)).toBe("antes");
    expect(document.querySelectorAll(".trilha-elo").length).toBeGreaterThan(0);
    const roles = [...document.querySelectorAll<HTMLElement>(".trilha-stage li")].map(
      (li) => li.dataset.role,
    );
    expect(roles.filter((r) => r === "fora").length).toBeGreaterThan(roles.length / 2);

    const panel = screen.getByRole("dialog", { name: plain(second.title) });
    expect(within(panel).getByText(/Falta 1 tópico antes deste/)).toBeInTheDocument();
    expect(within(panel).getByRole("link", { name: /Abrir/ })).toHaveAttribute(
      "href",
      `#topico-${second.id}`,
    );
    // Esc fecha o painel e devolve o foco; o caminho continua aceso até a segunda vez.
    await user.click(within(panel).getByRole("button", { name: "Fechar" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    await act(async () => new Promise((r) => setTimeout(r, 5)));
    expect(card(second.id)).toHaveFocus();
    expect(role(second.id)).toBe("eu");
    await user.keyboard("{Escape}");
    expect(role(second.id)).toBeUndefined();
    expect(document.querySelectorAll(".trilha-elo")).toHaveLength(0);
  });

  it("concluir o que falta, pelo painel, deixa o seguinte pronto para estudar", async () => {
    const user = userEvent.setup();
    const { first, second } = pair();
    await open("backend");
    expect(card(second.id)).toHaveAttribute("data-state", "todo");
    await user.click(card(second.id));
    await user.click(
      within(screen.getByRole("dialog")).getByRole("button", {
        name: new RegExp(`^${plain(first.title)}.*pronto para estudar`),
      }),
    );
    // O painel trocou de tópico e o foco foi para o título novo.
    const panel = screen.getByRole("dialog", { name: plain(first.title) });
    expect(within(panel).getByRole("heading", { level: 2 })).toHaveFocus();
    expect(role(first.id)).toBe("eu");
    await user.click(within(panel).getByRole("radio", { name: "Concluído" }));
    expect(within(panel).getByText(/pronto.? para estudar\.$/)).toBeInTheDocument();
    expect(card(first.id)).toHaveAttribute("data-state", "done");
    expect(card(second.id)).toHaveAttribute("data-state", "ready");
    expect(card(second.id)).toHaveAccessibleName(/pronto para estudar/);
  });

  it("teclado: setas andam entre tópicos e etapas, Home e End vão às pontas, Enter abre", async () => {
    const user = userEvent.setup();
    await open("backend");
    const stages = [...document.querySelectorAll(".trilha-stage")].map((s) => [
      ...s.querySelectorAll<HTMLElement>(".trilha-card"),
    ]);
    stages[0]?.[0]?.focus();
    await user.keyboard("{ArrowDown}");
    expect(stages[0]?.[1]).toHaveFocus();
    await user.keyboard("{ArrowRight}");
    expect(stages[1]).toContain(document.activeElement);
    await user.keyboard("{ArrowLeft}{ArrowLeft}");
    expect(stages[0]).toContain(document.activeElement);
    await user.keyboard("{End}{ArrowRight}{ArrowDown}");
    expect(stages.at(-1)?.at(-1)).toHaveFocus();
    await user.keyboard("{Home}");
    expect(stages[0]?.[0]).toHaveFocus();
    expect(document.querySelectorAll(".trilha-card[tabindex='0']")).toHaveLength(1);
    await user.keyboard("{Enter}");
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("escolher uma trilha acende o fio dela; escolher de novo apaga", async () => {
    const user = userEvent.setup();
    await open("backend");
    const [track] = backend().tracks;
    if (!track) throw new Error("sem trilha");
    const pick = screen.getByRole("button", { name: track.label });
    await user.click(pick);
    expect(pick).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText(track.description)).toBeInTheDocument();
    expect(document.querySelectorAll(".trilha-aceso")).toHaveLength(1);
    const own = backend().topics.filter((t) => t.track === track.id);
    expect(document.querySelectorAll("[data-role='fio']")).toHaveLength(own.length);
    await user.click(pick);
    expect(document.querySelectorAll(".trilha-aceso, [data-role]")).toHaveLength(0);
  });

  it("a faixa marca a etapa em que a pessoa está; com tudo concluído, nenhuma", async () => {
    const { topics, phases } = backend();
    const [zero] = phases;
    await open(
      "backend",
      topics.filter((t) => t.phase === zero?.id).map((t) => t.id),
    );
    const strip = within(screen.getByRole("navigation", { name: "Etapas" }));
    const total = topics.filter((t) => t.phase === zero?.id).length;
    expect(
      strip.getByRole("button", { name: new RegExp(`^FASE 0: .*${total} de ${total}`) }),
    ).not.toHaveAccessibleName(/Você está aqui/);
    expect(strip.getByRole("button", { name: /Você está aqui/ })).toHaveAccessibleName(/^FASE 1:/);
  });
});
