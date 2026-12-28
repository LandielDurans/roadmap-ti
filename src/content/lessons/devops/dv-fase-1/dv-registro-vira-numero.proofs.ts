import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "qual-demorou-mais": {
    accept: [{ answer: "900\nTrue\n4200\n" }],
    reject: [
      { why: "compara como número", answer: "4200\nFalse\n4200" },
      { why: "acha que o int não muda nada", answer: "900\nTrue\n900" },
    ],
  },
  "de-linha-a-pedido": {
    accept: [
      {
        answer: `def separar(linha):
    try:
        hora, rota, codigo, demora = linha.split()
        return dict(demora=int(demora), codigo=int(codigo), rota=rota, hora=hora)
    except ValueError:
        return None`,
      },
    ],
    reject: [
      {
        why: "deixa os números como texto",
        swap: [
          ["int(codigo)", "codigo"],
          ["int(demora)", "demora"],
        ],
      },
      {
        why: "corta a mais em vez de recusar",
        swap: [
          ["!= 4", "< 4"],
          ["demora = partes", "demora = partes[:4]"],
        ],
      },
      {
        why: "inventa zero no lugar do ilegível",
        swap: [["isdecimal():\n        return None", 'isdecimal():\n        return {"demora": 0}']],
      },
      {
        why: "quebra na linha cortada",
        swap: [["    if len(partes) != 4:\n        return None\n", ""]],
      },
      {
        why: "resposta decorada",
        answer:
          'def separar(l): return {"hora": "07:01:03", "rota": "/comprar", "codigo": 200, "demora": 80}',
      },
    ],
  },
  "falhas-por-minuto": {
    accept: [
      {
        answer: `def por_minuto(linhas):
    pedidos = [p for p in map(separar, linhas) if p]
    saida = {}
    for m in {p["hora"][:5] for p in pedidos}:
        deste = [p["codigo"] for p in pedidos if p["hora"].startswith(m)]
        saida[m] = {"erros": sum(c >= 500 for c in deste), "total": len(deste)}
    return saida`,
      },
    ],
    reject: [
      { why: "conta 404 como falha", swap: [["500 <= pedido", "400 <= pedido"]] },
      { why: "agrupa por hora cheia", swap: [["[:5]", "[:2]"]] },
      { why: "agrupa por segundo", swap: [['["hora"][:5]', '["hora"]']] },
      { why: "agrupa só pelos minutos e mistura horas", swap: [["[:5]", "[3:5]"]] },
      {
        why: "não trata a linha ilegível",
        swap: [["        if pedido is None:\n            continue\n", ""]],
      },
      {
        why: "recomeça a gaveta a cada pedido",
        swap: [
          [
            'gavetas.setdefault(minuto, {"total": 0, "erros": 0})',
            'gavetas[minuto] = {"total": 0, "erros": 0}',
          ],
        ],
      },
      {
        why: "tira os 404 do total",
        swap: [["if pedido is None:", 'if pedido is None or 400 <= pedido["codigo"] < 500:']],
      },
    ],
  },
  "o-relatorio-do-leo": {
    accept: [{ answer: ["5", "7"] }],
    reject: [
      { why: "só vê o 404", answer: ["7"] },
      { why: "acusa a conferência dos quatro campos", answer: ["4", "7"] },
    ],
  },
  "p95-no-papel": {
    accept: [{ answer: "1800" }],
    reject: [
      { why: "arredonda para baixo", answer: "950" },
      { why: "lê o pior caso", answer: "3100" },
      { why: "não põe em ordem", answer: "3100" },
    ],
  },
  "saiu-e-nao-voltou": {
    accept: [
      {
        answer: `def comeco(taxas, normal):
    achado = None
    for minuto, taxa in reversed(taxas):
        if taxa <= normal:
            break
        achado = minuto
    return achado`,
      },
    ],
    reject: [
      {
        why: "o primeiro minuto ruim, mesmo que tenha passado",
        answer: `def comeco(taxas, normal):
    for minuto, taxa in taxas:
        if taxa > normal:
            return minuto`,
      },
      {
        why: "o pior minuto",
        answer: `def comeco(taxas, normal):
    return max(taxas, key=lambda t: t[1])[0] if taxas else None`,
      },
      { why: "o último minuto ruim", swap: [["elif desde is None:", "else:"]] },
      { why: "trata o limite como ruim", swap: [["taxa <= normal", "taxa < normal"]] },
      {
        why: "esquece de apagar a anotação",
        swap: [["            desde = None", "            continue"]],
      },
    ],
  },
  "antes-ou-depois-da-publicacao": {
    accept: [{ answer: "3" }],
    reject: [
      { why: "lê os algarismos sem o relógio", answer: "-177" },
      { why: "soma as três horas para o lado errado", answer: "-357" },
    ],
  },
  "o-minuto-em-que-piorou": {
    accept: [
      {
        answer: `def resumir(linhas):
    cheias = [l for l in linhas if l.strip()]
    pedidos = [p for p in (separar(l) for l in cheias) if p is not None]
    minutos = {}
    for p in pedidos:
        minutos.setdefault(p["hora"][:5], []).append(p)
    def ficha(ps):
        t = sorted(p["demora"] for p in ps)
        return {"p95": t[-(-95 * len(t) // 100) - 1], "erros": len([1 for p in ps if p["codigo"] // 100 == 5]), "total": len(ps)}
    return {"ilegiveis": len(cheias) - len(pedidos), "minutos": {m: ficha(ps) for m, ps in minutos.items()}}

def pior(minutos):
    return min(minutos, key=lambda m: (-minutos[m]["erros"] / minutos[m]["total"], m), default=None)`,
      },
    ],
    reject: [
      { why: "conta 404 como falha", swap: [["500 <= pedido", "400 <= pedido"]] },
      { why: "usa a maior demora", swap: [["em_ordem[posicao - 1]", "em_ordem[-1]"]] },
      { why: "usa a média", swap: [["em_ordem[posicao - 1]", "sum(em_ordem) // len(em_ordem)"]] },
      {
        why: "arredonda para baixo",
        swap: [["math.ceil(0.95 * len(em_ordem))", "int(0.95 * len(em_ordem)) or 1"]],
      },
      { why: "esquece de pôr em ordem", swap: [["sorted(demoras[minuto])", "demoras[minuto]"]] },
      {
        why: "ordena como texto",
        swap: [["sorted(demoras[minuto])", "sorted(demoras[minuto], key=str)"]],
      },
      { why: "não conta as ilegíveis", swap: [["            ilegiveis = ilegiveis + 1\n", ""]] },
      {
        why: "conta a linha vazia como ilegível",
        swap: [["        if not linha.strip():\n            continue\n", ""]],
      },
      {
        why: "pior pela quantidade",
        swap: [['minutos[minuto]["erros"] / minutos[minuto]["total"]', 'minutos[minuto]["erros"]']],
      },
      {
        why: "pior pelo p95",
        swap: [['minutos[minuto]["erros"] / minutos[minuto]["total"]', 'minutos[minuto]["p95"]']],
      },
      {
        why: "empate decidido pela ordem de chegada",
        swap: [["in sorted(minutos):", "in minutos:"]],
      },
      { why: "taxa zero não conta como taxa", swap: [["maior = -1", "maior = 0"]] },
      { why: "empate fica com o último", swap: [["taxa > maior", "taxa >= maior"]] },
      {
        why: "mistura as demoras de todos os minutos",
        swap: [
          ["sorted(demoras[minuto])", "sorted(d for lista in demoras.values() for d in lista)"],
        ],
      },
      {
        why: "resposta decorada do exemplo",
        answer: `def resumir(linhas):
    return {"minutos": {"07:01": {"total": 2, "erros": 1, "p95": 900}, "07:02": {"total": 1, "erros": 0, "p95": 30}}, "ilegiveis": 1}
def pior(minutos):
    return "07:01"`,
      },
    ],
  },
};
