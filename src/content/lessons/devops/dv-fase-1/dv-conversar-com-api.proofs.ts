import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "por-onde-o-token-vaza": {
    accept: [{ answer: ["5", "8"] }],
    reject: [
      { why: "só vê o endereço", answer: ["5"] },
      { why: "acusa o cabeçalho, que é o lugar certo", answer: ["5", "7"] },
    ],
  },
  "o-token-pode-ir": {
    accept: [
      {
        answer: `from urllib.parse import urlsplit
def pode_mandar(primeiro, proximo):
    a, b = urlsplit(primeiro), urlsplit(proximo)
    return a.scheme == b.scheme and a.netloc == b.netloc`,
      },
      {
        answer: `def pode_mandar(primeiro, proximo):
    return primeiro.split("/")[:3] == proximo.split("/")[:3]`,
      },
    ],
    reject: [
      {
        why: "compara o começo do texto",
        answer: `def pode_mandar(primeiro, proximo):
    raiz = "/".join(primeiro.split("/")[:3])
    return proximo.startswith(raiz)`,
      },
      {
        why: "procura o nome em qualquer lugar",
        swap: [
          ["urlsplit(primeiro)[:2] == urlsplit(proximo)[:2]", "urlsplit(primeiro)[1] in proximo"],
        ],
      },
      {
        why: "esquece o protocolo",
        swap: [
          [
            "urlsplit(primeiro)[:2] == urlsplit(proximo)[:2]",
            "urlsplit(primeiro)[1] == urlsplit(proximo)[1]",
          ],
        ],
      },
      {
        why: "esquece a porta",
        swap: [
          [
            "urlsplit(primeiro)[:2] == urlsplit(proximo)[:2]",
            "urlsplit(primeiro).hostname == urlsplit(proximo).hostname and urlsplit(primeiro)[0] == urlsplit(proximo)[0]",
          ],
        ],
      },
      {
        why: "exige o caminho igual",
        swap: [
          [
            "urlsplit(primeiro)[:2] == urlsplit(proximo)[:2]",
            "urlsplit(primeiro)[:3] == urlsplit(proximo)[:3]",
          ],
        ],
      },
      {
        why: "servidor fixo no código",
        swap: [["urlsplit(primeiro)[:2] ==", '("https", "api.balsa.example") ==']],
      },
    ],
  },
  "quanto-tempo-no-pior-caso": {
    accept: [{ answer: "21" }],
    reject: [
      { why: "esquece as esperas", answer: "15" },
      { why: "conta uma espera depois da última falha", answer: "29" },
      { why: "conta um prazo só", answer: "11" },
    ],
  },
  "quanto-esperar": {
    accept: [
      {
        answer: `def quanto_esperar(cabecalho, falha, teto):
    try:
        espera = int(cabecalho)
    except (TypeError, ValueError):
        espera = 2
        for _ in range(falha - 1):
            espera = espera * 2
    return espera if espera <= teto else None`,
      },
    ],
    reject: [
      {
        why: "ignora o servidor",
        answer:
          "def quanto_esperar(c, falha, teto):\n    return 2 ** falha if 2 ** falha <= teto else None",
      },
      { why: "espera fixa", swap: [["2 ** falha", "2"]] },
      { why: "soma em vez de dobrar", swap: [["2 ** falha", "2 * falha"]] },
      { why: "espera o teto em vez de desistir", swap: [["return None", "return teto"]] },
      { why: "o teto exato já desiste", swap: [["espera > teto", "espera >= teto"]] },
      { why: "quebra com a data", swap: [[" and cabecalho.isdecimal()", ""]] },
      {
        why: "trata zero como ausência",
        swap: [
          ["        espera = int(cabecalho)", "        espera = int(cabecalho) or 2 ** falha"],
        ],
      },
    ],
  },
  "todas-as-paginas": {
    accept: [
      {
        // Dois laços: um das páginas, outro das tentativas.
        answer: `REPETE = {429, 500, 502, 503, 504}

def uma_pagina(api, cursor):
    ultimo = None
    for tentativa in (1, 2, 3):
        pedida = None
        try:
            r = api.pedir(cursor, 10)
            if r["status"] == 200:
                return r
            if r["status"] not in REPETE:
                raise RuntimeError(f"recusado: {r['status']}")
            ultimo, pedida = r["status"], r.get("espera")
        except TimeoutError:
            ultimo = "prazo"
        if tentativa < 3:
            pausa = pedida if pedida is not None else 2 ** tentativa
            if pausa > 60:
                raise RuntimeError("espera longa demais")
            api.esperar(pausa)
    raise RuntimeError(f"desisti: {ultimo}")

def listar(api):
    saida, vistos, cursor = [], {None}, None
    while True:
        r = uma_pagina(api, cursor)
        saida += r["itens"]
        cursor = r["proximo"]
        if cursor is None:
            return saida
        if cursor in vistos:
            raise RuntimeError("cursor repetido")
        vistos.add(cursor)`,
      },
    ],
    reject: [
      {
        why: "só a primeira página",
        answer: 'def listar(api):\n    return api.pedir(None, prazo=5)["itens"]',
      },
      {
        why: "para na página vazia",
        swap: [["if proximo is None:", 'if proximo is None or not resposta["itens"]:']],
      },
      { why: "pedido sem prazo", swap: [["api.pedir(cursor, prazo=5)", "api.pedir(cursor)"]] },
      { why: "não espera", swap: [["            api.esperar(espera)\n", ""]] },
      {
        why: "ignora o tempo pedido",
        swap: [['resposta.get("espera", 2 * falhas)', "2 * falhas"]],
      },
      {
        why: "trata espera 0 como se não tivesse vindo",
        swap: [['resposta.get("espera", 2 * falhas)', 'resposta.get("espera") or 2 * falhas']],
      },
      {
        why: "repete qualquer 5xx, e não só os da lista",
        swap: [
          [
            'status in [429, 500, 502, 503, 504, "prazo vencido"]',
            'status in ["prazo vencido", 429] or status >= 500',
          ],
        ],
      },
      { why: "espera sempre dois segundos", swap: [["2 * falhas)", "2)"]] },
      { why: "não trata o prazo vencido", swap: [["except TimeoutError:", "except KeyError:"]] },
      { why: "insiste para sempre", swap: [["if falhas == 3:", "if falhas == 300:"]] },
      { why: "desiste cedo", swap: [["if falhas == 3:", "if falhas == 2:"]] },
      {
        why: "entrega a metade como se fosse tudo",
        swap: [['raise RuntimeError(f"desisti na terceira falha: {status}")', "return itens"]],
      },
      {
        why: "não zera a conta",
        swap: [
          ["        if status == 200:\n            falhas = 0\n", "        if status == 200:\n"],
        ],
      },
      {
        why: "repete pedido recusado",
        swap: [["502, 503, 504,", "502, 503, 504, 400, 401, 403, 404,"]],
      },
      {
        why: "engole o pedido recusado",
        swap: [['raise RuntimeError(f"pedido recusado: {status}")', "return itens"]],
      },
      { why: "aceita qualquer espera", swap: [["if espera > 60:", "if espera > 6000:"]] },
      {
        why: "compara só com o cursor anterior",
        swap: [["if proximo in vistos:", "if proximo == cursor:"]],
      },
      {
        why: "sem cuidado com o cursor repetido",
        swap: [["if proximo in vistos:", "if proximo is False:"]],
      },
      {
        why: "espera depois da terceira falha",
        swap: [
          [
            "            if falhas == 3:",
            "            if falhas == 3:\n                api.esperar(8)",
          ],
        ],
      },
      {
        why: "engole qualquer erro e devolve o que tem",
        answer: `def listar(api):
    itens, cursor = [], None
    try:
        while True:
            r = api.pedir(cursor, prazo=5)
            itens += r["itens"]
            cursor = r["proximo"]
            if cursor is None:
                return itens
    except Exception:
        return itens`,
      },
    ],
  },
};
