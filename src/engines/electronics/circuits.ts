// Modelos de circuito da bancada. Tudo em unidade-base do SI; quem mostra escolhe o prefixo.
// Referência de cada conta ao lado; os testes conferem com análise nodal e integração numérica.
import type { CircuitSpec } from "@/domain/lesson";
import type { BaseUnit } from "./units";

export interface Part {
  id: string;
  /** Como aparece no esquema. */
  label: string;
  role: string;
  kind: "resistor" | "capacitor";
  min: number;
  max: number;
  /** Valor na bancada antes de a pessoa mexer. */
  start: number;
}

export interface MeasureInfo {
  id: string;
  label: string;
  unit: BaseUnit;
  /** Como se mede isso de verdade, em uma linha. */
  how: string;
}

export interface CircuitModel {
  parts: readonly Part[];
  measures: readonly MeasureInfo[];
  /** O que o modelo deixa de fora. Aparece na tela. */
  simplification: string;
}

/** LED comum de 5 mm: corrente direta contínua máxima (absolute maximum) da família Kingbright WP7113. */
export const LED_MAX_A = 0.03;
/** Resistor de furo passante comum. */
export const RESISTOR_MAX_W = 0.25;
/** TO-92 a 25 °C ambiente (BC337, 2N3904). */
export const TO92_MAX_W = 0.625;
/** Silício conduzindo e BJT saturado: valores de projeto usuais; o pior caso vem do datasheet. */
export const VBE_ON = 0.7;
export const VCE_SAT = 0.2;

const resistor = (
  id: string,
  label: string,
  role: string,
  range: [number, number, number],
): Part => ({
  id,
  label,
  role,
  kind: "resistor",
  min: range[0],
  max: range[1],
  start: range[2],
});

const MODELS: { [M in CircuitSpec["model"]]: CircuitModel } = {
  divisor: {
    parts: [
      resistor("r1", "R1", "em cima, da fonte até VOUT", [100, 1e6, 1000]),
      resistor("r2", "R2", "embaixo, de VOUT até o GND", [100, 1e6, 1000]),
    ],
    measures: [
      { id: "vout", label: "VOUT", unit: "V", how: "Ponta vermelha em VOUT, preta no GND." },
      {
        id: "current",
        label: "Corrente",
        unit: "A",
        how: "Abra o fio entre a fonte e R1 e ponha o multímetro no lugar, em série.",
      },
      {
        id: "pr1",
        label: "Potência R1",
        unit: "W",
        how: "Meça a tensão sobre R1 e calcule V² / R1.",
      },
      {
        id: "pr2",
        label: "Potência R2",
        unit: "W",
        how: "Meça a tensão sobre R2 e calcule V² / R2.",
      },
      {
        id: "rth",
        label: "Impedância de saída",
        unit: "Ω",
        how: "É R1 em paralelo com R2: o que a entrada ligada em VOUT enxerga.",
      },
      {
        id: "vopen",
        label: "VOUT sem carga",
        unit: "V",
        how: "Solte a carga e meça de novo entre VOUT e GND.",
      },
    ],
    simplification:
      "Modelo: fonte ideal e resistores no valor nominal. A carga, quando existe, é um resistor fixo.",
  },
  led: {
    parts: [resistor("r", "R", "em série com o LED", [10, 1e5, 1e4])],
    measures: [
      {
        id: "current",
        label: "Corrente do LED",
        unit: "A",
        how: "Abra o fio e ponha o multímetro em série. Ou meça a tensão sobre R e divida por R.",
      },
      { id: "vr", label: "Tensão em R", unit: "V", how: "Uma ponta de cada lado do resistor." },
      { id: "pr", label: "Potência em R", unit: "W", how: "Tensão sobre R vezes a corrente." },
    ],
    simplification:
      "Modelo: VF fixo e saída que não cede. No LED real VF varia com corrente, cor e temperatura, e o pino do microcontrolador perde tensão sob carga.",
  },
  "rc-passa-baixa": {
    parts: [
      resistor("r", "R", "em série com o sinal", [100, 1e6, 100]),
      {
        id: "c",
        label: "C",
        role: "da saída até o GND",
        kind: "capacitor",
        min: 1e-10,
        max: 1e-4,
        start: 1e-9,
      },
    ],
    measures: [
      {
        id: "gain",
        label: "Ganho no ruído",
        unit: "dB",
        how: "Gerador na frequência do ruído: compare a amplitude da saída com a da entrada no osciloscópio.",
      },
      {
        id: "fc",
        label: "Corte",
        unit: "Hz",
        how: "Suba a frequência até a saída cair para 70,7% da entrada (−3 dB).",
      },
      {
        id: "settle",
        label: "Acomodação (99%)",
        unit: "s",
        how: "Degrau na entrada: tempo até a saída chegar a 99% do valor final.",
      },
      {
        id: "tau",
        label: "Constante RC",
        unit: "s",
        how: "Degrau na entrada: tempo até a saída chegar a 63% do valor final.",
      },
      {
        id: "vprobe",
        label: "Ruído na saída",
        unit: "V",
        how: "Amplitude da saída quando a entrada é uma senoide com a amplitude da fonte.",
      },
      {
        id: "rout",
        label: "Resistência de saída",
        unit: "Ω",
        how: "Em corrente contínua, quem lê a saída enxerga o próprio R.",
      },
    ],
    simplification:
      "Modelo: fonte ideal na entrada, nada puxando corrente da saída, componentes no valor nominal.",
  },
  "pull-up": {
    parts: [resistor("r", "RP", "da linha até VDD", [100, 1e5, 1e5])],
    measures: [
      {
        id: "riseTime",
        label: "Tempo de subida",
        unit: "s",
        how: "Osciloscópio na linha: tempo entre 30% e 70% de VDD. O analisador lógico não mostra isso.",
      },
      {
        id: "sink",
        label: "Corrente no nível baixo",
        unit: "A",
        how: "É o que o dispositivo precisa puxar para o GND ao segurar a linha em VOL.",
      },
    ],
    simplification:
      "Modelo: a linha inteira é um capacitor só, e quem puxa segura exatamente o VOL máximo da norma (0,4 V, ou 20% de VDD até 2 V).",
  },
  "transistor-chave": {
    parts: [resistor("rb", "RB", "do pino até a base", [100, 1e6, 1e5])],
    measures: [
      {
        id: "ic",
        label: "Corrente da carga",
        unit: "A",
        how: "Abra o fio entre VCC e a carga e ponha o multímetro em série.",
      },
      {
        id: "ib",
        label: "Corrente da base",
        unit: "A",
        how: "Meça a tensão sobre RB e divida por RB. É a corrente que sai do pino.",
      },
      {
        id: "vce",
        label: "VCE",
        unit: "V",
        how: "Ponta vermelha no coletor, preta no emissor. Perto de zero é chave fechada.",
      },
      {
        id: "saturation",
        label: "Folga de saturação",
        unit: "x",
        how: "Corrente de base que você dá, dividida pela mínima (IC / hFE).",
      },
      {
        id: "pq",
        label: "Calor no transistor",
        unit: "W",
        how: "VCE vezes IC, mais a parcela da base (VBE vezes IB).",
      },
    ],
    simplification:
      "Modelo: VBE de 0,7 V, VCE saturado de 0,2 V, hFE fixo e carga resistiva. Carga com bobina (relé, motor) exige diodo de retorno.",
  },
};

export function describeCircuit(c: CircuitSpec): CircuitModel {
  const model = MODELS[c.model];
  // Sem carga, "VOUT sem carga" seria a mesma leitura duas vezes.
  if (c.model !== "divisor" || c.loadOhms !== undefined) return model;
  return { ...model, measures: model.measures.filter((m) => m.id !== "vopen") };
}

/** VOL usado para dimensionar o pull-up (NXP UM10204, tabela 9: 0,4 V acima de 2 V, 0,2·VDD até 2 V). */
export const volMax = (vdd: number): number => (vdd > 2 ? 0.4 : 0.2 * vdd);

export const parallel = (a: number, b: number): number =>
  b === Number.POSITIVE_INFINITY ? a : (a * b) / (a + b);

/** Medidas do circuito em V, A, W, Ω, Hz, s, dB e razão. Lança se faltar um componente. */
export function measure(
  circuit: CircuitSpec,
  values: Readonly<Record<string, number>>,
): Record<string, number> {
  const pick = (id: string): number => {
    const v = values[id];
    if (v === undefined || !(v > 0) || !Number.isFinite(v))
      throw new Error(`circuito ${circuit.model}: valor inválido para ${id}: ${v}`);
    return v;
  };
  switch (circuit.model) {
    case "divisor": {
      const [r1, r2] = [pick("r1"), pick("r2")];
      const { vin, loadOhms } = circuit;
      // Divisor com a carga em paralelo com R2; saída equivalente de Thévenin sem a carga.
      const low = parallel(r2, loadOhms ?? Number.POSITIVE_INFINITY);
      const current = vin / (r1 + low);
      const vout = current * low;
      return {
        vout,
        current,
        pr1: current ** 2 * r1,
        pr2: vout ** 2 / r2,
        rth: parallel(r1, r2),
        ...(loadOhms === undefined ? {} : { vopen: (vin * r2) / (r1 + r2) }),
      };
    }
    case "led": {
      const r = pick("r");
      // Lei das malhas com VF constante: sem tensão sobrando, não há corrente.
      const vr = Math.max(0, circuit.vin - circuit.vf);
      const current = vr / r;
      return { current, vr, pr: vr * current };
    }
    case "rc-passa-baixa": {
      const [r, c] = [pick("r"), pick("c")];
      const tau = r * c;
      const fc = 1 / (2 * Math.PI * tau);
      // |H| = 1/√(1 + (f/fc)²); degrau 1 − e^(−t/RC), que chega a 99% em RC·ln 100.
      const h = 1 / Math.hypot(1, circuit.probeHz / fc);
      return {
        fc,
        tau,
        gain: 20 * Math.log10(h),
        settle: tau * Math.log(100),
        vprobe: circuit.vin * h,
        rout: r,
      };
    }
    case "pull-up": {
      const r = pick("r");
      // NXP UM10204, 7.1: subida de 0,3·VDD a 0,7·VDD = ln(7/3)·R·C = 0,8473·R·C.
      // Corrente em VOL: (VDD − VOL)/R, a mesma conta que dá Rp(min).
      return {
        riseTime: Math.log(7 / 3) * r * circuit.busPf * 1e-12,
        sink: (circuit.vdd - volMax(circuit.vdd)) / r,
      };
    }
    case "transistor-chave": {
      const rb = pick("rb");
      const { vdrive, vcc, loadOhms, beta } = circuit;
      const ib = Math.max(0, (vdrive - VBE_ON) / rb);
      const icMax = (vcc - VCE_SAT) / loadOhms;
      const ibMin = icMax / beta;
      // Região ativa: IC = hFE·IB. Quando a carga não deixa passar mais, está saturado.
      const ic = Math.min(beta * ib, icMax);
      const vce = vcc - ic * loadOhms;
      return { ic, ib, vce, saturation: ib / ibMin, pq: vce * ic + VBE_ON * ib };
    }
  }
}

/** Por que a medida está fora da meta: a causa, não a resposta. */
export function explain(circuit: CircuitSpec, measureId: string, side: "acima" | "abaixo"): string {
  const loaded = circuit.model === "divisor" && circuit.loadOhms !== undefined;
  const reasons: Record<string, string | undefined> = {
    "divisor.vout.acima": "R2 fica com uma fatia grande demais da tensão, comparado a R1.",
    "divisor.vout.abaixo": loaded
      ? "A fatia de R2 está pequena, e a carga em paralelo com ele a diminui mais ainda."
      : "R2 fica com uma fatia pequena demais da tensão, comparado a R1.",
    "divisor.current.acima":
      "R1 + R2 é baixo: essa corrente sai da fonte o tempo todo, mesmo sem ninguém medindo.",
    "divisor.current.abaixo": "R1 + R2 é alto demais para essa corrente.",
    "divisor.pr1.acima": "R1 esquenta: potência é V² / R, e o R dele está baixo.",
    "divisor.pr2.acima": "R2 esquenta: potência é V² / R, e o R dele está baixo.",
    "divisor.rth.acima":
      "R1 e R2 altos deixam a saída fraca: o capacitor de amostragem do ADC não carrega a tempo.",
    "divisor.rth.abaixo": "R1 e R2 em paralelo dão pouca resistência.",
    "led.current.acima": "O resistor segura pouco: a corrente é a tensão que sobra dividida por R.",
    "led.current.abaixo":
      circuit.model === "led" && circuit.vin <= circuit.vf
        ? "A fonte não alcança o VF do LED: nenhum resistor resolve."
        : "R alto demais: sobra pouca corrente e o LED mal acende.",
    "led.pr.acima":
      "Mais corrente em R é mais calor: potência é a tensão sobre ele vezes a corrente.",
    "rc-passa-baixa.fc.acima": "R × C está pequeno, e o corte fica alto.",
    "rc-passa-baixa.fc.abaixo": "R × C está grande, e o corte desce até atingir o seu sinal.",
    "rc-passa-baixa.gain.acima":
      "O ruído passa quase inteiro: o corte está perto dele ou acima. Cada década de distância vale 20 dB.",
    "rc-passa-baixa.gain.abaixo": "O corte está baixo demais e apaga essa frequência.",
    "rc-passa-baixa.settle.acima": "R × C grande: a saída demora a acompanhar a entrada.",
    "rc-passa-baixa.settle.abaixo": "R × C pequeno: a saída segue qualquer variação.",
    "rc-passa-baixa.tau.acima": "R × C está grande.",
    "rc-passa-baixa.tau.abaixo": "R × C está pequeno.",
    "rc-passa-baixa.vprobe.acima": "O corte está perto da frequência do ruído, ou acima dela.",
    "rc-passa-baixa.rout.acima":
      "Quem lê a saída puxa corrente através de R: alto demais, a leitura sai errada.",
    "pull-up.riseTime.acima":
      "RP alto carrega a capacitância da linha devagar: a borda vira rampa e o bit chega atrasado.",
    "pull-up.riseTime.abaixo": "RP baixo carrega a linha mais rápido do que o pedido.",
    "pull-up.sink.acima":
      "RP baixo: quem puxa a linha para 0 não dá conta da corrente, e o nível baixo sobe.",
    "pull-up.sink.abaixo": "RP alto deixa passar pouca corrente.",
    "transistor-chave.ic.abaixo":
      "Falta corrente de base: o transistor não fecha e a carga recebe menos do que precisa.",
    "transistor-chave.ib.acima": "RB baixo: a base puxa do pino mais corrente do que a meta deixa.",
    "transistor-chave.ib.abaixo": "RB alto: quase nada chega à base.",
    "transistor-chave.vce.acima":
      "Sobra tensão no transistor: ele está no meio do caminho, nem chave aberta nem fechada.",
    "transistor-chave.saturation.abaixo":
      "Base sem folga: com um hFE menor ou no frio, o transistor sai da saturação.",
    "transistor-chave.saturation.acima":
      "Base com corrente de sobra: gasta o pino e demora mais para desligar.",
    "transistor-chave.pq.acima":
      "Tensão e corrente ao mesmo tempo no transistor viram calor. Saturado, VCE cai e ele esfria.",
  };
  return reasons[`${circuit.model}.${measureId}.${side}`] ?? `A medida está ${side} da meta.`;
}
