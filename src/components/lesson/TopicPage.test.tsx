// Página do tópico: aula primeiro, material de apoio no fim, estados de carga e volta ao lugar.
import { act, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { OVERDUE_MS } from "@/components/ui/useOverdue";
import { hasLesson, loadLesson } from "@/content/lessons";
import { LESSONS } from "@/content/lessons/frontend/fe-fase-0";
import type { Block, Diagram as DiagramData, Lesson } from "@/domain/lesson";
import { STORAGE_KEY_V2 } from "@/domain/state";
import { renderApp } from "@/test/site";
import { splitOpening } from "./TopicPage";

vi.mock("@/content/lessons", async (original) => {
  const real = await original<typeof import("@/content/lessons")>();
  return { ...real, hasLesson: vi.fn(real.hasLesson), loadLesson: vi.fn(real.loadLesson) };
});

const PILOT = "fe-como-usar-este-roadmap";
const lesson = LESSONS.find((l) => l.topicId === PILOT) as Lesson;
const real = vi.mocked(loadLesson).getMockImplementation() as typeof loadLesson;
const realHas = vi.mocked(hasLesson).getMockImplementation() as typeof hasLesson;
/** Qualquer tópico serve: o que vale é o catálogo dizer que ele ainda não tem aula. */
const openWithoutLesson = () => {
  vi.mocked(hasLesson).mockReturnValue(false);
  return open("c-para-embarcados");
};

async function open(topicId = PILOT) {
  window.history.replaceState(null, "", `/#topico-${topicId}`);
  const user = userEvent.setup();
  renderApp();
  await waitFor(() => expect(document.documentElement.dataset.hydrated).toBe("true"));
  return { user, page: screen.getByRole("article", { name: /\S/ }) };
}
const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY_V2) ?? "{}");

beforeEach(() => {
  localStorage.clear();
  vi.mocked(loadLesson).mockReset().mockImplementation(real);
  vi.mocked(hasLesson).mockReset().mockImplementation(realHas);
});

it("a pergunta que fecha a abertura ganha destaque; sem pergunta no fim, nada é separado", () => {
  expect(splitOpening("A placa ligou. O que você olha primeiro?")).toEqual({
    scene: "A placa ligou.",
    hook: "O que você olha primeiro?",
  });
  expect(splitOpening("Por quê? Porque sim.")).toEqual({
    scene: "Por quê? Porque sim.",
    hook: null,
  });
  expect(splitOpening(lesson.opening).hook).toMatch(/\?$/);
});

describe("tópico com aula", () => {
  it("a aula vem primeiro, na ordem, e o material de apoio fica no fim, recolhido e completo", async () => {
    const { page } = await open();
    await within(page).findByText(lesson.goal);
    const h2 = within(page)
      .getAllByRole("heading", { level: 2 })
      .map((h) => h.textContent);
    expect(h2).toEqual([
      ...lesson.chapters.map((c) => c.title),
      "Desafio final",
      "O que fica com você",
      "Para ir além",
    ]);
    const folds = [...page.querySelectorAll<HTMLDetailsElement>(".further .fold")];
    expect(folds.every((d) => !d.open)).toBe(true);
    const names = folds.map((d) => d.querySelector("summary h3")?.textContent);
    expect(names).toEqual(
      expect.arrayContaining([
        "Desafio na sua máquina",
        "Perguntas de autoavaliação",
        "Você domina quando",
        "Estudar com IA",
        "Fontes e ferramentas",
        "Subtópicos, um a um",
        "Conexões com outros tópicos",
        "Anotações",
      ]),
    );
    expect(within(page).getByRole("radiogroup", { name: "Status do tópico" })).toBeVisible();
    for (const r of lesson.recap) expect(page).toHaveTextContent(r.replace(/`/g, ""));
  });

  it("concluir um capítulo marca os subtópicos dele, acende a peça e leva o foco ao seguinte", async () => {
    const { user, page } = await open();
    const [finish] = await within(page).findAllByRole("button", { name: /Concluir e seguir/ });
    expect(page.querySelectorAll(".aula-hero .piece[data-lit]")).toHaveLength(0);
    await user.click(finish as HTMLElement);
    await waitFor(() =>
      expect(
        within(page).getByRole("heading", { level: 2, name: lesson.chapters[1]?.title }),
      ).toHaveFocus(),
    );
    expect(page.querySelectorAll(".aula-hero .piece[data-lit]")).toHaveLength(1);
    act(() => {
      window.dispatchEvent(new Event("pagehide"));
    });
    expect(saved().topics[PILOT].checked).toEqual(lesson.chapters[0]?.covers);
    expect(within(page).getByRole("radio", { name: "Em andamento" })).toBeChecked();
    expect(
      within(page).getByRole("button", { name: "Continuar no capítulo 2" }),
    ).toBeInTheDocument();
    await user.click(
      within(page).getByRole("button", { name: "Desfazer a conclusão do capítulo" }),
    );
    expect(within(page).getByRole("button", { name: "Começar" })).toBeInTheDocument();
  });

  it("enquanto baixa, avisa; se falhar, explica e tenta de novo sem perder o foco no título", async () => {
    // O link direto pede a aula duas vezes: ao abrir o site e na página. A rede é uma só.
    let fail: (e: Error) => void = () => {};
    const offline = new Promise<never>((_, reject) => {
      fail = reject;
    });
    vi.mocked(loadLesson).mockReturnValue(offline);
    const { user, page } = await open();
    expect(within(page).getByRole("status")).toHaveTextContent("Carregando a aula");
    await act(async () => fail(new Error("rede")));
    expect(within(page).getByRole("alert")).toHaveTextContent("A aula não chegou");
    const title = within(page).getByRole("heading", { level: 1 });
    title.focus();
    const asked = vi.mocked(loadLesson).mock.calls.length;
    vi.mocked(loadLesson).mockImplementation(real);
    await user.click(within(page).getByRole("button", { name: "Tentar de novo" }));
    await within(page).findByText(lesson.goal);
    expect(loadLesson).toHaveBeenCalledTimes(asked + 1);
    expect(within(page).getByRole("heading", { level: 1 })).toBe(title);
    expect(title).toHaveFocus();
  });

  it("aula que demora e chega com o foco em Recarregar: o foco passa ao título", async () => {
    let arrive: () => void = () => {};
    const slow = new Promise<void>((resolve) => {
      arrive = resolve;
    });
    vi.mocked(loadLesson).mockImplementation(async (...asked) => {
      await slow;
      return real(...asked);
    });
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const { page } = await open();
      await act(() => vi.advanceTimersByTimeAsync(OVERDUE_MS + 500));
      within(page).getByRole("button", { name: "Recarregar a página" }).focus();
      await act(async () => arrive());
      await within(page).findByText(lesson.goal);
      expect(within(page).getByRole("heading", { level: 1 })).toHaveFocus();
    } finally {
      vi.useRealTimers();
    }
  });
});

it("tópico sem aula: diz que é um guia e deixa tudo aberto", async () => {
  const { page } = await openWithoutLesson();
  expect(page).toHaveTextContent("ainda está sendo escrita");
  expect(within(page).queryByText("Para ir além")).toBeNull();
  for (const name of ["O que estudar", "Mini-desafio", "Confira se aprendeu", "Estude com IA"])
    expect(within(page).getByRole("heading", { level: 2, name })).toBeInTheDocument();
  expect(within(page).getAllByRole("checkbox").length).toBeGreaterThan(3);
  expect(within(page).getByLabelText("Minhas anotações")).toBeInTheDocument();
  expect(loadLesson).not.toHaveBeenCalled();
});

it("modo foco tira menu e busca; Esc num campo não sai, fora dele sai", async () => {
  const { user, page } = await openWithoutLesson();
  const search = () => screen.queryByRole("combobox");
  expect(search()).not.toBeNull();
  await user.click(within(page).getByRole("button", { name: "Modo foco" }));
  expect(search()).toBeNull();
  await user.type(within(page).getByLabelText("Minhas anotações"), "x{Escape}");
  expect(search()).toBeNull();
  within(page).getByRole("button", { name: "Sair do foco" }).focus();
  await user.keyboard("{Escape}");
  expect(search()).not.toBeNull();
});

describe("todos os blocos e diagramas", () => {
  const diagrams: Record<DiagramData["type"], [DiagramData, string[]]> = {
    fluxo: [
      {
        type: "fluxo",
        direction: "horizontal",
        nodes: [
          { id: "a", label: "Fonte" },
          { id: "b", label: "Objeto", hint: "ainda sem endereço", accent: true },
        ],
        edges: [
          { from: "a", to: "b", label: "compila" },
          { from: "b", to: "a" },
        ],
      },
      ["Fonte leva a Objeto: compila", "Objeto leva a Fonte", "ainda sem endereço"],
    ],
    camadas: [
      { type: "camadas", layers: [{ label: "Transporte", text: "TCP" }, { label: "Rede" }] },
      ["Transporte", "TCP", "Rede"],
    ],
    sequencia: [
      {
        type: "sequencia",
        actors: ["Cliente", "Servidor"],
        messages: [
          { from: 0, to: 1, label: "pede" },
          { from: 1, to: 1, label: "confere" },
          { from: 1, to: 0, label: "responde", dashed: true },
        ],
      },
      ["pede", "confere", "responde"],
    ],
    memoria: [
      {
        type: "memoria",
        cells: [
          { label: "total", value: "42", address: "0x20" },
          { label: "p", value: "0x20", address: "0x24" },
        ],
        pointers: [{ from: 1, to: 0 }],
      },
      ["total", "42", "0x24"],
    ],
    "linha-do-tempo": [
      {
        type: "linha-do-tempo",
        events: [
          { label: "Hoje", text: "registre" },
          { label: "1 semana", text: "refaça" },
        ],
      },
      ["Hoje", "registre", "1 semana", "refaça"],
    ],
    arvore: [
      {
        type: "arvore",
        root: { label: "app/", children: [{ label: "main.c", hint: "começo" }] },
      },
      ["app/", "main.c", "começo"],
    ],
    ciclo: [
      { type: "ciclo", steps: [{ label: "Ler", text: "um trecho" }, { label: "Prever" }] },
      ["Ler", "um trecho", "Prever"],
    ],
    onda: [
      { type: "onda", signals: [{ name: "SCL", bits: "10z1" }], ticks: ["", "S", "", "P"] },
      ["SCL", "S", "P"],
    ],
  };
  const others: [Block, string[]][] = [
    [{ k: "lista", items: ["primeiro", "segundo"], ordered: true }, ["primeiro", "segundo"]],
    [
      {
        k: "codigo",
        lang: "c",
        title: "a.c",
        code: "int a;\nint b;",
        notes: [{ from: 2, text: "nota da linha dois" }],
        output: "saida",
      },
      ["int a;", "int b;", "nota da linha dois", "saida"],
    ],
    [{ k: "terminal", lines: [{ cmd: "ls" }, { out: "a.c" }] }, ["ls", "a.c"]],
    [
      { k: "tabela", caption: "legenda", head: ["Selo", "Uso"], rows: [["novo", "com cuidado"]] },
      ["legenda", "Selo", "Uso", "novo", "com cuidado"],
    ],
    [
      { k: "aviso", tone: "cuidado", title: "Titulo", text: "corpo" },
      ["Cuidado", "Titulo", "corpo"],
    ],
    [
      {
        k: "comparacao",
        left: { title: "Um", verdict: "evite", text: "mau" },
        right: { title: "Dois", verdict: "prefira", code: { lang: "js", code: "f()" } },
      },
      ["Evite", "Um", "mau", "Prefira", "Dois", "f()"],
    ],
  ];

  it("cada um mostra todo o seu texto, e a resposta do pense só depois do clique", async () => {
    const errors = vi.spyOn(console, "error");
    const blocks: Block[] = [
      ...others.map(([b]) => b),
      ...Object.values(diagrams).map(
        ([diagram], i): Block => ({
          k: "diagrama",
          caption: `legenda ${i}`,
          diagram,
        }),
      ),
      { k: "pense", question: "E agora?", answer: "Agora sim." },
    ];
    const [first, ...rest] = lesson.chapters;
    vi.mocked(loadLesson).mockResolvedValue({
      ...lesson,
      chapters: [{ ...(first as Lesson["chapters"][number]), blocks }, ...rest],
    });
    const { user, page } = await open();
    await within(page).findByText(lesson.goal);
    const scene = page.querySelector(".scene") as HTMLElement;
    for (const [, texts] of [...others, ...Object.values(diagrams)])
      for (const t of texts) expect(scene).toHaveTextContent(t);
    expect(scene.querySelectorAll("figure.dg")).toHaveLength(8);
    expect(scene).not.toHaveTextContent("Agora sim.");
    await user.click(within(scene).getByRole("button", { name: "Já respondi. Abrir" }));
    expect(scene).toHaveTextContent("Agora sim.");
    expect(errors).not.toHaveBeenCalled();
    errors.mockRestore();
  });
});
