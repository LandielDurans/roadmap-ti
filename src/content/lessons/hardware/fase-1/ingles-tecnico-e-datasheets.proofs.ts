import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "o-pull-down-mais-fraco": {
    accept: [{ answer: "113" }, { answer: "113 mV" }, { answer: "113,0" }],
    reject: [
      { why: "usou o resistor mais forte", answer: "36" },
      { why: "usou a média dos dois", answer: "74,5" },
      { why: "respondeu em volts", answer: "0,113" },
    ],
  },
  "a-revisao-do-projeto": {
    accept: [{ answer: ["5", "3", "2"] }],
    reject: [
      { why: "não viu o valor típico na conta da bateria", answer: ["2", "5"] },
      { why: "acusou a espera de 20 ms, que tem folga", answer: ["2", "3", "4", "5"] },
      { why: "acusou o nível baixo", answer: ["2", "3", "6"] },
    ],
  },
  "o-clock-que-parecia-certo": {
    accept: [
      { answer: ["400", "1250", "1300", "1000", "tlow"] },
      { answer: ["400", "1.250", "1.300", "1.000", "tLOW"] },
    ],
    reject: [
      { why: "leu o meio período como certo", answer: ["400", "1250", "1300", "1000", "tHIGH"] },
      { why: "contou o setup a partir da descida", answer: ["400", "1250", "1300", "250", "tLOW"] },
      {
        why: "confundiu com o mínimo do clock em 1",
        answer: ["400", "1250", "600", "1000", "tLOW"],
      },
      { why: "culpou a frequência", answer: ["400", "1250", "1300", "1000", "fSCL"] },
    ],
  },
  "o-contorno-da-errata": {
    accept: [
      // Desliga e religa antes: solta a carga presa, lê e desliga.
      {
        answer: `#include <stdbool.h>
bool le_botao(void) {
    gpio_set_input_enabled(15, false);
    gpio_set_input_enabled(15, true);
    int v = gpio_get(15);
    gpio_set_input_enabled(15, false);
    return v ? true : false;
}
`,
      },
    ],
    reject: [
      {
        why: "liga e esquece ligada",
        swap: [["    gpio_set_input_enabled(BOTAO, false);\n", ""]],
      },
      {
        why: "desliga antes de ler",
        swap: [
          [
            "    bool apertado = gpio_get(BOTAO);\n    gpio_set_input_enabled(BOTAO, false);\n",
            "    gpio_set_input_enabled(BOTAO, false);\n    bool apertado = gpio_get(BOTAO);\n",
          ],
        ],
      },
      {
        why: "não liga antes de ler",
        swap: [["    gpio_set_input_enabled(BOTAO, true);\n", ""]],
      },
      {
        why: "o `return` sai antes de desligar",
        answer: `#include <stdbool.h>
bool le_botao(void) {
    gpio_set_input_enabled(15, true);
    if (gpio_get(15)) return true;
    gpio_set_input_enabled(15, false);
    return false;
}
`,
      },
      { why: "devolve ao contrário", swap: [["return apertado;", "return !apertado;"]] },
    ],
  },
  "a-issue-da-primeira-leitura": {
    accept: [
      {
        answer:
          "First temperature is -256 °C on 30% of power-ups\n\n## Steps to reproduce\n1) Turn the board on\n2) Call read() immediately\n\n## Expected behavior\nA normal reading, around 24 °C.\n\n## Actual behavior\nIn 3 of 10 tries the first call returns -256 °C. The next call returns 24 °C.\n\n## Environment\n- Raspberry Pi Pico 2\n- tmp117 v1.3.0",
      },
      {
        answer:
          "tmp117: read() sometimes returns −256 right after boot\n\nEnvironment: Pico 2, library version 1.3.0\n\nHow to reproduce:\n 1. Power on the Pico 2\n 2. Read the temperature once\n 3. Repeat ten times\n\nI expected about 24 C. Instead I got −256 C three out of ten times.",
      },
      {
        answer:
          "Title: Wrong first reading (minus 256 C)\n\nSteps:\n1. Connect the sensor and power up.\n2. Read it as soon as main() starts.\nExpected result: the room temperature, 24 C\nActual result: minus 256 C, intermittently (3 in 10 boots). The second reading is OK.\nBoard: Raspberry Pi Pico 2. Library: tmp117 1.3.0.",
      },
      {
        answer:
          "tmp117 returns -256 C on the first read\n\n1. Turn on the Pico 2.\n2. Read at once.\n\nThe reading should be about 24 C.\nCurrent behavior: -256 C, 3 times out of 10. It does not happen every time. The second reading is always fine.\n\nLibrary 1.3.0.",
      },
      {
        answer:
          "First read gives -256\n\n1) power up\n2) read\n\nExpected 24 C. The board shows -256 C in 30 percent of the power-ups.\nPico 2, tmp117 1.3.0",
      },
    ],
    reject: [
      {
        why: "título que não diz nada",
        swap: [["First reading after power-up is sometimes -256 C", "Sensor problem"]],
      },
      {
        why: "usa eventually para dizer às vezes",
        swap: [
          ["is sometimes -256 C", "is eventually -256 C"],
          ["in 3 out of 10 power-ups", "eventually"],
        ],
      },
      {
        why: "diz que acontece sempre",
        swap: [
          ["is sometimes -256 C", "is always -256 C"],
          [" in 3 out of 10 power-ups", ""],
        ],
      },
      { why: "esquece a versão", swap: [["tmp117 1.3.0", "latest tmp117"]] },
      {
        why: "conta sem passos numerados",
        swap: [
          [
            "1. Power up the board.\n2. Read the temperature right away.",
            "Just power up and read.",
          ],
        ],
      },
      {
        why: "perde o sinal do valor",
        swap: [
          ["is sometimes -256 C", "is sometimes 256 C"],
          ["reading is -256 C", "reading is 256 C"],
        ],
      },
      {
        why: "não diz o que esperava",
        swap: [["Expected: a valid temperature, about 24 C.\n", ""]],
      },
      {
        why: "diz que não era o esperado, sem dizer o que esperava",
        swap: [["Expected: a valid temperature, about 24 C.\n", "This is not expected.\n"]],
      },
      {
        why: "escreve em português, com os rótulos em inglês",
        answer:
          "Primeira leitura vem -256 C\n\n1. Ligar a placa.\n2. Ler a temperatura.\n\nExpected: perto de 24 C.\nActual: vem -256 C em 30% das partidas.\ntmp117 1.3.0, Pico 2",
      },
    ],
  },
  "a-ficha-de-uma-pagina": {
    accept: [
      { answer: ["1.8", "5.5", "22", "17.5", "400", "0.99", "0.5", "Sim"] },
      { answer: ["1,8", "5,5", "22", "17,5", "400", "0,99", "0,5", "sim"] },
      { answer: ["1,80", "5,50", "22", "17,50", "400", "0,99", "0,50", "sim"] },
    ],
    reject: [
      {
        why: "usou o máximo absoluto",
        answer: ["1,8", "6", "22", "17,5", "400", "0,99", "0,5", "sim"],
      },
      {
        why: "usou o consumo típico",
        answer: ["1,8", "5,5", "16", "17,5", "400", "0,99", "0,5", "sim"],
      },
      {
        why: "usou o tempo típico",
        answer: ["1,8", "5,5", "22", "15,5", "400", "0,99", "0,5", "sim"],
      },
      {
        why: "pôs o 0 ideal, que ninguém garante",
        answer: ["1,8", "5,5", "22", "17,5", "400", "0,99", "0", "sim"],
      },
      {
        why: "esqueceu de multiplicar por 3,3",
        answer: ["1,8", "5,5", "22", "17,5", "400", "0,3", "0,5", "sim"],
      },
    ],
  },
};
