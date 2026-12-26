import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { areaHref } from "@/application/routing/hashRoute";
import { AREAS, CONTENT } from "@/content";
import { byFamily } from "@/domain/areas";
import { AREA_VIEW_IDS, type Course, type SiteContent } from "@/domain/content";
import { inputText } from "@/test/fixtures/migration";
import { renderApp } from "@/test/site";

// As telas daqui são as do guia do tópico. A página com aula tem os testes dela (TopicPage.test.tsx
// e e2e), e assim uma aula nova não muda o que este arquivo confere.
vi.mock("@/content/lessons", async (original) => ({
  ...(await original<typeof import("@/content/lessons")>()),
  hasLesson: () => false,
}));

async function go(hash: string) {
  await act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

/** Página do tópico aberto. A lista de onde a pessoa veio continua montada, escondida. */
const topicPage = async () => {
  const title = await waitFor(() => {
    const h1 = screen.getByRole("heading", { level: 1 });
    expect(h1.closest("article.aula")).not.toBeNull();
    return h1;
  });
  return { page: title.closest("article") as HTMLElement, title };
};

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("views", () => {
  it("escolha, Sobre e todas as telas de cada área abrem sem erro, com um único h1", async () => {
    const errors = vi.spyOn(console, "error");
    renderApp();
    await waitFor(() => expect(document.documentElement.dataset.hydrated).toBe("true"));
    const screens: { hash: string; title: string; area?: string }[] = [
      { hash: "#inicio", title: "Escolha seu roadmap" },
      { hash: "#sobre", title: "Sobre e como usar" },
      ...AREAS.flatMap(({ area }) =>
        AREA_VIEW_IDS.map((v) => ({
          hash: areaHref(area.id, v),
          title: v === "inicio" ? area.headline : area.tabs[v].title,
          area: area.id,
        })),
      ),
    ];
    expect(AREAS.length).toBeGreaterThanOrEqual(6);
    expect(screens).toHaveLength(2 + AREAS.length * 7);
    for (const s of screens) {
      await go(s.hash);
      const h1s = screen.getAllByRole("heading", { level: 1 });
      expect(h1s, s.hash).toHaveLength(1);
      expect(h1s[0], s.hash).toHaveTextContent(s.title);
      expect(document.documentElement.dataset.area, s.hash).toBe(s.area);
    }
    expect(errors).not.toHaveBeenCalled();
  }, 30_000);

  it("plano: avisa quando a trilha priorizada está fora do escopo", async () => {
    const user = userEvent.setup();
    renderApp();
    await go(areaHref("ia", "plano"));
    const focus = screen.getByLabelText("Priorizar trilha (opcional)");
    await user.selectOptions(focus, "ia-rag");
    expect(focus).toHaveAccessibleDescription(/pré-requisitos desta trilha vêm junto/);
    await user.click(screen.getByRole("radio", { name: "Só essenciais" }));
    await user.selectOptions(focus, "ia-modelos");
    expect(focus).toHaveAccessibleDescription(/não tem tópico pendente neste escopo/);
    await user.click(screen.getByRole("radio", { name: "Tudo" }));
    expect(focus).toHaveAccessibleDescription(/pré-requisitos desta trilha vêm junto/);
  });

  it("limpar filtros do roadmap devolve o foco ao primeiro filtro", async () => {
    const user = userEvent.setup();
    renderApp();
    await go(areaHref("backend", "roadmap"));
    // Os filtros começam fechados: a tela em repouso é só o mapa.
    const toggle = screen.getByRole("button", { name: "Filtros" });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.getByLabelText("Fase")).not.toBeVisible();
    await user.click(toggle);
    await user.type(screen.getByLabelText("Filtrar por texto"), "zzzz");
    expect(screen.getByText("Nenhum tópico com esses filtros")).toBeInTheDocument();
    const [first] = screen.getAllByRole("button", { name: "Limpar filtros" });
    if (!first) throw new Error("sem botão de limpar");
    await user.click(first);
    expect(screen.getByLabelText("Filtrar por texto")).toHaveValue("");
    expect(screen.getByLabelText("Fase")).toHaveFocus();
  });

  it("links antigos (#roadmap, #plano…) continuam abrindo Hardware", async () => {
    renderApp();
    for (const v of AREA_VIEW_IDS.filter((x) => x !== "inicio")) {
      await go(`#${v}`);
      const { tabs } = AREAS[0]?.area ?? {};
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(tabs?.[v].title ?? "?");
      expect(document.documentElement.dataset.area).toBe("hardware");
    }
  });

  it("escolha: um cartão por roadmap, com contagens calculadas e link para a área", async () => {
    renderApp();
    const main = screen.getByRole("main");
    for (const { area, phases, topics } of AREAS) {
      const card = within(main).getByRole("link", { name: area.label }).closest("article");
      expect(card).toHaveAttribute("data-area", area.id);
      expect(within(main).getByRole("link", { name: area.label })).toHaveAttribute(
        "href",
        `#${area.id}`,
      );
      expect(card).toHaveTextContent(`Fases${phases.length}`);
      expect(card).toHaveTextContent(`Tópicos${topics.length}`);
      expect(within(card as HTMLElement).queryByRole("progressbar")).toBeNull();
    }
    expect(within(main).getAllByRole("article")).toHaveLength(AREAS.length);
    expect(within(main).queryByText("Continuar de onde parei")).toBeNull();
  });

  it("escolha: famílias na ordem do catálogo, sem vaga reservada; o link da família leva o foco a ela", async () => {
    // O jsdom não rola: basta saber para onde.
    const scrolled: string[] = [];
    Element.prototype.scrollIntoView = function (this: Element) {
      scrolled.push(this.id);
    };
    renderApp();
    const main = within(screen.getByRole("main"));
    const families = byFamily(AREAS);
    const index = main.getByRole("navigation", { name: "Famílias de roadmaps" });
    expect(
      within(index)
        .getAllByRole("link")
        .map((a) => [a.getAttribute("href"), a.textContent]),
    ).toEqual(
      families.map((f) => [
        `#familia-${f.id}`,
        `${f.label}${f.areas.length} ${f.areas.length === 1 ? "roadmap" : "roadmaps"}`,
      ]),
    );
    for (const f of families) {
      const section = main.getByRole("region", { name: f.label });
      expect(
        within(section)
          .getAllByRole("article")
          .map((a) => a.dataset.area),
      ).toEqual(f.areas.map((a) => a.area.id));
      await go(`#familia-${f.id}`);
      expect(scrolled.at(-1)).toBe(`familia-${f.id}`);
      expect(main.getByRole("heading", { level: 2, name: f.label })).toHaveFocus();
      expect(document.documentElement.dataset.area).toBeUndefined();
    }
  });

  it("escolha: oferece continuar o último tópico, seja de que área for", async () => {
    const user = userEvent.setup();
    const site = AREAS.find((a) => a.area.id === "backend");
    const topic = site?.topics[0];
    if (!topic) return; // conteúdo da área ainda vazio
    renderApp();
    await go(`#topico-${topic.id}`);
    const { page } = await topicPage();
    await user.click(within(page).getAllByRole("checkbox")[0] as HTMLElement);
    await go("#inicio");
    const heading = await screen.findByText("Continuar de onde parei");
    const section = heading.closest("section") as HTMLElement;
    expect(section).toHaveAttribute("data-area", "backend");
    expect(within(section).getByRole("link")).toHaveAttribute("href", `#topico-${topic.id}`);
    // O cartão da área em andamento passa a mostrar quanto falta.
    const card = screen.getByRole("link", { name: site.area.label }).closest("article");
    expect(within(card as HTMLElement).getByRole("progressbar")).toBeInTheDocument();
    expect(card).toHaveTextContent("% concluído");
  });

  it("ponte: o tópico mostra o destino em outro roadmap, com o motivo e o estado dele", async () => {
    const user = userEvent.setup();
    renderApp();
    const seen = async () => {
      await go("#topico-be-terminal-e-linux");
      const { page } = await topicPage();
      const list = within(page).getByText("Em outros roadmaps").nextElementSibling as HTMLElement;
      const item = within(list).getByRole("link").closest("li") as HTMLElement;
      expect(within(item).getByRole("link")).toHaveAttribute(
        "href",
        "#topico-lx-servicos-com-systemd",
      );
      return item;
    };
    expect(await seen()).toHaveTextContent(/Vai mais fundo em · Linux · A fazer/);
    await go("#topico-lx-servicos-com-systemd");
    await user.click(within((await topicPage()).page).getByRole("radio", { name: "Em andamento" }));
    const item = await seen();
    expect(item).toHaveTextContent(/Linux · Em andamento/);
    const bridge = AREAS.flatMap((x) => x.bridges).find((b) => b.from === "be-terminal-e-linux");
    expect(item).toHaveTextContent(bridge?.why ?? "?");
  });

  it("trocar de área mantém a mesma tela: filtro, recentes e famílias num painel", async () => {
    const user = userEvent.setup();
    renderApp();
    await go("#ciber-roadmap");
    const [ciber] = AREAS.filter((a) => a.area.id === "ciber");
    await go(`#topico-${ciber?.topics[0]?.id}`);
    await user.click(within((await topicPage()).page).getAllByRole("checkbox")[0] as HTMLElement);
    await go("#backend-plano");
    const [opener] = screen.getAllByRole("button", { name: /Trocar de roadmap/ });
    expect(opener).toHaveTextContent("Back-end");
    await user.click(opener as HTMLElement);
    const panel = within(screen.getByRole("dialog", { name: "Trocar de roadmap" }));
    const links = () => panel.queryAllByRole("link").map((a) => a.getAttribute("href"));
    expect(
      within(panel.getByRole("region", { name: "Recentes" })).getAllByRole("link"),
    ).toHaveLength(1);
    expect(links()).toEqual([
      "#ciber-plano",
      ...byFamily(AREAS).flatMap((f) => f.areas.map((a) => `#${a.area.id}-plano`)),
    ]);
    expect(panel.getByRole("link", { name: "Back-end" })).toHaveAttribute("aria-current", "true");

    const filter = panel.getByRole("searchbox", { name: "Filtrar por nome ou assunto" });
    await user.type(filter, "zzz");
    expect(links()).toEqual([]);
    expect(panel.getByText("Nenhum roadmap com esse nome.")).toBeInTheDocument();
    await user.clear(filter);
    // Sem acento, e pelo nome da família também.
    await user.type(filter, "maquinas ciber");
    expect(links()).toEqual(["#ciber-plano"]);
    await user.click(panel.getByRole("link", { name: /Ciber/ }));
    await go("#ciber-plano");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(window.location.hash).toBe("#ciber-plano");
    expect(document.documentElement.dataset.area).toBe("ciber");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Plano de operação");
    await waitFor(() => expect(screen.getByRole("heading", { level: 1 })).toHaveFocus());
  });

  it("filtros e ritmo do plano são de cada área", async () => {
    const user = userEvent.setup();
    renderApp();
    await go("#backend-roadmap");
    const map = screen.getByRole("navigation", { name: "Estágios do pipeline" });
    const station = within(map).getAllByRole("button")[1] as HTMLElement;
    await user.click(station);
    expect(station).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByLabelText("Fase")).toHaveValue("be-fase-1");
    await go("#ia-roadmap");
    expect(screen.getByLabelText("Fase")).toHaveValue("");
    await go("#backend-roadmap");
    expect(screen.getByLabelText("Fase")).toHaveValue("be-fase-1");

    await go("#ciber-plano");
    await user.click(screen.getByRole("radio", { name: "20 h" }));
    await go("#hardware-plano");
    expect(screen.getByRole("radio", { name: "10 h" })).toHaveAttribute("aria-checked", "true");
    await go("#ciber-plano");
    expect(screen.getByRole("radio", { name: "20 h" })).toHaveAttribute("aria-checked", "true");
  });

  it("barra inferior: quatro itens do site fora de uma área; dentro, quatro telas e Mais", async () => {
    const user = userEvent.setup();
    renderApp();
    const bottom = () => {
      const navs = screen.getAllByRole("navigation", { name: "Navegação principal" });
      return within(navs.find((n) => n.classList.contains("bottom-nav")) as HTMLElement);
    };
    const items = () => {
      const nav = bottom();
      return [...nav.getAllByRole("link"), ...nav.getAllByRole("button")].map((e) => e.textContent);
    };
    expect(items()).toEqual(["Roadmaps", "Sobre", "Buscar", "Dados"]);
    expect(bottom().getByRole("link", { name: "Roadmaps" })).toHaveAttribute(
      "aria-current",
      "page",
    );
    await user.click(bottom().getByRole("button", { name: "Buscar" }));
    expect(screen.getByRole("combobox")).toHaveFocus();
    await user.click(bottom().getByRole("button", { name: "Dados" }));
    expect(screen.getByRole("dialog", { name: "Dados: exportar e importar" })).toBeInTheDocument();
    await go("#sobre");
    expect(bottom().getByRole("link", { name: "Sobre" })).toHaveAttribute("aria-current", "page");
    await go("#frontend");
    expect(bottom().getAllByRole("link")).toHaveLength(4);
    expect(bottom().getByRole("button", { name: "Mais" })).toBeInTheDocument();
  });

  it("IA: o mapa mostra as três camadas, na página inicial e no roadmap", async () => {
    renderApp();
    const layers = [
      ["Usar", 4],
      ["Construir", 7],
      ["Modelos por dentro", 3],
    ] as const;
    await go("#ia");
    for (const [name, n] of layers) {
      const region = screen.getByRole("region", { name });
      expect(within(region).getAllByRole("link", { name: /^FASE \d+/ })).toHaveLength(n);
    }
    await go("#ia-roadmap");
    const map = screen.getByRole("navigation", { name: "Camadas do aprendizado" });
    for (const [name, n] of layers) {
      expect(within(within(map).getByRole("list", { name })).getAllByRole("button")).toHaveLength(
        n,
      );
    }
    await go("#backend");
    expect(screen.queryByRole("region", { name: "Construir" })).toBeNull();
  });

  it("cada área tem o próprio mapa: uma estação por fase, com desenho, e um personagem só", async () => {
    renderApp();
    const drawings = new Set<string>();
    for (const { area, phases } of AREAS) {
      await go(areaHref(area.id, "roadmap"));
      const map = document.querySelector(".map") as HTMLElement;
      expect(map, area.id).toHaveAttribute("data-scene", area.id);
      const nav = within(map).getByRole("navigation", { name: area.labels.timeline });
      expect(within(nav).getAllByRole("button"), area.id).toHaveLength(phases.length);
      for (const art of Array.from(map.querySelectorAll(".station-art")))
        expect(art.childElementCount, area.id).toBeGreaterThan(0);
      expect(map.querySelectorAll(".companion"), area.id).toHaveLength(1);
      drawings.add(map.querySelector(".companion")?.firstElementChild?.outerHTML ?? "");
    }
    expect(drawings.size).toBe(AREAS.length);
  });

  it("mapa em repouso não mostra horas, prioridade nem resultados; tudo a um clique", async () => {
    const user = userEvent.setup();
    renderApp();
    await go("#ciber-roadmap");
    const main = screen.getByRole("main");
    const phase = AREAS.find((a) => a.area.id === "ciber")?.phases[4];
    if (!phase) throw new Error("sem fase");
    const noise = /\d+ h\b|Essencial|%/;
    const visible = () =>
      Array.from(main.querySelectorAll<HTMLElement>("p, li, span"))
        .filter((el) => el.childElementCount === 0 && !el.closest("[hidden], .sr-only"))
        .map((el) => el.textContent)
        .join(" ");
    expect(visible()).not.toMatch(noise);
    await user.click(within(main).getByRole("button", { name: new RegExp(`: ${phase.title}\\.`) }));
    const panel = within(main).getByRole("region", { name: phase.title });
    expect(within(panel).getByText(phase.description)).toBeVisible();
    expect(visible()).not.toMatch(noise);
    await user.click(within(panel).getByRole("button", { name: "Detalhes" }));
    expect(visible()).toMatch(noise);
    expect(within(panel).getByText(phase.outcomes[0] as string)).toBeVisible();
  });

  it("mapa pelo teclado: setas andam, Enter abre, Esc fecha e devolve o foco", async () => {
    const user = userEvent.setup();
    renderApp();
    await go("#backend-roadmap");
    const map = screen.getByRole("navigation", { name: "Estágios do pipeline" });
    const stations = within(map).getAllByRole("button");
    stations[0]?.focus();
    await user.keyboard("{ArrowRight}{ArrowDown}{ArrowLeft}");
    expect(stations[1]).toHaveFocus();
    await user.keyboard("{End}");
    expect(stations.at(-1)).toHaveFocus();
    await user.keyboard("{Home}{ArrowLeft}");
    expect(stations[0]).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(stations[0]).toHaveAttribute("aria-expanded", "true");
    const panel = screen.getByRole("region", { name: "Antes do primeiro servidor" });
    // O painel vem logo depois da estação na ordem do Tab.
    await user.tab();
    expect(panel).toContainElement(document.activeElement as HTMLElement);
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("region", { name: "Antes do primeiro servidor" })).toBeNull();
    expect(stations[0]).toHaveFocus();
  });

  it("filtro de tópico apaga no mapa as fases sem resultado; a lista mostra só o que passou", async () => {
    const user = userEvent.setup();
    renderApp();
    await go("#backend-roadmap");
    const site = AREAS.find((a) => a.area.id === "backend");
    const topic = site?.topics.at(-1);
    if (!site || !topic) throw new Error("sem tópico");
    await user.click(screen.getByRole("button", { name: "Filtros" }));
    await user.type(screen.getByLabelText("Filtrar por texto"), topic.title);
    const lit = document.querySelectorAll(".map-station:not([data-dim])");
    expect(lit).toHaveLength(1);
    expect(lit[0]).toHaveAccessibleName(new RegExp(`^${site.phases.at(-1)?.code}: `));
    // Abrir uma fase apagada explica o vazio, sem trocar o mapa por uma tela de erro.
    await user.click(document.querySelector(".map-station[data-dim]") as HTMLElement);
    expect(screen.getByText("Nenhum tópico desta fase passa nos filtros.")).toBeInTheDocument();
    await user.keyboard("{Escape}");
    await user.click(screen.getByRole("radio", { name: "Lista" }));
    expect(screen.getAllByRole("table")).toHaveLength(1);
    expect(document.querySelectorAll("tbody tr")).toHaveLength(1);
    // Sair e voltar mantém a lista de quem prefere lista.
    await go("#backend");
    await go("#backend-roadmap");
    expect(screen.getByRole("radio", { name: "Lista" })).toHaveAttribute("aria-checked", "true");
    await user.click(screen.getByRole("radio", { name: "Mapa" }));
  });

  it("página inicial: a estação do mapa abre a mesma fase no roadmap", async () => {
    const user = userEvent.setup();
    renderApp();
    await go("#frontend");
    const map = screen.getByRole("navigation", { name: "Quadros da jornada" });
    const third = within(map).getAllByRole("link")[2] as HTMLElement;
    expect(third).toHaveAttribute("href", "#frontend-roadmap");
    await user.click(third);
    await go("#frontend-roadmap");
    expect(screen.getByRole("region", { name: "Design que funciona" })).toBeInTheDocument();
  });

  it("Cibersegurança mostra o aviso de autorização na página inicial e nos projetos", async () => {
    renderApp();
    for (const hash of ["#ciber", "#ciber-projetos"]) {
      await go(hash);
      expect(screen.getByText("Só com autorização")).toBeInTheDocument();
    }
    await go("#backend-projetos");
    expect(screen.queryByText("Só com autorização")).toBeNull();
  });

  it("área sem conteúdo ainda não quebra nenhuma tela", async () => {
    const errors = vi.spyOn(console, "error");
    const empty: SiteContent = {
      ...CONTENT,
      areas: CONTENT.areas.map((a) => ({
        ...a,
        topics: [],
        projects: [],
        questions: [],
        glossary: [],
        roles: [],
        checklist: [],
        courses: [],
      })),
      topics: [],
      projects: [],
      questions: [],
      glossary: [],
      roles: [],
      checklist: [],
    };
    renderApp(empty);
    for (const v of AREA_VIEW_IDS) {
      await go(areaHref("ia", v));
      expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    }
    expect(errors).not.toHaveBeenCalled();
  });

  it("página do tópico mostra <stdint.h> como texto e, na volta, o foco está na parada do mapa", async () => {
    const user = userEvent.setup();
    renderApp();
    await go("#roadmap");
    expect(document.querySelector('a[href="#topico-c-para-embarcados"]')).toBeNull();
    await user.click(screen.getByRole("button", { name: /Arquitetura de MCUs/ }));
    const card = document.querySelector<HTMLAnchorElement>('a[href="#topico-c-para-embarcados"]');
    expect(card).not.toBeNull();
    card?.focus();
    await user.keyboard("{Enter}");
    await go("#topico-c-para-embarcados");
    const { page, title } = await topicPage();
    expect(within(page).getAllByText("<stdint.h>").length).toBeGreaterThan(0);
    expect(title).toHaveFocus();
    expect(document.title).toContain("C moderna para embarcados");
    expect(card).not.toBeVisible();
    // marcar um subtópico muda o status para "Em andamento"
    await user.click(within(page).getAllByRole("checkbox")[0] as HTMLElement);
    expect(within(page).getByRole("radio", { name: /Em andamento/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await user.click(within(page).getByRole("link", { name: "Roadmap" }));
    await waitFor(() => expect(window.location.hash).toMatch(/^#(hardware-)?roadmap$/));
    await waitFor(() =>
      expect(document.activeElement?.getAttribute("href")).toBe("#topico-c-para-embarcados"),
    );
  });

  it("anotação digitada e aba fechada na hora é salva (auditoria #1)", async () => {
    const user = userEvent.setup();
    renderApp();
    await waitFor(() => expect(document.documentElement.dataset.hydrated).toBe("true"));
    await go("#topico-c-para-embarcados");
    const { page } = await topicPage();
    await user.type(within(page).getByLabelText("Minhas anotações"), "nota rapida");
    // sem esperar nenhum debounce: a aba é fechada/oculta imediatamente
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    const saved = JSON.parse(localStorage.getItem("roadmap_ti_2026_state_v2") ?? "{}");
    expect(saved.topics?.["c-para-embarcados"]?.notes).toBe("nota rapida");
  });

  it("avisos de carga aparecem em qualquer view, não só no Início (auditoria #4)", async () => {
    localStorage.setItem("roadmap_ti_2026_state_v1", inputText("03-v1-completo-export"));
    window.history.replaceState(null, "", "/#roadmap");
    renderApp();
    expect(
      await screen.findByText("Trouxemos seu progresso da versão anterior."),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Roadmap$/);
  });

  it("V2 danificada: Sobre oferece copiar o conteúdo bruto (auditoria #3)", async () => {
    localStorage.setItem("roadmap_ti_2026_state_v2", '{"version":2,"topics":{');
    window.history.replaceState(null, "", "/#sobre");
    renderApp();
    expect(await screen.findByText(/estava danificado e não pôde ser lido/)).toBeInTheDocument();
    const box = await screen.findByTestId("damaged-copies");
    expect(
      within(box).getByRole("button", { name: /Copiar cópia danificada/ }),
    ).toBeInTheDocument();
  });

  it("copiar com clipboard rejeitado abre o fallback com o texto", async () => {
    // userEvent.setup() instala um clipboard próprio: o mock vem depois.
    const user = userEvent.setup();
    Object.defineProperty(navigator, "clipboard", {
      configurable: true,
      value: { writeText: () => Promise.reject(new Error("negado")) },
    });
    renderApp();
    await go("#topico-c-para-embarcados");
    const { page } = await topicPage();
    await user.click(within(page).getByRole("button", { name: "Copiar prompt" }));
    const area = await screen.findByLabelText("Texto para copiar");
    expect((area as HTMLTextAreaElement).value.length).toBeGreaterThan(20);
  });

  it("importação mostra a prévia de um export da v1 e aplica com backup", async () => {
    const user = userEvent.setup();
    renderApp();
    await go("#sobre");
    const main = screen.getByRole("main");
    const area = within(main).getByLabelText("Ou cole o JSON aqui");
    await user.click(area);
    await user.paste(inputText("03-v1-completo-export"));
    await user.click(within(main).getByRole("button", { name: "Analisar texto colado" }));
    const preview = within(main).getByRole("region", { name: "Prévia da importação" });
    expect(preview).toHaveTextContent("progresso da versão anterior");
    expect(preview).toHaveTextContent("19");
    await user.click(within(preview).getByRole("button", { name: /Importar e substituir/ }));
    await waitFor(() =>
      expect(localStorage.getItem("roadmap_ti_2026_state_v2")).toContain("debug-profissional"),
    );
    expect(localStorage.getItem("roadmap_ti_2026_state_v1")).toBeNull();
  });

  it('{"topics":1} mostra erro e não quebra', async () => {
    const user = userEvent.setup();
    renderApp();
    await go("#sobre");
    const main = screen.getByRole("main");
    await user.click(within(main).getByLabelText("Ou cole o JSON aqui"));
    await user.paste('{"topics":1}');
    await user.click(within(main).getByRole("button", { name: "Analisar texto colado" }));
    expect(within(main).getByText("Não foi possível importar.")).toBeInTheDocument();
  });

  it("storage bloqueado: aviso de que o progresso não será salvo", async () => {
    vi.spyOn(window, "localStorage", "get").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError");
    });
    renderApp();
    expect(await screen.findByText(/progresso não será salvo/)).toBeInTheDocument();
  });

  it("hash inválido cai na escolha de roadmap", async () => {
    renderApp();
    await go("#topico-nao-existe");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Escolha seu roadmap");
  });
});

/** Cursos inventados: o teste não depende da lista real, que muda com o conteúdo. */
function siteWithCourses(courses: Course[]): SiteContent {
  return {
    ...CONTENT,
    areas: CONTENT.areas.map((a) => (a.area.id === "backend" ? { ...a, courses } : a)),
  };
}
const topicIds = (AREAS.find((a) => a.area.id === "backend")?.topics ?? [])
  .slice(0, 2)
  .map((t) => t.id);
const course = (n: number, over: Partial<Course> = {}): Course => ({
  id: `be-curso-${n}`,
  kind: "curso",
  title: `Curso ${n}`,
  provider: "Escola de Teste",
  url: `https://example.com/curso-${n}`,
  lang: "pt-BR",
  cost: "gratuito",
  level: "base",
  focus: `Ensina o assunto ${n} com \`código\`.`,
  bestFor: `Quem está no ponto ${n}.`,
  caveat: `Limite do curso ${n}.`,
  topicIds,
  ...over,
});

describe("cursos e certificações em Carreira", () => {
  const open = async (courses: Course[]) => {
    renderApp(siteWithCourses(courses));
    await go("#backend-carreira");
  };
  const section = () => screen.getByRole("region", { name: "Cursos e certificações" });
  const titles = () =>
    within(section())
      .getAllByRole("article")
      .map((a) => within(a).getByRole("heading", { level: 3 }).textContent);

  it("some quando a área não tem cursos", async () => {
    await open([]);
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent("Carreira");
    expect(screen.queryByText("Cursos e certificações")).toBeNull();
  });

  it("cartão: conteúdo, ressalva à vista, link externo seguro e tópicos que abrem o detalhe", async () => {
    const user = userEvent.setup();
    await open([
      course(1, { kind: "certificacao", cost: "gratuito-certificado-pago", lang: "en" }),
    ]);
    expect(section()).toHaveTextContent("confira na página oficial");
    const card = within(section()).getByRole("article");
    for (const text of [
      "Certificação · Escola de Teste",
      "Gratuito, certificado pago",
      "Inglês",
      "Do zero",
      "Ensina o assunto 1 com código.",
      "Quem está no ponto 1.",
    ])
      expect(card).toHaveTextContent(text);
    expect(within(card).getByText("Limite do curso 1.")).toBeVisible();
    const link = within(card).getByRole("link", { name: /Página oficial de Curso 1.*nova aba/ });
    expect(link).toHaveAttribute("href", "https://example.com/curso-1");
    expect(link).toHaveAttribute("target", "_blank");
    expect(link).toHaveAttribute("rel", "noopener noreferrer");

    const toggle = within(card).getByRole("button", { name: /2 tópicos relacionados/ });
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(within(card).getAllByRole("link")).toHaveLength(1);
    await user.click(toggle);
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(
      within(card)
        .getAllByRole("link")
        .slice(1)
        .map((a) => a.getAttribute("href")),
    ).toEqual(topicIds.map((id) => `#topico-${id}`));
    await go(`#topico-${topicIds[0]}`);
    const { page: article } = await topicPage();
    expect(article).toBeVisible();
  });

  it("filtra por custo, idioma e nível, diz quantos sobraram e limpa", async () => {
    const user = userEvent.setup();
    await open([
      course(1),
      course(2, { cost: "pago", level: "avancado" }),
      course(3, { lang: "en", level: "avancado" }),
    ]);
    const s = within(section());
    expect(s.getByText("3 de 3 opções")).toHaveAttribute("aria-live", "polite");
    await user.selectOptions(s.getByLabelText("Nível"), "avancado");
    expect(titles()).toEqual(["Curso 2", "Curso 3"]);
    await user.selectOptions(s.getByLabelText("Idioma"), "en");
    expect(titles()).toEqual(["Curso 3"]);
    expect(s.getByText("1 de 3 opções")).toBeInTheDocument();
    // Combinação sem resultado não pode ser escolhida.
    expect(s.getByRole("option", { name: "Pago (0)" })).toBeDisabled();
    expect(s.getByRole("option", { name: "Gratuito (1)" })).toBeEnabled();
    await user.click(s.getByRole("button", { name: "Limpar filtros" }));
    expect(titles()).toHaveLength(3);
    expect(s.getByLabelText("Nível")).toHaveValue("");
    expect(s.getByLabelText("Custo")).toHaveFocus();
  });

  it("lista longa começa com seis e leva o foco ao primeiro novo", async () => {
    const user = userEvent.setup();
    await open(Array.from({ length: 9 }, (_, i) => course(i + 1)));
    expect(titles()).toHaveLength(6);
    await user.click(within(section()).getByRole("button", { name: "Mostrar todos os 9" }));
    expect(titles()).toHaveLength(9);
    expect(within(section()).getByRole("heading", { name: "Curso 7" })).toHaveFocus();
    expect(within(section()).queryByRole("button", { name: /Mostrar todos/ })).toBeNull();
  });
});
