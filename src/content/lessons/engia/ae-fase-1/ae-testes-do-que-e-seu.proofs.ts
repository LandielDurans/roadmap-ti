import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-que-esta-quebrado": {
    accept: [
      {
        answer: `ASSUNTOS = ("troca", "cobrança", "entrega", "outro")


def conferir(mensagem, triagem):
    trecho = triagem.get("trecho") or ""
    certas = {
        "trecho": trecho != "" and trecho in mensagem,
        "urgente": triagem.get("urgente") is True or triagem.get("urgente") is False,
        "assunto": triagem.get("assunto") in ASSUNTOS,
    }
    return [nome for nome, certa in certas.items() if not certa]
`,
      },
      {
        answer: `def conferir(mensagem, triagem):
    ruins = {"assunto", "urgente", "trecho"}
    if triagem.get("assunto") in ("troca", "cobrança", "entrega", "outro"):
        ruins.remove("assunto")
    if type(triagem.get("urgente")) is bool:
        ruins.discard("urgente")
    try:
        if triagem["trecho"] and triagem["trecho"] in mensagem:
            ruins.discard("trecho")
    except (KeyError, TypeError):
        pass
    return ruins
`,
      },
    ],
    reject: [
      {
        why: "exige que a triagem seja urgente",
        swap: [
          [
            'if not isinstance(triagem.get("urgente"), bool):',
            'if triagem.get("urgente") is not True:',
          ],
        ],
      },
      {
        why: "aceita urgência em texto",
        swap: [
          [
            'if not isinstance(triagem.get("urgente"), bool):',
            'if triagem.get("urgente") is None:',
          ],
        ],
      },
      { why: "aceita trecho vazio", swap: [[" or not trecho.strip()", ""]] },
      {
        why: "quebra quando falta campo",
        swap: [
          [
            "not isinstance(trecho, str) or not trecho.strip() or trecho",
            '"trecho" in triagem and triagem["trecho"]',
          ],
        ],
      },
      {
        why: "ignora maiúscula e minúscula no trecho",
        swap: [["trecho not in mensagem", "trecho.lower() not in mensagem.lower()"]],
      },
      {
        why: "aceita as palavras fora da ordem em que foram escritas",
        swap: [["trecho not in mensagem", "not all(p in mensagem for p in trecho.split())"]],
      },
      { why: "aceita assunto fora da lista", swap: [["not in ASSUNTOS", "is None"]] },
      { why: "não procura o trecho na mensagem", swap: [[" or trecho not in mensagem", ""]] },
    ],
  },
  "complete-a-suite": {
    accept: [{ answer: ["fixture()", "parametrize", "id", "esperado", "modelo"] }],
    reject: [
      {
        why: "pede o preparo pelo nome da classe",
        answer: ["fixture", "parametrize", "id", "esperado", "Duble"],
      },
      {
        why: "marca o preparo como teste",
        answer: ["mark", "parametrize", "id", "esperado", "modelo"],
      },
      {
        why: "usa outro nome para a coluna",
        answer: ["fixture", "parametrize", "id", "resultado", "modelo"],
      },
    ],
  },
  "interpretar-a-resposta": {
    accept: [
      {
        answer: `import json


def interpretar(resposta, prazo_ms=5000):
    if resposta["motivo"] != "fim":
        conhecidos = {"recusa": "recusa", "corte": "corte"}
        return (conhecidos.get(resposta["motivo"], "desconhecido"), None)
    if prazo_ms < resposta["ms"]:
        return ("prazo", None)
    try:
        dados = json.loads(resposta["texto"])
        lido = dados.get("assunto")
    except (ValueError, AttributeError):
        return ("formato", None)
    limpo = str(lido).strip().casefold()
    if limpo in ["troca", "cobrança", "entrega", "outro"]:
        return ("ok", limpo)
    return ("assunto", None)
`,
      },
    ],
    reject: [
      {
        why: "lê o texto da recusa como se fosse resposta",
        swap: [
          ['if motivo in ("recusa", "corte"):', 'if motivo == "corte":'],
          ['if motivo != "fim":', 'if motivo not in ("fim", "recusa"):'],
        ],
      },
      {
        why: "aproveita o corte quando o JSON abre",
        swap: [
          [
            'if motivo in ("recusa", "corte"):',
            'if motivo == "recusa" or (motivo == "corte" and not resposta["texto"].endswith("}")):',
          ],
          ['if motivo != "fim":', 'if motivo not in ("fim", "corte"):'],
        ],
      },
      {
        why: "trata motivo novo como fim",
        swap: [['if motivo != "fim":', 'if motivo == "outro":']],
      },
      {
        why: "descarta a chamada que chegou no limite",
        swap: [['resposta["ms"] > prazo_ms', 'resposta["ms"] >= prazo_ms']],
      },
      {
        why: "olha o prazo antes do motivo",
        swap: [
          [
            '    motivo = resposta["motivo"]\n',
            '    if resposta["ms"] > prazo_ms:\n        return "prazo", None\n    motivo = resposta["motivo"]\n',
          ],
        ],
      },
      {
        why: "olha o texto antes do prazo",
        swap: [
          ['    if resposta["ms"] > prazo_ms:\n        return "prazo", None\n', ""],
          [
            '    assunto = dados.get("assunto")\n',
            '    if resposta["ms"] > prazo_ms:\n        return "prazo", None\n    assunto = dados.get("assunto")\n',
          ],
        ],
      },
      { why: "fixa o prazo", swap: [['resposta["ms"] > prazo_ms', 'resposta["ms"] > 5000']] },
      {
        why: "não confere se o JSON é um objeto",
        swap: [
          [
            'if not isinstance(dados, dict):\n        return "formato", None',
            'if dados is None:\n        return "formato", None',
          ],
        ],
      },
      {
        why: "devolve o assunto como veio",
        swap: [['return "ok", assunto.strip().lower()', 'return "ok", assunto']],
      },
      {
        why: "chama assunto errado de outro",
        swap: [['return "assunto", None', 'return "ok", "outro"']],
      },
    ],
  },
  "a-suite-que-oscila": {
    accept: [{ answer: ["10", "20", "31"] }],
    reject: [
      { why: "culpa a leitura do relógio", answer: ["9", "20", "31"] },
      { why: "culpa o sorteio com semente", answer: ["10", "15", "31"] },
      { why: "culpa a data fixa", answer: ["10", "20", "25"] },
    ],
  },
  "quem-derruba-a-sabotada": {
    accept: [{ answer: "True True\nTrue False" }],
    reject: [
      { why: "acha que dois casos já bastam", answer: "True False\nTrue False" },
      { why: "acha que o limite reprova as duas", answer: "True True\nFalse False" },
    ],
  },
  "noites-de-alarme": {
    accept: [{ answer: "27" }, { answer: "27,1" }],
    reject: [
      { why: "usa a chance de uma mensagem só", answer: "10" },
      { why: "soma as três", answer: "30" },
      { why: "responde as noites em que passa", answer: "73" },
    ],
  },
  "derrube-as-seis": {
    accept: [
      // Outros valores para os mesmos buracos, sem reaproveitar os casos do ponto de partida.
      {
        answer: `CASOS = [
    ("a", resposta('{"assunto": "ENTREGA", "nota": 1}', ms=5000), ("ok", "entrega")),
    ("b", resposta('{"assunto": "outro"}', "corte", 10), ("corte", None)),
    ("c", resposta('{"assunto": "outro"}', "recusa", 9000), ("recusa", None)),
    ("d", resposta('"troca"'), ("formato", None)),
    ("e", resposta('{"assunto": "outro"}', "pausa"), ("desconhecido", None)),
]
comparar(CASOS)
`,
      },
      // Casos gerados por combinação, com o esperado escrito pela pessoa.
      {
        answer: `BOM = '{"assunto": "Cobrança"}'
CASOS = [(f"{m} com texto bom", resposta(BOM, m), (e, None)) for m, e in
         [("recusa", "recusa"), ("corte", "corte"), ("outro", "desconhecido")]]
CASOS += [(f"{ms} ms", resposta(BOM, ms=ms), e) for ms, e in
          [(4999, ("ok", "cobrança")), (5000, ("ok", "cobrança")), (5001, ("prazo", None))]]
CASOS += [(t, resposta(t), ("formato", None)) for t in ("3", "null", "[]", "{")]
`,
      },
    ],
    reject: [
      {
        why: "entrega a tabela inicial",
        swap: [
          [
            '    ("no limite do prazo", resposta(ms=5000), ("ok", "troca")),\n    ("um a mais que o prazo", resposta(ms=5001), ("prazo", None)),\n    ("corte com JSON inteiro", resposta(\'{"assunto": "troca"}\', motivo="corte"), ("corte", None)),\n    ("maiúscula e espaço", resposta(\'{"assunto": " Troca "}\'), ("ok", "troca")),\n    ("motivo fora dos três", resposta(motivo="ferramenta"), ("desconhecido", None)),\n    ("lista no lugar do objeto", resposta(\'["troca"]\'), ("formato", None)),\n    ("recusa com texto bom", resposta(\'{"assunto": "troca"}\', motivo="recusa"), ("recusa", None)),\n',
            "",
          ],
        ],
      },
      { why: "esquece o limite do prazo", swap: [["resposta(ms=5000)", "resposta(ms=4999)"]] },
      {
        why: "esquece o corte com JSON inteiro",
        swap: [
          [
            '("corte com JSON inteiro", resposta(\'{"assunto": "troca"}\'',
            '("corte com JSON inteiro", resposta(\'{"assunto"\'',
          ],
        ],
      },
      {
        why: "só testa assunto já limpo",
        swap: [['{"assunto": " Troca "}', '{"assunto": "troca"}']],
      },
      {
        why: "não testa motivo novo",
        swap: [
          [
            'resposta(motivo="ferramenta"), ("desconhecido", None)',
            'resposta(motivo="corte"), ("corte", None)',
          ],
        ],
      },
      { why: "não testa JSON que não é objeto", swap: [["'[\"troca\"]'", "'[\"troca\"'"]] },
      {
        why: "não testa recusa com texto",
        swap: [
          [
            '("recusa com texto bom", resposta(\'{"assunto": "troca"}\'',
            '("recusa com texto bom", resposta(""',
          ],
        ],
      },
      {
        why: "espera o contrário do prometido e reprova a certa",
        swap: [['resposta(ms=5000), ("ok", "troca")', 'resposta(ms=5000), ("prazo", None)']],
      },
    ],
  },
};
