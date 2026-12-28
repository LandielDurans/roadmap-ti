import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-rodizio-da-cpu": {
    accept: [
      {
        answer: `from collections import deque

def rodizio(tarefas, fatia):
    fila, t, saida = deque(tarefas), 0, []
    while fila:
        nome, ms = fila.popleft()
        if ms <= fatia:
            t += ms
            saida.append((nome, t))
        else:
            t += fatia
            fila.append((nome, ms - fatia))
    return saida
`,
      },
    ],
    reject: [
      {
        why: "gasta a fatia inteira mesmo acabando antes",
        swap: [["agora += usa", "agora += fatia"]],
      },
      {
        why: "volta para o começo da fila, e não para o fim",
        swap: [["fila.append((nome, falta - usa))", "fila.insert(0, (nome, falta - usa))"]],
      },
      {
        why: "dá mais uma volta a quem já acabou",
        swap: [["if falta > usa:", "if falta >= usa and falta > 0:"]],
      },
      {
        why: "esquece de descontar o que já rodou",
        swap: [
          ["usa = min(falta, fatia)", "usa = falta if len(fila) == 0 else min(falta, fatia)"],
          ["(nome, falta - usa)", "(nome, falta - 1)"],
        ],
      },
    ],
  },
  "quebre-o-contador": {
    accept: [
      { answer: 'perde = "BAABAB"\npior = "ABBBAABAAABB"\n' },
      { answer: 'perde = "AAB ABB"\npior = "AB AB AB BA BA BA"\n' },
    ],
    reject: [
      {
        why: "uma depois da outra: nada se perde",
        answer: 'perde = "BBBAAA"\npior = "ABABABABABAB"\n',
      },
      { why: "copiou a ordem da tabela", answer: 'perde = "ABAABB"\npior = "ABABABABABAB"\n' },
      { why: "perde uma só das quatro", answer: 'perde = "ABBBAA"\npior = "ABABABAAABBB"\n' },
      { why: "uma thread não termina", answer: 'perde = "ABAAB"\npior = "ABABABABABAB"\n' },
      { why: "dá passos demais a uma thread", answer: 'perde = "AAAABB"\npior = "ABABABABABAB"\n' },
    ],
  },
  "o-circulo-das-travas": {
    accept: [
      // Busca em profundidade a partir de cada trava.
      {
        answer: `def pode_travar(threads):
    vai = {}
    for t in threads:
        for a, b in zip(t, t[1:]):
            vai.setdefault(a, set()).add(b)

    def volta(inicio, onde, vistos):
        for x in vai.get(onde, ()):
            if x == inicio:
                return True
            if x not in vistos:
                vistos.add(x)
                if volta(inicio, x, vistos):
                    return True
        return False

    return any(volta(a, a, set()) for a in vai)
`,
      },
      {
        answer: `from graphlib import CycleError, TopologicalSorter

def pode_travar(threads):
    g = TopologicalSorter()
    for t in threads:
        for a, b in zip(t, t[1:]):
            g.add(b, a)
    try:
        g.prepare()
    except CycleError:
        return True
    return False
`,
      },
    ],
    reject: [
      {
        why: "acusa sempre que uma trava aparece em duas threads",
        answer: `def pode_travar(threads):
    vistas = set()
    for t in threads:
        if vistas & set(t):
            return True
        vistas |= set(t)
    return False
`,
      },
      {
        why: "só confere se a ordem alfabética foi respeitada",
        answer: "def pode_travar(threads):\n    return any(t != sorted(t) for t in threads)\n",
      },
      {
        why: "só procura círculos de duas e de três",
        answer: `def pode_travar(threads):
    p = set()
    for t in threads:
        for i in range(len(t)):
            for j in range(i + 1, len(t)):
                p.add((t[i], t[j]))
    for a, b in p:
        if (b, a) in p:
            return True
        for c, d in p:
            if c == b and (d, a) in p:
                return True
    return False
`,
      },
      {
        why: "tira setas uma vez só e desiste",
        swap: [
          [
            "        if restam == pares:\n            return True\n        pares = restam\n    return False",
            "        return bool(restam)\n    return False",
          ],
        ],
      },
      {
        why: "diz sempre que é seguro",
        swap: [
          [
            "            return True\n        pares = restam",
            "            return False\n        pares = restam",
          ],
        ],
      },
    ],
  },
  "traduza-o-endereco": {
    accept: [
      { answer: ["0x12a2c", "0x7004", "0x2fff"] },
      { answer: ["12A2C", "0x07004", "2FFF"] },
      { answer: ["0x00012A2C", "0x00007004", "0x00002FFF"] },
    ],
    reject: [
      { why: "somou o quadro ao endereço", answer: ["0x3A3E", "0x7004", "0x2FFF"] },
      { why: "manteve o número da página", answer: ["0x123A2C", "0x7004", "0x2FFF"] },
      { why: "usou o quadro da página 0", answer: ["0x12A2C", "0x2A004", "0x2FFF"] },
      { why: "confundiu a página 1 com a 2", answer: ["0x12A2C", "0x7004", "0x1FFF"] },
    ],
  },
  "o-buffer-que-aguenta": {
    accept: [{ answer: "80" }, { answer: "80 bytes" }],
    reject: [
      { why: "dividiu sem arredondar para leituras inteiras", answer: "76" },
      { why: "esqueceu a leitura que chega logo no começo", answer: "72" },
      { why: "contou leituras, e não bytes", answer: "10" },
    ],
  },
  "a-revisao-do-coletor": {
    accept: [{ answer: ["26", "25", "19", "4"] }],
    reject: [
      {
        why: "culpou o contador de perdidas, que só uma thread muda",
        answer: ["5", "19", "25", "26"],
      },
      {
        why: "culpou o `signal`, que está certo com a trava fechada",
        answer: ["4", "11", "19", "25"],
      },
      { why: "deixou passar a gravação com a trava na mão", answer: ["4", "19", "25"] },
    ],
  },
};
