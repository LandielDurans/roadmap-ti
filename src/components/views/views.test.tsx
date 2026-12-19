import { act, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { App } from "@/components/App";
import { inputText } from "@/test/fixtures/migration";

async function go(hash: string) {
  await act(async () => {
    window.location.hash = hash;
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  });
}

beforeEach(() => {
  vi.restoreAllMocks();
  localStorage.clear();
  window.history.replaceState(null, "", "/");
});

describe("views", () => {
  const VIEWS: [string, RegExp][] = [
    ["#inicio", /Sistemas Embarcados/],
    ["#roadmap", /^Roadmap$/],
    ["#trilhas", /^Trilhas$/],
    ["#projetos", /^Projetos$/],
    ["#carreira", /Carreira & Entrevistas/],
    ["#glossario", /^Glossário$/],
    ["#plano", /Plano de estudo/],
    ["#sobre", /Sobre e como usar/],
  ];

  it("renderiza as 8 views sem erro, com um único h1 cada", async () => {
    const errors = vi.spyOn(console, "error");
    render(<App />);
    await waitFor(() => expect(document.documentElement.dataset.hydrated).toBe("true"));
    for (const [hash, title] of VIEWS) {
      await go(hash);
      const h1s = screen.getAllByRole("heading", { level: 1 });
      expect(h1s).toHaveLength(1);
      expect(h1s[0]).toHaveTextContent(title);
    }
    expect(errors).not.toHaveBeenCalled();
  });

  it("drawer do tópico mostra <stdint.h> como texto e devolve o foco ao card", async () => {
    const user = userEvent.setup();
    render(<App />);
    await go("#roadmap");
    const card = document.querySelector<HTMLAnchorElement>('a[href="#topico-c-para-embarcados"]');
    expect(card).not.toBeNull();
    card?.focus();
    await user.keyboard("{Enter}");
    await go("#topico-c-para-embarcados");
    const dialog = await screen.findByRole("dialog");
    expect(within(dialog).getAllByText("<stdint.h>").length).toBeGreaterThan(0);
    expect(dialog.querySelector("h2")).toHaveFocus();
    // marcar um subtópico muda o status para "Em andamento"
    await user.click(within(dialog).getAllByRole("checkbox")[0] as HTMLElement);
    expect(within(dialog).getByRole("radio", { name: /Em andamento/ })).toHaveAttribute(
      "aria-checked",
      "true",
    );
    await user.click(within(dialog).getByRole("button", { name: "Fechar tópico" }));
    await waitFor(() => expect(window.location.hash).toBe("#roadmap"));
    await waitFor(() =>
      expect(document.activeElement?.getAttribute("href")).toBe("#topico-c-para-embarcados"),
    );
  });

  it("anotação digitada e aba fechada na hora é salva (auditoria #1)", async () => {
    const user = userEvent.setup();
    render(<App />);
    await waitFor(() => expect(document.documentElement.dataset.hydrated).toBe("true"));
    await go("#topico-c-para-embarcados");
    const dialog = await screen.findByRole("dialog");
    await user.type(within(dialog).getByLabelText("Minhas anotações"), "nota rapida");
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
    render(<App />);
    expect(
      await screen.findByText("Trouxemos seu progresso da versão anterior."),
    ).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/^Roadmap$/);
  });

  it("V2 danificada: Sobre oferece copiar o conteúdo bruto (auditoria #3)", async () => {
    localStorage.setItem("roadmap_ti_2026_state_v2", '{"version":2,"topics":{');
    window.history.replaceState(null, "", "/#sobre");
    render(<App />);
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
    render(<App />);
    await go("#topico-c-para-embarcados");
    const dialog = await screen.findByRole("dialog");
    await user.click(within(dialog).getByRole("button", { name: "Copiar prompt" }));
    const area = await screen.findByLabelText("Texto para copiar");
    expect((area as HTMLTextAreaElement).value.length).toBeGreaterThan(20);
  });

  it("importação mostra a prévia de um export da v1 e aplica com backup", async () => {
    const user = userEvent.setup();
    render(<App />);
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
    render(<App />);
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
    render(<App />);
    expect(await screen.findByText(/progresso não será salvo/)).toBeInTheDocument();
  });

  it("hash inválido cai no início", async () => {
    render(<App />);
    await go("#topico-nao-existe");
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(/Sistemas Embarcados/);
  });
});
