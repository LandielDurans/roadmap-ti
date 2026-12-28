import type { LessonProofs } from "../../proofs";

const ANA = (devolvidos: string, taxa: string, fora: string, resto = "") =>
  `SELECT casa, ${devolvidos}, ${taxa}, ${fora} FROM emprestimo ${resto} GROUP BY casa`;
const TAXA = "ROUND(100.0 * COUNT(*) FILTER (WHERE voltou > prazo) / NULLIF(COUNT(voltou), 0), 1)";
const FORA = "COUNT(*) FILTER (WHERE voltou IS NULL AND prazo < '2026-04-01')";

export const proofs: LessonProofs = {
  "quem-entra-embaixo": {
    accept: [{ answer: ["6", "5", "3", "1"] }],
    reject: [
      { why: "pôs o prazo de hoje", answer: ["1", "2", "3", "5", "6"] },
      { why: "pôs quem já voltou, sem o prazo ter vencido", answer: ["1", "3", "4", "5", "6"] },
      { why: "tirou quem continua fora", answer: ["1", "5", "6"] },
      { why: "marcou quem fica em cima", answer: ["3", "6"] },
    ],
  },
  "recusa-sem-os-cancelados": {
    accept: [
      {
        answer:
          "select casa, round(100.0 * count(*) filter (where situacao = 'recusado') / count(*), 1) from pedido where situacao != 'cancelado' group by casa order by 2 desc",
      },
      {
        answer:
          "SELECT casa, ROUND(100.0 * SUM(situacao = 'recusado') / COUNT(*), 1) AS recusa FROM pedido WHERE situacao IN ('atendido', 'recusado') GROUP BY casa",
      },
      {
        answer:
          "WITH p AS (SELECT casa, CASE situacao WHEN 'recusado' THEN 100.0 ELSE 0 END AS r FROM pedido WHERE NOT situacao = 'cancelado') SELECT casa, ROUND(AVG(r), 1) FROM p GROUP BY casa",
      },
      {
        answer:
          "SELECT casa, ROUND(100 * AVG(CASE situacao WHEN 'recusado' THEN 1.0 WHEN 'atendido' THEN 0 END), 1) AS t FROM pedido GROUP BY casa HAVING t IS NOT NULL",
      },
    ],
    reject: [
      { why: "deixou o cancelado embaixo", swap: [["WHERE situacao <> 'cancelado'\n", ""]] },
      {
        why: "só os recusados: tudo dá 100",
        swap: [["situacao <> 'cancelado'", "situacao = 'recusado'"]],
      },
      {
        why: "divisão inteira",
        answer:
          "SELECT casa, 100 * SUM(CASE WHEN situacao = 'recusado' THEN 1 ELSE 0 END) / COUNT(*) FROM pedido WHERE situacao <> 'cancelado' GROUP BY casa",
      },
      { why: "deu a fração, e não a porcentagem", swap: [["100 * AVG", "AVG"]] },
      { why: "copiou à mão", answer: "VALUES ('Barra', 25), ('Centro', 66.7), ('Ilha', 0)" },
    ],
  },
  "onde-foi-parar-o-ponto": {
    accept: [{ answer: "0|0.25|41|41.7" }],
    reject: [
      { why: "dividiu como a planilha", answer: "0.25|0.25|41.7|41.7" },
      { why: "arredondou para cima", answer: "0|0.25|42|41.7" },
      { why: "achou que o ponto não muda nada", answer: "0|0|41|41" },
    ],
  },
  "a-taxa-da-rede": {
    accept: [{ answer: "7,1" }, { answer: "7.14" }],
    reject: [
      { why: "média das duas taxas", answer: "27,5" },
      { why: "somou as taxas", answer: "55" },
      { why: "deu a fração", answer: "0,071" },
    ],
  },
  "a-conta-de-ana-completa": {
    accept: [
      {
        answer: ANA(
          "SUM(CASE WHEN voltou IS NOT NULL THEN 1 ELSE 0 END)",
          "ROUND(100.0 * SUM(CASE WHEN voltou > prazo THEN 1 ELSE 0 END) / COUNT(voltou), 1)",
          "SUM(CASE WHEN voltou IS NULL AND prazo <= '2026-03-31' THEN 1 ELSE 0 END)",
        ),
      },
      {
        answer: ANA("COUNT(voltou)", "ROUND(AVG(voltou > prazo) * 100, 1)", FORA),
      },
      {
        answer:
          "WITH d AS (SELECT casa, COUNT(*) AS n, ROUND(100.0 * SUM(voltou > prazo) / COUNT(*), 1) AS t FROM emprestimo WHERE voltou IS NOT NULL GROUP BY casa), f AS (SELECT casa, SUM(voltou IS NULL AND prazo < '2026-04-01') AS q FROM emprestimo GROUP BY casa) SELECT f.casa, COALESCE(n, 0), t, q FROM f LEFT JOIN d ON d.casa = f.casa ORDER BY 1",
      },
    ],
    reject: [
      {
        why: "a Serra sumiu",
        answer: ANA("COUNT(voltou)", TAXA, FORA, "WHERE voltou IS NOT NULL"),
      },
      { why: "vazio virou 0%", answer: ANA("COUNT(voltou)", `COALESCE(${TAXA}, 0)`, FORA) },
      {
        why: "dividiu por todos",
        answer: ANA(
          "COUNT(voltou)",
          "ROUND(100.0 * COUNT(*) FILTER (WHERE voltou > prazo) / COUNT(*), 1)",
          FORA,
        ),
      },
      { why: "contou tudo o que está fora", swap: [[" AND prazo < '2026-04-01'", ""]] },
      { why: "o de hoje já venceu", swap: [["prazo < '2026-04-01'", "prazo <= '2026-04-01'"]] },
      { why: "devolver no dia virou atraso", swap: [["voltou > prazo", "voltou >= prazo"]] },
      { why: "divisão inteira", swap: [["100.0 *", "100 *"]] },
      {
        why: "copiou à mão",
        answer: "VALUES ('Barra', 5, 20, 0), ('Ilha', 2, 0, 2), ('Serra', 0, NULL, 0)",
      },
    ],
  },
  "quem-fica-embaixo": {
    accept: [
      {
        answer:
          "select casa, round(avg(case when voltou <= prazo then 0 else 100.0 end), 1) from emprestimo where prazo <= '2026-03-31' group by casa order by casa",
      },
      {
        answer:
          "SELECT casa, ROUND(100.0 * COUNT(*) FILTER (WHERE COALESCE(voltou, '9999-12-31') > prazo) / COUNT(*), 1) AS taxa FROM emprestimo WHERE prazo < '2026-04-01' GROUP BY 1 ORDER BY 1",
      },
      {
        answer:
          "WITH v AS (SELECT casa, (voltou IS NULL OR voltou > prazo) AS a FROM emprestimo WHERE prazo < '2026-04-01') SELECT casa, ROUND(SUM(a) * 100.0 / COUNT(*), 1) FROM v GROUP BY casa ORDER BY casa",
      },
      {
        answer:
          "SELECT casa, ROUND(100 - 100.0 * SUM(CASE WHEN voltou <= prazo THEN 1 ELSE 0 END) / COUNT(*), 1) AS taxa FROM emprestimo WHERE prazo < '2026-04-01' GROUP BY casa ORDER BY casa",
      },
    ],
    reject: [
      {
        why: "só quem devolveu",
        swap: [["prazo < '2026-04-01'", "prazo < '2026-04-01' AND voltou IS NOT NULL"]],
      },
      {
        why: "quem voltou antes de o prazo vencer entrou embaixo",
        swap: [["prazo < '2026-04-01'", "prazo < '2026-04-01' OR voltou IS NOT NULL"]],
      },
      { why: "divisão inteira", swap: [["100.0 *", "100 *"]] },
      { why: "todos embaixo", swap: [["WHERE prazo < '2026-04-01'\n", ""]] },
      { why: "no dia já é atraso", swap: [["voltou > prazo", "voltou >= prazo"]] },
      { why: "o prazo de hoje venceu", swap: [["prazo < '2026-04-01'", "prazo <= '2026-04-01'"]] },
      { why: "quem não voltou caiu no ELSE", swap: [["voltou IS NULL OR ", ""]] },
      { why: "sem ordem pedida", swap: [["ORDER BY casa", "ORDER BY casa DESC"]] },
      {
        why: "copiou à mão",
        answer: "VALUES ('Barra', 50.0), ('Centro', 75.0), ('Mirante', 50.0)",
      },
    ],
  },
};
