// Laboratório sob demanda: rede que falha, laboratório que quebra e o contrato entregue a ele.
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { LabProps } from "../types";
import { type LabExercise, LabHost, type LoadLab } from "./LabHost";

const exercise: LabExercise = {
  kind: "codigo",
  id: "lab",
  level: "desafio",
  title: "Lab",
  prompt: "p",
  runtime: "java",
  starter: "",
  solution: "",
  tests: [],
  hints: ["d"],
  explain: "e",
};
const props = (): LabProps<LabExercise> => ({
  exercise,
  solved: false,
  onSolved: vi.fn(),
  draft: "rascunho",
  onDraft: vi.fn(),
});
function Fake({ draft, onSolved }: LabProps<LabExercise>) {
  return (
    <button type="button" onClick={onSolved}>
      laboratório com {draft}
    </button>
  );
}
let broken = true;
function Flaky(p: LabProps<LabExercise>) {
  if (broken) throw new Error("quebrou");
  return <Fake {...p} />;
}

afterEach(() => vi.unstubAllGlobals());

describe("LabHost", () => {
  it("a rede falha, avisa, e 'Tentar de novo' busca outra vez", async () => {
    const load = vi
      .fn<LoadLab>()
      .mockRejectedValueOnce(new Error("ChunkLoadError"))
      .mockResolvedValue(Fake);
    const p = props();
    render(<LabHost {...p} load={load} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("não carregou");
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    await userEvent.click(await screen.findByRole("button", { name: "laboratório com rascunho" }));
    expect(load).toHaveBeenCalledTimes(2);
    expect(load).toHaveBeenLastCalledWith("codigo");
    expect(p.onSolved).toHaveBeenCalledOnce();
  });

  it("o laboratório quebra ao desenhar: a aula continua e dá para reabrir", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    render(<LabHost {...props()} load={async () => Flaky} />);
    expect(await screen.findByRole("alert")).toHaveTextContent("O rascunho está guardado");
    broken = false;
    await userEvent.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByText("laboratório com rascunho")).toBeInTheDocument();
  });

  it("só baixa quando chega perto da tela", async () => {
    let enter = () => {};
    vi.stubGlobal(
      "IntersectionObserver",
      class {
        constructor(cb: (entries: { isIntersecting: boolean }[]) => void) {
          enter = () => cb([{ isIntersecting: true }]);
        }
        observe() {}
        disconnect() {}
      },
    );
    const load = vi.fn<LoadLab>().mockResolvedValue(Fake);
    render(<LabHost {...props()} load={load} />);
    expect(screen.getByRole("status")).toHaveTextContent("Abrindo o laboratório");
    expect(load).not.toHaveBeenCalled();
    enter();
    expect(await screen.findByText("laboratório com rascunho")).toBeInTheDocument();
  });
});
