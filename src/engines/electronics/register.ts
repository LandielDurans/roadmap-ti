// Registrador: campos, máscara e a linha de C equivalente.
import type { RegisterExercise } from "@/domain/lesson";

type Register = RegisterExercise["register"];
export type Field = Register["fields"][number];

/** Máscara com todos os bits do registrador (em 32 bits o deslocamento daria zero). */
export const allBits = (bits: number): number => (bits >= 32 ? 0xffffffff : 2 ** bits - 1);

export const fieldMask = (f: Field): number => (allBits(f.high - f.low + 1) * 2 ** f.low) >>> 0;

export const fieldValue = (value: number, f: Field): number =>
  ((value & fieldMask(f)) >>> f.low) >>> 0;

export const setField = (value: number, f: Field, v: number): number =>
  ((value & ~fieldMask(f)) | ((v * 2 ** f.low) & fieldMask(f))) >>> 0;

export const toggleBit = (value: number, bit: number): number => (value ^ (1 << bit)) >>> 0;
export const bitAt = (value: number, bit: number): 0 | 1 => (((value >>> bit) & 1) === 1 ? 1 : 0);

export const toHex = (value: number, bits: number): string =>
  `0x${(value >>> 0)
    .toString(16)
    .toUpperCase()
    .padStart(bits / 4, "0")}`;

/** Binário em grupos de quatro, para casar com cada algarismo hexadecimal. */
export const toBin = (value: number, bits: number): string =>
  (value >>> 0)
    .toString(2)
    .padStart(bits, "0")
    .replace(/\B(?=(\d{4})+$)/g, " ");

/** Lê "0b01", "0x1F" ou "3". Devolve null se não for número. */
export function parseLiteral(text: string): number | null {
  const t = text.trim().replaceAll(/[_\s]/g, "");
  if (!/^(?:0b[01]+|0x[0-9a-f]+|\d+)$/i.test(t)) return null;
  return Number(t);
}

/** O que o valor do campo significa, segundo o exercício. */
export function meaning(f: Field, v: number): string | null {
  for (const [key, text] of Object.entries(f.values ?? {}))
    if (parseLiteral(key) === v) return text;
  return null;
}

/** Campos cujo valor ainda difere do alvo, contando só os bits da máscara. */
export function pendingFields(e: RegisterExercise, value: number): Field[] {
  const wrong = diff(e, value);
  return e.register.fields.filter((f) => (wrong & fieldMask(f)) !== 0);
}

/** Bits errados que não pertencem a nenhum campo descrito (reservados). */
export function pendingLoose(e: RegisterExercise, value: number): boolean {
  const known = e.register.fields.reduce((m, f) => m | fieldMask(f), 0);
  return (diff(e, value) & ~known) !== 0;
}

const diff = (e: RegisterExercise, value: number): number =>
  ((value ^ e.target) & (e.mask ?? allBits(e.register.bits)) & allBits(e.register.bits)) >>> 0;

export const checkRegister = (e: RegisterExercise, value: number): boolean => diff(e, value) === 0;

/**
 * Linha de C que leva o registrador de `from` a `to` sem tocar no resto: `|=` quando só liga bits,
 * `&= ~` quando só desliga, leitura, máscara e escrita quando faz os dois.
 */
export function writeCode(reg: Register, from: number, to: number): string | null {
  const changed = (from ^ to) >>> 0;
  if (changed === 0) return null;
  const hex = (v: number) => `${toHex(v, reg.bits)}u`;
  const on = (changed & to) >>> 0;
  const off = (changed & from) >>> 0;
  if (off === 0) return `${reg.name} |= ${hex(on)};`;
  if (on === 0) return `${reg.name} &= ~${hex(off)};`;
  // Campo que muda entra inteiro na máscara, como se escreve num driver.
  const mask = reg.fields.reduce(
    (m, f) => ((changed & fieldMask(f)) !== 0 ? (m | fieldMask(f)) >>> 0 : m),
    changed,
  );
  return `${reg.name} = (${reg.name} & ~${hex(mask)}) | ${hex((to & mask) >>> 0)};`;
}
