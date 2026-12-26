// Séries comerciais E12 e E24 (IEC 60063) e o que vem impresso no componente (IEC 60062).

export type Series = "E12" | "E24";

/** Mantissas de uma década, de 10 a 91. */
const MANTISSAS: Record<Series, readonly number[]> = {
  E12: [10, 12, 15, 18, 22, 27, 33, 39, 47, 56, 68, 82],
  E24: [
    10, 11, 12, 13, 15, 16, 18, 20, 22, 24, 27, 30, 33, 36, 39, 43, 47, 51, 56, 62, 68, 75, 82, 91,
  ],
};

export const stepsPerDecade = (s: Series): number => MANTISSAS[s].length;

/** Mantissa inteira vezes potência de dez, sem acumular erro de ponto flutuante. */
const value = (mantissa: number, exp: number) =>
  exp >= 0 ? mantissa * 10 ** exp : mantissa / 10 ** -exp;

/** Valores comerciais entre `min` e `max`, em ordem. */
export function seriesValues(series: Series, min: number, max: number): number[] {
  const out: number[] = [];
  for (let exp = Math.floor(Math.log10(min)) - 1; exp <= Math.log10(max); exp++)
    for (const m of MANTISSAS[series]) {
      const v = value(m, exp);
      if (v >= min * (1 - 1e-9) && v <= max * (1 + 1e-9)) out.push(v);
    }
  return out;
}

/** Índice do valor comercial mais próximo (distância em escala logarítmica). */
export function nearestIndex(values: readonly number[], target: number): number {
  let best = 0;
  let bestDistance = Number.POSITIVE_INFINITY;
  for (const [i, v] of values.entries()) {
    const d = Math.abs(Math.log(v / target));
    if (d < bestDistance) {
      best = i;
      bestDistance = d;
    }
  }
  return best;
}

export function isCommercial(v: number, series: Series): boolean {
  const [near] = seriesValues(series, v * 0.999, v * 1.001);
  return near !== undefined && Math.abs(near / v - 1) < 1e-6;
}

const BANDS = [
  "preto",
  "marrom",
  "vermelho",
  "laranja",
  "amarelo",
  "verde",
  "azul",
  "violeta",
  "cinza",
  "branco",
] as const;
export type Band = (typeof BANDS)[number] | "dourado" | "prateado";

/** Duas faixas de algarismo, a do multiplicador e a de tolerância (dourado = 5%). */
export function colorBands(ohms: number): [Band, Band, Band, Band] {
  const exp = Math.floor(Math.log10(ohms) + 1e-9) - 1;
  const digits = Math.round(ohms / 10 ** exp);
  const multiplier: Band =
    exp === -1 ? "dourado" : exp === -2 ? "prateado" : (BANDS[exp] ?? "preto");
  return [
    BANDS[Math.floor(digits / 10)] ?? "preto",
    BANDS[digits % 10] ?? "preto",
    multiplier,
    "dourado",
  ];
}

/** Código de três algarismos do capacitor cerâmico, em picofarads: 100 nF → "104". */
export function capacitorCode(farads: number): string {
  const pf = farads * 1e12;
  const exp = Math.floor(Math.log10(pf) + 1e-9) - 1;
  return `${Math.round(pf / 10 ** exp)}${exp}`;
}
