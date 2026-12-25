// Números com unidade e prefixo do SI, em português (vírgula decimal).

/** Unidades-base das medidas. `x` é razão pura ("vezes"). */
export type BaseUnit = "V" | "A" | "W" | "Ω" | "F" | "Hz" | "s" | "dB" | "x";

const PREFIXES: readonly (readonly [string, number])[] = [
  ["G", 1e9],
  ["M", 1e6],
  ["k", 1e3],
  ["", 1],
  ["m", 1e-3],
  ["µ", 1e-6],
  ["n", 1e-9],
  ["p", 1e-12],
];
const NO_PREFIX: ReadonlySet<BaseUnit> = new Set(["dB", "x"]);

const comma = (s: string) => s.replace(".", ",").replace("-", "−");
/** Casas decimais que deixam `digits` algarismos significativos. */
const places = (v: number, digits: number) =>
  Math.max(0, digits - 1 - Math.floor(Math.log10(Math.abs(v)) + 1e-12));

function digitsOf(v: number, digits: number, trim: boolean): string {
  if (v === 0) return "0";
  const rounded = Number(v.toPrecision(digits));
  const s =
    Math.abs(rounded) >= 10 ** digits ? String(rounded) : v.toFixed(places(rounded, digits));
  return comma(trim && s.includes(".") ? s.replace(/\.?0+$/, "") : s);
}

/** `0.0047` com "A" vira "4,70 mA". `trim` tira zeros à direita ("4,7 kΩ"). */
export function formatSI(value: number, unit: BaseUnit, digits = 3, trim = false): string {
  if (!Number.isFinite(value)) return `– ${unit}`;
  if (unit === "dB") return `${comma(value.toFixed(1))} dB`;
  if (unit === "x") return `${digitsOf(value, digits, true)}×`;
  // Abaixo de 1 pico é ruído de arredondamento, não medida.
  if (Math.abs(value) < 1e-12) return `0 ${unit}`;
  const rounded = Math.abs(Number(value.toPrecision(digits)));
  const [prefix, scale] = PREFIXES.find(([, s]) => rounded >= s * (1 - 1e-9)) ?? ["p", 1e-12];
  return `${digitsOf(value / scale, digits, trim)} ${prefix}${unit}`;
}

/** Fator e base de uma unidade escrita na meta: "mA" → 0,001 e "A". Lança se não reconhecer. */
export function parseUnit(text: string): { base: BaseUnit; scale: number } {
  const t = text
    .trim()
    .replace(/[\u03bcu]/g, "µ") // mi grego e "u" valem como micro
    .replace(/\u2126/g, "Ω") // sinal de ohm
    .replace(/ohms?$/i, "Ω");
  if (t === "x" || t === "×" || t === "vezes") return { base: "x", scale: 1 };
  if (t === "dB") return { base: "dB", scale: 1 };
  for (const base of ["Hz", "V", "A", "W", "Ω", "F", "s"] as const) {
    if (!t.endsWith(base)) continue;
    const found = PREFIXES.find(([p]) => p === t.slice(0, -base.length));
    if (found) return { base, scale: found[1] };
  }
  throw new Error(`unidade desconhecida: "${text}"`);
}

/** Valor já na unidade da meta, com a unidade: (128.4, "µA") → "128 µA". */
export function formatIn(value: number, unit: string, digits = 3): string {
  const { base } = parseUnit(unit);
  if (NO_PREFIX.has(base)) return formatSI(value, base, digits);
  if (!Number.isFinite(value)) return `– ${unit}`;
  if (Math.abs(value) >= 10 ** digits)
    return `${comma(String(Math.round(value)).replace(/\B(?=(\d{3})+$)/g, " "))} ${unit}`;
  if (Math.abs(value) < 5e-4) return `0 ${unit}`;
  return `${digitsOf(value, digits, false)} ${unit}`;
}

/**
 * Lê o valor de um componente do jeito que se escreve na bancada: "4k7", "4,7k", "4.700",
 * "2R2", "100n", "0,1 µF". Devolve ohms ou farads, ou null se não for um valor.
 */
export function parseComponent(text: string, kind: "resistor" | "capacitor"): number | null {
  const t = text
    .replace(/\s/g, "")
    .replace(/[\u03bcu]/gi, "µ")
    .replace(/(?:[Ω\u2126]|ohms?)$/i, "")
    .replace(kind === "capacitor" ? /f$/i : /$^/, "");
  const scaleOf = (letter: string): number | null => {
    if (letter === "") return 1;
    if (kind === "resistor") {
      // "m" vale mega: ninguém escolhe miliohm nesta gaveta.
      const r: Record<string, number> = { R: 1, K: 1e3, M: 1e6 };
      return r[letter.toUpperCase()] ?? null;
    }
    const c: Record<string, number> = { m: 1e-3, µ: 1e-6, n: 1e-9, p: 1e-12 };
    return c[letter] ?? c[letter.toLowerCase()] ?? null;
  };
  const infix = /^(\d+)([a-zµ])(\d+)$/i.exec(t);
  if (infix) {
    const scale = scaleOf(infix[2] ?? "");
    return scale === null ? null : positive(Number(`${infix[1]}.${infix[3]}`) * scale);
  }
  if (/^[1-9]\d{0,2}(?:\.\d{3})+$/.test(t)) return positive(Number(t.replaceAll(".", "")));
  const plain = /^(\d+(?:[.,]\d+)?)([a-zµ]?)$/i.exec(t);
  if (!plain) return null;
  const scale = scaleOf(plain[2] ?? "");
  return scale === null ? null : positive(Number((plain[1] ?? "").replace(",", ".")) * scale);
}
const positive = (n: number) => (Number.isFinite(n) && n > 0 ? n : null);
