import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "vida-com-log": {
    accept: [{ answer: "24" }, { answer: "24,35" }],
    reject: [
      { why: "contou uma página só", answer: "12" },
      { why: "respondeu em dias", answer: "8889" },
      { why: "um apagamento por registro nas duas páginas", answer: "0,19" },
    ],
  },
  "isr-fora-da-ram": {
    accept: [{ answer: ["4"] }],
    reject: [
      { why: "apontou a rotina que já tem o atributo", answer: ["8"] },
      { why: "apontou o registro da interrupção", answer: ["16"] },
      { why: "apontou a tarefa principal", answer: ["15"] },
    ],
  },
  "diario-de-um-setor": {
    accept: [
      // De trás para a frente, sem função auxiliar.
      {
        answer: `uint32_t ultimo(uint32_t padrao) {
    for (int i = N - 1; i >= 0; i--) {
        if (le(i) != VAZIO) return le(i);
    }
    return padrao;
}

bool salva(uint32_t v) {
    if (v == VAZIO) return false;
    if (ultimo(VAZIO) == v) return true;
    for (int i = 0; i < N; i++) {
        if (le(i) == VAZIO) {
            grava(i, v);
            return true;
        }
    }
    apaga();
    grava(0, v);
    return true;
}
`,
      },
    ],
    reject: [
      {
        why: "apaga a cada gravação",
        swap: [["    if (n == N) {\n", "    if (n > 0) {\n"]],
      },
      {
        why: "devolve o primeiro em vez do último",
        swap: [["padrao : le(n - 1)", "padrao : le(0)"]],
      },
      {
        why: "guarda a posição em uma variável, que se perde no reset",
        swap: [
          [
            "static int usadas(void) {\n    int i = 0;\n    while (i < N && le(i) != VAZIO) {\n        i++;\n    }\n    return i;\n}",
            "static int g_n;\nstatic int usadas(void) { return g_n; }",
          ],
          [
            "        apaga();\n        n = 0;\n",
            "        apaga();\n        n = 0;\n        g_n = 0;\n",
          ],
          ["    grava(n, v);\n", "    grava(n, v);\n    g_n++;\n"],
        ],
      },
      { why: "ignora o padrão", swap: [["n == 0 ? padrao : le(n - 1)", "n == 0 ? 0 : le(n - 1)"]] },
      {
        why: "grava mesmo sem mudança",
        swap: [["    if (n > 0 && le(n - 1) == v) {\n        return true;\n    }\n", ""]],
      },
      {
        why: "olha o setor inteiro para decidir se mudou",
        swap: [
          [
            "    if (n > 0 && le(n - 1) == v) {\n        return true;\n    }\n",
            "    for (int i = 0; i < n; i++) {\n        if (le(i) == v) return true;\n    }\n",
          ],
        ],
      },
      { why: "trata zero como livre", swap: [["le(i) != VAZIO", "le(i) != VAZIO && le(i) != 0"]] },
      {
        why: "aceita o valor que significa vazio",
        swap: [["    if (v == VAZIO) {\n        return false;\n    }\n", ""]],
      },
      { why: "com o setor cheio, grava por cima sem apagar", swap: [["        apaga();\n", ""]] },
      { why: "apaga uma posição antes de encher", swap: [["n == N", "n == N - 1"]] },
    ],
  },
  "tabela-de-4-mega": {
    accept: [{ answer: ["ota", "0xf000", "0x1a0000", "0x180000", "0xe0000"] }],
    reject: [
      {
        why: "deu o subtipo de uma imagem",
        answer: ["ota_0", "0xF000", "0x1A0000", "0x180000", "0xE0000"],
      },
      {
        why: "alinhou `otadata` como se fosse app",
        answer: ["ota", "0x10000", "0x1A0000", "0x180000", "0xE0000"],
      },
      {
        why: "somou só o tamanho, sem o começo",
        answer: ["ota", "0xF000", "0x180000", "0x180000", "0xE0000"],
      },
      {
        why: "imagens de tamanhos diferentes",
        answer: ["ota", "0xF000", "0x1A0000", "0x100000", "0xE0000"],
      },
      {
        why: "pôs o fim no lugar do tamanho",
        answer: ["ota", "0xF000", "0x1A0000", "0x180000", "0x400000"],
      },
    ],
  },
  "capacitor-de-sustentacao": {
    accept: [{ answer: "1000 µF" }],
    reject: [
      { why: "usou os 5 V inteiros", answer: "240" },
      { why: "usou os 3,8 V", answer: "316" },
      { why: "respondeu em farads", answer: "0,001" },
    ],
  },
  "duas-copias": {
    accept: [
      // Ponteiros e uma varredura, com a comparação do registro inteiro no fim.
      {
        answer: `int atual(void) {
    int melhor = -1;
    for (int s = 0; s < 2; s++) {
        const Registro *r = setor(s);
        if (crc16(r, 12) != r->crc) continue;
        if (melhor < 0 || r->seq > setor(melhor)->seq) melhor = s;
    }
    return melhor;
}

bool carrega(uint8_t dados[8]) {
    int s = atual();
    if (s >= 0) memcpy(dados, setor(s)->dados, 8);
    return s >= 0;
}

bool salva(const uint8_t dados[8]) {
    int s = atual();
    Registro r;
    memset(&r, 0, sizeof r);
    r.seq = (s < 0 ? 0 : setor(s)->seq) + 1;
    memcpy(r.dados, dados, 8);
    r.crc = crc16(&r, 12);
    int alvo = s < 0 ? 1 : 1 - s;
    flash_apaga(alvo);
    flash_grava(alvo, &r);
    return memcmp(setor(alvo), &r, 14) == 0;
}
`,
      },
    ],
    reject: [
      {
        why: "grava por cima do setor atual",
        swap: [["velho == 0 ? 1 : 0", "velho < 0 ? 0 : velho"]],
      },
      { why: "não apaga antes de gravar", swap: [["    flash_apaga(novo);\n", ""]] },
      {
        why: "apaga os dois setores antes de gravar",
        swap: [["    flash_apaga(novo);\n", "    flash_apaga(0);\n    flash_apaga(1);\n"]],
      },
      {
        why: "limpa a cópia antiga depois, e sobra uma só",
        swap: [
          [
            "    flash_grava(novo, &r);\n",
            "    flash_grava(novo, &r);\n    if (velho >= 0) flash_apaga(velho);\n",
          ],
        ],
      },
      {
        why: "acredita na sequência sem conferir o CRC",
        swap: [
          [
            "    return setor(s)->crc == crc16(setor(s), 12);",
            "    return setor(s)->seq != 0xFFFFFFFFu;",
          ],
        ],
      },
      {
        why: "deixa a sequência fora do CRC",
        swap: [
          ["setor(s)->crc == crc16(setor(s), 12)", "setor(s)->crc == crc16(setor(s)->dados, 8)"],
          ["r.crc = crc16(&r, 12)", "r.crc = crc16(r.dados, 8)"],
        ],
      },
      {
        why: "com as duas válidas, fica sempre com a primeira",
        swap: [["setor(1)->seq > setor(0)->seq ? 1 : 0", "0"]],
      },
      {
        why: "compara só o byte baixo da sequência",
        swap: [
          ["setor(1)->seq > setor(0)->seq", "(uint8_t)setor(1)->seq > (uint8_t)setor(0)->seq"],
        ],
      },
      { why: "não avança a sequência", swap: [["setor(velho)->seq + 1", "setor(velho)->seq"]] },
      { why: "começa a contar do zero", swap: [["velho < 0 ? 1 :", "velho < 0 ? 0 :"]] },
      {
        why: "diz que salvou sem ler de volta",
        swap: [
          ["return atual() == novo && memcmp(setor(novo)->dados, dados, 8) == 0;", "return true;"],
        ],
      },
      {
        why: "sem registro válido, entrega o lixo do setor",
        swap: [
          [
            "    if (s < 0) {\n        return false;\n    }\n",
            "    if (s < 0) {\n        memcpy(dados, setor(0)->dados, 8);\n        return false;\n    }\n",
          ],
        ],
      },
    ],
  },
};
