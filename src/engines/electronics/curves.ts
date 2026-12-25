// O que o gráfico da bancada desenha para cada circuito: só números, sem tela.
import type { CircuitExercise } from "@/domain/lesson";
import { LED_MAX_A, measure, parallel, VCE_SAT, volMax } from "./circuits";
import { goalScale } from "./index";
import { type BaseUnit, formatSI } from "./units";

export interface Axis {
  min: number;
  max: number;
  log?: boolean;
  ticks: number[];
  unit: BaseUnit;
  label: string;
}
export type Point = readonly [x: number, y: number];
export interface Chart {
  id: string;
  title: string;
  x: Axis;
  y: Axis;
  lines: { channel: 1 | 2; points: Point[]; label: string }[];
  /** Ponto de operação ou de leitura. */
  marks: { x: number; y: number; label: string }[];
  guides: { axis: "x" | "y"; at: number; label: string }[];
  /** Faixa da meta. */
  zone?: { axis: "x" | "y"; from: number; to: number };
  /** O gráfico em uma frase, para leitor de tela. */
  summary: string;
}

/** Marcas em passos de 1, 2 ou 5. */
export function niceTicks(min: number, max: number, count: number): number[] {
  const raw = (max - min) / count;
  const pow = 10 ** Math.floor(Math.log10(raw));
  const step = ([1, 2, 5, 10].find((m) => m * pow >= raw * (1 - 1e-9)) ?? 10) * pow;
  const out: number[] = [];
  for (let i = Math.ceil(min / step - 1e-9); i * step <= max * (1 + 1e-9); i++)
    out.push(Number((i * step).toPrecision(12)));
  return out;
}
export function decades(min: number, max: number): number[] {
  const out: number[] = [];
  for (let e = Math.ceil(Math.log10(min) - 1e-9); e <= Math.log10(max) + 1e-9; e++)
    out.push(Number(`1e${e}`));
  return out;
}
/** Arredonda para cima em 1, 2 ou 5 vezes potência de dez. */
const niceMax = (v: number) => {
  const pow = 10 ** Math.floor(Math.log10(v));
  return ([1, 2, 5, 10].find((m) => m * pow >= v * (1 - 1e-9)) ?? 10) * pow;
};

const linear = (max: number, unit: BaseUnit, label: string, count = 4): Axis => ({
  min: 0,
  max,
  unit,
  label,
  ticks: niceTicks(0, max, count),
});
const range = (n: number, f: (k: number) => Point): Point[] =>
  Array.from({ length: n + 1 }, (_, i) => f(i / n));

/** Limites da meta de uma medida, em unidade-base. */
function goalOf(e: CircuitExercise, id: string): { min?: number; max?: number } | undefined {
  const g = e.goals.find((x) => x.measure === id);
  if (!g) return undefined;
  const s = goalScale(e, g);
  return {
    min: g.min === undefined ? undefined : g.min * s,
    max: g.max === undefined ? undefined : g.max * s,
  };
}
function zoneOf(e: CircuitExercise, id: string, axis: "x" | "y", low: number, high: number) {
  const g = goalOf(e, id);
  if (!g) return undefined;
  const clamp = (v: number) => Math.min(high, Math.max(low, v));
  return { axis, from: clamp(g.min ?? low), to: clamp(g.max ?? high) };
}

export function charts(e: CircuitExercise, values: Readonly<Record<string, number>>): Chart[] {
  const c = e.circuit;
  const m = measure(c, values);
  const v = (id: string) => values[id] ?? Number.NaN;
  const got = (id: string) => m[id] ?? Number.NaN;
  switch (c.model) {
    case "divisor": {
      const [lo, hi] = [100, 1e7];
      const at = (load: number) => {
        const low = parallel(v("r2"), load);
        return (c.vin * low) / (v("r1") + low);
      };
      const load = Math.min(hi, Math.max(lo, c.loadOhms ?? hi));
      return [
        {
          id: "carga",
          title: "VOUT conforme a carga ligada nela",
          x: { min: lo, max: hi, log: true, unit: "Ω", label: "carga", ticks: decades(lo, hi) },
          y: linear(c.vin, "V", "VOUT"),
          lines: [
            {
              channel: 1,
              label: "VOUT",
              points: range(80, (k) => {
                const x = lo * (hi / lo) ** k;
                return [x, at(x)];
              }),
            },
          ],
          marks: [
            {
              x: load,
              y: got("vout"),
              label: `${formatSI(got("vout"), "V")}${c.loadOhms === undefined ? " sem carga" : ""}`,
            },
          ],
          guides: [],
          zone: zoneOf(e, "vout", "y", 0, c.vin),
          summary: `Com carga de 100 Ω a saída cai para ${formatSI(at(lo), "V")}; sem carga fica em ${formatSI((c.vin * v("r2")) / (v("r1") + v("r2")), "V")}.`,
        },
      ];
    }
    case "led": {
      const top = 0.04;
      const r = v("r");
      const max = niceMax(c.vin);
      return [
        {
          id: "reta-de-carga",
          title: "Reta de carga: onde o resistor encontra o LED",
          x: { ...linear(max, "V", "tensão", 5), max: Math.max(c.vin * 1.05, c.vf * 1.15) },
          y: linear(top, "A", "corrente"),
          lines: [
            {
              channel: 2,
              label: "LED",
              points: [
                [0, 0],
                [c.vf, 0],
                [c.vf, top],
              ],
            },
            {
              channel: 1,
              label: "resistor",
              points: [
                [Math.max(0, c.vin - top * r), Math.min(top, c.vin / r)],
                [c.vin, 0],
              ],
            },
          ],
          marks: [
            {
              x: Math.min(c.vf, c.vin),
              y: Math.min(top, got("current")),
              label: formatSI(got("current"), "A"),
            },
          ],
          guides: [{ axis: "y", at: LED_MAX_A, label: "limite do LED" }],
          zone: zoneOf(e, "current", "y", 0, top),
          summary: `O resistor e o LED se encontram em ${formatSI(got("current"), "A")}. O LED suporta até ${formatSI(LED_MAX_A, "A")}.`,
        },
      ];
    }
    case "rc-passa-baixa": {
      const tau = got("tau");
      const settleGoal = goalOf(e, "settle")?.max;
      // Escala fixa pela meta, para a curva mudar de forma na tela quando R ou C mudam.
      const end = niceMax(settleGoal === undefined ? tau * 6 : settleGoal * 1.6);
      const probe = c.probeHz;
      const lo = 10 ** (Math.floor(Math.log10(probe)) - 3);
      const hi = 10 ** (Math.ceil(Math.log10(probe) + 1e-9) + 1);
      const floor = -80;
      const db = (f: number) => -10 * Math.log10(1 + (2 * Math.PI * f * tau) ** 2);
      const out: Chart[] = [
        {
          id: "degrau",
          title: "Resposta a um degrau",
          x: linear(end, "s", "tempo"),
          y: { ...linear(c.vin, "V", "saída"), max: c.vin * 1.12 },
          lines: [
            {
              channel: 2,
              label: "entrada",
              points: [
                [0, 0],
                [0, c.vin],
                [end, c.vin],
              ],
            },
            {
              channel: 1,
              label: "saída",
              // Mais pontos no começo, onde a curva dobra.
              points: range(120, (k) => {
                const t = end * k ** 3;
                return [t, c.vin * -Math.expm1(-t / tau)];
              }),
            },
          ],
          marks:
            got("settle") <= end
              ? [
                  {
                    x: got("settle"),
                    y: c.vin * 0.99,
                    label: `99% em ${formatSI(got("settle"), "s")}`,
                  },
                ]
              : [],
          guides: [],
          zone: settleGoal === undefined ? undefined : { axis: "x", from: 0, to: settleGoal },
          summary: `A saída chega a 99% da entrada em ${formatSI(got("settle"), "s")}.`,
        },
        {
          id: "frequencia",
          title: "Quanto passa em cada frequência",
          x: {
            min: lo,
            max: hi,
            log: true,
            unit: "Hz",
            label: "frequência",
            ticks: decades(lo, hi),
          },
          y: { min: floor, max: 0, unit: "dB", label: "ganho", ticks: [-80, -60, -40, -20, 0] },
          lines: [
            {
              channel: 1,
              label: "ganho",
              points: range(100, (k) => {
                const f = lo * (hi / lo) ** k;
                return [f, db(f)] as const;
              }).filter(([, y]) => y >= floor),
            },
          ],
          marks: [
            { x: probe, y: Math.max(floor, got("gain")), label: formatSI(got("gain"), "dB") },
          ],
          guides: [{ axis: "x", at: probe, label: "ruído" }],
          zone: zoneOf(e, "gain", "y", floor, 0),
          summary: `Corte em ${formatSI(got("fc"), "Hz")}. No ruído de ${formatSI(probe, "Hz")} o ganho é ${formatSI(got("gain"), "dB")}.`,
        },
      ];
      return out;
    }
    case "pull-up": {
      const goal = goalOf(e, "riseTime")?.max ?? 1e-6;
      const end = niceMax(goal * 5);
      const tau = v("r") * c.busPf * 1e-12;
      const [t1, t2] = [-tau * Math.log(0.7), -tau * Math.log(0.3)];
      return [
        {
          id: "subida",
          title: "A linha subindo depois que todos soltam",
          x: linear(end, "s", "tempo"),
          y: { ...linear(c.vdd, "V", "linha"), max: c.vdd * 1.08 },
          lines: [
            {
              channel: 1,
              label: "linha",
              points: range(120, (k) => {
                const t = end * k ** 2;
                return [t, c.vdd * -Math.expm1(-t / tau)];
              }),
            },
          ],
          marks: [
            ...(t1 <= end ? [{ x: t1, y: 0.3 * c.vdd, label: "" }] : []),
            ...(t2 <= end
              ? [{ x: t2, y: 0.7 * c.vdd, label: formatSI(got("riseTime"), "s") }]
              : []),
          ],
          guides: [
            { axis: "y", at: 0.7 * c.vdd, label: "lê 1 acima daqui" },
            { axis: "y", at: 0.3 * c.vdd, label: "lê 0 abaixo daqui" },
          ],
          // O cruzamento de 70% precisa cair dentro desta janela, contada a partir dos 30%.
          zone: t1 <= end ? { axis: "x", from: t1, to: Math.min(end, t1 + goal) } : undefined,
          summary: `De 30% a 70% de VDD a linha leva ${formatSI(got("riseTime"), "s")}. Nível baixo com VOL de ${formatSI(volMax(c.vdd), "V")}.`,
        },
      ];
    }
    case "transistor-chave": {
      const full = c.vcc / c.loadOhms;
      const top = niceMax(full * 1.1);
      const drive = c.beta * got("ib");
      const knee = Math.min(top, drive);
      return [
        {
          id: "reta-de-carga",
          title: "Reta de carga: chave aberta à direita, fechada à esquerda",
          x: { ...linear(niceMax(c.vcc), "V", "VCE", 5), max: c.vcc * 1.05 },
          y: linear(top, "A", "corrente"),
          lines: [
            {
              channel: 2,
              label: "carga",
              points: [
                [0, full],
                [c.vcc, 0],
              ],
            },
            {
              channel: 1,
              label: "transistor",
              points: [
                [VCE_SAT, 0],
                [VCE_SAT, knee],
                [c.vcc * 1.05, knee],
              ],
            },
          ],
          marks: [{ x: got("vce"), y: got("ic"), label: `VCE ${formatSI(got("vce"), "V")}` }],
          guides: [],
          summary: `O transistor conduz ${formatSI(got("ic"), "A")} com VCE de ${formatSI(got("vce"), "V")}.`,
        },
      ];
    }
  }
}
