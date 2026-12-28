import type { LessonProofs } from "../../proofs";

export const proofs: LessonProofs = {
  "quanto-e-quarenta": {
    accept: [{ answer: ["5", "8"] }],
    reject: [
      { why: "contagem não precisa de unidade", answer: ["5", "8", "9"] },
      { why: "esqueceu a carga", answer: ["5"] },
    ],
  },
  "o-maior-que-cabe": {
    accept: [{ answer: "999,99" }, { answer: "999.99" }],
    reject: [
      { why: "leu cinco antes da vírgula", answer: "99999,99" },
      { why: "esqueceu as casas", answer: "999" },
    ],
  },
  "a-mesma-conta-em-dois-tipos": {
    accept: [{ answer: "t\nf\n5\n4" }],
    reject: [
      { why: "trocou as duas famílias", answer: "f\nt\n4\n5" },
      { why: "achou que os dois arredondam igual", answer: "t\nf\n5\n5" },
    ],
  },
  "centavo-que-nao-some": {
    accept: [
      {
        answer:
          "SELECT pagamento_id, ordem, (total_centavos + partes - ordem) / partes FROM cota JOIN pagamento ON pagamento.id = cota.pagamento_id ORDER BY 1, 2",
      },
      {
        answer:
          "SELECT c.pagamento_id, c.ordem, p.total_centavos / p.partes + (c.ordem <= p.total_centavos - p.total_centavos / p.partes * p.partes) FROM pagamento p, cota c WHERE p.id = c.pagamento_id",
      },
    ],
    reject: [
      {
        why: "arredonda cada um",
        answer:
          "SELECT c.pagamento_id, c.ordem, ROUND(p.total_centavos * 1.0 / p.partes) FROM cota c JOIN pagamento p ON p.id = c.pagamento_id",
      },
      {
        why: "joga a sobra fora",
        answer:
          "SELECT c.pagamento_id, c.ordem, p.total_centavos / p.partes FROM cota c JOIN pagamento p ON p.id = c.pagamento_id",
      },
      {
        why: "a primeira leva toda a sobra",
        answer:
          "SELECT c.pagamento_id, c.ordem, p.total_centavos / p.partes + CASE WHEN c.ordem = 1 THEN p.total_centavos % p.partes ELSE 0 END FROM cota c JOIN pagamento p ON p.id = c.pagamento_id",
      },
      {
        why: "arredonda para cima",
        answer:
          "SELECT c.pagamento_id, c.ordem, (p.total_centavos + p.partes - 1) / p.partes FROM cota c JOIN pagamento p ON p.id = c.pagamento_id",
      },
      {
        why: "copiou à mão",
        answer: "VALUES (1, 1, 3334), (1, 2, 3333), (1, 3, 3333), (2, 1, 450), (2, 2, 450)",
      },
    ],
  },
  "sem-vend-ponto": {
    accept: [
      {
        answer:
          "CREATE TABLE situacao (nome TEXT PRIMARY KEY); INSERT INTO situacao VALUES ('cheio'), ('analisado'), ('vendido'); CREATE TABLE tambor (id INTEGER PRIMARY KEY, situacao TEXT NOT NULL REFERENCES situacao(nome));",
      },
      {
        answer:
          "CREATE TABLE tambor (situacao VARCHAR(20) NOT NULL, id INT, PRIMARY KEY (id), CONSTRAINT situacao_valida CHECK (situacao = 'cheio' OR situacao = 'vendido' OR situacao = 'analisado'));",
      },
    ],
    reject: [
      { why: "aceita vazio", swap: [["TEXT NOT NULL", "TEXT"]] },
      { why: "tabela sem chave primária", swap: [["id INT PRIMARY KEY", "id INT"]] },
      {
        why: "só limita o tamanho",
        swap: [
          [
            "TEXT NOT NULL CHECK (situacao IN ('cheio', 'analisado', 'vendido'))",
            "VARCHAR(9) NOT NULL",
          ],
        ],
      },
      { why: "aceita a maiúscula", swap: [["CHECK (situacao IN", "CHECK (lower(situacao) IN"]] },
      { why: "esqueceu uma opção", swap: [["'analisado', ", ""]] },
      {
        why: "tabela de opções vazia",
        answer:
          "CREATE TABLE situacao (nome TEXT PRIMARY KEY); CREATE TABLE tambor (id INTEGER PRIMARY KEY, situacao TEXT NOT NULL REFERENCES situacao(nome));",
      },
      {
        why: "um tambor só por situação",
        swap: [["TEXT NOT NULL CHECK", "TEXT NOT NULL UNIQUE CHECK"]],
      },
    ],
  },
  "a-ficha-da-balanca": {
    accept: [
      {
        answer: [
          "numeric(6,1)",
          "VALUE",
          "timestamptz",
          "date",
          "peso_kg",
          "em_centavos",
          "interval",
          "IN",
        ],
      },
      {
        answer: [
          "DECIMAL(6,1)",
          "value",
          "timestamp with time zone",
          "DATE",
          "peso_kg",
          "centavos",
          "INTERVAL",
          "in",
        ],
      },
    ],
    reject: [
      {
        why: "instante sem fuso",
        answer: [
          "numeric(6,1)",
          "VALUE",
          "timestamp",
          "date",
          "peso_kg",
          "centavos",
          "interval",
          "IN",
        ],
      },
      {
        why: "cabem só quatro algarismos inteiros",
        answer: [
          "numeric(5,1)",
          "VALUE",
          "timestamptz",
          "date",
          "peso_kg",
          "centavos",
          "interval",
          "IN",
        ],
      },
      {
        why: "peso aproximado",
        answer: ["real", "VALUE", "timestamptz", "date", "peso_kg", "centavos", "interval", "IN"],
      },
      {
        why: "frete em reais num inteiro",
        answer: [
          "numeric(6,1)",
          "VALUE",
          "timestamptz",
          "date",
          "peso_kg",
          "reais",
          "interval",
          "IN",
        ],
      },
    ],
  },
};
