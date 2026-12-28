import type { LessonProofs } from "../../proofs";

const GENTE = "INSERT INTO apicultor VALUES";
const MEL = "INSERT INTO entrega VALUES";

export const proofs: LessonProofs = {
  "as-linhas-que-derrubam": {
    accept: [
      {
        // Duas homônimas sem entrega nenhuma: poucas linhas, e o grupo por nome perde uma.
        answer: `${GENTE} (7, 'Ana'), (8, 'Ana'), (9, 'Rui'); ${MEL} (1, 9, 5), (2, 9, 5), (3, 9, NULL);`,
      },
      {
        answer: `${GENTE} (1, 'Zefa'), (2, 'Zefa'), (3, 'Dito'); ${MEL} (10, 1, 12.5), (11, 1, 12.5), (12, 2, NULL); SELECT * FROM certo;`,
      },
      {
        // As duas Anas dão a mesma linha em `certo`: só o sentido contrário do `EXCEPT` acusa.
        answer: `${GENTE} (1, 'Ana'), (2, 'Ana'), (3, 'Rui'); ${MEL} (1, 1, 20), (2, 1, 20), (3, 1, NULL), (4, 2, 10), (5, 2, 30), (6, 2, NULL);`,
      },
    ],
    reject: [
      {
        why: "não há homônimos",
        answer: `${GENTE} (1, 'Zefa'), (4, 'Dito'); ${MEL} (1, 1, 20), (2, 1, 20), (3, 1, NULL);`,
      },
      { why: "todo mundo entregou", swap: [["(5, 3, 30)", "(5, 3, 30), (6, 4, 8)"]] },
      { why: "nenhuma entrega sem peso", swap: [["(3, 1, NULL)", "(3, 1, 7)"]] },
      { why: "nenhum peso repetido na mesma pessoa", swap: [["(2, 1, 20)", "(2, 1, 21)"]] },
      {
        why: "passou de dez linhas",
        swap: [["(4, 'Dito')", "(4, 'Dito'), (5, 'Iraci'), (6, 'Rui')"]],
      },
    ],
  },
  "o-que-o-total-escondeu": {
    accept: [{ answer: "32" }],
    reject: [
      { why: "deu a diferença dos totais", answer: "2" },
      { why: "contou a troca uma vez só", answer: "17" },
    ],
  },
  "quem-volta-na-lista": {
    accept: [{ answer: "3\n4\n5" }],
    reject: [
      { why: "tratou vazio contra zero como igual", answer: "3\n5" },
      { why: "tratou dois vazios como diferentes", answer: "3\n4\n5\n6" },
      { why: "perdeu quem só existe no relatório", answer: "3\n4" },
    ],
  },
  "tres-perguntas-a-planilha": {
    accept: [
      {
        answer:
          "SELECT DISTINCT recibo, 'repetido' FROM planilha p WHERE EXISTS (SELECT 1 FROM planilha q WHERE q.recibo = p.recibo AND q.linha <> p.linha) UNION ALL SELECT DISTINCT recibo, 'sem cadastro' FROM planilha p WHERE apicultor_id IS NOT NULL AND NOT EXISTS (SELECT 1 FROM apicultor a WHERE a.id = p.apicultor_id) UNION ALL SELECT DISTINCT recibo, 'falta dado' FROM planilha WHERE quilos IS NULL OR apicultor_id IS NULL ORDER BY 1",
      },
      {
        answer:
          "SELECT recibo, 'sem cadastro' FROM planilha WHERE apicultor_id NOT IN (SELECT id FROM apicultor) UNION SELECT recibo, 'falta dado' FROM planilha WHERE quilos + apicultor_id IS NULL UNION SELECT recibo, 'repetido' FROM planilha GROUP BY recibo HAVING count(linha) >= 2",
      },
    ],
    reject: [
      {
        why: "chama de sem cadastro o recibo sem apicultor anotado",
        swap: [[" AND p.apicultor_id IS NOT NULL", ""]],
      },
      {
        why: "repete o mesmo par de recibo e problema",
        answer:
          "SELECT recibo, 'repetido' FROM planilha GROUP BY recibo HAVING count(*) > 1 UNION ALL SELECT p.recibo, 'sem cadastro' FROM planilha p LEFT JOIN apicultor a ON a.id = p.apicultor_id WHERE a.id IS NULL AND p.apicultor_id IS NOT NULL UNION ALL SELECT recibo, 'falta dado' FROM planilha WHERE quilos IS NULL OR apicultor_id IS NULL",
      },
      {
        why: "só vê repetição quando a linha inteira é igual",
        swap: [["GROUP BY recibo", "GROUP BY recibo, apicultor_id, quilos"]],
      },
      {
        why: "só procura peso vazio",
        swap: [["quilos IS NULL OR apicultor_id IS NULL", "quilos IS NULL"]],
      },
      {
        why: "um problema por recibo, escolhido pelo `CASE`",
        answer:
          "SELECT DISTINCT p.recibo, CASE WHEN (SELECT count(*) FROM planilha q WHERE q.recibo = p.recibo) > 1 THEN 'repetido' WHEN p.quilos IS NULL OR p.apicultor_id IS NULL THEN 'falta dado' ELSE 'sem cadastro' END FROM planilha p LEFT JOIN apicultor a ON a.id = p.apicultor_id WHERE a.id IS NULL OR p.quilos IS NULL OR (SELECT count(*) FROM planilha q WHERE q.recibo = p.recibo) > 1",
      },
      {
        why: "trata zero quilo como falta",
        swap: [
          [
            "quilos IS NULL OR apicultor_id IS NULL",
            "coalesce(quilos, 0) = 0 OR apicultor_id IS NULL",
          ],
        ],
      },
      {
        why: "copiou à mão",
        answer:
          "VALUES ('R-11', 'repetido'), ('R-13', 'sem cadastro'), ('R-14', 'falta dado'), ('R-15', 'falta dado')",
      },
    ],
  },
  "a-conferencia-surda": {
    accept: [{ answer: ["9", "10"] }],
    reject: [
      { why: "viu só a junção", answer: ["9"] },
      { why: "viu só a comparação", answer: ["10"] },
      { why: "culpou o filtro dos sem dono, que é de propósito", answer: ["4", "9", "10"] },
    ],
  },
  "a-pergunta-da-presidente": {
    accept: [
      {
        answer:
          "A diferença é de 12 quilos, e já sabíamos dela. Um recibo chegou sem dizer de quem era o mel. Assim que descobrirmos, os 12 quilos entram.",
      },
      {
        answer:
          "São 12 quilos de um recibo sem o nome do apicultor. Basta alguém dizer de quem é para entrar.",
      },
      {
        answer:
          "Os dois estão certos. Faltam 12 quilos no relatório porque um recibo não tem o nome do apicultor. Já sabíamos disso. Quando acharmos o dono, eu incluo e aviso.",
      },
      {
        answer:
          "Presidente, a diferença de doze quilos é uma entrega sem dono anotado. Não posso pagar mel de ninguém, então ela ficou separada. Vou perguntar no balcão quem trouxe e depois o total sobe para 147,5.",
      },
      {
        answer:
          "A sua conta inclui um recibo de 12,0 kg que deixei fora de propósito: o campo do apicultor veio em branco. Se alguém lembrar quem deixou esse mel no dia 12 de março, ele entra na folha.",
      },
      {
        answer:
          "São 12 quilos de diferença, já conhecida. Um recibo veio sem assinatura e ninguém sabe de quem é o mel. Entra na conta quando o entregador for identificado.",
      },
      {
        answer:
          "Os dois números estão certos. Os 12 kg que faltam são de uma carga anônima. Assim que alguém reconhecer a carga, ela entra no relatório.",
      },
      {
        answer:
          "Faltam 12 quilos porque não sabemos quem trouxe um dos tambores. Preciso do nome dessa pessoa para poder pagar e incluir.",
      },
    ],
    reject: [
      {
        why: "não sabe explicar a diferença",
        answer:
          "A diferença é de 12 quilos. Ninguém sabe de onde ela veio. Assim que eu descobrir, corrijo o relatório.",
      },
      {
        why: "diz que a causa não foi identificada",
        answer:
          "A diferença é de 12 quilos, e a causa ainda não foi identificada. Quando eu descobrir, aviso.",
      },
      {
        why: "não diz por que ficou de fora",
        answer:
          "O relatório está certo. A diferença é de 12 quilos e já é conhecida. Quando for possível, ela será incluída.",
      },
      {
        why: "não diz o tamanho da diferença",
        answer:
          "Há um recibo sem o nome do apicultor, por isso os números não batem. Assim que descobrirmos quem é, ele entra.",
      },
      {
        why: "não diz o que falta",
        answer: "A diferença é de 12 quilos, de uma entrega sem dono. O relatório está certo.",
      },
      {
        why: "colou o enunciado",
        answer:
          "Deu 147,5 quilos. O seu relatório diz 135,5. Qual dos dois está errado? De quantos quilos é a diferença, e que ela é conhecida; por que essa parte ficou de fora; o que precisa acontecer para ela entrar.",
      },
    ],
  },
  "a-prova-do-relatorio": {
    accept: [
      {
        answer:
          "SELECT r.apicultor, r.quilos, t.q FROM relatorio r LEFT JOIN (SELECT apicultor, SUM(quilos) q FROM entrega GROUP BY 1) t ON t.apicultor = r.apicultor WHERE r.quilos IS NULL OR t.q IS NULL OR t.q <> r.quilos UNION ALL SELECT e.apicultor, NULL, SUM(e.quilos) FROM entrega e WHERE NOT EXISTS (SELECT 1 FROM relatorio r WHERE r.apicultor = e.apicultor) GROUP BY e.apicultor",
      },
      {
        answer:
          "SELECT apicultor, SUM(r), SUM(e) FROM (SELECT apicultor, quilos AS r, NULL AS e FROM relatorio UNION ALL SELECT apicultor, NULL, quilos FROM entrega) GROUP BY apicultor HAVING SUM(r) IS NOT SUM(e)",
      },
      {
        answer:
          "SELECT apicultor, r.quilos, c.quilos FROM relatorio r FULL JOIN (SELECT apicultor, sum(quilos) AS quilos FROM entrega GROUP BY apicultor) c USING (apicultor) WHERE r.quilos IS DISTINCT FROM c.quilos ORDER BY apicultor",
      },
    ],
    reject: [
      { why: "nunca acusa", answer: "SELECT apicultor, quilos, quilos FROM relatorio WHERE 1 = 0" },
      {
        why: "olha só o total geral",
        answer:
          "SELECT 'total', (SELECT SUM(quilos) FROM relatorio), (SELECT SUM(quilos) FROM entrega) WHERE (SELECT SUM(quilos) FROM relatorio) <> (SELECT SUM(quilos) FROM entrega)",
      },
      { why: "junção comum perde quem falta", swap: [["FULL JOIN", "JOIN"]] },
      {
        why: "só parte do relatório, e perde quem não está nele",
        swap: [["FULL JOIN", "LEFT JOIN"]],
      },
      {
        why: "troca o vazio por zero, e quem tem 0 no relatório sem nenhuma entrega passa por certo",
        swap: [
          ["r.quilos IS DISTINCT FROM c.quilos", "coalesce(r.quilos, 0) <> coalesce(c.quilos, 0)"],
        ],
      },
      {
        why: "`DISTINCT` apaga a entrega de peso igual",
        swap: [["sum(quilos)", "sum(DISTINCT quilos)"]],
      },
      { why: "`<>` não vê o vazio", swap: [["IS DISTINCT FROM", "<>"]] },
      {
        why: "quem falta no relatório sai sem nome",
        swap: [["coalesce(r.apicultor, c.apicultor)", "r.apicultor"]],
      },
      {
        why: "compara entrega por entrega, sem somar",
        answer:
          "SELECT r.apicultor, r.quilos, e.quilos FROM relatorio r JOIN entrega e ON e.apicultor = r.apicultor WHERE r.quilos <> e.quilos",
      },
    ],
  },
};
