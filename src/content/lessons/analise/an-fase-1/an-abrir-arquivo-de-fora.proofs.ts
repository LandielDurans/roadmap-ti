import type { LessonProofs } from "../../proofs";
import { escolhas } from "../planilha";

export const proofs: LessonProofs = {
  "tudo-numa-coluna-so": {
    accept: [
      { answer: escolhas("Separador: ponto e vírgula") },
      { answer: escolhas("codificação: utf-8\nseparador: ;\ndecimal: vírgula") },
    ],
    reject: [
      { why: "escolheu a tabulação", answer: escolhas("separador: tabulação") },
      {
        why: "consertou a letra e deixou o separador",
        answer: escolhas("codificação: windows-1252\nseparador: vírgula"),
      },
      {
        why: "tratou uma quantidade como texto",
        answer: escolhas("separador: ;\ntexto: sócios"),
      },
    ],
  },
  "que-data-prova-a-ordem": {
    accept: [{ answer: ["5", "3"] }],
    reject: [
      { why: "achou que o 12 prova", answer: ["3", "5", "6"] },
      { why: "viu só uma", answer: ["3"] },
    ],
  },
  "pecas-de-um-sistema-ingles": {
    accept: [
      {
        answer: escolhas(
          "texto: peça, descrição\ndatas: mês/dia/ano\nmilhar: ,\ndecimal: .\nseparador: ,",
        ),
      },
    ],
    reject: [
      { why: "deixou o código como número", swap: [["texto: peça", "texto: "]] },
      { why: "dia na frente", swap: [["mês/dia/ano", "dia/mês/ano"]] },
      { why: "sem dizer o milhar", swap: [["milhar: vírgula", "milhar: nenhum"]] },
      {
        why: "tudo como texto",
        swap: [["texto: peça", "texto: peça, descrição, custo, comprada"]],
      },
      {
        why: "trocou a codificação que estava certa",
        answer: escolhas(
          "codificação: windows-1252\nseparador: vírgula\ndecimal: ponto\nmilhar: vírgula\ndatas: mês/dia/ano",
        ),
      },
    ],
  },
  "quantos-registros-ha": {
    accept: [{ answer: "5 registros" }],
    reject: [
      { why: "contou as linhas do arquivo", answer: "9" },
      { why: "tirou só o cabeçalho", answer: "8" },
      { why: "contou o cabeçalho como registro", answer: "6" },
    ],
  },
  "a-aspa-que-nao-fechou": {
    accept: [{ answer: ["4"] }],
    reject: [
      { why: "culpou o campo protegido", answer: ["3"] },
      { why: "culpou o que foi engolido", answer: ["5", "6"] },
    ],
  },
  "arquivo-da-outra-casa": {
    accept: [
      {
        answer: escolhas(
          "texto: código\nmilhar: .\ndecimal: ,\nseparador: ponto e vírgula\ndatas: dia/mês/ano\ncodificação: latin1",
        ),
      },
      {
        answer: escolhas(
          "Codificação: Windows-1252\nSeparador: ;\nDecimal: vírgula\nMilhar: ponto\nDatas: dia/mes/ano\nTexto: codigo e ferramenta",
        ),
      },
    ],
    reject: [
      { why: "sem dizer o milhar", swap: [["milhar: ponto\n", ""]] },
      { why: "código virou número", swap: [["\ntexto: código", ""]] },
      { why: "mês na frente", swap: [["dia/mês/ano", "mês/dia/ano"]] },
      {
        why: "ponto decimal",
        swap: [
          ["decimal: vírgula", "decimal: ponto"],
          ["milhar: ponto", "milhar: vírgula"],
        ],
      },
      { why: "acento quebrado", swap: [["windows-1252", "utf-8"]] },
      {
        why: "tudo como texto",
        swap: [["texto: código", "texto: código, valor, saiu, ferramenta"]],
      },
    ],
  },
};
