// A área chega depois da casca: título e menus na hora, texto quando o arquivo chegar.
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OVERDUE_MS } from "@/components/ui/useOverdue";
import { AREAS, CONTENT } from "@/content";
import { AREA_LOADERS } from "@/content/areas/loaders";
import type { AreaContent } from "@/domain/content";
import type { AreaId } from "@/domain/ids";
import { renderApp } from "@/test/site";

vi.mock("@/content/areas/loaders", async (original) => {
  const real = await original<typeof import("@/content/areas/loaders")>();
  const wrap = Object.entries(real.AREA_LOADERS).map(([id, load]) => [id, vi.fn(load)]);
  return { AREA_LOADERS: Object.fromEntries(wrap) };
});
const loader = (id: AreaId) =>
  vi.mocked(AREA_LOADERS[id] as () => Promise<{ AREA_CONTENT: AreaContent | null }>);
const area = (id: AreaId) => AREAS.find((a) => a.area.id === id) as (typeof AREAS)[number];

/** O download da área fica parado até o teste decidir. */
function hold(id: AreaId) {
  let done = { arrive: () => {}, fail: () => {} };
  loader(id).mockImplementation(
    () =>
      new Promise((resolve, reject) => {
        done = {
          arrive: () => resolve({ AREA_CONTENT: area(id) }),
          fail: () => reject(new Error("rede")),
        };
      }),
  );
  return { arrive: () => act(async () => done.arrive()), fail: () => act(async () => done.fail()) };
}
async function open(hash: string) {
  window.history.replaceState(null, "", `/${hash}`);
  renderApp(CONTENT, []);
  await waitFor(() => expect(document.documentElement.dataset.hydrated).toBe("true"));
}
const go = (hash: string) =>
  act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
const h1 = () => screen.getByRole("heading", { level: 1 });

beforeEach(() => {
  localStorage.clear();
  for (const load of Object.values(AREA_LOADERS)) vi.mocked(load).mockReset();
});

describe("área ainda não baixada", () => {
  it("mostra o título e as abas na hora, e o foco no título não se perde quando o texto chega", async () => {
    const net = hold("linux");
    await open("#inicio");
    await go("#linux-glossario");
    const { tabs } = area("linux").area;
    expect(h1()).toHaveTextContent(tabs.glossario.title);
    expect(h1()).toHaveFocus();
    expect(document.documentElement.dataset.area).toBe("linux");
    expect(within(screen.getByRole("main")).getByRole("status")).toHaveTextContent("Carregando");
    expect(screen.getAllByRole("link", { name: tabs.plano.label }).length).toBeGreaterThan(0);
    const before = h1();
    await net.arrive();
    expect(before).not.toBeInTheDocument();
    expect(h1()).toHaveTextContent(tabs.glossario.title);
    expect(h1()).toHaveFocus();
    expect(screen.getByRole("main")).toHaveTextContent(area("linux").glossary[0]?.term ?? "?");
  });

  it("não puxa o foco de quem já saiu do título", async () => {
    const net = hold("backend");
    await open("#backend-projetos");
    const search = screen.getByRole("combobox");
    search.focus();
    await net.arrive();
    expect(search).toHaveFocus();
  });

  it("falha de rede: explica, repete a pedido e então abre", async () => {
    const user = userEvent.setup();
    const net = hold("ia");
    await open("#ia-plano");
    await net.fail();
    const main = within(screen.getByRole("main"));
    const alert = main.getByRole("alert");
    expect(alert).toHaveTextContent("não chegou");
    expect(within(alert).getByRole("button", { name: "Recarregar a página" })).toBeVisible();
    await user.click(within(alert).getByRole("button", { name: "Tentar de novo" }));
    expect(main.queryByRole("alert")).toBeNull();
    // O botão sumiu com o foco nele: o teclado continua no título, e não no começo da página.
    expect(h1()).toHaveFocus();
    await net.arrive();
    expect(h1()).toHaveFocus();
    expect(screen.getByLabelText("Priorizar trilha (opcional)")).toBeInTheDocument();
  });

  it("download que não termina nem falha: avisa, oferece recarregar e abre se chegar", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const net = hold("linux");
      await open("#linux-glossario");
      const main = within(screen.getByRole("main"));
      await act(() => vi.advanceTimersByTimeAsync(OVERDUE_MS - 1000));
      expect(main.getByRole("status")).toHaveTextContent("Carregando");
      expect(main.queryByRole("alert")).toBeNull();
      await act(() => vi.advanceTimersByTimeAsync(1500));
      const alert = main.getByRole("alert");
      expect(alert).toHaveTextContent("demorando mais que o normal");
      within(alert).getByRole("button", { name: "Recarregar a página" }).focus();
      await net.arrive();
      expect(main.queryByRole("alert")).toBeNull();
      expect(h1()).toHaveFocus();
    } finally {
      vi.useRealTimers();
    }
  });

  it("a demora vira erro com o foco no botão que sai: o teclado vai para o título", async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const net = hold("linux");
      await open("#linux-glossario");
      const main = within(screen.getByRole("main"));
      await act(() => vi.advanceTimersByTimeAsync(OVERDUE_MS + 500));
      main.getByRole("button", { name: "Recarregar a página" }).focus();
      await net.fail();
      expect(main.getByRole("alert")).toHaveTextContent("não chegou");
      expect(h1()).toHaveFocus();
    } finally {
      vi.useRealTimers();
    }
  });

  it("link direto de tópico baixa só a área dele, uma vez, e abre o tópico", async () => {
    await open("#topico-be-ci-cd");
    const topic = area("backend").topics.find((t) => t.id === "be-ci-cd");
    expect(h1()).toHaveTextContent(topic?.title ?? "?");
    await waitFor(() => expect(h1().closest("article.aula")).not.toBeNull());
    expect(loader("backend")).toHaveBeenCalledOnce();
    for (const { area: a } of AREAS.filter((x) => x.area.id !== "backend"))
      expect(loader(a.id), a.id).not.toHaveBeenCalled();
  });

  it("a escolha, o Sobre e os Dados não baixam nenhuma área", async () => {
    const user = userEvent.setup();
    await open("#inicio");
    for (const { area: a, topics } of AREAS)
      expect(screen.getByRole("link", { name: a.label }).closest("article")).toHaveTextContent(
        `Tópicos${topics.length}`,
      );
    await go("#sobre");
    expect(h1()).toHaveTextContent("Sobre e como usar");
    await user.click(screen.getAllByRole("button", { name: /^Backup/ })[0] as HTMLElement);
    for (const load of Object.values(AREA_LOADERS)) expect(load).not.toHaveBeenCalled();
  });

  it("parar o ponteiro num roadmap já pede o conteúdo dele; passar por cima ou rolar com o dedo, não", async () => {
    await open("#inicio");
    const over = (id: AreaId, pointerType: string) => {
      const event = new Event("pointerover", { bubbles: true });
      const link = screen.getByRole("link", { name: area(id).area.label });
      link.dispatchEvent(Object.assign(event, { pointerType }));
    };
    vi.useFakeTimers();
    try {
      over("backend", "touch");
      await vi.advanceTimersByTimeAsync(1000);
      over("linux", "mouse");
      await vi.advanceTimersByTimeAsync(100);
      over("ciber", "mouse");
      await vi.advanceTimersByTimeAsync(1000);
    } finally {
      vi.useRealTimers();
    }
    expect(loader("ciber")).toHaveBeenCalledOnce();
    expect(loader("linux")).not.toHaveBeenCalled();
    expect(loader("backend")).not.toHaveBeenCalled();
  });
});
