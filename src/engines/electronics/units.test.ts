// @vitest-environment node
import { describe, expect, it } from "vitest";
import { capacitorCode, colorBands, isCommercial, nearestIndex, seriesValues } from "./series";
import { formatIn, formatSI, parseComponent, parseUnit } from "./units";

describe("formatSI", () => {
  it.each([
    [4700, "Ω", "4,70 kΩ"],
    [0.0091, "A", "9,10 mA"],
    [1.28e-4, "A", "128 µA"],
    [0.0004605, "s", "461 µs"],
    [186.4e-9, "s", "186 ns"],
    [1591.5, "Hz", "1,59 kHz"],
    [3, "V", "3,00 V"],
    [0, "A", "0 A"],
    [1e-19, "V", "0 V"],
    [-16.072, "dB", "−16,1 dB"],
    [3.79, "x", "3,79×"],
    // Arredondar para cima troca o prefixo: nunca "1000 mA".
    [0.9996, "A", "1,00 A"],
    [999.6, "Ω", "1,00 kΩ"],
    [2.2e6, "Ω", "2,20 MΩ"],
  ] as const)("%d %s → %s", (v, u, want) => {
    expect(formatSI(v, u)).toBe(want);
  });
  it("valor de componente sai sem zero à direita", () => {
    expect(formatSI(4700, "Ω", 3, true)).toBe("4,7 kΩ");
    expect(formatSI(1e-7, "F", 3, true)).toBe("100 nF");
    expect(formatSI(1e6, "Ω", 3, true)).toBe("1 MΩ");
  });
  it("limite da meta sai na unidade em que foi escrito", () => {
    expect(formatIn(300, "µA")).toBe("300 µA");
    expect(formatIn(2.8, "V")).toBe("2,8 V");
    expect(formatIn(-40, "dB")).toBe("−40 dB");
    expect(formatIn(3, "x")).toBe("3×");
  });
  it("zero em decibel não vem com sinal", () => {
    expect(formatSI(-1e-9, "dB")).toBe("0 dB");
  });
});

it("parseUnit separa prefixo e base", () => {
  expect(parseUnit("mA")).toEqual({ base: "A", scale: 1e-3 });
  expect(parseUnit("uA").scale).toBe(1e-6);
  expect(parseUnit("\u03bcs")).toEqual({ base: "s", scale: 1e-6 });
  expect(parseUnit("ms")).toEqual({ base: "s", scale: 1e-3 });
  expect(parseUnit("MHz")).toEqual({ base: "Hz", scale: 1e6 });
  expect(parseUnit("kohm")).toEqual({ base: "Ω", scale: 1e3 });
  expect(parseUnit("vezes")).toEqual({ base: "x", scale: 1 });
  expect(() => parseUnit("polegadas")).toThrow(/desconhecida/);
});

it.each([
  ["4k7", 4700],
  ["4K7", 4700],
  ["4,7k", 4700],
  ["4.7 kΩ", 4700],
  ["4700", 4700],
  ["4.700", 4700],
  ["2R2", 2.2],
  ["330R", 330],
  ["1M", 1e6],
  ["1m", 1e6],
  ["100 ohms", 100],
  ["", null],
  ["abc", null],
  ["0", null],
  ["-5", null],
  ["4k7k", null],
])("resistor %s → %s", (text, want) => {
  const got = parseComponent(text, "resistor");
  if (want === null) expect(got).toBeNull();
  else expect(got).toBeCloseTo(want, 6);
});
it.each([
  ["100n", 1e-7],
  ["100 nF", 1e-7],
  ["0,1u", 1e-7],
  ["0,1 µF", 1e-7],
  ["2n2", 2.2e-9],
  ["470pF", 4.7e-10],
  ["10uF", 1e-5],
])("capacitor %s → %d", (text, want) => {
  expect((parseComponent(text, "capacitor") ?? 0) / want).toBeCloseTo(1, 9);
});

describe("séries comerciais", () => {
  it("E12 e E24 têm 12 e 24 passos por década, e E12 está dentro de E24", () => {
    const e12 = seriesValues("E12", 100, 999);
    const e24 = seriesValues("E24", 100, 999);
    expect(e12).toHaveLength(12);
    expect(e24).toHaveLength(24);
    expect(e24).toEqual(expect.arrayContaining(e12));
    // Passos quase iguais em escala logarítmica: a razão média é 10^(1/24).
    for (const [i, v] of e24.slice(1).entries()) {
      const ratio = v / (e24[i] ?? 1);
      expect(ratio).toBeGreaterThan(1.05);
      expect(ratio).toBeLessThan(1.16);
    }
  });
  it("valores exatos, inclusive em farads", () => {
    expect(seriesValues("E12", 1e-10, 1e-4)).toContain(1e-7);
    expect(seriesValues("E12", 1e-10, 1e-4)).toContain(4.7e-9);
    expect(seriesValues("E24", 10, 1e6)).toContain(4700);
    expect(seriesValues("E24", 10, 1e6).at(0)).toBe(10);
    expect(seriesValues("E24", 10, 1e6).at(-1)).toBe(1e6);
  });
  it("o mais próximo é por razão, não por diferença", () => {
    const e12 = seriesValues("E12", 100, 1e5);
    expect(e12[nearestIndex(e12, 5000)]).toBe(4700);
    expect(e12[nearestIndex(e12, 1)]).toBe(100);
    expect(isCommercial(4700, "E12")).toBe(true);
    expect(isCommercial(5100, "E12")).toBe(false);
    expect(isCommercial(5100, "E24")).toBe(true);
    expect(isCommercial(5000, "E24")).toBe(false);
  });
  it("faixas de cor e código do capacitor", () => {
    expect(colorBands(4700)).toEqual(["amarelo", "violeta", "vermelho", "dourado"]);
    expect(colorBands(330)).toEqual(["laranja", "laranja", "marrom", "dourado"]);
    expect(colorBands(10)).toEqual(["marrom", "preto", "preto", "dourado"]);
    expect(colorBands(1e6)).toEqual(["marrom", "preto", "verde", "dourado"]);
    expect(colorBands(2.2)).toEqual(["vermelho", "vermelho", "dourado", "dourado"]);
    expect(capacitorCode(1e-7)).toBe("104");
    expect(capacitorCode(1e-10)).toBe("101");
    expect(capacitorCode(4.7e-9)).toBe("472");
  });
});
