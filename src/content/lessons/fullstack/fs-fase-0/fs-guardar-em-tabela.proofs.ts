import type { LessonProofs } from "../../proofs";

const FILTRO = "WHERE maquina = 2 AND dia = '2027-03-20';";
const NAIR = `INSERT INTO reserva (apto, maquina, dia, inicio, fim)
VALUES ('40', 1, '2027-03-20', 16, 17);
`;
const ORDEM = "ORDER BY inicio, maquina;";

export const proofs: LessonProofs = {
  "passe-o-caderno-a-limpo": {
    accept: [
      {
        // Um comando só, colunas em outra ordem.
        answer:
          "insert into reserva (dia, inicio, fim, apto, maquina) values ('2027-03-20', 9, 11, '05', 1), ('2027-03-20', 8, 9, '31', 2)",
      },
      {
        answer:
          "INSERT INTO reserva (apto, maquina, dia, inicio, fim, cancelada) VALUES ('31', 2, '2027-03-20', 8, 9, 0);\nINSERT INTO reserva (apto, maquina, dia, inicio, fim, cancelada) VALUES ('05', 1, '2027-03-20', 9, 11, 0);",
      },
    ],
    reject: [
      { why: "o zero do 05 se perde sem aspas", swap: [["'05'", "05"]] },
      {
        why: "máquina e hora trocadas",
        swap: [["('05', 1, '2027-03-20', 9, 11)", "('05', 9, '2027-03-20', 1, 11)"]],
      },
      {
        why: "começo e fim trocados",
        swap: [["'2027-03-20', 9, 11)", "'2027-03-20', 11, 9)"]],
      },
      {
        why: "o dia como a folha escreve",
        swap: [["('05', 1, '2027-03-20', 9, 11)", "('05', 1, '20/03/2027', 9, 11)"]],
      },
      {
        why: "escolhe os números, e eles já têm dono",
        answer:
          "INSERT INTO reserva (id, apto, maquina, dia, inicio, fim) VALUES (1, '31', 2, '2027-03-20', 8, 9), (2, '05', 1, '2027-03-20', 9, 11);",
      },
    ],
  },
  "a-lista-da-porta": {
    accept: [
      {
        answer:
          "select r.inicio, r.maquina, r.apto from reserva r where r.cancelada <> 1 and r.dia like '2027-03-20' order by 1, 2",
      },
      {
        swap: [
          [ORDEM, "ORDER BY inicio ASC, maquina ASC;"],
          ["cancelada = 0", "NOT cancelada"],
        ],
      },
    ],
    reject: [
      { why: "copia o que viu", answer: "VALUES (8, 2, '31'), (14, 1, '12'), (14, 2, '40');" },
      { why: "esquece a cancelada", swap: [[" AND cancelada = 0", ""]] },
      { why: "não pede ordem", swap: [[`\n${ORDEM}`, ";"]] },
      { why: "não desempata", swap: [[ORDEM, "ORDER BY inicio, id;"]] },
      { why: "o dia sem aspas vira conta", swap: [["'2027-03-20'", "2027-03-20"]] },
      { why: "traz todos os dias", swap: [["dia = '2027-03-20' AND ", ""]] },
      {
        why: "colunas em outra ordem",
        swap: [["SELECT inicio, maquina, apto", "SELECT apto, maquina, inicio"]],
      },
    ],
  },
  "quantas-da-celia": {
    accept: [{ answer: "2" }],
    reject: [
      { why: "conta a que já estava cancelada", answer: "3" },
      { why: "conta só a do dia 20, que o comando não cita", answer: "1" },
    ],
  },
  "o-texto-colado": {
    accept: [{ answer: ["5"] }],
    reject: [{ why: "a soma de dois textos fixos não é o defeito", answer: ["5", "8"] }],
  },
  "complete-o-banco": {
    accept: [{ answer: ["prepare", "?", "order by", "all", "get"] }],
    reject: [
      { why: "executa em vez de preparar", answer: ["exec", "?", "ORDER BY", "all", "get"] },
      { why: "troca a lista pela linha", answer: ["prepare", "?", "ORDER BY", "get", "all"] },
    ],
  },
  "a-maquina-2-quebrou": {
    accept: [
      {
        // Primeiro a Nair, com todas as colunas; o cancelamento pula as já canceladas.
        answer: `INSERT INTO reserva (apto, maquina, dia, inicio, fim, cancelada) VALUES ('40', 1, '2027-03-20', 16, 17, 0);
UPDATE reserva SET cancelada = 1 WHERE dia = '2027-03-20' AND maquina = 2 AND cancelada = 0;
SELECT inicio, maquina, apto FROM reserva WHERE cancelada = 0 AND dia = '2027-03-20' ORDER BY inicio, maquina;`,
      },
      {
        // Escolhe as linhas por uma consulta de dentro e confere no meio do caminho.
        answer: `SELECT * FROM reserva WHERE maquina = 2 AND dia = '2027-03-20';
UPDATE reserva SET cancelada = 1 WHERE id IN (SELECT id FROM reserva WHERE maquina = 2 AND dia = '2027-03-20');
${NAIR}SELECT inicio, maquina, apto FROM reserva WHERE dia = '2027-03-20' AND cancelada != 1 ORDER BY inicio, maquina;`,
      },
    ],
    reject: [
      { why: "cancela também o domingo", swap: [[FILTRO, "WHERE maquina = 2;"]] },
      { why: "cancela o dia inteiro", swap: [[FILTRO, "WHERE dia = '2027-03-20';"]] },
      { why: "sem filtro nenhum", swap: [[`\n${FILTRO}`, ";"]] },
      {
        why: "apaga em vez de marcar",
        swap: [["UPDATE reserva SET cancelada = 1", "DELETE FROM reserva"]],
      },
      { why: "escolhe os números que viu", swap: [[FILTRO, "WHERE id IN (1, 3);"]] },
      { why: "esquece a Nair", swap: [[NAIR, ""]] },
      { why: "Nair fica uma hora a mais", swap: [["16, 17)", "16, 18)"]] },
      { why: "Nair na máquina quebrada", swap: [["('40', 1,", "('40', 2,"]] },
      { why: "a folha sem ordem", swap: [[`\n${ORDEM}`, ";"]] },
      { why: "a folha mostra as canceladas", swap: [[" AND cancelada = 0", ""]] },
    ],
  },
};
