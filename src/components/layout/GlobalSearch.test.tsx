// Busca global com o texto chegando depois: título na hora, texto por área, falha dita em voz alta.
import { runInNewContext } from "node:vm";
import { act, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, expect, it, vi } from "vitest";
import { seedAreas } from "@/application/content/loadArea";
import { forgetTexts } from "@/application/search/searchPack";
import { AREAS } from "@/content";
import { SEARCH_PACKS } from "@/content/searchPacks";
import type { AreaId } from "@/domain/ids";
import { SITE } from "@/test/site";
import { GlobalSearch } from "./GlobalSearch";

/** Os <script> que a busca pôs na página, à espera de o teste dizer se chegaram. */
let requests: HTMLScriptElement[] = [];
const areaOf = (s: HTMLScriptElement) => /busca\/(\w+)\.js$/.exec(s.src)?.[1] as AreaId;
const arrive = (...ids: AreaId[]) =>
  act(async () => {
    for (const s of requests.filter((r) => ids.includes(areaOf(r)))) {
      const pack = SEARCH_PACKS.find((p) => p.area === areaOf(s));
      runInNewContext(pack?.script ?? "", { self: window });
      s.onload?.(new Event("load"));
    }
  });
const fail = (...ids: AreaId[]) =>
  act(async () => {
    for (const s of requests.filter((r) => ids.includes(areaOf(r)))) s.onerror?.("rede");
  });

/** Só as seis primeiras áreas: com mais, a busca chega ao limite de resultados e não dá para comparar. */
const areas = SITE.areas.slice(0, 6);
const ALL = areas.map((a) => a.area.id);
const site = {
  ...SITE,
  areas,
  searchFiles: Object.fromEntries(ALL.map((id) => [id, SITE.searchFiles[id] ?? ""])),
};
const setup = () => {
  const onNavigate = vi.fn();
  render(<GlobalSearch site={site} area={null} onNavigate={onNavigate} />);
  return { user: userEvent.setup(), box: screen.getByRole("combobox"), onNavigate };
};
const options = () => screen.queryAllByRole("option").map((o) => o.textContent);

beforeEach(() => {
  requests = [];
  forgetTexts();
  seedAreas([]);
  vi.restoreAllMocks();
  vi.spyOn(document.head, "append").mockImplementation((...nodes) => {
    requests.push(...(nodes as HTMLScriptElement[]));
  });
});

it("só pede o texto quando a pessoa digita, uma vez por área, e não o das áreas já abertas", async () => {
  seedAreas(AREAS.filter((a) => a.area.id === "linux"));
  const { user, box } = setup();
  await user.click(box);
  expect(requests).toEqual([]);
  await user.type(box, "kernel");
  expect(requests.map(areaOf).sort()).toEqual(ALL.filter((id) => id !== "linux").sort());
});

it("acha título na hora; o que só está no texto aparece quando o arquivo chega", async () => {
  const { user, box } = setup();
  await user.type(box, "docker");
  expect(options().length).toBeGreaterThan(0);
  await user.clear(box);
  // "idempotência" está no texto de vários itens de Back-end e em poucos títulos.
  await user.type(box, "idempotencia");
  const byTitle = options().length;
  expect(screen.getByText("Procurando também no texto…")).toBeInTheDocument();
  await arrive("backend");
  expect(options().length).toBeGreaterThan(byTitle);
  expect(screen.getByText("Procurando também no texto…")).toBeInTheDocument();
  await arrive(...ALL);
  expect(screen.queryByText("Procurando também no texto…")).toBeNull();
});

it("diz em quais áreas o texto não chegou e tenta de novo a pedido", async () => {
  const { user, box } = setup();
  await user.type(box, "idempotencia");
  await arrive(...ALL.filter((id) => id !== "ciber" && id !== "backend"));
  await fail("ciber", "backend");
  expect(screen.getByText(/Busca só por título em/)).toHaveTextContent(/Back-end, Ciber\./);
  const before = options().length;
  requests = [];
  await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
  expect(requests.map(areaOf).sort()).toEqual(["backend", "ciber"]);
  await arrive("ciber", "backend");
  expect(screen.queryByText(/Busca só por título em/)).toBeNull();
  expect(options().length).toBeGreaterThan(before);
});

it("falhas uma atrás da outra não geram pedido novo; apagar e buscar de novo, sim", async () => {
  const { user, box } = setup();
  await user.type(box, "docker");
  for (const id of ALL) await fail(id);
  expect(requests.map(areaOf).sort()).toEqual([...ALL].sort());
  requests = [];
  await user.clear(box);
  await user.type(box, "d");
  expect(requests.map(areaOf).sort()).toEqual([...ALL].sort());
  await arrive(...ALL);
  expect(screen.queryByText(/Busca só por título em/)).toBeNull();
});

it("com muitas áreas sem texto, diz quantas são em vez de listar todas", async () => {
  const { user, box } = setup();
  await user.type(box, "docker");
  await fail(...ALL);
  expect(screen.getByText(/Busca só por título em/)).toHaveTextContent(
    `Busca só por título em ${ALL.length} roadmaps.`,
  );
});

it("pelo teclado: Tab chega ao Tentar de novo sem fechar a lista, e o cursor volta ao campo", async () => {
  const { user, box } = setup();
  await user.type(box, "docker");
  await fail("ciber");
  await user.tab();
  const again = screen.getByRole("button", { name: "Tentar de novo" });
  expect(again).toHaveFocus();
  await act(() => new Promise((r) => setTimeout(r, 200)));
  expect(again).toBeVisible();
  await user.keyboard("{Enter}");
  expect(box).toHaveFocus();
  await user.tab();
  await user.tab();
  await act(() => new Promise((r) => setTimeout(r, 200)));
  expect(box).toHaveAttribute("aria-expanded", "false");
});

it("ponteiro parado sobre a lista não muda a escolha das setas; andando, muda", async () => {
  const { user, box } = setup();
  await user.type(box, "docker");
  await user.keyboard("{ArrowDown}");
  const [first, second] = screen.getAllByRole("option") as [HTMLElement, HTMLElement];
  const over = (el: HTMLElement, step: number) => {
    const move = new MouseEvent("mousemove", { bubbles: true });
    Object.defineProperties(move, { movementX: { value: step }, movementY: { value: 0 } });
    fireEvent.mouseEnter(el);
    fireEvent(el, move);
  };
  over(first, 0);
  expect(second).toHaveAttribute("aria-selected", "true");
  over(first, 3);
  expect(first).toHaveAttribute("aria-selected", "true");
});

it("as setas trazem o item escolhido para a parte visível da lista", async () => {
  const seen = vi.spyOn(Element.prototype, "scrollIntoView");
  const { user, box } = setup();
  await user.type(box, "docker");
  await user.keyboard("{ArrowDown}");
  expect(seen).toHaveBeenCalledWith({ block: "nearest" });
  expect(seen.mock.contexts[0]).toBe(screen.getByRole("option", { selected: true }));
});

it("área aberta com a busca digitada, e o arquivo dela falha: o texto que já chegou é usado", async () => {
  const { user, box } = setup();
  await user.type(box, "idempotencia");
  const byTitle = options().length;
  seedAreas(AREAS.filter((a) => ALL.includes(a.area.id)));
  await fail(...ALL);
  expect(options().length).toBeGreaterThan(byTitle);
  expect(screen.queryByText(/Busca só por título em/)).toBeNull();
});

it("o nome de um roadmap acha o próprio roadmap, antes dos itens dele", async () => {
  const { user, box, onNavigate } = setup();
  await user.type(box, "linux");
  expect(options()[0]).toMatch(/Linux.*Roadmap/);
  await user.keyboard("{Enter}");
  expect(onNavigate).toHaveBeenCalledWith("#linux");
});

it("o item escolhido com as setas continua escolhido quando a lista cresce", async () => {
  const { user, box, onNavigate } = setup();
  await user.type(box, "docker");
  await user.keyboard("{ArrowDown}{ArrowDown}");
  const chosen = screen.getByRole("option", { selected: true }).textContent;
  await arrive(...ALL);
  expect(screen.getByRole("option", { selected: true })).toHaveTextContent(chosen ?? "?");
  await user.keyboard("{Enter}");
  expect(onNavigate).toHaveBeenCalledOnce();
});
