import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ProgressProvider } from "@/application/progress/ProgressProvider";
import { CONTENT } from "@/content";
import type { CircuitExercise, RegisterExercise, SignalExercise } from "@/domain/lesson";
import { createMemoryStorage, createSafeStorage } from "@/infrastructure/storage/safeStorage";
import { SITE } from "@/test/site";
import CircuitLab from "../CircuitLab";
import { ExerciseCard } from "../ExerciseCard";
import RegisterLab from "../RegisterLab";
import SignalLab from "../SignalLab";

const text = {
  title: "x",
  prompt: "x",
  level: "pratica" as const,
  hints: ["x"],
  explain: "x",
};
const led: CircuitExercise = {
  ...text,
  kind: "circuito",
  id: "led",
  circuit: { model: "led", vin: 3.3, vf: 2 },
  goals: [{ name: "Corrente do pino", measure: "current", min: 3, max: 8, unit: "mA" }],
  solution: { r: 270 },
};
const uart: SignalExercise = {
  ...text,
  kind: "sinal",
  id: "uart",
  signal: { bus: "uart", baud: 115200, bytes: [0x4f] },
  asks: [
    { label: "Duração de um bit", accept: ["8,68 µs"] },
    { label: "Byte transmitido", accept: ["0x4F"] },
  ],
};
const moder: RegisterExercise = {
  ...text,
  kind: "registrador",
  id: "moder",
  register: {
    name: "GPIOA->MODER",
    bits: 32,
    initial: 0xa8000000,
    fields: [
      {
        name: "MODER5",
        high: 11,
        low: 10,
        values: { "0b00": "entrada", "0b01": "saída" },
        text: "Modo de PA5.",
      },
    ],
  },
  target: 0xa8000400,
};

const setup = () => ({ solved: false, onSolved: vi.fn(), draft: null, onDraft: vi.fn() });
const verify = () => screen.getByRole("button", { name: "Verificar" });

describe("circuito", () => {
  it("começa fora da meta e diz a causa", async () => {
    const p = setup();
    render(<CircuitLab exercise={led} {...p} />);
    const goals = screen.getByRole("list", { name: "Metas" });
    expect(within(goals).getByText(/Está abaixo\. R alto demais/)).toBeInTheDocument();
    await userEvent.click(verify());
    expect(p.onSolved).not.toHaveBeenCalled();
    expect(screen.getByText(/Falta 1 meta/)).toBeInTheDocument();
  });

  it("aceita valor digitado como na bancada, avisa do valor que não existe e aprova", async () => {
    const p = setup();
    render(<CircuitLab exercise={led} {...p} />);
    const field = screen.getByRole("textbox", { name: /^R/ });
    await userEvent.clear(field);
    await userEvent.type(field, "250R{Enter}");
    expect(field).toHaveValue("270 Ω");
    expect(screen.getByText(/250 Ω não existe em E12: usei 270 Ω/)).toBeInTheDocument();
    await userEvent.click(verify());
    await userEvent.click(verify());
    expect(p.onSolved).toHaveBeenCalledTimes(1);
    // Depois de aprovar, mostra o pior caso com peças de 5%.
    expect(screen.getByText(/vai de 4,59 mA a 5,07 mA/)).toBeInTheDocument();
  });

  it("setas andam na série escolhida e Page Up anda uma década", async () => {
    render(<CircuitLab exercise={led} {...setup()} />);
    const slider = screen.getByRole("slider");
    const field = screen.getByRole("textbox", { name: /^R/ });
    expect(slider).toHaveAttribute("aria-valuetext", "10 kΩ");
    field.focus();
    await userEvent.keyboard("{ArrowDown}");
    expect(field).toHaveValue("8,2 kΩ");
    await userEvent.click(screen.getByRole("radio", { name: "E24" }));
    field.focus();
    await userEvent.keyboard("{ArrowUp}");
    expect(field).toHaveValue("9,1 kΩ");
    slider.focus();
    await userEvent.keyboard("{PageDown}");
    expect(field).toHaveValue("910 Ω");
    // Voltar para E12 leva ao valor mais próximo que existe lá.
    await userEvent.click(screen.getByRole("radio", { name: "E12" }));
    expect(field).toHaveValue("1 kΩ");
  });

  it("LED acima do limite queima no esquema", async () => {
    render(<CircuitLab exercise={led} {...setup()} />);
    const field = screen.getByRole("textbox", { name: /^R/ });
    await userEvent.clear(field);
    await userEvent.type(field, "33{Enter}");
    expect(screen.getByRole("img", { name: /O LED queimou/ })).toBeInTheDocument();
  });

  it("multímetro troca a medida e diz onde pôr as pontas", async () => {
    render(<CircuitLab exercise={led} {...setup()} />);
    await userEvent.click(screen.getByRole("radio", { name: "Tensão em R" }));
    expect(screen.getByRole("status")).toHaveTextContent("1,30V");
    expect(screen.getByText("Uma ponta de cada lado do resistor.")).toBeInTheDocument();
  });

  it("volta do rascunho, e rascunho estragado não derruba a tela", () => {
    const { unmount } = render(
      <CircuitLab exercise={led} {...setup()} draft={'{"values":{"r":330},"series":"E24"}'} />,
    );
    expect(screen.getByRole("textbox", { name: /^R/ })).toHaveValue("330 Ω");
    unmount();
    for (const draft of ["{", "[]", "null", '{"values":{"r":-1}}', '{"values":7}']) {
      const again = render(<CircuitLab exercise={led} {...setup()} draft={draft} />);
      expect(screen.getByRole("textbox", { name: /^R/ })).toHaveValue("10 kΩ");
      again.unmount();
    }
  });
});

describe("rascunho", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });
  afterEach(() => {
    vi.useRealTimers();
  });
  it("arrastar o controle salva uma vez só, com o último valor; sair da tela salva na hora", () => {
    const p = setup();
    const { unmount } = render(<CircuitLab exercise={led} {...p} />);
    const slider = screen.getByRole("slider");
    for (const value of ["20", "21", "22"]) fireEvent.change(slider, { target: { value } });
    expect(p.onDraft).not.toHaveBeenCalled();
    act(() => vi.advanceTimersByTime(400));
    expect(p.onDraft).toHaveBeenCalledTimes(1);
    expect(JSON.parse(p.onDraft.mock.calls[0]?.[0])).toEqual({ values: { r: 680 }, series: "E12" });
    fireEvent.change(slider, { target: { value: "5" } });
    unmount();
    expect(p.onDraft).toHaveBeenCalledTimes(2);
  });
});

describe("moldura", () => {
  const labs: [string, (p: ReturnType<typeof setup>) => ReactNode][] = [
    ["circuito", (p) => <CircuitLab exercise={led} {...p} />],
    ["sinal", (p) => <SignalLab exercise={uart} {...p} />],
    ["registrador", (p) => <RegisterLab exercise={moder} {...p} />],
  ];
  // A moldura libera "Ver solução" no primeiro rascunho: olhar e medir ainda não é mexer.
  it.each(labs)("%s: abrir, olhar, verificar e sair não gera rascunho", async (_, lab) => {
    const p = setup();
    const { unmount } = render(lab(p));
    for (const field of screen.getAllByRole("textbox")) {
      await userEvent.click(field);
      await userEvent.tab();
    }
    for (const radio of screen.queryAllByRole("radio", { name: /Tensão em R|Subida/ }))
      await userEvent.click(radio);
    await userEvent.click(verify());
    await userEvent.click(screen.getByRole("button", { name: "Voltar ao começo" }));
    unmount();
    expect(p.onDraft).not.toHaveBeenCalled();
  });

  it("voltar ao começo desfaz a mudança e guarda isso", async () => {
    const p = setup();
    const { unmount } = render(<CircuitLab exercise={led} {...p} />);
    const field = screen.getByRole("textbox", { name: /^R/ });
    await userEvent.clear(field);
    await userEvent.type(field, "270{Enter}");
    await userEvent.click(screen.getByRole("button", { name: "Voltar ao começo" }));
    expect(field).toHaveValue("10 kΩ");
    unmount();
    expect(JSON.parse(p.onDraft.mock.lastCall?.[0])).toEqual({
      values: { r: 10000 },
      series: "E12",
    });
  });

  it("no cartão real: solução só depois de mexer, enunciado uma vez, explicação ao resolver", async () => {
    render(
      <ProgressProvider
        content={SITE}
        storageFactory={() => createSafeStorage(createMemoryStorage)}
      >
        <ExerciseCard
          topicId={CONTENT.topics[0]?.id ?? ""}
          exercise={{ ...led, prompt: "Escolha o resistor.", explain: "Porque limita a corrente." }}
        />
      </ProgressProvider>,
    );
    const field = await screen.findByRole("textbox", { name: /^R/ }, { timeout: 5000 });
    expect(screen.getAllByText("Escolha o resistor.")).toHaveLength(1);
    await userEvent.click(verify());
    expect(screen.queryByRole("button", { name: "Ver solução" })).not.toBeInTheDocument();
    await userEvent.clear(field);
    await userEvent.type(field, "1k{Enter}");
    expect(await screen.findByRole("button", { name: "Ver solução" })).toBeInTheDocument();
    await userEvent.clear(field);
    await userEvent.type(field, "270{Enter}");
    await userEvent.click(verify());
    expect(screen.getAllByText("Porque limita a corrente.")).toHaveLength(1);
  });
});

describe("sinal", () => {
  it("mede um bit andando com os cursores de borda em borda", async () => {
    render(<SignalLab exercise={uart} {...setup()} />);
    const a = screen.getByRole("slider", { name: /Cursor A/ });
    const b = screen.getByRole("slider", { name: /Cursor B/ });
    a.focus();
    await userEvent.keyboard("{Home}{ArrowRight}");
    b.focus();
    await userEvent.keyboard("{Home}{ArrowRight}{ArrowRight}");
    expect(screen.getByText("8,681 µs")).toBeInTheDocument();
    expect(screen.getByText("115,2 kHz")).toBeInTheDocument();
    expect(b).toHaveAttribute("aria-valuetext", expect.stringContaining("TX em 1"));
  });

  it("explica a leitura invertida e só aprova com tudo certo", async () => {
    const p = setup();
    render(<SignalLab exercise={uart} {...p} />);
    await userEvent.type(screen.getByRole("textbox", { name: /Duração/ }), "8,68");
    const byte = screen.getByRole("textbox", { name: /Byte/ });
    await userEvent.type(byte, "f2{Enter}");
    expect(
      screen.getByText(/primeiro bit depois do start é o menos significativo/),
    ).toBeInTheDocument();
    expect(byte).toBeInvalid();
    expect(p.onSolved).not.toHaveBeenCalled();
    expect(screen.queryByText("0x4F")).not.toBeInTheDocument();
    await userEvent.clear(byte);
    await userEvent.type(byte, "4f{Enter}");
    expect(p.onSolved).toHaveBeenCalledTimes(1);
    expect(screen.getByText("0x4F")).toBeInTheDocument();
  });

  it("a grade de bits numera do 0 ao 7 depois do start", async () => {
    const { container } = render(<SignalLab exercise={uart} {...setup()} />);
    await userEvent.selectOptions(screen.getByRole("combobox"), "115200");
    const cells = [...container.querySelectorAll(".bench-cell-name")].map((c) => c.textContent);
    expect(cells.join("")).toBe("S01234567F");
  });
});

describe("registrador", () => {
  it("liga o bit, mostra o efeito em palavras e a linha de C", async () => {
    const p = setup();
    render(<RegisterLab exercise={moder} {...p} />);
    expect(screen.getByRole("combobox")).toHaveDisplayValue("0b00: entrada");
    await userEvent.click(screen.getByRole("button", { name: "Bit 10, MODER5" }));
    expect(screen.getByRole("combobox")).toHaveDisplayValue("0b01: saída");
    expect(screen.getByRole("textbox")).toHaveValue("0xA8000400");
    expect(screen.getByText("GPIOA->MODER |= 0x00000400u;")).toBeInTheDocument();
    await userEvent.click(verify());
    expect(p.onSolved).toHaveBeenCalledTimes(1);
  });

  it("escrever por cima apaga bits alheios, e a tela aponta isso", async () => {
    const p = setup();
    render(<RegisterLab exercise={moder} {...p} />);
    const hex = screen.getByRole("textbox");
    await userEvent.clear(hex);
    await userEvent.type(hex, "0x400{Enter}");
    await userEvent.click(verify());
    expect(p.onSolved).not.toHaveBeenCalled();
    expect(
      screen.getByText(/mexeu em bits que este exercício manda preservar/),
    ).toBeInTheDocument();
  });

  it("teclado: um só ponto de parada, setas andam e 1 liga", async () => {
    render(<RegisterLab exercise={moder} {...setup()} />);
    const bit = (n: string) => screen.getByRole("button", { name: new RegExp(`^Bit ${n},`) });
    expect(
      screen.getAllByRole("button", { name: /^Bit/ }).filter((b) => b.tabIndex === 0),
    ).toHaveLength(1);
    bit("11").focus();
    await userEvent.keyboard("{ArrowRight}1");
    expect(bit("10")).toHaveFocus();
    expect(bit("10")).toHaveAttribute("aria-pressed", "true");
    await userEvent.keyboard("0{Home}");
    expect(bit("10")).toHaveAttribute("aria-pressed", "false");
    expect(bit("31")).toHaveFocus();
  });
});
