import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Activity } from "react";
import { describe, expect, it, vi } from "vitest";
import { Dialog } from "./Dialog";

describe("Dialog", () => {
  const inside = (mode: "visible" | "hidden", onClose: () => void) => (
    <Activity mode={mode}>
      <Dialog open onClose={onClose} title="Projeto">
        <a href="#topico-x">Tópico</a>
      </Dialog>
    </Activity>
  );

  it("fecha quando a tela em volta é escondida, sem avisar quem manda nele, e reabre na volta", async () => {
    const onClose = vi.fn();
    const { container, rerender } = render(inside("visible", onClose));
    const dialog = container.querySelector("dialog");
    expect(dialog?.open).toBe(true);
    rerender(inside("hidden", onClose));
    await waitFor(() => expect(dialog?.open, "aberto e invisível trava a página").toBe(false));
    // O aviso de fechamento chega depois; aqui ele não pode mexer no endereço da tela nova.
    await new Promise((done) => setTimeout(done, 20));
    expect(onClose).not.toHaveBeenCalled();
    rerender(inside("visible", onClose));
    await waitFor(() => expect(dialog?.open).toBe(true));
  });

  it("reaberta na volta, a janela ainda devolve o foco a quem a abriu", async () => {
    const both = (mode: "visible" | "hidden", open: boolean) => (
      <Activity mode={mode}>
        <button type="button">Abrir</button>
        <Dialog open={open} onClose={() => {}} title="Projeto">
          texto
        </Dialog>
      </Activity>
    );
    const { container, rerender } = render(both("visible", false));
    const opener = screen.getByRole("button", { name: "Abrir" });
    opener.focus();
    rerender(both("visible", true));
    expect(screen.getByRole("heading", { name: "Projeto" })).toHaveFocus();
    rerender(both("hidden", true));
    // A tela nova fica com o foco em outro lugar; aqui, em lugar nenhum.
    (document.activeElement as HTMLElement).blur();
    rerender(both("visible", true));
    const dialog = container.querySelector("dialog");
    await waitFor(() => expect(dialog?.open).toBe(true));
    dialog?.close();
    await waitFor(() => expect(opener).toHaveFocus());
  });

  it("clicar fora fecha; clicar no conteúdo, não", () => {
    const onClose = vi.fn();
    render(
      <Dialog open onClose={onClose} title="Projeto">
        <p>texto</p>
      </Dialog>,
    );
    const dialog = screen.getByRole("dialog");
    fireEvent.click(screen.getByText("texto"));
    expect(dialog).toHaveAttribute("open");
    // O clique no véu chega ao próprio <dialog>.
    fireEvent.click(dialog);
    expect(dialog).not.toHaveAttribute("open");
    expect(onClose).toHaveBeenCalledOnce();
  });
});
