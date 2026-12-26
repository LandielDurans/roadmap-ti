import { render, waitFor } from "@testing-library/react";
import { Activity } from "react";
import { describe, expect, it, vi } from "vitest";
import { Dialog } from "./Dialog";

describe("Dialog", () => {
  const screen = (mode: "visible" | "hidden", onClose: () => void) => (
    <Activity mode={mode}>
      <Dialog open onClose={onClose} title="Projeto">
        <a href="#topico-x">Tópico</a>
      </Dialog>
    </Activity>
  );

  it("fecha quando a tela em volta é escondida, sem avisar quem manda nele, e reabre na volta", async () => {
    const onClose = vi.fn();
    const { container, rerender } = render(screen("visible", onClose));
    const dialog = container.querySelector("dialog");
    expect(dialog?.open).toBe(true);
    rerender(screen("hidden", onClose));
    await waitFor(() => expect(dialog?.open, "aberto e invisível trava a página").toBe(false));
    // O aviso de fechamento chega depois; aqui ele não pode mexer no endereço da tela nova.
    await new Promise((done) => setTimeout(done, 20));
    expect(onClose).not.toHaveBeenCalled();
    rerender(screen("visible", onClose));
    await waitFor(() => expect(dialog?.open).toBe(true));
  });
});
