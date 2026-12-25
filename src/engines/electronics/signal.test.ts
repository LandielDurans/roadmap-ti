// @vitest-environment node
// A onda é lida de volta por decodificadores escritos à parte, que só olham níveis e bordas.
import { describe, expect, it } from "vitest";
import type { SignalExercise } from "@/domain/lesson";
import {
  buildWave,
  type Channel,
  checkSignal,
  diagnose,
  levelAt,
  reverseBits,
  type Signal,
  sameAnswer,
  samplePoints,
  type Wave,
} from "./signal";

const ch = (w: Wave, name: string): Channel => {
  const found = w.channels.find((c) => c.name === name);
  if (!found) throw new Error(`sem canal ${name}`);
  return found;
};
const bitsToByte = (bits: number[]) => bits.reduce((v, b) => v * 2 + b, 0);

/** Receptor UART: acha a borda de descida e amostra no meio de cada bit. */
function readUart(w: Wave, baud: number, parity?: "par" | "impar") {
  const tx = ch(w, "TX");
  const bit = 1 / baud;
  const out: { byte: number; framing: boolean; parity: boolean }[] = [];
  let after = -1;
  for (const e of tx.edges) {
    if (e.level !== 0 || e.t < after) continue;
    const at = (n: number) => Number(levelAt(tx, e.t + (n + 0.5) * bit));
    const data = [8, 7, 6, 5, 4, 3, 2, 1].map(at);
    const n = parity ? 10 : 9;
    const ones = data.filter(Boolean).length + (parity ? at(9) : 0);
    out.push({
      byte: bitsToByte(data),
      framing: at(n) === 1,
      parity: !parity || ones % 2 === (parity === "par" ? 0 : 1),
    });
    after = e.t + (n + 0.5) * bit;
  }
  return out;
}

/** Máquina de estados de I2C guiada só pelas bordas. */
function readI2c(w: Wave) {
  const [scl, sda] = [ch(w, "SCL"), ch(w, "SDA")];
  const edges = [
    ...scl.edges.map((e) => ({ ...e, on: "scl" })),
    ...sda.edges.map((e) => ({ ...e, on: "sda" })),
  ].sort((a, b) => a.t - b.t);
  const events: string[] = [];
  let bits: number[] = [];
  for (const e of edges) {
    if (e.on === "sda" && levelAt(scl, e.t) === 1) {
      events.push(e.level === 0 ? "S" : "P");
      bits = [];
    } else if (e.on === "scl" && e.level === 1) {
      bits.push(Number(levelAt(sda, e.t)));
      if (bits.length === 9) {
        events.push(bitsToByte(bits.slice(0, 8)).toString(16), bits[8] === 0 ? "A" : "N");
        bits = [];
      }
    }
  }
  return events.join(" ");
}

function readSpi(w: Wave, cpol: 0 | 1, cpha: 0 | 1) {
  const [cs, clk] = [ch(w, "CS"), ch(w, "SCLK")];
  // CPOL 0/CPHA 0 e CPOL 1/CPHA 1 amostram na subida; os outros dois, na descida.
  const edge = cpol === cpha ? 1 : 0;
  const read = (name: string) => {
    const bits = clk.edges
      .filter((e) => e.level === edge && levelAt(cs, e.t) === 0)
      // Um instante antes da borda: é o valor que respeita o tempo de setup.
      .map((e) => Number(levelAt(ch(w, name), e.t - w.bit * 0.05)));
    const out: number[] = [];
    for (let i = 0; i + 8 <= bits.length; i += 8) out.push(bitsToByte(bits.slice(i, i + 8)));
    return out;
  };
  return { mosi: read("MOSI"), miso: read("MISO") };
}

describe("UART", () => {
  const bytes = [0x4f, 0x4b, 0x00, 0xff, 0x55, 0xa1];
  it.each([undefined, "par", "impar"] as const)("8 bits, paridade %s", (parity) => {
    const w = buildWave({ bus: "uart", baud: 115200, bytes, parity });
    const got = readUart(w, 115200, parity);
    expect(got.map((g) => g.byte)).toEqual(bytes);
    expect(got.every((g) => g.framing && g.parity)).toBe(true);
  });
  it("paridade trocada seria percebida (controle do decodificador)", () => {
    const w = buildWave({ bus: "uart", baud: 9600, bytes, parity: "par" });
    expect(readUart(w, 9600, "impar").some((g) => g.parity)).toBe(false);
  });
  it("bit de 8,68 µs e quadro 8N1 de 86,8 µs a 115200 bit/s", () => {
    // 0x55 alterna a cada bit: a distância entre bordas é a duração de um bit.
    const tx = ch(buildWave({ bus: "uart", baud: 115200, bytes: [0x55, 0x55] }), "TX");
    const t = tx.edges.map((e) => e.t);
    for (let i = 1; i < t.length; i++)
      expect(((t[i] ?? 0) - (t[i - 1] ?? 0)) * 1e6).toBeCloseTo(8.6806, 3);
    expect(((t[10] ?? 0) - (t[0] ?? 0)) * 1e6).toBeCloseTo(86.806, 2);
  });
  it("com a velocidade errada o byte sai errado", () => {
    const w = buildWave({ bus: "uart", baud: 9600, bytes: [0x4f, 0x4b] });
    expect(readUart(w, 19200).map((g) => g.byte)).not.toEqual([0x4f, 0x4b]);
  });
});

describe("I2C", () => {
  it.each<[string, Extract<Signal, { bus: "i2c" }>, string]>([
    [
      "escrita",
      { bus: "i2c", address: 0x3c, read: false, bytes: [0x00, 0xaf] },
      "S 78 A 0 A af A P",
    ],
    [
      "leitura termina em NACK do controlador",
      { bus: "i2c", address: 0x76, read: true, bytes: [0x60] },
      "S ed A 60 N P",
    ],
    [
      "endereço sem resposta",
      { bus: "i2c", address: 0x76, read: false, bytes: [0xd0], nackAt: 0 },
      "S ec N P",
    ],
    [
      "dado recusado",
      { bus: "i2c", address: 0x50, read: false, bytes: [0x10, 0x22, 0x33], nackAt: 2 },
      "S a0 A 10 A 22 N P",
    ],
  ])("%s", (_, signal, want) => {
    expect(readI2c(buildWave(signal))).toBe(want);
  });

  it("respeita os tempos mínimos do Standard-mode (UM10204, tabela 10)", () => {
    const w = buildWave({
      bus: "i2c",
      address: 0x55,
      read: false,
      bytes: [0xa5, 0x5a, 0x00, 0xff],
    });
    const [scl, sda] = [ch(w, "SCL"), ch(w, "SDA")];
    const us = (s: number) => s * 1e6 + 1e-6;
    const up = scl.edges.filter((e) => e.level === 1).map((e) => e.t);
    const down = scl.edges.filter((e) => e.level === 0).map((e) => e.t);
    for (const [i, u] of up.entries()) {
      expect(us(u - (down[i] ?? 0))).toBeGreaterThanOrEqual(4.7); // tLOW
      const next = down[i + 1];
      if (next !== undefined) expect(us(next - u)).toBeGreaterThanOrEqual(4.0); // tHIGH
      const change = sda.edges.filter((e) => e.t < u && e.t > (down[i] ?? 0)).at(-1);
      if (change) expect(us(u - change.t)).toBeGreaterThanOrEqual(0.25); // tSU;DAT
    }
    expect(us((down[0] ?? 0) - (sda.edges[0]?.t ?? 0))).toBeGreaterThanOrEqual(4.0); // tHD;STA
    expect(us((sda.edges.at(-1)?.t ?? 0) - (up.at(-1) ?? 0))).toBeGreaterThanOrEqual(4.0); // tSU;STO
    expect(up[1] !== undefined && 1 / (up[1] - (up[0] ?? 0))).toBeCloseTo(100_000, 0);
  });
});

describe("SPI", () => {
  const mosi = [0x9f, 0x00, 0xa5];
  const miso = [0xff, 0xef, 0x40];
  it.each([0, 1, 2, 3] as const)("modo %d", (mode) => {
    const w = buildWave({ bus: "spi", mode, mosi, miso });
    const cpol = mode >= 2 ? 1 : 0;
    const cpha = mode % 2 === 1 ? 1 : 0;
    expect(readSpi(w, cpol, cpha)).toEqual({ mosi, miso });
    // CPOL é o clock parado, e o CS envolve todas as bordas do clock.
    expect(ch(w, "SCLK").start).toBe(cpol);
    const [fall, rise] = ch(w, "CS").edges.map((e) => e.t);
    const clock = ch(w, "SCLK").edges.map((e) => e.t);
    expect(clock).toHaveLength(3 * 16);
    expect(Math.min(...clock)).toBeGreaterThan(fall ?? 0);
    expect(Math.max(...clock)).toBeLessThanOrEqual(rise ?? 0);
    // Sem CS o alvo solta o MISO.
    expect(levelAt(ch(w, "MISO"), 0)).toBe("z");
    expect(levelAt(ch(w, "MISO"), w.duration)).toBe("z");
  });
  it("o dado não muda na borda em que é amostrado", () => {
    for (const mode of [0, 1, 2, 3] as const) {
      const w = buildWave({ bus: "spi", mode, mosi: [0x55], miso: [0xaa] });
      const edge = mode === 0 || mode === 3 ? 1 : 0;
      const samples = ch(w, "SCLK").edges.filter((e) => e.level === edge);
      const changes = ch(w, "MOSI").edges.map((e) => e.t);
      for (const s of samples)
        for (const c of changes) expect(Math.abs(s.t - c)).toBeGreaterThan(w.bit * 0.4);
    }
  });
  it("CPHA trocado: um lado lê tudo atrasado um bit, o outro lê bem na hora em que o dado muda", () => {
    const late = buildWave({ bus: "spi", mode: 1, mosi: [0xa5], miso: [0xa5] });
    expect(readSpi(late, 0, 0).mosi).toEqual([0xa5 >> 1]);
    const early = buildWave({ bus: "spi", mode: 0, mosi: [0x55], miso: [0x55] });
    const changes = ch(early, "MOSI").edges.map((e) => e.t);
    const falling = ch(early, "SCLK").edges.filter((e) => e.level === 0);
    const together = falling.filter((f) =>
      changes.some((c) => Math.abs(c - f.t) < early.bit * 0.01),
    );
    expect(together).toHaveLength(7);
  });
});

describe("pontos de leitura", () => {
  it("UART: dez células por quadro na velocidade certa, no meio de cada bit", () => {
    const w = buildWave({ bus: "uart", baud: 9600, bytes: [0x4f, 0x4b] });
    const s = samplePoints(w, { by: "baud", baud: 9600, parity: false });
    expect(s.map((x) => x.cell).join("")).toBe("S01234567FS01234567F");
    const first = s.slice(1, 9).map((x) => Number(levelAt(ch(w, "TX"), x.t)));
    expect(bitsToByte(first.reverse())).toBe(0x4f);
  });
  it("clock: um ponto por borda escolhida", () => {
    const w = buildWave({ bus: "spi", mode: 0, mosi: [1], miso: [2] });
    expect(samplePoints(w, { by: "clock", channel: 1, edge: 1 })).toHaveLength(8);
  });
});

describe("respostas", () => {
  it.each([
    ["4F", ["0x4F"], true],
    ["0x4f", ["0x4F"], true],
    ["4Fh", ["0x4F"], true],
    ["0100 1111", ["0x4F"], true],
    ["0b01001111", ["0x4F"], true],
    ["79", ["0x4F"], true],
    ["0xF2", ["0x4F"], false],
    ["", ["0x4F"], false],
    ["0x03C", ["0x3C"], true],
    ["8,68", ["8,68 µs"], true],
    ["8.680 us", ["8,68 µs"], true],
    ["8,68 ms", ["8,68 µs"], false],
    ["8,7", ["8,68 µs", "8,7 µs"], true],
    ["nack", ["NACK"], true],
    [" Não  responde ", ["não responde"], true],
    ["100", ["100 kHz"], true],
    ["0x64", ["100"], false],
    ["100", ["0x100"], false],
  ])("%s × %j → %s", (given, accept, want) => {
    expect(sameAnswer(given, accept)).toBe(want);
  });

  const exercise = (signal: Signal, accept: string): SignalExercise => ({
    kind: "sinal",
    id: "x",
    title: "x",
    prompt: "x",
    level: "pratica",
    hints: ["x"],
    explain: "x",
    signal,
    asks: [{ label: "valor", accept: [accept] }],
  });
  const uart = exercise({ bus: "uart", baud: 9600, bytes: [0x4f] }, "0x4F");
  const i2c = exercise({ bus: "i2c", address: 0x76, read: false, bytes: [0xd0] }, "0x76");

  it("corrige na ordem das perguntas", () => {
    expect(checkSignal(uart, ["4f"])).toEqual([true]);
    expect(checkSignal(uart, [])).toEqual([false]);
  });
  it("reconhece os enganos comuns sem dizer a resposta", () => {
    expect(reverseBits(0x4f)).toBe(0xf2);
    expect(diagnose(uart, 0, "F2")).toMatch(/menos significativo/);
    expect(diagnose(uart, 0, "9E")).toMatch(/deslocada/);
    expect(diagnose(uart, 0, "B0")).toMatch(/trocados/);
    expect(diagnose(i2c, 0, "0xEC")).toMatch(/R\/W/);
    expect(diagnose(i2c, 0, "0x76")).toBeNull();
    expect(diagnose(i2c, 0, "0x11")).toBeNull();
    expect(diagnose(i2c, 0, "")).toBeNull();
    for (const a of ["F2", "9E", "B0"]) expect(diagnose(uart, 0, a)).not.toMatch(/4f/i);
  });
});
