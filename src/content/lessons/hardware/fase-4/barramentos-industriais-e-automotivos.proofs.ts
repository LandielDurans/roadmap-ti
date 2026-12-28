import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "polarizacao-fraca": {
    accept: [{ answer: "96 mV" }, { answer: "96,1" }],
    reject: [
      { why: "usou uma terminação só", answer: "187" },
      { why: "somou as duas terminações em série", answer: "353" },
      { why: "esqueceu um dos resistores de polarização", answer: "187" },
      { why: "respondeu em volts", answer: "0,096" },
    ],
  },
  "crc-do-modbus": {
    accept: [
      // CRC com ternário, quadro montado por cópia e conferência pelo resto zero.
      {
        answer: `uint16_t crc16(const uint8_t *d, size_t n) {
    uint16_t c = 0xFFFF;
    while (n--) {
        c ^= *d++;
        for (int i = 8; i > 0; i--) c = (c & 1) ? (uint16_t)((c >> 1) ^ 0xA001) : (uint16_t)(c >> 1);
    }
    return c;
}

size_t pede(uint8_t *q, uint8_t servidor, uint16_t primeiro, uint16_t quantos) {
    if (quantos == 0 || quantos >= 126) return 0;
    const uint8_t m[6] = {servidor, 3, primeiro / 256, primeiro % 256, 0, quantos};
    for (int i = 0; i < 6; i++) q[i] = m[i];
    const uint16_t c = crc16(m, sizeof m);
    q[6] = c & 0xFF;
    q[7] = c >> 8;
    return 8;
}

bool quadro_ok(const uint8_t *q, size_t n) {
    return n >= 4 && crc16(q, n) == 0;
}
`,
      },
    ],
    reject: [
      { why: "começa em zero", swap: [["uint16_t crc = 0xFFFF;", "uint16_t crc = 0;"]] },
      { why: "polinômio sem inverter", swap: [["0xA001", "0x8005"]] },
      {
        why: "CRC com o byte alto primeiro",
        swap: [
          [
            "    q[6] = (uint8_t)crc;\n    q[7] = (uint8_t)(crc >> 8);\n",
            "    q[6] = (uint8_t)(crc >> 8);\n    q[7] = (uint8_t)crc;\n",
          ],
        ],
      },
      {
        why: "registrador com o byte baixo primeiro",
        swap: [
          [
            "    q[2] = (uint8_t)(primeiro >> 8);\n    q[3] = (uint8_t)primeiro;\n",
            "    q[2] = (uint8_t)primeiro;\n    q[3] = (uint8_t)(primeiro >> 8);\n",
          ],
        ],
      },
      { why: "esqueceu o byte alto do registrador", swap: [["(uint8_t)(primeiro >> 8)", "0"]] },
      { why: "aceita 126 registradores", swap: [["quantos > 125", "quantos > 126"]] },
      { why: "aceita pedir zero", swap: [["quantos < 1 || ", ""]] },
      {
        why: "escreve antes de recusar",
        swap: [
          ["    if (quantos < 1", "    q[0] = servidor;\n    if (quantos < 1"],
          ["    }\n    q[0] = servidor;\n", "    }\n"],
        ],
      },
      { why: "confere só um byte do CRC", swap: [[" && q[n - 1] == (uint8_t)(crc >> 8)", ""]] },
      {
        why: "não confere o tamanho",
        swap: [
          [
            "    if (n < 4) {\n        return false;\n    }\n",
            "    if (n == 0) {\n        return true;\n    }\n",
          ],
        ],
      },
      {
        why: "aprova qualquer quadro",
        swap: [
          ["return q[n - 2] == (uint8_t)crc &&", "return true || q[n - 2] == (uint8_t)crc &&"],
        ],
      },
    ],
  },
  "energia-em-dois-registradores": {
    accept: [{ answer: "1200 kWh" }, { answer: "1200,00" }],
    reject: [
      { why: "esqueceu a escala", answer: "120000" },
      { why: "palavra alta primeiro", answer: "35693527,05" },
      { why: "só a palavra baixa", answer: "544,64" },
    ],
  },
  "disputa-no-can": {
    accept: [
      // Sem simular bit a bit: o perdedor sai no primeiro bit em que difere do vencedor.
      {
        answer: `def disputa(ids):
    v = min(ids)
    return v, {i: 12 - (i ^ v).bit_length() for i in ids if i != v}
`,
      },
      // Com os bits em texto.
      {
        answer: `def disputa(ids):
    vivos = {i: format(i, "011b") for i in ids}
    fora = {}
    for p in range(11):
        if "0" in [b[p] for b in vivos.values()]:
            for i in [i for i, b in vivos.items() if b[p] == "1"]:
                fora[i] = p + 1
                del vivos[i]
    return next(iter(vivos)), fora
`,
      },
      // `defaultdict` vale como dicionário.
      {
        swap: [
          ["def disputa(ids):\n", "from collections import defaultdict\n\n\ndef disputa(ids):\n"],
          ["saidas = {}", "saidas = defaultdict(int)"],
        ],
      },
    ],
    reject: [
      {
        why: "quem desistiu continua influenciando a linha",
        swap: [["min((i >> desloca) & 1 for i in ativos)", "min((i >> desloca) & 1 for i in ids)"]],
      },
      {
        why: "começa pelo bit menos significativo",
        swap: [["desloca = 11 - posicao", "desloca = posicao - 1"]],
      },
      { why: "o maior identificador vence", swap: [["linha = min(", "linha = max("]] },
      {
        why: "conta os bits a partir de zero",
        swap: [["saidas[i] = posicao", "saidas[i] = posicao - 1"]],
      },
      { why: "mexe na lista de quem chamou", swap: [["ativos = list(ids)", "ativos = ids"]] },
      {
        why: "não diz quando cada um saiu",
        swap: [["    return ativos[0], saidas\n", "    return ativos[0], {}\n"]],
      },
    ],
  },
  "bits-enfiados": {
    accept: [{ answer: "1100000101\n00000111110\n" }],
    reject: [
      { why: "o bit enfiado não entrou na conta seguinte", answer: "1100000101\n0000011111" },
      { why: "enfiou depois de seis iguais", answer: "1100000011\n000001111" },
      { why: "não enfiou nada", answer: "110000001\n000001111" },
      { why: "enfiou um bit igual aos anteriores", answer: "1100000001\n0000001111" },
    ],
  },
  "fatias-do-bit": {
    accept: [{ answer: ["2000", "20", "15", "4"] }],
    reject: [
      { why: "esqueceu a fatia de sincronismo", answer: ["2000", "20", "16", "4"] },
      { why: "leitura em 75%", answer: ["2000", "20", "14", "5"] },
      { why: "duração em microssegundos", answer: ["2", "20", "15", "4"] },
      { why: "10 fatias dão 1 Mbit/s", answer: ["2000", "10", "7", "2"] },
    ],
  },
};
