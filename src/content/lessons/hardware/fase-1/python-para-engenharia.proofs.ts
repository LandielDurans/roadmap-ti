import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-que-sobra-das-leituras": {
    accept: [{ answer: "23.5 2\n2\n24.33\n" }, { answer: "23,5 2\n2\n24,33" }],
    reject: [
      { why: "contou só a linha com `#`", answer: "23.5 1\n2\n24.33" },
      { why: "dividiu pelas cinco", answer: "23.5 2\n2\n14.60" },
      { why: "contou o 25.0 e o 24.5 e o 23.5", answer: "23.5 2\n3\n24.33" },
      { why: "não arredondou", answer: "23.5 2\n2\n24.3333" },
    ],
  },
  "o-quadro-assinado": {
    accept: [
      {
        answer: `def le_quadro(q):
    if len(q) == 9 and crc8(q[:-1]) == q[-1]:
        c = int.from_bytes(q[0:2], "little")
        t = int.from_bytes(q[2:4], "little", signed=True)
        ms = int.from_bytes(q[4:8], "little")
        return (c, t / 100, ms)
`,
      },
      {
        answer: `import struct

def le_quadro(q):
    try:
        c, t, ms, crc = struct.unpack("<HhIB", q)
    except struct.error:
        return None
    return (c, t / 100, ms) if crc == crc8(q[:8]) else None
`,
      },
    ],
    reject: [
      { why: "ordem dos bytes trocada", swap: [['"<HhI"', '">HhI"']] },
      { why: "temperatura sem sinal", swap: [['"<HhI"', '"<HHI"']] },
      { why: "contador com sinal", swap: [['"<HhI"', '"<hhI"']] },
      { why: "tempo com sinal", swap: [['"<HhI"', '"<Hhi"']] },
      { why: "não confere o CRC", swap: [[" or crc8(q[:8]) != q[8]", ""]] },
      { why: "não confere o tamanho", swap: [["len(q) != 9 or ", ""]] },
      { why: "não divide por 100", swap: [["centesimos / 100", "centesimos"]] },
    ],
  },
  "o-script-que-dorme-no-ponto": {
    accept: [{ answer: ["11", "7", "3"] }],
    reject: [
      { why: "culpou o `readline`, que só obedece à porta", answer: ["6", "7", "11"] },
      { why: "culpou o `float`, que aceita bytes", answer: ["3", "9", "11"] },
      { why: "deixou passar o `except`", answer: ["3", "7"] },
    ],
  },
  "casos-que-pegam-os-errados": {
    accept: [
      {
        answer: `casos = [
    (com_crc("T=-12.3;H=0"), (-12.3, 0)),
    (com_crc("T=24.6;H=61").replace(b"24.6", b"94.6"), None),
    (b"\\x80\\x80\\x80", None),
]
`,
      },
      {
        answer: `casos = []
casos.append((com_crc("T=24.5;H=61"), (24.5, 61)))
casos.append((com_crc("T=-0.5;H=5"), (-0.5, 5)))
casos.append((b"T=24.5;H=61;CRC=FF\\r\\n", None))
casos.append((b"T=2", None))
casos.append((b"\\xff\\xfe;CRC=00", None))
`,
      },
    ],
    reject: [
      {
        why: "caso errado: diz que o CRC trocado é bom",
        swap: [
          ['(b"T=24.6;H=61;CRC=0B\\r\\n", None)', '(b"T=24.6;H=61;CRC=0B\\r\\n", (24.6, 61))'],
        ],
      },
      { why: "esquece o frio", swap: [['    (com_crc("T=-1.5;H=70"), (-1.5, 70)),\n', ""]] },
      { why: "esquece as pontas", swap: [['    (com_crc("T=30.0;H=100"), (30.0, 100)),\n', ""]] },
      { why: "esquece o CRC trocado", swap: [['    (b"T=24.6;H=61;CRC=0B\\r\\n", None),\n', ""]] },
      { why: "esquece o lixo", swap: [['    (b"T=\\xff.5;H=61;CRC=0B\\r\\n", None),\n', ""]] },
      { why: "esquece a linha vazia", swap: [['    (b"", None),\n', ""]] },
      { why: "lista vazia não pega ninguém", answer: "casos = []\n" },
    ],
  },
  "a-noite-em-seis-pontos": {
    accept: [
      { answer: ["quando", "60min", "mean", "ºC"] },
      { answer: ["quando", "1h", "mean", "Celsius"] },
    ],
    reject: [
      { why: "leu a coluna errada como data", answer: ["graus", "1h", "mean", "°C"] },
      { why: "um ponto por minuto", answer: ["quando", "1min", "mean", "°C"] },
      { why: "pegou o máximo", answer: ["quando", "1h", "max", "°C"] },
      { why: "não disse a unidade", answer: ["quando", "1h", "mean", "graus"] },
    ],
  },
  "o-pico-na-posicao-30": {
    accept: [{ answer: "60" }, { answer: "60 Hz" }],
    reject: [
      { why: "leu a posição como hertz", answer: "30" },
      { why: "dividiu ao contrário", answer: "15" },
      { why: "usou os 251 pontos do espectro", answer: "119,5" },
    ],
  },
  "o-coletor-que-passa-a-noite": {
    accept: [
      // Dois laços: um para abrir, outro para ler.
      {
        answer: `def coleta(abre, espera, quantas):
    r = {"falhas": 0, "ruins": 0, "boas": []}
    while len(r["boas"]) < quantas:
        try:
            porta = abre()
            while len(r["boas"]) < quantas:
                linha = porta.readline()
                if not linha:
                    continue
                x = le_linha(linha)
                if x:
                    r["boas"].append(x)
                else:
                    r["ruins"] += 1
        except OSError as e:
            print("porta:", e)
            r["falhas"] += 1
            espera()
    return r
`,
      },
    ],
    reject: [
      {
        why: "conta o prazo vencido como linha ruim",
        swap: [['        if linha == b"":\n            continue\n', ""]],
      },
      {
        why: "não volta a abrir",
        swap: [["            porta = None\n            espera()", "            espera()"]],
      },
      { why: "não espera entre as tentativas", swap: [["            espera()\n", ""]] },
      { why: "engole o Ctrl+C", swap: [["except OSError:", "except:"]] },
      {
        why: "trata também o `ValueError` como cabo solto",
        swap: [["except OSError:", "except (OSError, ValueError):"]],
      },
      {
        why: "trata qualquer defeito como cabo solto",
        swap: [["except OSError:", "except Exception:"]],
      },
      {
        why: "recomeça a lista quando o cabo volta",
        swap: [["            falhas += 1\n", "            falhas += 1\n            boas = []\n"]],
      },
      {
        why: "guarda `None` no meio das boas",
        swap: [
          [
            "            ruins += 1\n        else:\n            boas.append(leitura)",
            "            ruins += 1\n        boas.append(leitura)",
          ],
        ],
      },
      {
        why: "a primeira abertura fica fora do `try`",
        swap: [["    porta = None\n    while", "    porta = abre()\n    while"]],
      },
      {
        why: "conta também as ruins para parar",
        swap: [["while len(boas) < quantas", "while len(boas) + ruins < quantas"]],
      },
    ],
  },
};
