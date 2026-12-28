import type { LessonProofs } from "../../proofs";

const CLICAR = `  { passo: "clicar", onde: "navegador" },\n`;
const ENVIAR = `  { passo: "enviar", onde: "navegador" },\n`;
const CONFERIR = `  { passo: "conferir", onde: "servidor" },\n`;
const GRAVAR = `  { passo: "gravar", onde: "banco" },\n`;
const RESPONDER = `  { passo: "responder", onde: "servidor" },\n`;
const MOSTRAR = `  { passo: "mostrar", onde: "navegador" },\n`;
const lista = (...linhas: string[]) => ({ answer: `const CAMINHO = [\n${linhas.join("")}];\n` });

export const proofs: LessonProofs = {
  "o-caminho-da-reserva": {
    accept: [
      // Maiúsculas, nome completo do banco e sem a vírgula do fim.
      lista(
        `  { passo: "Clicar", onde: "Navegador" },\n`,
        ENVIAR,
        CONFERIR,
        `  { passo: "gravar", onde: "banco de dados" },\n`,
        `  { onde: "servidor", passo: "responder" },\n`,
        `  { passo: 'mostrar', onde: 'navegador' }\n`,
      ),
      lista(CLICAR, ENVIAR, CONFERIR, GRAVAR, RESPONDER, MOSTRAR),
    ],
    reject: [
      {
        why: "mostra antes de gravar",
        ...lista(CLICAR, ENVIAR, MOSTRAR, CONFERIR, GRAVAR, RESPONDER),
      },
      {
        why: "responde antes de gravar",
        ...lista(CLICAR, ENVIAR, CONFERIR, RESPONDER, GRAVAR, MOSTRAR),
      },
      {
        why: "grava antes de conferir",
        ...lista(CLICAR, ENVIAR, GRAVAR, CONFERIR, RESPONDER, MOSTRAR),
      },
      { why: "pula a conferência", ...lista(CLICAR, ENVIAR, GRAVAR, RESPONDER, MOSTRAR) },
      { why: "para no meio", ...lista(CLICAR, ENVIAR, CONFERIR, GRAVAR) },
      {
        why: "tudo no servidor",
        answer: `const CAMINHO = ["clicar", "enviar", "conferir", "gravar", "responder", "mostrar"].map((passo) => ({ passo, onde: "servidor" }));\n`,
      },
      {
        why: "a tela é quem confere",
        ...lista(
          CLICAR,
          ENVIAR,
          `  { passo: "conferir", onde: "navegador" },\n`,
          GRAVAR,
          RESPONDER,
          MOSTRAR,
        ),
      },
      {
        why: "um passo repetido",
        ...lista(CLICAR, ENVIAR, CONFERIR, GRAVAR, GRAVAR, RESPONDER, MOSTRAR),
      },
      { why: "lista vazia", answer: "const CAMINHO = [];\n" },
    ],
  },
  "cinco-telas-travadas": {
    accept: [
      {
        // Sem acento, em maiúsculas e com verdadeiro ou falso no lugar de sim e não.
        answer: `const LAUDOS = {
  celia: { parou: "Ida", gravou: "nao", conselho: "repetir" },
  leo: { parou: "volta", gravou: true, conselho: "nada" },
  rui: { parou: "servidor", gravou: false, conselho: "Trocar" },
  nair: { parou: "TELA", gravou: "Sim", conselho: "nada" },
  bia: { conselho: "repetir", gravou: "não", parou: "servidor" },
};
`,
      },
    ],
    reject: [
      {
        why: "Célia tratada como o Leo, só porque a tela é igual",
        swap: [[`parou: "ida", gravou: "não"`, `parou: "volta", gravou: "não"`]],
      },
      {
        why: "a linha de outro horário contada como prova",
        swap: [
          [
            `parou: "ida", gravou: "não", conselho: "repetir"`,
            `parou: "ida", gravou: "sim", conselho: "nada"`,
          ],
        ],
      },
      {
        why: "manda o Leo repetir o que já está gravado",
        swap: [
          [
            `parou: "volta", gravou: "sim", conselho: "nada"`,
            `parou: "volta", gravou: "sim", conselho: "repetir"`,
          ],
        ],
      },
      {
        why: "Rui insiste num horário que é de outra pessoa",
        swap: [[`conselho: "trocar"`, `conselho: "repetir"`]],
      },
      {
        why: "Nair parou na volta, embora a resposta tenha chegado",
        swap: [[`parou: "tela"`, `parou: "volta"`]],
      },
      {
        why: "Bia troca de horário sem precisar",
        swap: [
          [
            `bia: { parou: "servidor", gravou: "não", conselho: "repetir"`,
            `bia: { parou: "servidor", gravou: "não", conselho: "trocar"`,
          ],
        ],
      },
      {
        why: "a mesma resposta para todos",
        answer: `const L = { parou: "volta", gravou: "sim", conselho: "nada" };\nconst LAUDOS = { celia: L, leo: L, rui: L, nair: L, bia: L };\n`,
      },
    ],
  },
};
