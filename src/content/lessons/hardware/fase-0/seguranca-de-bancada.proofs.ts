import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "um-milhao-de-ohms-no-pulso": {
    accept: [{ answer: "0,13" }, { answer: "0.127" }, { answer: "0,127 mA" }],
    reject: [
      { why: "esqueceu a pulseira: só o corpo", answer: "127" },
      { why: "deixou em ampères", answer: "0,000127" },
      { why: "errou uma casa na conversão", answer: "1,27" },
    ],
  },
  "sangria-que-avisa": {
    accept: [
      { answer: { r1: 20000, r2: 1200 } },
      { answer: { r1: 22000, r2: 1500 } },
      { answer: { r1: 18000, r2: 1000 } },
    ],
    reject: [
      { why: "razão certa e valores altos: demora demais", answer: { r1: 180000, r2: 12000 } },
      { why: "rápido, mas R1 passa do calor", answer: { r1: 10000, r2: 680 } },
      { why: "trocou os dois: 45 V no pino", answer: { r1: 1200, r2: 18000 } },
      { why: "pino acima de 3,3 V", answer: { r1: 18000, r2: 1500 } },
    ],
  },
  "a-etiqueta-de-espera": {
    accept: [{ answer: "96" }, { answer: "96,0 s" }],
    reject: [
      { why: "uma constante de tempo só", answer: "19,2" },
      { why: "usou só R1", answer: "90" },
      { why: "usou só R2", answer: "6" },
    ],
  },
  "o-curto-de-uma-bateria-pequena": {
    accept: [{ answer: "148" }, { answer: "148 A" }],
    reject: [
      { why: "esqueceu o fio", answer: "246,7" },
      { why: "leu mΩ como Ω", answer: "0,148" },
      { why: "somou em paralelo", answer: "616,7" },
    ],
  },
  "o-procedimento-do-colega": {
    accept: [{ answer: ["4", "6", "8", "10", "12"] }],
    reject: [
      { why: "deixou passar o fusível no fim do cabo", answer: ["4", "8", "10", "12"] },
      { why: "acusou o extintor de CO2", answer: ["4", "6", "8", "10", "11", "12"] },
      {
        why: "acusou a carga no piso em vez da célula estufada",
        answer: ["4", "6", "8", "9", "12"],
      },
    ],
  },
};
