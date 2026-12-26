// @vitest-environment node
import { describe, expect, it } from "vitest";
import type { RegisterExercise } from "@/domain/lesson";
import {
  allBits,
  bitAt,
  checkRegister,
  fieldMask,
  fieldValue,
  meaning,
  parseLiteral,
  pendingFields,
  pendingLoose,
  setField,
  toBin,
  toggleBit,
  toHex,
  writeCode,
} from "./register";

const mode = { "0b00": "entrada", "0b01": "saída" };
// Recorte do GPIOA_MODER do STM32F411 (RM0383, 8.4.1): vale 0xA8000000 depois do reset, porque
// PA13 e PA14 nascem ligados ao depurador.
const e: RegisterExercise = {
  kind: "registrador",
  id: "x",
  title: "x",
  prompt: "x",
  level: "pratica",
  hints: ["x"],
  explain: "x",
  register: {
    name: "GPIOA->MODER",
    bits: 32,
    initial: 0xa8000000,
    fields: [
      { name: "MODER15", high: 31, low: 30, text: "x" },
      { name: "MODER5", high: 11, low: 10, values: mode, text: "x" },
      { name: "MODER0", high: 1, low: 0, values: mode, text: "x" },
    ],
  },
  target: 0xa8000400,
};
const [m15, m5] = e.register.fields as [
  (typeof e.register.fields)[0],
  (typeof e.register.fields)[0],
];

describe("bits de 32 sem cair no sinal do JavaScript", () => {
  it("máscara, leitura e escrita de campo", () => {
    expect(allBits(32)).toBe(0xffffffff);
    expect(allBits(8)).toBe(255);
    expect(fieldMask(m15)).toBe(0xc0000000);
    expect(fieldMask(m5)).toBe(0xc00);
    expect(fieldValue(0xa8000000, m15)).toBe(2);
    expect(setField(0xa8000000, m15, 3)).toBe(0xe8000000);
    expect(setField(0xa8000c00, m5, 1)).toBe(0xa8000400);
    // Valor maior que o campo não vaza para o vizinho.
    expect(setField(0, m5, 7)).toBe(0xc00);
    expect(toggleBit(0, 31)).toBe(0x80000000);
    expect(bitAt(0x80000000, 31)).toBe(1);
  });
  it("mostra em hexadecimal e binário com a largura certa", () => {
    expect(toHex(0xa8000400, 32)).toBe("0xA8000400");
    expect(toHex(5, 8)).toBe("0x05");
    expect(toBin(0x35f, 16)).toBe("0000 0011 0101 1111");
    expect(toBin(0xa8000400, 32)).toBe("1010 1000 0000 0000 0000 0100 0000 0000");
  });
});

it("significado do campo aceita chave binária, hexadecimal ou decimal", () => {
  expect(meaning(m5, 1)).toBe("saída");
  expect(meaning(m5, 3)).toBeNull();
  expect(parseLiteral("0b0101")).toBe(5);
  expect(parseLiteral("0xA8")).toBe(168);
  expect(parseLiteral("12")).toBe(12);
  expect(parseLiteral("0xZZ")).toBeNull();
});

describe("correção", () => {
  it("compara todos os bits quando não há máscara", () => {
    expect(checkRegister(e, 0xa8000400)).toBe(true);
    // Acertou PA5, mas escreveu por cima e desligou o depurador.
    expect(checkRegister(e, 0x400)).toBe(false);
    expect(pendingFields(e, 0x400).map((f) => f.name)).toEqual(["MODER15"]);
    expect(pendingLoose(e, 0x400)).toBe(true); // bits 27 e 29 não têm campo descrito aqui
  });
  it("com máscara, só os bits dela contam", () => {
    const masked = { ...e, mask: 0xc00 };
    expect(checkRegister(masked, 0x400)).toBe(true);
    expect(checkRegister(masked, 0x800)).toBe(false);
    expect(pendingLoose(masked, 0x400)).toBe(false);
  });
});

it("linha de C: só liga, só desliga ou faz os dois", () => {
  const w = (from: number, to: number) => writeCode(e.register, from, to);
  expect(w(0xa8000000, 0xa8000000)).toBeNull();
  expect(w(0xa8000000, 0xa8000400)).toBe("GPIOA->MODER |= 0x00000400u;");
  expect(w(0xa8000c00, 0xa8000400)).toBe("GPIOA->MODER &= ~0x00000800u;");
  expect(w(0xa8000800, 0xa8000400)).toBe(
    "GPIOA->MODER = (GPIOA->MODER & ~0x00000C00u) | 0x00000400u;",
  );
});
