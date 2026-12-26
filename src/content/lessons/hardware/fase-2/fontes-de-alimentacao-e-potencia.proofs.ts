import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "qual-conversor": {
    accept: [
      // Tudo em milivolts e miliwatts.
      {
        answer: `def conversor(vin_min, vin_max, vout, ma):
    lo, hi, out = (round(v * 1000) for v in (vin_min, vin_max, vout))
    if hi < out:
        return "boost"
    if lo - out < 500:
        return "buck-boost"
    miliwatts = (hi - out) * ma / 1000
    return "buck" if miliwatts > 500 else "ldo"
`,
      },
      // De trás para a frente.
      {
        answer: `def conversor(vin_min, vin_max, vout, ma):
    if vin_min - vout >= 0.5:
        p = (vin_max - vout) * (ma * 1e-3)
        return 'ldo' if p <= 0.5 else 'buck'
    return 'buck-boost' if vin_max >= vout else 'boost'
`,
      },
    ],
    reject: [
      {
        why: "calcula o calor com a entrada mínima",
        swap: [["(vin_max - vout) * ma", "(vin_min - vout) * ma"]],
      },
      {
        why: "não confere o calor",
        swap: [
          ['    if calor <= 0.5:\n        return "ldo"\n    return "buck"', '    return "ldo"'],
        ],
      },
      { why: "não exige sobra de tensão", swap: [["vin_min < vout + 0.5", "vin_min < vout"]] },
      {
        why: "olha a sobra na entrada máxima",
        swap: [["vin_min < vout + 0.5", "vin_max < vout + 0.5"]],
      },
      {
        why: "chama de boost toda entrada que pode ficar abaixo",
        swap: [["vin_max < vout:", "vin_min < vout:"]],
      },
      {
        why: "sem o caso de entrada sempre abaixo",
        swap: [['    if vin_max < vout:\n        return "boost"\n', ""]],
      },
      { why: "0,5 W exato já reprova o linear", swap: [["calor <= 0.5", "calor < 0.5"]] },
      {
        why: "0,5 V exato já reprova o linear",
        swap: [["vin_min < vout + 0.5", "vin_min <= vout + 0.5"]],
      },
      { why: "aceita 1 W de calor", swap: [["calor <= 0.5", "calor <= 1"]] },
      { why: "esquece que a corrente está em mA", swap: [["* ma / 1000", "* ma"]] },
    ],
  },
  "autonomia-do-no": {
    accept: [
      // Trata o sono como mais um estado e trabalha em horas.
      {
        answer: `def autonomia(estados, periodo_ms, sono_ma, regulador_ma, bateria_mah):
    sono_ms = periodo_ms
    media = regulador_ma
    for ma, ms in estados:
        sono_ms -= ms
        media += ma * ms / periodo_ms
    media += sono_ma * sono_ms / periodo_ms
    horas = bateria_mah / media
    return round(horas / 24, 1)
`,
      },
      {
        answer: `def autonomia(estados, periodo_ms, sono_ma, regulador_ma, bateria_mah):
    todos = list(estados) + [(sono_ma, periodo_ms - sum(e[1] for e in estados))]
    por_periodo = sum((ma + regulador_ma) * ms for ma, ms in todos) / 3.6e6
    return round(bateria_mah / por_periodo * periodo_ms / 86_400_000, 1)
`,
      },
    ],
    reject: [
      { why: "não pesa a corrente pelo tempo", swap: [["sum(ma * ms for", "sum(ma for"]] },
      {
        why: "esquece o sono",
        swap: [["    carga += sono_ma * (periodo_ms - acordado_ms)\n", ""]],
      },
      {
        why: "conta o sono pelo período inteiro, e não pelo resto dele",
        swap: [["(periodo_ms - acordado_ms)", "periodo_ms"]],
      },
      { why: "esquece o regulador", swap: [[" + regulador_ma", ""]] },
      {
        why: "conta o regulador só com o nó acordado",
        swap: [["+ regulador_ma", "+ regulador_ma * acordado_ms / periodo_ms"]],
      },
      { why: "devolve horas", swap: [["/ media / 24", "/ media"]] },
      {
        why: "não arredonda",
        swap: [["round(bateria_mah / media / 24, 1)", "bateria_mah / media / 24"]],
      },
      { why: "usa sempre 2000 mAh", swap: [["bateria_mah / media", "2000 / media"]] },
      { why: "usa sempre 10 µA de sono", swap: [["sono_ma * (", "0.01 * ("]] },
    ],
  },
};
