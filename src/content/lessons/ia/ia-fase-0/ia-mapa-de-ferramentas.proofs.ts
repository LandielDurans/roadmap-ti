import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "cabe-no-computador": {
    accept: [{ answer: "4" }, { answer: "4 GB" }],
    reject: [
      { why: "trata cada peso como um byte", answer: "8" },
      { why: "multiplica pelos bits sem passar para bytes", answer: "32" },
    ],
  },
  "leia-a-ficha": {
    accept: [{ answer: ["5", "2"] }],
    reject: [
      { why: "só vê o idioma", answer: ["2"] },
      { why: "trata uma limitação contornável como barreira", answer: ["2", "5", "6"] },
      { why: "confunde preço com permissão", answer: ["2", "4"] },
    ],
  },
  "o-teste-torto": {
    accept: [{ answer: ["6", "4", "2"] }],
    reject: [
      { why: "acusa o trecho inaudível, que é um bom caso", answer: ["2", "4", "5", "6"] },
      { why: "não nota a régua feita depois", answer: ["2", "6"] },
      { why: "não nota a marca à vista", answer: ["2", "4"] },
    ],
  },
  "a-regua-e-sua": {
    accept: [
      { swap: [['"Benedita", "Coco"', '"Coco", "benedita"']] },
      { swap: [['importa = ["Benedita"', 'importa = ["mestra", "dona", "Benedita"']] },
      { swap: [['"1971", "Zulmira"', '1971, "Zulmira"']] },
    ],
    reject: [
      { why: "esquece o ano", swap: [['"1971", ', ""]] },
      { why: "esquece a dona Zulmira", swap: [['"Zulmira", ', ""]] },
      {
        why: "lista também o que tanto faz",
        swap: [['importa = ["Benedita"', 'importa = ["a", "no", "e", "Benedita"']],
      },
      {
        why: "faz a régua e fica com a líder do ranking",
        swap: [['escolhida = "B"', 'escolhida = "C"']],
      },
      { why: "escolhe pela segunda do ranking", swap: [['escolhida = "B"', 'escolhida = "A"']] },
    ],
  },
  "o-modelo-de-documento": {
    accept: [{ answer: "9" }],
    reject: [
      { why: "divide pelos 12 minutos da IA, sem os 2 do modelo", answer: "7,5" },
      { why: "conta só o tempo de pedir, sem a conferência", answer: "45" },
    ],
  },
  "a-escolha-da-radio": {
    accept: [
      { swap: [['escolhida = "Local C"', 'escolhida = " local c"']] },
      {
        swap: [
          [
            'exige = ["fica_na_radio", "gera_arquivo"]',
            'exige = ["gera_arquivo", "fica_na_radio"]',
          ],
          ["horas_max = 3", "horas_max = 3.5"],
        ],
      },
    ],
    reject: [
      {
        why: "esquece a promessa aos moradores",
        swap: [['exige = ["fica_na_radio", "gera_arquivo"]', 'exige = ["gera_arquivo"]']],
      },
      {
        why: "esquece o arquivo",
        swap: [['exige = ["fica_na_radio", "gera_arquivo"]', 'exige = ["fica_na_radio"]']],
      },
      {
        why: "elimina por gosto",
        swap: [
          [
            'exige = ["fica_na_radio", "gera_arquivo"]',
            'exige = ["fica_na_radio", "gera_arquivo", "tela_bonita"]',
          ],
        ],
      },
      {
        why: "aceita a que inventou uma fala",
        swap: [
          ["nota_minima = 1", "nota_minima = 0"],
          ['escolhida = "Local C"', 'escolhida = "Local B"'],
        ],
      },
      { why: "só aceita nota máxima em tudo", swap: [["nota_minima = 1", "nota_minima = 2"]] },
      { why: "dá mais tempo do que o combinado", swap: [["horas_max = 3", "horas_max = 5"]] },
      { why: "lê `até 3` como `menos de 3`", swap: [["horas_max = 3", "horas_max = 2"]] },
      {
        why: "filtra certo e fica com a mais famosa",
        swap: [['escolhida = "Local C"', 'escolhida = "Nuvem A"']],
      },
      {
        why: "muda a nota do teste para salvar a preferida",
        swap: [
          ['"casos": [2, 2, 2, 2, 2, 0]', '"casos": [2, 2, 2, 2, 2, 1]'],
          ['escolhida = "Local C"', 'escolhida = "Local B"'],
        ],
      },
    ],
  },
};
