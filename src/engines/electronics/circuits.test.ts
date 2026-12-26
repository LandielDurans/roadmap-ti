// @vitest-environment node
// Cada fórmula contra um valor obtido por outro caminho. Os números de REF vêm de um programa
// à parte: análise nodal por eliminação de Gauss (divisor, RC em fasores), integração numérica
// do capacitor passo a passo (acomodação e tempo de subida) e bissecção para o corte.
import { describe, expect, it } from "vitest";
import type { CircuitExercise, CircuitSpec } from "@/domain/lesson";
import { describeCircuit, explain, measure, VBE_ON, VCE_SAT } from "./circuits";
import { checkCircuit, goalScale, toleranceOf } from "./index";

/** Diferença relativa: 1e-6 para conta fechada, 1e-4 para integração numérica. */
function near(got: number | undefined, want: number, rel = 1e-6) {
  expect(got, `esperado ${want}, veio ${got}`).toBeDefined();
  expect(Math.abs((got ?? Number.NaN) - want)).toBeLessThanOrEqual(Math.abs(want) * rel + 1e-15);
}

describe("divisor", () => {
  const REF: [number, number, number, number | undefined, Record<string, number>][] = [
    [12, 30e3, 10e3, undefined, { vout: 3, current: 3e-4, pr1: 2.7e-3, pr2: 9e-4, rth: 7500 }],
    [
      5,
      1800,
      3300,
      undefined,
      {
        vout: 3.235294117647059,
        current: 9.80392156862745e-4,
        pr1: 1.7301038062283735e-3,
        pr2: 3.171856978085352e-3,
        rth: 1164.7058823529412,
      },
    ],
    // Com carga: sem ela VOUT seria 3 V; 1 kΩ em paralelo com R2 derruba para 1,875 V.
    [
      5,
      1000,
      1500,
      1000,
      { vout: 1.875, current: 3.125e-3, pr1: 9.765625e-3, pr2: 2.34375e-3, rth: 600 },
    ],
    [
      4.2,
      100e3,
      220e3,
      1e6,
      {
        vout: 2.7017543859649122,
        current: 1.498245614035088e-5,
        pr1: 2.2447399199753776e-5,
        pr2: 3.317943982763927e-5,
        rth: 68750,
      },
    ],
  ];
  it.each(REF)("%d V, R1 %d, R2 %d, carga %s", (vin, r1, r2, loadOhms, want) => {
    const got = measure({ model: "divisor", vin, loadOhms }, { r1, r2 });
    for (const [k, v] of Object.entries(want)) near(got[k], v);
  });

  it("a potência que sai da fonte é a soma do que cada resistor dissipa", () => {
    const got = measure({ model: "divisor", vin: 9, loadOhms: 4700 }, { r1: 2200, r2: 3300 });
    const total = (got.pr1 ?? 0) + (got.pr2 ?? 0) + (got.vout ?? 0) ** 2 / 4700;
    near(total, 9 * (got.current ?? 0));
  });

  it("VOUT sem carga menos VOUT com carga é a queda na impedância de saída (Thévenin)", () => {
    const got = measure({ model: "divisor", vin: 5, loadOhms: 1000 }, { r1: 1000, r2: 1500 });
    near((got.vopen ?? 0) - (got.vout ?? 0), ((got.vout ?? 0) / 1000) * (got.rth ?? 0));
  });
});

describe("LED", () => {
  it("5 V, VF 2 V, 330 Ω: 3 V no resistor, 9,09 mA, 27,3 mW", () => {
    const got = measure({ model: "led", vin: 5, vf: 2 }, { r: 330 });
    near(got.vr, 3);
    near(got.current, 0.0090909090909);
    near(got.pr, 0.0272727272727);
  });
  it("fonte abaixo do VF não acende, e não devolve corrente negativa", () => {
    expect(measure({ model: "led", vin: 1.8, vf: 3 }, { r: 100 })).toEqual({
      current: 0,
      vr: 0,
      pr: 0,
    });
  });
  it("VF fixo erra pouco com folga de tensão (contra a curva exponencial do diodo)", () => {
    // Shockley com n = 2 passando por 2,0 V a 20 mA, resolvido por bissecção: 5,077 mA e 9,212 mA.
    const a = measure({ model: "led", vin: 3.3, vf: 2 }, { r: 270 }).current ?? 0;
    const b = measure({ model: "led", vin: 5, vf: 2 }, { r: 330 }).current ?? 0;
    expect(Math.abs(a / 5.077325883e-3 - 1)).toBeLessThan(0.06);
    expect(Math.abs(b / 9.212355016e-3 - 1)).toBeLessThan(0.02);
  });
});

describe("RC passa-baixa", () => {
  const REF: [number, number, number, number, Record<string, number>][] = [
    [
      3.3,
      1000,
      1e-7,
      10e3,
      {
        fc: 1591.5494309189535,
        gain: -16.072235265805517,
        settle: 4.605170186298528e-4,
        tau: 1e-4,
        vprobe: 0.5186831940760466,
      },
    ],
    [
      5,
      10e3,
      1e-6,
      50,
      {
        fc: 15.915494309189537,
        gain: -10.362137382398963,
        settle: 0.04605170186292684,
        tau: 0.01,
        vprobe: 1.5165723552667645,
      },
    ],
    [
      3.3,
      4700,
      1e-6,
      1000,
      {
        fc: 33.862753849339434,
        gain: -29.410531667261782,
        settle: 0.02164429987557608,
        tau: 0.0047,
        vprobe: 0.1116830733348568,
      },
    ],
  ];
  it.each(REF)("%d V, R %d, C %d, ruído em %d Hz", (vin, r, c, probeHz, want) => {
    const got = measure({ model: "rc-passa-baixa", vin, probeHz }, { r, c });
    for (const [k, v] of Object.entries(want)) near(got[k], v, 1e-5);
    expect(got.rout).toBe(r);
  });
  it("no corte a saída está 3,01 dB abaixo", () => {
    const fc = 1 / (2 * Math.PI * 1000 * 1e-7);
    near(
      measure({ model: "rc-passa-baixa", vin: 1, probeHz: fc }, { r: 1000, c: 1e-7 }).gain,
      -3.0103,
      1e-5,
    );
  });
});

describe("pull-up", () => {
  it.each([
    [3.3, 2200, 100, 1.8640552929957797e-7, 1.3181818181818182e-3],
    [3.3, 4700, 400, 1.5929199776505986e-6, 6.170212765957446e-4],
    // Até 2 V a norma pede VOL de 0,2·VDD.
    [1.8, 1000, 200, 1.6945957209058718e-7, 1.44e-3],
  ])("%d V, %d Ω, %d pF", (vdd, r, busPf, rise, sink) => {
    const got = measure({ model: "pull-up", vdd, busPf }, { r });
    near(got.riseTime, rise, 1e-5);
    near(got.sink, sink);
  });
  it("exemplo resolvido da TI (SLVA689): 3,3 V, 200 pF, 300 ns dá 967 Ω a 1,77 kΩ", () => {
    const spec: CircuitSpec = { model: "pull-up", vdd: 3.3, busPf: 200 };
    near(measure(spec, { r: 966.667 }).sink, 3e-3, 1e-4);
    near(measure(spec, { r: 1770 }).riseTime, 300e-9, 1e-3);
  });
  it("exemplo da NXP (UM10204, 7.2.4): 5,5 V e 1,7 kΩ pedem 3 mA e param perto de 200 pF", () => {
    const got = measure({ model: "pull-up", vdd: 5.5, busPf: 200 }, { r: 1700 });
    near(got.sink, 3e-3, 1e-9);
    expect(got.riseTime).toBeGreaterThan(280e-9);
    expect(got.riseTime).toBeLessThan(300e-9);
  });
});

describe("transistor como chave", () => {
  const relay: CircuitSpec = {
    model: "transistor-chave",
    vdrive: 3.3,
    vcc: 5,
    loadOhms: 70,
    beta: 100,
  };
  it("saturado: 1 kΩ na base de uma bobina de 70 Ω em 5 V", () => {
    const got = measure(relay, { rb: 1000 });
    near(got.ib, 2.6e-3); // (3,3 − 0,7) / 1000
    near(got.ic, 4.8 / 70); // 68,57 mA
    near(got.vce, 0.2);
    near(got.saturation, 2.6e-3 / (4.8 / 70 / 100)); // 3,79 vezes
    near(got.pq, 0.2 * (4.8 / 70) + 0.7 * 2.6e-3); // 15,5 mW
  });
  it("região ativa: 10 kΩ deixa 26 mA e 3,18 V no transistor", () => {
    const got = measure(relay, { rb: 10_000 });
    near(got.ic, 0.026);
    near(got.vce, 3.18);
    near(got.pq, 3.18 * 0.026 + 0.7 * 2.6e-4);
  });
  it("concorda com o modelo de Ebers-Moll resolvido por bissecção", () => {
    // Ebers-Moll (Is = 1e-13, hFE 100, reverso 5): 70,61 mA e 57 mV saturado; 26,20 mA e 3,166 V ativo.
    const on = measure(relay, { rb: 1000 });
    const mid = measure(relay, { rb: 10_000 });
    expect(Math.abs((on.ic ?? 0) / 0.07061140617 - 1)).toBeLessThan(0.04);
    expect(Math.abs((on.ib ?? 0) / 0.00259109568 - 1)).toBeLessThan(0.01);
    expect(Math.abs((mid.ic ?? 0) / 0.02620358338 - 1)).toBeLessThan(0.01);
    expect(Math.abs((mid.vce ?? 0) - 3.16574916)).toBeLessThan(0.03);
  });
  it("na fronteira da saturação as duas regiões dão o mesmo VCE", () => {
    const rb = (3.3 - VBE_ON) / ((5 - VCE_SAT) / 70 / 100);
    const got = measure(relay, { rb });
    near(got.saturation, 1);
    near(got.vce, VCE_SAT, 1e-6);
  });
  it("esquenta mais no meio do caminho do que nas pontas", () => {
    const heat = (rb: number) => measure(relay, { rb }).pq ?? 0;
    expect(heat(10_000)).toBeGreaterThan(4 * heat(1000));
    expect(heat(10_000)).toBeGreaterThan(heat(1e6));
  });
  it("pino abaixo de VBE não liga nada", () => {
    const got = measure({ ...relay, vdrive: 0.5 } as CircuitSpec, { rb: 1000 });
    expect(got.ib).toBe(0);
    expect(got.vce).toBe(5);
  });
});

const SPECS: CircuitSpec[] = [
  { model: "divisor", vin: 5 },
  { model: "divisor", vin: 5, loadOhms: 10_000 },
  { model: "led", vin: 5, vf: 2 },
  { model: "rc-passa-baixa", vin: 5, probeHz: 1000 },
  { model: "pull-up", vdd: 3.3, busPf: 100 },
  { model: "transistor-chave", vdrive: 3.3, vcc: 5, loadOhms: 70, beta: 100 },
];

describe("modelos", () => {
  it.each(SPECS)("$model: a lista de medidas e a conta concordam", (spec) => {
    const m = describeCircuit(spec);
    const got = measure(spec, Object.fromEntries(m.parts.map((p) => [p.id, p.start])));
    expect(Object.keys(got).sort()).toEqual(m.measures.map((x) => x.id).sort());
    for (const v of Object.values(got)) expect(Number.isFinite(v)).toBe(true);
    expect(m.simplification.length).toBeGreaterThan(30);
  });
  it.each(SPECS)("$model: o porquê aponta o lado certo do erro", (spec) => {
    // Quem diz "alto" ou "baixo" sobre um componente precisa acertar o sentido: subir o componente
    // no começo da frase tem de mover a medida para o lado descrito.
    const m = describeCircuit(spec);
    const base = Object.fromEntries(m.parts.map((p) => [p.id, Math.sqrt(p.min * p.max)]));
    for (const { id } of m.measures)
      for (const side of ["acima", "abaixo"] as const) {
        const why = explain(spec, id, side);
        expect(why.length).toBeGreaterThan(15);
        const says =
          /^(R1 \+ R2|R1 e R2|RP|RB|R × C|R|O corte)\b.*?\b(alto|altos|baixo|grande|pequeno)\b/.exec(
            why,
          );
        if (!says || says[1] === "O corte") continue;
        const up = /alto|grande/.test(says[2] ?? "");
        const moved = Object.fromEntries(
          Object.entries(base).map(([k, v]) => [k, up ? v * 9 : v / 9]),
        );
        const [a, b] = [measure(spec, base)[id] ?? 0, measure(spec, moved)[id] ?? 0];
        if (a === b) continue;
        expect(b > a ? "acima" : "abaixo", `${id} ${side}: ${why}`).toBe(side);
      }
  });
  it("componente faltando ou zerado é erro explícito", () => {
    expect(() => measure({ model: "divisor", vin: 5 }, { r1: 1000 })).toThrow(/r2/);
    expect(() => measure({ model: "led", vin: 5, vf: 2 }, { r: 0 })).toThrow(/valor inválido/);
  });
});

describe("metas", () => {
  const exercise = (goals: CircuitExercise["goals"]): CircuitExercise => ({
    kind: "circuito",
    id: "x",
    title: "x",
    prompt: "x",
    level: "pratica",
    hints: ["x"],
    explain: "x",
    circuit: { model: "divisor", vin: 12 },
    goals,
    solution: { r1: 30_000, r2: 10_000 },
  });
  const values = { r1: 30_000, r2: 10_000 };

  it("converte para a unidade da meta", () => {
    const e = exercise([
      { name: "a", measure: "current", max: 300, unit: "µA" },
      { name: "b", measure: "vout", min: 2.9, max: 3, unit: "V" },
      { name: "c", measure: "rth", max: 7, unit: "kΩ" },
    ]);
    const [a, b, c] = checkCircuit(e, values);
    expect(a?.value).toBeCloseTo(300, 9);
    expect(a?.pass).toBe(true); // no limite conta como dentro
    expect(b?.pass).toBe(true);
    expect(c).toMatchObject({ pass: false, name: "c" });
    expect(c?.value).toBeCloseTo(7.5, 9);
  });
  it("medida ou unidade trocada é erro de quem escreveu a aula", () => {
    const wrong = { name: "a", measure: "vuot", max: 1, unit: "V" };
    expect(() => checkCircuit(exercise([wrong]), values)).toThrow(/não é medida/);
    const e = exercise([{ name: "a", measure: "vout", max: 1, unit: "mA" }]);
    expect(() => goalScale(e, e.goals[0] as (typeof e.goals)[number])).toThrow(/medida em V/);
  });
  it("tolerância: 3,0 V nominais viram 2,79 a 3,23 V com resistores de 5%", () => {
    const e = exercise([{ name: "a", measure: "vout", min: 2.9, max: 3.1, unit: "V" }]);
    const [t] = toleranceOf(e, values);
    // Extremos à mão: 12·9,5/(31,5 + 9,5) e 12·10,5/(28,5 + 10,5).
    expect(t?.low).toBeCloseTo((12 * 9.5) / 41, 9);
    expect(t?.high).toBeCloseTo((12 * 10.5) / 39, 9);
    expect(t?.pass).toBe(false);
  });
});
