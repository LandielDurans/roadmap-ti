import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-dobro-dos-tokens": {
    accept: [{ answer: "3838\n76\nFalse" }],
    reject: [
      { why: "faz a conta com o texto, como se fosse número", answer: "76\n76\nTrue" },
      { why: "acha que texto e número iguais na aparência são iguais", answer: "3838\n76\nTrue" },
    ],
  },
  "pegue-o-dado-certo": {
    accept: [
      { answer: ["len", "2", "-1", "'motivo'"] },
      { answer: ["len", "2", "len(lote)-1", '"motivo"'] },
    ],
    reject: [
      { why: "conta a terceira a partir de 1", answer: ["len", "3", "-1", '"motivo"'] },
      { why: "esquece as aspas do campo", answer: ["len", "2", "-1", "motivo"] },
    ],
  },
  "o-contador-que-esquece": {
    accept: [{ answer: ["7"] }],
    reject: [
      { why: "culpa a comparação", answer: ["8"] },
      { why: "culpa o print, que está no lugar certo", answer: ["10"] },
    ],
  },
  "quantas-foram-lentas": {
    accept: [
      {
        answer: `def conta_lentas(lote, limite):
    return len([c for c in lote if c["ms"] > limite])
`,
      },
      {
        answer: `def conta_lentas(lote, limite):
    total = 0
    for i in range(len(lote)):
        if not lote[i]["ms"] <= limite:
            total = total + 1
    return total
`,
      },
    ],
    reject: [
      { why: "conta quem demorou exatamente o limite", swap: [["> limite", ">= limite"]] },
      { why: "mostra em vez de devolver", swap: [["return lentas", "print(lentas)"]] },
      {
        why: "devolve dentro da repetição e olha só a primeira",
        swap: [["    return lentas", "        return lentas\n    return 0"]],
      },
      { why: "ignora o limite recebido", swap: [["> limite", "> 1500"]] },
    ],
  },
  "falhas-por-motivo": {
    accept: [
      {
        answer: `from collections import Counter


def falhas_por_motivo(lote):
    return Counter(c["motivo"] for c in lote if c["motivo"] != "fim")
`,
      },
      {
        answer: `from collections import defaultdict


def falhas_por_motivo(lote):
    conta = defaultdict(int)
    for c in lote:
        if c["motivo"] == "fim":
            continue
        conta[c["motivo"]] += 1
    return conta
`,
      },
      {
        answer: `def falhas_por_motivo(lote):
    motivos = [c["motivo"] for c in lote if c["motivo"] != "fim"]
    return {m: motivos.count(m) for m in motivos}
`,
      },
    ],
    reject: [
      { why: "conta o fim como falha", swap: [['if motivo != "fim":', "if motivo:"]] },
      {
        why: "só conhece dois motivos e deixa zero em quem não apareceu",
        swap: [["conta = {}", 'conta = {"corte": 0, "recusa": 0}']],
      },
      { why: "marca que apareceu, sem contar", swap: [["conta.get(motivo, 0) + 1", "1"]] },
      {
        why: "guarda a conta fora da função e soma uma chamada na outra",
        swap: [
          [
            "def falhas_por_motivo(lote):\n    conta = {}\n",
            "conta = {}\n\n\ndef falhas_por_motivo(lote):\n",
          ],
        ],
      },
    ],
  },
  "onde-o-texto-entrou": {
    accept: [{ answer: ["12"] }],
    reject: [
      { why: "marca onde o programa parou", answer: ["4"] },
      { why: "marca quem chamou a função", answer: ["15"] },
    ],
  },
  "percentil-no-papel": {
    accept: [{ answer: "2610" }, { answer: "2610 ms" }],
    reject: [
      { why: "pega a maior demora", answer: "3050" },
      { why: "conta a posição a partir de zero para o lado errado", answer: "2140" },
      { why: "pega a 19ª sem ordenar", answer: "980" },
    ],
  },
  "o-quadro-das-versoes": {
    accept: [
      // Tudo numa função só, com `Counter` e `for` comum.
      {
        answer: `from collections import Counter
from math import ceil


def quadro(lote):
    demoras = []
    faltam = 0
    for c in lote:
        if "ms" not in c or c["ms"] is None:
            faltam += 1
        else:
            demoras.append(c["ms"])
    demoras.sort()
    pior = demoras[ceil(len(demoras) * 95 / 100) - 1] if demoras else None
    falhas = Counter(c["motivo"] for c in lote)
    del falhas["fim"]
    return {"p95": pior, "sem_ms": faltam, "falhas": falhas, "total": len(lote)}
`,
      },
      // Posição só com inteiros, sem \`ceil\`.
      {
        swap: [
          [
            "em_ordem[ceil(0.95 * len(em_ordem)) - 1]",
            "em_ordem[(95 * len(em_ordem) + 99) // 100 - 1]",
          ],
        ],
      },
    ],
    reject: [
      {
        why: "troca a demora que falta por zero",
        swap: [
          [
            '[c["ms"] for c in lote if c.get("ms") is not None]',
            '[c.get("ms", 0) or 0 for c in lote]',
          ],
        ],
      },
      { why: "joga fora a demora 0", swap: [['c.get("ms") is not None', 'c.get("ms")']] },
      {
        why: "trata só o campo ausente e quebra com None",
        swap: [['c.get("ms") is not None', '"ms" in c']],
      },
      { why: "não ordena", swap: [["sorted(demoras)", "demoras"]] },
      { why: "devolve a maior demora", swap: [["ceil(0.95 * len(em_ordem)) - 1", "-1"]] },
      {
        why: "arredonda a posição para baixo",
        swap: [["ceil(0.95 * len(em_ordem))", "int(0.95 * len(em_ordem))"]],
      },
      {
        why: "arredonda para o inteiro mais próximo",
        swap: [["ceil(0.95 * len(em_ordem))", "round(0.95 * len(em_ordem))"]],
      },
      {
        why: "pega sempre a segunda maior",
        swap: [
          ["em_ordem[ceil(0.95 * len(em_ordem)) - 1]", "em_ordem[-2 if len(em_ordem) > 1 else 0]"],
        ],
      },
      {
        why: "mede só as chamadas que terminaram bem",
        swap: [
          ['if c.get("ms") is not None]', 'if c.get("ms") is not None and c["motivo"] == "fim"]'],
        ],
      },
      {
        why: "quebra com lote vazio",
        swap: [["    if len(demoras) == 0:\n        return None\n", ""]],
      },
      {
        why: "conta o total só com quem tem demora",
        swap: [['"total": len(lote)', '"total": len(demoras)']],
      },
      {
        why: "conta o fim entre as falhas",
        swap: [['        if motivo != "fim":\n    ', "        if motivo:\n    "]],
      },
    ],
  },
};
