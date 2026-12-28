import type { LessonProofs } from "../../proofs";

const DIAS = "ROUND(AVG(julianday(voltou) - julianday(saiu)), 1)";
const REAIS = "CAST(REPLACE(REPLACE(valor, '.', ''), ',', '.') AS REAL)";
const LISTA = (numero: string, resto = "WHERE reais > 10 AND TRIM(paga_em) = ''") =>
  `SELECT socio, ${numero} AS reais FROM multa ${resto} ORDER BY reais DESC, socio`;

export const proofs: LessonProofs = {
  "traducao-com-tres-erros": {
    accept: [{ answer: ["6", "3", "4"] }],
    reject: [
      { why: "viu só o que o banco recusa", answer: ["4"] },
      { why: "não estranhou a borda do mês", answer: ["4", "6"] },
      { why: "não estranhou a ordem", answer: ["3", "4"] },
    ],
  },
  "uma-conta-por-coluna": {
    accept: [
      {
        answer:
          "select Ferramenta, sum(case when casa = 'Barra' then 1 else 0 end), sum(case when casa = 'Centro' then 1 else 0 end) from emprestimo where saiu between '2026-03-01' and '2026-03-31' group by ferramenta order by 1 desc",
      },
      {
        answer:
          "SELECT ferramenta, SUM(casa = 'Barra') AS b, SUM(casa = 'Centro') AS c FROM emprestimo WHERE strftime('%Y-%m', saiu) = '2026-03' GROUP BY ferramenta",
      },
      {
        answer:
          "WITH m AS (SELECT * FROM emprestimo WHERE saiu LIKE '2026-03%') SELECT ferramenta, COUNT(CASE WHEN casa = 'Barra' THEN 1 END), COUNT(CASE WHEN casa = 'Centro' THEN 1 END) FROM m GROUP BY 1",
      },
    ],
    reject: [
      {
        why: "a casa no filtro de fora apaga a trena",
        swap: [["WHERE saiu >=", "WHERE casa IN ('Barra', 'Centro') AND saiu >="]],
      },
      {
        why: "esqueceu o mês",
        swap: [["WHERE saiu >= '2026-03-01' AND saiu < '2026-04-01'\n", ""]],
      },
      {
        why: "deixou entrar o dia 1º de abril",
        swap: [["saiu < '2026-04-01'", "saiu <= '2026-04-01'"]],
      },
      { why: "perdeu o dia 31", swap: [["saiu < '2026-04-01'", "saiu < '2026-03-31'"]] },
      {
        why: "aceita março de qualquer ano",
        swap: [["saiu >= '2026-03-01' AND saiu < '2026-04-01'", "strftime('%m', saiu) = '03'"]],
      },
      {
        why: "trocou as colunas",
        answer:
          "SELECT ferramenta, COUNT(*) FILTER (WHERE casa = 'Centro'), COUNT(*) FILTER (WHERE casa = 'Barra') FROM emprestimo WHERE saiu >= '2026-03-01' AND saiu < '2026-04-01' GROUP BY ferramenta",
      },
      {
        why: "copiou a resposta à mão",
        answer: "VALUES ('escada', 2, 1), ('furadeira', 1, 2), ('lixadeira', 1, 1)",
      },
    ],
  },
  "tres-numeros-por-ferramenta": {
    accept: [{ answer: "escada|3|2|3\nlixadeira|2|2|2\nfuradeira|1|0|1" }],
    reject: [
      {
        why: "contou o vazio como volta",
        answer: "escada|3|3|3\nlixadeira|2|2|2\nfuradeira|1|1|1",
      },
      { why: "tirou a furadeira", answer: "escada|3|2|3\nlixadeira|2|2|2" },
      { why: "pôs em ordem alfabética", answer: "escada|3|2|3\nfuradeira|1|0|1\nlixadeira|2|2|2" },
    ],
  },
  "multa-que-veio-de-csv": {
    accept: [
      { answer: LISTA(REAIS) },
      {
        answer: `WITH m AS (SELECT socio, ${REAIS} AS v, NULLIF(TRIM(paga_em), '') AS p FROM multa) SELECT socio, v FROM m WHERE p IS NULL AND v > 10 ORDER BY v DESC, socio`,
      },
      {
        answer:
          "select socio, replace(replace(valor, '.', ''), ',', '.') + 0 as v from multa where v > 10 and length(trim(paga_em)) = 0 order by 2 desc, 1",
      },
      {
        answer: `UPDATE multa SET paga_em = NULL WHERE TRIM(paga_em) = ''; ${LISTA(REAIS, "WHERE reais > 10 AND paga_em IS NULL")}`,
      },
    ],
    reject: [
      {
        why: "procura NULL onde há texto vazio",
        swap: [["TRIM(paga_em) = ''", "paga_em IS NULL"]],
      },
      { why: "não viu os espaços", swap: [["TRIM(paga_em) = ''", "paga_em = ''"]] },
      { why: "a vírgula cortou o número", answer: LISTA("CAST(valor AS REAL)") },
      { why: "o milhar virou 1,25", answer: LISTA("CAST(REPLACE(valor, ',', '.') AS REAL)") },
      {
        why: "tirou o ponto depois de trocar a vírgula",
        answer: LISTA("CAST(REPLACE(REPLACE(valor, ',', '.'), '.', '') AS REAL)"),
      },
      { why: "ordena como texto", swap: [["ORDER BY reais DESC", "ORDER BY valor DESC"]] },
      {
        why: "mostra e compara o texto",
        answer: LISTA("REPLACE(REPLACE(valor, '.', ''), ',', '.')"),
      },
      { why: "inclui quem deve exatos 10", swap: [["> 10", ">= 10"]] },
      { why: "copiou à mão", answer: "VALUES ('S-3', 100), ('S-6', 25.5), ('S-2', 10.5)" },
    ],
  },
  "a-dinamica-escrita": {
    accept: [
      {
        answer: `select ferramenta, count(voltou), ${DIAS} from emprestimo group by ferramenta having count(voltou) > 1 order by 3 desc, 1`,
      },
      {
        answer:
          "WITH v AS (SELECT ferramenta AS f, julianday(voltou) - julianday(saiu) AS d FROM emprestimo WHERE voltou IS NOT NULL) SELECT f, COUNT(*), ROUND(AVG(d), 1) FROM v GROUP BY f HAVING COUNT(*) >= 2 ORDER BY AVG(d) DESC, f",
      },
      {
        answer:
          "SELECT ferramenta, COUNT(*) AS n, ROUND(SUM(julianday(voltou) - julianday(saiu)) / COUNT(*), 1) AS dias FROM emprestimo WHERE voltou <> '' GROUP BY ferramenta HAVING n >= 2 ORDER BY dias DESC, ferramenta ASC",
      },
    ],
    reject: [
      { why: "conta também o que está fora", swap: [["WHERE voltou IS NOT NULL\n", ""]] },
      { why: "sem o corte de duas devoluções", swap: [["HAVING COUNT(*) >= 2\n", ""]] },
      { why: "exige mais de duas", swap: [["COUNT(*) >= 2", "COUNT(*) > 2"]] },
      {
        why: "desempate ao contrário",
        swap: [["dias DESC, ferramenta", "dias DESC, ferramenta DESC"]],
      },
      { why: "menor média primeiro", swap: [["dias DESC", "dias"]] },
      { why: "mede até o prazo", swap: [["julianday(voltou)", "julianday(prazo)"]] },
      { why: "copiou à mão", answer: "VALUES ('furadeira', 3, 7), ('escada', 3, 4.3)" },
      {
        why: "quem não voltou vira zero dia",
        answer:
          "SELECT ferramenta, COUNT(*), ROUND(AVG(COALESCE(julianday(voltou) - julianday(saiu), 0)), 1) AS dias FROM emprestimo GROUP BY ferramenta HAVING COUNT(*) >= 2 ORDER BY dias DESC, ferramenta",
      },
    ],
  },
};
