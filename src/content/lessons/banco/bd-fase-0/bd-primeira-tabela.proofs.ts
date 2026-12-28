import type { LessonProofs } from "../../proofs";

const COLUNAS = "(id, apicultor, florada, quilos, umidade, recebido_em, pago)";
const TRES = "(3, 'Maria Alves', 'angico', 25, 20.6, '2026-03-09', false)";
const LINHAS =
  "(1,'Zefa','angico',42.5,'2026-03-02'),(2,'Nonato','marmeleiro',30,'2026-03-02'),(3,'Zefa','angico',18,'2026-03-09')";

export const proofs: LessonProofs = {
  "nomes-que-dao-trabalho": {
    accept: [{ answer: ["6", "2", "4"] }],
    reject: [
      { why: "só viu o que o banco recusa", answer: ["2", "6"] },
      { why: "implicou com nome comprido", answer: ["2", "4", "5", "6"] },
    ],
  },
  "o-zero-que-ninguem-mediu": {
    accept: [{ answer: "11,4" }, { answer: "11.4%" }],
    reject: [
      { why: "tratou o zero como vazio", answer: "19" },
      { why: "deu a soma", answer: "57" },
      { why: "dividiu por quatro", answer: "14,25" },
    ],
  },
  "as-regras-da-visita": {
    accept: [
      { answer: ["primary key", "not null", "DATE", "integer", "numeric(4, 1)", "bool"] },
      { answer: ["PRIMARY KEY NOT NULL", "NOT NULL", "date", "INT", "DECIMAL(4,1)", "BOOLEAN"] },
    ],
    reject: [
      {
        why: "guardou o dia como texto",
        answer: ["PRIMARY KEY", "NOT NULL", "text", "int", "numeric(4,1)", "boolean"],
      },
      {
        why: "contou só os algarismos antes do ponto",
        answer: ["PRIMARY KEY", "NOT NULL", "date", "int", "numeric(3,1)", "boolean"],
      },
      {
        why: "inteiro perde a casa decimal dos quilos",
        answer: ["PRIMARY KEY", "NOT NULL", "date", "int", "int", "boolean"],
      },
      {
        why: "a primeira só diz obrigatório, e o id poderia repetir",
        answer: ["NOT NULL", "NOT NULL", "date", "int", "numeric(4,1)", "boolean"],
      },
    ],
  },
  "dois-recebimentos-de-segunda": {
    accept: [
      {
        // Dois comandos, colunas em outra ordem, sem citar a umidade no segundo.
        answer: `INSERT INTO recebimento (apicultor, id, quilos, florada, umidade, pago, recebido_em) VALUES ('Maria Alves', 3, 25.0, 'angico', 20.6, false, '2026-03-09'); INSERT INTO recebimento (id, apicultor, florada, quilos, recebido_em, pago) VALUES (4, 'Zefa', 'angico', 18, '2026-03-09', 1);`,
      },
      {
        answer: `INSERT INTO recebimento VALUES ${TRES}, (4, 'Zefa', 'angico', 18.0, null, '2026-03-09', TRUE)`,
      },
    ],
    reject: [
      { why: "gravou zero onde ninguém mediu", swap: [["18, NULL", "18, 0"]] },
      { why: "gravou texto vazio onde ninguém mediu", swap: [["18, NULL", "18, ''"]] },
      { why: "escreveu a palavra entre aspas", swap: [["18, NULL", "18, 'NULL'"]] },
      {
        why: "esqueceu o recebimento 3",
        answer: `INSERT INTO recebimento ${COLUNAS} VALUES (4, 'Zefa', 'angico', 18, NULL, '2026-03-09', true)`,
      },
      { why: "umidade com vírgula, em texto", swap: [["20.6", "'20,6'"]] },
      { why: "dia no formato brasileiro", swap: [["20.6, '2026-03-09'", "20.6, '09/03/2026'"]] },
      { why: "trocou quem foi pago", swap: [["false", "true"]] },
      {
        why: "apagou as linhas antigas para gravar as novas",
        answer: `DELETE FROM recebimento; INSERT INTO recebimento ${COLUNAS} VALUES ${TRES}, (4, 'Zefa', 'angico', 18, NULL, '2026-03-09', true)`,
      },
    ],
  },
  "quem-ficou-gravado": {
    accept: [{ answer: "1\n4\n" }],
    reject: [
      { why: "achou que a linha boa do comando entra sozinha", answer: "1\n2\n4" },
      { why: "achou que o zero é recusado", answer: "1" },
      { why: "achou que o vazio entra", answer: "1\n3\n4" },
      { why: "achou que tudo entra", answer: "1\n2\n3\n4" },
    ],
  },
  "caderno-vira-tabela": {
    accept: [
      {
        // Chave declarada no fim, tipos com outro nome.
        answer: `CREATE TABLE colheita (id INT, apicultor VARCHAR(80) NOT NULL, florada VARCHAR(40) NOT NULL, quilos DECIMAL(8,2) NOT NULL, colhida_em DATE NOT NULL, PRIMARY KEY (id)); INSERT INTO colheita VALUES (1,'Zefa','angico',42.5,'2026-03-02'); INSERT INTO colheita VALUES (2,'Nonato','marmeleiro',30,'2026-03-02'); INSERT INTO colheita VALUES (3,'Zefa','angico',18,'2026-03-09');`,
      },
      {
        // Uma regra a mais, e o INSERT com as colunas em outra ordem.
        answer:
          "CREATE TABLE IF NOT EXISTS colheita (id INTEGER PRIMARY KEY, apicultor TEXT NOT NULL, florada TEXT NOT NULL, quilos REAL NOT NULL CHECK (quilos > 0), colhida_em TEXT NOT NULL); INSERT INTO colheita (colhida_em, quilos, florada, apicultor, id) VALUES ('2026-03-02',42.5,'angico','Zefa',1),('2026-03-02',30.0,'marmeleiro','Nonato',2),('2026-03-09',18.0,'angico','Zefa',3);",
      },
      {
        // O modo rigoroso mostrado na aula.
        answer: `CREATE TABLE colheita (id int PRIMARY KEY, apicultor text NOT NULL, florada text NOT NULL, quilos real NOT NULL, colhida_em text NOT NULL) STRICT; INSERT INTO colheita VALUES ${LINHAS};`,
      },
      {
        // SQL em maiúsculas: o banco não distingue.
        answer: `CREATE TABLE COLHEITA (ID INT PRIMARY KEY, APICULTOR TEXT NOT NULL, FLORADA TEXT NOT NULL, QUILOS NUMERIC (6, 1) NOT NULL, COLHIDA_EM DATE NOT NULL); INSERT INTO COLHEITA VALUES ${LINHAS};`,
      },
    ],
    reject: [
      { why: "a data pode ficar vazia", swap: [["colhida_em date NOT NULL", "colhida_em date"]] },
      { why: "o nome pode ficar vazio", swap: [["apicultor text NOT NULL", "apicultor text"]] },
      { why: "sem chave primária", swap: [["id int PRIMARY KEY", "id int NOT NULL"]] },
      { why: "`UNIQUE` no lugar da chave", swap: [["id int PRIMARY KEY", "id int UNIQUE"]] },
      { why: "quilos inteiros", swap: [["numeric(6,1)", "int"]] },
      { why: "`numeric` sem as casas: 42.5 vira 43", swap: [["numeric(6,1)", "numeric(6)"]] },
      { why: "`numeric` com zero casas", swap: [["numeric(6,1)", "numeric(6, 0)"]] },
      {
        why: "quilos em texto com vírgula",
        swap: [
          ["quilos numeric(6,1)", "quilos text"],
          ["42.5", "'42,5'"],
        ],
      },
      {
        why: "colunas em outra ordem",
        swap: [
          [
            "  florada text NOT NULL,\n  quilos numeric(6,1) NOT NULL,",
            "  quilos numeric(6,1) NOT NULL,\n  florada text NOT NULL,",
          ],
        ],
      },
      {
        why: "faltou uma linha do caderno",
        swap: [["'2026-03-02'),\n  (3, 'Zefa', 'angico', 18, '2026-03-09')", "'2026-03-02')"]],
      },
      { why: "dia no formato brasileiro", swap: [["'2026-03-09'", "'09/03/2026'"]] },
    ],
  },
};
