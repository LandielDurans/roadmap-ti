import type { LessonProofs } from "../../proofs";

const TABELAS =
  "CREATE TABLE apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL); CREATE TABLE colmeia (id INTEGER PRIMARY KEY, apiario_id INTEGER NOT NULL REFERENCES apiario(id));";
const DADOS =
  "INSERT INTO apiario VALUES (1, 'Serra'), (2, 'Brejo'); INSERT INTO colmeia VALUES (1, 1), (2, 1), (3, 2);";

export const proofs: LessonProofs = {
  "faltou-um-sinal": {
    accept: [{ answer: ["1"] }],
    reject: [
      { why: "culpou a linha que a mensagem mostra", answer: ["4"] },
      { why: "culpou o comando do psql", answer: ["2"] },
      { why: "marcou a mensagem", answer: ["5"] },
    ],
  },
  "de-quem-e-a-entrega-1234": {
    accept: [{ answer: "35" }],
    reject: [
      { why: "esqueceu o 1 da conta", answer: "34" },
      { why: "somou antes de tirar o resto e deu outro número", answer: "36" },
      { why: "deu quantas vezes 200 cabe", answer: "6" },
    ],
  },
  "entregas-de-mentira": {
    accept: [
      {
        answer:
          "INSERT INTO entrega SELECT numero.n, (n % 3) + 1, 10.0 + 0.1 * n FROM numero ORDER BY n",
      },
      {
        // Recursão no lugar da tabela não serve ao terceiro teste; um filtro inofensivo serve.
        answer:
          "INSERT INTO entrega (apicultor_id, quilos, id) SELECT 1 + n % 3, (100 + n) / 10.0, n FROM numero WHERE n > 0",
      },
    ],
    reject: [
      { why: "divisão entre inteiros", swap: [["10.0", "10"]] },
      { why: "todas de Zefa", swap: [["1 + n % 3", "1"]] },
      { why: "o dono começa um depois do pedido", swap: [["1 + n % 3", "1 + (n + 1) % 3"]] },
      {
        why: "linhas escritas uma a uma",
        answer:
          "INSERT INTO entrega VALUES (1,2,10.1),(2,3,10.2),(3,1,10.3),(4,2,10.4),(5,3,10.5),(6,1,10.6),(7,2,10.7),(8,3,10.8),(9,1,10.9),(10,2,11),(11,3,11.1),(12,1,11.2)",
      },
      { why: "parou no doze", swap: [["FROM numero", "FROM numero WHERE n <= 12"]] },
    ],
  },
  "a-primeira-versao": {
    accept: [{ answer: ["init", "./mel.sql", "commit"] }],
    reject: [
      { why: "pôs o contêiner no lugar do arquivo", answer: ["init", "mel-pg", "commit"] },
      { why: "trocou gravar por enviar", answer: ["init", "mel.sql", "push"] },
    ],
  },
  "banco-que-se-refaz": {
    accept: [
      {
        // Desliga a conferência, apaga na outra ordem e religa.
        answer:
          "PRAGMA foreign_keys = OFF; DROP TABLE IF EXISTS apiario; DROP TABLE IF EXISTS colmeia; PRAGMA foreign_keys = ON; CREATE TABLE apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL); CREATE TABLE colmeia (id INTEGER PRIMARY KEY, apiario_id INTEGER NOT NULL, FOREIGN KEY (apiario_id) REFERENCES apiario(id)); INSERT INTO apiario (id, nome) VALUES (1, 'Serra'); INSERT INTO apiario (id, nome) VALUES (2, 'Brejo'); INSERT INTO colmeia SELECT 1, 1 UNION ALL SELECT 2, 1 UNION ALL SELECT 3, 2;",
      },
      {
        // Tudo numa transação, com os tipos do PostgreSQL.
        answer:
          "BEGIN; DROP TABLE IF EXISTS colmeia; DROP TABLE IF EXISTS apiario; CREATE TABLE apiario (id int PRIMARY KEY, nome varchar(60) NOT NULL); CREATE TABLE colmeia (id int PRIMARY KEY, apiario_id int NOT NULL REFERENCES apiario); INSERT INTO apiario VALUES (1, 'Serra'), (2, 'Brejo'); INSERT INTO colmeia VALUES (1, 1), (2, 1), (3, 2); COMMIT;",
      },
      {
        // SQL em maiúsculas: para o banco, `APIARIO` e `apiario` são a mesma tabela.
        answer: `DROP TABLE IF EXISTS COLMEIA; DROP TABLE IF EXISTS APIARIO; ${TABELAS.toUpperCase()} ${DADOS}`,
      },
    ],
    reject: [
      {
        why: "conserva a versão velha e ignora o repetido",
        answer: `${TABELAS.replaceAll("CREATE TABLE", "CREATE TABLE IF NOT EXISTS")} ${DADOS.replaceAll("INSERT INTO", "INSERT OR IGNORE INTO")}`,
      },
      {
        why: "apaga o apiário antes da colmeia que aponta para ele",
        answer: `DROP TABLE IF EXISTS apiario; DROP TABLE IF EXISTS colmeia; ${TABELAS} ${DADOS}`,
      },
      {
        why: "abriu a transação e não confirmou",
        answer: `BEGIN; DROP TABLE IF EXISTS colmeia; DROP TABLE IF EXISTS apiario; ${TABELAS} ${DADOS}`,
      },
      { why: "esqueceu a referência", swap: [[" REFERENCES apiario(id)", ""]] },
      {
        why: "colmeia sem apiário é aceita",
        swap: [["apiario_id INTEGER NOT NULL", "apiario_id INTEGER"]],
      },
      { why: "apiário sem nome é aceito", swap: [["nome TEXT NOT NULL", "nome TEXT"]] },
      {
        why: "colmeia sem chave primária",
        swap: [["id INTEGER PRIMARY KEY,\n  apiario_id", "id INTEGER,\n  apiario_id"]],
      },
      {
        why: "`UNIQUE` no lugar da chave primária",
        swap: [["id INTEGER PRIMARY KEY,\n  nome", "id INTEGER UNIQUE,\n  nome"]],
      },
      {
        why: "apagou a tabela dos outros",
        swap: [
          [
            "DROP TABLE IF EXISTS colmeia;",
            "DROP TABLE IF EXISTS anotacao; DROP TABLE IF EXISTS colmeia;",
          ],
        ],
      },
      {
        why: "esvazia as tabelas velhas e mantém as colunas velhas",
        answer: `CREATE TABLE IF NOT EXISTS apiario (id INTEGER PRIMARY KEY, nome TEXT NOT NULL); CREATE TABLE IF NOT EXISTS colmeia (id INTEGER PRIMARY KEY, apiario_id INTEGER NOT NULL REFERENCES apiario(id)); DELETE FROM colmeia; DELETE FROM apiario; ${DADOS}`,
      },
    ],
  },
};
