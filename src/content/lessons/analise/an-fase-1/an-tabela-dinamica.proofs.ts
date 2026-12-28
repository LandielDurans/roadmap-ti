import type { LessonProofs } from "../../proofs";
import { campos } from "../planilha";

export const proofs: LessonProofs = {
  "consertos-por-casa-e-mes": {
    accept: [
      {
        answer: campos(
          "linhas: casa\ncolunas: mês\nvalores: contar conserto\nfiltro: situação = feito ou em andamento",
        ),
      },
      {
        answer: campos(
          "linhas: mês\ncolunas: casa\nvalores: contar conserto\nfiltro: situação <> cancelado",
        ),
      },
      {
        answer: campos(
          "Filtro: Situação <> Cancelado\nColunas: Mes\nLinhas: Casa\nValores: contagem de ferramenta",
        ),
      },
      {
        answer: campos(
          "linhas: casa\ncolunas: mês\nvalores: contar conserto sem repetir\nfiltro: situação != cancelado",
        ),
      },
    ],
    reject: [
      {
        why: "deixou entrar os cancelados",
        answer: campos("linhas: casa\ncolunas: mês\nvalores: contar conserto"),
      },
      {
        why: "não separou por mês",
        answer: campos("linhas: casa\nvalores: contar conserto\nfiltro: situação <> cancelado"),
      },
      {
        why: "contou só os feitos",
        answer: campos(
          "linhas: casa\ncolunas: mês\nvalores: contar conserto\nfiltro: situação = feito",
        ),
      },
      {
        why: "contou uma coluna que fica vazia",
        answer: campos(
          "linhas: casa\ncolunas: mês\nvalores: contar horas\nfiltro: situação <> cancelado",
        ),
      },
      {
        why: "somou os números de registro",
        answer: campos(
          "linhas: casa\ncolunas: mês\nvalores: somar conserto\nfiltro: situação <> cancelado",
        ),
      },
      {
        why: "contou ferramentas diferentes",
        answer: campos(
          "linhas: casa\ncolunas: mês\nvalores: contar ferramenta sem repetir\nfiltro: situação <> cancelado",
        ),
      },
    ],
  },
  "quanto-leva-um-conserto": {
    accept: [
      {
        answer: campos("colunas: ferramenta\nvalores: média de horas\nfiltro: situação = Feito"),
      },
      {
        answer: campos(
          "linhas: ferramenta\nvalores: media horas\nfiltro: situação <> cancelado e situação <> em andamento",
        ),
      },
    ],
    reject: [
      {
        why: "somou",
        answer: campos("linhas: ferramenta\nvalores: somar horas\nfiltro: situação = feito"),
      },
      { why: "sem filtro", answer: campos("linhas: ferramenta\nvalores: média horas") },
      {
        why: "tirou só os cancelados",
        answer: campos("linhas: ferramenta\nvalores: média horas\nfiltro: situação <> cancelado"),
      },
      {
        why: "separou por casa",
        answer: campos("linhas: casa\nvalores: média horas\nfiltro: situação = feito"),
      },
      {
        why: "deu a do meio, e não a média",
        answer: campos("linhas: ferramenta\nvalores: mediana horas\nfiltro: situação = feito"),
      },
    ],
  },
  "usaram-as-duas-casas": {
    accept: [{ answer: "7 sócios" }, { answer: "7" }],
    reject: [
      { why: "deu a soma", answer: "45" },
      { why: "tirou só uma casa do total", answer: "12" },
    ],
  },
  "fevereiro-da-casa-serra": {
    accept: [{ answer: "82,5" }, { answer: "82.5%" }, { answer: "82,50" }],
    reject: [
      { why: "porcentagem da coluna", answer: "73,3" },
      { why: "porcentagem do total", answer: "41,25" },
      { why: "deu a quantidade", answer: "33" },
    ],
  },
  "a-celula-aberta": {
    accept: [{ answer: ["6", "3"] }],
    reject: [
      { why: "marcou as duas aparições do repetido", answer: ["3", "4", "6"] },
      { why: "achou que o mesmo sócio não pode voltar", answer: ["3", "6", "7"] },
      { why: "tirou quem ainda está fora", answer: ["3", "5", "6", "8"] },
      { why: "não viu o repetido", answer: ["3"] },
    ],
  },
  "quantas-ficaram-fora": {
    accept: [{ answer: "8,0" }],
    reject: [
      { why: "esqueceu o cabeçalho", answer: "9" },
      { why: "esqueceu os cancelados", answer: "19" },
      { why: "subtraiu direto", answer: "20" },
    ],
  },
  "gente-e-nao-visita": {
    accept: [
      {
        answer: campos(
          "linhas: casa\nvalores: contar sócio sem repetição\nfiltro: situação = devolvido ou situação = fora",
        ),
      },
      {
        answer: campos(
          "colunas: casa\nvalores: contar sócio sem repetir\nfiltro: situação <> cancelado",
        ),
      },
      {
        answer: campos(
          "Filtro: situação <> Cancelado\nValores: Contar sócio sem repetir\nLinhas: casa\nColunas:",
        ),
      },
    ],
    reject: [
      {
        why: "contou visitas",
        answer: campos("linhas: casa\nvalores: contar sócio\nfiltro: situação <> cancelado"),
      },
      {
        why: "esqueceu os cancelados",
        answer: campos("linhas: casa\nvalores: contar sócio sem repetir"),
      },
      {
        why: "tirou quem ainda está com a ferramenta",
        answer: campos(
          "linhas: casa\nvalores: contar sócio sem repetir\nfiltro: situação = devolvido",
        ),
      },
      {
        why: "usou os dias preenchidos como sinal de uso",
        answer: campos("linhas: casa\nvalores: contar sócio sem repetir\nfiltro: dias <> vazio"),
      },
      {
        why: "uma linha por sócio",
        answer: campos(
          "linhas: sócio\nvalores: contar casa sem repetir\nfiltro: situação <> cancelado",
        ),
      },
      {
        why: "separou também por situação",
        answer: campos(
          "linhas: casa\ncolunas: situação\nvalores: contar sócio sem repetir\nfiltro: situação <> cancelado",
        ),
      },
    ],
  },
};
