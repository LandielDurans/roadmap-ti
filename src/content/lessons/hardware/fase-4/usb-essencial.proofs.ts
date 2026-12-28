import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "baixar-o-historico": {
    accept: [{ answer: "4 s" }, { answer: "4,0" }],
    reject: [
      { why: "usou os 12 Mbit/s inteiros", answer: "3,24" },
      { why: "esqueceu os 19 pacotes por quadro", answer: "76" },
      { why: "respondeu em milissegundos", answer: "4000" },
    ],
  },
  "ler-a-configuracao": {
    accept: [
      // Separa os descritores antes e usa struct para os campos.
      {
        answer: `import struct


def confere(b):
    partes, resto = [], bytes(b)
    while resto:
        t = resto[0]
        if t < 2 or len(resto) < t:
            raise ValueError("tamanho")
        partes.append(resto[:t])
        resto = resto[t:]
    total, n = struct.unpack_from("<HB", b, 2)
    return dict(
        declarado=total,
        real=len(b),
        interfaces=n,
        achadas=sorted({p[2] for p in partes if p[1] == 4}),
        endpoints=[
            (p[2], p[3] % 4, struct.unpack_from("<H", p, 4)[0]) for p in partes if p[1] == 5
        ],
    )
`,
      },
      // As mesmas chaves, montadas em outra ordem.
      {
        swap: [
          [
            '        "real": len(b),\n        "interfaces": b[4],\n',
            '        "interfaces": b[4],\n        "real": len(b),\n',
          ],
        ],
      },
    ],
    reject: [
      { why: "total com um byte só", swap: [["b[2] | b[3] << 8", "b[2]"]] },
      { why: "byte alto primeiro no pacote", swap: [["d[4] | d[5] << 8", "d[4] << 8 | d[5]"]] },
      {
        why: "tamanho zero trava ou passa calado",
        swap: [
          [
            "        if tamanho < 2 or i + tamanho > len(b):\n",
            "        if tamanho == 0:\n            break\n        if i + tamanho > len(b):\n",
          ],
        ],
      },
      {
        why: "aceita um descritor de tamanho 1",
        swap: [["tamanho < 2", "tamanho < 1"]],
      },
      {
        why: "não percebe o descritor cortado",
        swap: [["tamanho < 2 or i + tamanho > len(b)", "tamanho < 2"]],
      },
      {
        why: "conta as variantes como interfaces novas",
        swap: [
          ["achadas = set()", "achadas = []"],
          ["achadas.add(", "achadas.append("],
        ],
      },
      { why: "devolve o byte de tipo inteiro", swap: [["d[3] & 3", "d[3]"]] },
      {
        why: "para no que foi declarado, como o host, e perde o HID",
        swap: [["while i < len(b):", "while i < b[2]:"]],
      },
      { why: "real igual ao declarado", swap: [['"real": len(b)', '"real": b[2] | b[3] << 8']] },
      {
        why: "supõe que as interfaces estão em ordem",
        swap: [["sorted(achadas)", "list(range(b[4] + 1))"]],
      },
    ],
  },
  "somar-o-hid": {
    accept: [{ answer: ["25", "3", "100", "130", "0x40", "0x83"] }],
    reject: [
      {
        why: "esqueceu a terceira parcela",
        answer: ["0", "ITF_TOTAL", "TAMANHO", "0x82", "64", "0x83"],
      },
      {
        why: "`sizeof` da tabela dentro dela mesma: o compilador recusa, porque o tipo está incompleto",
        answer: ["25", "3", "sizeof configuracao", "0x82", "64", "0x83"],
      },
      {
        why: "contou duas interfaces",
        answer: ["TUD_HID_DESC_LEN", "2", "TAMANHO", "0x82", "64", "0x83"],
      },
      {
        why: "pacote de High-speed",
        answer: ["TUD_HID_DESC_LEN", "ITF_TOTAL", "TAMANHO", "0x82", "512", "0x83"],
      },
      {
        why: "repetiu o endpoint da serial",
        answer: ["TUD_HID_DESC_LEN", "ITF_TOTAL", "TAMANHO", "0x82", "64", "0x82"],
      },
      {
        why: "endereço sem o bit de direção",
        answer: ["TUD_HID_DESC_LEN", "ITF_TOTAL", "TAMANHO", "0x82", "64", "0x03"],
      },
    ],
  },
  "tensao-no-cc": {
    accept: [{ answer: "0,94 V" }, { answer: "0.941" }],
    reject: [
      { why: "inverteu os dois resistores", answer: "4,06" },
      { why: "conta da fonte padrão", answer: "0,42" },
      { why: "dividiu só pelo Rp", answer: "1,16" },
    ],
  },
  "cabecalho-que-nao-mente": {
    accept: [
      // Escreve byte a byte e conta com while.
      {
        answer: `size_t monta(uint8_t *s, size_t cabe, const uint8_t *corpo, size_t n, unsigned ma) {
    if (ma > 500 || n + 9 > cabe) return 0;
    int quantas = 0;
    const uint8_t *p = corpo, *fim = corpo + n;
    while (p < fim) {
        if (p[1] == 4) quantas += p[3] == 0;
        p += p[0];
    }
    memmove(s + 9, corpo, n);
    s[0] = 9; s[1] = 2;
    s[2] = (n + 9) & 0xFF; s[3] = (n + 9) / 256;
    s[4] = quantas; s[5] = 1; s[6] = 0; s[7] = 0x80;
    s[8] = ma / 2 + ma % 2;
    return n + 9;
}
`,
      },
    ],
    reject: [
      {
        why: "esqueceu os 9 bytes do cabeçalho",
        swap: [["(uint8_t)total, (uint8_t)(total >> 8)", "(uint8_t)n, (uint8_t)(n >> 8)"]],
      },
      { why: "byte alto sempre zero", swap: [["(uint8_t)(total >> 8)", "0"]] },
      { why: "conta as variantes", swap: [[" && corpo[i + 3] == 0", ""]] },
      {
        why: "procura o 4 byte a byte",
        swap: [
          ["i += corpo[i]", "i++"],
          [
            "corpo[i + 1] == 0x04 && corpo[i + 3] == 0",
            "corpo[i] == 9 && corpo[i + 1] == 0x04 && corpo[i + 3] == 0",
          ],
        ],
      },
      { why: "corrente em miliamperes", swap: [["(uint8_t)((ma + 1) / 2)", "(uint8_t)ma"]] },
      {
        why: "arredonda para baixo e declara menos do que puxa",
        swap: [["(ma + 1) / 2", "ma / 2"]],
      },
      { why: "aceita mais de 500 mA", swap: [[" || ma > 500", ""]] },
      { why: "não confere o espaço", swap: [["total > cabe || ", ""]] },
      { why: "recusa quando cabe exatamente", swap: [["total > cabe", "total >= cabe"]] },
      { why: "não copia o corpo", swap: [["    memcpy(s + 9, corpo, n);\n", ""]] },
    ],
  },
  "revisao-dos-descritores": {
    accept: [{ answer: ["22", "20", "19", "9", "3"] }],
    reject: [
      { why: "não somou os tamanhos", answer: ["3", "19", "20", "22"] },
      { why: "culpou o OUT, que está certo", answer: ["3", "9", "18", "20", "22"] },
      { why: "deixou passar a classe com IAD", answer: ["9", "19", "20", "22"] },
      {
        why: "marcou o endpoint certo da serial no lugar do repetido",
        answer: ["3", "9", "19", "20", "16"],
      },
    ],
  },
};
