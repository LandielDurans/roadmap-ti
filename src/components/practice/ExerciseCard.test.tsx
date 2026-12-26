// Moldura dos exercícios: o retorno ensina, a solução só vem depois de tentar, tudo funciona com o
// teclado e o que foi resolvido ou rascunhado volta na próxima visita.
import { act, render, screen, within } from "@testing-library/react";
import userEvent, { type UserEvent } from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { ProgressProvider, useProgress } from "@/application/progress/ProgressProvider";
import { CONTENT } from "@/content";
import type { Exercise } from "@/domain/lesson";
import { type AppStateV2, STORAGE_KEY_DRAFTS, STORAGE_KEY_V2 } from "@/domain/state";
import { createMemoryStorage, createSafeStorage } from "@/infrastructure/storage/safeStorage";
import { SITE } from "@/test/site";
import { ExerciseCard } from "./ExerciseCard";

const TOPIC = CONTENT.topics[0]?.id ?? "";
const base = {
  level: "pratica",
  title: "Título do exercício",
  prompt: "Enunciado.",
  hints: ["Primeira dica.", "Segunda dica."],
  explain: "Porque sim, explicado.",
} as const satisfies Partial<Exercise>;
const make = <T extends Exercise>(e: Omit<T, keyof typeof base> & Partial<T>): Exercise =>
  ({ ...base, hints: [...base.hints], ...e }) as unknown as Exercise;

const quiz = make({
  kind: "quiz",
  id: "quiz",
  options: [
    { text: "Conjunto", correct: true, feedback: "Não repete." },
    { text: "Lista", correct: false, feedback: "A lista aceita repetidos." },
    { text: "Vetor", correct: false, feedback: "O vetor tem tamanho fixo." },
  ],
});
const fill = make({
  kind: "lacunas",
  id: "lacunas",
  lang: "java",
  template: "int soma = {{1}};\nreturn {{2}};",
  blanks: [{ accept: ["0"] }, { accept: ["soma"] }],
});
const order = make({
  kind: "ordenar",
  id: "ordenar",
  items: ["DNS", "TCP", "TLS", "GET"],
});
const predict = make({
  kind: "prever",
  id: "prever",
  lang: "java",
  code: 'System.out.println("oi");',
  accept: ["oi"],
});
const number = make({ kind: "numero", id: "numero", answer: 300, tolerance: 5, unit: "Ω" });
const match = make({
  kind: "associar",
  id: "associar",
  pairs: [
    { left: "Publicado", right: "`git revert`" },
    { left: "Preparado", right: "`git restore`" },
    { left: "Pela metade", right: "`git stash`" },
  ],
});
const findLine = make({
  kind: "achar-linha",
  id: "achar-linha",
  lang: "java",
  code: "String nome = ler();\n\nString sql = base + nome;\nrodar(sql);",
  lines: [3],
});
const text = make({
  kind: "texto",
  id: "texto",
  starter: "",
  rules: [
    { name: "Diz o papel", must: ["atue como"], fix: "Comece pelo papel." },
    { name: "Tem 30 caracteres", minChars: 30, fix: "Está curto." },
  ],
  model: "Atue como revisor de acessibilidade em React.",
});

const button = (name: string | RegExp) => screen.getByRole("button", { name });
const maybe = (name: string | RegExp) => screen.queryByRole("button", { name });
const result = () => screen.getByRole("status");
const ordered = () =>
  screen.getAllByRole("listitem").map((li) => li.querySelector(".ex-order-text")?.textContent);

const Hydrated = () => (useProgress().hydrated ? <i data-testid="pronto" /> : null);

async function open(exercise: Exercise, mem = createMemoryStorage()) {
  const user = userEvent.setup();
  const view = render(
    <ProgressProvider content={SITE} storageFactory={() => createSafeStorage(() => mem)}>
      <ExerciseCard topicId={TOPIC} exercise={exercise} />
      <Hydrated />
    </ProgressProvider>,
  );
  await screen.findByTestId("pronto");
  const state = () => {
    act(() => {
      window.dispatchEvent(new Event("pagehide")); // grava já o que espera o debounce
    });
    return JSON.parse(mem.getItem(STORAGE_KEY_V2) ?? "null") as AppStateV2 | null;
  };
  return { user, mem, state, close: () => view.unmount() };
}
const solvedIn = (s: AppStateV2 | null) => s?.lessons?.[TOPIC]?.solved ?? [];

/** Resposta certa de cada tipo, só com o teclado ou com o toque nos botões. */
const ANSWERS: [Exercise, (u: UserEvent) => Promise<void>][] = [
  [quiz, async (u) => u.click(screen.getByLabelText("Conjunto"))],
  [
    fill,
    async (u) => {
      await u.type(screen.getByLabelText("Lacuna 1"), "0");
      await u.type(screen.getByLabelText("Lacuna 2"), "soma");
    },
  ],
  [
    order,
    async (u) => {
      for (const [to, name] of ["DNS", "TCP", "TLS", "GET"].entries())
        for (let at = ordered().indexOf(name); at > to; at--)
          await u.click(screen.getByLabelText(`Subir: ${name}`));
    },
  ],
  [predict, async (u) => u.type(screen.getByLabelText("Saída"), "oi")],
  [number, async (u) => u.type(screen.getByRole("textbox"), "300 Ω")],
  [
    match,
    async (u) => {
      for (const name of ["git revert", "git restore", "git stash"]) await u.click(button(name));
    },
  ],
  [findLine, async (u) => u.click(screen.getByRole("radio", { name: /String sql/ }))],
  [
    text,
    async (u) =>
      u.type(screen.getByLabelText("Seu texto"), "Atue como revisor de acessibilidade em React."),
  ],
];

describe("ExerciseCard", () => {
  it.each(ANSWERS)("$kind: acertar grava, explica e leva o foco ao retorno", async (e, answer) => {
    const t = await open(e);
    expect(screen.getByRole("region", { name: base.title })).toBeInTheDocument();
    expect(screen.queryByText(base.explain)).toBeNull();
    await answer(t.user);
    await t.user.click(button("Verificar"));
    expect(result()).toHaveTextContent("Certo");
    expect(result()).toHaveTextContent(base.explain);
    expect(result()).toHaveFocus();
    expect(screen.getByText("Resolvido")).toBeInTheDocument();
    const s = t.state();
    expect(solvedIn(s)).toEqual([e.id]);
    expect(s?.topics[TOPIC]?.status).toBe("doing");
  });

  it.each(ANSWERS)(
    "$kind: fechar no meio e voltar traz a resposta; resolvido continua",
    async (e, answer) => {
      const first = await open(e);
      await answer(first.user);
      first.close(); // fecha antes de verificar
      const second = await open(e, first.mem);
      expect(solvedIn(second.state())).toEqual([]);
      await second.user.click(button("Verificar"));
      expect(result()).toHaveTextContent("Certo");
      second.close();
      first.mem.removeItem(STORAGE_KEY_DRAFTS); // sem o rascunho, continua resolvido
      const third = await open(e, first.mem);
      expect(result()).toHaveTextContent("Resolvido");
      expect(result()).not.toHaveFocus();
      expect(maybe("Verificar")).toBeNull();
      third.close();
    },
  );

  it("vazio não conta como tentativa nem libera a solução", async () => {
    const t = await open(fill);
    await t.user.click(button("Verificar"));
    expect(result()).not.toHaveTextContent("Ainda não");
    expect(result().textContent).not.toBe("");
    expect(maybe(/^Ver solução/)).toBeNull();
    expect(solvedIn(t.state())).toEqual([]);
  });

  it("errar diz onde olhar, sem entregar a resposta, e libera a solução", async () => {
    const t = await open(fill);
    expect(maybe(/^Ver solução/)).toBeNull();
    await t.user.type(screen.getByLabelText("Lacuna 1"), "0");
    await t.user.type(screen.getByLabelText("Lacuna 2"), "total{Enter}");
    expect(result()).toHaveTextContent("Ainda não");
    expect(result()).toHaveTextContent("lacuna 2");
    expect(result()).not.toHaveTextContent("soma");
    // Certo e errado também em texto e estado, não só na cor.
    expect(screen.getByLabelText("Lacuna 1").parentElement).toHaveTextContent("certo");
    expect(screen.getByLabelText("Lacuna 2")).toBeInvalid();
    expect(screen.queryByText(base.explain)).toBeNull();

    const see = button(/^Ver solução/);
    expect(see).toHaveAttribute("aria-expanded", "false");
    await t.user.click(see);
    expect(see).toHaveAttribute("aria-expanded", "true");
    const solution = screen.getByRole("region", { name: "Solução" });
    expect(within(solution).getByDisplayValue("soma")).toBeInTheDocument();
    expect(solution).toHaveTextContent(base.explain);
    expect(solvedIn(t.state())).toEqual([]);
  });

  it("mexer depois de errar limpa a marca só do que mudou", async () => {
    const t = await open(fill);
    await t.user.type(screen.getByLabelText("Lacuna 1"), "9");
    await t.user.type(screen.getByLabelText("Lacuna 2"), "x{Enter}");
    await t.user.type(screen.getByLabelText("Lacuna 1"), "{Backspace}0");
    expect(screen.getByLabelText("Lacuna 1")).toBeValid();
    expect(screen.getByLabelText("Lacuna 2")).toBeInvalid();
  });

  it("dicas abrem uma por vez, são anunciadas, e a última libera a solução", async () => {
    const t = await open(number);
    await t.user.click(button(/^Dica/));
    const first = screen.getByText("Primeira dica.");
    expect(first.closest("[aria-live]")).toHaveAttribute("aria-live", "polite");
    expect(screen.queryByText("Segunda dica.")).toBeNull();
    expect(maybe(/^Ver solução/)).toBeNull();
    await t.user.click(button(/^Dica/));
    // O botão sai da tela: o foco vai para a dica em vez de voltar ao topo da página.
    expect(maybe(/^Dica/)).toBeNull();
    expect(screen.getByText("Segunda dica.").closest("li")).toHaveFocus();
    expect(button(/^Ver solução/)).toBeInTheDocument();
  });

  it("refazer limpa a resposta e o foco volta para ela; o resolvido não se perde", async () => {
    const t = await open(quiz);
    await t.user.click(screen.getByLabelText("Conjunto"));
    await t.user.click(button("Verificar"));
    await t.user.click(button("Refazer"));
    expect(screen.getAllByRole("radio").some((r) => (r as HTMLInputElement).checked)).toBe(false);
    expect(screen.getAllByRole("radio")).toContain(document.activeElement);
    await t.user.click(screen.getByLabelText("Lista"));
    await t.user.click(button("Verificar"));
    expect(result()).toHaveTextContent("A lista aceita repetidos.");
    expect(screen.getByText("Resolvido")).toBeInTheDocument();
    expect(solvedIn(t.state())).toEqual(["quiz"]);
  });

  it("ordenar só com o teclado: o foco acompanha o item e a posição é dita", async () => {
    const t = await open(order);
    const [first = ""] = ordered();
    button(`Descer: ${first}`).focus();
    await t.user.keyboard("{Enter}{Enter}");
    expect(ordered()[2]).toBe(first);
    expect(button(`Descer: ${first}`)).toHaveFocus();
    expect(screen.getByText("Agora na posição 3 de 4.")).toBeInTheDocument();
    await t.user.keyboard("{Enter}{Enter}{Enter}");
    expect(ordered()[3]).toBe(first);
    expect(button(`Descer: ${first}`)).toHaveAttribute("aria-disabled", "true");
    expect(button(`Descer: ${first}`)).toHaveFocus();
  });

  it("associar só com o teclado: o foco segue para o próximo par e tocar desfaz", async () => {
    const t = await open(match);
    button("git stash").focus();
    await t.user.keyboard("{Enter}");
    const slot = button("Par de Publicado: git stash. Tocar tira daqui.");
    expect(document.activeElement).toHaveAttribute("data-option");
    slot.focus();
    await t.user.keyboard("{Enter}");
    expect(button("Par de Publicado: vazio")).toHaveFocus();
    expect(button("git stash")).toBeInTheDocument();
  });

  it("texto: ponto não achado pode ser confirmado, e a confirmação volta com o rascunho", async () => {
    const t = await open(text);
    const box = screen.getByLabelText("Seu texto");
    await t.user.type(box, "Aja como revisor de acessibilidade em React.");
    expect(screen.queryByRole("checkbox")).toBeNull();
    await t.user.click(button("Verificar"));
    expect(result()).toHaveTextContent("Não achei um ponto: Comece pelo papel.");
    await t.user.click(
      screen.getByRole("checkbox", { name: /Meu texto já faz isso: Diz o papel/ }),
    );
    t.state();
    t.close();
    const again = await open(text, t.mem);
    await again.user.click(button("Verificar"));
    expect(result()).toHaveTextContent("Certo");
    expect(solvedIn(again.state())).toEqual(["texto"]);
  });

  it("texto: tamanho não se confirma, e rascunho antigo (só o texto) continua valendo", async () => {
    const mem = createMemoryStorage();
    const items = { [`${TOPIC}/texto`]: { text: JSON.stringify("Atue como revisor."), at: 1 } };
    mem.setItem(STORAGE_KEY_DRAFTS, JSON.stringify({ version: 1, items }));
    const t = await open(text, mem);
    expect(screen.getByLabelText("Seu texto")).toHaveValue("Atue como revisor.");
    await t.user.click(button("Verificar"));
    expect(result()).toHaveTextContent("Está curto.");
    expect(screen.queryByRole("checkbox")).toBeNull();
  });

  it("rascunho de outra versão do exercício é ignorado", async () => {
    const mem = createMemoryStorage();
    const items = { [`${TOPIC}/quiz`]: { text: "[9]", at: 1 } };
    mem.setItem(STORAGE_KEY_DRAFTS, JSON.stringify({ version: 1, items }));
    await open(quiz, mem);
    expect(screen.getAllByRole("radio").some((r) => (r as HTMLInputElement).checked)).toBe(false);
  });

  it("trocar de exercício no mesmo lugar não herda resposta nem dicas", async () => {
    const user = userEvent.setup();
    const tree = (e: Exercise) => (
      <ProgressProvider
        content={SITE}
        storageFactory={() => createSafeStorage(() => createMemoryStorage())}
      >
        <ExerciseCard topicId={TOPIC} exercise={e} />
      </ProgressProvider>
    );
    const view = render(tree(number));
    await user.type(screen.getByRole("textbox"), "10");
    await user.click(button(/^Dica/));
    view.rerender(tree({ ...number, id: "outro" }));
    expect(screen.getByRole("textbox")).toHaveValue("");
    expect(screen.queryByText("Primeira dica.")).toBeNull();
  });
});
