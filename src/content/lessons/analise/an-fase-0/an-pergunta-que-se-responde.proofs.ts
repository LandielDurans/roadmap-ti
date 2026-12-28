import type { LessonProofs } from "../../proofs";

const ficha = (linhas: string) => `ficha("""\n${linhas}\n""")\n`;

export const proofs: LessonProofs = {
  "o-que-um-registro-confirma": {
    accept: [{ answer: ["5", "3"] }],
    reject: [
      { why: "marcou tudo o que termina em interrogação", answer: ["3", "4", "5", "7"] },
      { why: "marcou o palpite", answer: ["2", "3", "5"] },
      { why: "achou só a que pede quantidade", answer: ["3"] },
    ],
  },
  "a-primeira-ficha": {
    accept: [
      {
        answer: ficha(
          "medida: pedidos.\ngrupo: cada casa.\nperíodo: março.\ncomparação: fevereiro.",
        ),
      },
      {
        answer: ficha("comparação: fevereiro\nperíodo: março\ngrupo: cada casa\nmedida: pedidos"),
      },
      { answer: ficha("Medida: Pedidos\nGrupo: casa\nPeriodo: 2026-02\nComparacao: marco") },
      {
        answer: ficha(
          "medida: pedidos\ngrupo: cada casa da rede\nperíodo: 03/2026\ncomparação: mês de fevereiro",
        ),
      },
    ],
    reject: [
      {
        why: "deixou as recusas",
        answer: ficha("medida: recusas\ngrupo: cada casa\nperíodo: março\ncomparação: fevereiro"),
      },
      {
        why: "não comparou",
        answer: ficha("medida: pedidos\ngrupo: cada casa\nperíodo: março\ncomparação: nada"),
      },
      {
        why: "separou por ferramenta",
        answer: ficha(
          "medida: pedidos\ngrupo: cada ferramenta\nperíodo: março\ncomparação: fevereiro",
        ),
      },
      {
        why: "comparou o mês com ele mesmo",
        answer: ficha("medida: pedidos\ngrupo: cada casa\nperíodo: março\ncomparação: março"),
      },
    ],
  },
  "a-terceira-definicao": {
    accept: [{ answer: "4 sócios" }, { answer: "4,0" }],
    reject: [
      { why: "contou quem nunca veio", answer: "2" },
      { why: "somou quem nunca veio com quem veio uma vez", answer: "6" },
      { why: "contou quem não veio em março", answer: "7" },
    ],
  },
  "da-queixa-a-ficha": {
    accept: [
      {
        answer: ficha(
          "grupo: cada casa\ncomparação: fevereiro\nperíodo: março\nmedida: atrasos a cada 100 devoluções",
        ),
      },
      {
        answer: ficha(
          "medida: atrasos a cada 100 devoluções\ngrupo: cada casa\nperíodo: fevereiro\ncomparação: março",
        ),
      },
      {
        answer: ficha(
          "Decisão: cobrar mais\nMEDIDA: Atrasos em cada 100 devoluções\nGrupo: por casa\nPeríodo: Março\nComparação: Fevereiro",
        ),
      },
      {
        answer: ficha(
          "medida: atrasos por 100 devoluções\ngrupo: casas\nperíodo: março de 2026\ncomparação: fevereiro de 2026",
        ),
      },
    ],
    reject: [
      {
        why: "contou atraso puro",
        answer: ficha("medida: atrasos\ngrupo: cada casa\nperíodo: março\ncomparação: fevereiro"),
      },
      {
        why: "não comparou",
        answer: ficha(
          "medida: atrasos a cada 100 devoluções\ngrupo: cada casa\nperíodo: março\ncomparação: nada",
        ),
      },
      {
        why: "apagou a linha da comparação",
        answer: ficha("medida: atrasos a cada 100 devoluções\ngrupo: cada casa\nperíodo: março"),
      },
      {
        why: "separou por ferramenta",
        answer: ficha(
          "medida: atrasos a cada 100 devoluções\ngrupo: cada ferramenta\nperíodo: março\ncomparação: fevereiro",
        ),
      },
      {
        why: "comparou o mês com ele mesmo",
        answer: ficha(
          "medida: atrasos a cada 100 devoluções\ngrupo: cada casa\nperíodo: março\ncomparação: março",
        ),
      },
    ],
  },
  "a-ficha-das-lixadeiras": {
    accept: [
      { swap: [["de janeiro a março", "1º a 31 de março"]] },
      { swap: [["de janeiro a março", "os três primeiros meses do ano"]] },
      {
        swap: [
          [
            "trocar as lixadeiras de marca ou ficar com as que temos",
            "continuar com as atuais ou não",
          ],
        ],
      },
      { swap: [["o limite combinado de uma ida por mês", "1x por mês"]] },
      {
        answer:
          "Decisão: se troco de marca ou não\nMedida: quantas vezes cada lixadeira foi para o conserto\nGrupo: lixadeiras da casa do Mirante\nPeríodo: janeiro, fevereiro e março\nComparação: 1 vez por mês",
      },
      {
        answer:
          "decisao: manter as lixadeiras ou comprar de outra marca\nmedida: total de consertos por mês, dividido pelo número de lixadeiras\ngrupo: Mirante, todas as lixadeiras\nperiodo: 01/01 a 31/03\ncomparacao: mais de uma ida ao conserto por mês é demais",
      },
      {
        answer:
          "1. Decisão: ficar com elas ou substituir\n2. Medida: idas à oficina por lixadeira\n3. Grupo: as lixadeiras do Mirante\n4. Período: 1º de fevereiro a 31 de março\n5. Comparação: janeiro, que foi tranquilo",
      },
      {
        // As frases das próprias correções, coladas.
        answer:
          "Decisão: trocar de marca ou ficar com as lixadeiras que tem\nMedida: o número de idas ao conserto, por lixadeira e por mês\nGrupo: as lixadeiras do Mirante\nPeríodo: de janeiro a março\nComparação: o limite que ela já disse, uma vez por mês",
      },
      {
        answer:
          "Decisão: não mexer em nada ou trocar\nMedida: contagem de quebras que viraram manutenção\nGrupo: só as lixadeiras, no Mirante\nPeríodo: primeiro trimestre\nComparação: não passar de uma vez no mês",
      },
    ],
    reject: [
      {
        why: "colou as falas dela, sem separar as peças",
        answer:
          "Notei em fevereiro e em março. Em janeiro, que eu lembre, foi tranquilo. Cada vez que uma vai para o conserto, eu anoto o dia. Se cada uma for mais de uma vez por mês, eu troco de marca. Se não, fico com elas.",
      },
      {
        why: "deixou o período aberto",
        swap: [["de janeiro a março", "os últimos tempos"]],
      },
      {
        why: "comparou com uma impressão",
        swap: [["o limite combinado de uma ida por mês", "ver se é muito"]],
      },
      { why: "não disse de que casa", swap: [["da casa do Mirante", "da rede"]] },
      {
        why: "pôs uma impressão no lugar da medida",
        swap: [["número de idas ao conserto, por lixadeira e por mês", "a qualidade da marca"]],
      },
      {
        why: "não disse o que será decidido",
        swap: [
          ["trocar as lixadeiras de marca ou ficar com as que temos", "entender o que acontece"],
        ],
      },
    ],
  },
};
