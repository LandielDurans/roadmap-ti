import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "dt02-achar-vazamento-colunas": {
    accept: [{ answer: ["4", "6"] }, { answer: ["6", "4"] }],
    reject: [
      { why: "marcou apenas a média das 24h e esqueceu o laudo do dia seguinte", answer: ["4"] },
      { why: "marcou também a queda de 3h que já está pronta às 18h", answer: ["3", "4", "6"] },
    ],
  },
  "dt02-py-filtrar-entradas": {
    accept: [
      {
        answer: `def colunas_disponiveis(candidatas, hora_corte):
    itens = [
        (c["hora_disponivel"], c["nome"])
        for c in candidatas
        if c.get("hora_disponivel") is not None
        and 0 <= c["hora_disponivel"] <= 23
        and c["hora_disponivel"] <= hora_corte
    ]
    return [nome for _, nome in sorted(itens)]`,
      },
    ],
    reject: [
      {
        why: "usa < hora_corte em vez de <= e exclui colunas prontas na hora exata do corte",
        swap: [["if hora <= hora_corte:", "if hora < hora_corte:"]],
      },
      {
        why: "usa if not hora e descarta hora_disponivel igual a 0",
        swap: [["hora is None", "not hora"]],
      },
      {
        why: "não ordena por hora e nome",
        swap: [["    validas.sort(key=lambda item: (item[0], item[1]))\n", ""]],
      },
      {
        why: "solução preguiçosa com retorno fixo",
        answer: `def colunas_disponiveis(candidatas, hora_corte):
    return ["altitude", "temp_18h"]`,
      },
    ],
  },
  "dt02-custo-erros-noite": {
    accept: [{ answer: "2400" }, { answer: "2400.0" }, { answer: "2400,0" }],
    reject: [
      { why: "somou apenas os falsos negativos e esqueceu os falsos positivos", answer: "1800" },
      { why: "respondeu a soma simples de erros sem ponderar pelos custos", answer: "8" },
    ],
  },
  "dt02-py-avaliar-regra-geada": {
    accept: [
      {
        answer: `def avaliar_regra_geada(noites, limiar_temp):
    res = {"vp": 0, "fp": 0, "fn": 0, "vn": 0}
    for item in noites:
        t = item.get("temp_18h")
        m = item.get("min_temp_madrugada")
        if t is None or m is None:
            continue
        chave = ("v" if (m <= 2.0) == (t <= limiar_temp) else "f") + ("p" if t <= limiar_temp else "n")
        if m <= 2.0 and t <= limiar_temp:
            res["vp"] += 1
        elif m > 2.0 and t <= limiar_temp:
            res["fp"] += 1
        elif m <= 2.0 and t > limiar_temp:
            res["fn"] += 1
        else:
            res["vn"] += 1
    return res`,
      },
    ],
    reject: [
      {
        why: "usa < 2.0 em vez de <= 2.0 no alvo real",
        swap: [["real = tmin <= 2.0", "real = tmin < 2.0"]],
      },
      {
        why: "usa < limiar_temp em vez de <= limiar_temp na regra",
        swap: [["alerta = t18 <= limiar_temp", "alerta = t18 < limiar_temp"]],
      },
      {
        why: "usa if not t18 e descarta temperatura 0.0 válida",
        swap: [["if t18 is None or tmin is None:", "if not t18 or not tmin:"]],
      },
      {
        why: "solução preguiçosa com contagens fixas",
        answer: `def avaliar_regra_geada(noites, limiar_temp):
    return {"vp": 1, "fp": 1, "fn": 1, "vn": 1}`,
      },
    ],
  },
};
