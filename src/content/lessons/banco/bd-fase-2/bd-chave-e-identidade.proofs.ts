import type { LessonProofs } from "../../proofs";

const MOVIMENTO =
  "CREATE TABLE movimento (id INTEGER PRIMARY KEY, tambor_id INTEGER NOT NULL REFERENCES tambor(id));";

export const proofs: LessonProofs = {
  "a-chave-com-furo": {
    accept: [{ answer: ["4", "10"] }],
    reject: [
      { why: "culpou a regra, que está certa", answer: ["6", "10"] },
      { why: "não viu a referência pelo número do papel", answer: ["4"] },
    ],
  },
  "quais-tambores-entraram": {
    accept: [{ answer: "a\nc\nd\ne\nf" }],
    reject: [
      { why: "achou que vazio repete vazio", answer: "a\nc\nd\ne" },
      { why: "achou que o número é único sozinho", answer: "a" },
      { why: "achou que o vazio é recusado", answer: "a\nc\nd" },
    ],
  },
  "o-numero-que-recomeca": {
    accept: [
      {
        answer:
          "CREATE TABLE tambor (id INTEGER PRIMARY KEY, numero INTEGER NOT NULL, entreposto TEXT NOT NULL, safra INTEGER NOT NULL); CREATE UNIQUE INDEX tambor_pintado ON tambor (safra, entreposto, numero); CREATE TABLE movimento (id INTEGER PRIMARY KEY, tambor_id INTEGER NOT NULL REFERENCES tambor);",
      },
      {
        answer:
          "CREATE TABLE tambor (id INT NOT NULL, entreposto VARCHAR(40) NOT NULL, safra INT NOT NULL, numero INT NOT NULL, CONSTRAINT tambor_pk PRIMARY KEY (id), CONSTRAINT tambor_pintado UNIQUE (numero, safra, entreposto)); CREATE TABLE movimento (id INT PRIMARY KEY, tambor_id INT NOT NULL, CONSTRAINT mov_tambor FOREIGN KEY (tambor_id) REFERENCES tambor (id));",
      },
    ],
    reject: [
      {
        why: "só o id",
        swap: [
          [
            "numero INTEGER NOT NULL,\n  UNIQUE (entreposto, safra, numero)",
            "numero INTEGER NOT NULL",
          ],
        ],
      },
      {
        why: "número único em tudo",
        answer: `CREATE TABLE tambor (id INTEGER PRIMARY KEY, entreposto TEXT NOT NULL, safra INTEGER NOT NULL, numero INTEGER NOT NULL UNIQUE); ${MOVIMENTO}`,
      },
      {
        why: "esqueceu o entreposto",
        swap: [["UNIQUE (entreposto, safra, numero)", "UNIQUE (safra, numero)"]],
      },
      { why: "a safra aceita vazio", swap: [["safra INTEGER NOT NULL", "safra INTEGER"]] },
      {
        why: "movimento sem referência",
        swap: [["tambor_id INTEGER NOT NULL REFERENCES tambor(id)", "tambor_id INTEGER NOT NULL"]],
      },
      { why: "movimento sem tambor", swap: [["tambor_id INTEGER NOT NULL", "tambor_id INTEGER"]] },
    ],
  },
  "o-recibo-que-pulou": {
    accept: [{ answer: "1\n4\n5" }],
    reject: [
      { why: "achou que a fila volta atrás", answer: "1\n2\n3" },
      { why: "esqueceu o número da linha recusada", answer: "1\n3\n4" },
    ],
  },
  "o-peso-das-referencias": {
    accept: [{ answer: "72" }],
    reject: [
      { why: "contou uma referência só", answer: "24" },
      { why: "contou os 16 bytes inteiros", answer: "96" },
    ],
  },
  "josefa-virou-zefa": {
    accept: [
      {
        // Monta o resultado à parte, apaga e regrava.
        answer:
          "BEGIN; CREATE TEMP TABLE juntas AS SELECT apiario_id, sum(parte) AS parte FROM cuidado WHERE apicultor_id IN (1, 6) GROUP BY apiario_id; DELETE FROM cuidado WHERE apicultor_id IN (1, 6); INSERT INTO cuidado (apiario_id, apicultor_id, parte) SELECT apiario_id, 1, parte FROM juntas; UPDATE entrega SET apicultor_id = 1 WHERE apicultor_id = 6; INSERT INTO fusao VALUES (6, 1); DELETE FROM apicultor WHERE id = 6; COMMIT;",
      },
      {
        answer:
          "BEGIN; INSERT INTO cuidado (apiario_id, apicultor_id, parte) SELECT apiario_id, 1, parte FROM cuidado WHERE apicultor_id = 6 ON CONFLICT (apiario_id, apicultor_id) DO UPDATE SET parte = cuidado.parte + excluded.parte; DELETE FROM cuidado WHERE apicultor_id = 6; UPDATE entrega SET apicultor_id = 1 WHERE apicultor_id = 6; DELETE FROM apicultor WHERE id = 6; INSERT INTO fusao (novo, antigo) VALUES (1, 6); COMMIT;",
      },
      {
        answer:
          "UPDATE cuidado SET parte = parte + coalesce((SELECT c.parte FROM cuidado c WHERE c.apicultor_id = 6 AND c.apiario_id = cuidado.apiario_id), 0) WHERE apicultor_id = 1; DELETE FROM cuidado WHERE apicultor_id = 6 AND EXISTS (SELECT 1 FROM cuidado z WHERE z.apicultor_id = 1 AND z.apiario_id = cuidado.apiario_id); UPDATE cuidado SET apicultor_id = 1 WHERE apicultor_id = 6; UPDATE entrega SET apicultor_id = 1 WHERE apicultor_id = 6; INSERT INTO fusao VALUES (6, 1); DELETE FROM apicultor WHERE id = 6;",
      },
    ],
    reject: [
      {
        why: "apaga a parte do 6 sem somar",
        answer:
          "BEGIN; UPDATE entrega SET apicultor_id = 1 WHERE apicultor_id = 6; DELETE FROM cuidado WHERE apicultor_id = 6 AND apiario_id IN (SELECT apiario_id FROM cuidado WHERE apicultor_id = 1); UPDATE cuidado SET apicultor_id = 1 WHERE apicultor_id = 6; INSERT INTO fusao VALUES (6, 1); DELETE FROM apicultor WHERE id = 6; COMMIT;",
      },
      {
        why: "apaga todos os cuidados do 6",
        swap: [
          [
            "DELETE FROM cuidado\nWHERE apicultor_id = 6\n  AND apiario_id IN (SELECT apiario_id FROM cuidado WHERE apicultor_id = 1);",
            "DELETE FROM cuidado WHERE apicultor_id = 6;",
          ],
        ],
      },
      {
        why: "contou com os números de agora",
        answer:
          "BEGIN; UPDATE entrega SET apicultor_id = 1 WHERE apicultor_id = 6; UPDATE cuidado SET parte = 80 WHERE apiario_id = 11 AND apicultor_id = 1; DELETE FROM cuidado WHERE apiario_id = 11 AND apicultor_id = 6; UPDATE cuidado SET apicultor_id = 1 WHERE apicultor_id = 6 AND apiario_id = 12; INSERT INTO fusao VALUES (6, 1); DELETE FROM apicultor WHERE id = 6; COMMIT;",
      },
      {
        why: "não registrou a fusão",
        swap: [["INSERT INTO fusao (antigo, novo) VALUES (6, 1);\n", ""]],
      },
      { why: "registrou ao contrário", swap: [["VALUES (6, 1)", "VALUES (1, 6)"]] },
      { why: "deixou o cadastro 6", swap: [["DELETE FROM apicultor WHERE id = 6;\n", ""]] },
      { why: "terminou com `ROLLBACK`", swap: [["COMMIT;", "ROLLBACK;"]] },
    ],
  },
};
