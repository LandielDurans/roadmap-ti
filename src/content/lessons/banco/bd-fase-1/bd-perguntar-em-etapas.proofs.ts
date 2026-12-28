import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "angico-sim-marmeleiro-nao": {
    accept: [
      {
        answer:
          "SELECT DISTINCT a.id, a.nome FROM entrega e JOIN apicultor a ON a.id = e.apicultor_id WHERE e.florada = 'angico' AND NOT EXISTS (SELECT * FROM entrega x WHERE x.apicultor_id = a.id AND x.florada = 'marmeleiro') ORDER BY nome",
      },
      {
        answer:
          "SELECT id, nome FROM apicultor WHERE id IN (SELECT apicultor_id FROM entrega WHERE florada = 'angico' EXCEPT SELECT apicultor_id FROM entrega WHERE florada = 'marmeleiro')",
      },
      {
        answer:
          "SELECT a.id, a.nome FROM apicultor a JOIN entrega e ON e.apicultor_id = a.id GROUP BY a.id, a.nome HAVING sum(e.florada = 'angico') > 0 AND sum(e.florada = 'marmeleiro') = 0",
      },
    ],
    reject: [
      {
        why: "só aceita quem não trouxe nenhuma outra florada, e não só marmeleiro",
        swap: [["e.florada = 'marmeleiro'", "e.florada <> 'angico'"]],
      },
      { why: "esqueceu a segunda metade do pedido", swap: [["AND NOT EXISTS", "OR EXISTS"]] },
      {
        why: "a carga de marmeleiro sem dono cala o `NOT IN`",
        answer:
          "SELECT id, nome FROM apicultor WHERE id IN (SELECT apicultor_id FROM entrega WHERE florada = 'angico') AND id NOT IN (SELECT apicultor_id FROM entrega WHERE florada = 'marmeleiro')",
      },
      {
        why: "repete a pessoa com duas entregas",
        answer:
          "SELECT a.id, a.nome FROM entrega e JOIN apicultor a ON a.id = e.apicultor_id WHERE e.florada = 'angico' AND NOT EXISTS (SELECT 1 FROM entrega x WHERE x.apicultor_id = a.id AND x.florada = 'marmeleiro')",
      },
      { why: "copiou à mão", answer: "SELECT 3, 'Maria Alves'" },
    ],
  },
  "o-laudo-sem-etiqueta": {
    accept: [
      {
        answer:
          "SELECT id, entreposto FROM tambor WHERE id NOT IN (SELECT tambor_id FROM laudo WHERE tambor_id IS NOT NULL)",
      },
      {
        answer:
          "SELECT t.id, t.entreposto FROM tambor t LEFT JOIN laudo l ON l.tambor_id = t.id WHERE l.id IS NULL",
      },
      {
        answer:
          "WITH falta AS (SELECT id FROM tambor EXCEPT SELECT tambor_id FROM laudo) SELECT * FROM tambor WHERE id IN (SELECT id FROM falta) ORDER BY id",
      },
    ],
    reject: [
      { why: "devolve quem tem laudo", swap: [["NOT EXISTS", "EXISTS"]] },
      {
        why: "trata laudo sem umidade como falta de laudo",
        answer:
          "SELECT DISTINCT t.id, t.entreposto FROM tambor t LEFT JOIN laudo l ON l.tambor_id = t.id WHERE l.umidade IS NULL",
      },
      { why: "esqueceu a ligação", swap: [["l.tambor_id = t.id", "l.tambor_id IS NOT NULL"]] },
      { why: "copiou à mão", answer: "VALUES (2, 'Picos'), (4, 'Crato'), (5, 'Crato')" },
    ],
  },
  "duas-somas-do-mesmo-dia": {
    accept: [{ answer: "107\n67\n" }],
    reject: [
      { why: "tirou só o que repete entre as tabelas", answer: "107\n87" },
      { why: "achou que o `UNION` não muda nada", answer: "107\n107" },
    ],
  },
  "duas-contagens": {
    accept: [
      {
        answer:
          "SELECT COALESCE(a.tambor, m.tambor) AS tambor, CASE WHEN m.tambor IS NULL THEN 'sumiu' WHEN a.tambor IS NULL THEN 'apareceu' ELSE 'mudou' END AS situacao FROM contagem_abril a FULL JOIN contagem_maio m ON m.tambor = a.tambor WHERE a.tambor IS NULL OR m.tambor IS NULL OR a.quilos IS DISTINCT FROM m.quilos ORDER BY 1",
      },
      {
        answer:
          "SELECT tambor, 'sumiu' FROM (SELECT tambor FROM contagem_abril EXCEPT SELECT tambor FROM contagem_maio) UNION SELECT tambor, 'apareceu' FROM (SELECT tambor FROM contagem_maio EXCEPT SELECT tambor FROM contagem_abril) UNION SELECT tambor, 'mudou' FROM (SELECT * FROM contagem_maio EXCEPT SELECT * FROM contagem_abril) WHERE tambor IN (SELECT tambor FROM contagem_abril)",
      },
    ],
    reject: [
      {
        why: "`<>` perde o peso que era vazio",
        answer:
          "SELECT a.tambor, 'sumiu' FROM contagem_abril a WHERE a.tambor NOT IN (SELECT tambor FROM contagem_maio) UNION ALL SELECT m.tambor, 'apareceu' FROM contagem_maio m WHERE m.tambor NOT IN (SELECT tambor FROM contagem_abril) UNION ALL SELECT a.tambor, 'mudou' FROM contagem_abril a JOIN contagem_maio m USING (tambor) WHERE a.quilos <> m.quilos",
      },
      {
        why: "trata não anotado como zero",
        swap: [
          [
            "WHERE m.quilos IS DISTINCT FROM a.quilos",
            "WHERE COALESCE(m.quilos, 0) <> COALESCE(a.quilos, 0)",
          ],
        ],
      },
      {
        why: "decide pelo peso e chama o não anotado de sumido",
        answer:
          "SELECT COALESCE(a.tambor, m.tambor), CASE WHEN m.quilos IS NULL THEN 'sumiu' WHEN a.quilos IS NULL THEN 'apareceu' ELSE 'mudou' END FROM contagem_abril a FULL JOIN contagem_maio m ON m.tambor = a.tambor WHERE a.quilos IS DISTINCT FROM m.quilos",
      },
      {
        why: "só olha a partir de abril",
        answer:
          "SELECT a.tambor, CASE WHEN m.tambor IS NULL THEN 'sumiu' ELSE 'mudou' END FROM contagem_abril a LEFT JOIN contagem_maio m ON m.tambor = a.tambor WHERE a.quilos IS DISTINCT FROM m.quilos",
      },
      {
        why: "copiou à mão",
        answer: "VALUES ('T02', 'sumiu'), ('T03', 'mudou'), ('T05', 'apareceu')",
      },
    ],
  },
  "a-do-meio-discorda": {
    accept: [{ answer: ["6"] }],
    reject: [
      { why: "culpou o filtro da florada, que está certo", answer: ["7"] },
      { why: "culpou o `EXISTS`", answer: ["5"] },
    ],
  },
  "sete-perguntas-duas-visitas": {
    accept: [{ answer: "7\n4\n2\n1\n0\n2\n2" }],
    reject: [
      { why: "tirou o vazio da união e da interseção", answer: "5\n3\n1\n1\n0\n2\n2" },
      { why: "achou que o `NOT IN` ignora o vazio", answer: "7\n4\n2\n1\n2\n2\n2" },
      { why: "contou duas vezes o apiário com duas visitas", answer: "7\n4\n2\n1\n0\n2\n3" },
    ],
  },
};
